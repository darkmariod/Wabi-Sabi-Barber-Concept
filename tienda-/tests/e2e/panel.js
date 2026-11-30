// Owner panel (Mi Tienda) as an owner-profile account: products, catalogs, portada, orders, customers.
// Everything it creates it deletes at the end. ORDERS="REF:home,REF:pickup,REF:cancel" walks those orders.
const { BASE, launch, res, done, adminLogin } = require('./lib');
const fs = require('fs'); const os = require('os'); const path = require('path'); const { execFileSync } = require('child_process');

const photoDir = path.join(__dirname, '../../scripts/catalog-2026/photos');
const PHOTO = process.env.PHOTO || path.join(photoDir, fs.readdirSync(photoDir).find(f => /\.jpe?g$/i.test(f)));
const BANNER = path.join(os.tmpdir(), 'nf-e2e-banner.jpg');
execFileSync('sips', ['-z', '600', '1920', PHOTO, '--out', BANNER], { stdio: 'ignore' });
const FLOWS = { home: ['Pago recibido', 'Enviado', 'Entregado'], pickup: ['Pago recibido', 'Listo para retirar', 'Entregado'], cancel: ['Cancelar'] };

(async () => {
  const b = await launch();
  const ctx = await b.newContext({ viewport: { width: 1440, height: 900 } });
  const p = await ctx.newPage(); const store = await ctx.newPage();
  const errors = []; p.on('pageerror', e => errors.push(e.message)); p.on('dialog', d => d.accept());
  const post = async btn => { await Promise.all([p.waitForNavigation({ waitUntil: 'networkidle' }), btn.click()]); };
  const flash = async () => (await p.locator('.alert-success, .alert-danger').allInnerTexts()).join(' ').replace(/\s+/g, ' ').replace('×', '').trim();

  await adminLogin(p);
  const menu = (await p.locator('.nav-bar a.link').allInnerTexts()).map(t => t.replace(/[a-z_]+\n/g, '').trim()).filter((v, i, a) => v && a.indexOf(v) === i);
  res('owner menu is Mi Tienda | Pedidos | Clientes', menu.join(' | ') === 'Mi Tienda | Pedidos | Clientes', menu.join(' | '));
  const hidden = async s => !((await p.locator(s).count()) && await p.locator(s).first().isVisible());
  res('PrestaShop logo, Quick Access and Help hidden', await hidden('#header_logo') && await hidden('#header_quick') && await hidden('.btn-help'));
  const tab = async i => p.locator('a.nfp-tab').nth(i).evaluate(a => a.href);
  const T = { products: await tab(0), catalogs: await tab(1), orders: await tab(2), home: await tab(3) };

  // Products
  const NAME = 'Producto QA ' + Date.now();
  await p.goto(T.products + '&edit=0', { waitUntil: 'networkidle' });
  await p.fill('#nfp-name', NAME); await p.fill('#nfp-price', '30'); await p.fill('#nfp-stock', '8');
  await p.selectOption('#nfp-category', await p.locator('#nfp-category option').evaluateAll(o => o.map(x => x.value).filter(Boolean)[0]));
  if (await p.locator('#nfp-brand option').count() > 1) await p.selectOption('#nfp-brand', { index: 1 });
  await p.fill('#nfp-description', 'Producto de prueba.');
  await p.setInputFiles('#nfp-photos-input', [PHOTO, BANNER]);
  await post(p.locator('form button[type=submit]').filter({ hasText: /Guardar|Crear|Publicar/ }).first());
  res('product: create with 2 photos', /guardado/i.test(await flash()), await flash());
  const row = async () => { await p.goto(T.products + '&q=' + encodeURIComponent(NAME), { waitUntil: 'networkidle' }); return p.locator('.nfp-item', { hasText: NAME }).first(); };
  const edit = new URL(await (await row()).locator('a', { hasText: /Editar/ }).first().getAttribute('href'), p.url()).href;
  const pid = edit.match(/edit=(\d+)/)[1];
  await p.goto(edit, { waitUntil: 'networkidle' });
  res('product: photos saved', await p.locator('input[name="delete_images[]"]').count() === 2);
  await p.fill('#nfp-price', '28'); await p.fill('#nfp-offer', '22');
  if (await p.locator('input[name=show_home]').count()) await p.locator('input[name=show_home]').check({ force: true });
  await post(p.locator('form button[type=submit]').filter({ hasText: /Guardar|Actualizar/ }).first());
  res('product: edit price + offer + show on home', /guardado/i.test(await flash()));
  await store.goto(`${BASE}/index.php?controller=product&id_product=${pid}`, { waitUntil: 'load' });
  res('store shows offer and old price', /22/.test(await store.locator('.current-price').first().innerText().catch(() => '')) && /28/.test(await store.locator('.regular-price').first().innerText().catch(() => '')));
  await store.goto(BASE + '/', { waitUntil: 'networkidle' });
  res('product in home promotions', await store.locator('.product-miniature', { hasText: NAME }).count() > 0);
  await post((await row()).locator('form:has(input[value=toggle_product]) button'));
  res('product: hide', (await store.goto(`${BASE}/index.php?controller=product&id_product=${pid}`)).status() === 404);
  await post((await row()).locator('form:has(input[value=toggle_product]) button'));
  res('product: show', (await store.goto(`${BASE}/index.php?controller=product&id_product=${pid}`)).status() === 200);

  // Catalogs
  const CAT = 'Catalogo QA ' + Date.now().toString().slice(-5);
  await p.goto(T.catalogs, { waitUntil: 'networkidle' });
  await p.fill('#nfp-cat-name', CAT); await p.selectOption('#nfp-cat-parent', '0'); await post(p.locator('.nfp-catalog-form button[type=submit]'));
  res('catalog: create', /creado/i.test(await flash()));
  await p.fill('#nfp-cat-name', 'Sub ' + CAT); await p.selectOption('#nfp-cat-parent', await p.locator('#nfp-cat-parent option', { hasText: 'Dentro de ' + CAT }).getAttribute('value'));
  await post(p.locator('.nfp-catalog-form button[type=submit]'));
  res('catalog: create subcatalog', /creado/i.test(await flash()));
  await store.goto(BASE + '/', { waitUntil: 'networkidle' });
  res('catalog + sub in store menu', await store.locator('.nf-mega__cat-link', { hasText: CAT }).count() > 0 && await store.locator('.nf-mega__subs a', { hasText: 'Sub ' + CAT }).count() > 0);
  const link = await p.locator('.nfp-catalog', { hasText: CAT }).first().locator('.nfp-catalog__link a').getAttribute('href');
  res('catalog link opens', (await store.goto(link)).status() === 200, link.replace(BASE, ''));
  let sub = p.locator('.nfp-catalog', { hasText: 'Sub ' + CAT }).first();
  await sub.locator('summary').click(); await sub.locator('input[name=name]').fill('Sub2 ' + CAT); await post(sub.locator('.nfp-inline-form button'));
  res('catalog: rename', /actualizado/i.test(await flash()));
  await post(p.locator('.nfp-catalog', { hasText: 'Sub2 ' + CAT }).first().locator('form:has(input[value=toggle_catalog]) button'));
  res('catalog: hide', await p.locator('.nfp-catalog', { hasText: 'Sub2 ' + CAT }).first().locator('.nfp-badge--off').count() === 1);
  await post(p.locator('.nfp-catalog', { hasText: 'Sub2 ' + CAT }).first().locator('form:has(input[value=delete_catalog]) button'));
  await post(p.locator('.nfp-catalog', { hasText: CAT }).first().locator('form:has(input[value=delete_catalog]) button'));
  res('catalog: delete', await p.locator('.nfp-catalog', { hasText: CAT }).count() === 0);

  // Portada
  await p.goto(T.home, { waitUntil: 'networkidle' });
  const nb = await p.locator('.nfp-banners .nfp-item').count();
  await p.setInputFiles('#nfp-banner', BANNER); await p.fill('#nfp-banner-title', 'Banner QA'); await p.fill('#nfp-banner-url', BASE + '/');
  await post(p.locator('.nfp-banner-form button[type=submit]'));
  res('portada: add banner', await p.locator('.nfp-banners .nfp-item').count() === nb + 1);
  const bn = () => p.locator('.nfp-banners .nfp-item', { hasText: 'Banner QA' }).first();
  await post(bn().locator('form:has(input[value=move_banner]) button').first());
  res('portada: move banner', await p.locator('.nfp-banners .nfp-item').evaluateAll(l => l.findIndex(x => x.innerText.includes('Banner QA'))) === nb - 1);
  await store.goto(BASE + '/', { waitUntil: 'networkidle' }); res('banner on store', await store.locator('.nf-hero img').count() === nb + 1);
  await post(bn().locator('form:has(input[value=toggle_banner]) button'));
  await store.goto(BASE + '/', { waitUntil: 'networkidle' }); res('portada: hide banner', await store.locator('.nf-hero img').count() === nb);
  await post(bn().locator('form:has(input[value=delete_banner]) button'));
  res('portada: delete banner', await p.locator('.nfp-banners .nfp-item').count() === nb);
  const promo = p.locator('.nfp-item', { hasText: NAME }).first();
  res('portada: product listed in promotions', await promo.count() === 1);
  await post(promo.locator('form:has(input[value=remove_promo]) button'));
  res('portada: remove from home', await p.locator('.nfp-item', { hasText: NAME }).count() === 0);

  // Orders
  for (const item of (process.env.ORDERS || '').split(',').filter(Boolean)) {
    const [ref, flow] = item.split(':');
    const log = [];
    for (const label of FLOWS[flow]) {
      await p.goto(T.orders, { waitUntil: 'networkidle' });
      const btn = p.locator('.nfp-item, .nfp-order', { hasText: ref }).first().locator('button', { hasText: label });
      if (!(await btn.count())) { log.push(label + ': missing'); continue; }
      await post(btn.first()); log.push(label + ': ' + ((await flash()) || 'done'));
    }
    res(`order ${ref} (${flow})`, !log.some(l => /missing|error/i.test(l)), log.join(', '));
  }

  // Customers (read only) and Customer Service not reachable
  await p.goto(`${BASE}/${process.env.ADMIN_DIR || 'admin-nf'}/index.php?controller=AdminCustomers`, { waitUntil: 'networkidle' }).catch(() => {});
  res('customers list opens', !/Acceso denegado|Access denied/i.test(await p.content()));
  await p.goto(T.orders, { waitUntil: 'networkidle' });
  res('Customer Service not in menu', !(await p.locator('.nav-bar a.link', { hasText: /Servicio al cliente/i }).count()));

  await post((await row()).locator('form:has(input[value=delete_product]) button'));
  res('product: delete (cleanup)', /eliminado/i.test(await flash()));
  res('no JS errors', !errors.length, [...new Set(errors)].slice(0, 3).join(' | '));
  await b.close(); done();
})().catch(e => { console.error('FAILED', e.message.split('\n')[0]); process.exitCode = 1; });
