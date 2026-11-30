// Guest purchase with bank transfer. VP=desktop|android|iphone, SHIP=home|pickup.
// Uses @natufitness.test emails so test orders can be purged (setup-owner.php --purge-demo-orders).
const { BASE, launch, res, done } = require('./lib');
const VP = process.env.VP || 'desktop';
const SIZES = { desktop: { width: 1440, height: 900 }, android: { width: 360, height: 740 }, iphone: { width: 390, height: 844 } };

(async () => {
  const engine = VP === 'iphone' ? 'webkit' : 'chromium';
  const b = await launch(engine);
  const mobile = VP !== 'desktop';
  const p = await (await b.newContext({ viewport: SIZES[VP], isMobile: mobile && engine === 'chromium', hasTouch: mobile })).newPage();
  const errors = []; p.on('pageerror', e => errors.push(e.message));
  const step = async (name, fn) => { try { await fn(); res(name, true); } catch (e) { res(name, false, e.message.split('\n')[0]); await p.screenshot({ path: `${__dirname}/fail-${VP}-${name.replace(/\W+/g, '-')}.png`, fullPage: true }); throw e; } };

  await step('open a product', async () => {
    await p.goto(BASE + '/', { waitUntil: 'domcontentloaded' });
    await p.goto(await p.locator('.product-miniature a.thumbnail, .product-miniature .product-thumbnail').first().getAttribute('href'), { waitUntil: 'networkidle' });
  });
  await step('add to cart', async () => {
    await p.locator('button.add-to-cart').first().click();
    await p.waitForFunction(() => /[1-9]/.test((document.querySelector('.cart-products-count') || {}).textContent || ''), null, { timeout: 15000 });
  });
  await step('cart → checkout', async () => {
    await p.goto(BASE + '/index.php?controller=cart&action=show', { waitUntil: 'networkidle' });
    await Promise.all([p.waitForSelector('#customer-form', { timeout: 20000 }), p.locator('.cart-detailed-actions a').first().click()]);
  });
  await step('customer details', async () => {
    const f = p.locator('#customer-form');
    await f.locator('[name=firstname]').fill('Cliente'); await f.locator('[name=lastname]').fill('Prueba');
    await f.locator('[name=email]').fill(process.env.EMAIL || `qa-${Date.now()}@natufitness.test`);
    for (const cb of await f.locator('input[type=checkbox][required]').all()) await cb.check();
    await f.locator('button[name=continue]').click();
    await p.waitForSelector('[name=address1]', { timeout: 15000 });
  });
  await step('address', async () => {
    const set = async (n, v) => { const l = p.locator(`[name=${n}]:visible`); if (await l.count()) await l.first().fill(v); };
    await set('address1', 'Av. Amazonas N24-100'); await set('city', 'Quito'); await set('postcode', '170150'); await set('phone', '0991234567'); await set('phone_mobile', '0991234567');
    const st = p.locator('select[name=id_state]:visible'); if (await st.count()) await st.selectOption({ index: 1 });
    await p.locator('button[name=confirm-addresses]').click();
    await p.waitForSelector('.delivery-option', { timeout: 15000 });
  });
  await step('delivery: ' + (process.env.SHIP || 'home'), async () => {
    const opt = p.locator('.delivery-option').filter({ hasText: process.env.SHIP === 'pickup' ? /retiro/i : /domicilio|env[ií]o/i }).first();
    await opt.locator('input[type=radio]').check({ force: true }); await p.waitForTimeout(1200);
    await p.locator('button[name=confirmDeliveryOption]:visible').click();
    await p.waitForSelector('.payment-options', { timeout: 15000 });
  });
  await step('pay by bank transfer', async () => {
    await p.locator('input[data-module-name=ps_wirepayment]').check({ force: true });
    const t = p.locator('input[name="conditions_to_approve[terms-and-conditions]"]'); if (await t.count()) await t.check({ force: true });
    await Promise.all([p.waitForURL(/order-confirmation|confirmacion-pedido/, { timeout: 30000 }), p.locator('#payment-confirmation button').click()]);
  });
  const ref = ((await p.locator('#order-details li').first().innerText().catch(() => '')).match(/[A-Z]{9}/) || [''])[0];
  res('order confirmation with reference', !!ref, ref);
  res('bank accounts shown', await p.locator('text=/Pichincha|Pac[ií]fico|Produbanco/').count() > 0);
  res('send order by WhatsApp button', await p.locator('a[href*="wa.me"], a[href*="whatsapp"]').count() > 0);
  res('no JS errors', !errors.length, [...new Set(errors)].slice(0, 3).join(' | '));
  console.log('ORDER_REF=' + ref);
  const wa = await p.locator('a.nf-confirm__wa').first().getAttribute('href').catch(() => '');
  if (wa) console.log('WA_LINK=' + wa);
  await b.close(); done();
})().catch(() => { process.exitCode = 1; });
