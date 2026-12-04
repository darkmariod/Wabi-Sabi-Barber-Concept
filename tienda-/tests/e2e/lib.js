// Shared helpers. Browsers come from the local Playwright cache (no download).
// BASE: store URL (default http://localhost:8088). CREDS: file with QA_EMAIL / QA_PASSWORD.
const { chromium, webkit } = require('playwright-core');
const fs = require('fs');
const os = require('os');

const BASE = (process.env.BASE || 'http://localhost:8088').replace(/\/$/, '');
const CACHE = os.homedir() + '/Library/Caches/ms-playwright';

// Installed Chromium-based browsers used when Playwright's own browsers are not downloaded.
const SYSTEM_CHROMIUM = [
  process.env.CHROME_PATH,
  '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',
  '/Applications/Brave Browser.app/Contents/MacOS/Brave Browser',
  '/Applications/Microsoft Edge.app/Contents/MacOS/Microsoft Edge',
].filter(Boolean);

function launch(engine = 'chromium') {
  const dirs = fs.existsSync(CACHE) ? fs.readdirSync(CACHE) : [];
  if (engine === 'webkit') {
    const wk = dirs.filter(d => d.startsWith('webkit-')).sort().pop();
    if (wk && fs.existsSync(`${CACHE}/${wk}/pw_run.sh`)) return webkit.launch({ executablePath: `${CACHE}/${wk}/pw_run.sh` });
    console.log('note: WebKit not installed, using Chromium with the same device settings');
  }
  const sh = dirs.filter(d => d.startsWith('chromium_headless_shell-')).sort().pop();
  const exe = (sh && fs.readdirSync(`${CACHE}/${sh}`).map(d => `${CACHE}/${sh}/${d}/chrome-headless-shell`).find(fs.existsSync))
    || SYSTEM_CHROMIUM.find(fs.existsSync);
  return chromium.launch(exe ? { executablePath: exe, headless: true } : {});
}

function creds() {
  const file = process.env.CREDS;
  if (!file) throw new Error('Set CREDS=/path/to/file with QA_EMAIL and QA_PASSWORD');
  return Object.fromEntries(fs.readFileSync(file, 'utf8').trim().split('\n').map(l => l.split(/=(.*)/s).slice(0, 2)));
}

let failures = 0;
function res(name, ok, info = '') {
  if (!ok) failures++;
  console.log(`${ok ? 'ok  ' : 'FAIL'} ${name}${info ? ' — ' + info : ''}`);
}
function done() {
  console.log(failures ? `\n${failures} check(s) failed` : '\nall checks passed');
  process.exitCode = failures ? 1 : 0;
}

async function adminLogin(page, admin = process.env.ADMIN_DIR || 'admin-nf') {
  const c = creds();
  await page.goto(`${BASE}/${admin}/`, { waitUntil: 'networkidle' });
  await page.fill('input[name=email]', c.QA_EMAIL);
  await page.fill('input[name=passwd]', c.QA_PASSWORD);
  await Promise.all([page.waitForLoadState('networkidle'), page.click('button[name=submitLogin], #submit_login')]);
  await page.waitForSelector('a.nfp-tab', { timeout: 30000 });
}

module.exports = { BASE, launch, res, done, adminLogin };
