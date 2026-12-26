// The advice. No drawing and no saving in here, so it can be tested on its own.
import { dist, hash, lum } from './art.js';

export const COLOURS = [['White', '#FBFBF9'], ['Cream', '#F3E4C3'], ['Beige', '#D8C09A'], ['Camel', '#B98A4E'], ['Brown', '#6B432B'], ['Grey', '#9A9DA3'], ['Charcoal', '#4A4D55'], ['Black', '#2B2B2E'], ['Navy', '#26365C'], ['Denim', '#4B73AE'], ['Sky', '#9CC0E8'], ['Cobalt', '#2747C7'], ['Teal', '#17757A'], ['Emerald', '#0B7A55'], ['Olive', '#6B7A3E'], ['Sage', '#9CAB7A'], ['Yellow', '#F2C230'], ['Orange', '#E5702A'], ['Rust', '#A8442A'], ['Red', '#CC2430'], ['Burgundy', '#7A1B34'], ['Berry', '#9C2A52'], ['Hot pink', '#D9337F'], ['Pink', '#EC82AC'], ['Lilac', '#B9A8DC'], ['Purple', '#6A3FB5']];
export const nearest = (h) => COLOURS.map((c) => [dist(c[1], h), c]).sort((a, b) => a[0] - b[0])[0][1];
const HUE = { Cobalt: 228, Teal: 183, Emerald: 160, Yellow: 45, Orange: 23, Rust: 13, Red: 356, Burgundy: 345, Berry: 339, 'Hot pink': 332, Pink: 336, Lilac: 260, Purple: 262, Sky: 212, Sage: 85 };
const SOFT = ['Sky', 'Sage', 'Lilac', 'Burgundy'];

export const KINDS = { top: 'Top', dress: 'Dress', bottom: 'Bottoms', shoe: 'Shoes' };
export const TYPES = { top: ['T-shirt', 'Top', 'Shirt', 'Knit', 'Hoodie', 'Jacket', 'Denim jacket', 'Coat'], dress: ['Dress'], bottom: ['Trousers', 'Jeans', 'Skirt', 'Shorts'], shoe: ['Trainers', 'Flats', 'Boots', 'Heels', 'Sandals'] };
// What a piece is for. A piece can have several. One with none counts as Everyday. To add another, add it here.
export const USES = { day: 'Everyday', active: 'Active', work: 'Work' };
export const usesOf = (p) => { const u = Object.keys(USES).filter((k) => p.use?.includes?.(k)); return u.length ? u : ['day']; };
export const PATTERNS = ['Plain', 'Stripes', 'Checks', 'Spots', 'Floral'];
// Which questions make sense for a piece: [field, label, answers]
export function asks(p) {
  if (p.kind === 'shoe') return [];
  if (p.kind === 'bottom') return [...(p.type === 'Shorts' ? [] : [['len', 'Length', ['Short', 'Midi', 'Long']]]), ['fit', 'Shape', p.type === 'Trousers' || p.type === 'Jeans' ? ['Slim', 'Straight', 'Wide', 'Barrel'] : ['Slim', 'Straight', 'Wide']], ['waist', 'Waist', ['High', 'Mid', 'Low']]];
  const neck = ['neck', 'Neck', ['V', 'Scoop', 'Crew', 'High']], sleeve = ['sleeve', 'Sleeve', ['None', 'Short', 'Long']], fit = ['fit', 'Fit', ['Close', 'Skims', 'Loose']];
  if (p.kind === 'dress') return [neck, sleeve, ['len', 'Length', ['Short', 'Midi', 'Long']], fit];
  const len = ['len', 'Length', ['Waist', 'Hip', 'Long']];
  return outer(p) ? [len, fit] : p.type === 'Shirt' ? [sleeve, len, fit] : [neck, sleeve, len, fit];
}
export function defaults(kind, type) {
  const d = { top: { neck: 'Crew', sleeve: 'Long', len: 'Hip', fit: 'Skims' }, dress: { neck: 'V', sleeve: 'Short', len: 'Midi', fit: 'Skims' }, bottom: { fit: 'Straight', waist: 'High', len: 'Long' }, shoe: {} }[kind];
  return { ...d, ...({ 'T-shirt': { sleeve: 'Short' }, Shirt: { neck: 'Collar' }, Shorts: { len: 'Short' }, Skirt: { len: 'Midi' }, Coat: { len: 'Long' }, 'Denim jacket': { len: 'Waist' } }[type] || {}) };
}

const isTop = (p) => (p.kind === 'top' || p.kind === 'dress');
export const outer = (p) => ['Hoodie', 'Jacket', 'Denim jacket', 'Coat'].includes(p.type);
export const RULES = {
  vneck: { t: 'V, scoop and wrap necks', is: (p) => isTop(p) && !outer(p) && ['V', 'Scoop'].includes(p.neck), good: 'The open neck works well on you.', bad: 'The open neck is one you’re unsure about.' },
  highwaist: { t: 'High waists', is: (p) => p.kind === 'bottom' && p.waist === 'High', good: 'The high waist makes your legs look longer.', bad: 'Check you like where the waist sits.' },
  wideleg: { t: 'Wide, barrel or straight legs', is: (p) => p.kind === 'bottom' && p.fit !== 'Slim', good: 'The wider shape balances your shoulders.', bad: 'Try a slimmer shape if this feels like a lot.' },
  waistjacket: { t: 'Jackets that end at the waist', is: (p) => outer(p) && p.len === 'Waist', good: 'The short jacket keeps your shape.', bad: 'A longer jacket may feel better.' },
  skim: { t: 'Tops that skim, not cling', is: (p) => isTop(p) && !outer(p) && p.fit === 'Skims', good: 'It skims, so it falls nicely.', bad: 'Try it a size closer or looser.' },
  highneck: { t: 'High or chunky necks', is: (p) => isTop(p) && p.neck === 'High', good: 'The high neck works well on you.', bad: 'High necks can feel heavy on top. Try an open jacket over it.' },
  pads: { t: 'Shoulder pads and puff sleeves', is: () => false },
  boxy: { t: 'Boxy tops left untucked', is: (p) => p.kind === 'top' && !outer(p) && p.fit === 'Loose' && p.len !== 'Waist', good: 'The loose shape works well on you.', bad: 'Tuck in the front so it doesn’t hang straight down.' },
  longcoat: { t: 'Long, heavy coats', is: (p) => outer(p) && p.len === 'Long', good: 'The long line works well on you.', bad: 'Wear the long coat open so it doesn’t swamp you.' },
  widetop: { t: 'Scoop and wide necks', is: (p) => isTop(p) && !outer(p) && p.neck === 'Scoop', good: 'The wide neck brings the eye up.', bad: 'Check the neckline feels right.' },
  slim: { t: 'Slim or skinny legs', is: (p) => p.kind === 'bottom' && p.fit === 'Slim' && p.type !== 'Skirt', good: 'The slim shape works well on you.', bad: 'Slim legs can look top heavy. A longer top helps.' },
  lowrise: { t: 'Low waists', is: (p) => p.kind === 'bottom' && p.waist === 'Low', good: 'The low waist works well on you.', bad: 'Low waists can shorten your legs. Try a shorter top.' },
  fitted: { t: 'Close-fitting tops', is: (p) => isTop(p) && !outer(p) && p.fit === 'Close', good: 'The close fit shows your shape.', bad: 'Check it lies flat with no pulling.' },
};
export const SHAPES = {
  inverted: { t: 'Inverted triangle', d: 'Shoulders wider than hips', yes: ['vneck', 'highwaist', 'wideleg'], no: ['highneck', 'pads'] },
  triangle: { t: 'Triangle', d: 'Hips wider than shoulders', yes: ['widetop', 'highwaist', 'wideleg', 'pads', 'waistjacket'], no: ['lowrise', 'slim'] },
  hourglass: { t: 'Hourglass', d: 'Shoulders and hips match, with a smaller waist', yes: ['vneck', 'highwaist', 'fitted'], no: ['boxy', 'lowrise'] },
  rectangle: { t: 'Rectangle', d: 'Shoulders, waist and hips about the same', yes: ['highwaist', 'waistjacket', 'pads', 'widetop'], no: ['lowrise', 'boxy'] },
  round: { t: 'Round', d: 'Fuller in the middle', yes: ['vneck', 'skim', 'wideleg'], no: ['fitted', 'highneck'] },
};
// The two lists for someone: what to try first, and what to check in the mirror.
export function lists(me) {
  const s = SHAPES[me.shape], yes = new Set(s?.yes), no = new Set(s?.no), put = (a, b, ks) => ks.forEach((k) => { if (!b.has(k)) a.add(k); });
  if (me.petite) { put(yes, no, ['highwaist', 'waistjacket']); put(no, yes, ['longcoat']); }
  if (me.bust) { yes.delete('fitted'); put(yes, no, ['vneck', 'skim']); put(no, yes, ['highneck', 'boxy']); }
  for (const [k, v] of Object.entries(me.moved || {})) if (RULES[k]) { yes.delete(k); no.delete(k); (v === 'yes' ? yes : no).add(k); }
  const order = Object.keys(RULES), sort = (x) => order.filter((k) => x.has(k)); return { yes: sort(yes), no: sort(no) };
}

const pal = (t) => t.split(',').map((x) => x.split(':'));
const PAL = {
  warm: [pal('Peach:#F2A98A,Camel:#C49A5E,Sage:#9CAB7A,Coral:#E8745A,Soft teal:#4E9A94'), pal('Rust:#A8442A,Mustard:#D9A021,Olive:#6B7A3E,Tomato:#D8402B,Deep teal:#17616A'), pal('Orange:#E5702A,Gold:#E0A91B,Moss:#5F7A2B,Tomato:#D8402B,Turquoise:#1592A0')],
  cool: [pal('Soft pink:#EDB4C8,Sky blue:#9CC0E8,Lavender:#B9A8DC,Raspberry:#C23A6B,Navy:#26365C'), pal('Berry:#9C2A52,True red:#C4152F,Cobalt:#2747C7,Emerald:#0B7A55,Navy:#26365C'), pal('Hot pink:#D9337F,True red:#C4152F,Cobalt:#2747C7,Emerald:#0B7A55,Violet:#6A3FB5')],
  both: [pal('Dusty pink:#D99BA0,Denim:#5B7FA8,Sage:#9CAB7A,Soft red:#CF4A48,Navy:#26365C'), pal('Berry:#9C2A52,Teal:#17757A,Forest:#24573F,Red:#CC2A2A,Navy:#26365C'), pal('Magenta:#C02A78,Teal:#17757A,Kelly green:#1C8A4A,Red:#CC2A2A,Royal blue:#2747C7')],
};
export function palette(me) {
  if (!(me.skin >= 0 && me.metal >= 0)) return [];
  return [...PAL[['warm', 'cool', 'both'][me.metal]][me.skin], [['Cream', '#F6E9CB'], ['Off-white', '#F9F6EF'], ['Bright white', '#FFFFFF']][me.white ?? 1]];
}
export const suitsMe = (h, me) => palette(me).some((c) => dist(c[1], h) < 110);

// What works, and what needs a tweak, for one piece.
export function check(p, me) {
  const l = lists(me), good = l.yes.filter((k) => RULES[k].is(p)).map((k) => RULES[k].good), tweak = l.no.filter((k) => RULES[k].is(p)).map((k) => RULES[k].bad);
  if (isTop(p) && suitsMe(p.hex, me)) good.push('The colour is one of yours.');
  if (isTop(p) && p.fit === 'Close' && me.bust) tweak.push('Check it lies flat across the bust, with no pulling.');
  return { good: [...new Set(good)], tweak: [...new Set(tweak)] };
}
// Blacks, whites, tans, greens and denims all get on, so what matters is light against dark, warm against cool, and shape.
// `v` is how strong the match is, and `more` says the rest of why.
const warmth = (h) => { const n = parseInt(h.slice(1), 16), d = (n >> 16) - (n & 255); return d > 18 ? 1 : d < -18 ? -1 : 0; };
const isDenim = (p) => (p.type === 'Jeans' || p.type === 'Denim jacket') && warmth(p.hex) < 0;
function quiet(pieces) {
  const tops = pieces.filter((p) => p.kind === 'top'), top = tops.find((p) => !outer(p)) || tops[0], layer = tops.find((p) => p !== top && outer(p)), low = pieces.find((p) => p.kind === 'bottom'), shoe = pieces.find((p) => p.kind === 'shoe'), more = [];
  if (!top || !low) return { k: 'calm', v: 0, why: 'Quiet colours that all get on. Easy to wear.', more };
  const far = dist(top.hex, low.hex), step = Math.abs(lum(top.hex) - lum(low.hex)), warm = warmth(top.hex) * warmth(low.hex), roomy = ['Wide', 'Barrel'].includes(low.fit); let v = 0, k, why;
  if (isDenim(top) && isDenim(low)) [v, why] = step > 0.2 ? [2, 'Light denim with dark denim. The clear difference makes it look planned.'] : [-2, 'The two denims are close but don’t match. Swap one for a lighter or darker one.'];
  else if (far < 45) [v, why] = [2, 'One colour from top to bottom, which makes one long line.'];
  else if (step < 0.14 && lum(top.hex) < 0.35) [v, why] = [-2, 'Two dark colours that nearly match, so they blur together. Swap one for something lighter.'];
  else if (step < 0.14 && lum(top.hex) > 0.8) [v, why] = [1, 'Soft whites together, which looks fresh and simple.'];
  else if (warm < 0) [v, why] = [2.5, 'Something warm with something blue. They bring each other out.'];
  else if (step > 0.45) [v, why] = [2, 'Light against dark, so each piece stands out.'];
  else if (warm > 0) [v, why] = [1.5, 'Warm, earthy colours that belong together.'];
  else [v, why] = [0.5, 'Quiet colours that all get on. Easy to wear.'];
  if (v < 0) k = 'flat';
  if (shoe) {
    const a = dist(shoe.hex, top.hex) < 60, b = dist(shoe.hex, low.hex) < 60;
    if (a && !b) { v += 1; more.push('The shoes repeat the colour of the top, which ties it together.'); } else if (b && !a) { v += 0.5; more.push('The shoes carry on from the bottoms, so your legs look longer.'); }
  }
  if (roomy && top.len === 'Waist') { v += 1; more.push('Short on top and roomy below, so the shapes balance.'); }
  else if (top.len === 'Waist' && low.fit !== 'Slim') v += 0.5;
  else if (roomy && top.fit === 'Loose') { v -= 1.5; more.push('Both halves are loose. Tuck in the front so you can see your waist.'); }
  if (layer) {
    const blurs = (q) => dist(layer.hex, q.hex) >= 45 && Math.abs(lum(layer.hex) - lum(q.hex)) < 0.14 && lum(layer.hex) < 0.35;
    if (isDenim(layer) && isDenim(low) && Math.abs(lum(layer.hex) - lum(low.hex)) <= 0.2) { k = 'flat'; v = -2; why = 'The denim jacket is close to the jeans but doesn’t match. Swap one for a lighter or darker one.'; }
    else if (blurs(low)) { v -= 1; more.push('The jacket and bottoms are two dark colours that nearly match. A lighter one would stand out more.'); }
    else if (warmth(layer.hex) * warmth(low.hex) < 0) { v += 1; more.push('The jacket is warm and the bottoms are cool, or the other way round, so they lift each other.'); }
    if (Math.abs(lum(layer.hex) - lum(top.hex)) > 0.3) { v += 0.5; more.push('The top shows up clearly under the jacket.'); }
  }
  return { k: k || (v >= 3 ? 'good' : 'calm'), v, why, more };
}
// How the colours get on: calm, good, loud, or flat when two shades are too close.
export function mood(pieces) {
  const loud = pieces.map((p) => nearest(p.hex)[0]).filter((n) => n in HUE && !SOFT.includes(n)), hues = [...new Set(loud)].map((n) => HUE[n]), busy = pieces.filter((p) => p.pattern && p.pattern !== 'Plain').length;
  const gap = (a, b) => { const d = Math.abs(a - b) % 360; return Math.min(d, 360 - d); };
  if (busy > 1) return { k: 'loud', why: 'Two patterns are fighting. Swap one for something plain.' };
  if (hues.length > 2) return { k: 'loud', why: 'That’s three strong colours. Swap one for something quiet.' };
  if (hues.length === 2) { const g = gap(...hues); return g <= 40 ? { k: 'good', why: 'The two strong colours are close cousins, so they look planned.' } : g >= 140 ? { k: 'good', why: 'The two strong colours are opposites, and that works.' } : { k: 'loud', why: 'The two strong colours are pulling against each other.' }; }
  if (hues.length === 1) return { k: 'good', why: busy ? 'One strong colour and one pattern. Just enough going on.' : 'One strong colour, and everything else lets it shine.' };
  if (busy) return { k: 'good', why: 'One pattern, with quiet colours around it.' };
  return quiet(pieces);
}
export const FEEL = { 2: 3, 1: 0, 0: -4 };
export function outfits(pieces) {
  const c = pieces.filter(outer), t = pieces.filter((p) => p.kind === 'top' && !outer(p)), d = pieces.filter((p) => p.kind === 'dress'), b = pieces.filter((p) => p.kind === 'bottom'), s = pieces.filter((p) => p.kind === 'shoe'), out = [];
  for (const x of t) for (const y of b) for (const z of s) out.push([x, y, z]);
  for (const x of d) for (const z of s) out.push([x, z]);
  return c.length ? c.flatMap((j) => out.map((o) => [j, ...o])) : out; // with jackets, every outfit gets one
}
const key = (o) => o.map((p) => p.id).sort().join('+');
export const outfitKey = key;
// Pick something good for today that hasn't been worn lately. After a skip, it also tries to be different from the last one.
export function pick(pieces, me, wears, day, skip = []) {
  const all = outfits(pieces); if (!all.length) return null;
  const recent = wears.slice(-6).flatMap((w) => w.ids), felt = {}; for (const w of wears) if (w.feel != null) felt[[...w.ids].sort().join('+')] = w.feel;
  const step = Math.max(1, Math.ceil(all.length / 4000)), good = Object.fromEntries(pieces.map((p) => { const c = check(p, me); return [p.id, c.good.length - c.tweak.length]; }));
  let best = null, top = -1e9; const last = skip.at(-1)?.split('+') || [];
  all.forEach((o, i) => {
    if (i % step) return; const k = key(o); if (skip.includes(k)) return;
    const m = mood(o); let v = { calm: 1, good: 2.5, loud: -4, flat: -2 }[m.k] + (m.v || 0) * 0.8 + (FEEL[felt[k]] ?? 0) * 1.5 + (hash(day + k) % 100) / 28 - (Object.keys(USES).some((u) => o.every((p) => usesOf(p).includes(u))) ? 0 : 3);
    for (const p of o) v += (FEEL[p.feel] ?? 0) + good[p.id] * 0.7 - (recent.includes(p.id) ? 1.5 : 0) - (last.includes(p.id) ? 1.5 : 0);
    if (v > top) { top = v; best = o; }
  });
  return best;
}

// Pieces worth looking for. `rule` is the advice each one follows, and `buy` is real pieces at Uniqlo, checked in December 2026.
const I = (id, name, kind, type, rule, why, tip, x) => ({ id, kind, type, name, rule, why, tip, pattern: 'Plain', ...defaults(kind, type), ...x });
export const IDEAS = [
  I('i-vknit', 'V neck knit', 'top', 'Knit', 'vneck', 'A V neck opens up your top half. Look for one that skims your bust, then falls straight.', 'It lies flat across the front, with no pulling.', { neck: 'V', hex: '#26365C', use: ['day', 'work'],
    buy: [{ name: 'Cashmere V Neck Sweater', code: '465736', note: 'In navy, blue, pink, purple, olive, light green and more.', find: 'CASHMERE V NECK SWEATER' }, { name: 'Washable Knit V Neck Sweater', code: '486320', note: 'Costs less to look after. A relaxed fit you can wash at home, in off white, grey, black and brown.', find: 'V NECK SWEATER' }, { name: 'Fluffy Cashmere Relaxed V Neck Sweater', note: 'The warmest and softest one.', page: 'u0000000057006' }] }),
  I('i-widetrs', 'Wide trousers', 'bottom', 'Trousers', 'wideleg', 'Width below evens out your shoulders, and a high waist makes your legs look longer.', 'The hem nearly reaches the floor with your shoes on.', { fit: 'Wide', hex: '#26365C' }),
  I('i-shortjkt', 'Short jacket', 'top', 'Jacket', 'waistjacket', 'It ends at the waist, so it won’t swamp you. Pick soft shoulders with no padding.', 'It closes at the front, or looks good open.', { len: 'Waist', hex: '#4F78B0' }),
  I('i-scoop', 'V neck tee', 'top', 'T-shirt', 'vneck', 'The same job as your crew necks, but it opens up your neckline. It also sits nicely under a jacket.', 'The V stops where you’re comfortable, even when you lean forward.', { neck: 'V', hex: '#1F5A44',
    buy: [{ name: 'Slub Cotton V Neck T-Shirt', code: '485718', note: 'Light cotton that’s slightly see-through, with a deep V. It comes in dark green, navy, light blue, pink, white, black and more.', find: 'V NECK T-SHIRT' }] }),
  I('i-wrap', 'V neck dress', 'dress', 'Dress', 'vneck', 'The V neck and gathered waist do all the work, so it’s an outfit in one piece.', 'The waist sits at your waist, not below it.', { neck: 'V', hex: '#C4152F', use: ['day', 'work'], summer: true,
    buy: [{ name: 'Linen Blend V Neck Dress', code: '483823', note: 'Short sleeves, in red or beige. It’s a warm weather one, so it may not be back until spring.', find: 'V NECK DRESS' }] }),
  I('i-highjean', 'Straight jeans', 'bottom', 'Jeans', 'highwaist', 'A high waist and a straight leg suit almost any top you tuck in.', 'You can sit down without them digging in.', { hex: '#4B73AE' }),
  I('i-skirt', 'Satin skirt', 'bottom', 'Skirt', 'highwaist', 'Wear it at your waist and it moves as you walk. It’s the quickest way to dress up a plain tee.', 'The hem lands at a slim part of your leg.', { fit: 'Wide', len: 'Long', hex: '#26365C', use: ['day', 'work'],
    buy: [{ name: 'Satin Long Skirt', code: '483045', note: 'A stretchy waist and a lining, in navy, dark brown, beige and light purple.', find: 'SATIN SKIRT' }] }),
  I('i-skimtop', 'Silky blouse', 'top', 'Shirt', 'skim', 'Soft fabric that skims looks smart without clinging.', 'It moves with you, and the seams sit on your shoulders.', { use: ['day', 'work'],
    buy: [{ name: 'Rayon Blouse', note: 'A soft shine with hidden buttons. It doesn’t crease easily and you can wash it at home.', page: 'u0000000056201' }] }),
  I('i-widetop', 'Wide neck knit', 'top', 'Knit', 'widetop', 'A wide neck brings the eye up to your shoulders and face.', 'It stays put when you lift your arms.', { neck: 'Scoop' }),
  I('i-fitted', 'Fitted top', 'top', 'Top', 'fitted', 'A close fit shows the shape you already have.', 'It’s smooth all the way round.', { neck: 'Scoop', fit: 'Close' }),
  I('i-cardi', 'Red cardigan', 'top', 'Knit', 'vneck', 'It’s short and has a V neck, so it won’t hide your waist. Button it up as a top, or leave it open over a tee.', 'The buttons don’t pull across the front.', { neck: 'V', len: 'Waist', cardi: true, hex: '#C4152F', use: ['day', 'work'],
    buy: [{ name: 'Smooth Cotton V Neck Cardigan', code: '482973', note: 'A short, relaxed cotton knit in red, green, grey, black and natural.', find: 'V NECK CARDIGAN' }] }),
  I('i-shirt', 'Striped shirt', 'top', 'Shirt', '', 'Thin stripes run up and down, which makes a long line. It’s also a light layer over a white tee.', 'The shoulder seams don’t hang down your arms. Tuck in just the front.', { fit: 'Loose', pattern: 'Stripes', thin: true, hex: '#C9DDF3', hex2: '#3E6FB0', use: ['day', 'work'],
    buy: [{ name: 'Extra Fine Cotton Striped Long Sleeve Shirt', code: '464805', note: 'A relaxed fit in blue or green stripes.', find: 'STRIPED LONG SLEEVE SHIRT' }] }),
  I('i-puff', 'Short padded jacket', 'top', 'Hoodie', 'waistjacket', 'Properly warm, but it stops short, so your legs still look long. It’s made to go with wide pants.', 'You can zip it up over a knit and still move your arms.', { len: 'Waist', fit: 'Loose', quilt: true, hex: '#4E3426',
    buy: [{ name: 'PUFFTECH Short Jacket', code: '479764', note: 'Light padding, a hood you can take off, and it copes with light rain. In dark brown, navy and natural.', find: 'PUFFTECH JACKET' }, { name: 'Windproof Fleece Reversible Full-Zip Hoodie', note: 'A softer one, if you don’t like padding.', page: 'u0000000056630' }] }),
  I('i-flats', 'Black flats', 'shoe', 'Flats', '', 'A neat, dark shoe makes jeans and a tee look dressed up without heels.', 'Your heel stays in when you walk fast.', { hex: '#2B2B2E', use: ['day', 'work'],
    buy: [{ name: 'T Strap Ballet Shoes', code: '479250', note: 'Black, with a buckle strap and a cushioned sole.', find: 'BALLET SHOES' }, { name: 'UNIQLO : C Square Flat Shoes', code: '482815', note: 'Soft and easy to wipe clean, in black, brown and dark brown. They run wide.', find: 'FLAT SHOES' }] }),
  I('a-flare', 'Flare leggings', 'bottom', 'Trousers', 'wideleg', 'Stretchy and close at the top, then wider at the ankle, which evens out your shoulders.', 'They stay up when you squat, and the hem clears your shoes.', { fit: 'Wide', hex: '#2B2B2E', use: ['active'],
    buy: [{ name: 'AIRism Soft Flare Leggings', note: 'The inside leg is about 73 to 76 cm, so check that against a pair you like.', page: 'u0000000053869' }] }),
  I('a-bra', 'V neck bra top', 'top', 'Top', 'vneck', 'The V neck opens up your top half, and the built-in cups mean one less layer.', 'Jump on the spot. If it doesn’t feel held, wear a sports bra under it.', { neck: 'V', sleeve: 'None', fit: 'Close', hex: '#26365C', use: ['active'],
    buy: [{ name: 'AIRism Active Sleeveless Bra Top', code: '464438', note: 'V at the front and scooped at the back, in navy, black, brown, purple and natural.', find: 'AIRISM ACTIVE BRA' }] }),
  I('a-zip', 'Light zip hoodie', 'top', 'Hoodie', '', 'A thin layer for walks. It keeps the sun off your arms, and you can wear it open.', 'It zips up without pulling. It’s a slim cut, so try a size up too.', { fit: 'Close', hex: '#FBFBF9', use: ['active'],
    buy: [{ name: 'Ultra Stretch AIRism UV Protection Full-Zip Hoodie', code: '483281', note: 'In white, black, light grey, dark brown, yellow and light blue.', find: 'AIRISM UV PROTECTION HOODIE' }] }),
  I('a-shorts', 'Active shorts', 'bottom', 'Shorts', '', 'For hot days when long pants are too much. The slits at the sides let you move.', 'They don’t ride up when you walk fast.', { hex: '#4A4D55', use: ['active'], summer: true,
    buy: [{ name: 'Ultra Stretch Active Shorts', code: '483294', note: 'Quick to dry, with two side pockets and a zipped one, in dark grey, black, white and blue.', find: 'ULTRA STRETCH ACTIVE SHORTS' }] }),
];
// The one line shown with each idea. The rest is a tap away.
export const SHORT = {
  'i-vknit': 'Opens up your neckline.', 'i-widetrs': 'Balances your shoulders.', 'i-shortjkt': 'Ends right at your waist.', 'i-scoop': 'Your usual tee, with an open neck.', 'i-wrap': 'A whole outfit in one piece.', 'i-highjean': 'Goes with anything you tuck in.',
  'i-skirt': 'Dresses up a plain tee.', 'i-skimtop': 'Smart without clinging.', 'i-widetop': 'Brings the eye up to your face.', 'i-fitted': 'Neat under any jacket.', 'i-cardi': 'A pop of red for plain outfits.', 'i-shirt': 'Thin stripes make a long line.',
  'i-puff': 'Warm, but still short.', 'i-flats': 'Makes jeans look dressed up.', 'a-flare': 'Stretchy, and wide at the ankle.', 'a-bra': 'One less layer when you work out.', 'a-zip': 'Keeps the sun off on walks.', 'a-shorts': 'For hot days.',
};
// The exact piece on Uniqlo Hong Kong's site, or a search there for ones like it.
export const uniqlo = (b) => b.page ? `https://www.uniqlo.com.hk/en_GB/product-detail.html?productCode=${b.page}` : `https://m.uniqlo.com.hk/en_GB/search?description=${encodeURIComponent(b.find)}`;
// What already does the job of an idea, going by shape and not by name: barrel jeans count as wide trousers.
const legs = (p) => ['Trousers', 'Jeans'].includes(p.type) && p.len === 'Long', under = (p) => p.kind === 'top' && !outer(p), open = (p) => ['V', 'Scoop'].includes(p.neck), moves = (p) => usesOf(p).includes('active');
const DOES = {
  'i-vknit': (p) => under(p) && p.neck === 'V' && p.sleeve === 'Long',
  'i-widetrs': (p) => legs(p) && ['Wide', 'Barrel'].includes(p.fit),
  'i-shortjkt': (p) => outer(p) && p.len === 'Waist',
  'i-scoop': (p) => under(p) && open(p) && p.sleeve !== 'Long',
  'i-wrap': (p) => p.kind === 'dress' && p.neck === 'V',
  'i-highjean': (p) => legs(p) && p.waist === 'High' && p.fit !== 'Slim',
  'i-skirt': (p) => p.type === 'Skirt',
  'i-skimtop': (p) => ['Top', 'Shirt'].includes(p.type) && p.fit === 'Skims',
  'i-widetop': (p) => under(p) && p.neck === 'Scoop' && p.sleeve === 'Long',
  'i-fitted': (p) => under(p) && p.fit === 'Close',
  'i-cardi': (p) => under(p) && p.sleeve === 'Long' && p.neck === 'V' && nearest(p.hex)[0] in HUE,
  'i-shirt': (p) => p.type === 'Shirt' && p.pattern === 'Stripes',
  'i-puff': (p) => p.type === 'Coat' || !!p.quilt,
  'i-flats': (p) => p.kind === 'shoe' && ['Flats', 'Heels', 'Boots'].includes(p.type) && lum(p.hex) < 0.3,
  'a-flare': (p) => legs(p) && moves(p) && ['Wide', 'Slim'].includes(p.fit),
  'a-bra': (p) => under(p) && moves(p) && open(p) && p.sleeve === 'None',
  'a-zip': (p) => outer(p) && moves(p),
  'a-shorts': (p) => p.type === 'Shorts' && moves(p),
};
export function ideas(me, pieces, no, list, mode = '') {
  const yes = lists(me).yes, near = palette(me), mine = pieces.filter((p) => !p.sample || pieces.every((q) => q.sample));
  return IDEAS.filter((i) => (!mode || usesOf(i).includes(mode)) && (!me.shape || !i.rule || yes.includes(i.rule)) && !no.includes(i.id) && !list.includes(i.id) && !mine.some(DOES[i.id]))
    .map((i, n) => ({ ...i, hex: i.hex || (near.length ? near[(n + 0) % Math.min(near.length, 4)][1] : ['#9C2A52', '#17757A', '#2747C7'][n % 3]) }))
    .map((i) => { const r = judge(i, me, mine); return [i, adds(i, mine).length + (r.of ? r.goes / r.of : 0) - (i.summer && [10, 11, 0, 1, 2].includes(new Date().getMonth()) ? 2 : 0)]; }).sort((a, b) => b[1] - a[1]).map((x) => x[0]); // the most useful first, with summer clothes further back in winter
}
// What a new piece would bring that the closet hasn't got.
const and = (a) => a.length < 2 ? a.join('') : a.slice(0, -1).join(', ') + ' and ' + a.at(-1);
const grey = (h) => { const n = [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16)); return Math.max(...n) - Math.min(...n) < 18; };
const shadeName = (p) => grey(p.hex) ? (lum(p.hex) > 0.88 ? 'white' : lum(p.hex) < 0.25 ? 'black' : 'grey') : nearest(p.hex)[0].toLowerCase(), NEUTRAL = (p) => grey(p.hex) || !(nearest(p.hex)[0] in HUE);
export function adds(i, pieces) {
  const active = !usesOf(i).includes('day') && usesOf(i).includes('active'), all = pieces.filter((p) => p.id !== i.id && (!active || moves(p))), tops = all.filter((p) => isTop(p) && !outer(p)), low = all.filter((p) => p.kind === 'bottom'), coats = all.filter(outer), shoes = all.filter((p) => p.kind === 'shoe'), out = [], when = active ? ' for active days' : '';
  if (i.kind === 'dress' && !all.some((p) => p.kind === 'dress')) out.push(`You don’t have a dress${when} yet.`);
  if (isTop(i) && !outer(i) && tops.length > 1) {
    if (!NEUTRAL(i) && tops.every(NEUTRAL)) out.push(`Your tops are ${and([...new Set(tops.map(shadeName))].slice(0, 4))}, so this brings in some colour.`);
    if (i.kind === 'top' && i.sleeve === 'Long' && !tops.some((p) => p.sleeve === 'Long')) out.push('None of your tops have long sleeves.');
    if (open(i) && !tops.some(open)) out.push('None of your tops have an open neck.');
  }
  if (i.pattern && i.pattern !== 'Plain' && all.length > 3 && all.every((p) => !p.pattern || p.pattern === 'Plain')) out.push('Everything you have is plain, so this adds a pattern.');
  if (i.kind === 'bottom' && low.length && !low.some((p) => p.type === i.type)) { if (i.type === 'Skirt') out.push('You don’t have a skirt yet.'); if (i.type === 'Shorts') out.push(`You don’t have any shorts${when}.`); }
  if (outer(i)) { if (!coats.length) out.push(`You don’t have a jacket${when} yet.`); else if (i.type !== 'Denim jacket' && coats.every((p) => p.type === 'Denim jacket')) out.push('Your jackets are all denim.'); }
  if (i.kind === 'shoe' && ['Flats', 'Heels', 'Boots'].includes(i.type) && shoes.length && !shoes.some(DOES['i-flats'])) out.push('You don’t have a smart, dark pair of shoes yet.');
  return out;
}
const S = (id, name, kind, type, hex, x = {}) => ({ id, name, kind, type, hex, pattern: 'Plain', ...defaults(kind, type), sample: true, ...x });
export const SAMPLES = [S('s1', 'Navy jacket', 'top', 'Jacket', '#26365C'), S('s2', 'Olive knit', 'top', 'Knit', '#6B7A3E'), S('s3', 'Stripy tee', 'top', 'T-shirt', '#FBFBF9', { pattern: 'Stripes' }), S('s4', 'Pink knit', 'top', 'Knit', '#EC82AC'), S('s5', 'Cream trousers', 'bottom', 'Trousers', '#EBD9B2'), S('s6', 'Blue jeans', 'bottom', 'Jeans', '#4B73AE'), S('s7', 'Black jeans', 'bottom', 'Jeans', '#2F2F33'), S('s8', 'White trainers', 'shoe', 'Trainers', '#FBFBF9'), S('s9', 'Red trainers', 'shoe', 'Trainers', '#D8432E'), S('s10', 'Black shoes', 'shoe', 'Flats', '#2F2F33')];
// Reads a list of clothes pasted in. Anything it doesn't recognise falls back to a sensible answer.
export function readClothes(text) {
  let v; try { v = JSON.parse(String(text).replace(/^[^[{]*/, '').replace(/[^\]}]*$/, '')); } catch { return []; }
  const list = Array.isArray(v) ? v : Array.isArray(v?.pieces) ? v.pieces : []; const low = (s) => String(s ?? '').trim().toLowerCase();
  return list.flatMap((x) => {
    if (!x || typeof x !== 'object') return [];
    const kind = Object.keys(KINDS).find((k) => k === low(x.kind)) || Object.keys(TYPES).find((k) => TYPES[k].some((t) => low(t) === low(x.type))); if (!kind) return [];
    const type = TYPES[kind].find((t) => low(t) === low(x.type)) || TYPES[kind][0], p = { kind, type, ...defaults(kind, type) };
    p.hex = /^#[0-9a-f]{6}$/i.test(x.hex) ? x.hex : (COLOURS.find((c) => low(c[0]) === low(x.colour)) || COLOURS[5])[1];
    p.pattern = PATTERNS.find((t) => low(t) === low(x.pattern)) || 'Plain'; if (x.thin === true) p.thin = true; if (/^#[0-9a-f]{6}$/i.test(x.collar)) p.collar = x.collar; // thin stripes that run up and down
    for (const [k, , opts] of asks(p)) p[k] = opts.find((o) => low(o) === low(x[k])) || p[k];
    p.name = String(x.name || nearest(p.hex)[0] + ' ' + type).replace(/[<>]/g, '').slice(0, 28);
    if ([0, 1, 2].includes(x.feel)) p.feel = x.feel;
    p.use = usesOf({ use: Object.keys(USES).filter((k) => [].concat(x.for ?? []).some((u) => low(u) === low(USES[k]))) });
    return [p];
  });
}

// ---------- whole outfits
const lightness = (p) => lum(p.hex), named = (p, ...n) => n.includes(nearest(p.hex)[0]), PLAIN = ['calm', 'good'];
const together = (o) => Object.keys(USES).some((u) => o.every((p) => outer(p) || usesOf(p).includes(u)));
const worth = (o, me) => { const m = mood(o); return { calm: 1, good: 2.5, loud: -4, flat: -2 }[m.k] + (m.v || 0) * 0.8 + o.reduce((v, p) => { const c = check(p, me); return v + (FEEL[p.feel] ?? 0) + (c.good.length - c.tweak.length) * 0.7; }, 0); };
// The best few, each trying not to repeat the pieces of the ones before.
function best(all, me, n, seed = '', used = new Map()) {
  const step = Math.ceil(all.length / 1500) || 1, some = all.filter((o, i) => i % step === 0 && together(o) && PLAIN.includes(mood(o).k)).map((o) => [o, worth(o, me) + (seed ? (hash(seed + key(o)) % 100) / 28 : 0)]), out = [];
  while (out.length < n && some.length) {
    let top = -1e9, at = 0; some.forEach(([o, v], i) => { const w = v - o.reduce((t, p) => t + (used.get(p.id) || 0) * 1.6, 0); if (w > top) { top = w; at = i; } });
    const o = some.splice(at, 1)[0][0]; o.forEach((p) => used.set(p.id, (used.get(p.id) || 0) + 1)); out.push(o);
  }
  return out;
}
// Each look is a way to put an outfit together. `is` gets the jacket, the top or dress, the bottoms and the shoes.
const LOOKS = [
  { id: 'jeans', t: 'White tee and jeans', tip: 'Tuck just the front of the tee in, so your waist shows.', is: (j, a, b) => !j && a.type !== 'Shirt' && b?.type === 'Jeans' && (a.pattern || 'Plain') === 'Plain' && lightness(b) < 0.8 && lightness(a) > 0.85 },
  { id: 'shirt', t: 'Crisp shirt and jeans', tip: 'Tuck in just the front and roll the sleeves, so your waist and wrists show.', is: (j, a, b) => !j && a.type === 'Shirt' && b?.type === 'Jeans' },
  { id: 'walk', t: 'Long walk', tip: 'Everything here moves with you. Take a layer for when you stop.', is: (j, a, b, s) => !j && [a, b, s].every((p) => p && usesOf(p).includes('active')) },
  { id: 'jacket', t: 'Jacket weather', tip: 'Leave the jacket open, so the lighter top makes a long line down the middle.', is: (j, a) => j && lightness(a) > lightness(j) + 0.15 },
  { id: 'earth', t: 'Earthy', tip: 'Keep everything else plain and let the colour of the bottoms do the work.', is: (j, a, b) => !j && b && named(b, 'Brown', 'Olive', 'Beige', 'Cream', 'Camel', 'Rust', 'Sage') },
  { id: 'one', t: 'One colour, head to toe', tip: 'Different fabrics stop it looking like a uniform.', is: (j, a, b) => !j && b && dist(a.hex, b.hex) < 45 },
  { id: 'warmcool', t: 'Tan with blue', tip: 'Roll the sleeves once. It shows your wrists and keeps it relaxed.', is: (j, a, b) => b && [j, a].some((p) => p && warmth(p.hex) > 0) && warmth(b.hex) < 0 },
  { id: 'dark', t: 'Dark on top, light below', tip: 'The light half is what people notice, so pick the trousers you love most.', is: (j, a, b) => !j && b && lightness(a) < 0.3 && lightness(b) > 0.65 },
  { id: 'denim', t: 'Double denim', tip: 'It works because one is clearly lighter than the other.', is: (j, a, b) => j && b && isDenim(j) && isDenim(b) },
  { id: 'dinner', t: 'Out for dinner', tip: 'Add silver earrings or a chain and it’s dressed up.', is: (j, a, b, s) => (a.kind === 'dress' || (b && lightness(b) < 0.35)) && ['Flats', 'Heels', 'Boots'].includes(s?.type) && !(j && isDenim(j)) },
  { id: 'dress', t: 'Just a dress', tip: 'The easiest one. Put it on and go.', is: (j, a) => !j && a.kind === 'dress' },
];
const parts = (o) => [o.find(outer), o.find((p) => isTop(p) && !outer(p)), o.find((p) => p.kind === 'bottom'), o.find((p) => p.kind === 'shoe')];
export function looks(me, pieces, seed = '') {
  const bare = pieces.filter((p) => !outer(p)), all = [...outfits(bare), ...(pieces.some(outer) ? outfits(pieces) : [])], used = new Map(), seen = new Set(), out = [];
  const put = (l, list) => { const o = best(list.filter((x) => !seen.has(key(x))), me, 1, seed, used)[0]; if (o) { seen.add(key(o)); out.push({ id: l.id, t: l.t, tip: l.tip, ps: o }); } };
  const order = [...LOOKS].sort((a, b) => hash(seed + a.id) - hash(seed + b.id)); if (!seed) order.splice(0, 99, ...LOOKS);
  for (const l of order) put(l, all.filter((o) => l.is(...parts(o))));
  return out;
}
// Every outfit a piece could be part of.
function withPiece(p, pieces) {
  const slot = (x) => outer(x) ? 'layer' : isTop(x) ? 'top' : x.kind, rest = pieces.filter((q) => q.id !== p.id && slot(q) !== slot(p) && !outer(q)); return outfits([p, ...rest]).filter((o) => o.includes(p));
}

// ---------- in a shop: would this suit me, and what would I wear it with?
export function judge(p, me, pieces) {
  const c = check(p, me), good = [...c.good], tweak = [...c.tweak], mine = pieces.filter((q) => q.id !== p.id && usesOf(q).some((u) => usesOf(p).includes(u)));
  if (isTop(p) && palette(me).length && !suitsMe(p.hex, me) && nearest(p.hex)[0] in HUE) tweak.push('The colour isn’t one of your best ones near your face. Hold it up in daylight and see.');
  const with_ = p.kind === 'dress' ? 'shoe' : p.kind === 'bottom' ? 'top' : 'bottom', others = mine.filter((q) => q.kind === with_ && !outer(q)), goes = others.filter((q) => PLAIN.includes(mood([p, q]).k)).length;
  const roomy = (q) => ['Wide', 'Barrel'].includes(q.fit), like = pieces.filter((q) => q.id !== p.id && q.kind === p.kind && q.type === p.type && dist(q.hex, p.hex) < 60 && (q.pattern || 'Plain') === (p.pattern || 'Plain') && q.neck === p.neck && (q.fit === p.fit || (roomy(q) && roomy(p))));
  let v = (p.kind === 'shoe' ? 1 : 0) + Math.min(good.length, 2) - tweak.length * 1.25; if (others.length) v += goes / others.length >= 0.5 ? 1 : goes ? 0 : -1.5; if (like.length) v -= 1.5;
  return { k: v >= 1.75 ? 'yes' : v >= -0.5 ? 'maybe' : 'no', good, tweak, goes, of: others.length, with: with_, like: like.slice(0, 3), outfits: best(withPiece(p, mine), me, 3, p.id) };
}
