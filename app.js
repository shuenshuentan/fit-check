// Fit Check. Everything is saved on this phone, under KEY, or by cloud.js when opened on claude.ai. Old data must keep opening after every update.
import { checks, ring, blob, band, column, grounds, plain, word, icon, garment, GROUND, dist, hex as toHex, hash } from './art.js';
import { connect } from './cloud.js';
import { BATCHES, FIXES, ME } from './clothes.js';
import { COLOURS, nearest, KINDS, TYPES, USES, usesOf, PATTERNS, asks, defaults, palette, check, mood, pick, outfitKey, ideas, IDEAS, SHORT, adds, SAMPLES, readClothes, outer, uniqlo, suitsMe, looks, judge } from './rules.js';

const VERSION = 28; // the same number as in sw.js
const KEY = 'fit-check-v1', $ = (s) => document.querySelector(s);
const fresh = () => ({ v: 1, started: false, mode: '', got: [], pieces: [], sets: [], wears: [], asked: '', on: {}, me: { shape: '', bust: false, petite: false, skin: -1, metal: -1, white: 1, moved: {} }, ideas: { no: [], list: [] }, shop: [] });
const tidy = (d) => { const f = fresh(); return { ...f, ...d, me: { ...f.me, ...d?.me }, ideas: { ...f.ideas, ...d?.ideas } }; };
let st; try { st = tidy(JSON.parse(localStorage.getItem(KEY)) || {}); } catch { st = fresh(); }
let ui = { page: 'today', tab: 'colours', view: 'clothes', sheet: null, slide: {}, idea: 0, shuffle: '', form: null }, saveBroken = false;
let ready = !window.claude?.use, cloud = null, slow = false; // on claude.ai the closet has to arrive before anything is drawn or saved
function save() { if (cloud) { cloud.save(st); return; } try { localStorage.setItem(KEY, JSON.stringify(st)); saveBroken = false; } catch { if (!saveBroken) say('Your phone is out of space, so that wasn’t saved.'); saveBroken = true; } }
const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`);
const today = () => { const d = new Date(); return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`; };
const uid = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 6);
const byId = (id) => st.pieces.find((p) => p.id === id);
if (navigator.standalone) document.documentElement.classList.add('home'); // on an iPhone, opened from the Home Screen
let sayTimer, undo;
function say(text, back) { undo = back; $('#say').innerHTML = `<div data-a="hush"><span>${esc(text)}</span>${back ? `<button data-a="undo" aria-label="Undo">${word('Undo', 82, 36, '#132C91', 1, '', 2)}</button>` : ''}</div>`; clearTimeout(sayTimer); sayTimer = setTimeout(() => { $('#say').innerHTML = ''; }, back ? 6000 : 3500); }
const snap = () => { const was = JSON.stringify(st); return () => { st = tidy(JSON.parse(was)); save(); draw(); }; };

// ---------- today
// The part of the closet being used: everything, or just the pieces for one thing.
const inUse = () => Object.keys(USES).filter((u) => st.pieces.some((p) => usesOf(p).includes(u)));
const mode = () => { const u = inUse(); return u.length > 1 && u.includes(st.mode) ? st.mode : ''; };
const now = () => { const m = mode(); return m ? st.pieces.filter((p) => usesOf(p).includes(m)) : st.pieces; };
const PAINT = { '': '#FFB7CE', day: '#FFD25E', active: '#7FD1C0', work: '#C3B0F7' };
function modes() {
  const u = inUse(), m = mode(); if (u.length < 2) return '';
  return `<div class="modes" role="group" aria-label="Show clothes for">${[['', 'All'], ...u.map((k) => [k, USES[k]])].map(([k, t]) => `<button data-a="mode" data-v="${k}" aria-pressed="${m === k}">${m === k ? blob(PAINT[k]) : ''}<span>${t}</span></button>`).join('')}</div>`;
}
const uses = (p, a) => `<div class="opts" role="group" aria-label="Wear it for">${Object.entries(USES).map(([k, t]) => `<button data-a="${a}" data-v="${k}" aria-pressed="${usesOf(p).includes(k)}">${t}</button>`).join('')}</div>`;
function toggleUse(p, k) { const u = usesOf(p), next = u.includes(k) ? u.filter((x) => x !== k) : Object.keys(USES).filter((x) => x === k || u.includes(x)); if (!next.length) { say('Pick another one first.'); return; } p.use = next; }
// Where a piece goes on Today. A jacket is a layer over the top, and only shows when it's turned on.
const slotOf = (p) => p.kind === 'dress' ? 'top' : outer(p) ? 'layer' : p.kind;
const WORDS = { layer: ['a jacket', 'jackets'], top: ['a top', 'tops'], bottom: ['bottoms', 'bottoms'], shoe: ['shoes', 'shoes'] };
const row = (k, all = now()) => all.filter((p) => slotOf(p) === k);
const jackets = () => { const r = row('layer'); return r.length ? r : row('layer', st.pieces); }; // any jacket will do when none are for this
function wearing() {
  const top = row('top').find((p) => p.id === st.on.top) || row('top')[0], bottom = row('bottom').find((p) => p.id === st.on.bottom) || row('bottom')[0], shoe = row('shoe').find((p) => p.id === st.on.shoe) || row('shoe')[0];
  const js = jackets(), layer = st.on.layer ? js.find((p) => p.id === st.on.layer) || js[0] : undefined;
  return { layer, top, bottom: top?.kind === 'dress' ? undefined : bottom, shoe };
}
const list = (o) => [o.layer, o.top, o.bottom, o.shoe].filter(Boolean);
const whole = (o) => !!(o.top && o.shoe && (o.bottom || o.top.kind === 'dress'));
function setOn(o) { st.on.layer = ''; for (const p of o) st.on[slotOf(p)] = p.id; }
const suggest = (skip) => pick([...now().filter((p) => !outer(p)), ...(st.on.layer ? jackets() : [])], st.me, st.wears, today(), skip);
function newDay() {
  if (st.on.day === today() || !st.pieces.length) return;
  const o = suggest(); if (o) setOn(o); st.on.day = today(); save();
}
const same = (a, b) => a.length === b.length && a.every((x) => b.includes(x));
const wornToday = (o) => st.wears.find((w) => w.day === today() && same(w.ids, list(o).map((p) => p.id)));
// How the page is laid out. Everything is stacked, with the tabs at the bottom. An iPad held sideways gets `cols`:
// the outfit in columns, and the tabs at the top. A phone held sideways, which is too short for either, gets the tabs down the left and Today's buttons on the right.
function room() {
  const m = $('#app'), css = getComputedStyle(m), w = (m.clientWidth || 390) - (parseFloat(css.paddingLeft) || 0) - (parseFloat(css.paddingRight) || 0), h = (m.clientHeight || 844) - (parseFloat(css.paddingTop) || 0), side = w >= 560 && h < 500, wide = side || w >= 700, rail = side ? 92 : 0, cols = !side && w >= 900 && w / h > 1.15;
  return { h, wide, side, cols, rail, panel: side ? 310 : 0, page: w - rail, sheet: wide ? Math.min(620, w) : w };
}
function lay() {
  const r = room(), c = document.documentElement; for (const k of ['wide', 'side', 'cols']) c.classList.toggle(k, r[k]); c.classList.toggle('tablet', r.wide && !r.side);
  c.style.setProperty('--rail', r.rail + 'px'); c.style.setProperty('--panel', r.panel + 'px');
}
function size() { // how tall Today's bands are together, if they were 390 wide
  const r = room(), top = inUse().length > 1 ? 62 : 0; return r.side ? r.h * 390 / (r.page - r.panel) : (r.h - ($('nav')?.offsetHeight || 62) - (r.wide ? 104 : 134) - top) * 390 / r.page;
}
const SHARE = { 3: { top: 0.4, bottom: 0.27, shoe: 0.33 }, 4: { layer: 0.3, top: 0.26, bottom: 0.2, shoe: 0.24 }, dress: { top: 0.6, shoe: 0.4 }, dress4: { layer: 0.32, top: 0.4, shoe: 0.28 } }; // how wide each column is
const SAYS = { calm: 'Very calm', good: 'Good match', loud: 'Bit loud', flat: 'Bit flat' };
function todayPage() {
  const o = wearing(), tall = size(), W = room().side ? 390 : Math.max(390, 390 * 340 / tall), H = Math.max(300, tall * W / 390), dress = o.top?.kind === 'dress', part = o.layer ? (dress ? { layer: 0.3, top: 0.5, shoe: 0.2 } : { layer: 0.265, top: 0.265, bottom: 0.285, shoe: 0.185 }) : dress ? { top: 0.787, shoe: 0.213 } : { top: 0.432, bottom: 0.355, shoe: 0.213 };
  const hs = Object.fromEntries(Object.entries(part).map(([k, v]) => [k, H * v]));
  const r = room(), share = SHARE[dress ? (o.layer ? 'dress4' : 'dress') : o.layer ? 4 : 3], high = r.cols ? r.h - ($('.verdict')?.offsetHeight || 92) - 70 : 0;
  const have = list(o), g = grounds(have), ground = Object.fromEntries(have.map((p, i) => [p.id, g[i]])), spare = GROUND.filter((x) => !g.some((y) => y[2] === x[2]));
  const slot = (k, i) => {
    if (k === 'bottom' && dress) return ''; const p = o[k], n = (k === 'layer' ? jackets() : row(k)).length, sl = ui.slide[k] || '';
    if (!p) { const c = spare[i]; return `<button class="slot" style="flex:${r.cols ? share[k] : hs[k]}" data-a="add" data-v="${k}" aria-label="Add ${WORDS[k][0]}">${r.cols ? plain(['+ ADD', WORDS[k][0].toUpperCase()], high, c[0], c[1], r.page * share[k]) : plain(['+ ADD', WORDS[k][0].toUpperCase()], hs[k], c[0], c[1], W, 'slice', 420)}</button>`; }
    return `<button class="slot ${sl}" style="flex:${r.cols ? share[k] : hs[k]};background:${ground[p.id][0]}" data-slot="${k}" aria-label="${esc(p.name)}. ${n > 1 ? 'Tap or swipe to change' : 'The only one so far'}">${r.cols ? column(p, r.page * share[k], high, ground[p.id]) : band(p, hs[k], ground[p.id], '', W)}</button>`;
  };
  const worn = whole(o) && wornToday(o), m = whole(o) ? mood(list(o)).k : '', text = worn ? 'Looking good' : SAYS[m] || 'Nearly there';
  return `${r.cols ? `<div class="mast">${word('Fit check', 214, 56, '#fff', 1)}${modes()}</div>` : modes()}<div class="bands">${o.layer ? slot('layer') : ''}${slot('top', 0)}${slot('bottom', 1)}${slot('shoe', 2)}</div>
  <div class="verdict"><div class="top"><button class="why" data-a="why" ${whole(o) ? '' : 'disabled'} aria-label="${text}. See why"><b>${text}</b>${whole(o) ? '<span>See why</span>' : ''}</button><button class="pill ${o.layer ? 'on' : 'dim'}" data-a="layer" aria-pressed="${!!o.layer}">${o.layer ? 'Jacket off' : '+ Jacket'}</button></div>${whole(o) ? `<div class="do"><button class="big check" data-a="another" aria-label="Pick for me">${checks(8, 3, 40)}${word('Pick for me', 226, 54, '#430813', 1, '', 2.6)}</button><button class="big ${worn ? 'on' : ''}" data-a="wear">${worn ? 'Undo' : 'Wear it'}</button></div>` : ''}</div>`;
}
// Why an outfit works.
function reasons(o) {
  const ps = list(o), m = mood(ps), good = [], tweak = []; ps.forEach((p) => { const c = check(p, st.me); good.push(...c.good); tweak.push(...c.tweak); });
  const k = outfitKey(ps), set = st.sets.some((s) => [...s].sort().join('+') === k), li = (a) => [...new Set(a)].map((t) => `<p class="soft">${esc(t)}</p>`).join('');
  return `<div class="b ${m.k === 'loud' || m.k === 'flat' ? 'orange' : 'green'}"><h2>${m.k === 'loud' || m.k === 'flat' ? 'What’s off' : 'Why it works'}</h2>${[m.why, ...(m.more || [])].map((t) => `<p class="soft">${t}</p>`).join('')}</div>
  ${good.length ? `<div class="b blue"><h2>Works on you</h2>${li(good)}</div>` : ''}${tweak.length ? `<div class="b yellow"><h2>Worth a tweak</h2>${li(tweak)}</div>` : ''}
  ${!palette(st.me).length && !good.length && !tweak.length ? '<div class="b blue"><h2>Does it suit me?</h2><p class="soft">Tell me your colours on the Me page, and I’ll say.</p></div>' : ''}
  <div class="b ink"><button class="big dim" data-a="set" style="flex:none">${set ? 'Stop keeping it' : 'Keep this outfit'}</button></div>`;
}
const whySheet = () => { const o = wearing(); return `${figure(list(o), { on: ['green', 'orange', 'blue', 'yellow'] })}<div class="scroll">${reasons(o)}</div><div class="go"><button class="big dim" data-a="another">Pick another</button><button class="big" data-a="close">Back</button></div>`; };
// An outfit in a row of boxes. No box may match one it touches: `on` has the colours all along the top and bottom,
// `up` the boxes of the row above, and `left` what is beside its first box. Its own colours are left in figure.got.
function figure(ps, { fresh, on = [], up = [], left } = {}) {
  const n = ps.length, g = grounds(ps, [], (i) => [...on, ...up.filter((_, j) => j / up.length < (i + 1) / n && (j + 1) / up.length > i / n), ...(i ? [] : [left])]); figure.got = g.map((x) => x[2]);
  return `<div class="set">${ps.map((p, i) => `<span style="background:${g[i][0]}">${icon(p, 100, 112)}${p.id === fresh ? '<b>New</b>' : ''}</span>`).join('')}</div>`;
}
// Outfits stacked on top of each other.
const stack = (os, x) => { let up = x.up || []; return os.map((o) => { const h = figure(o, { ...x, up }); up = figure.got; return h; }).join(''); };

// ---------- closet
const perRow = () => { const r = room(); return r.wide ? Math.max(1, Math.floor(r.page / 320)) : 1; }; // outfits side by side
const TALL = { layer: 304, top: 304, dress: 304, bottom: 250, shoe: 150 };
function closetPage() {
  const sample = st.pieces.some((p) => p.sample), sets = ui.view === 'sets';
  let html = '';
  if (sets) {
    const all = st.sets.map((ids, i) => [ids.map(byId).filter(Boolean), i]).filter(([ps, i]) => ps.length === st.sets[i].length);
    const had = [], cols = perRow();
    html = all.map(([ps, i], n) => { const f = figure(ps, { up: had[n - cols], left: n % cols ? had[n - 1].at(-1) : '' }); had.push(figure.got); return `<button data-a="useset" data-v="${i}" aria-label="Wear ${esc(ps.map((p) => p.name).join(', '))}">${f}</button>`; }).join('');
    if (html) html = `<div class="b ink all"><h2>Kept</h2></div>${html}<div class="b ink all"><h2>More from your closet</h2></div>`;
    html += looksHtml();
  } else {
    if (sample) html += '<div class="note"><span class="soft">These are sample clothes.</span><button class="pill" data-a="nosample">Remove</button></div>';
    const r = room(), short = r.side ? r.page : Math.min(r.page, r.h), cols = r.page < 700 ? 2 : Math.max(3, Math.min(4, Math.round(short / 250))); // the same both ways up
    let last = []; const up = Array(cols).fill(sample ? 'yellow' : ''); // the colours of the row above
    html += `<div class="grid" style="grid-template-columns:repeat(${cols},1fr)">`;
    for (const [k, label] of [['top', 'TOPS'], ['layer', 'JACKETS'], ['bottom', 'BOTTOMS'], ['shoe', 'SHOES']]) {
      const ps = row(k), left = (cols - ps.length % cols) % cols;
      ps.forEach((p, i) => { const c = i % cols, g = grounds([p], last, () => [up[c], c && up[c - 1]])[0]; last = [...last, g[2]].slice(-3); up[c] = g[2]; html += `<button data-a="open" data-v="${p.id}" aria-label="${esc(p.name)}">${band(p, TALL[k], g)}</button>`; });
      up.fill('', cols - (left || cols));
      html += `<button style="grid-column:span ${left || cols}" data-a="add" data-v="${k}" aria-label="Add ${label.toLowerCase()}">${left ? plain(left > 2 ? ['+ ADD ' + label] : ['+ ADD', label], TALL[k] / 2, '#141414', '#fff', 195 * left, cols > 2 ? 'meet' : 'slice', 330) : plain(['+ ADD ' + label], cols > 2 ? 60 : 84, '#141414', '#fff', 195 * cols, 'slice', 330)}</button>`;
    }
    html += '</div>';
  }
  return `<div class="bar">${word('Closet', 178, 56, '#fff', 0)}<div class="r"><button class="pill ${sets ? '' : 'dim'}" data-a="view" aria-pressed="${sets}">Outfits</button><button class="pill" data-a="add" data-v="top">Add</button></div></div>${modes()}<div class="scroll ${sets ? 'looks' : ''}" style="--n:${perRow()}">${html}</div>`;
}
function pieceSheet(id) {
  const p = byId(id), n = st.wears.filter((w) => w.ids.includes(id)).length, c = check(p, st.me);
  return `<div class="scroll">${band(p, room().wide ? 190 : 304, grounds([p], [], () => ['blue'])[0])}<div class="b blue"><h2>Wear it for</h2>${uses(p, 'use')}</div>
  ${c.good.length || c.tweak.length ? `<div class="b ${c.tweak.length ? 'yellow' : 'green'}">${[...c.good, ...c.tweak].map((t) => `<p class="soft">${esc(t)}</p>`).join('')}</div>` : ''}
  ${p.photo ? `<img src="${p.photo}" alt="Your photo of it" style="width:100%;max-height:340px;object-fit:cover">` : ''}
  <div class="b ink"><p class="soft">${n ? `Worn ${n === 1 ? 'once' : n + ' times'}.` : 'Not worn yet.'}</p><button class="txt" data-a="remove" data-v="${id}">Remove from closet</button></div></div>
  <div class="go"><button class="big dim" data-a="edit" data-v="${id}">Edit</button><button class="big" data-a="close">Back</button></div>`;
}

// ---------- add or edit
function startForm(k, p) {
  const type = k === 'layer' ? 'Jacket' : TYPES[k][0]; if (k === 'layer') k = 'top';
  const f = p ? { ...p } : { id: uid(), kind: k, type, hex: { top: '#0B7A55', dress: '#9C2A52', bottom: '#26365C', shoe: '#FBFBF9' }[k], pattern: 'Plain', use: [mode() || 'day'], ...defaults(k, type), ...(k === 'top' && type !== 'Jacket' ? { neck: 'V' } : {}) };
  ui.form = { p: f, edit: !!p, named: !!p }; ui.sheet = 'form';
}
const autoName = (p) => `${nearest(p.hex)[0]} ${p.type === 'Trousers' || p.type === 'Jeans' ? p.type : p.type === 'T-shirt' ? 'tee' : p.type.toLowerCase()}`.replace(/ (\w)/, (_, c) => ' ' + c.toLowerCase());
const formName = () => { const { p, named } = ui.form; return named && p.name?.trim() ? p.name.trim() : autoName(p); };
function heroArt() { const p = { ...ui.form.p, name: formName() }; return band(p, 252 * 390 / room().sheet, grounds([p], [], () => ['blue', 'teal', 'yellow', 'green', 'orange', 'purple'])[0]); } // everything that scrolls up to it
function advice() {
  const p = ui.form.p, c = check(p, st.me);
  if (!c.good.length && !c.tweak.length) return '';
  return `<div class="b ${c.tweak.length ? 'orange' : 'green'}"><h2>${c.tweak.length ? 'Worth a tweak' : 'Should work well on you'}</h2><p class="soft">${esc((c.tweak.length ? c.tweak : c.good).slice(0, 2).join(' '))}</p></div>`;
}
const opts = (name, all, cur) => `<div class="opts" role="group" aria-label="${name}">${all.map((o) => `<button data-a="f" data-k="${name}" data-v="${o}" aria-pressed="${o === cur}">${name === 'kind' ? KINDS[o] : o}</button>`).join('')}</div>`;
function formSheet() {
  const { p, edit, named } = ui.form, near = nearest(p.hex);
  const shop = ui.form.shop;
  return `${shop ? `<button class="snap" data-a="spot" aria-label="Your photo. Tap the clothes to pick up their colour"><img src="${ui.form.big}" alt="">${ui.form.spot ? `<i style="left:${ui.form.spot[0]}px;top:${ui.form.spot[1]}px;background:${p.hex}"></i>` : ''}</button>` : `<div class="hero">${heroArt()}${p.photo ? `<img src="${p.photo}" alt="Your photo">` : ''}</div>`}
  <div class="scroll" id="fs"><div class="b blue"><div style="display:flex;justify-content:space-between;align-items:center;gap:10px"><h2>${edit ? 'Change it' : 'What is it?'}</h2><label class="pill">${p.photo ? 'New photo' : 'Use a photo'}<input type="file" accept="image/*" id="photo"></label></div>
  ${opts('kind', Object.keys(KINDS), p.kind)}${TYPES[p.kind].length > 1 ? opts('type', TYPES[p.kind], p.type) : ''}
  <h2>Colour</h2>${shop ? '<p class="soft">Not right? Tap the clothes in the photo.</p>' : ''}<div class="dots">${COLOURS.map((c) => `<button data-a="f" data-k="hex" data-v="${c[1]}" aria-label="${c[0]}" aria-pressed="${c[0] === near[0]}" style="background:${c[1]}"></button>`).join('')}</div>
  <h2>Pattern</h2>${opts('pattern', PATTERNS, p.pattern)}</div>
  ${asks(p).length ? `<div class="b teal"><h2>How does it fit?</h2>${asks(p).map(([k, l, o]) => `<div class="ask"><span>${l}</span>${opts(k, o, p[k])}</div>`).join('')}</div>` : ''}
  <div class="b yellow"><h2>Wear it for</h2>${uses(p, 'fuse')}</div>
  ${shop ? '' : `<div id="adv">${advice()}</div>
  <div class="b purple fill"><label for="nm"><h2>Name</h2></label><input type="text" id="nm" maxlength="28" autocomplete="off" placeholder="${esc(autoName(p))}" value="${named ? esc(p.name) : ''}"></div>`}</div>
  <div class="go"><button class="big dim" style="flex:none" data-a="close">Cancel</button>${shop ? '<button class="big" data-a="judge">Will it suit me?</button>' : `<button class="big" data-a="savepiece">${edit ? 'Save' : 'Save to closet'}</button>`}</div>`;
}
// Shrinks a photo, and finds the main colour in the middle of it.
async function readPhoto(file) {
  const url = URL.createObjectURL(file);
  try {
    const img = await new Promise((ok, no) => { const i = new Image(); i.onload = () => ok(i); i.onerror = no; i.src = url; });
    const k = Math.min(1, 300 / Math.max(img.width, img.height)), c = document.createElement('canvas'); c.width = Math.round(img.width * k); c.height = Math.round(img.height * k);
    const x = c.getContext('2d', { willReadFrequently: true }); x.drawImage(img, 0, 0, c.width, c.height);
    const w = Math.max(1, Math.round(c.width * 0.34)), h = Math.max(1, Math.round(c.height * 0.34)), d = x.getImageData(Math.round((c.width - w) / 2), Math.round((c.height - h) / 2), w, h).data, bins = {};
    for (let i = 0; i < d.length; i += 4) { const key = `${d[i] >> 5},${d[i + 1] >> 5},${d[i + 2] >> 5}`, b = bins[key] ||= [0, 0, 0, 0]; b[0]++; b[1] += d[i]; b[2] += d[i + 1]; b[3] += d[i + 2]; }
    const m = Object.values(bins).sort((a, b) => b[0] - a[0])[0];
    const j = Math.min(1, 1000 / Math.max(img.width, img.height)), l = document.createElement('canvas'); l.width = Math.round(img.width * j); l.height = Math.round(img.height * j); l.getContext('2d').drawImage(img, 0, 0, l.width, l.height);
    return { photo: c.toDataURL('image/jpeg', 0.72), big: l.toDataURL('image/jpeg', 0.8), hex: toHex([m[1] / m[0], m[2] / m[0], m[3] / m[0]]) };
  } finally { URL.revokeObjectURL(url); }
}

// ---------- ideas
const goesLine = (r) => r.of ? `It goes with ${r.goes === r.of ? 'all' : r.goes || 'none'} of your ${r.of > 1 && r.goes < r.of ? r.of + ' ' : ''}${WORDS[r.with][1]}.` : `Add some ${WORDS[r.with][1]} to your closet and I’ll show you what it goes with.`;
const ideaNow = () => { const all = ideas(st.me, st.pieces, st.ideas.no, st.ideas.list, mode()); return all[ui.idea % Math.max(all.length, 1)]; };
// One picture, one line and two outfits. Everything else about an idea is in ideaSheet, a tap away.
function ideasPage() {
  const i = ideaNow(), rm = room(), n = st.ideas.list.length + st.shop.length, mine = n ? `<button class="pill dim" data-a="mylist">My list (${n})</button>` : '', snap = '<input type="file" accept="image/*" id="snap" aria-label="In a shop? Take a photo and see if it suits you">';
  const head = rm.cols ? `<div class="bar">${word('Ideas', 150, 56, '#fff', 1)}<div class="r">${mine}<label class="pill">Snap it in a shop${snap}</label></div></div>${modes()}<div class="scroll">` : `<div class="bar">${word('Ideas', 150, 56, '#fff', 1)}${mine}</div>${modes()}<div class="scroll"><label class="strip">${plain(['SNAP IT IN A SHOP'], 62, '#C3B0F7', '#2E1270', 390, 'meet')}${snap}</label>`;
  if (!i) return `${head}<div class="b green fill"><h1>That’s everything for now</h1><p class="soft">You’ve seen every idea ${mode() ? 'for ' + USES[mode()].toLowerCase() + ' wear' : 'that suits you'}, or you already have something like it.</p>${st.ideas.no.length ? '<button class="big" style="flex:none" data-a="again">Show the ones I skipped</button>' : ''}</div></div>`;
  const g = grounds([i], [], () => ['purple', 'pink'])[0], r = judge(i, st.me, st.pieces);
  const art = rm.cols ? column(i, rm.page * 0.46, rm.h - 140 - ($('.go.in')?.offsetHeight || 78), g) : `<div style="background:${g[0]};flex:none">${band(i, 240, g)}</div>`;
  const words = `<div class="b ink"><h1>${SHORT[i.id]}</h1><p class="soft">${goesLine(r)}</p><div class="acts">${i.buy ? `<a class="pill" href="${uniqlo(i.buy[0])}" target="_blank" rel="noopener">${i.buy[0].page ? 'See it at Uniqlo' : 'Find it at Uniqlo'}</a>` : ''}<button class="pill dim" data-a="idea">Tell me more</button></div></div>`;
  const worn = stack(r.outfits.slice(0, 2), { on: ['pink'], left: rm.cols ? g[2] : '' });
  return `${head}${rm.cols ? `<div class="duo">${art}<div>${words}${worn}</div></div>` : art + words + worn}</div>
  <div class="go in"><button class="big dim" data-a="ideano" data-v="${i.id}">Not for me</button><button class="big" data-a="ideayes" data-v="${i.id}">I’d wear it</button></div>`;
}
function ideaSheet() {
  const i = ideaNow(); if (!i) return ''; const why = adds(i, st.pieces), li = (t) => `<p class="soft">${t}</p>`;
  return `<div class="scroll">${band(i, room().wide ? 170 : 220, grounds([i], [], () => ['green', 'pink'])[0])}${why.length ? `<div class="b green"><h2>What it adds</h2>${why.map(li).join('')}</div>` : ''}
  <div class="b blue"><h2>${st.me.shape ? 'Why it could suit you' : 'Why it’s useful'}</h2>${li(i.why)}${i.kind !== 'bottom' && palette(st.me).length && suitsMe(i.hex, st.me) ? li(`${nearest(i.hex)[0]} is close to one of your colours.`) : ''}</div><div class="b yellow"><h2>Fit check</h2>${li(i.tip)}</div>
  ${i.buy ? `<div class="b ink"><h2>At Uniqlo</h2>${i.buy.map((b) => `<div><p>${b.name}${b.code ? ` (${b.code})` : ''}</p><p class="soft">${b.note}</p><a class="txt" href="${uniqlo(b)}" target="_blank" rel="noopener">${b.page ? 'See it at Uniqlo' : 'Search for it at Uniqlo'}</a></div>`).join('')}</div>` : ''}</div><div class="go"><button class="big" data-a="close">Back</button></div>`;
}
// Whole outfits from the closet.
function looksHtml() {
  const all = looks(st.me, now(), ui.shuffle), C = ['yellow', 'blue', 'pink', 'teal', 'orange', 'green', 'purple', 'lime', 'indigo'], cols = perRow(), low = [], ends = []; // `low` has the colours of the words, and `ends` the last box of each outfit
  if (!all.length) return '<div class="b green fill"><h1>No outfits yet</h1><p class="soft">Add a top, bottoms and shoes, and I’ll put them together for you.</p></div>';
  return all.map((l, n) => {
    const ids = l.ps.map((p) => p.id), kept = st.sets.some((s) => same(s, ids));
    const first = n % cols === 0, f = figure(l.ps, { on: [low[n - cols]], left: first ? '' : ends[n - 1] }), no = [...figure.got, first ? '' : low[n - 1]], c = [...C.slice(n % 6, 6), ...C.slice(0, n % 6), ...C.slice(6)].find((x) => !no.includes(x)), [bg, fg] = GROUND.find((x) => x[2] === c); ends.push(figure.got.at(-1)); low.push(c);
    return `<section>${f}<div class="b" style="background:${bg};color:${fg}"><h2>${l.t}</h2><p class="soft">${esc(l.ps.map((p) => p.name).join(', '))}</p><p class="soft">${l.tip}</p><div class="acts"><button class="txt" data-a="puton" data-v="${ids.join('+')}">Wear it today</button><button class="txt" data-a="keep" data-v="${ids.join('+')}">${kept ? 'Stop keeping it' : 'Keep it'}</button></div></div></section>`;
  }).join('') + '<div class="b ink all"><button class="big" style="flex:none" data-a="shuffle">Show me others</button></div>';
}
// What I think of something in a shop.
const SAID = { yes: [['YES', 'TRY IT'], '#C9EE7A', '#1D4628'], maybe: [['WORTH', 'TRYING'], '#FFD25E', '#132C91'], no: [['MAYBE', 'SKIP IT'], '#F0693E', '#430813'] };
function judgeSheet() {
  const p = ui.shop; if (!p) return ''; const r = judge(p, st.me, st.pieces), more = adds(p, st.pieces), [t, bg, fg] = SAID[r.k], li = (a) => a.map((x) => `<p class="soft">${esc(x)}</p>`).join(''), beside = grounds(r.like, ['pink'], () => ['pink', GROUND.find((x) => x[0] === bg)[2]]), saved = st.shop.some((x) => x.id === p.id);
  return `<div class="said" style="background:${bg}">${ui.big || p.photo ? `<img src="${ui.big || p.photo}" alt="Your photo">` : `<div>${icon(p, 130, 150)}</div>`}${plain(t, 210, bg, fg, Math.round(room().sheet * 0.58))}</div>
  <div class="scroll">${r.like.length ? `<div class="b pink"><h2>You already have ${r.like.length > 1 ? 'some' : 'one'} like it</h2><div class="with">${r.like.map((q, n) => `<div><div style="background:${beside[n][0]}">${icon(q, 80, 84)}</div>${esc(q.name)}</div>`).join('')}</div></div>` : ''}
  ${r.good.length + more.length ? `<div class="b green"><h2>Why it could work</h2>${li([...more, ...r.good])}</div>` : ''}${r.tweak.length ? `<div class="b purple"><h2>Check in the mirror</h2>${li(r.tweak)}</div>` : ''}
  <div class="b blue"><h2>With your clothes</h2><p class="soft">${goesLine(r)}</p></div>${stack(r.outfits, { fresh: p.id, on: ['blue', GROUND.find((x) => x[0] === bg)[2]] })}
  <div class="b ink fill"><p class="soft">This goes by your colours, your shape and what’s in your closet. If you try it on and love it, that counts for more.</p><button class="big dim" style="flex:none" data-a="later">${saved ? 'Remove from my list' : 'Save it to my list'}</button><button class="big dim" style="flex:none" data-a="gotit" data-v="${p.id}">I bought it</button></div></div>
  <div class="go">${ui.form?.shop ? '<button class="big dim" data-a="back">Change it</button>' : ''}<button class="big" data-a="close">Done</button></div>`;
}
// What's been saved to look for.
function listSheet() {
  const saved = st.ideas.list.map((id) => ({ hex: '#9C2A52', ...IDEAS.find((x) => x.id === id) })).filter((x) => x.name), g = []; for (const x of [...saved, ...st.shop]) g.push(grounds([x], g.slice(-3).map((y) => y[2]), () => [g.at(-1)?.[2]])[0]);
  return `<div class="bar">${word('My list', 180, 56, '#fff', 1)}</div><div class="scroll">${saved.map((i, n) => `<div class="b" style="background:${g[n][0]};color:${g[n][1]};flex-direction:row;align-items:center">${icon(i, 84, 92)}<div style="flex:1"><h2>${i.name}</h2><div style="display:flex;gap:16px;flex-wrap:wrap">${i.buy ? `<a class="txt" href="${uniqlo(i.buy[0])}" target="_blank" rel="noopener">Uniqlo</a>` : ''}<button class="txt" data-a="bought" data-v="${i.id}">I got it</button><button class="txt" data-a="unlist" data-v="${i.id}">Remove</button></div></div></div>`).join('') + st.shop.map((p, n) => { const s = g[saved.length + n]; return `<div class="b" style="background:${s[0]};color:${s[1]};flex-direction:row;align-items:center">${p.photo ? `<img src="${p.photo}" alt="" style="width:84px;height:92px;object-fit:cover">` : icon(p, 84, 92)}<div style="flex:1"><h2>${esc(p.name)}</h2><div style="display:flex;gap:16px;flex-wrap:wrap"><button class="txt" data-a="look" data-v="${p.id}">Look</button><button class="txt" data-a="gotit" data-v="${p.id}">I got it</button><button class="txt" data-a="unshop" data-v="${p.id}">Remove</button></div></div></div>`; }).join('') || '<div class="b yellow"><h2>Nothing here yet</h2></div>'}</div><div class="go"><button class="big" data-a="close">Back</button></div>`;
}

// ---------- me
const choose = (a, all, cur) => `<div class="opts">${all.map(([v, t]) => `<button data-a="me" data-k="${a}" data-v="${v}" aria-pressed="${String(cur) === String(v)}">${t}</button>`).join('')}</div>`;
function colours() {
  const p = palette(st.me);
  return `<div class="b teal"><h2>My skin is</h2>${choose('skin', [[0, 'Light'], [1, 'Medium to tan'], [2, 'Deep']], st.me.skin)}<h2>In daylight, I look better in</h2>${choose('metal', [[0, 'Gold'], [1, 'Silver'], [2, 'Both']], st.me.metal)}${choose('white', [[0, 'Cream'], [1, 'Not sure'], [2, 'White']], st.me.white)}</div>
  <div class="b purple fill"><h2>Good near my face</h2>${p.length ? `<div class="sw">${p.map((c) => `<div><i style="background:${c[1]}"></i>${c[0]}</div>`).join('')}</div>` : '<p class="soft">Pick your skin and gold or silver to see your colours.</p>'}<p class="soft">This is for tops, jackets and scarves. Trousers and shoes can be any colour you like.</p></div>`;
}
function mePage() {
  const tab = (k, t) => `<button class="pill ${ui.tab === k ? '' : 'dim'}" data-a="tab" data-v="${k}" aria-pressed="${ui.tab === k}">${t}</button>`;
  const body = ui.tab === 'more' ? more() : colours();
  return `<div class="bar">${word('Me', 84, 56, '#fff', 2)}<div class="r">${tab('colours', 'Colours')}${tab('more', 'More')}</div></div><div class="scroll blocks">${body}</div>`;
}
const more = () => `<div class="b yellow"><h2>Keep a copy</h2><p class="soft">${cloud ? 'Your clothes are saved in your own Claude account, and only you can see them. You can keep a copy too.' : 'Your clothes are saved only on this device. Save a copy now and then, or to bring your clothes to another one.'}</p><button class="big" style="flex:none" data-a="export">Save a copy</button><label class="pill" style="height:54px;border-radius:27px">Bring one back<input type="file" accept="application/json,.json" id="import"></label></div>
  <div class="b blue"><h2>Paste a list of clothes</h2><p class="soft">If Claude has written your clothes out for you, paste them here.</p><textarea id="paste" aria-label="List of clothes"></textarea><button class="big" style="flex:none" data-a="paste">Add them</button></div>
  ${window.claude?.use ? '<div class="b green fill"><h2>Lots to add?</h2><p class="soft">Send Claude photos or a list in your Fit Check chat. They’ll show up in your closet.</p></div>' : '<div class="b green fill"><h2>On your iPhone or iPad</h2><p class="soft">Open this page in Safari, tap Share, then Add to Home Screen. It works without internet after that.</p><p class="soft">Version ' + VERSION + '</p></div>'}`;

// ---------- first time, and yesterday
const hello = () => `<div class="bands hi">${plain(['FIT'], 250, '#A9C3F5', '#132C91', 390, 'meet')}${plain(['CHECK'], 230, '#F0693E', '#430813', 390, 'meet')}</div>`;
const waiting = () => `<div class="page">${hello()}<div class="b green" style="padding-bottom:calc(var(--low) + 18px)"><p class="soft">${slow ? 'Still trying to reach your clothes. Check your internet.' : 'Getting your clothes…'}</p></div></div>`;
const welcome = () => `<div class="page hey">${hello()}
  <div><div class="b green"><h1>See what goes with what.</h1><p class="soft">Add your clothes, then swipe each band to try outfits.</p></div><div class="b ink" style="padding-bottom:calc(var(--low) + 18px)"><button class="big" style="flex:none" data-a="start">Start with my clothes</button><button class="big dim" style="flex:none" data-a="samples">Try it with sample clothes</button></div></div></div>`;
function feltSheet() {
  const w = st.wears.find((x) => x.id === ui.felt); if (!w) return ''; const ps = w.ids.map(byId).filter(Boolean);
  return `${figure(ps)}<div class="scroll"><div class="b ink fill"><h1>How did you feel in this?</h1><p class="soft">You wore ${esc(ps.map((p) => p.name.toLowerCase()).join(', '))}.</p>${[[2, 'I felt great'], [1, 'It was fine'], [0, 'Not really me']].map(([v, t]) => `<button class="big dim" style="flex:none;text-align:left" data-a="felt" data-v="${v}">${t}</button>`).join('')}</div></div><div class="go"><button class="big dim" data-a="close">Skip</button></div>`;
}
function askYesterday() {
  if (st.asked === today()) return; const w = [...st.wears].reverse().find((x) => x.day < today()); 
  if (!w || w.feel != null || !w.ids.every(byId)) return; st.asked = today(); save(); ui.felt = w.id; ui.sheet = 'felt';
}

// ---------- drawing the page
const PAGES = { today: todayPage, closet: closetPage, ideas: ideasPage, me: mePage };
function sheetHtml() { const s = ui.sheet; return s === 'why' ? whySheet() : s === 'form' ? formSheet() : s === 'idea' ? ideaSheet() : s === 'list' ? listSheet() : s === 'felt' ? feltSheet() : s === 'judge' ? judgeSheet() : byId(s) ? pieceSheet(s) : ''; }
let shown = '', sheetShown = null;
function draw() {
  lay(); const m = $('#app'); if (!ready) { m.innerHTML = waiting(); return; } if (!st.started) { m.innerHTML = welcome(); shown = ''; return; }
  const was = m.querySelector('.page .scroll')?.scrollTop || 0, in1 = m.querySelector('.sheet .scroll')?.scrollTop || 0, at = ui.page + ui.tab + ui.view + ui.shuffle, html = ui.sheet ? sheetHtml() : ''; if (!html) ui.sheet = null;
  const nav = `<nav>${[['today', 'Today'], ['closet', 'Closet'], ['ideas', 'Ideas'], ['me', 'Me']].map(([k, t]) => `<button data-a="go" data-v="${k}" ${ui.page === k ? 'aria-current="page"' : ''}>${ui.page === k ? ring('#FFD25E') : ''}<span>${t}</span></button>`).join('')}</nav>`;
  if (!$('nav')) m.innerHTML = nav;
  m.innerHTML = `<div class="page is-${ui.page}" ${ui.sheet ? 'inert' : ''}>${PAGES[ui.page]()}</div>${nav.replace('<nav', ui.sheet ? '<nav inert' : '<nav')}${ui.sheet ? `<div class="sheet" role="dialog" aria-modal="true" ${ui.sheet === sheetShown ? 'style="animation:none"' : ''}>${html}</div>` : ''}`;
  if (shown === at) { const s = m.querySelector('.page .scroll'); if (s) s.scrollTop = was; }
  if (sheetShown === ui.sheet) { const s = m.querySelector('.sheet .scroll'); if (s) s.scrollTop = in1; }
  shown = at; sheetShown = ui.sheet; ui.slide = {};
}
function change(k, d, keys) { // keys: moved without touching, so the focus has to stay on the band
  const r = k === 'layer' ? jackets() : row(k), cur = wearing()[k]; if (r.length < 2) { say(`Add more ${WORDS[k][1]} to swipe through.`); return; }
  st.on[k] = r[(r.indexOf(cur) + d + r.length) % r.length].id; st.on.day = today(); ui.slide = { [k]: d > 0 ? 'l' : 'r' }; save(); draw(); if (keys) document.querySelector(`[data-slot=${k}]`)?.focus({ preventScroll: true });
}

// ---------- taps
const skip = [];
const DO = {
  undo() { $('#say').innerHTML = ''; undo?.(); undo = null; },
  hush() { $('#say').innerHTML = ''; },
  go(v) { ui.page = v; ui.sheet = null; draw(); },
  close() { ui.sheet = null; ui.form = null; ui.big = ''; draw(); },
  sheet(v) { ui.sheet = v; draw(); },
  start() { st.started = true; save(); navigator.storage?.persist?.(); ui.page = 'today'; startForm('top'); draw(); },
  samples() { st.started = true; st.pieces = SAMPLES.map((p) => ({ ...p })); st.on = { top: 's2', bottom: 's5', shoe: 's8', day: today() }; save(); draw(); },
  nosample() { const back = snap(), gone = new Set(st.pieces.filter((p) => p.sample).map((p) => p.id)); drop(gone); save(); draw(); say('Sample clothes removed.', back); },
  // Turning a jacket on picks the one that goes best with what's already there.
  layer() {
    const o = wearing(), js = jackets(); if (o.layer) st.on.layer = ''; else if (!js.length) { startForm('layer'); draw(); return; }
    else { const base = list(o), score = (j) => { const m = mood([j, ...base]), c = check(j, st.me); return ({ calm: 1, good: 2.5, loud: -4, flat: -2 }[m.k]) + (m.v || 0) * 0.8 + (c.good.length - c.tweak.length) * 0.7; }; st.on.layer = [...js].sort((a, b) => score(b) - score(a))[0].id; ui.slide = { layer: 'r' }; }
    st.on.day = today(); save(); draw();
  },
  why() { ui.sheet = 'why'; draw(); },
  wear() { const o = wearing(), w = wornToday(o); if (w) st.wears = st.wears.filter((x) => x !== w); else { st.wears = [...st.wears.filter((x) => x.day !== today()), { id: uid(), day: today(), ids: list(o).map((p) => p.id) }].slice(-800); navigator.storage?.persist?.(); } st.on.day = today(); save(); draw(); },
  another() { skip.push(outfitKey(list(wearing()))); if (skip.length > 40) skip.shift(); const o = suggest(skip); if (!o) { skip.length = 0; say('That’s the only outfit so far.'); return; } const was = wearing(); setOn(o); const is = wearing(); ui.slide = Object.fromEntries(['layer', 'top', 'bottom', 'shoe'].filter((k) => is[k] !== was[k]).map((k) => [k, 'l'])); st.on.day = today(); save(); draw(); },
  set() { const ids = list(wearing()).map((p) => p.id), i = st.sets.findIndex((s) => same(s, ids)); if (i >= 0) st.sets.splice(i, 1); else st.sets.unshift(ids); save(); draw(); say(i >= 0 ? 'Not kept any more.' : 'Kept. It’s in Closet, under Outfits.'); },
  mode(v) {
    st.mode = v; const m = mode(), o = list(wearing()), full = whole(wearing());
    if (m && !(full && ['top', 'bottom', 'shoe'].every((k) => !st.on[k] || o.some((p) => p.id === st.on[k])))) { const best = suggest(); if (best) setOn(best); st.on.day = today(); }
    save(); draw();
  },
  use(k) { toggleUse(byId(ui.sheet), k); save(); draw(); },
  fuse(k) { toggleUse(ui.form.p, k); draw(); },
  useset(v) { DO.puton(st.sets[v].join('+')); },
  puton(v) { const s = v.split('+').map(byId); if (mode() && !s.every((p) => outer(p) || usesOf(p).includes(mode()))) st.mode = ''; setOn(s); st.on.day = today(); ui.page = 'today'; save(); draw(); },
  keep(v) { const ids = v.split('+'), i = st.sets.findIndex((s) => same(s, ids)); if (i >= 0) st.sets.splice(i, 1); else st.sets.unshift(ids); save(); draw(); say(i >= 0 ? 'Not kept any more.' : 'Kept. It’s in Closet, under Outfits.'); },
  shuffle() { ui.shuffle = uid(); draw(); },
  // Tapping the photo picks up the colour there.
  async spot(v, k, e) {
    const img = $('.snap img'), form = ui.form, r = img.getBoundingClientRect(), x = e.clientX - r.left, y = e.clientY - r.top; if (!img.naturalWidth || !e.detail) return;
    const s = Math.max(r.width / img.naturalWidth, r.height / img.naturalHeight), px = (x - (r.width - img.naturalWidth * s) / 2) / s, py = (y - (r.height - img.naturalHeight * s) / 2) / s, n = 9 / s, c = document.createElement('canvas'); c.width = c.height = 6;
    const q = c.getContext('2d'); q.drawImage(img, px - n, py - n, n * 2, n * 2, 0, 0, 6, 6); const d = q.getImageData(0, 0, 6, 6).data, t = [0, 1, 2].map((i) => { let m = 0; for (let j = i; j < d.length; j += 4) m += d[j]; return m / 36; });
    form.p.hex = toHex(t); form.spot = [x, y]; draw();
  },
  judge() { ui.form.p.name = formName(); ui.shop = { ...ui.form.p }; ui.big = ui.form.big; ui.sheet = 'judge'; draw(); },
  back() { ui.sheet = 'form'; draw(); },
  look(v) { ui.shop = st.shop.find((p) => p.id === v); ui.big = ''; ui.form = null; ui.sheet = 'judge'; draw(); },
  later() { const p = ui.shop, has = st.shop.some((x) => x.id === p.id); st.shop = has ? st.shop.filter((x) => x.id !== p.id) : [cloud ? { ...p, photo: undefined } : p, ...st.shop].slice(0, 20); save(); draw(); say(has ? 'Taken off your list.' : 'It’s on your list, in Ideas.'); },
  unshop(v) { const back = snap(); st.shop = st.shop.filter((p) => p.id !== v); save(); draw(); say('Removed.', back); },
  gotit(v) { const p = { ...(st.shop.find((x) => x.id === v) || ui.shop), at: today() }; st.shop = st.shop.filter((x) => x.id !== v); if (!byId(p.id)) st.pieces.push(p); ui.sheet = null; ui.form = null; ui.big = ''; save(); draw(); say(`${p.name} is in your closet.`); },
  view() { ui.view = ui.view === 'sets' ? 'clothes' : 'sets'; draw(); },
  open(v) { ui.sheet = v; draw(); },
  add(v) { startForm(v); draw(); },
  edit(v) { startForm(byId(v).kind, byId(v)); draw(); },
  felt(v) { st.wears.find((x) => x.id === ui.felt).feel = +v; ui.sheet = null; save(); draw(); },
  remove(v) { const back = snap(), n = byId(v).name; drop(new Set([v])); ui.sheet = null; save(); draw(); say(`${n} removed.`, back); },
  f(v, k) {
    const p = ui.form.p; p[k] = v; if (k === 'kind') { p.type = TYPES[v][0]; Object.assign(p, defaults(v, p.type)); }
    if (k === 'type') { const d = defaults(p.kind, v); p.sleeve = d.sleeve; p.len = d.len; if (v === 'Shirt' || p.neck === 'Collar') p.neck = d.neck; } draw();
  },
  savepiece() {
    const { p, edit } = ui.form; p.name = formName(); if (!edit) p.at = today(); delete p.sample; delete p.hex2;
    const i = st.pieces.findIndex((x) => x.id === p.id); if (i >= 0) st.pieces[i] = p; else { st.pieces.push(p); st.on[slotOf(p)] = p.id; st.on.day = today(); if (ui.form.from) st.ideas.list = st.ideas.list.filter((x) => x !== ui.form.from); }
    ui.sheet = edit ? p.id : null; if (!edit && mode() && !usesOf(p).includes(mode())) st.mode = ''; ui.form = null; save(); draw(); say(edit ? 'Saved.' : `${p.name} is in your closet.`);
  },
  ideano(v) { const back = snap(); st.ideas.no.push(v); shown = ''; save(); draw(); say('Skipped.', back); },
  ideayes(v) { st.ideas.list.push(v); shown = ''; save(); draw(); say('It’s on your list.'); },
  again() { st.ideas.no = []; save(); draw(); },
  idea() { ui.sheet = 'idea'; draw(); },
  mylist() { ui.sheet = 'list'; draw(); },
  unlist(v) { st.ideas.list = st.ideas.list.filter((x) => x !== v); save(); draw(); },
  bought(v) { const { id, rule, why, tip, buy, ...i } = IDEAS.find((x) => x.id === v); startForm(i.kind); Object.assign(ui.form.p, i, { hex: i.hex || ui.form.p.hex }); ui.form.from = v; delete ui.form.p.name; draw(); },
  tab(v) { ui.tab = v; draw(); },
  me(v, k) { st.me[k] = +v; save(); draw(); },
  async export() {
    const f = new File([JSON.stringify(st)], `fit-check-${today()}.json`, { type: 'application/json' });
    if (window.claude?.use) { try { const d = await window.claude.use('downloads'); if (!d) throw 0; await d.save({ filename: f.name, data: f }); } catch { say('The copy wasn’t saved.'); } return; }
    if (navigator.canShare?.({ files: [f] })) { try { await navigator.share({ files: [f] }); return; } catch (e) { if (e.name === 'AbortError') return; } }
    const a = document.createElement('a'); a.href = URL.createObjectURL(f); a.download = f.name; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 5000);
  },
  paste() { const got = readClothes($('#paste').value); if (!got.length) { say('I couldn’t find any clothes in that.'); return; } const back = snap(); drop(new Set(st.pieces.filter((p) => p.sample).map((p) => p.id))); st.pieces.push(...got.map((p) => ({ ...p, id: uid(), at: today() }))); save(); ui.page = 'closet'; ui.view = 'clothes'; draw(); say(`${got.length} ${got.length === 1 ? 'piece' : 'pieces'} added.`, back); },
};
function drop(ids) { st.pieces = st.pieces.filter((p) => !ids.has(p.id)); st.sets = st.sets.filter((s) => !s.some((i) => ids.has(i))); st.wears = st.wears.filter((w) => !w.ids.every((i) => ids.has(i))); }

let from = null, moved = false;
document.addEventListener('pointerdown', (e) => { const s = e.target.closest('[data-slot]'); from = s ? { x: e.clientX, y: e.clientY, s } : null; moved = false; });
document.addEventListener('pointermove', (e) => { if (!from) return; const d = e.clientX - from.x; if (Math.abs(d) > 8 && Math.abs(d) > Math.abs(e.clientY - from.y)) { moved = true; from.d = d; const b = from.s.firstElementChild; b.style.transform = `translateX(${d * 0.6}px)`; } });
const lift = () => { if (!from) return; const { d = 0, s } = from; from = null; if (Math.abs(d) > 36) change(s.dataset.slot, d < 0 ? 1 : -1); else if (moved) s.firstElementChild.style.transform = ''; };
document.addEventListener('pointerup', lift);
document.addEventListener('pointercancel', () => { if (from) { from.s.firstElementChild.style.transform = ''; from = null; } });
document.addEventListener('click', (e) => {
  const s = e.target.closest('[data-slot]'); if (s) { if (!moved || !e.detail) change(s.dataset.slot, 1, !e.detail); moved = false; return; }
  if (moved) { moved = false; return; }
  if (ui.sheet && ui.sheet !== 'form' && e.target.id === 'app') { DO.close(); return; } // beside a sheet, on a wide screen
  const b = e.target.closest('[data-a]'); if (b && !b.disabled) DO[b.dataset.a]?.(b.dataset.v, b.dataset.k, e);
});
document.addEventListener('keydown', (e) => {
  const s = e.target.closest?.('[data-slot]'); if (s && (e.key === 'ArrowRight' || e.key === 'ArrowLeft')) change(s.dataset.slot, e.key === 'ArrowRight' ? 1 : -1, true);
  if (e.key === 'Escape' && ui.sheet) DO.close();
});
document.addEventListener('input', (e) => { if (e.target.id !== 'nm') return; ui.form.p.name = e.target.value; ui.form.named = !!e.target.value.trim(); const h = $('.hero .band'); if (h) h.outerHTML = heroArt(); });
document.addEventListener('change', async (e) => {
  const f = e.target.files?.[0]; if (!f) return;
  if (e.target.id === 'photo') { const form = ui.form; try { const r = await readPhoto(f); if (ui.form !== form) return; const { big, ...got } = r; Object.assign(form.p, got); if (form.shop) { form.big = big; form.spot = null; } draw(); say(`Looks ${nearest(r.hex)[0].toLowerCase()} to me. Change it if I’m wrong.`); } catch { say('I couldn’t open that photo.'); } }
  if (e.target.id === 'snap') { try { const { big, ...got } = await readPhoto(f); startForm('top'); Object.assign(ui.form, { shop: true, big }); Object.assign(ui.form.p, got, { neck: 'Crew' }); draw(); } catch { say('I couldn’t open that photo.'); } }
  if (e.target.id === 'import') { try { const d = JSON.parse(await f.text()); if (!Array.isArray(d.pieces)) throw 0; const back = snap(); st = tidy({ ...d, started: true, pieces: cleanPieces(d.pieces), shop: cleanPieces(Array.isArray(d.shop) ? d.shop : []) }); save(); ui.page = 'closet'; draw(); say('Your copy is back.', back); } catch { say('That isn’t a Fit Check copy.'); } }
});
// Only keep what the app understands, so a damaged copy can't break it.
function cleanPieces(a) { return a.filter((p) => p && typeof p === 'object' && KINDS[p.kind] && TYPES[p.kind].includes(p.type) && /^#[0-9a-f]{6}$/i.test(p.hex)).map(({ hex2, collar, ...p }) => ({ ...p, ...(/^#[0-9a-f]{6}$/i.test(collar) ? { collar } : {}), id: /^[\w-]+$/.test(p.id) ? p.id : uid(), name: String(p.name || autoName(p)).slice(0, 28), use: usesOf(p), photo: /^data:image\/jpeg;base64,[\w+/=]+$/.test(p.photo) ? p.photo : undefined })); }

let wide = innerWidth, tall = innerHeight;
addEventListener('resize', () => { if (document.activeElement?.matches('input,textarea') || (innerWidth === wide && innerHeight === tall)) return; wide = innerWidth; tall = innerHeight; draw(); });
document.addEventListener('visibilitychange', () => { if (!document.hidden && ready && st.started && !ui.sheet && st.on.day !== today()) { newDay(); askYesterday(); draw(); } });
// Puts in each batch from clothes.js once. A piece with the same name as one already here is left out. What's being worn stays on.
function fill() {
  if (ME && !st.got.includes('me')) {
    const { shape, bust, petite, skin, metal } = ME, m = st.me; st.got = [...st.got, 'me'];
    if (!m.shape && !m.bust && !m.petite) Object.assign(m, { shape, bust, petite }); if (m.skin < 0) m.skin = skin; if (m.metal < 0) m.metal = metal; save();
  }
  for (const b of BATCHES) {
    if (st.got.includes(b.id)) continue; st.got = [...st.got, b.id];
    const own = st.pieces.filter((p) => !p.sample), names = new Set(own.map((p) => p.name)), add = readClothes(JSON.stringify(b.clothes)).map((p, i) => ({ ...p, id: `${b.id}-${i + 1}`, at: b.id })).filter((p) => !names.has(p.name));
    if (add.length) { if (!own.length) st.on = {}; drop(new Set(st.pieces.filter((p) => p.sample).map((p) => p.id))); st.pieces.push(...add); st.started = true; }
    save();
  }
  for (const f of FIXES) {
    if (st.got.includes(f.id)) continue; st.got = [...st.got, f.id];
    const p = st.pieces.find((x) => x.id === f.piece) || st.pieces.find((x) => !x.sample && x.name === f.name); if (p) Object.assign(p, f.set); save();
  }
}
const begin = () => { if (st.started) { newDay(); if (!ui.sheet) askYesterday(); } draw(); };
const typing = () => ui.sheet === 'form' || document.activeElement?.matches('input,textarea');
async function beginCloud() {
  const hot = window.claude.hot; hot?.snapshot?.(() => ({ ui })); hot?.ready?.((d) => { if (d?.ui) ui = { ...ui, ...d.ui, slide: {} }; if (ready) draw(); });
  draw(); const t = setTimeout(() => { slow = true; if (!ready) draw(); }, 10000);
  const said = { full: 'Your closet’s storage is full, so that wasn’t saved.', stopped: 'I can’t save right now. Close this page and open it again.', waiting: 'That isn’t saved yet. I’ll keep trying.' };
  try {
    cloud = await connect({
      use(d, empty) { st = empty && !d.pieces.length ? fresh() : tidy({ ...d, started: d.started || d.pieces.length > 0, pieces: cleanPieces(d.pieces) }); if (ready && !typing()) draw(); return st; },
      trouble: (k) => say(said[k]),
    });
  } catch { cloud = null; }
  clearTimeout(t); ready = true; begin(); if (!cloud) say('I can’t reach your saved clothes, so changes may not be kept.');
}
if (ready) { fill(); begin(); } else beginCloud();
if (!window.claude?.use && 'serviceWorker' in navigator && (location.protocol === 'https:' || location.hostname === 'localhost')) {
  // An open app looks for a new version each time it's looked at, and starts again with it when nothing is being typed.
  const sw = navigator.serviceWorker; let had = !!sw.controller, fresher = false;
  const restart = () => { if (fresher && !ui.sheet && !typing()) location.reload(); };
  sw.addEventListener('controllerchange', () => { fresher = had; had = true; restart(); });
  sw.register('sw.js').then((r) => document.addEventListener('visibilitychange', () => { if (!document.hidden) { restart(); r.update().catch(() => {}); } })).catch(() => {});
}
