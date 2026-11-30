{* Same as classic, with an accessible name so the breadcrumb nav is distinct from the pagination nav. *}
<nav data-depth="{$breadcrumb.count}" class="breadcrumb" aria-label="Ruta de navegación">
  <ol>
    {block name='breadcrumb'}
      {foreach from=$breadcrumb.links item=path name=breadcrumb}
        {block name='breadcrumb_item'}
          <li>
            {if not $smarty.foreach.breadcrumb.last}
              <a href="{$path.url}"><span>{$path.title}</span></a>
            {else}
              <span aria-current="page">{$path.title}</span>
            {/if}
          </li>
        {/block}
      {/foreach}
    {/block}
  </ol>
</nav>
