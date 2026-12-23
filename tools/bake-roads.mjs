// All streets of the map as one small network for finding the way (client/js/roadnet.js: tow truck, driver who brings a car):
//   node tools/bake-roads.mjs [client/data/region] [client/data/roads.json]
// Run it again whenever streets of the map cells have changed. Streets © OpenStreetMap contributors (ODbL), as in the cells.
// Out: { n: [x, z, …] junctions in decimetres, e: [[from, to, width in dm, 1 = one way, bends x, z, …], …] }
import fs from 'node:fs'; import path from 'node:path'; import { fileURLToPath } from 'node:url';
import { EAST } from '../client/js/roads.js';
const here = path.dirname(fileURLToPath(import.meta.url)), D = process.argv[2] || path.join(here, '../client/data/region'), OUT = process.argv[3] || path.join(here, '../client/data/roads.json'), MINW = 3;
const V = new Map(), P = [], edges = [], id = (p) => { const k = p[0] + ',' + p[1]; if (!V.has(k)) { V.set(k, P.length); P.push(p); } return V.get(k); }, seen = new Set();
const link = (a, b, w, o) => { if (a === b) return; const k = o ? a + '>' + b : Math.min(a, b) + '-' + Math.max(a, b); if (seen.has(k)) return; seen.add(k); edges.push({ a, b, w, o }); };
const way = (p, w, o) => { for (let i = 1; i < p.length; i++) link(id(p[i - 1]), id(p[i]), w, o); };
for (const f of fs.readdirSync(D).filter(f => /^r_.*\.json$/.test(f)).sort()) { const t = JSON.parse(fs.readFileSync(path.join(D, f))); for (const k in t) for (const r of t[k].roads || []) if (r.k === 'r' && r.w >= MINW) way(r.p, Math.round(r.w * 10), r.o ? 1 : 0); }
way(EAST.map(p => p.map(v => Math.round(v * 10))), 65, 0);      // ĐT416 in front of the school is not in the cells
// ---- loose ends: a street that stops just beside another one belongs to it
const C = 200, grid = new Map(), cellOf = (x, z) => Math.floor(x / C) + ',' + Math.floor(z / C), put = (e) => { const a = P[e.a], b = P[e.b], n = Math.max(1, Math.ceil(Math.hypot(b[0] - a[0], b[1] - a[1]) / 100)); const s = new Set(); for (let i = 0; i <= n; i++) s.add(cellOf(a[0] + (b[0] - a[0]) * i / n, a[1] + (b[1] - a[1]) * i / n)); for (const k of s) { if (!grid.has(k)) grid.set(k, []); grid.get(k).push(e); } };
edges.forEach(put); const deg = new Int32Array(P.length + 1); for (const e of edges) { deg[e.a]++; deg[e.b]++; }
let joined = 0; for (let v = 0, N = P.length; v < N; v++) {
  if (deg[v] !== 1) continue; const p = P[v]; let best = null; for (let i = -1; i <= 1; i++) for (let j = -1; j <= 1; j++) for (const e of grid.get((Math.floor(p[0] / C) + i) + ',' + (Math.floor(p[1] / C) + j)) || []) {
    if (e.a === v || e.b === v || e.cut) continue; const a = P[e.a], b = P[e.b], dx = b[0] - a[0], dz = b[1] - a[1], t = Math.max(0, Math.min(1, ((p[0] - a[0]) * dx + (p[1] - a[1]) * dz) / (dx * dx + dz * dz || 1))), q = [a[0] + dx * t, a[1] + dz * t], d = Math.hypot(p[0] - q[0], p[1] - q[1]); if (d < e.w / 2 + 75 && (!best || d < best.d)) best = { d, e, t, q };
  }
  if (!best) continue; joined++; const { e, t } = best; let m; if (t < 0.02) m = e.a; else if (t > 0.98) m = e.b; else { m = id(best.q.map(Math.round)); if (m !== e.a && m !== e.b) { e.cut = true; for (const [a, b] of [[e.a, m], [m, e.b]]) { const s = { a, b, w: e.w, o: e.o }; edges.push(s); put(s); } } } if (m !== v) edges.push({ a: v, b: m, w: 40, o: 0 });
}
const E = edges.filter(e => !e.cut);
// ---- only what hangs together with the street of the school
const near = P.map(() => []); for (const e of E) { near[e.a].push(e); near[e.b].push(e); } const home = V.get(EAST[5].map(v => Math.round(v * 10)).join()), part = new Set([home]), todo = [home]; while (todo.length) { const v = todo.pop(); for (const e of near[v]) for (const u of [e.a, e.b]) if (!part.has(u)) { part.add(u); todo.push(u); } }
const L = (e) => Math.hypot(P[e.a][0] - P[e.b][0], P[e.a][1] - P[e.b][1]) / 1e4, all = E.reduce((s, e) => s + L(e), 0), use = E.filter(e => part.has(e.a)), km = use.reduce((s, e) => s + L(e), 0);
// ---- chains without a junction become one edge with bends
const adj = new Map(); for (const e of use) for (const v of [e.a, e.b]) { if (!adj.has(v)) adj.set(v, []); adj.get(v).push(e); } const joint = (v) => { const l = adj.get(v); return l.length !== 2 || l[0].w !== l[1].w || l[0].o !== l[1].o || (l[0].o && (l[0].a === v) === (l[1].a === v)); };
const thin = (p, eps) => { if (p.length < 3) return p; const a = p[0], b = p.at(-1), l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1; let m = 0, k = 0; for (let i = 1; i < p.length - 1; i++) { const d = l > 1 ? Math.abs((p[i][0] - a[0]) * (b[1] - a[1]) - (p[i][1] - a[1]) * (b[0] - a[0])) / l : Math.hypot(p[i][0] - a[0], p[i][1] - a[1]); if (d > m) { m = d; k = i; } } return m < eps ? [a, b] : [...thin(p.slice(0, k + 1), eps).slice(0, -1), ...thin(p.slice(k), eps)]; };
const no = new Map(), n = [], out = [], num = (v) => { if (!no.has(v)) { no.set(v, n.length / 2); n.push(...P[v]); } return no.get(v); }, done = new Set();
const walk = (v, e) => { const pts = [P[v]]; let at = v; while (true) { done.add(e); at = e.a === at ? e.b : e.a; pts.push(P[at]); if (joint(at) || at === v) break; const x = adj.get(at).find(q => !done.has(q)); if (!x) break; e = x; } return [pts, at, e]; };
const emit = (v, e) => { const back = e.o && e.b === v, [pts, end] = walk(v, e), q = thin(pts, 4), mid = q.slice(1, -1); if (back) out.push([num(end), num(v), e.w, 1, ...mid.reverse().flat()]); else out.push([num(v), num(end), e.w, e.o, ...mid.flat()]); };
for (const v of adj.keys()) if (joint(v)) for (const e of adj.get(v)) if (!done.has(e)) emit(v, e); for (const e of use) if (!done.has(e)) emit(e.a, e);
fs.writeFileSync(OUT, JSON.stringify({ n, e: out })); console.log(`${P.length} points, ${joined} loose ends joined; ${km.toFixed(0)} of ${all.toFixed(0)} km hang together; ${n.length / 2} junctions, ${out.length} streets, ${(fs.statSync(OUT).size / 1024).toFixed(0)} KB`);
