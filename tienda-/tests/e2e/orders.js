// Order dispatch from Mi Tienda > Pedidos: each state change shows the WhatsApp notice with the
// right message, and "Enviado" stores the tracking number (guía).
// ORDER=<reference> (a fresh order made with checkout.js), FLOW=home|pickup.
const { BASE, launch, res, done, adminLogin } = require('./lib');

const REF = process.env.ORDER;
const FLOW = process.env.FLOW || 'home';
const GUIA = 'GUIA-' + Date.now().toString().slice(-6);
const STEPS = FLOW === 'pickup'
  ? [['Pago recibido', /confirmamos el pago/i], ['Listo para retirar', /listo para retirar/i], ['Entregado', /fue entregado/i]]
  : [['Pago recibido', /confirmamos el pago/i], ['Enviado', new RegExp('ya fue enviado.*' + GUIA, 'i')], ['Entregado', /fue entregado/i]];

(async () => {
  if (!REF) throw new Error('Set ORDER=<order reference>');
  const b = await launch();
  const p = await (await b.newContext({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true })).newPage();
  const errors = []; p.on('pageerror', e => errors.push(e.message)); p.on('dialog', d => d.accept());
  await adminLogin(p);
  const ordersUrl = await p.locator('a.nfp-tab').nth(2).evaluate(a => a.href);

  await p.goto(ordersUrl, { waitUntil: 'networkidle' });
  const card = () => p.locator('.nfp-order', { hasText: REF }).first();
  const wa = await card().locator('a.nfp-btn--whatsapp').getAttribute('href');
  res('new order: WhatsApp link asks for the transfer', /wa\.me\/593\d+/.test(wa) && /transferencia/i.test(decodeURIComponent(wa)), decodeURIComponent(wa.split('text=')[1] || '').slice(0, 70));

  for (const [label, expected] of STEPS) {
    await p.goto(ordersUrl, { waitUntil: 'networkidle' });
    const form = card().locator('form', { has: p.locator('button', { hasText: label }) }).first();
    if (label === 'Enviado') {
      res('"Enviado" asks for the tracking number', await form.locator('input[name=tracking]').count() === 1);
      await form.locator('input[name=tracking]').fill(GUIA);
    }
    await Promise.all([p.waitForNavigation({ waitUntil: 'networkidle' }), form.locator('button[type=submit]').click()]);
    const notify = p.locator('.nfp-order.is-notify .nfp-notify');
    const text = (await notify.locator('blockquote').innerText().catch(() => '')).replace(/\s+/g, ' ');
    const href = await notify.locator('a.nfp-btn--whatsapp').getAttribute('href').catch(() => '');
    res(`${label}: WhatsApp notice with the right message`, expected.test(text) && text.includes(REF) && decodeURIComponent(href || '').includes(REF), text.slice(0, 90));
    if (label === 'Enviado') res('tracking number shown on the order', (await p.locator('.nfp-order.is-notify').innerText()).includes(GUIA), GUIA);
  }
  res('no JS errors', !errors.length, [...new Set(errors)].slice(0, 3).join(' | '));
  console.log('GUIA=' + GUIA);
  await b.close(); done();
})().catch(e => { console.error('FAILED', e.message.split('\n')[0]); process.exitCode = 1; });
