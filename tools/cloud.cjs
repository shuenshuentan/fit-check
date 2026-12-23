// node tools/cloud.cjs. Opens the app with a pretend claude.ai store and checks that clothes are kept there. Needs Playwright.
const path = require('path'), http = require('http'), fs = require('fs'), { execSync } = require('child_process');
let pw; try { pw = require('playwright'); } catch { pw = require(execSync('npm root -g').toString().trim() + '/playwright'); }
const root = path.join(__dirname, '..'), mime = { html: 'text/html', js: 'text/javascript', css: 'text/css', png: 'image/png', woff2: 'font/woff2' };
const srv = http.createServer((q, r) => { const f = path.join(root, q.url === '/' ? 'index.html' : path.normalize(q.url)); fs.readFile(f, (e, d) => { r.writeHead(e ? 404 : 200, { 'content-type': mime[f.split('.').pop()] || 'text/plain' }); r.end(d); }); });
const fake = () => { // kept in sessionStorage so that it survives a reload
  const read = () => JSON.parse(sessionStorage.store || '{}'), fns = [], frozen = (o) => Object.freeze(o);
  const snap = (cache) => ({ docs: cache ? [] : Object.entries(read()).map(([id, d]) => ({ id, exists: true, data: () => frozen(d) })), metadata: { fromCache: !!cache } }), tell = () => fns.forEach((f) => f(snap()));
  const put = async (id, d) => { window.writes++; if (window.fail) { window.fail--; throw { code: 'unavailable' }; } const s = read(); if (d) s[id] = JSON.parse(JSON.stringify(d)); else delete s[id]; sessionStorage.store = JSON.stringify(s); tell(); };
  window.writes = 0; window.fail = 0; window.remote = (id, d) => { const s = read(); s[id] = d; sessionStorage.store = JSON.stringify(s); tell(); };
  const col = { doc: (id) => ({ set: (d) => put(id, d), delete: () => put(id) }), onSnapshot(f) { setTimeout(() => f(snap(true)), 50); setTimeout(() => { fns.push(f); f(snap()); }, 300); } };
  window.claude = { use: async (n) => n === 'db' ? { collection: () => col } : n === 'user' ? { id: async () => 'u1' } : null };
};
(async () => {
  await new Promise((ok) => srv.listen(0, '127.0.0.1', ok)); const b = await pw.chromium.launch(), g = await b.newPage({ viewport: { width: 390, height: 844 } }), bad = [];
  const ok = (c, m) => { console.log((c ? 'ok   ' : 'FAIL ') + m); if (!c) bad.push(m); }, S = () => g.evaluate(() => JSON.parse(sessionStorage.store || '{}')), rest = () => g.waitForTimeout(700);
  g.setDefaultTimeout(4000); g.on('pageerror', (e) => bad.push(e.message)); await g.addInitScript(fake); await g.goto(`http://127.0.0.1:${srv.address().port}/`);
  await g.waitForSelector('text=Getting your clothes'); await g.waitForSelector('text=sample clothes'); await rest(); ok(!(await g.evaluate(() => window.writes)), 'opening writes nothing');
  await g.click('text=sample clothes'); await rest(); let s = await S(); ok(Object.keys(s).filter((k) => k.startsWith('p-')).length === 10 && s.main.started, 'each piece is saved'); const n = await g.evaluate(() => window.writes); await rest(); ok(n === await g.evaluate(() => window.writes) && n === 11, 'and saved once');
  await g.click('[data-slot=top]'); await g.click('[data-a=wear]'); await rest(); s = await S(); ok(s.main.on.top === 's3' && Object.keys(s).some((k) => k.startsWith('w-')), 'outfits worn are saved');
  await g.reload(); await g.waitForSelector('[data-slot=top]'); await rest(); ok(await g.isVisible('text=Undo'), 'everything is back after opening again'); ok(!(await g.evaluate(() => window.writes)), 'and nothing was written over');
  await g.click('nav >> text=Closet'); await g.evaluate(() => window.remote('p-new1', { id: 'new1', kind: 'top', type: 'T-shirt', hex: '#cc2430', pat: 'Plain', name: 'Red tee', at: '2026-12-23' })); ok(await g.isVisible('[aria-label="Red tee"]'), 'a piece Claude adds shows up');
  await g.click('[aria-label="Red tee"]'); await g.evaluate(() => { window.fail = 1; }); await g.click('.sheet >> text=Active'); await g.waitForSelector('text=keep trying'); await g.waitForTimeout(3600); ok((await S())['p-new1'].use.join() === 'day,active', 'a failed save is tried again');
  await g.click('[data-a=remove]'); await rest(); ok(!(await S())['p-new1'], 'removing removes it'); await g.click('#say span'); await g.click('nav >> text=Me'); await g.click('.bar >> text=More'); ok(await g.isVisible('text=only you can see them'), 'says where clothes are kept');
  await g.evaluate(() => { sessionStorage.store = JSON.stringify({ 'p-new2': { id: 'new2', kind: 'top', type: 'T-shirt', hex: '#3f5f8f', len: 'Waist', fit: 'Loose', name: 'Blue tee', at: '2026-12-23' } }); }); await g.reload(); await g.waitForSelector('[aria-label^="Blue tee"]'); await rest(); s = await S(); ok(s.main?.started && s['p-new2'], 'a closet Claude fills before the first visit opens straight away');
  ok(!(await g.evaluate(() => localStorage.length)), 'nothing left on the device');
  await b.close(); srv.close(); console.log(bad.length ? '\nPROBLEMS\n' + bad.join('\n') : '\nall good'); process.exit(bad.length ? 1 : 0);
})();
