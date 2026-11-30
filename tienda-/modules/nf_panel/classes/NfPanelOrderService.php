<?php
/**
 * Order operations for the "Mi Tienda" panel: filtered order cards, one-tap state changes
 * through the core OrderHistory flow (which sends the customer email), the courier tracking
 * number on "Enviado", and a WhatsApp link with a message for the order's current state.
 *
 * Button → native order state:
 *   paid      "Pago recibido"        → PS_OS_PAYMENT     (Pago aceptado)
 *   ready     "Listo para retirar"   → PS_OS_PREPARATION (Preparación en curso), store pickup only
 *   shipped   "Enviado"              → PS_OS_SHIPPING    (Enviado), home delivery only
 *   delivered "Entregado"            → PS_OS_DELIVERED   (Entregado)
 *   cancel    "Cancelar"             → PS_OS_CANCELED    (Cancelado)
 */
if (!defined('_PS_VERSION_')) {
    exit;
}

class NfPanelOrderService
{
    const PAGE_SIZE = 20;
    const FILTERS = ['pending', 'all', 'delivered', 'cancelled'];
    const PICKUP_CARRIER_KEYWORD = 'retiro';
    const ACTION_STATE_CONFIG = [
        'paid' => 'PS_OS_PAYMENT',
        'ready' => 'PS_OS_PREPARATION',
        'shipped' => 'PS_OS_SHIPPING',
        'delivered' => 'PS_OS_DELIVERED',
        'cancel' => 'PS_OS_CANCELED',
        'refund' => 'PS_OS_REFUND',
    ];

    /** @var Context */
    private $context;

    /** @var int */
    private $idLang;

    /** @var bool true when the last state change was saved but its customer email failed */
    public $lastEmailFailed = false;

    public function __construct(Context $context)
    {
        $this->context = $context;
        $this->idLang = (int) $context->language->id;
    }

    /**
     * @return array{items: array, total: int, page: int, pages: int}
     */
    public function listOrders(string $filter, int $page): array
    {
        $delivered = (int) Configuration::get('PS_OS_DELIVERED');
        $cancelled = (int) Configuration::get('PS_OS_CANCELED');
        switch ($filter) {
            case 'delivered':
                $where = 'o.current_state = ' . $delivered;
                break;
            case 'cancelled':
                $where = 'o.current_state = ' . $cancelled;
                break;
            case 'all':
                $where = '1';
                break;
            default:
                $refunded = (int) Configuration::get('PS_OS_REFUND');
                $where = 'o.current_state NOT IN (' . $delivered . ', ' . $cancelled . ', ' . $refunded . ')';
        }
        $where .= Shop::addSqlRestriction(false, 'o');

        $db = Db::getInstance();
        $total = (int) $db->getValue('SELECT COUNT(*) FROM `' . _DB_PREFIX_ . 'orders` o WHERE ' . $where);
        $pages = max(1, (int) ceil($total / self::PAGE_SIZE));
        $page = min(max(1, $page), $pages);
        $ids = $db->executeS(
            'SELECT o.id_order FROM `' . _DB_PREFIX_ . 'orders` o WHERE ' . $where
            . ' ORDER BY o.date_add DESC, o.id_order DESC'
            . ' LIMIT ' . (int) (($page - 1) * self::PAGE_SIZE) . ', ' . (int) self::PAGE_SIZE
        ) ?: [];

        $items = [];
        foreach ($ids as $row) {
            $card = $this->buildCard(new Order((int) $row['id_order']));
            if ($card) {
                $items[] = $card;
            }
        }

        return ['items' => $items, 'total' => $total, 'page' => $page, 'pages' => $pages];
    }

    /**
     * Changes the order state the same way the core order page does.
     *
     * @return string|null user-facing error, null on success
     */
    public function changeState(int $idOrder, string $action, string $tracking = ''): ?string
    {
        $translator = $this->context->getTranslator();
        $order = new Order($idOrder);
        if (!Validate::isLoadedObject($order)) {
            return $translator->trans('El pedido ya no existe.', [], 'Modules.Nfpanel.Admin');
        }
        if (!in_array($action, $this->availableActions($order), true)) {
            return $translator->trans('Esta acción ya no está disponible para el pedido %ref%.', ['%ref%' => $order->reference], 'Modules.Nfpanel.Admin');
        }
        $tracking = trim($tracking);
        if ($action === 'shipped' && $tracking !== '') {
            if (Tools::strlen($tracking) > 64 || !Validate::isTrackingNumber($tracking)) {
                return $translator->trans('El número de guía no es válido. Usa solo letras, números y guiones.', [], 'Modules.Nfpanel.Admin');
            }
            $this->saveTrackingNumber($order, $tracking);
        }
        $stateId = (int) Configuration::get(self::ACTION_STATE_CONFIG[$action]);
        $orderState = new OrderState($stateId);
        if (!Validate::isLoadedObject($orderState)) {
            return $translator->trans('No se encontró el estado de pedido.', [], 'Modules.Nfpanel.Admin');
        }

        $history = new OrderHistory();
        $history->id_order = (int) $order->id;
        $history->id_employee = (int) $this->context->employee->id;
        $history->changeIdOrderState($stateId, $order, !$order->hasInvoice());

        $templateVars = [];
        if ($stateId === (int) Configuration::get('PS_OS_SHIPPING')) {
            // Used by the theme's "shipped" email (themes/natufitness/mails/es/shipped.*).
            $number = trim((string) $order->getShippingNumber());
            $carrier = new Carrier((int) $order->id_carrier, (int) $order->id_lang);
            $followup = $number !== '' ? str_replace('@', rawurlencode($number), (string) $carrier->url) : '';
            $templateVars = [
                '{followup}' => $followup,
                '{tracking_info}' => $number === '' ? '' : $translator->trans('Número de guía: %guia%', ['%guia%' => $number], 'Modules.Nfpanel.Admin')
                    . ($followup !== '' && strpos($followup, $number) !== false ? ' · ' . $followup : ''),
            ];
        }

        $this->lastEmailFailed = false;
        if (!$history->addWithemail(true, $templateVars)) {
            // addWithemail() returns false both when the history row was not saved and
            // when only the customer email failed (e.g. SMTP not configured).
            if (!(int) $history->id) {
                return $translator->trans('No se pudo cambiar el estado del pedido %ref%.', ['%ref%' => $order->reference], 'Modules.Nfpanel.Admin');
            }
            $this->lastEmailFailed = (bool) $orderState->send_email;
        }

        if (Configuration::get('PS_ADVANCED_STOCK_MANAGEMENT')) {
            foreach ($order->getProducts() as $product) {
                if (StockAvailable::dependsOnStock($product['product_id'])) {
                    StockAvailable::synchronize($product['product_id'], (int) $product['id_shop']);
                }
            }
        }

        return null;
    }

    /** Stores the courier tracking number (guía) on the order, like the core "Shipping" tab. */
    private function saveTrackingNumber(Order $order, string $tracking): void
    {
        $idOrderCarrier = (int) $order->getIdOrderCarrier();
        if ($idOrderCarrier) {
            $orderCarrier = new OrderCarrier($idOrderCarrier);
            $orderCarrier->tracking_number = $tracking;
            $orderCarrier->update();
        }
        $order->shipping_number = $tracking;
        $order->update();
    }

    /**
     * WhatsApp text for the customer, matching the order's current state, so the owner only
     * has to tap "Enviar" in WhatsApp (wa.me link, no API and no cost).
     */
    private function whatsappMessage(Order $order, Customer $customer, string $total, bool $pickup, string $tracking): string
    {
        $t = $this->context->getTranslator();
        $d = 'Modules.Nfpanel.Admin';
        $p = ['%name%' => $customer->firstname, '%shop%' => (string) Configuration::get('PS_SHOP_NAME'), '%ref%' => $order->reference, '%total%' => $total];
        $state = (int) $order->current_state;
        $is = function (string $config) use ($state): bool {
            return $state === (int) Configuration::get($config);
        };
        $orderState = $state ? new OrderState($state) : null;

        if ($is('PS_OS_SHIPPING')) {
            $msg = $t->trans('Hola %name%, tu pedido %ref% de %shop% ya fue enviado.', $p, $d);
            if ($tracking !== '') {
                $msg .= ' ' . $t->trans('Número de guía: %guia%.', ['%guia%' => $tracking], $d);
                $carrier = new Carrier((int) $order->id_carrier, (int) $order->id_lang);
                if (trim((string) $carrier->url) !== '') {
                    $msg .= ' ' . $t->trans('Rastréalo aquí: %url%', ['%url%' => str_replace('@', rawurlencode($tracking), (string) $carrier->url)], $d);
                }
            }

            return $msg . ' ' . $t->trans('¡Gracias por tu compra!', [], $d);
        }
        if ($is('PS_OS_PREPARATION') && $pickup) {
            $address = trim(Configuration::get('PS_SHOP_ADDR1') . ' ' . Configuration::get('PS_SHOP_CITY'));

            return $t->trans('Hola %name%, tu pedido %ref% de %shop% ya está listo para retirar.', $p, $d)
                . ($address !== '' ? ' ' . $t->trans('Te esperamos en %address%.', ['%address%' => $address], $d) : '');
        }
        if ($is('PS_OS_DELIVERED')) {
            return $t->trans('Hola %name%, tu pedido %ref% de %shop% fue entregado. ¡Gracias por tu compra! Cualquier duda, escríbenos por aquí.', $p, $d);
        }
        if ($is('PS_OS_CANCELED')) {
            return $t->trans('Hola %name%, te escribimos de %shop%: tu pedido %ref% fue cancelado. Si tienes dudas, respóndenos por aquí.', $p, $d);
        }
        if ($is('PS_OS_REFUND')) {
            return $t->trans('Hola %name%, registramos la devolución de tu pedido %ref% de %shop%. Te contamos los siguientes pasos por aquí.', $p, $d);
        }
        if ($orderState && Validate::isLoadedObject($orderState) && $orderState->paid) {
            return $t->trans('Hola %name%, confirmamos el pago de tu pedido %ref% (%total%) en %shop%. Ya lo estamos preparando.', $p, $d);
        }

        return $t->trans('Hola %name%, recibimos tu pedido %ref% por %total% en %shop%. Para confirmarlo, haz la transferencia y envíanos el comprobante por aquí. ¡Gracias!', $p, $d);
    }

    public function isPickup(Order $order): bool
    {
        $carrier = new Carrier((int) $order->id_carrier, $this->idLang);

        return Validate::isLoadedObject($carrier) && stripos((string) $carrier->name, self::PICKUP_CARRIER_KEYWORD) !== false;
    }

    /**
     * Buttons offered for the current state (cancel is listed last).
     *
     * @return string[]
     */
    public function availableActions(Order $order): array
    {
        $state = (int) $order->current_state;
        $is = function (string $config) use ($state): bool {
            return $state === (int) Configuration::get($config);
        };
        if ($is('PS_OS_DELIVERED')) {
            return ['refund']; // customer returned the product: the refund email tells them
        }
        if ($is('PS_OS_CANCELED') || $is('PS_OS_REFUND')) {
            return [];
        }
        $pickup = $this->isPickup($order);
        if ($is('PS_OS_SHIPPING')) {
            return ['delivered'];
        }
        if ($is('PS_OS_PREPARATION')) {
            return $pickup ? ['delivered', 'cancel'] : ['shipped', 'delivered', 'cancel'];
        }
        $orderState = $state ? new OrderState($state) : null;
        if ($orderState && Validate::isLoadedObject($orderState) && $orderState->paid) {
            return $pickup ? ['ready', 'delivered', 'cancel'] : ['shipped', 'delivered', 'cancel'];
        }

        return ['paid', 'cancel'];
    }

    private function buildCard(Order $order): ?array
    {
        if (!Validate::isLoadedObject($order)) {
            return null;
        }
        $customer = new Customer((int) $order->id_customer);
        $delivery = new Address((int) $order->id_address_delivery, $this->idLang);
        $invoice = new Address((int) $order->id_address_invoice, $this->idLang);
        $currency = new Currency((int) $order->id_currency);
        $carrier = new Carrier((int) $order->id_carrier, $this->idLang);
        $state = $order->current_state ? new OrderState((int) $order->current_state, $this->idLang) : null;

        $phone = '';
        foreach ([$delivery, $invoice] as $address) {
            if (Validate::isLoadedObject($address)) {
                $phone = trim((string) ($address->phone_mobile ?: $address->phone));
                if ($phone !== '') {
                    break;
                }
            }
        }

        $products = [];
        foreach ($order->getProductsDetail() as $line) {
            $products[] = ['qty' => (int) $line['product_quantity'], 'name' => (string) $line['product_name']];
        }

        $invoiceData = null;
        if (Validate::isLoadedObject($invoice) && (trim((string) $invoice->dni) !== '' || trim((string) $invoice->company) !== '')) {
            $invoiceData = ['dni' => trim((string) $invoice->dni), 'company' => trim((string) $invoice->company)];
        }

        $addressLines = [];
        if (Validate::isLoadedObject($delivery)) {
            foreach ([$delivery->address1, $delivery->address2, trim($delivery->city . ' ' . $delivery->postcode)] as $part) {
                if (trim((string) $part) !== '') {
                    $addressLines[] = trim((string) $part);
                }
            }
        }

        $customerName = trim($customer->firstname . ' ' . $customer->lastname);
        $whatsapp = self::normalizePhone($phone);
        $total = Tools::getContextLocale($this->context)->formatPrice((float) $order->total_paid_tax_incl, $currency->iso_code ?: 'USD');
        $pickup = $this->isPickup($order);
        $tracking = trim((string) $order->getShippingNumber());
        $message = $this->whatsappMessage($order, $customer, $total, $pickup, $tracking);

        return [
            'id' => (int) $order->id,
            'reference' => (string) $order->reference,
            'date' => Tools::displayDate($order->date_add, true),
            'customer' => $customerName,
            'phone' => $phone,
            'whatsapp_url' => $whatsapp ? 'https://wa.me/' . $whatsapp . '?text=' . rawurlencode($message) : null,
            'whatsapp_text' => $message,
            'total' => $total,
            'payment' => (string) $order->payment,
            'pickup' => $pickup,
            'tracking' => $tracking,
            'carrier' => Validate::isLoadedObject($carrier) ? (string) $carrier->name : '',
            'state_name' => $state && Validate::isLoadedObject($state) ? (string) $state->name : '',
            'state_color' => $state && Validate::isLoadedObject($state) && Validate::isColor($state->color) ? (string) $state->color : '#6c757d',
            'address' => implode(', ', $addressLines),
            'products' => $products,
            'invoice' => $invoiceData,
            'actions' => $this->availableActions($order),
        ];
    }

    /**
     * Converts an Ecuadorian phone into the wa.me format (593 + number without leading 0).
     */
    public static function normalizePhone(string $phone): string
    {
        $digits = preg_replace('/\D+/', '', $phone);
        if ($digits === '' || $digits === null) {
            return '';
        }
        if (strpos($digits, '00593') === 0) {
            $digits = substr($digits, 2);
        }
        if (strpos($digits, '593') === 0) {
            return $digits;
        }
        if ($digits[0] === '0') {
            $digits = substr($digits, 1);
        }

        return strlen($digits) >= 8 ? '593' . $digits : '';
    }
}
