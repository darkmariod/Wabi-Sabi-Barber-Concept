{include file='_partials/nf-config.tpl'}

<div class="nf-footer">
  <div class="nf-footer__left">
    <h2 class="nf-footer__heading">Conectate con nosotros</h2>
    <div class="nf-socials">
      {if $nf_facebook_url}
        <a href="{$nf_facebook_url}" target="_blank" rel="noopener" aria-label="Facebook">
          <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M9.101 23.691v-7.98H6.627v-3.667h2.474v-1.58c0-4.085 1.848-5.978 5.858-5.978.401 0 .955.042 1.468.103a8.68 8.68 0 0 1 1.141.195v3.325a8.623 8.623 0 0 0-.653-.036 26.805 26.805 0 0 0-.733-.009c-.707 0-1.259.096-1.675.309a1.686 1.686 0 0 0-.679.622c-.258.42-.374.995-.374 1.752v1.297h3.919l-.386 2.103-.287 1.564h-3.246v8.245C19.396 23.238 24 18.179 24 12.044c0-6.627-5.373-12-12-12s-12 5.373-12 12c0 5.628 3.874 10.35 9.101 11.647Z" fill="currentColor"/></svg>
        </a>
      {/if}
      {if $nf_instagram_url}
        <a href="{$nf_instagram_url}" target="_blank" rel="noopener" aria-label="Instagram">
          <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7.0301.084c-1.2768.0602-2.1487.264-2.911.5634-.7888.3075-1.4575.72-2.1228 1.3877-.6652.6677-1.075 1.3368-1.3802 2.127-.2954.7638-.4956 1.6365-.552 2.914-.0564 1.2775-.0689 1.6882-.0626 4.947.0062 3.2586.0206 3.6671.0825 4.9473.061 1.2765.264 2.1482.5635 2.9107.308.7889.72 1.4573 1.388 2.1228.6679.6655 1.3365 1.0743 2.1285 1.38.7632.295 1.6361.4961 2.9134.552 1.2773.056 1.6884.069 4.9462.0627 3.2578-.0062 3.668-.0207 4.9478-.0814 1.28-.0607 2.147-.2652 2.9098-.5633.7889-.3086 1.4578-.72 2.1228-1.3881.665-.6682 1.0745-1.3378 1.3795-2.1284.2957-.7632.4966-1.636.552-2.9124.056-1.2809.0692-1.6898.063-4.948-.0063-3.2583-.021-3.6668-.0817-4.9465-.0607-1.2797-.264-2.1487-.5633-2.9117-.3084-.7889-.72-1.4568-1.3876-2.1228C21.2982 1.33 20.628.9208 19.8378.6165 19.074.321 18.2017.1197 16.9244.0645 15.6471.0093 15.236-.005 11.977.0014 8.718.0076 8.31.0215 7.0301.0839m.1402 21.6932c-1.17-.0509-1.8053-.2453-2.2287-.408-.5606-.216-.96-.4771-1.3819-.895-.422-.4178-.6811-.8186-.9-1.378-.1644-.4234-.3624-1.058-.4171-2.228-.0595-1.2645-.072-1.6442-.079-4.848-.007-3.2037.0053-3.583.0607-4.848.05-1.169.2456-1.805.408-2.2282.216-.5613.4762-.96.895-1.3816.4188-.4217.8184-.6814 1.3783-.9003.423-.1651 1.0575-.3614 2.227-.4171 1.2655-.06 1.6447-.072 4.848-.079 3.2033-.007 3.5835.005 4.8495.0608 1.169.0508 1.8053.2445 2.228.408.5608.216.96.4754 1.3816.895.4217.4194.6816.8176.9005 1.3787.1653.4217.3617 1.056.4169 2.2263.0602 1.2655.0739 1.645.0796 4.848.0058 3.203-.0055 3.5834-.061 4.848-.051 1.17-.245 1.8055-.408 2.2294-.216.5604-.4763.96-.8954 1.3814-.419.4215-.8181.6811-1.3783.9-.4224.1649-1.0577.3617-2.2262.4174-1.2656.0595-1.6448.072-4.8493.079-3.2045.007-3.5825-.006-4.848-.0608M16.953 5.5864A1.44 1.44 0 1 0 18.39 4.144a1.44 1.44 0 0 0-1.437 1.4424M5.8385 12.012c.0067 3.4032 2.7706 6.1557 6.173 6.1493 3.4026-.0065 6.157-2.7701 6.1506-6.1733-.0065-3.4032-2.771-6.1565-6.174-6.1498-3.403.0067-6.156 2.771-6.1496 6.1738M8 12.0077a4 4 0 1 1 4.008 3.9921A3.9996 3.9996 0 0 1 8 12.0077" fill="currentColor"/></svg>
        </a>
      {/if}
      {if $nf_tiktok_url}
        <a href="{$nf_tiktok_url}" target="_blank" rel="noopener" aria-label="TikTok">
          <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12.525.02c1.31-.02 2.61-.01 3.91-.02.08 1.53.63 3.09 1.75 4.17 1.12 1.11 2.7 1.62 4.24 1.79v4.03c-1.44-.05-2.89-.35-4.2-.97-.57-.26-1.1-.59-1.62-.93-.01 2.92.01 5.84-.02 8.75-.08 1.4-.54 2.79-1.35 3.94-1.31 1.92-3.58 3.17-5.91 3.21-1.43.08-2.86-.31-4.08-1.03-2.02-1.19-3.44-3.37-3.65-5.71-.02-.5-.03-1-.01-1.49.18-1.9 1.12-3.72 2.58-4.96 1.66-1.44 3.98-2.13 6.15-1.72.02 1.48-.04 2.96-.04 4.44-.99-.32-2.15-.23-3.02.37-.63.41-1.11 1.04-1.36 1.75-.21.51-.15 1.07-.14 1.61.24 1.64 1.82 3.02 3.5 2.87 1.12-.01 2.19-.66 2.77-1.61.19-.33.4-.67.41-1.06.1-1.79.06-3.57.07-5.36.01-4.03-.01-8.05.02-12.07z" fill="currentColor"/></svg>
        </a>
      {/if}
      <a href="https://wa.me/{$nf_whatsapp_number}" target="_blank" rel="noopener" aria-label="WhatsApp">
        <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413Z" fill="currentColor"/></svg>
      </a>
    </div>
  </div>

  <div class="nf-footer__right">
    <div class="nf-footer__cols">
      <div class="nf-footer__col">
        <h3 class="nf-footer__col-title">Ayuda e información</h3>
        <ul>
          <li><a href="{$urls.pages.contact}">Servicio al Cliente</a></li>
          <li><a href="{$urls.pages.stores}">Local Riobamba</a></li>
        </ul>
      </div>
      <div class="nf-footer__col">
        <h3 class="nf-footer__col-title">Productos</h3>
        <ul>
          {widget_block name='ps_mainmenu'}
            {foreach from=$children|default:[] item='nf_node' name='nf_products'}
              {if $smarty.foreach.nf_products.iteration <= 5}
                <li><a href="{$nf_node.url}">{$nf_node.label}</a></li>
              {/if}
            {/foreach}
          {/widget_block}
        </ul>
      </div>
      <div class="nf-footer__col">
        <h3 class="nf-footer__col-title">Contacto</h3>
        <ul>
          <li><a href="https://wa.me/{$nf_whatsapp_number}" target="_blank" rel="noopener">Escríbenos por WhatsApp</a></li>
          <li><a href="{$link->getCategoryLink(21)}">Promociones</a></li>
        </ul>
      </div>
      <div class="nf-footer__col">
        <h3 class="nf-footer__col-title">Políticas</h3>
        <ul>
          <li><a href="{$link->getCMSLink(3)}">Términos y condiciones</a></li>
          <li><a href="{$link->getCMSLink(1)}">Políticas de envío</a></li>
        </ul>
      </div>
    </div>

    <div class="nf-footer__banks">
      <p>Bancos disponibles para transferencias <small>(toca un banco para ver la cuenta)</small></p>
      <div class="nf-banks">
        {* data-nf-bank-key: word searched in the transfer details (Módulos > Transferencia bancaria) to highlight that bank's account. *}
        {foreach from=['pacifico' => ['Banco del Pacífico', 'Pac'], 'produbanco' => ['Produbanco', 'Produbanco'], 'pichincha' => ['Banco Pichincha', 'Pichincha']] key='nf_slug' item='nf_bank'}
          <button type="button" class="nf-banks__btn js-nf-pay" data-nf-bank="{$nf_bank[0]}" data-nf-bank-key="{$nf_bank[1]}" aria-haspopup="dialog" title="Pagar por transferencia: {$nf_bank[0]}">
            <img src="{$urls.base_url}themes/natufitness/assets/img/pay/bank-{$nf_slug}.png" alt="{$nf_bank[0]}" width="40" height="40" loading="lazy">
          </button>
        {/foreach}
        {if !empty($modules.nf_deuna.qr_ready)}
        <button type="button" class="nf-banks__btn nf-banks__btn--deuna js-nf-pay" data-nf-bank="DeUna" data-nf-bank-key="" data-nf-pay-qr aria-haspopup="dialog" title="Pagar con DeUna (QR)">QR<br>DeUna</button>
        {/if}
      </div>
    </div>

    <div class="nf-footer__bottom">
      <div class="nf-footer__copy">
        © {'Y'|date} <b>NatuFitness</b>. Todos los derechos reservados.
        {assign var='nf_privacy_id' value=Configuration::get('NF_PRIVACY_CMS_ID')}
        {if $nf_privacy_id} · <a href="{$link->getCMSLink($nf_privacy_id)}">Privacidad y cookies</a>{/if}
        · Desarrollado por <a href="https://monkeycomputer.com" target="_blank" rel="noopener">MonkeyComputer</a>
      </div>
      <div class="nf-cards" aria-label="Tarjetas aceptadas">
        {foreach from=['americanexpress' => 'American Express', 'mastercard' => 'Mastercard', 'visa' => 'Visa', 'discover' => 'Discover', 'dinersclub' => 'Diners Club'] key='nf_slug' item='nf_card'}
          <span class="nf-cards__item"><img src="{$urls.base_url}themes/natufitness/assets/img/pay/{$nf_slug}.svg" alt="{$nf_card}" title="{$nf_card}" width="32" height="20" loading="lazy"></span>
        {/foreach}
      </div>
    </div>
  </div>
</div>

{* Payment info dialog opened by the footer bank logos (assets/js/custom.js, initPayDialog). *}
{assign var='nf_pay' value=$modules.nf_deuna|default:[]}
<dialog class="nf-pay" id="nf-pay" aria-labelledby="nf-pay-title">
  <form method="dialog" class="nf-pay__close-form"><button class="nf-pay__close" aria-label="Cerrar">×</button></form>
  <h3 class="nf-pay__title" id="nf-pay-title">Paga por transferencia</h3>
  <p class="nf-pay__intro">Haz tu pedido en la tienda, paga con estos datos y envíanos el comprobante por WhatsApp. Con eso reservamos tu pedido.</p>
  <div class="nf-pay__transfer" data-nf-pay-section="transfer">
    {if !empty($nf_pay.transfer_owner)}<p class="nf-pay__owner"><b>Titular:</b> {$nf_pay.transfer_owner}</p>{/if}
    <ul class="nf-pay__accounts">
      {foreach from=$nf_pay.transfer_lines|default:[] item='nf_line'}
        <li data-nf-pay-line>{$nf_line}</li>
      {/foreach}
    </ul>
  </div>
{if !empty($nf_pay.qr_ready)}
  <div class="nf-pay__qr" data-nf-pay-section="qr">
    <p><b>O paga con DeUna</b> (Banco Pichincha): escanea el QR desde la app.</p>
    {if !empty($nf_pay.qr_url)}<img src="{$nf_pay.qr_url}" alt="Código QR de DeUna{if !empty($nf_pay.holder)} de {$nf_pay.holder}{/if}" width="200" height="200">{/if}
  </div>
  {/if}
  <a class="nf-pay__wa" href="https://wa.me/{$nf_whatsapp_number}?text={'Hola NatuFitness, envío el comprobante de pago de mi pedido.'|escape:'url'}" target="_blank" rel="noopener">Enviar comprobante por WhatsApp</a>
</dialog>

{block name='hook_footer_after'}
  {hook h='displayFooterAfter'}
{/block}

<a class="nf-whatsapp" href="https://wa.me/{$nf_whatsapp_number}" target="_blank" rel="noopener" aria-label="Escríbenos por WhatsApp" title="Escríbenos por WhatsApp">
  <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413Z" fill="currentColor"/></svg>
</a>

{* Cookie notice: shown until the visitor chooses; the choice lives in the nf_cookie_consent cookie (assets/js/custom.js). *}
{assign var='nf_privacy_id' value=Configuration::get('NF_PRIVACY_CMS_ID')}
<div class="nf-cookies" id="nf-cookies" role="dialog" aria-live="polite" aria-label="Aviso de cookies" hidden>
  <p class="nf-cookies__text">
    Usamos cookies necesarias para que la tienda funcione (carrito y sesión) y, con tu permiso, cookies de medición para mejorar tu experiencia.
    {if $nf_privacy_id}<a href="{$link->getCMSLink($nf_privacy_id)}">Política de privacidad y cookies</a>{/if}
  </p>
  <div class="nf-cookies__actions">
    <button type="button" class="nf-cookies__btn nf-cookies__btn--ghost" data-nf-consent="necessary">Solo necesarias</button>
    <button type="button" class="nf-cookies__btn" data-nf-consent="all">Aceptar todas</button>
  </div>
</div>
