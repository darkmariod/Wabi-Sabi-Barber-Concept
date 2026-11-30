// WhatsApp links: on phones they open the WhatsApp app (whatsapp://send) in the same page and
// keep the prefilled text; on computers they keep opening wa.me in a new tab.
// Optional CREDS (owner-profile account) also checks the panel's order buttons.
const { devices } = require('playwright-core');
const { BASE, launch, res, done, adminLogin } = require('./lib');

const RECORDER = () => { window.__nfGoTo = []; window.nfGoTo = url => window.__nfGoTo.push(url); };

async function checkPhone(engine, device, label) {
  const b = await launch(engine);
  const ctx = await b.newContext({ ...devices[device] });
  await ctx.addInitScript(RECORDER);
  const p = await ctx.newPage();
  let popups = 0; ctx.on('page', () => popups++);
  await p.goto(BASE + '/', { waitUntil: 'networkidle' });
  const ck = p.locator('button', { hasText: 'Solo necesarias' }); if (await ck.count()) await ck.click();

  await p.locator('a.nf-whatsapp').click();
  await p.waitForTimeout(200);
  let calls = await p.evaluate(() => window.__nfGoTo);
  res(`${label}: floating button opens the WhatsApp app`, /^whatsapp:\/\/send\?phone=593\d+$/.test(calls[0] || ''), calls[0]);

  await p.evaluate(() => { window.__nfGoTo = []; });
  await p.locator('a.nf-pay__wa').first().evaluate(a => a.click());
  await p.waitForTimeout(200);
  calls = await p.evaluate(() => window.__nfGoTo);
  const text = decodeURIComponent((calls[0] || '').split('text=')[1] || '');
  res(`${label}: "send receipt" keeps its message`, /^whatsapp:\/\/send\?phone=593\d+&text=/.test(calls[0] || '') && /comprobante/i.test(text), text.slice(0, 60));

  res(`${label}: no new browser tab`, popups === 0, popups + ' tabs');
  res(`${label}: page stays put`, new URL(p.url()).pathname === '/', p.url());
  await b.close();
}

(async () => {
  await checkPhone('chromium', 'Pixel 5', 'Android');
  await checkPhone('webkit', 'iPhone 13', 'iPhone');

  // Desktop keeps wa.me in a new tab.
  const b = await launch();
  const ctx = await b.newContext({ viewport: { width: 1440, height: 900 } });
  await ctx.addInitScript(RECORDER);
  const p = await ctx.newPage();
  await p.goto(BASE + '/', { waitUntil: 'networkidle' });
  const [popup] = await Promise.all([ctx.waitForEvent('page', { timeout: 10000 }).catch(() => null), p.locator('a.nf-whatsapp').click()]);
  res('Desktop: opens wa.me in a new tab', !!popup && (await p.evaluate(() => window.__nfGoTo.length)) === 0, popup ? popup.url().slice(0, 60) : 'no tab');
  await b.close();

  // Panel order buttons on a phone (needs an owner-profile account).
  if (process.env.CREDS) {
    const pb = await launch('chromium');
    const pctx = await pb.newContext({ ...devices['Pixel 5'] });
    await pctx.addInitScript(RECORDER);
    const pp = await pctx.newPage();
    await adminLogin(pp);
    await pp.goto(await pp.locator('a.nfp-tab').nth(2).evaluate(a => a.href.replace(/&filter=[^&]*/, '') + '&filter=all'), { waitUntil: 'networkidle' });
    const btn = pp.locator('a.nfp-btn--whatsapp').first();
    if (await btn.count()) {
      await btn.click(); await pp.waitForTimeout(200);
      const call = (await pp.evaluate(() => window.__nfGoTo))[0] || '';
      res('Panel (Android): order button opens the WhatsApp app with the message', /^whatsapp:\/\/send\?phone=593\d+&text=Hola/.test(call), decodeURIComponent(call).slice(0, 70));
    } else {
      res('Panel (Android): order button opens the WhatsApp app with the message', false, 'no orders with a phone to test');
    }
    await pb.close();
  }
  done();
})().catch(e => { console.error('FAILED', e.message.split('\n')[0]); process.exitCode = 1; });
