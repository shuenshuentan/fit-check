// When Fit Check is opened as a page on claude.ai, clothes are saved to the person's own private storage there,
// so every device shows the same closet. Anywhere else this file does nothing and the phone's own storage is used.
const flat = (x) => Array.isArray(x) ? x.map(flat) : x && typeof x === 'object' ? Object.fromEntries(Object.keys(x).filter((k) => x[k] !== undefined).sort().map((k) => [k, flat(x[k])])) : x;
const text = (x) => JSON.stringify(flat(x));

// One document per piece, one per month of outfits worn, and one for everything else.
export function split(st) {
  const { pieces, wears, ...rest } = st, docs = new Map([['main', text(rest)]]), months = {};
  pieces.forEach((p) => docs.set(`p-${p.id}`, text(p)));
  wears.forEach((w) => (months[w.day.slice(0, 7)] ||= []).push(w));
  Object.entries(months).forEach(([m, w]) => docs.set(`w-${m}`, text({ wears: w })));
  return docs;
}
export function join(docs) {
  const get = (k) => [...docs].filter(([id]) => id.startsWith(k)).sort(([a], [b]) => (a < b ? -1 : 1)).map(([, t]) => JSON.parse(t));
  return { ...JSON.parse(docs.get('main') || '{}'), pieces: get('p-').sort((a, b) => ((a.at || '') < (b.at || '') ? -1 : (a.at || '') > (b.at || '') ? 1 : 0)), wears: get('w-').flatMap((d) => Array.isArray(d.wears) ? d.wears : []) };
}

// use(state) is called with what is stored, first and whenever another device or Claude changes it. Resolves null if there is no storage here.
export async function connect({ use, trouble }) {
  const [db, user] = await Promise.all([window.claude.use('db'), window.claude.use('user')]), id = await user?.id(); if (!db || !id) return null;
  const col = db.collection(`data/users/${id}`);
  let known = new Map(), want = null, dead = false, busy = false, timer = 0, wait = 0, first;
  const loaded = new Promise((ok) => { first = ok; });
  const todo = () => want ? [...new Set([...want.keys(), ...known.keys()])].filter((k) => want.get(k) !== known.get(k)) : [];
  async function send() {
    clearTimeout(timer); if (busy || dead) return; busy = true; let failed = null;
    for (let ids; !failed && (ids = todo().slice(0, 6)).length;) {
      await Promise.all(ids.map(async (k) => { const t = want.get(k); try { await (t === undefined ? col.doc(k).delete() : col.doc(k).set(JSON.parse(t))); if (t === undefined) known.delete(k); else known.set(k, t); } catch (e) { failed = e; } }));
    }
    busy = false; if (!failed) { wait = 0; return; }
    const full = failed.code === 'quota_exceeded', stop = full || ['invalid_argument', 'revoked', 'not_granted'].includes(failed.code);
    if (!wait || stop) trouble(full ? 'full' : stop ? 'stopped' : 'waiting');
    if (!stop) { wait = Math.min(60000, (wait || 1500) * 2); timer = setTimeout(send, wait); }
  }
  col.onSnapshot((snap) => {
    if (snap.metadata.fromCache) return; // may be old, or empty when the closet isn't
    const mine = new Set(todo()), next = new Map(snap.docs.map((d) => [d.id, text(d.data())])), before = known;
    mine.forEach((k) => { if (want.has(k)) next.set(k, want.get(k)); else next.delete(k); });
    const same = want && next.size === want.size && [...next].every(([k, t]) => want.get(k) === t);
    known = new Map([...next].filter(([k]) => !mine.has(k))); mine.forEach((k) => { if (before.has(k)) known.set(k, before.get(k)); });
    if (!same) { want = next; const kept = split(use(join(next), !next.has('main'))); known.forEach((t, k) => { if (!kept.has(k)) known.delete(k); }); want = new Map([...next].filter(([k]) => kept.has(k))); }
    first?.(); first = null;
  }, () => { dead = true; trouble('stopped'); first?.(); });
  addEventListener('visibilitychange', () => { if (document.hidden) send(); });
  await loaded;
  return { save(st) { want = split(st); clearTimeout(timer); timer = setTimeout(send, 400); } };
}
