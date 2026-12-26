// node tools/test.mjs. Checks the advice without a browser.
import assert from 'node:assert/strict';
import * as R from '../rules.js';
import { band, column, split, grounds } from '../art.js';
import { BATCHES } from '../clothes.js';
import { readFileSync } from 'node:fs';
const read = (f) => readFileSync(new URL('../' + f, import.meta.url), 'utf8');
assert.equal(read('app.js').match(/const VERSION = (\d+)/)[1], read('sw.js').match(/fit-v(\d+)/)[1], 'the version in app.js and sw.js should match');
const s = Object.fromEntries(R.SAMPLES.map((p) => [p.name, p])), me = { shape: 'inverted', bust: true, petite: true, skin: 1, metal: 1, white: 1, moved: {} };
const m = (...n) => R.mood(n.map((x) => s[x])).k;
assert.equal(m('Navy jacket', 'Cream trousers', 'White trainers'), 'calm');
assert.equal(m('Pink knit', 'Blue jeans', 'White trainers'), 'good');
assert.equal(R.mood([{ hex: '#CC2430', pattern: 'Checks' }, { hex: '#26365C', pattern: 'Spots' }]).k, 'loud');
assert.equal(R.mood([{ hex: '#CC2430' }, { hex: '#0B7A55' }, { hex: '#F2C230' }]).k, 'loud');
for (const k of Object.keys(R.SHAPES)) for (const bust of [false, true]) for (const petite of [false, true]) { const l = R.lists({ shape: k, bust, petite, moved: {} }); assert.ok(l.yes.length && l.no.length); assert.ok(!l.yes.some((x) => l.no.includes(x)), k); }
assert.ok(R.lists({ ...me, moved: { highneck: 'yes' } }).yes.includes('highneck'));
const v = { id: 'v', kind: 'top', type: 'Knit', hex: '#9C2A52', ...R.defaults('top', 'Knit'), neck: 'V' };
assert.equal(R.check(v, me).tweak.length, 0); assert.ok(R.check(v, me).good.length >= 2); assert.ok(R.check({ ...v, neck: 'High' }, me).tweak.length);
assert.equal(R.palette(me).length, 6); assert.equal(R.palette({ skin: -1, metal: 1 }).length, 0);
const plainOnes = R.SAMPLES.filter((p) => !R.outer(p)), o = R.pick(plainOnes, me, [], '2027-01-05'); assert.equal(o.length, 3); assert.notEqual(R.mood(o).k, 'loud');
const no = R.outfitKey(o); assert.notEqual(R.outfitKey(R.pick(plainOnes, me, [], '2027-01-05', [no])), no);
assert.equal(R.pick([], me, [], 'x'), null); assert.equal(R.pick([{ ...v, kind: 'dress', type: 'Dress' }, s['Red trainers']], me, [], 'x').length, 2);
assert.ok(R.ideas(me, R.SAMPLES, [], []).length > 3); assert.ok(!R.ideas(me, [], ['i-vknit'], []).some((i) => i.id === 'i-vknit'));
// An idea goes away once something in the closet does the same job, whatever it is called.
const left = (t) => R.ideas(me, R.readClothes(JSON.stringify(t)), [], []).map((i) => i.id), all = left([]);
assert.ok(R.IDEAS.every((i) => !R.ideas({ ...me, shape: '' }, [{ hex: '#9C2A52', ...i }], [], []).some((x) => x.id === i.id)), 'every idea is covered by itself');
assert.deepEqual(all.filter((i) => !left([{ type: 'Jeans', fit: 'Barrel' }]).includes(i)).sort(), ['i-highjean', 'i-widetrs']); assert.ok(left([{ type: 'Jeans', fit: 'Barrel', for: ['Active'] }]).includes('a-flare'));
assert.deepEqual(all.filter((i) => !left([{ type: 'Denim jacket' }]).includes(i)), ['i-shortjkt']); assert.deepEqual(left([{ type: 'T-shirt' }]).sort(), [...all].sort());
assert.deepEqual(left(BATCHES[0].clothes).sort(), ['i-vknit', 'i-scoop', 'i-wrap', 'i-skirt', 'i-skimtop', 'a-flare', 'a-bra', 'a-zip', 'a-shorts', 'i-cardi', 'i-shirt', 'i-puff', 'i-flats'].sort());
assert.ok(R.IDEAS.every((i) => R.SHORT[i.id]?.length < 40), 'every idea has one short line');
// Ideas follow the group picked on Today, and every link goes to Uniqlo.
const mode = (m) => R.ideas(me, R.readClothes(JSON.stringify(BATCHES[0].clothes)), [], [], m).map((i) => i.id);
assert.deepEqual(mode('active').sort(), ['a-bra', 'a-flare', 'a-shorts', 'a-zip']); assert.ok(!mode('day').some((i) => i.startsWith('a-'))); assert.ok(mode('work').length > 4 && !mode('work').includes('i-scoop'));
for (const b of R.IDEAS.flatMap((i) => i.buy || [])) { assert.ok(b.name && b.note && (b.page || b.find)); assert.match(R.uniqlo(b), /^https:\/\/(www|m)\.uniqlo\.com\.hk\/en_GB\//); }
const got = R.readClothes('Here: [{"type":"Knit","colour":"Olive","neck":"v","name":"<b>Olive</b> knit","feel":2},{"type":"boots","colour":"nope"},{"type":"spaceship"},null]');
assert.equal(got.length, 2); assert.equal(got[0].neck, 'V'); assert.ok(!/[<>]/.test(got[0].name)); assert.equal(got[1].kind, 'shoe'); assert.deepEqual(R.readClothes('hello'), []);
assert.deepEqual(split('Navy jacket'), ['NAVY', 'JACKET']); assert.equal(split('Très joli été')[0], 'TRES'); assert.deepEqual(split('裙子'), ['?']);
for (const kind of Object.keys(R.TYPES)) for (const type of R.TYPES[kind]) for (const pattern of R.PATTERNS) {
  const p = { id: 'a', name: 'My ' + type, kind, type, hex: '#CC2430', pattern, ...R.defaults(kind, type) };
  for (const [k, , all] of R.asks(p)) for (const a of all) for (const h of [90, 250, 560]) assert.ok(!/NaN|undefined/.test(band({ ...p, [k]: a }, h, grounds([p])[0])), type + k + a);
  for (const [w, h] of [[200, 520], [470, 658], [820, 860]]) assert.ok(!/NaN|undefined/.test(column(p, w, h, grounds([p])[0])), type + ' column');
}
// Quiet colours are told apart: light with dark, one colour, warm with blue, and two darks that nearly match.
const T = (hex, x) => ({ kind: 'top', type: 'T-shirt', hex, len: 'Hip', fit: 'Skims', ...x }), B = (hex, x) => ({ kind: 'bottom', type: 'Trousers', hex, fit: 'Straight', ...x }), W = { kind: 'shoe', type: 'Trainers', hex: '#FBFBF9' };
assert.equal(R.mood([T('#FBFBF9'), B('#2B2B2E'), W]).k, 'good'); assert.equal(R.mood([T('#2B2B2E'), B('#26365C'), W]).k, 'flat'); assert.equal(R.mood([T('#8CA9C9', { type: 'Denim jacket' }), B('#9DBBDD', { type: 'Jeans' }), W]).k, 'flat');
assert.ok(R.mood([T('#2B2B2E'), B('#2B2B2E'), W]).v > R.mood([T('#2B2B2E'), B('#4E3426'), W]).v); assert.match(R.mood([T('#B98A4E'), B('#4B73AE'), W]).why, /warm/);
assert.ok(R.mood([T('#FBFBF9', { len: 'Waist', fit: 'Loose' }), B('#2B2B2E', { fit: 'Barrel' }), W]).v > R.mood([T('#FBFBF9', { fit: 'Loose' }), B('#2B2B2E', { fit: 'Barrel' }), W]).v);
// A jacket goes over a top and never replaces one. It counts towards the match.
const wj = R.pick(R.SAMPLES, me, [], '2027-01-05'); assert.equal(wj.length, 4); assert.equal(wj.filter(R.outer).length, 1); assert.equal(R.pick(R.SAMPLES.filter((p) => p.kind !== 'top' || R.outer(p)), me, [], 'x'), null);
const tee = T('#FBFBF9', { len: 'Waist' }), mid = B('#9DBBDD', { type: 'Jeans' }), dj = (hex) => T(hex, { type: 'Denim jacket', len: 'Waist' });
assert.equal(R.mood([dj('#8CA9C9'), tee, mid, W]).k, 'flat'); assert.notEqual(R.mood([dj('#B98A4E'), tee, mid, W]).k, 'flat'); assert.match(R.mood([dj('#B98A4E'), tee, mid, W]).more.join(' '), /warm/);
// Asking again gives something new each time, and never repeats.
const seen = []; for (let i = 0; i < 12; i++) seen.push(R.outfitKey(R.pick(R.SAMPLES, me, [], '2027-01-05', seen))); assert.equal(new Set(seen).size, 12);
// Painted words stay clear of the top and bottom of their band, at every height the app uses.
for (const p of [...R.SAMPLES, ...R.IDEAS.map((x) => ({ hex: '#9C2A52', ...x }))]) for (const h of { top: [130, 190, 304], dress: [250, 304, 420], bottom: [105, 155, 250], shoe: [65, 95, 150] }[p.kind]) {
  const ys = [...band(p, h, grounds([p])[0]).match(/<path d="([^"]*)"/)[1].matchAll(/[ML]-?[\d.]+ (-?[\d.]+)/g)].map((x) => +x[1]); assert.ok(Math.min(...ys) >= 11.9 && Math.max(...ys) <= h - 11.9, `${p.name} at ${h} touches the edge`);
}
// Whole outfits: no repeats, nothing that clashes, and only things that are owned.
const mineAll = R.readClothes(JSON.stringify(BATCHES[0].clothes)).map((p, i) => ({ ...p, id: 'c' + i })), own = new Set(mineAll.map((p) => p.id));
for (const seed of ['', 'a', 'b']) {
  const all = R.looks(me, mineAll, seed); assert.ok(all.length >= 8); assert.equal(new Set(all.map((l) => R.outfitKey(l.ps))).size, all.length);
  for (const l of all) { assert.ok(!['loud', 'flat'].includes(R.mood(l.ps).k), l.t); assert.ok(l.ps.every((p) => own.has(p.id))); }
}
assert.deepEqual(R.looks(me, []), []);
// Every idea says what it adds, and comes with outfits that use it.
for (const i of R.ideas(me, mineAll, [], [])) { const r = R.judge(i, me, mineAll); assert.ok(r.goes > 0 && r.outfits.length > 1 && r.outfits.every((o) => o.includes(i)), i.name); }
const adds = (id) => R.adds(R.IDEAS.find((i) => i.id === id), mineAll).join(' '); assert.match(adds('i-cardi'), /some colour.*long sleeves.*open neck/); assert.match(adds('i-puff'), /all denim/); assert.match(adds('i-shirt'), /pattern/); assert.equal(R.adds(mineAll[0], mineAll).length, 0);
// In a shop.
const J = (type, hex, x = {}) => R.judge({ id: 'new', kind: Object.keys(R.TYPES).find((k) => R.TYPES[k].includes(type)), type, hex, pattern: 'Plain', use: ['day'], ...R.defaults(Object.keys(R.TYPES).find((k) => R.TYPES[k].includes(type)), type), ...x }, me, mineAll);
assert.equal(J('Knit', '#9C2A52', { neck: 'V' }).k, 'yes'); assert.equal(J('T-shirt', '#F2C230', { fit: 'Loose' }).k, 'no'); assert.equal(J('Coat', '#B98A4E').k, 'maybe');
const twin = J('T-shirt', '#FBFBF9', { len: 'Waist', fit: 'Loose' }); assert.equal(twin.like.length, 2); assert.notEqual(twin.k, 'yes'); assert.ok(twin.outfits.length === 3 && twin.outfits.every((o) => o.some((p) => p.id === 'new')));
assert.equal(R.judge({ id: 'n', kind: 'top', type: 'Knit', hex: '#9C2A52', ...R.defaults('top', 'Knit') }, me, []).of, 0);
console.log('advice and drawings: all good');
