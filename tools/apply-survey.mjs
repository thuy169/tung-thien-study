// Puts streets that were surveyed by eye (tools/survey/*.mjs) into the map data; run after clear-roads.mjs and before fill-houses.mjs:
//   node tools/apply-survey.mjs <client/data/region>
// Adds to the cells: buildings with sv: 1 (houses missing in the map data), a: how a house looks (see town.js), box, pave, tree, palm,
// zone (nothing invented in there) and nt (streets that bring their own trees). Running it twice gives the same result.
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
const here = path.dirname(fileURLToPath(import.meta.url)), D = process.argv[2], CELL = 300;
const files = fs.readdirSync(D).filter(f => /^r_.*\.json$/.test(f)), tiles = files.map(f => JSON.parse(fs.readFileSync(D + '/' + f, 'utf8'))), ix = JSON.parse(fs.readFileSync(D + '/index.json', 'utf8'));
const cells = new Map(); for (const t of tiles) for (const k in t) { const c = t[k]; cells.set(k, c); c.buildings = c.buildings.filter(b => !b.sv); for (const b of c.buildings) delete b.a; for (const n of ['box', 'pave', 'tree', 'palm', 'zone', 'nt']) delete c[n]; }
const LAT0 = 21.109138, LON0 = 105.487021, C = Math.cos(ix.rot), S = Math.sin(ix.rot), kx = 111320 * Math.cos(LAT0 * Math.PI / 180), ky = 110750;
const [OX, OZ] = (() => { const e = (105.50446885198836 - LON0) * kx, n = (21.139130699774267 - LAT0) * ky; return [ix.citadel.x - (C * e - S * n), ix.citadel.z - (-S * e - C * n)]; })();
const T = (v) => Math.round(v * 10), area = (r) => r.reduce((s, p, i) => { const q = r[(i + 1) % r.length]; return s + p[0] * q[1] - q[0] * p[1]; }, 0);
const G = { o: 4, g: 5, x: 6, d: 7 }, U = { b: 3, w: 1, s: 2, n: 0 };
const inPoly = (x, z, r) => { let c = false; for (let i = 0, j = r.length - 1; i < r.length; j = i++) { const a = r[i], b = r[j]; if ((a[1] > z) !== (b[1] > z) && x < (b[0] - a[0]) * (z - a[1]) / (b[1] - a[1]) + a[0]) c = !c; } return c; };
for (const file of fs.readdirSync(path.join(here, 'survey')).filter(f => f.endsWith('.mjs'))) {
  const V = (await import(pathToFileURL(path.join(here, 'survey', file)).href)).default;
  const e0 = (V.lon - LON0) * kx, n0 = (V.lat - LAT0) * ky, P = (s, e) => { const E = e0 + e, N = n0 - s; return [C * E - S * N + OX, -S * E - C * N + OZ]; };
  const back = (x, z) => { const X = x - OX, Z = z - OZ; return [n0 - (-S * X - C * Z), C * X - S * Z - e0]; };      // game -> s, e
  const cell = (p) => cells.get(Math.floor(p[0] / CELL) + ',' + Math.floor(p[1] / CELL)), add = (p, k, v) => { const c = cell(p); if (c) (c[k] ||= []).push(v); };
  const [ax, az] = (() => { const a = P(0, 0), b = P(1, 0); return [b[0] - a[0], b[1] - a[1]]; })();
  const look = ([lv, c, t, g, u, sg, aw]) => ({ lv, c, t, g: G[g], u: U[u], s: sg, ...(aw ? { w: aw } : {}) });
  let nNew = 0, nKnown = 0; const made = [];
  for (const side of [V.west, V.east]) for (const h of side.list) {
    const o = Math.sign(side.e), [s0, s1, ...rest] = h, f = side.e, b = side.e + o * side.d;
    let r = [[s0, f], [s1, f], [s1, b], [s0, b]].map(q => P(...q)), code = '2000';
    if (area(r) < 0) { r = [r[1], r[0], r[3], r[2]]; }
    const m = P((s0 + s1) / 2, (f + b) / 2), c = cell(m); if (!c) continue;
    const hit = c.buildings.find(x => !x.sv && (inPoly(m[0], m[1], x.r.map(p => [p[0] / 10, p[1] / 10])) || inPoly(x.r[0][0] / 10, x.r[0][1] / 10, r)));
    if (hit) { console.log('on top of a mapped house', s0, s1); continue; }
    c.buildings.push({ r: r.map(p => p.map(T)), f: code, sv: 1, a: look(rest) }); made.push(r); nNew++;
  }
  // houses of the map data: the nearest one whose front faces this street
  const row = []; for (const c of cells.values()) for (const b of c.buildings) { if (b.sv) continue; const q = b.r.map(p => back(p[0] / 10, p[1] / 10)), s = q.reduce((a, p) => a + p[0], 0) / q.length, lo = Math.min(...q.map(p => Math.abs(p[1]))); if (s > 0 && s < V.len && lo < 24) row.push({ b, s, e: q[0][1] }); }
  for (const [s, ...rest] of V.known) { const x = row.filter(r => r.e > 0 && !r.b.a).sort((a, b) => Math.abs(a.s - s) - Math.abs(b.s - s))[0]; if (!x || Math.abs(x.s - s) > 4) { console.log('no mapped house at', s); continue; } x.b.a = look(rest); nKnown++; }
  if (V.school) { const x = row.filter(r => r.e < 0).sort((a, b) => Math.abs(a.s - V.school[0]) - Math.abs(b.s - V.school[0]))[0]; if (x) x.b.a = { lv: V.school[1], c: V.school[2], t: 'f' }; }
  const box = (s, e, hs, he, y0, y1, col, solid) => { const n = Math.max(1, Math.ceil(hs / 20)); for (let i = 0; i < n; i++) { const p = P(s - hs + hs * (2 * i + 1) / n, e); add(p, 'box', [T(p[0]), T(p[1]), +ax.toFixed(4), +az.toFixed(4), +(hs / n).toFixed(2), he, y0, y1, col, solid]); } };
  // the fuel station is drawn with boxes: its mapped outline goes
  for (const c of cells.values()) c.buildings = c.buildings.filter(b => { if (b.k !== 'fuel') return true; const q = back(b.r[0][0] / 10, b.r[0][1] / 10); return !(q[0] > 0 && q[0] < V.len && Math.abs(q[1]) < 45); });
  for (const b of V.boxes) box(...b);
  for (const [s0, s1, e] of V.fence) { const m = (s0 + s1) / 2, h = (s1 - s0) / 2; box(m, e, h, 0.1, 0, 0.55, '#ddd3b2', 1); box(m, e, h, 0.09, 0.55, 1.05, '#a2503a', 0); box(m, e, h, 0.04, 1.45, 1.52, '#4a4a48', 0); for (let s = s0; s <= s1 + 0.1; s += (s1 - s0) / Math.round((s1 - s0) / 3.6)) box(s, e, 0.16, 0.16, 0, 1.9, '#e6dcb8', 0); }
  for (const [s0, s1, a, b] of V.pave) for (let s = s0; s < s1; s += 20) { const t = Math.min(s1, s + 20); add(P((s + t) / 2, (a + b) / 2), 'pave', [[s, a], [t, a], [t, b], [s, b]].map(q => P(...q).map(T))); }
  let nTree = 0; for (const [e, step, a, b] of V.trees.rows) for (let s = a, i = 0; s <= b; s += step, i++) { const q = s + ((i * 37) % 10 - 5) * 0.25; if (V.trees.gaps.some(g => g[0] === Math.sign(e) && q > g[1] && q < g[2])) continue; const p = P(q, e); add(p, 'tree', [T(p[0]), T(p[1]), +(V.trees.size * (0.88 + ((i * 53) % 10) * 0.03)).toFixed(2)]); nTree++; }
  for (const [s, e] of V.palms) { const p = P(s, e); add(p, 'palm', [T(p[0]), T(p[1])]); }
  for (const [s0, s1, a, b] of V.zone) { const r = [[s0, a], [s1, a], [s1, b], [s0, b]].map(q => P(...q).map(T)); add(P((s0 + s1) / 2, (a + b) / 2), 'zone', r); }
  for (const c of cells.values()) if (c.roads.some(r => r.n === V.name)) (c.nt ||= []).push(V.name);
  console.log(`${V.name}: ${nNew} houses added, ${nKnown} of ${row.filter(r => r.e > 0).length} mapped houses described, ${nTree} trees, look guessed for ${[...V.west.list, ...V.east.list].filter(h => h[9]).length + V.known.filter(h => h[8]).length}`);
}
files.forEach((f, i) => fs.writeFileSync(D + '/' + f, JSON.stringify(tiles[i])));
