// Draws everything: the painted letters, the clothes, and the bands they sit on.
import { LETTERS } from './letters.js';

const r1 = (n) => Math.round(n * 10) / 10;
export const hash = (s) => { let h = 7; for (const c of String(s)) h = (h * 31 + c.charCodeAt(0)) >>> 0; return h; };

// ---------- colour
export const rgb = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16));
export const hex = (c) => '#' + c.map((v) => Math.max(0, Math.min(255, Math.round(v))).toString(16).padStart(2, '0')).join('');
export const mix = (a, b, t) => { const x = rgb(a), y = rgb(b); return hex(x.map((v, i) => v + (y[i] - v) * t)); };
export const dist = (a, b) => { const x = rgb(a), y = rgb(b), m = (x[0] + y[0]) / 2, d = x.map((v, i) => v - y[i]); return Math.sqrt((2 + m / 256) * d[0] ** 2 + 4 * d[1] ** 2 + (2 + (255 - m) / 256) * d[2] ** 2); };
export const lum = (h) => { const [a, b, c] = rgb(h); return (a * 0.3 + b * 0.59 + c * 0.11) / 255; };
const shade = (h) => lum(h) < 0.2 ? mix(h, '#000000', 0.45) : mix(h, '#000000', 0.22);
const light = (h) => mix(h, '#FFFFFF', lum(h) < 0.2 ? 0.14 : 0.2);

// ---------- painted letters
const clean = (s) => String(s).normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[’‘]/g, "'").toUpperCase().replace(/[^A-Z0-9&'+ -]/g, '');
// One painted line that fills the box: every letter gets its own height on a wavy line.
function line(text, x, y, w, h, seed = 0, gap = 4) {
  const cs = [...text], tall = cs.map((c) => c === ' ' ? 30 : (LETTERS[c] || LETTERS['-']).w);
  const k = Math.min((w - gap * (cs.length - 1)) / tall.reduce((a, b) => a + b, 0), h / 100 * 1.75);
  const high = Math.min(h, k * 100 * 3.4), top = y + (h - high) / 2;
  let cx = x; const shapes = [];
  cs.forEach((c, i) => {
    const g = LETTERS[c];
    if (g) {
      const up = high * 0.06 * (1 + Math.sin(i * 1.7 + seed)), low = high * 0.06 * (1 + Math.sin(i * 2.3 + seed * 2 + 1));
      const small = g.h < 80, room = high - up - low, ky = small ? k : room / g.h;
      const oy = small ? top + up + (c === "'" ? 0 : (room - g.h * ky) / 2) : top + up;
      for (const p of g.p) shapes.push(p.map((v, j) => j % 2 ? oy + v * ky : cx + v * k));
    }
    cx += tall[i] * k + gap;
  });
  // Some letters reach past their own height, so squeeze the line back into its box if it sticks out.
  const fit = (axis, from, size) => {
    const all = shapes.flatMap((p) => p.filter((_, j) => j % 2 === axis)), lo = Math.min(...all), hi = Math.max(...all), a = Math.max(lo, from), b = Math.min(hi, from + size);
    if (a === lo && b === hi) return (v) => v; const s = Math.min(1, size / (hi - lo)), start = Math.min(a, from + size - (hi - lo) * s); return (v) => start + (v - lo) * s;
  };
  const fx = fit(0, x, w), fy = fit(1, y, h);
  return shapes.map((p) => p.map((v, j) => j % 2 ? r1(fy(v)) : (j ? 'L' : 'M') + r1(fx(v)) + ' ').join('') + 'Z').join('');
}
const ink = (d, fill, fat = 2.4) => `<path d="${d}" fill="${fill}" fill-rule="evenodd" stroke="${fill}" stroke-width="${fat}" stroke-linejoin="round"/>`;
// Split a name into at most `max` lines of similar length.
export function split(name, max = 2) {
  const w = clean(name).split(/\s+/).filter(Boolean); if (!w.length) return ['?'];
  let best = [w.join(' ')], cost = 1e9;
  const go = (i, rows) => {
    if (i === w.length) { const c = Math.max(...rows.map((r) => r.length)) + (rows.length === 1 && w.length > 1 ? 4 : 0); if (c < cost) { cost = c; best = rows; } return; }
    go(i + 1, [...rows.slice(0, -1), rows.at(-1) + ' ' + w[i]]);
    if (rows.length < max) go(i + 1, [...rows, w[i]]);
  };
  go(1, [w[0]]); return best;
}
export function word(text, w, h, fill, seed = 1, label = text, fat = 1.6) {
  return `<svg class="word" viewBox="0 0 ${w} ${h}" width="${w}" height="${h}" role="img" aria-label="${label}">${ink(line(clean(text), 3, 3, w - 6, h - 6, seed), fill, fat)}</svg>`;
}

// A loop drawn around something with a paint pen. It stretches to fit.
export const ring = (c) => `<svg class="ring" viewBox="0 0 120 60" preserveAspectRatio="none" fill="none" stroke="${c}" stroke-linecap="round" aria-hidden="true"><path stroke-width="4" d="M84 6C52 0 12 8 6 28 2 46 34 56 66 55 98 54 117 42 114 26 111 10 78 3 40 9"/><path stroke-width="2" d="M90 8C60 1 16 8 8 29 5 44 36 53 66 52"/></svg>`;

// A smooth, wobbly blob of paint to sit behind a word. It stretches to fit too.
export const blob = (c) => `<svg class="blob" viewBox="0 0 120 50" preserveAspectRatio="none" aria-hidden="true"><path fill="${c}" d="M16 7C38 1 58 6 80 3 101 1 117 9 117 23 118 39 105 47 84 45 62 43 45 50 24 46 7 43 1 34 3 22 4 13 8 9 16 7Z"/></svg>`;

// The wobbly yellow and orange checks from the app's icon, as a background.
export function checks(cols, rows, size = 26) {
  const at = (x, y) => { const n = hash(`check${x},${y}`); return [r1(x * size + (n % 9) - 4), r1(y * size + ((n >> 4) % 9) - 4)].join(' '); }; let d = '';
  for (let y = 0; y < rows; y++) for (let x = y % 2; x < cols; x += 2) d += `M${at(x, y)}L${at(x + 1, y)} ${at(x + 1, y + 1)} ${at(x, y + 1)}Z`;
  return `<svg class="checks" viewBox="6 6 ${cols * size - 12} ${rows * size - 12}" preserveAspectRatio="xMidYMid slice" aria-hidden="true"><path d="M0 0H999V999H0Z" fill="#FFD25E"/><path d="${d}" fill="#F0693E" stroke="#F0693E" stroke-width="2" stroke-linejoin="round"/></svg>`;
}

// ---------- clothes. Each is drawn in a box 200 wide and 214 tall.
const P = (d, f) => `<path d="${d}" fill="${f}"/>`;
const L = (d, s, w = 2.5) => `<path d="${d}" fill="none" stroke="${s}" stroke-width="${w}"/>`;
let clipId = 0;
function pattern(p, body) {
  if (!p.pattern || p.pattern === 'Plain') return '';
  const c = p.hex2 || (lum(p.hex) > 0.62 ? (p.thin ? '#3E6FB0' : '#26365C') : '#FBFBF9'), id = 'c' + (++clipId); let s = '';
  if (p.pattern === 'Stripes' && p.thin) for (let x = 10; x < 200; x += 9) s += `<path d="M${x} 0V240" stroke="${c}" stroke-width="2.2"/>`;
  else if (p.pattern === 'Stripes') for (let y = 24; y < 240; y += 21) s += `<path d="M0 ${y}H200" stroke="${c}" stroke-width="8"/>`;
  if (p.pattern === 'Checks') { for (let y = 10; y < 240; y += 26) s += `<path d="M0 ${y}H200" stroke="${c}" stroke-width="10" opacity=".55"/>`; for (let x = 6; x < 200; x += 26) s += `<path d="M${x} 0V240" stroke="${c}" stroke-width="10" opacity=".55"/>`; }
  if (p.pattern === 'Spots') for (let y = 12, i = 0; y < 240; y += 17, i++) for (let x = i % 2 ? 4 : 14; x < 200; x += 20) s += `<circle cx="${x}" cy="${y}" r="4.2" fill="${c}"/>`;
  if (p.pattern === 'Floral') for (let y = 16, i = 0; y < 240; y += 26, i++) for (let x = i % 2 ? 6 : 21; x < 200; x += 30) s += [0, 1, 2, 3, 4].map((a) => `<circle cx="${r1(x + 5 * Math.cos(a * 1.257))}" cy="${r1(y + 5 * Math.sin(a * 1.257))}" r="3.6" fill="${c}"/>`).join('') + `<circle cx="${x}" cy="${y}" r="2.6" fill="#FFC83D"/>`;
  return `<clipPath id="${id}"><path d="${body}"/></clipPath><g clip-path="url(#${id})">${s}</g>`;
}
const NECK = { V: 'L100 70 126 22', Scoop: 'C78 66 122 66 126 22', Crew: 'C86 38 114 38 126 22', High: 'C86 30 114 30 126 22', Collar: 'L100 56 126 22' };
const SLEEVE = {
  Long: 'M150 30C158 34 162 38 164 42 176 56 182 104 188 150 188 156 186 160 181 161L163 165C159 165 157 163 156 159L136 80ZM50 30C42 34 38 38 36 42 24 56 18 104 12 150 12 156 14 160 19 161L37 165C41 165 43 163 44 159L64 80Z',
  Short: 'M148 28C158 33 164 38 168 44L183 84 156 97 138 66ZM52 28C42 33 36 38 32 44L17 84 44 97 62 66Z', None: '',
};
function top(p) {
  const s = shade(p.hex), f = { Close: -5, Skims: 0, Loose: 9 }[p.fit] ?? 0, b = { Waist: 156, Hip: 196, Long: 222 }[p.len] ?? 196, l = 54 - f, r = 146 + f;
  const shirt = p.type === 'Shirt', n = NECK[shirt ? 'Collar' : p.neck] || NECK.Crew, bare = p.sleeve === 'None';
  const arms = bare ? `C132 24 136 26 139 32 140 56 143 74 ${r} 90L${r + 2} ${b}` : `C142 26 150 29 156 34L${r} 104 ${r + 2} ${b}`, arms2 = bare ? `${l} 90C57 74 60 56 61 32 64 26 68 24 74 22Z` : `${l} 104 44 34C50 29 58 26 74 22Z`;
  const body = `M74 22${n}${arms}C${r + 2} ${b + 5} ${r} ${b + 8} ${r - 4} ${b + 8}H${l + 4}C${l} ${b + 8} ${l - 2} ${b + 5} ${l - 2} ${b}L${arms2}`, sl = SLEEVE[p.sleeve] ?? SLEEVE.Long;
  let o = (sl ? P(sl, p.hex) : '') + P(body, p.hex) + pattern(p, sl + body);
  if (!bare) o += L(`M${l + 1} 86L${l} 142M${r - 1} 86L${r} 142`, s, 3);
  if (p.type === 'Knit') o += P(`M${l - 2} ${b - 8}H${r + 2}V${b}C${r + 2} ${b + 5} ${r} ${b + 8} ${r - 4} ${b + 8}H${l + 4}C${l} ${b + 8} ${l - 2} ${b + 5} ${l - 2} ${b}Z`, s) + (p.sleeve === 'Long' ? P('M14 142L46 149 44 159C43 163 41 165 37 165L19 161C14 160 12 156 12 150ZM186 142L154 149 156 159C157 163 159 165 163 165L181 161C186 160 188 156 188 150Z', s) : '');
  o += shirt ? L(`M100 56V${b + 8}`, s, 3) + P('M74 22L100 56 82 74 64 36ZM126 22L100 56 118 74 136 36Z', light(p.hex)) + [84, 112, 140, 168, 196].filter((y) => y < b).map((y) => `<circle cx="105" cy="${y}" r="2.6" fill="${s}"/>`).join('') : L(`M74 22${n}`, s, p.type === 'Knit' ? 8 : 6);
  if (p.cardi) o += L(`M100 68V${b + 8}`, s, 4) + [84, 108, 132, 156, 180].filter((y) => y < b).map((y) => `<circle cx="106" cy="${y}" r="3" fill="${light(p.hex)}"/>`).join('');
  if (p.neck === 'High' && !shirt) o += P('M76 4H124L128 28C114 38 86 38 72 28Z', s);
  return o;
}
function jacket(p) {
  const h = p.hex, s = shade(h), li = light(h), b = { Waist: 146, Hip: 199, Long: 226 }[p.len] ?? 199, f = p.fit === 'Loose' ? 6 : 0, tee = dist(h, '#FBFBF9') < 90 ? '#26365C' : '#FBFBF9';
  const A = `M78 18C64 24 48 30 38 38 28 48 22 92 14 150 13 156 15 160 20 161L38 164C42 164 44 162 45 158L58 98C58 120 ${57 - f} ${b - 20} ${55 - f} ${b} ${55 - f} ${b + 3} 57 ${b + 5} 60 ${b + 5}H88C91 ${b + 5} 92 ${b + 3} 92 ${b}L90 60Z`;
  const B = `M122 18C136 24 152 30 162 38 172 48 178 92 186 150 187 156 185 160 180 161L162 164C158 164 156 162 155 158L142 98C142 120 ${143 + f} ${b - 20} ${145 + f} ${b} ${145 + f} ${b + 3} 143 ${b + 5} 140 ${b + 5}H112C109 ${b + 5} 108 ${b + 3} 108 ${b}L110 60Z`;
  const y = Math.min(b - 34, 150);
  return P(`M80 22C88 34 112 34 120 22L126 60 122 ${b - 3}H78L74 60Z`, tee) + L('M82 26C90 40 110 40 118 26', shade(tee), 3) + P(A, h) + P(B, h) + pattern(p, A + B) + P('M78 18L70 40 84 50 80 62 91 84 90 56ZM122 18L130 40 116 50 120 62 109 84 110 56Z', p.collar || li)
    + P('M58 98L62 76 61 130ZM142 98L138 76 139 130Z', s) + P(`M62 ${y}H84V${y + 24}H62ZM116 ${y}H138V${y + 24}H116Z`, s) + L('M16 146L44 152M184 146L156 152', s, 3);
}
// A jean jacket: buttoned up, with a collar (`collar` is its colour, if it's a different one), chest pockets and a band at the bottom.
function trucker(p) {
  const h = p.hex, s = shade(h), li = light(h), b = { Waist: 146, Hip: 190, Long: 218 }[p.len] ?? 146, f = p.fit === 'Loose' ? 9 : p.fit === 'Close' ? 0 : 4, l = 54 - f, r = 146 + f;
  const body = `M76 20L100 34 124 20C142 25 150 29 156 34L${r} 104 ${r - 3} ${b - 10}V${b + 5}H${l + 3}V${b - 10}L${l} 104 44 34C50 29 58 25 76 20Z`, pocket = (x) => P(`M${x} 66H${x + 26}V77L${x + 13} 84 ${x} 77Z`, s) + `<circle cx="${x + 13}" cy="77" r="2.2" fill="${li}"/>`;
  return P(SLEEVE.Long, h) + P(body, h) + pattern(p, SLEEVE.Long + body) + P(`M${l + 3} ${b - 10}H${r - 3}V${b + 5}H${l + 3}Z`, s) + L(`M${l + 1} 90V${b - 12}M${r - 1} 90V${b - 12}`, s, 3) + L(`M50 64H150M72 86L80 ${b - 12}M128 86L120 ${b - 12}`, s, 2) + L(`M100 40V${b + 5}`, s, 3) + pocket(64) + pocket(110)
    + Array.from({ length: Math.floor((b - 46) / 22) }, (_, i) => `<circle cx="105" cy="${54 + i * 22}" r="2.8" fill="${li}"/>`).join('') + P('M76 20L100 40 82 56 62 30ZM124 20L100 40 118 56 138 30Z', p.collar || li) + L('M14 144L44 151M186 144L156 151', s, 4);
}
// A zipped hoodie, with the hood lying behind the neck.
function hoodie(p) {
  const h = p.hex, s = shade(h), b = { Waist: 150, Hip: 190, Long: 218 }[p.len] ?? 190, f = p.fit === 'Loose' ? 9 : p.fit === 'Close' ? -3 : 3, l = 54 - f, r = 146 + f;
  const body = `M74 24L100 52 126 24C142 26 150 29 156 34L${r} 104 ${r} ${b + 5}H${l}V104L44 34C50 29 58 26 74 24Z`;
  return P('M62 32C62 4 82 0 100 0 118 0 138 4 138 32L100 62Z', s) + P('M76 26C78 14 88 11 100 11 112 11 122 14 124 26L100 50Z', shade(s)) + P(SLEEVE.Long, h) + P(body, h) + pattern(p, SLEEVE.Long + body) + P(`M${l} ${b - 7}H${r}V${b + 5}H${l}Z`, s) + P('M74 22L100 52 90 62 62 34ZM126 22L100 52 110 62 138 34Z', light(h))
    + L(`M${l + 1} 90V${b - 8}M${r - 1} 90V${b - 8}M72 ${b - 14}L80 ${b - 52}M128 ${b - 14}L120 ${b - 52}`, s, 3) + (p.quilt ? L([84, 108, 132, 156].filter((y) => y < b - 12).map((y) => `M${l + 2} ${y}H${r - 2}M${20 + (150 - y) * 0.14} ${y + 6}L${52 - (150 - y) * 0.02} ${y + 12}M${180 - (150 - y) * 0.14} ${y + 6}L${148 + (150 - y) * 0.02} ${y + 12}`).join(''), s, 3) : '') + L(`M100 52V${b + 5}`, s, 4) + L('M14 146L44 153M186 146L156 153', s, 4);
}
const LEG = { Slim: [146, 107], Straight: [154, 108], Wide: [170, 107] };
function bottom(p) {
  const h = p.hex, s = shade(h), li = light(h), y0 = { High: 6, Mid: 14, Low: 24 }[p.waist] ?? 10, len = { Long: 211, Midi: 168, Short: 98 }[p.len] ?? 211, wide = LEG[p.fit]?.[0] ?? 154, t = (len - 10) / 201, hem = 136 + (wide - 136) * (p.type === 'Skirt' ? Math.max(t, 0.75) * 1.25 : p.len === 'Short' ? Math.max(t, 0.7) : t);
  if (p.type === 'Skirt') {
    const d = `M66 ${y0}H134C140 ${y0 + 40} ${hem} ${len - 40} ${hem + 2} ${len}Q100 ${len + 7} ${198 - hem} ${len}C${200 - hem} ${len - 40} 60 ${y0 + 40} 66 ${y0}Z`;
    return P(d, h) + pattern(p, d) + P(`M66 ${y0}H134L135 ${y0 + 13}H65Z`, li) + (p.fit === 'Slim' ? '' : L(`M84 ${y0 + 18}L${r1(200 - hem + (hem - 100) * 0.6)} ${len - 4}M116 ${y0 + 18}L${r1(hem - (hem - 100) * 0.6)} ${len - 4}`, s));
  }
  const crotch = Math.min(80, len - 16), d = `M66 ${y0}H134C137 ${y0 + 30} ${r1(hem - 5)} ${len - 60 > y0 + 32 ? len - 60 : y0 + 32} ${r1(hem)} ${len - 5}C${r1(hem)} ${len - 2} ${r1(hem - 2)} ${len} ${r1(hem - 5)} ${len}H112C109 ${len} 108 ${len - 2} 108 ${len - 5}L101 ${crotch}H99L92 ${len - 5}C92 ${len - 2} 91 ${len} 88 ${len}H${r1(205 - hem)}C${r1(202 - hem)} ${len} ${r1(200 - hem)} ${len - 2} ${r1(200 - hem)} ${len - 5}C${r1(205 - hem)} ${len - 60 > y0 + 32 ? len - 60 : y0 + 32} 63 ${y0 + 30} 66 ${y0}Z`;
  if (p.fit === 'Barrel' && p.len !== 'Short') { // curves out at the knee and back in at the ankle
    const k = y0 + (len - y0) * 0.58, e = `M66 ${y0}H134C142 ${y0 + 34} 172 ${r1(k - 34)} 170 ${r1(k + 6)} 168 ${r1(k + 36)} 156 ${len - 24} 152 ${len - 3}Q151 ${len} 148 ${len}H121C118 ${len} 117 ${len - 2} 117 ${len - 5}C118 ${r1(k + 20)} 112 ${r1(k - 10)} 101 ${crotch}H99C88 ${r1(k - 10)} 82 ${r1(k + 20)} 83 ${len - 5}C83 ${len - 2} 82 ${len} 79 ${len}H52Q49 ${len} 48 ${len - 3}C44 ${len - 24} 32 ${r1(k + 36)} 30 ${r1(k + 6)} 28 ${r1(k - 34)} 58 ${y0 + 34} 66 ${y0}Z`;
    return P(e, h) + pattern(p, e) + P(`M66 ${y0}H134L135 ${y0 + 14}H65Z`, li) + L(`M100 ${y0 + 14}V${crotch - 6}M76 ${y0 + 16}L68 ${y0 + 40}M124 ${y0 + 16}L132 ${y0 + 40}M80 66C56 ${r1(k - 16)} 52 ${r1(k + 26)} 65 ${len - 6}M120 66C144 ${r1(k - 16)} 148 ${r1(k + 26)} 135 ${len - 6}`, s);
  }
  const fold = p.len === 'Short' ? '' : `M80 62L${r1(200 - hem + (92 - 200 + hem) * 0.45)} ${len - 6}M120 62L${r1(hem - (hem - 108) * 0.45)} ${len - 6}`;
  return P(d, h) + pattern(p, d) + P(`M66 ${y0}H134L135 ${y0 + 14}H65Z`, li) + L(`M100 ${y0 + 14}V${crotch - 6}M76 ${y0 + 16}L68 ${y0 + 46}M124 ${y0 + 16}L132 ${y0 + 46}` + fold, s);
}
function dress(p) {
  const s = shade(p.hex), n = NECK[p.neck] || NECK.Crew, len = { Short: 138, Midi: 176, Long: 211 }[p.len] ?? 176, w = { Close: 6, Skims: 22, Loose: 36 }[p.fit] ?? 22, bare = p.sleeve === 'None';
  const body = `M74 22${n}${bare ? 'C132 24 136 26 138 32 138 50 140 62 142 72' : 'C142 26 150 29 154 34L142 72'}L134 100 ${138 + w} ${len}Q100 ${len + 8} ${62 - w} ${len}L66 100 58 72${bare ? 'C60 62 62 50 62 32 64 26 68 24 74 22Z' : 'L46 34C50 29 58 26 74 22Z'}`, sl = SLEEVE[p.sleeve] ?? '';
  return (sl ? P(sl, p.hex) : '') + P(body, p.hex) + pattern(p, sl + body) + P('M66 96H134L135 104H65Z', s) + L(`M84 108L${80 - w * 0.4} ${len - 4}M116 108L${120 + w * 0.4} ${len - 4}`, s) + L(`M74 22${n}`, s, 5) + (p.neck === 'High' ? P('M76 6H124L128 28C114 38 86 38 72 28Z', s) : '');
}
function shoe(p) {
  const h = p.hex, s = shade(h), li = light(h), sole = dist(h, '#FBFBF9') < 90 ? '#C3C9CF' : p.type === 'Trainers' ? '#F1ECE4' : mix(shade(h), '#000000', 0.35), up = 'M20 124C18 108 20 92 25 80 38 90 54 88 68 72L78 70C92 84 106 98 124 104 146 110 168 112 178 124 184 132 183 142 180 146H20Z';
  if (p.type === 'Boots') return P('M26 20H84C82 52 82 78 90 92 112 104 150 104 172 118 184 126 184 140 180 146H20C16 104 28 62 26 20Z', h) + P('M26 20H84L83 34H26Z', li) + P('M52 34H66L64 84H50Z', s) + P('M18 142H183C184 150 180 157 172 157H96L92 151H60V157H26C18 157 16 150 18 142Z', sole);
  if (p.type === 'Heels') return P('M24 60C38 78 62 92 92 112 124 124 160 124 180 138 184 144 182 150 176 151H132C104 146 78 122 52 106 42 100 36 108 38 124L33 156H24C22 124 14 92 24 60Z', h) + P('M24 60C38 78 62 92 92 112 80 116 60 106 46 94 34 84 26 72 24 60Z', s);
  if (p.type === 'Sandals') return P('M16 136C60 128 130 130 184 138 188 146 184 156 176 156H26C16 156 12 146 16 136Z', sole) + P('M22 136C24 112 30 98 40 84L54 90C46 104 44 120 46 134ZM112 132C116 112 130 104 144 104 158 106 168 118 172 136Z', h) + P('M34 98C54 92 74 94 92 104L88 114C70 104 52 104 32 110Z', li);
  if (p.type === 'Flats') return P('M20 122C20 108 22 98 28 92 44 104 70 116 104 114 122 104 142 108 164 118 180 126 184 138 180 146H20Z', h) + P('M28 92C44 104 70 116 104 114 88 126 54 124 24 108Z', s) + P('M18 142H183C184 150 180 154 172 154H26C19 154 16 150 18 142Z', sole);
  return P(up, h) + P('M20 124C18 108 20 92 25 80 32 86 40 87 46 86L50 146H20Z', s) + P('M17 140H183C184 150 180 156 172 156H26C19 156 16 150 17 140Z', sole) + L('M76 92L90 80M88 102L102 90M100 110L113 99', dist(h, '#FBFBF9') < 90 ? '#C3C9CF' : '#FBFBF9', 5);
}
export const garment = (p) => p.kind === 'shoe' ? shoe(p) : p.kind === 'bottom' ? bottom(p) : p.kind === 'dress' ? dress(p) : p.type === 'Denim jacket' ? trucker(p) : p.type === 'Hoodie' ? hoodie(p) : p.type === 'Jacket' || p.type === 'Coat' ? jacket(p) : top(p);
export const icon = (p, w = 88, h = 90) => `<svg viewBox="${p.kind === 'shoe' ? '0 10 200 160' : '0 0 200 230'}" width="${w}" height="${h}" aria-hidden="true">${garment(p)}</svg>`;

// ---------- bands: [background, letters, colour family]
export const GROUND = [['#A9C3F5', '#132C91', 'blue'], ['#FFD25E', '#132C91', 'yellow'], ['#FFB7CE', '#7D0B34', 'pink'], ['#F0693E', '#430813', 'orange'], ['#7FD1C0', '#0A3A35', 'teal'], ['#C9EE7A', '#1D4628', 'lime'], ['#1F6B4C', '#D6F78F', 'green'], ['#C3B0F7', '#2E1270', 'purple'], ['#3B47C9', '#FFE08A', 'indigo']];
// Give each piece a background it stands out on, and not the same family twice if that can be helped. `taken` has the
// families to stay away from. `touch(i)` gives the ones that piece i's box touches, which it never gets.
export function grounds(pieces, taken = [], touch = () => []) {
  const used = [...taken];
  return pieces.map((p, i) => {
    const no = [...touch(i), i && used.at(-1)], best = GROUND.map((g) => ({ g, v: Math.min(dist(g[0], p.hex), 260) + (hash(p.id + g[2]) % 90) - (used.includes(g[2]) ? 400 : 0) - (no.includes(g[2]) ? 1e4 : 0) })).sort((a, b) => b.v - a.v)[0].g;
    used.push(best[2]); return best;
  });
}
// Splits a name into as many rows as make the biggest letters. `high(n)` is how tall each of n rows would be.
const roomy = (t, w, h) => Math.min(w, h * 0.95 * Math.max(t.length, 3));
const fitRows = (name, w, high) => [1, 2, 3].map((n) => split(name, n)).map((r) => { const h = high(r.length); return { r, v: r.reduce((a, t) => { const x = roomy(t, w, h); return a + x * Math.min(h, x / t.length / 0.5); }, 0) }; }).reduce((a, b) => b.v > a.v ? b : a).r;
// A full band: painted name on one side, the piece on the other. `h` is its height when it is `w` wide. A short, wide band has a bigger `w`.
export function band(p, h, ground, cls = '', w = 390) {
  const [bg, fg] = ground, seed = hash(p.name) % 9, edge = h < 130 ? 12 : 15; let art, box = [];
  const high = (n) => (h - 2 * edge - (n - 1) * 9) / n, down = (n, i) => edge + i * (high(n) + 9);
  if (p.kind === 'shoe') { const s = 1.02 * Math.min(h / 150, 1.35), x = w - 184 * s - 1, y = h - 158 * s - 2; art = `translate(${r1(x)} ${r1(y)}) scale(${r1(s * 100) / 100})`; const tall = p.type === 'Boots'; box = [[14, down(2, 0), x + (tall ? 8 : 26) * s - 18, high(2)], [14, down(2, 1), x + 14 * s - 18, high(2)]]; }
  else if (p.kind === 'bottom') { const s = 1.36 * h / 250, x = -62 * s / 1.36 - (p.fit === 'Wide' || p.fit === 'Barrel' ? -14 : 0), e = { Slim: 146, Straight: 154, Wide: 172, Barrel: 168 }[p.fit] ?? 154, long = p.len === 'Long' ? 1 : 0.8, a = x + (p.fit === 'Barrel' ? 164 : p.fit === 'Wide' ? 154 : 138) * s + 10, b = x + (134 + (e - 134) * long) * s + 6 + (p.type === 'Skirt' ? 8 : 0); art = `translate(${r1(x)} ${r1(-4 * s / 1.36)}) scale(${r1(s * 100) / 100})`; box = [[a, down(2, 0), w - 14 - a, high(2)], [b, down(2, 1), w - 14 - b, high(2)]]; }
  else if (p.kind === 'dress' && h > 380) { const rows = split(p.name, 2), hh = Math.min(h * 0.15, 84), y = 14 + rows.length * hh, s = Math.min((h - y - 6) / 214, 2); art = `translate(${r1(w / 2 - 100 * s)} ${r1(y - 14 * s + 8)}) scale(${r1(s * 100) / 100})`; box = rows.map((_, i) => [14, 12 + i * hh, w - 28, hh - 8]); }
  else { const s = Math.min(1.42 * h / 304, 1.6), x = w - 151 * s, slv = p.sleeve === 'None' ? 40 : p.sleeve === 'Short' ? 14 : 10; art = `translate(${r1(x)} ${r1(14 * s / 1.42)}) scale(${r1(s * 100) / 100})`; const n = split(p.name).some((t) => t.length > 9) && split(p.name, 3).length > 2 ? 3 : 2, a = x + (p.sleeve === 'None' ? 52 : p.sleeve === 'Short' ? 18 : 23) * s - 14, b = x + slv * s - 16;
    box = n === 3 ? [0, 1, 2].map((i) => [14, down(3, i), (i ? b : a) - 2, high(3)]) : [[14, down(2, 0), a - 2, high(2)], [14, down(2, 1), b - 2, high(2)]]; }
  let rows = split(p.name, box.length);
  if (rows.length === 1 && box.length > 1) box = [[Math.max(box[0][0], box[1][0]), h * 0.16, Math.min(box[0][0] + box[0][2], box[1][0] + box[1][2]) - Math.max(box[0][0], box[1][0]), h * 0.68]];
  if (w > 390) { // a short, wide band: as many rows as make the biggest letters, without stretching them
    const x = Math.max(...box.map((b) => b[0])), room = Math.min(...box.map((b) => b[0] + b[2])) - x;
    rows = fitRows(p.name, room, high); box = rows.map((t, i) => [x, down(rows.length, i), roomy(t, room, high(rows.length)), high(rows.length)]);
  }
  const text = rows.map((t, i) => line(t, ...box[i], seed + i * 2)).join('');
  return `<svg class="band ${cls}" viewBox="0 0 ${r1(w)} ${r1(h)}" preserveAspectRatio="xMidYMid slice" aria-hidden="true" style="background:${bg}">${ink(text, fg)}<g transform="${art}">${garment(p)}</g></svg>`;
}
// A tall column, for a wide screen. The clothes are so big that they run off the edges, and the painted name fills the room
// they leave: at the bottom under trousers, and at the top over everything else. `name` and `cloth` can move on their own.
// It's drawn whole in whatever space it gets, so a height that's a little out never cuts the name.
export function column(p, w, h, ground, cls = '') {
  const [bg, fg] = ground, seed = hash(p.name) % 9, open = `preserveAspectRatio="xMidYMid meet" aria-hidden="true" style="background:${bg}"`;
  if (w > h * 0.95 && p.kind !== 'shoe') return band(p, 390 * h / w, ground, cls).replace('xMidYMid slice', 'xMidYMid meet');
  const name = (y, high) => { const rows = fitRows(p.name, w - 28, (n) => high / n - 9), rh = high / rows.length; return `<g class="name">${ink(rows.map((t, i) => line(t, 14, y + i * rh, w - 28, rh - 9, seed + i * 2)).join(''), fg, 2.6)}</g>`; };
  const wear = (x, y, s, turn = 0) => `<g transform="translate(${r1(x)} ${r1(y)}) rotate(${turn}) scale(${r1(s * 100) / 100}) translate(-100 0)"><g class="cloth">${garment(p)}</g></g>`;
  let art;
  if (p.kind === 'shoe') { const tall = p.type === 'Boots' ? 140 : 92, s = Math.min(w * 1.08 / 172, h * 0.42 / tall, 3), y = h - 154 * s; art = name(14, h - (tall + 24) * s - 8) + wear(w * 0.53, y, s, -7); }
  else if (p.kind === 'bottom') {
    const long = { Short: 98, Midi: 168 }[p.len] ?? 211, s = Math.min(w * 1.03 / (p.type === 'Skirt' ? 158 : { Slim: 104, Straight: 118 }[p.fit] ?? 146), h * 0.76 / 211 * (long < 110 ? 1.35 : 1), 3), low = Math.min(long * s - 8, h * 0.72);
    art = wear(w / 2, -14, s) + `<path d="M-300 ${r1(low)}H${r1(w + 300)}V${r1(h + 300)}H-300Z" fill="${bg}"/>` + name(low + 9, h - low - 16);
  } else {
    const long = p.kind === 'dress' ? { Short: 138, Midi: 176 }[p.len] ?? 211 : { Waist: 165, Hip: 200 }[p.len] ?? 228, s = Math.min(w * 1.12 / (p.sleeve === 'None' ? 130 : 190), h * (p.sleeve === 'None' ? 0.62 : 0.75) / 165, 2.8), y = Math.max(h * 0.35, h - long * s + 24);
    art = name(14, y - 14) + wear(w / 2, y, s, -3);
  }
  return `<svg class="band ${cls}" viewBox="0 0 ${r1(w)} ${r1(h)}" ${open}>${art}</svg>`;
}
// A band with only painted words in it, such as ADD SHOES.
export function plain(rows, h, bg, fg, w = 390, fit = 'slice', most = 1e4) { // `most` stops the words stretching on a wide screen
  const pad = w > 200 ? 16 : 9, room = Math.min(w - pad * 2, most), hh = (h - pad * 1.4) / rows.length;
  return `<svg class="band" viewBox="0 0 ${w} ${r1(h)}" preserveAspectRatio="xMidYMid ${fit}" aria-hidden="true" style="background:${bg}">${ink(rows.map((t, i) => line(clean(t), (w - room) / 2, pad * 0.7 + i * hh + 2, room, hh - 5, i + 1)).join(''), fg, w > 200 ? 2.4 : 1.6)}</svg>`;
}
