// For bake-region.mjs: outlines with holes as ONE line, and the land round a large lake.
//   keyhole(outer, holes)  the islands of a lake (the clearings of a wood) are joined to the outer line by slits of no width: every program that can fill, cut or
//                          test a plain outline then leaves them out by itself. water.js draws neither mud nor wall along a slit.
//   shoreWoods(…)          trees on the shore. No map shows what grows round Hồ Đồng Mô: that there are trees is an assumption, where they stand is by chance.
export const area = (r) => { let a = 0; for (let i = 0; i < r.length; i++) { const p = r[i], n = r[(i + 1) % r.length]; a += p[0] * n[1] - n[0] * p[1]; } return a / 2; };
export const inPoly = (x, z, r) => { let c = false; for (let i = 0, j = r.length - 1; i < r.length; j = i++) { const a = r[i], b = r[j]; if ((a[1] > z) !== (b[1] > z) && x < (b[0] - a[0]) * (z - a[1]) / (b[1] - a[1]) + a[0]) c = !c; } return c; };
const len = (a, b) => Math.hypot(b[0] - a[0], b[1] - a[1]), way = (r, s) => (area(r) > 0 ? 1 : -1) === s ? r.slice() : r.slice().reverse();
const cross = (a, b, c, d) => { const o = (p, q, r) => (q[0] - p[0]) * (r[1] - p[1]) - (q[1] - p[1]) * (r[0] - p[0]); return o(a, b, c) * o(a, b, d) < 0 && o(c, d, a) * o(c, d, b) < 0; };

/** One simple outline for an area with holes. The slits run from the middle of a stretch of the hole to a stretch of the outer line, so that the shore passes them without a corner; the nearest holes first. */
export function keyhole(outer, holes) {
  let R = way(outer, 1); const rest = holes.filter(h => h.length > 2).map(h => way(h, -1)), least = (h) => { let m = Infinity; for (const p of h) for (const o of outer) m = Math.min(m, len(p, o)); return m; };
  const order = rest.map(h => [least(h), h]).sort((a, b) => a[0] - b[0]).map(e => e[1]);
  order.forEach((h, k) => {
    const C = []; for (let i = 0; i < h.length; i++) {
      const a = h[i], b = h[(i + 1) % h.length], B = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2]; for (let j = 0; j < R.length; j++) { const p = R[j], q = R[(j + 1) % R.length], dx = q[0] - p[0], dz = q[1] - p[1], L = dx * dx + dz * dz; if (L < 0.25) continue; const t = Math.max(0.2, Math.min(0.8, ((B[0] - p[0]) * dx + (B[1] - p[1]) * dz) / L)), A = [p[0] + dx * t, p[1] + dz * t]; C.push([len(A, B) + (len(a, b) < 1.5 ? 20 : 0) + (L < 2.3 ? 20 : 0), i, j, A, B]); } }
    C.sort((x, y) => x[0] - y[0]);
    const hits = (A, B, r, skip = -1) => { for (let i = 0; i < r.length; i++) if (i !== skip && cross(A, B, r[i], r[(i + 1) % r.length])) return true; return false; }, best = C.slice(0, 4000).find(c => !hits(c[3], c[4], R, c[2]) && !hits(c[3], c[4], h, c[1]) && !order.slice(k + 1).some(o => hits(c[3], c[4], o)));
    if (!best) { console.log('lake-shore: no way for a slit, hole left out', h[0].map(Math.round).join(',')); return; }
    const [, i, j, A, B] = best; R = [...R.slice(0, j + 1), A, B, ...h.slice(i + 1), ...h.slice(0, i + 1), [...B], [...A], ...R.slice(j + 1)];
  });
  return R;
}

const noise = (x, z, seed) => { const i = Math.floor(x), j = Math.floor(z), u = x - i, v = z - j, a = u * u * (3 - 2 * u), b = v * v * (3 - 2 * v), h = (p, q) => { const s = Math.sin(p * 127.1 + q * 311.7 + seed * 74.7) * 43758.5453; return s - Math.floor(s); }; return (h(i, j) * (1 - a) + h(i + 1, j) * a) * (1 - b) + (h(i, j + 1) * (1 - a) + h(i + 1, j + 1) * a) * b; };
/** Outlines of the places where a field of numbers (n × m, row by row, `step` apart from [x0, z0]) is above 0: [{ o: outer line, h: holes }]. */
function outlines(F, n, m, x0, z0, step) {
  const at = (i, j) => (i < 0 || j < 0 || i >= n || j >= m ? -1 : F[j * n + i]), next = new Map(), key = (i, j, d) => (j + 1) * (n + 2) * 2 + (i + 1) * 2 + d, pos = new Map();
  const edge = (i, j, d) => { const k = key(i, j, d); if (!pos.has(k)) { const a = at(i, j), b = d ? at(i, j + 1) : at(i + 1, j), t = Math.max(0.02, Math.min(0.98, a / (a - b))); pos.set(k, [x0 + (i + (d ? 0 : t)) * step, z0 + (j + (d ? t : 0)) * step]); } return k; };
  for (let j = -1; j < m; j++) for (let i = -1; i < n; i++) {
    const a = at(i, j) > 0, b = at(i + 1, j) > 0, c = at(i + 1, j + 1) > 0, d = at(i, j + 1) > 0; if (a === b && b === c && c === d) continue; const T = () => edge(i, j, 0), R = () => edge(i + 1, j, 1), B = () => edge(i, j + 1, 0), L = () => edge(i, j, 1), go = (p, q) => next.set(p, q);
    // what is above 0 lies on the right-hand side of the way (x to the right, z down): the outer lines then have a positive area
    if (a && !b) { if (d) { if (c) go(T(), R()); else go(T(), B()); } else if (c) { go(T(), L()); } else go(T(), L()); }
    if (b && !c) { if (a) { if (d) go(R(), B()); else go(R(), L()); } else if (d) { go(R(), T()); } else go(R(), T()); }
    if (c && !d) { if (b) { if (a) go(B(), L()); else go(B(), T()); } else if (a) { go(B(), R()); } else go(B(), R()); }
    if (d && !a) { if (c) { if (b) go(L(), T()); else go(L(), R()); } else if (b) { go(L(), B()); } else go(L(), B()); }
  }
  const loops = []; for (const s of [...next.keys()]) { if (!next.has(s)) continue; const r = []; let k = s; while (next.has(k)) { r.push(pos.get(k)); const e = next.get(k); next.delete(k); k = e; } if (r.length > 3) loops.push(r); }
  const out = loops.filter(r => area(r) > 0).map(o => ({ o, h: [] })); for (const r of loops) if (area(r) < 0) { const w = out.filter(e => inPoly(r[0][0], r[0][1], e.o)).sort((a, b) => area(a.o) - area(b.o))[0]; if (w) w.h.push(r); } return out;
}

/**
 * The land round a lake { o: outer line, h: islands }.
 *   keep  [{ p: line, off: metres that stay free on both sides }]   streets, …
 *   full  [{ r: outline, off }]                                      what is mapped already (fields, woods, water, houses, the dam, military ground)
 *   golf  [outline]                                                  water hazards of the golf course: round them lies open grass with single trees
 * Returns { wood, lawn: outlines, band: outline of everything that lies within `rim` metres of the water }.
 */
export function shoreWoods({ o, h }, { keep, full, golf, simplify, rim = 45, step = 8, reach = 110 }) {
  let x0 = Infinity, x1 = -Infinity, z0 = Infinity, z1 = -Infinity; for (const p of o) { x0 = Math.min(x0, p[0]); x1 = Math.max(x1, p[0]); z0 = Math.min(z0, p[1]); z1 = Math.max(z1, p[1]); }
  x0 = Math.floor(x0 / step) * step - reach - step; z0 = Math.floor(z0 / step) * step - reach - step; const n = Math.ceil((x1 + reach - x0) / step) + 2, m = Math.ceil((z1 + reach - z0) / step) + 2, N = n * m, grid = (v) => new Float32Array(N).fill(v);
  /** Distance to a line, written into D wherever it is nearer than `far`. */
  const stamp = (D, p, far, less = 0, closed = false) => { for (let i = 0; i + (closed ? 0 : 1) < p.length; i++) { const a = p[i], b = p[(i + 1) % p.length], ax = Math.min(a[0], b[0]) - far, bx = Math.max(a[0], b[0]) + far, az = Math.min(a[1], b[1]) - far, bz = Math.max(a[1], b[1]) + far; if (bx < x0 || az > z0 + m * step || ax > x0 + n * step || bz < z0) continue; const dx = b[0] - a[0], dz = b[1] - a[1], L = dx * dx + dz * dz || 1; for (let j = Math.max(0, Math.ceil((az - z0) / step)); j < m && z0 + j * step <= bz; j++) for (let q = Math.max(0, Math.ceil((ax - x0) / step)); q < n && x0 + q * step <= bx; q++) { const X = x0 + q * step, Z = z0 + j * step, t = Math.max(0, Math.min(1, ((X - a[0]) * dx + (Z - a[1]) * dz) / L)), d = Math.hypot(X - a[0] - dx * t, Z - a[1] - dz * t) - less; if (d < D[j * n + q]) D[j * n + q] = d; } } };
  /** Everything inside an outline. */
  const fill = (r, fn) => { let a = Infinity, b = -Infinity; for (const p of r) { a = Math.min(a, p[1]); b = Math.max(b, p[1]); } for (let j = Math.max(0, Math.ceil((a - z0) / step)); j < m && z0 + j * step <= b; j++) { const Z = z0 + j * step, X = []; for (let i = 0; i < r.length; i++) { const p = r[i], q = r[(i + 1) % r.length]; if ((p[1] > Z) !== (q[1] > Z)) X.push(p[0] + (Z - p[1]) / (q[1] - p[1]) * (q[0] - p[0])); } X.sort((u, v) => u - v); for (let i = 0; i + 1 < X.length; i += 2) for (let q = Math.max(0, Math.ceil((X[i] - x0) / step)); q < n && x0 + q * step <= X[i + 1]; q++) fn(j * n + q); } };
  const D = grid(reach + 20), K = grid(200), wet = new Uint8Array(N), G = grid(400), at = (k) => [x0 + (k % n) * step, z0 + Math.floor(k / n) * step];
  stamp(D, o, reach + 20, 0, true); fill(o, k => { wet[k] = 1; });
  for (const l of keep) stamp(K, l.p, l.off + 40, l.off); for (const f of full) { stamp(K, f.r, f.off + 40, f.off, true); fill(f.r, k => { K[k] = -9; }); } for (const g of golf) { stamp(G, g, 160, 0, true); fill(g, k => { G[k] = -9; K[k] = -9; }); }
  // how deep the wood is: mostly 45 to 100 m, and here and there a gap down to the water; on the golf course only a hem of trees
  const W = grid(-9), A = grid(-9), B = grid(-9); for (let k = 0; k < N; k++) { if (wet[k]) continue; const [x, z] = at(k), g = noise(x / 170, z / 170, 1), f = noise(x / 38, z / 38, 2), deep = g < 0.2 ? -20 + g * 200 : 34 + g * 74 + (f - 0.5) * 34, lawn = Math.min(95 + (f - 0.5) * 40 - G[k], K[k]); W[k] = Math.min(deep - D[k], K[k], G[k] - 100 - (f - 0.5) * 40 > 0 ? 99 : 14 + f * 8 - D[k]); A[k] = Math.min(lawn, -W[k]); B[k] = rim - D[k]; }
  // both run on a little way under the water, so that no bare ground shows at its edge
  const under = (F, far) => { let hem = []; for (let k = 0; k < N; k++) if (F[k] > 0 && !wet[k]) hem.push(k); const got = new Set(); for (let s = 0; s < far; s++) { const more = []; for (const k of hem) for (const e of [k - 1, k + 1, k - n, k + n]) if (e >= 0 && e < N && wet[e] && !got.has(e)) { got.add(e); more.push(e); } hem = more; } for (const k of got) F[k] = step / 2; };
  under(W, 3); under(A, 3); for (let k = 0; k < N; k++) if (wet[k]) B[k] = 5;
  const lines = (F, least, tol) => outlines(F, n, m, x0, z0, step).filter(e => area(e.o) > least).map(e => keyhole(simplify(e.o, tol, tol * 2), e.h.filter(q => -area(q) > least / 2).map(q => simplify(q, tol, tol * 2)))).filter(r => r.length > 2);
  return { wood: lines(W, 700, 1.2), lawn: lines(A, 1500, 1.5), band: outlines(B, n, m, x0, z0, step).map(e => e.o).sort((a, b) => area(b) - area(a)).slice(0, 1).map(r => simplify(r, 5, 10))[0] };
}
