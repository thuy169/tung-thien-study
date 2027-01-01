// Ponds beside lanes y124, y134, y135 and z187 that Street View shows (Google car, 2023) and the map lacks. Seen: the bank along the lane, from s to s. The far bank is a guess.
import fs from 'node:fs'; import path from 'node:path';
export default function (K) {
  const L = Object.fromEntries(JSON.parse(fs.readFileSync(path.join(import.meta.dirname, '../kiem/ngo-da-dung.json'), 'utf8')).map(e => [e.id, e.p])), out = [];
  for (const [id, side, s0, s1, e0, e1] of [['y124', 1, 176, 196, 4.5, 18], ['y134', 1, 64, 148, 4.5, 26], ['y135', -1, 112, 146, 4.5, 20], ['z187', 1, 3, 44, 4.5, 18]]) {
    const p = L[id]; if (!p) continue; const at = (s, e) => { for (let i = 1; i < p.length; i++) { const a = p[i - 1], b = p[i], l = Math.hypot(b[0] - a[0], b[1] - a[1]); if (s <= l || i === p.length - 1) { const x = (b[0] - a[0]) / l, z = (b[1] - a[1]) / l; return [a[0] + x * s + z * e * side, a[1] + z * s - x * e * side]; } s -= l; } };
    const near = [], far = [], n = Math.ceil((s1 - s0) / 12); for (let i = 0; i <= n; i++) { const s = s0 + (s1 - s0) * i / n; near.push(at(s, e0)); far.push(at(s, i % n ? e1 : e1 - 4)); }
    let r = [...near, ...far.reverse()]; const houses = [], cut = (h) => h.r.some(q => K.inP(q[0] / 10, q[1] / 10, r)); // only guessed houses give way; where a surveyed one stands the pond is left out
    let seen = 0; for (const c of K.cells.values()) for (const h of c.buildings || []) if (cut(h)) h.sv || h.a ? seen++ : houses.push(h); if (seen) { out.push(id + ' left out, surveyed houses there: ' + seen); continue; }
    const k = K.drop(['buildings'], (x, z, h) => houses.includes(h)); K.drop(['tree', 'pl'], (x, z) => K.inP(x, z, r)); K.area('water', r); K.area('bare', r, true); out.push(id + ' ok, guessed houses out ' + k);
  }
  return out.join(' | ');
}
