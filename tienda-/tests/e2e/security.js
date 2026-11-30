// Passive security check of a NatuFitness store: HTTPS, security headers, cookie flags,
// version disclosure and files that must never be reachable. Read-only GET/HEAD requests.
const { BASE, res, done } = require('./lib');

const host = new URL(BASE).host;
const get = (path, opts = {}) => fetch(BASE + path, { redirect: 'manual', ...opts });

(async () => {
  // HTTPS
  if (BASE.startsWith('https://')) {
    const http = await fetch('http://' + host + '/', { redirect: 'manual' }).catch(() => null);
    res('HTTP redirects to HTTPS', !!http && [301, 302, 307, 308].includes(http.status) && /^https:/.test(http.headers.get('location') || ''), http ? `${http.status} → ${http.headers.get('location')}` : 'no answer');
  }
  const home = await get('/');
  const h = k => home.headers.get(k) || '';
  res('home answers 200', home.status === 200, String(home.status));
  if (BASE.startsWith('https://')) res('HSTS header', /max-age=\d{6,}/.test(h('strict-transport-security')), h('strict-transport-security') || 'missing');
  res('X-Content-Type-Options: nosniff', /nosniff/i.test(h('x-content-type-options')), h('x-content-type-options') || 'missing');
  res('clickjacking protection (X-Frame-Options or CSP frame-ancestors)', /sameorigin|deny/i.test(h('x-frame-options')) || /frame-ancestors/i.test(h('content-security-policy')), h('x-frame-options') || 'missing');
  res('Referrer-Policy', !!h('referrer-policy'), h('referrer-policy') || 'missing');
  res('no PHP version in X-Powered-By', !/php/i.test(h('x-powered-by')), h('x-powered-by') || 'hidden');
  res('no server version in Server header', !/\d/.test(h('server')), h('server') || 'hidden');

  // Session cookie flags (PrestaShop front cookie)
  const cookies = home.headers.getSetCookie ? home.headers.getSetCookie() : [];
  const ps = cookies.filter(c => /^PrestaShop-/i.test(c));
  if (ps.length) {
    res('store cookie is HttpOnly', ps.every(c => /httponly/i.test(c)));
    if (BASE.startsWith('https://')) res('store cookie is Secure', ps.every(c => /;\s*secure/i.test(c)));
    res('store cookie has SameSite', ps.every(c => /samesite=/i.test(c)));
  }

  // Files and folders that must not be public
  const mustBlock = ['/.env', '/.git/config', '/docker-compose.yml', '/app/config/parameters.php', '/config/settings.inc.php',
    '/var/logs/', '/var/cache/', '/install/', '/install-done/', '/admin/', '/phpinfo.php', '/composer.json', '/vendor/composer/installed.json',
    '/modules/nf_panel/nf_panel.php', '/scripts/setup-mail.php', '/backups/', '/download/', '/upload/', '/img/'];
  const exposed = [];
  for (const path of mustBlock) {
    const r = await get(path);
    const body = r.status === 200 ? (await r.text()).slice(0, 4000) : '';
    const leak = r.status === 200 && (/Index of|DB_PASSWD|database_password|parameters|"packages"|\[core\]|PHP Version|<\?php/i.test(body) || /\.(env|yml|json|php)$/.test(path) && body.length > 0 && !/<html/i.test(body));
    if (leak) exposed.push(`${path} (${r.status})`);
  }
  res('no sensitive files or directory listings reachable', !exposed.length, exposed.join(', '));

  // Admin panel: not linked from the store, login page not indexed
  const homeHtml = await (await get('/')).text();
  res('admin folder not linked from the store', !/admin-nf/i.test(homeHtml));
  const login = await fetch(BASE + '/admin-nf/', { redirect: 'follow' });
  const loginHtml = await login.text();
  res('admin login asks robots not to index', /noindex/i.test(loginHtml) || /noindex/i.test(login.headers.get('x-robots-tag') || ''));
  const robots = await (await get('/robots.txt')).text().catch(() => '');
  res('robots.txt does not reveal the admin folder', !/admin-nf/i.test(robots));

  // Debug mode off
  const missing = await get('/index.php?controller=nonexistent-' + Date.now());
  const missingHtml = await missing.text();
  res('debug mode off (no stack traces on errors)', !/Stack trace|Symfony\\Component|Whoops|vendor\/symfony/i.test(missingHtml), String(missing.status));

  done();
})().catch(e => { console.error('FAILED', e.message.split('\n')[0]); process.exitCode = 1; });
