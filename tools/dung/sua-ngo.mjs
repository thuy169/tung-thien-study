// Small repairs beside the lanes of parts D5-D6, each one seen in Street View.
import fs from 'node:fs'; import path from 'node:path';
// guessed houses that Street View does not show, at their middle: z148 left 50, z153 left 456, z042 left 99 (an invented pharmacy)
const GONE = [[-3650.4, 196.9], [-3698.5, 131.1], [-2173.3, 864.0]];
// lanes that run on the bank of a canal or between two ponds, not on a bridge: the mapped water is cut back from them (metres along the lane)
const BANK = [['z004', 100, 280], ['z004', 560, 830], ['z053', 0, 120], ['Phú Thịnh', 0, 40]], E = 4.5;      // Phú Thịnh: the new street beside the school (phuthinh.mjs), a corner of the pond reached into it
export default function (K) {
  const L = Object.fromEntries(JSON.parse(fs.readFileSync(path.join(import.meta.dirname, '../kiem/ngo-da-dung.json'), 'utf8')).map(e => [e.id, e.p])), out = []; L['Phú Thịnh'] = [[-2083.1, -4226.7], [-2055, -4180], [-2024, -4138]];
  out.push('houses out ' + K.drop(['buildings'], (x, z, h) => h.o && !h.sv && GONE.some(g => Math.hypot(g[0] - x, g[1] - z) < 3)));
  out.push('boxes in the air ' + K.drop(['box'], (x, z, b) => b[6] > 3.2 && b[7] < 4 && [[-4956.2, -2613.2], [-4956, -2610.7]].some(g => Math.hypot(g[0] - x, g[1] - z) < 0.5)));      // z325: top of a gate post whose foot is gone
  const at = (p, s, e) => { for (let i = 1; i < p.length; i++) { const a = p[i - 1], b = p[i], l = Math.hypot(b[0] - a[0], b[1] - a[1]); if (s <= l || i === p.length - 1) { const x = (b[0] - a[0]) / l, z = (b[1] - a[1]) / l; return [a[0] + x * s + z * e, a[1] + z * s - x * e]; } s -= l; } };
  const area = (r) => Math.abs(r.reduce((s, p, i) => { const q = r[(i + 1) % r.length]; return s + p[0] * q[1] - q[0] * p[1]; }, 0)) / 2, sign = (r) => Math.sign(r.reduce((s, p, i) => { const q = r[(i + 1) % r.length]; return s + p[0] * q[1] - q[0] * p[1]; }, 0));
  /** The part of ring r on the far side of line c (which crosses it twice), or null. mid: a spot on the lane, which must end up outside. */
  const cut = (r, c, mid) => { const X = []; for (let i = 1; i < c.length; i++) for (let j = 0; j < r.length; j++) { const a = c[i - 1], b = c[i], p = r[j], q = r[(j + 1) % r.length], d = (b[0] - a[0]) * (q[1] - p[1]) - (b[1] - a[1]) * (q[0] - p[0]); if (!d) continue; const t = ((p[0] - a[0]) * (q[1] - p[1]) - (p[1] - a[1]) * (q[0] - p[0])) / d, u = ((p[0] - a[0]) * (b[1] - a[1]) - (p[1] - a[1]) * (b[0] - a[0])) / d; if (t >= 0 && t < 1 && u >= 0 && u < 1) X.push({ i, j, u, k: i + t, p: [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t] }); }
    X.sort((a, b) => a.k - b.k); if (X.length < 2) return null; const A = X[0], B = X.at(-1), line = [A.p, ...c.slice(A.i, B.i), B.p], walk = (f, g) => { const o = []; let j = f.j; if (f.j === g.j && g.u > f.u) return o; do { j = (j + 1) % r.length; o.push(r[j]); } while (j !== g.j); return o; };
    const two = [[...line, ...walk(B, A)], [...line.slice().reverse(), ...walk(A, B)]].filter(q => !K.inP(...mid, q)); return { n: X.length, r: two.sort((a, b) => area(b) - area(a))[0] || null }; };
  for (const [id, s0, s1] of BANK) { const p = L[id]; if (!p) continue; const line = (e) => { const o = []; for (let s = s0; s <= s1; s += 6) o.push(at(p, s, e)); return o; }, mids = [0, 1.5, -1.5, 3, -3].flatMap(e => Array.from({ length: s1 - s0 + 1 }, (_, i) => at(p, s0 + i, e))); let n = 0, odd = 0;
    for (const c of K.cells.values()) for (const kind of ['water', 'pond']) if (c[kind]) c[kind] = c[kind].flatMap(w => { const r = w.map(q => [q[0] / 10, q[1] / 10]), m = mids.filter(q => K.inP(...q, r)); if (!m.length) return [w]; const mid = m[0], got = [E, -E].map(e => cut(r, line(e), mid)); if (got.every(g => !g)) { odd++; return [w]; } n++; for (const g of got) if (g && g.n > 2) odd++;
      return got.filter(g => g?.r && area(g.r) > 60).map(g => (sign(g.r) === sign(r) ? g.r : g.r.slice().reverse()).map(q => q.map(v => Math.round(v * 10)))); });
    out.push(`${id} ${s0}-${s1}: waters cut ${n}${odd ? ', look at ' + odd : ''}`); }
  return out.join(' | ');
}
