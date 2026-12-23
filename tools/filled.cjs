// node tools/filled.cjs. Checks that the clothes in clothes.js go in once, without doubles and without losing anything. Needs Playwright.
const path = require('path'), http = require('http'), fs = require('fs'), { execSync } = require('child_process');
let pw; try { pw = require('playwright'); } catch { pw = require(execSync('npm root -g').toString().trim() + '/playwright'); }
const root = path.join(__dirname, '..'), mime = { html: 'text/html', js: 'text/javascript', css: 'text/css', png: 'image/png', woff2: 'font/woff2', webmanifest: 'application/json' };
const srv = http.createServer((q, r) => { const f = path.join(root, q.url === '/' ? 'index.html' : path.normalize(q.url)); fs.readFile(f, (e, d) => { r.writeHead(e ? 404 : 200, { 'content-type': mime[f.split('.').pop()] || 'text/plain' }); r.end(d); }); });
(async () => {
  await new Promise((ok) => srv.listen(0, '127.0.0.1', ok)); const URL = `http://127.0.0.1:${srv.address().port}/`, b = await pw.chromium.launch(), bad = [];
  const { BATCHES, ME } = await import(path.join(root, 'clothes.js')), all = BATCHES.flatMap((x) => x.clothes), n = all.length;
  const ok = (c, m) => { console.log((c ? 'ok   ' : 'FAIL ') + m); if (!c) bad.push(m); }, S = (g) => g.evaluate(() => JSON.parse(localStorage.getItem('fit-check-v1')));
  const open = async (was) => { const c = await b.newContext({ viewport: { width: 390, height: 844 }, serviceWorkers: 'block' }), g = await c.newPage(); g.setDefaultTimeout(4000); g.on('pageerror', (e) => bad.push(e.message)); await g.goto(URL + 'style.css'); if (was) await g.evaluate((s) => localStorage.setItem('fit-check-v1', s), JSON.stringify(was)); await g.goto(URL); await g.waitForSelector('[data-slot=top]'); return g; };
  const mine = (name, x = {}) => ({ id: 'z' + name.length, kind: 'top', type: 'Knit', hex: '#cc2430', name, ...x }), tests = [
    async () => { const g = await open(), s = await S(g); ok(s.pieces.length === n && new Set(s.pieces.map((p) => p.id)).size === n, `a new phone opens with all ${n}`); ok(Object.keys(ME).every((k) => s.me[k] === ME[k]), 'with the Me answers in'); if (process.argv[2]) await g.screenshot({ path: process.argv[2] }); await g.reload(); await g.waitForSelector('[data-slot=top]'); ok((await S(g)).pieces.length === n, 'and still has them once after opening again');
      await g.click('nav >> text=Closet'); await g.click('.grid [data-a=open]'); await g.click('[data-a=remove]'); await g.reload(); await g.waitForSelector('[data-slot=top]'); ok((await S(g)).pieces.length === n - 1, 'a removed piece stays gone'); },
    async () => { const g = await open({ v: 1, started: true, pieces: [], me: { shape: 'round' } }); await g.click('nav >> text=Me'); await g.click('text=Deep'); const s = await S(g); ok(s.pieces.length === n && s.me.shape === 'round' && s.me.skin === 2 && !s.me.bust, 'an empty closet is filled and Me answers are kept'); },
    async () => { const s = await S(await open({ v: 1, started: true, pieces: all.map((c, i) => mine(c.name, { id: 'p' + i, feel: 2 })) })); ok(s.pieces.length === n && s.pieces.every((p) => p.feel === 2), 'a pasted list isn’t doubled or changed'); },
    async () => { const s = await S(await open({ v: 1, started: true, pieces: [mine('My own knit'), mine('A sample', { sample: true })] })); ok(s.pieces.length === n + 1 && s.pieces[0].name === 'My own knit', 'my own pieces stay, samples go'); },
  ];
  (await Promise.allSettled(tests.map((t) => t()))).forEach((r) => r.reason && bad.push(r.reason.message));
  await b.close(); srv.close(); console.log(bad.length ? '\nPROBLEMS\n' + bad.join('\n') : '\nall good'); process.exit(bad.length ? 1 : 0);
})();
