// Accessibility (WCAG 2.1 A/AA) with axe-core on the main store pages, desktop and phone,
// and on the Mi Tienda panel when CREDS (owner-profile account) is given.
// Fails on "critical" and "serious" issues; "moderate"/"minor" are listed as warnings.
const fs = require('fs');
const { BASE, launch, res, done, adminLogin } = require('./lib');

const AXE = fs.readFileSync(require.resolve('axe-core/axe.min.js'), 'utf8');
const BLOCKING = ['critical', 'serious'];

async function audit(page, label) {
  await page.addScriptTag({ content: AXE });
  const result = await page.evaluate(async () => {
    // eslint-disable-next-line no-undef
    const r = await axe.run(document, { runOnly: { type: 'tag', values: ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa'] } });
    return r.violations.map(v => ({ id: v.id, impact: v.impact, help: v.help, nodes: v.nodes.length, sample: v.nodes.slice(0, 2).map(n => n.target.join(' ')) }));
  });
  const blocking = result.filter(v => BLOCKING.includes(v.impact));
  res(`${label}: no critical/serious issues`, !blocking.length, blocking.map(v => `${v.impact} ${v.id} ×${v.nodes} (${v.sample.join(', ')})`).join(' | '));
  for (const v of result.filter(x => !BLOCKING.includes(x.impact))) console.log(`     warn ${label}: ${v.impact} ${v.id} ×${v.nodes} — ${v.help}`);
}

(async () => {
  const b = await launch();
  for (const [device, opts] of [['desktop', { viewport: { width: 1440, height: 900 } }], ['phone', { viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true }]]) {
    const p = await (await b.newContext(opts)).newPage();
    await p.goto(BASE + '/', { waitUntil: 'networkidle' });
    const cat = await p.locator('.nf-mega__cat-link').first().getAttribute('href');
    const pages = [['home', BASE + '/'], ['catalog', cat], ['contact', BASE + '/contactenos']];
    await p.goto(cat, { waitUntil: 'domcontentloaded' });
    pages.push(['product', await p.locator('.product-miniature a.thumbnail, .product-miniature .product-thumbnail').first().getAttribute('href')]);
    for (const [name, url] of pages) {
      await p.goto(url, { waitUntil: 'networkidle' });
      await audit(p, `${device} ${name}`);
    }
    await p.goto(pages[3][1], { waitUntil: 'networkidle' });
    await p.locator('button.add-to-cart').first().click();
    await p.waitForFunction(() => /[1-9]/.test((document.querySelector('.cart-products-count') || {}).textContent || ''), null, { timeout: 15000 });
    await p.goto(BASE + '/index.php?controller=cart&action=show', { waitUntil: 'networkidle' });
    await audit(p, `${device} cart`);
    await Promise.all([p.waitForSelector('#customer-form', { timeout: 20000 }), p.locator('.cart-detailed-actions a').first().click()]);
    await audit(p, `${device} checkout`);
  }
  if (process.env.CREDS) {
    const p = await (await b.newContext({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true })).newPage();
    await adminLogin(p);
    const tabs = await p.locator('a.nfp-tab').evaluateAll(a => a.map(x => [x.innerText.replace(/^[a-z_0-9]+\s*/, '').trim(), x.href]));
    for (const [name, url] of tabs) {
      await p.goto(url, { waitUntil: 'networkidle' });
      // Audit only the Mi Tienda area (the PrestaShop admin shell around it is not ours).
      await p.addScriptTag({ content: AXE });
      const result = await p.evaluate(async () => {
        // eslint-disable-next-line no-undef
        const r = await axe.run({ include: ['.nfp'] }, { runOnly: { type: 'tag', values: ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa'] } });
        return r.violations.map(v => ({ id: v.id, impact: v.impact, nodes: v.nodes.length, sample: v.nodes.slice(0, 2).map(n => n.target.join(' ')) }));
      });
      const blocking = result.filter(v => BLOCKING.includes(v.impact));
      res(`panel ${name}: no critical/serious issues`, !blocking.length, blocking.map(v => `${v.impact} ${v.id} ×${v.nodes} (${v.sample.join(', ')})`).join(' | '));
      for (const v of result.filter(x => !BLOCKING.includes(x.impact))) console.log(`     warn panel ${name}: ${v.impact} ${v.id} ×${v.nodes}`);
    }
  }
  await b.close(); done();
})().catch(e => { console.error('FAILED', e.message.split('\n')[0]); process.exitCode = 1; });
