// node tools/sizes.cjs [folder for pictures]. Opens every page at every iPad size, both ways up, plus split screen and phones,
// and looks for anything cut off, cropped or running off the side. Needs Playwright.
const path = require('path'), http = require('http'), fs = require('fs'), { execSync } = require('child_process');
let pw; try { pw = require('playwright'); } catch { pw = require(execSync('npm root -g').toString().trim() + '/playwright'); }
const out = process.argv[2], root = path.join(__dirname, '..'), mime = { html: 'text/html', js: 'text/javascript', css: 'text/css', png: 'image/png', woff2: 'font/woff2', webmanifest: 'application/json' }, wrong = [];
if (out) fs.mkdirSync(out, { recursive: true });
const IPADS = [[744, 1133], [768, 1024], [810, 1080], [820, 1180], [834, 1194], [834, 1210], [1024, 1366], [1032, 1376]], SPLIT = [[375, 1180], [507, 1024], [590, 820], [688, 1032], [782, 820], [981, 1032]], PHONES = [[320, 568], [375, 667], [402, 812], [440, 956], [667, 375], [874, 402], [956, 440]];
const SIZES = [...IPADS, ...IPADS.map(([w, h]) => [h, w]), ...SPLIT, ...PHONES];
const srv = http.createServer((q, r) => { const f = path.join(root, q.url === '/' ? 'index.html' : path.normalize(q.url)); fs.readFile(f, (e, d) => { r.writeHead(e ? 404 : 200, { 'content-type': mime[f.split('.').pop()] || 'text/plain' }); r.end(d); }); });
srv.listen(0, '127.0.0.1', async () => {
  const url = `http://127.0.0.1:${srv.address().port}/`, b = await pw.chromium.launch();
  const one=async([w,h])=>{const c=await b.newContext({viewport:{width:w,height:h},serviceWorkers:'block'}),p=await c.newPage();
  p.setDefaultTimeout(5000);
  p.on('pageerror',e=>wrong.push(`${w}x${h} ${e.message}`));
  // as an app on the Home Screen, where the status bar and the line at the bottom take some of the room
  if (!SPLIT.some((x) => x[0] === w && x[1] === h)) {
    const pad = Math.min(w, h) >= 700, top = pad ? 32 : 0, bottom = pad ? 20 : 34, k = await c.newCDPSession(p);
    await k.send('Emulation.setSafeAreaInsetsOverride', { insets: { top, topMax: top, bottom, bottomMax: bottom } });
    await p.addInitScript(() => Object.defineProperty(navigator, 'standalone', { value: true }));
  }
  await p.goto(url);
  await p.waitForSelector('[data-slot=top]');
  
const chk=async (n,wait=n=='jacket'?450:260)=>{await p.waitForTimeout(wait);
  const bad=await p.evaluate(()=>{const o=[],root=document.querySelector('.sheet')||document.querySelector('main'),R=root.getBoundingClientRect();
  if (Math.abs(document.querySelector('main').getBoundingClientRect().bottom-innerHeight)>1||document.querySelector('main').getBoundingClientRect().top)o.push('page not full');
  if (document.documentElement.scrollWidth>innerWidth)o.push('page wider');
  for (const e of root.querySelectorAll('*')){if (e.closest('svg')&&e.tagName!=='svg'||e.closest('i'))continue;
  const r=e.getBoundingClientRect();
  if (!r.width)continue;
  if (r.right>R.right+1||r.left<R.left-1)o.push('sideways '+e.tagName+'.'+(e.className.baseVal??e.className)+' '+Math.round(r.right));
  if (!e.closest('.scroll')&&(r.bottom>R.bottom+1||r.top<R.top-1)&&!e.closest('.slot'))o.push('up/down '+e.tagName+'.'+(e.className.baseVal??e.className))}
for (const e of root.querySelectorAll('.page>*,.verdict>*,nav button,.pill,.opts button,.big,.modes button')){if (e.scrollWidth>e.clientWidth+2&&!e.querySelector('svg'))o.push('text cut '+e.textContent.slice(0,20))}
for (const s of root.querySelectorAll('.slot svg,.grid svg,.duo svg.band')){const v=s.viewBox.baseVal,r=s.getBoundingClientRect(),k=Math.max(r.width/v.width,r.height/v.height),cx=1-r.width/(v.width*k),cy=1-r.height/(v.height*k);
  if ((cx>.03||cy>.03)&&s.getAttribute('preserveAspectRatio').includes('slice'))o.push('crop '+cx.toFixed(2)+' '+cy.toFixed(2)+' '+(s.parentElement.getAttribute('aria-label')||''))}
// painted words have to be whole
  for (const e of root.querySelectorAll('svg.band>path:first-of-type:not([d^="M-300"]),svg.band .name path,svg.word>path')) { const r = e.getBoundingClientRect(), b = e.parentElement.getBoundingClientRect(); if (r.width && (r.left < b.left - 1 || r.right > b.right + 1 || r.top < b.top - 1 || r.bottom > b.bottom + 1)) o.push('words cut ' + Math.round(b.left - r.left) + ' ' + (e.closest('[aria-label]')?.getAttribute('aria-label') || '')); }
  return[...new Set(o)]});
  if (bad.length)wrong.push(`${w}x${h} ${n}: ${bad.slice(0,4).join(' | ')}`);
  if (out)await p.screenshot({path:`${out}/${w}x${h}-${n}.png`})};
  
await chk('today');
  await p.click('[data-a=layer]');
  await chk('jacket');
  await p.click('[data-a=layer]');
  const nav=t=>p.click('nav >> text='+t);
  await nav('Closet');
  await chk('closet');
  await p.evaluate(()=>document.querySelector('.scroll').scrollTop=1e5);
  await chk('closet2');
  await p.click('.grid [data-a=open]');
  await chk('piece');
  await p.click('.sheet >> text=Edit');
  await chk('form');
  await p.click('.sheet >> text=Cancel');
  await p.click('.bar >> text=Outfits');
  await chk('outfits');
  await nav('Ideas');
  await chk('ideas');
  // every idea in turn, without leaving any skipped
  for (let i = 0; i < 20 && await p.locator('[data-a=ideano]').count(); i++) { await p.evaluate(() => document.querySelector('[data-a=ideano]').click()); await chk('idea ' + (i + 2), 0); }
  await p.evaluate(() => document.querySelector('#say span')?.click());
  await p.click('[data-a=again]');
  await p.click('[data-a=idea]');
  await chk('idea');
  await p.click('.sheet >> text=Back');
  await nav('Me');
  await chk('me');
  await p.click('.bar >> text=More');
  await chk('more');
  
await nav('Today');
  await p.click('[data-a=why]');
  await chk('why');
    await p.click('.sheet >> text=Back');
  // turning it round with the app open (a split screen changes shape instead)
  if (!SPLIT.some((x) => x[0] === w && x[1] === h)) {
    await nav('Today');
    await p.setViewportSize({width:h,height:w});
    await chk('turned');
  }
  await c.close();
  console.log(`ok   ${w} by ${h}`)};
  for (let i = 0; i < SIZES.length; i += 7) await Promise.all(SIZES.slice(i, i + 7).map((s) => one(s).catch((e) => wrong.push(`${s.join('x')} ${e.message.slice(0, 300)}`))));
  await b.close(); srv.close(); console.log(wrong.length ? '\nPROBLEMS\n' + wrong.join('\n') : '\nall good'); process.exit(wrong.length ? 1 : 0);
});
