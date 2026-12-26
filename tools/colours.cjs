// node tools/colours.cjs. Fills the closet many different ways, opens every page and looks for two boxes that touch
// and have the same colour. Needs Playwright.
const path = require('path'), http = require('http'), fs = require('fs'), { execSync } = require('child_process');
let pw; try { pw = require('playwright'); } catch { pw = require(execSync('npm root -g').toString().trim() + '/playwright'); }
const root = path.join(__dirname, '..'), mime = { html: 'text/html', js: 'text/javascript', css: 'text/css', png: 'image/png', woff2: 'font/woff2', webmanifest: 'application/json' }, wrong = new Set(); let looked = 0;
const srv = http.createServer((q, r) => { const f = path.join(root, q.url === '/' ? 'index.html' : path.normalize(q.url)); fs.readFile(f, (e, d) => { r.writeHead(e ? 404 : 200, { 'content-type': mime[f.split('.').pop()] || 'text/plain' }); r.end(d); }); });
const SIZES = [[402, 812], [820, 1180], [1180, 820], [1376, 1032], [874, 402], [590, 820]], CLOSETS = 12;
// Every pair of coloured boxes in the page, or in the sheet over it. A box that never scrolls is held against everything that scrolls up to it.
function touching() {
  const top = document.querySelector('.sheet') || document.querySelector('.page'), boxes = [], out = [];
  for (const e of top.querySelectorAll('.slot,.b,.note,.strip svg.band,.set span,.grid .band,.duo>.band,.hero .band,.said,.scroll>.band,.with div>div,.looks .b')) {
    const c = getComputedStyle(e).backgroundColor, r = e.getBoundingClientRect(); if (!r.width || !r.height || ['rgba(0, 0, 0, 0)', 'rgb(20, 20, 20)', 'rgb(255, 255, 255)'].includes(c)) continue;
    boxes.push({ e, c, r, s: e.closest('.scroll'), t: (e.getAttribute('aria-label') || e.closest('button')?.getAttribute('aria-label') || e.textContent || e.className.baseVal || e.className).trim().slice(0, 24) });
  }
  boxes.forEach((a, i) => boxes.slice(i + 1).forEach((b) => {
    if (a.c !== b.c || a.e.contains(b.e) || b.e.contains(a.e)) return;
    const x = Math.min(a.r.right, b.r.right) - Math.max(a.r.left, b.r.left), y = Math.min(a.r.bottom, b.r.bottom) - Math.max(a.r.top, b.r.top);
    if (a.s !== b.s ? !a.s !== !b.s : (x > 3 && y > -4) || (y > 3 && x > -4)) out.push(`${a.t} / ${b.t}`);
  }));
  return [boxes.length, out];
}
srv.listen(0, '127.0.0.1', async () => {
  const url = `http://127.0.0.1:${srv.address().port}/`, b = await pw.chromium.launch(), R = await import(path.join(root, 'rules.js')), { BATCHES } = await import(path.join(root, 'clothes.js'));
  const mine = BATCHES.flatMap((x) => R.readClothes(JSON.stringify(x.clothes)).map((p, i) => ({ ...p, id: `${x.id}-${i + 1}` })));
  let seed = 7; const rnd = (n) => (seed = (seed * 48271) % 2147483647) % n, any = (a) => a[rnd(a.length)];
  // the closet as it is, then with some things gone and others added
  const closet = (n) => { if (!n) return mine; const extra = Array.from({ length: rnd(16) }, (_, i) => { const kind = any(Object.keys(R.TYPES)), type = any(R.TYPES[kind]), hex = any(R.COLOURS)[1]; return { id: `x${n}-${i}`, kind, type, name: `Piece ${i}`, pattern: 'Plain', ...R.defaults(kind, type), hex, use: [any(['day', 'active', 'work'])] }; }); return [...mine.filter(() => rnd(3)), ...extra]; };
  const all = Array.from({ length: CLOSETS }, (_, n) => closet(n));
  await Promise.all(SIZES.map(async ([w, h]) => {
    const c = await b.newContext({ viewport: { width: w, height: h }, serviceWorkers: 'block', reducedMotion: 'reduce' }), p = await c.newPage(); p.setDefaultTimeout(5000); p.on('pageerror', (e) => wrong.add(e.message)); await p.goto(url); await p.waitForSelector('[data-slot=top]');
    for (const [n, pieces] of all.entries()) {
      try {
        const o = { top: pieces.find((x) => x.kind === 'top' && !R.outer(x)), bottom: pieces.find((x) => x.kind === 'bottom'), shoe: pieces.find((x) => x.kind === 'shoe') }, on = Object.fromEntries(Object.entries(o).filter((x) => x[1]).map(([k, v]) => [k, v.id])), jackets = pieces.filter(R.outer);
        const sets = R.looks({ shape: '', skin: 1, metal: 1 }, pieces, 'kept').map((l) => l.ps.map((x) => x.id)).slice(0, 7), list = R.IDEAS.slice(n % 3, n % 3 + 11).map((i) => i.id), bought = pieces.slice(0, 4).map((x, i) => ({ ...x, id: 'shop' + i }));
        await p.evaluate(([pieces, on, sets, list, bought]) => { const s = JSON.parse(localStorage['fit-check-v1']); Object.assign(s, { pieces, sets, shop: bought, ideas: { ...s.ideas, no: [], list }, on: { ...on, day: s.on.day } }); localStorage['fit-check-v1'] = JSON.stringify(s); }, [pieces, on, sets, n % 2 ? list : [], bought]);
        await p.reload(); await p.waitForSelector('nav');
        const chk = async (t) => { const [m, bad] = await p.evaluate(touching); looked += m; bad.forEach((x) => wrong.add(`${w}x${h} closet ${n}, ${t}: ${x}`)); };
        const tap = (s) => p.evaluate((s) => { const e = document.querySelector(s); e?.click(); return !!e; }, s), shut = () => tap('.sheet [data-a=close]');
        await chk('today'); if (jackets.length) { await tap('[data-a=layer]'); await chk('jacket'); } if (await tap('[data-a=why]:not([disabled])')) { await chk('why'); await shut(); }
        const modes = await p.locator('.modes button').count();
        for (let m = 0; m < Math.max(modes, 1); m++) {
          await tap(`.modes button:nth-child(${m + 1})`); await chk('today, group ' + m); await tap('nav [data-v=closet]'); await chk('closet, group ' + m); await tap('[data-a=view]'); await chk('outfits, group ' + m); if (await tap('[data-a=shuffle]')) await chk('more outfits, group ' + m); await tap('[data-a=view]');
          await tap('nav [data-v=ideas]'); for (let i = 0; i < 3; i++) { await chk('idea, group ' + m); if (await tap('[data-a=idea]')) { await chk('more about an idea'); await shut(); } if (!(await tap('[data-a=ideano]'))) break; } await tap('nav [data-v=today]');
        }
        await tap('.modes button'); await tap('nav [data-v=closet]');
        for (const x of pieces.slice(n, n + 3)) if (await tap(`.grid [data-v="${x.id}"]`)) { await chk('piece'); await tap('[data-a=edit]'); await chk('form'); await shut(); }
        await tap('nav [data-v=ideas]'); await tap('[data-a=mylist]'); await chk('my list'); if (await tap('[data-a=look]')) await chk('in a shop'); await shut();
        await tap('nav [data-v=me]'); await chk('me'); await tap('[data-a=tab][data-v=more]'); await chk('more');
      } catch (e) { wrong.add(`${w}x${h} closet ${n}: ${e.message.slice(0, 200)}`); }
    }
    await c.close();
  }));
  await b.close(); srv.close(); console.log(`looked at ${looked} boxes`); console.log(wrong.size ? 'PROBLEMS\n' + [...wrong].slice(0, 40).join('\n') + `\n${wrong.size} in all` : 'all good'); process.exit(wrong.size || !looked ? 1 : 0);
});
