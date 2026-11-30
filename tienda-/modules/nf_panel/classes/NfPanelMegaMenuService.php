<?php
/**
 * Data for the "Nuestros productos" mega menu (syf.ec style), per top category:
 *  - brands_by_sub: the top brands of each subcategory, shown as quick-link chips
 *    (link = subcategory URL filtered by brand with ps_facetedsearch, ?q=Marca-<Brand>).
 *  - recommended: 5 products of the top category (and its subcategories) for the
 *    "Recomendado por usuarios" column: best sellers first, then products shown on the
 *    home page or on offer, then catalog position.
 *
 * The result is cached in a JSON file (TTL 900 s); clearCache() drops it after catalog changes.
 */
if (!defined('_PS_VERSION_')) {
    exit;
}

class NfPanelMegaMenuService
{
    const CACHE_TTL = 900;
    const CACHE_PREFIX = 'nf_megamenu_';
    const BRANDS_PER_SUB = 4;
    const RECOMMENDED_LIMIT = 5;
    /** Facet label used by ps_facetedsearch for the brand filter (Módulos > Búsqueda facetada). */
    const BRAND_FACET = 'Marca';

    /** @var Context */
    private $context;
    /** @var int */
    private $idLang;
    /** @var int */
    private $idShop;

    public function __construct(Context $context)
    {
        $this->context = $context;
        $this->idLang = (int) $context->language->id;
        $this->idShop = (int) $context->shop->id;
    }

    /**
     * @return array<int, array{brands_by_sub: array, recommended: array}> keyed by top category id
     */
    public function getData(): array
    {
        $file = $this->cacheFile();
        if (is_file($file) && (time() - (int) filemtime($file)) < self::CACHE_TTL) {
            $cached = json_decode((string) file_get_contents($file), true);
            if (is_array($cached)) {
                return $this->restoreIntKeys($cached);
            }
        }

        $data = $this->build();
        @file_put_contents($file, json_encode($data), LOCK_EX);

        return $data;
    }

    /** Removes every cached mega menu file (all languages, shops and environments). */
    public static function clearCache(): void
    {
        $patterns = [_PS_ROOT_DIR_ . '/var/cache/*/' . self::CACHE_PREFIX . '*.json'];
        if (defined('_PS_CACHE_DIR_')) {
            $patterns[] = rtrim(_PS_CACHE_DIR_, '/') . '/' . self::CACHE_PREFIX . '*.json';
        }
        foreach ($patterns as $pattern) {
            foreach (glob($pattern) ?: [] as $file) {
                @unlink($file);
            }
        }
    }

    private function cacheFile(): string
    {
        return rtrim(_PS_CACHE_DIR_, '/') . '/' . self::CACHE_PREFIX . $this->idLang . '_' . $this->idShop . '.json';
    }

    /** JSON turns int keys of objects into strings; the template looks them up by id. */
    private function restoreIntKeys(array $cached): array
    {
        $data = [];
        foreach ($cached as $idTop => $entry) {
            $subs = [];
            foreach ((array) ($entry['brands_by_sub'] ?? []) as $idSub => $brands) {
                $subs[(int) $idSub] = (array) $brands;
            }
            $data[(int) $idTop] = [
                'brands_by_sub' => $subs,
                'recommended' => (array) ($entry['recommended'] ?? []),
            ];
        }

        return $data;
    }

    private function build(): array
    {
        $tree = $this->topCategories();
        if (!$tree) {
            return [];
        }

        $subIds = [];
        foreach ($tree as $subs) {
            $subIds = array_merge($subIds, $subs);
        }
        $brands = $this->brandsBySubcategory($subIds);

        $data = [];
        foreach ($tree as $idTop => $subs) {
            $bySub = [];
            foreach ($subs as $idSub) {
                $bySub[$idSub] = $brands[$idSub] ?? [];
            }
            $data[$idTop] = [
                'brands_by_sub' => $bySub,
                'recommended' => $this->recommended(array_merge([$idTop], $subs)),
            ];
        }

        return $data;
    }

    /** @return array<int, int[]> active top categories (children of Home) => their active subcategory ids */
    private function topCategories(): array
    {
        $rows = Db::getInstance()->executeS(
            'SELECT c.id_category, c.id_parent, c.level_depth FROM `' . _DB_PREFIX_ . 'category` c'
            . ' INNER JOIN `' . _DB_PREFIX_ . 'category_shop` cs ON cs.id_category = c.id_category AND cs.id_shop = ' . $this->idShop
            . ' WHERE c.active = 1 AND c.id_parent > 0'
            . ' ORDER BY c.level_depth, cs.position'
        ) ?: [];

        $homeId = (int) Configuration::get('PS_HOME_CATEGORY');
        $tree = [];
        foreach ($rows as $row) {
            if ((int) $row['id_parent'] === $homeId) {
                $tree[(int) $row['id_category']] = [];
            }
        }
        foreach ($rows as $row) {
            $parent = (int) $row['id_parent'];
            if (isset($tree[$parent])) {
                $tree[$parent][] = (int) $row['id_category'];
            }
        }

        return $tree;
    }

    /** @return array<int, array<int, array{name: string, url: string}>> */
    private function brandsBySubcategory(array $subIds): array
    {
        if (!$subIds) {
            return [];
        }
        $rows = Db::getInstance()->executeS(
            'SELECT cp.id_category, m.name, COUNT(DISTINCT p.id_product) AS total'
            . ' FROM `' . _DB_PREFIX_ . 'category_product` cp'
            . ' INNER JOIN `' . _DB_PREFIX_ . 'product` p ON p.id_product = cp.id_product'
            . ' INNER JOIN `' . _DB_PREFIX_ . 'product_shop` ps ON ps.id_product = p.id_product AND ps.id_shop = ' . $this->idShop . ' AND ps.active = 1'
            . ' INNER JOIN `' . _DB_PREFIX_ . 'manufacturer` m ON m.id_manufacturer = p.id_manufacturer AND m.active = 1'
            . ' WHERE cp.id_category IN (' . implode(',', array_map('intval', $subIds)) . ")"
            . " AND p.reference NOT LIKE 'CANVA-%'"
            . ' GROUP BY cp.id_category, m.id_manufacturer, m.name'
            . ' ORDER BY cp.id_category, total DESC, m.name'
        ) ?: [];

        $link = $this->context->link;
        $urls = [];
        $result = [];
        foreach ($rows as $row) {
            $idSub = (int) $row['id_category'];
            if (count($result[$idSub] ?? []) >= self::BRANDS_PER_SUB) {
                continue;
            }
            if (!isset($urls[$idSub])) {
                $urls[$idSub] = $link->getCategoryLink($idSub, null, $this->idLang, null, $this->idShop);
            }
            $result[$idSub][] = [
                'name' => (string) $row['name'],
                'url' => $urls[$idSub] . (strpos($urls[$idSub], '?') === false ? '?' : '&') . 'q=' . $this->brandFilter((string) $row['name']),
            ];
        }

        return $result;
    }

    /** ps_facetedsearch fragment "Marca-<Brand>": dashes inside values are escaped with a backslash. */
    private function brandFilter(string $brand): string
    {
        return urlencode(self::BRAND_FACET . '-' . str_replace('-', '\\-', $brand));
    }

    /** @return array<int, array{name: string, brand: string, url: string}> */
    private function recommended(array $categoryIds): array
    {
        $homeId = (int) Configuration::get('PS_HOME_CATEGORY');
        $ids = implode(',', array_map('intval', $categoryIds));
        $rows = Db::getInstance()->executeS(
            'SELECT p.id_product, pl.name, m.name AS brand,'
            . ' IFNULL(sold.qty, 0) AS sold,'
            . ' (EXISTS (SELECT 1 FROM `' . _DB_PREFIX_ . 'category_product` h WHERE h.id_product = p.id_product AND h.id_category = ' . $homeId . ')'
            . ' OR EXISTS (SELECT 1 FROM `' . _DB_PREFIX_ . 'specific_price` sp WHERE sp.id_product = p.id_product AND sp.reduction > 0'
            . ' AND sp.id_shop IN (0, ' . $this->idShop . ')'
            . " AND (sp.`from` = '0000-00-00 00:00:00' OR sp.`from` <= NOW())"
            . " AND (sp.`to` = '0000-00-00 00:00:00' OR sp.`to` >= NOW()))) AS featured,"
            . ' MIN(cp.position) AS pos'
            . ' FROM `' . _DB_PREFIX_ . 'category_product` cp'
            . ' INNER JOIN `' . _DB_PREFIX_ . 'product` p ON p.id_product = cp.id_product'
            . ' INNER JOIN `' . _DB_PREFIX_ . 'product_shop` ps ON ps.id_product = p.id_product AND ps.id_shop = ' . $this->idShop . ' AND ps.active = 1'
            . ' INNER JOIN `' . _DB_PREFIX_ . 'product_lang` pl ON pl.id_product = p.id_product AND pl.id_lang = ' . $this->idLang . ' AND pl.id_shop = ' . $this->idShop
            . ' LEFT JOIN `' . _DB_PREFIX_ . 'manufacturer` m ON m.id_manufacturer = p.id_manufacturer'
            . ' LEFT JOIN (SELECT od.product_id, SUM(od.product_quantity) AS qty FROM `' . _DB_PREFIX_ . 'order_detail` od'
            . ' WHERE od.id_shop = ' . $this->idShop . ' GROUP BY od.product_id) sold ON sold.product_id = p.id_product'
            . ' WHERE cp.id_category IN (' . $ids . ")"
            . " AND p.reference NOT LIKE 'CANVA-%'"
            . ' GROUP BY p.id_product, pl.name, m.name, sold.qty'
            . ' ORDER BY sold DESC, featured DESC, pos ASC, p.id_product ASC'
            . ' LIMIT ' . self::RECOMMENDED_LIMIT
        ) ?: [];

        $result = [];
        foreach ($rows as $row) {
            $result[] = [
                'name' => (string) $row['name'],
                'brand' => (string) $row['brand'],
                'url' => $this->context->link->getProductLink((int) $row['id_product'], null, null, null, $this->idLang, $this->idShop),
            ];
        }

        return $result;
    }
}
