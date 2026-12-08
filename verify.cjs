const puppeteer = require('puppeteer-core');
const http = require('http'), fs = require('fs'), path = require('path');
const ROOT = path.join(__dirname, 'dist');
const MIME = { '.html':'text/html', '.js':'text/javascript', '.css':'text/css', '.svg':'image/svg+xml', '.png':'image/png', '.json':'application/json' };
const server = http.createServer((req, res) => {
  let p = decodeURIComponent(req.url.split('?')[0]);
  let f = path.join(ROOT, p);
  if (!fs.existsSync(f) || fs.statSync(f).isDirectory()) f = path.join(ROOT, 'index.html');
  res.writeHead(200, { 'Content-Type': MIME[path.extname(f)] || 'application/octet-stream' });
  fs.createReadStream(f).pipe(res);
});
const BASE = 'http://127.0.0.1:4173';
const errors = [];
const log = (...a) => console.log(...a);

async function setVal(pg, sel, val, idx = 0) {
  await pg.evaluate((sel, val, idx) => {
    const el = document.querySelectorAll(sel)[idx];
    const set = Object.getOwnPropertyDescriptor(window.HTMLInputElement.prototype, 'value').set;
    set.call(el, val);
    el.dispatchEvent(new Event('input', { bubbles: true }));
  }, sel, val, idx);
}
async function clickText(pg, text, tag = '*') {
  const ok = await pg.evaluate((text, tag) => {
    const els = [...document.querySelectorAll(tag)].filter(e => e.innerText && e.innerText.trim().includes(text));
    const el = els[els.length - 1];
    if (!el) return false;
    (el.closest('button,a') || el).click();
    return true;
  }, text, tag);
  if (!ok) throw new Error('not found: ' + text);
}
const shot = async (pg, name) => {
  await new Promise(r => setTimeout(r, 700));
  const h = await pg.evaluate(() => document.documentElement.scrollHeight);
  const vh = pg.viewport().height;
  await pg.setViewport({ width: pg.viewport().width, height: Math.min(h, 2600), deviceScaleFactor: 1 });
  await new Promise(r => setTimeout(r, 350));
  await pg.screenshot({ path: 'shots/' + name + '.png' });
  await pg.setViewport({ width: pg.viewport().width, height: vh, deviceScaleFactor: 1 });
  log('  shot', name, 'h=' + h);
};

(async () => {
  await new Promise(r => server.listen(4173, r));
  const b = await puppeteer.launch({ executablePath: '/usr/bin/google-chrome', headless: 'new', args: ['--no-sandbox', '--disable-gpu'] });
  const pg = await b.newPage();
  await pg.setViewport({ width: 1440, height: 950, deviceScaleFactor: 1 });
  pg.on('console', m => { if (m.type() === 'error') errors.push(pg.url() + ' :: ' + m.text()); });
  pg.on('pageerror', e => errors.push(pg.url() + ' :: PAGEERROR ' + e.message));

  log('1 landing'); await pg.goto(BASE + '/', { waitUntil: 'networkidle0' });
  log('  h1:', await pg.$eval('h1', e => e.innerText.slice(0, 80)));
  await shot(pg, 'app-01-landing');

  log('2 signup');
  await pg.goto(BASE + '/signup', { waitUntil: 'networkidle0' });
  const inputs = await pg.$$eval('form .input', els => els.length);
  log('  inputs:', inputs);
  await setVal(pg, 'form .input', 'منى عبد الرحمن', 0);
  await setVal(pg, 'form .input', '01012345678', 1);
  await setVal(pg, 'form .input', 'mona.test@example.com', 2);
  await setVal(pg, 'form .input', '12345678', 3);
  await clickText(pg, 'إنشاء الحساب', 'button');
  await new Promise(r => setTimeout(r, 1200));
  log('  url after signup:', pg.url());
  await shot(pg, 'app-02-home');

  log('3 doctors'); await pg.goto(BASE + '/doctors', { waitUntil: 'networkidle0' });
  log('  cards:', await pg.$$eval('.doctor-card, .doc-card, [class*=doc]', e => e.length));
  await shot(pg, 'app-03-doctors');

  log('4 doctor + booking');
  await pg.goto(BASE + '/doctor/d1', { waitUntil: 'networkidle0' });
  await shot(pg, 'app-04-doctor');
  await pg.click('.slot');
  await clickText(pg, 'تأكيد الحجز', 'button');
  await new Promise(r => setTimeout(r, 900));
  log('  url:', pg.url());
  const bookTxt = await pg.evaluate(() => document.body.innerText);
  log('  has MC code:', /MC-\d{4}/.test(bookTxt));
  await shot(pg, 'app-05-booking');

  log('5 file'); await pg.goto(BASE + '/file', { waitUntil: 'networkidle0' });
  await shot(pg, 'app-06-file');

  log('6 prescription'); await pg.goto(BASE + '/prescription', { waitUntil: 'networkidle0' });
  await shot(pg, 'app-07-prescription');

  log('7 assistant');
  await pg.goto(BASE + '/assistant', { waitUntil: 'networkidle0' });
  await pg.click('form.chat-input input');
  await pg.type('form.chat-input input', 'إيه معنى HbA1c؟');
  await pg.keyboard.press('Enter');
  await new Promise(r => setTimeout(r, 900));
  const aiTxt = await pg.evaluate(() => document.body.innerText);
  log('  disclaimer visible:', /تشخيص/.test(aiTxt));
  await shot(pg, 'app-08-assistant');

  log('8 mobile 390');
  await pg.setViewport({ width: 390, height: 844, deviceScaleFactor: 2 });
  await pg.goto(BASE + '/home', { waitUntil: 'networkidle0' });
  await new Promise(r => setTimeout(r, 1500));
  const mob = await pg.evaluate(() => {
    const side = document.querySelector('.side'), tog = document.querySelector('.side-toggle');
    const cs = side && getComputedStyle(side);
    return { sideTransform: cs && cs.transform, sideVisible: side && side.getBoundingClientRect().right > 0, toggle: tog && getComputedStyle(tog).display, scrollW: document.documentElement.scrollWidth, clientW: document.documentElement.clientWidth };
  });
  log('  mobile:', JSON.stringify(mob));
  const off = await pg.evaluate(() => {
    const w = document.documentElement.clientWidth, out = [];
    document.querySelectorAll('*').forEach(e => {
      const r = e.getBoundingClientRect();
      if (r.width > 0 && (r.right > w + 1 || r.left < -1)) {
        out.push({ tag: e.tagName.toLowerCase(), cls: (e.className || '').toString().slice(0, 40), w: Math.round(r.width), l: Math.round(r.left), r: Math.round(r.right) });
      }
    });
    return out.slice(0, 14);
  });
  log('  overflow offenders:', JSON.stringify(off, null, 1));
  await shot(pg, 'app-09-phone-home');
  await pg.click('.side-toggle');
  await new Promise(r => setTimeout(r, 600));
  await shot(pg, 'app-10-phone-menu');
  await pg.setViewport({ width: 1440, height: 950, deviceScaleFactor: 1 });

  log('9 admin gate as patient');
  await pg.goto(BASE + '/admin', { waitUntil: 'networkidle0' });
  const gate = await pg.evaluate(() => document.body.innerText);
  log('  gate shown:', /الشاشة دي لـ/.test(gate));
  await shot(pg, 'app-11-admin-gate');
  await clickText(pg, 'ادخل بحساب مسؤول نظام التجريبي', 'button');
  await new Promise(r => setTimeout(r, 1200));
  log('  url:', pg.url());
  const adm = await pg.evaluate(() => document.body.innerText);
  log('  admin has bookings table:', /أحدث الحجوزات/.test(adm));
  await shot(pg, 'app-12-admin');

  log('10 doctor dashboard');
  await pg.goto(BASE + '/doctor-dashboard', { waitUntil: 'networkidle0' });
  const g2 = await pg.evaluate(() => document.body.innerText);
  if (/الشاشة دي لـ/.test(g2)) { await clickText(pg, 'ادخل بحساب طبيب التجريبي', 'button'); await new Promise(r => setTimeout(r, 1200)); }
  log('  url:', pg.url());
  await shot(pg, 'app-13-doctor-dash');

  log('11 landing no-diagnosis copy + reload persistence');
  await pg.goto(BASE + '/', { waitUntil: 'networkidle0' });
  const land = await pg.evaluate(() => document.body.innerText);
  log('  landing mentions تشخيص:', /تشخيص/.test(land));
  await pg.goto(BASE + '/home', { waitUntil: 'networkidle0' });
  log('  /home still signed in:', !/تسجيل الدخول/.test(await pg.evaluate(() => document.body.innerText)));

  log('\nCONSOLE ERRORS:', errors.length);
  errors.slice(0, 20).forEach(e => log(' -', e));
  await b.close(); server.close();
})().catch(async e => { console.error('FAIL', e.message); process.exit(1); });
