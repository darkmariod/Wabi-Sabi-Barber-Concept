{*
 * NatuFitness main menu, syf.ec style:
 *  - NUESTROS PRODUCTOS: mega menu, top categories on the left; on the right the hovered one's
 *    subcategories as tiles with brand chips, plus "Recomendado por usuarios" (top 5)
 *    (categories come from Módulos > Menú principal).
 *  - PROMOCIONES: products on offer with photo and struck price.
 *  - MARCAS: brands page.
 * The same markup becomes an accordion on phones (classic moves it into the mobile menu).
 * Behaviour: assets/js/custom.js (initMegaMenu).
 *}
{assign var='nf_promos' value=Product::getPricesDrop((int)$language.id, 0, 10)}
<div class="menu js-top-menu position-static hidden-sm-down" id="_desktop_top_menu">
  <ul class="nf-mega" id="top-menu" data-depth="0">
    <li class="nf-mega__item js-nf-mega">
      <button type="button" class="nf-mega__trigger" aria-expanded="false" aria-controls="nf-mega-products">Nuestros productos</button>
      <div class="nf-mega__panel" id="nf-mega-products">
        <ul class="nf-mega__cats">
          {foreach from=$menu.children item='nf_cat' name='nf_cats'}
            <li class="nf-mega__cat js-nf-mega-cat{if $smarty.foreach.nf_cats.first} is-active{/if}">
              <a href="{$nf_cat.url}" class="nf-mega__cat-link"{if $nf_cat.children|count} aria-haspopup="true"{/if}>{$nf_cat.label}</a>
              {if $nf_cat.children|count}
                {* Brand chips and "Recomendado por usuarios" come from nf_panel (NfPanelMegaMenuService), keyed by category id. *}
                {assign var='nf_cat_id' value=$nf_cat.page_identifier|default:''|replace:'category-':''|intval}
                {assign var='nf_cat_data' value=[]}
                {if isset($modules.nf_panel.mega_menu[$nf_cat_id])}{assign var='nf_cat_data' value=$modules.nf_panel.mega_menu[$nf_cat_id]}{/if}
                <button type="button" class="nf-mega__cat-toggle js-nf-mega-toggle" aria-label="Ver {$nf_cat.label}" aria-expanded="false"></button>
                <div class="nf-mega__pane">
                  <div class="nf-mega__subs">
                    <div class="nf-mega__head">
                      <p class="nf-mega__title">{$nf_cat.label}</p>
                      <a href="{$nf_cat.url}" class="nf-mega__all">Ver todo <span aria-hidden="true">&rarr;</span></a>
                    </div>
                    <ul class="nf-mega__tiles">
                      {foreach from=$nf_cat.children item='nf_sub'}
                        {assign var='nf_sub_id' value=$nf_sub.page_identifier|default:''|replace:'category-':''|intval}
                        <li class="nf-mega__tile">
                          <a href="{$nf_sub.url}" class="nf-mega__tile-link">{$nf_sub.label}<span class="nf-mega__chev" aria-hidden="true">&rsaquo;</span></a>
                          {if !empty($nf_cat_data.brands_by_sub[$nf_sub_id])}
                            <ul class="nf-mega__chips" aria-label="Marcas de {$nf_sub.label}">
                              {foreach from=$nf_cat_data.brands_by_sub[$nf_sub_id] item='nf_brand'}
                                <li><a href="{$nf_brand.url}" class="nf-mega__chip">{$nf_brand.name}</a></li>
                              {/foreach}
                            </ul>
                          {/if}
                        </li>
                      {/foreach}
                    </ul>
                  </div>
                  {if !empty($nf_cat_data.recommended)}
                    <aside class="nf-mega__rec" aria-label="Recomendado por usuarios en {$nf_cat.label}">
                      <p class="nf-mega__rec-title">Recomendado por usuarios</p>
                      <ol class="nf-mega__rec-list">
                        {foreach from=$nf_cat_data.recommended item='nf_rec' name='nf_recs'}
                          <li>
                            <a href="{$nf_rec.url}" class="nf-mega__rec-item">
                              <span class="nf-mega__rec-num" aria-hidden="true">{$smarty.foreach.nf_recs.iteration}</span>
                              <span class="nf-mega__rec-text">
                                <span class="nf-mega__rec-name">{$nf_rec.name}</span>
                                {if $nf_rec.brand}<span class="nf-mega__rec-brand">{$nf_rec.brand}</span>{/if}
                              </span>
                            </a>
                          </li>
                        {/foreach}
                      </ol>
                    </aside>
                  {/if}
                </div>
              {/if}
            </li>
          {/foreach}
        </ul>
      </div>
    </li>
    <li class="nf-mega__item js-nf-mega">
      <button type="button" class="nf-mega__trigger" aria-expanded="false" aria-controls="nf-mega-promos">Promociones</button>
      <div class="nf-mega__panel nf-mega__panel--promos" id="nf-mega-promos">
        {if $nf_promos}
          <ul class="nf-menu-promos">
            {foreach from=$nf_promos item='nf_p'}
              <li>
                <a href="{$nf_p.link}" class="nf-menu-promos__card">
                  <span class="nf-menu-promos__img">
                    {if $nf_p.id_image}
                      <img src="{$link->getImageLink($nf_p.link_rewrite, $nf_p.id_image, 'home_default')}" alt="{$nf_p.name}" loading="lazy" width="120" height="120">
                    {else}
                      <img src="{$urls.no_picture_image.bySize.home_default.url}" alt="{$nf_p.name}" loading="lazy" width="120" height="120">
                    {/if}
                  </span>
                  <span class="nf-menu-promos__name">{$nf_p.name}</span>
                  <span class="nf-menu-promos__price">
                    <b>{Tools::displayPrice($nf_p.price)}</b>
                    {if $nf_p.price_without_reduction > $nf_p.price}<s>{Tools::displayPrice($nf_p.price_without_reduction)}</s>{/if}
                  </span>
                </a>
              </li>
            {/foreach}
          </ul>
        {/if}
        <a class="nf-mega__all" href="{$urls.pages.prices_drop}">Ver todas las promociones</a>
      </div>
    </li>
    <li class="nf-mega__item">
      <a class="nf-mega__trigger" href="{$urls.pages.manufacturer}">Marcas</a>
    </li>
  </ul>
  <div class="clearfix"></div>
</div>
