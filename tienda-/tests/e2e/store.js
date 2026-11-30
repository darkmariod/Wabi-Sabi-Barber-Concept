// Storefront: home, every catalog in the menu, one product per catalog, search, extras, mobile menu.
const { BASE, launch, res, done } = require('./lib');

(async () => {
  const b = await launch();
  const p = await (await b.newContext({ viewport: { width: 1440, height: 900 } })).newPage();
  const errors = []; p.on('pageerror', e => errors.push(e.message));
  const bad = []; p.on('response', r => { if (r.status() >= 400 && !/favicon/.test(r.url())) bad.push(r.status() + ' ' + r.url().replace(BASE, '')); });

  const home = await p.goto(BASE + '/', { waitUntil: 'networkidle' });
  await p.evaluate(async () => { for (let y = 0; y < document.body.scrollHeight; y += 600) { scrollTo(0, y); await new Promise(r => setTimeout(r, 80)); } });
  const broken = await p.evaluate(() => [...document.images].filter(i => i.complete && i.currentSrc && i.naturalWidth === 0).length);
  res('home opens', home.status() === 200);
  res('home banners', await p.locator('.nf-hero img').count() > 0, (await p.locator('.nf-hero img').count()) + ' banners');
  res('home products', await p.locator('.product-miniature').count() > 0, (await p.locator('.product-miniature').count()) + ' products');
  res('no broken images on home', broken === 0, broken + ' broken');

  const ck = p.locator('button', { hasText: 'Solo necesarias' });
  res('cookie banner', await ck.count() > 0); if (await ck.count()) await ck.click();
  res('WhatsApp button', await p.locator('a[href*="wa.me"], a[href*="whatsapp"]').count() > 0);
  const bank = p.locator('footer button, footer a').filter({ has: p.locator('img[alt*="Pichincha" i], img[alt*="Pac" i], img[alt*="Produbanco" i]') }).first();
  if (await bank.count()) { await bank.click(); await p.waitForTimeout(500); const t = await p.locator('dialog[open], .modal.show, [role=dialog]').first().innerText().catch(() => ''); res('bank logo shows account number', /\d{8,}/.test(t)); await p.keyboard.press('Escape'); }
  else res('bank logo shows account number', false, 'no bank button');
  res('DeUna hidden until its QR exists', !(await p.locator('footer img[alt*="DeUna" i]:visible').count()));

  const cats = [...new Set(await p.locator('.nf-mega__cat-link, .nf-mega__subs a').evaluateAll(a => a.map(x => x.href)))];
  res('catalogs in menu', cats.length > 0, cats.length + ' links');
  const catFail = [], empty = [], prodFail = []; let prodOk = 0;
  for (const url of cats) {
    const rc = await p.goto(url, { waitUntil: 'domcontentloaded' });
    if (rc.status() !== 200) { catFail.push(rc.status() + ' ' + url); continue; }
    const first = await p.locator('.product-miniature a.thumbnail, .product-miniature .product-thumbnail').first().getAttribute('href').catch(() => null);
    if (!first) { empty.push(url.replace(BASE, '')); continue; }
    const rp = await p.goto(first, { waitUntil: 'load' });
    const img = await p.evaluate(() => { const i = document.querySelector('.product-cover img, .product-images img'); return !!i && i.naturalWidth > 0; });
    const cart = await p.locator('button.add-to-cart').count();
    if (rp.status() === 200 && img && cart) prodOk++; else prodFail.push(`${rp.status()} img=${img} cart=${cart} ${first}`);
  }
  res('every catalog page opens', !catFail.length, catFail.join(', '));
  res('no empty catalogs', !empty.length, empty.join(', '));
  res('one product per catalog opens with photo and cart button', !prodFail.length, `${prodOk} ok ${prodFail.join(', ')}`);

  await p.goto(cats[0], { waitUntil: 'networkidle' });
  const facet = p.locator('#search_filters .facet input[type=checkbox]').first();
  if (await facet.count()) { await facet.check({ force: true }); await p.waitForTimeout(2000); res('sidebar filter', /q=/.test(p.url()) && await p.locator('.product-miniature').count() > 0); }
  else res('sidebar filter', false, 'no filters');

  const rs = await p.goto(BASE + '/busqueda?controller=search&s=proteina', { waitUntil: 'domcontentloaded' });
  res('search "proteina"', rs.status() === 200 && await p.locator('.product-miniature').count() > 0, (await p.locator('.product-miniature').count()) + ' results');
  for (const path of ['/contactenos', '/content/1-entrega']) { const r = await p.goto(BASE + path).catch(() => null); res('page ' + path, r && r.status() === 200); }

  const m = await (await b.newContext({ viewport: { width: 375, height: 812 }, isMobile: true, hasTouch: true })).newPage();
  await m.goto(BASE + '/', { waitUntil: 'networkidle' });
  res('mobile: no horizontal scroll', (await m.evaluate(() => document.documentElement.scrollWidth - innerWidth)) <= 0);
  await m.locator('#menu-icon').click(); await m.waitForTimeout(600);
  const plus = await m.locator('text=NUESTROS PRODUCTOS').boundingBox();
  if (plus) { await m.mouse.click(353, plus.y + plus.height / 2); await m.waitForTimeout(800); }
  res('mobile menu shows catalogs', await m.locator('a:visible').evaluateAll(a => a.filter(x => /\/\d+-/.test(x.getAttribute('href') || '')).length) > 0);

  res('no HTTP errors', !bad.length, [...new Set(bad)].slice(0, 5).join(', '));
  res('no JS errors', !errors.length, [...new Set(errors)].slice(0, 3).join(' | '));
  await b.close(); done();
})().catch(e => { console.error('FAILED', e.message.split('\n')[0]); process.exit(1); });
