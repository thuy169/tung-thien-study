// The way along the streets from one spot to another: for the tow truck and for the driver who brings a car (tow.js). The network is data/roads.json (tools/bake-roads.mjs).
// A drive() is a table of time and place, worked out once: bends slow it down, so everybody who knows start, end and time sees the vehicle at the same spot, also after the page was loaded again.
let net = null, wait = null;
const CELL = 60;
/** Loads the network once. In node (tests) hand it over with setNet(). */
export function loadNet() { return net ? Promise.resolve(net) : wait ||= fetch('data/roads.json').then(r => { if (!r.ok) throw new Error('Không tải được mạng đường.'); return r.json(); }).then(setNet).catch(e => { wait = null; throw e; }); }
export const ready = () => !!net;
export function setNet({ n, e }) {
  const N = n.length / 2, out = Array.from({ length: N }, () => []), grid = new Map(), edges = e.map(([a, b, w, o, ...m], i) => {
    const p = [[n[a * 2] / 10, n[a * 2 + 1] / 10]]; for (let k = 0; k < m.length; k += 2) p.push([m[k] / 10, m[k + 1] / 10]); p.push([n[b * 2] / 10, n[b * 2 + 1] / 10]); const s = [0]; for (let k = 1; k < p.length; k++) s.push(s[k - 1] + Math.hypot(p[k][0] - p[k - 1][0], p[k][1] - p[k - 1][1])); return { i, a, b, w: w / 10, o, p, s, L: s.at(-1) };
  });
  for (const q of edges) { out[q.a].push([q, 1]); if (!q.o) out[q.b].push([q, -1]); const cells = new Set(); for (let k = 1; k < q.p.length; k++) { const a = q.p[k - 1], b = q.p[k], c = Math.max(1, Math.ceil(Math.hypot(b[0] - a[0], b[1] - a[1]) / (CELL / 2))); for (let j = 0; j <= c; j++) cells.add(Math.floor((a[0] + (b[0] - a[0]) * j / c) / CELL) + ',' + Math.floor((a[1] + (b[1] - a[1]) * j / c) / CELL)); } for (const k of cells) { if (!grid.has(k)) grid.set(k, []); grid.get(k).push(q); } }
  return (net = { N, out, edges, grid, at: (v) => [n[v * 2] / 10, n[v * 2 + 1] / 10] });
}
/** The street nearest to a spot: { e, s: metres along it, d: distance, x, z, dx, dz }, or null when there is none within `far` metres. */
export function nearest(x, z, far = 400) {
  let best = null; for (let r = 0; r * CELL <= far + CELL; r++) { const cx = Math.floor(x / CELL), cz = Math.floor(z / CELL); for (let i = -r; i <= r; i++) for (let j = -r; j <= r; j++) { if (Math.max(Math.abs(i), Math.abs(j)) !== r) continue; for (const e of net.grid.get((cx + i) + ',' + (cz + j)) || []) for (let k = 1; k < e.p.length; k++) { const a = e.p[k - 1], b = e.p[k], dx = b[0] - a[0], dz = b[1] - a[1], l = Math.hypot(dx, dz) || 1, t = Math.max(0, Math.min(1, ((x - a[0]) * dx + (z - a[1]) * dz) / (l * l))), qx = a[0] + dx * t, qz = a[1] + dz * t, d = Math.hypot(x - qx, z - qz); if (d <= far && (!best || d < best.d)) best = { e, s: e.s[k - 1] + l * t, d, x: qx, z: qz, dx: dx / l, dz: dz / l }; } } if (best && best.d < r * CELL) break; }
  return best;
}
const cut = (e, s0, s1) => { const back = s1 < s0, lo = Math.min(s0, s1), hi = Math.max(s0, s1), at = (s) => { let k = 1; while (k < e.p.length - 1 && e.s[k] < s) k++; const t = (s - e.s[k - 1]) / (e.s[k] - e.s[k - 1] || 1), a = e.p[k - 1], b = e.p[k]; return [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, e.w]; }, q = [at(lo), ...e.p.filter((_, k) => e.s[k] > lo + 0.05 && e.s[k] < hi - 0.05).map(p => [...p, e.w]), at(hi)]; return back ? q.reverse() : q; };
/** Shortest way from A to B (spots { x, z }) as points [x, z, width], or null. loose: one-way streets may be used against their direction, dearly (when it cannot be done otherwise). */
export function route(A, B, loose = false) {
  const a = nearest(A.x, A.z, 1500), b = nearest(B.x, B.z, 1500); if (!a || !b) return null; const { N, out, edges, at } = net, pen = 4;
  const dist = new Float64Array(N).fill(Infinity), from = new Int32Array(N).fill(-1), via = new Array(N), heap = [], push = (v, f) => { let i = heap.length; heap.push([f, v]); while (i) { const p = (i - 1) >> 1; if (heap[p][0] <= heap[i][0]) break; [heap[p], heap[i]] = [heap[i], heap[p]]; i = p; } }, pop = () => { const top = heap[0], l = heap.pop(); if (heap.length) { heap[0] = l; let i = 0; for (;;) { let c = i * 2 + 1; if (c >= heap.length) break; if (c + 1 < heap.length && heap[c + 1][0] < heap[c][0]) c++; if (heap[i][0] <= heap[c][0]) break; [heap[c], heap[i]] = [heap[i], heap[c]]; i = c; } } return top; };
  const goal = (v) => { const p = at(v); return Math.hypot(p[0] - b.x, p[1] - b.z); }, ease = (e) => (e.w < 5 ? 1.35 : 1), start = (v, d) => { if (d < dist[v]) { dist[v] = d; push(v, d + goal(v)); } };      // a truck prefers the wider street
  let best = Infinity, last = null; if (a.e === b.e && (!a.e.o || b.s >= a.s || loose)) { best = Math.abs(b.s - a.s) * (a.e.o && b.s < a.s ? pen : 1); last = -1; }
  start(a.e.b, (a.e.L - a.s) * ease(a.e)); if (!a.e.o || loose) start(a.e.a, a.s * ease(a.e) * (a.e.o ? pen : 1));
  const back = loose ? (net.back ||= (() => { const l = Array.from({ length: N }, () => []); for (const e of edges) if (e.o) l[e.b].push([e, -1]); return l; })()) : null;
  while (heap.length) {
    const [f, v] = pop(); if (f >= best) break; const d = dist[v]; if (f > d + goal(v) + 1e-6) continue;
    if (v === b.e.a) { const t = d + b.s * ease(b.e); if (t < best) { best = t; last = v; } } if (v === b.e.b && (!b.e.o || loose)) { const t = d + (b.e.L - b.s) * ease(b.e) * (b.e.o ? pen : 1); if (t < best) { best = t; last = v; } }
    for (const list of back ? [out[v], back[v]] : [out[v]]) for (const [e, dir] of list) { const u = dir > 0 ? e.b : e.a, t = d + e.L * ease(e) * (list === out[v] ? 1 : pen); if (t < dist[u] - 1e-9) { dist[u] = t; from[u] = v; via[u] = [e, dir]; push(u, t + goal(u)); } }
  }
  if (last === null) return loose ? null : route(A, B, true); if (last === -1) return cut(a.e, a.s, b.s);
  const parts = [cut(b.e, last === b.e.a ? 0 : b.e.L, b.s)]; let v = last; while (from[v] >= 0) { const [e, dir] = via[v]; parts.push(cut(e, dir > 0 ? 0 : e.L, dir > 0 ? e.L : 0)); v = from[v]; } parts.push(cut(a.e, a.s, v === a.e.b ? a.e.L : 0));
  const q = []; for (const p of parts.reverse()) for (const s of p) { const l = q.at(-1); if (l && Math.hypot(l[0] - s[0], l[1] - s[1]) < 0.05) l[2] = Math.min(l[2], s[2]); else q.push(s); } return q.length > 1 ? q : [q[0], [q[0][0] + 0.1, q[0][1], q[0][2]]];
}
/** Points of a route moved to the right-hand side of the street and rounded at the corners, every metre one. */
export function lane(pts, side = 1) {
  const off = (w) => (side ? Math.max(0, Math.min(w / 4, w / 2 - 1.15)) : 0), q = []; for (let i = 1; i < pts.length; i++) { const a = pts[i - 1], b = pts[i], l = Math.hypot(b[0] - a[0], b[1] - a[1]); for (let s = 0; s < l; s += 1) q.push([a[0] + (b[0] - a[0]) * s / l, a[1] + (b[1] - a[1]) * s / l, (b[0] - a[0]) / l, (b[1] - a[1]) / l, off(a[2] + (b[2] - a[2]) * s / l)]); }
  const e = pts.at(-1), f = q.at(-1); q.push([e[0], e[1], f[2], f[3], off(e[2])]); let P = q.map(([x, z, dx, dz, o]) => [x - dz * o, z + dx * o]);      // to the right of the direction (dx, dz): (−dz, dx)
  for (let k = 0; k < 6; k++) P = P.map((p, i) => (i && i < P.length - 1 ? [(P[i - 1][0] + p[0] * 2 + P[i + 1][0]) / 4, (P[i - 1][1] + p[1] * 2 + P[i + 1][1]) / 4] : p)); return P;
}
/** Time table along a line of points: v = usual speed; slower in bends, starts and stops gently. pose(t) → { x, z, yaw, v, s }, T = how long it takes, L = how far. */
export function drive(P, { v = 14, a = 1.6, turn = 1.9, v0 = 0, v1 = 0 } = {}) {
  const n = P.length, s = new Float64Array(n), w = new Float64Array(n).fill(v), t = new Float64Array(n); for (let i = 1; i < n; i++) s[i] = s[i - 1] + Math.hypot(P[i][0] - P[i - 1][0], P[i][1] - P[i - 1][1]);
  for (let i = 0; i < n; i++) { const A = P[Math.max(0, i - 3)], M = P[i], B = P[Math.min(n - 1, i + 3)], h = Math.atan2(B[1] - M[1], B[0] - M[0]) - Math.atan2(M[1] - A[1], M[0] - A[0]), k = Math.abs(Math.atan2(Math.sin(h), Math.cos(h))) / 3; if (i > 2 && i < n - 3) w[i] = Math.min(v, Math.max(2.2, Math.sqrt(turn / Math.max(k, 1e-4)))); }
  w[0] = Math.max(v0, 0.6); w[n - 1] = Math.max(v1, 0.6); for (let i = 1; i < n; i++) w[i] = Math.min(w[i], Math.sqrt(w[i - 1] ** 2 + 2 * a * (s[i] - s[i - 1]))); for (let i = n - 2; i >= 0; i--) w[i] = Math.min(w[i], Math.sqrt(w[i + 1] ** 2 + 2 * a * (s[i + 1] - s[i]))); for (let i = 1; i < n; i++) t[i] = t[i - 1] + (s[i] - s[i - 1]) * 2 / (w[i] + w[i - 1]);
  const at = (d) => { d = Math.max(0, Math.min(s[n - 1], d)); let lo = 0, hi = n - 1; while (hi - lo > 1) { const m = (lo + hi) >> 1; if (s[m] <= d) lo = m; else hi = m; } const k = (d - s[lo]) / (s[hi] - s[lo] || 1); return [P[lo][0] + (P[hi][0] - P[lo][0]) * k, P[lo][1] + (P[hi][1] - P[lo][1]) * k]; };
  const where = (q) => { if (q <= 0) return 0; if (q >= t[n - 1]) return s[n - 1]; let lo = 0, hi = n - 1; while (hi - lo > 1) { const m = (lo + hi) >> 1; if (t[m] <= q) lo = m; else hi = m; } return s[lo] + (s[hi] - s[lo]) * (q - t[lo]) / (t[hi] - t[lo] || 1); };
  /** Somebody b metres behind the point d of the way, axles 2e apart. */
  const stand = (d, e = 1.4) => { const f = at(d + e), r = at(d - e), l = Math.hypot(f[0] - r[0], f[1] - r[1]) || 1; return { x: (f[0] + r[0]) / 2, z: (f[1] + r[1]) / 2, yaw: Math.atan2(-(f[0] - r[0]) / l, -(f[1] - r[1]) / l) }; };
  return { T: t[n - 1], L: s[n - 1], where, stand, speed: (q) => (where(q + 0.1) - where(q - 0.1)) / 0.2 };
}
