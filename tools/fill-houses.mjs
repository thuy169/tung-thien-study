// Lines every street with houses where the map data has none, so that no street runs through nothing (run after clear-roads.mjs):
// (and after apply-survey.mjs: nothing is invented inside the zones of a surveyed street, nor in front of a house that is in the map data)
//   node tools/fill-houses.mjs <folder with raw *.json> <client/data/region>
// These rows are NOT surveyed houses. A row follows its street exactly: neighbours share their side walls and stand at one distance
// from the kerb. A cell gets  fill: { d: depth, s: 1 on a shopping street, v: 1 in the old village, p: packed points between the
// house fronts, see client/js/rows.js }  and  wall: packed lines = low garden walls where no house can stand (ponds, parks, narrow
// gaps). Military areas, water, parks, woods, the citadel and the surroundings of named places stay free. Running it twice gives
// the same result.
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
const root = path.dirname(path.dirname(fileURLToPath(import.meta.url)));
const { rowRings } = await import(pathToFileURL(path.join(root, 'client', 'js', 'rows.js')).href);
const [RAW, D] = process.argv.slice(2);
const files = fs.readdirSync(D).filter(f => /^r_.*\.json$/.test(f)), tiles = files.map(f => JSON.parse(fs.readFileSync(D + '/' + f, 'utf8'))), ix = JSON.parse(fs.readFileSync(D + '/index.json', 'utf8'));
const m = (p) => [p[0] / 10, p[1] / 10], CELL = 300;
const inPoly = (x, z, r) => { let c = false; for (let i = 0, j = r.length - 1; i < r.length; j = i++) { const a = r[i], b = r[j]; if ((a[1] > z) !== (b[1] > z) && x < (b[0] - a[0]) * (z - a[1]) / (b[1] - a[1]) + a[0]) c = !c; } return c; };
const sdist = (x, z, a, b) => { const dx = b[0] - a[0], dz = b[1] - a[1], L = dx * dx + dz * dz || 1, t = Math.max(0, Math.min(1, ((x - a[0]) * dx + (z - a[1]) * dz) / L)); return Math.hypot(x - a[0] - dx * t, z - a[1] - dz * t); };
const hash = (a, b) => { const s = Math.sin(a * 127.1 + b * 311.7) * 43758.5453; return s - Math.floor(s); };
class Grid {
  constructor(g) { this.g = g; this.m = new Map(); }
  add(x0, x1, z0, z1, v) { const g = this.g; for (let x = Math.floor(x0 / g); x <= Math.floor(x1 / g); x++) for (let z = Math.floor(z0 / g); z <= Math.floor(z1 / g); z++) { const k = x * 100003 + z, l = this.m.get(k); if (l) l.push(v); else this.m.set(k, [v]); } }
  poly(r) { let x0 = 1e9, x1 = -1e9, z0 = 1e9, z1 = -1e9; for (const p of r) { x0 = Math.min(x0, p[0]); x1 = Math.max(x1, p[0]); z0 = Math.min(z0, p[1]); z1 = Math.max(z1, p[1]); } this.add(x0, x1, z0, z1, r); }
  at(x, z) { return this.m.get(Math.floor(x / this.g) * 100003 + Math.floor(z / this.g)) || []; }
}
const hitPoly = (G, x, z) => G.at(x, z).some(r => inPoly(x, z, r));

// ---- what is there already
const pieces = [], HG = new Grid(16), NO = new Grid(40), RG = new Grid(24), RV = new Grid(24), FG = new Grid(16), ZN = [];
const segs = (G, p, w, pad, o) => { for (let i = 0; i < p.length - 1; i++) { const a = p[i], b = p[i + 1]; G.add(Math.min(a[0], b[0]) - w / 2 - pad, Math.max(a[0], b[0]) + w / 2 + pad, Math.min(a[1], b[1]) - w / 2 - pad, Math.max(a[1], b[1]) + w / 2 + pad, [a, b, w, o]); } };
const spots = ix.places.map(p => [p.x, p.z, 16]);
for (const t of tiles) for (const k in t) {
  const c = t[k]; delete c.fill; delete c.wall;
  for (const r of c.roads) { const p = r.p.map(m), o = { ...r, p }; pieces.push(o); segs(RG, p, r.w, 9, o); }
  for (const b of c.buildings) HG.poly(b.r.map(m));
  for (const w of c.water) NO.poly(w.map(m)); for (const w of c.plaza) NO.poly(w.map(m));
  for (const w of c.zone || []) { const z = w.map(m); NO.poly(z); ZN.push(z); }
  for (const g of c.green) if (g.k !== 'f') NO.poly(g.r.map(m));
  for (const r of c.rivers) segs(RV, r.p.map(m), r.w, 3);
  for (const l of c.labels) spots.push([l.p[0] / 10, l.p[1] / 10, 24]);
}
const LAT0 = 21.109138, LON0 = 105.487021, C = Math.cos(ix.rot), S = Math.sin(ix.rot), kx = 111320 * Math.cos(LAT0 * Math.PI / 180), ky = 110750;
const [OX, OZ] = (() => { const e = (105.50446885198836 - LON0) * kx, n = (21.139130699774267 - LAT0) * ky; return [ix.citadel.x - (C * e - S * n), ix.citadel.z - (-S * e - C * n)]; })();
const P = (g) => { const e = (g.lon - LON0) * kx, n = (g.lat - LAT0) * ky; return [C * e - S * n + OX, -S * e - C * n + OZ]; };
// military areas: closed ways, and relations stitched from their outer ways (an area that will not close is kept free by its box)
let nMil = 0; const seen = new Set(), same = (a, b) => a.lat === b.lat && a.lon === b.lon;
for (const f of fs.readdirSync(RAW).filter(f => f.endsWith('.json'))) for (const e of JSON.parse(fs.readFileSync(RAW + '/' + f, 'utf8'))) {
  const t = e.tags || {}, id = e.type + e.id; if (seen.has(id) || !(t.landuse === 'military' || t.military)) continue; seen.add(id);
  const ways = e.geometry ? [e.geometry.slice()] : (e.members || []).filter(x => x.geometry && x.role !== 'inner').map(x => x.geometry.slice());
  while (ways.length) {
    let cur = ways.pop();
    for (let grown = true; grown && !same(cur[0], cur.at(-1));) { grown = false; for (let i = 0; i < ways.length; i++) { const w = ways[i]; if (same(w[0], cur.at(-1))) cur = cur.concat(w.slice(1)); else if (same(w.at(-1), cur.at(-1))) cur = cur.concat(w.slice(0, -1).reverse()); else continue; ways.splice(i, 1); grown = true; break; } }
    let r = cur.map(P); if (!same(cur[0], cur.at(-1))) { const xs = r.map(p => p[0]), zs = r.map(p => p[1]), x0 = Math.min(...xs), x1 = Math.max(...xs), z0 = Math.min(...zs), z1 = Math.max(...zs); r = [[x0, z0], [x1, z0], [x1, z1], [x0, z1]]; }
    NO.poly(r); nMil++;
  }
}
const OLD = [[21.15848, 105.47047, 420], [21.16164, 105.46812, 380], [21.1553, 105.4745, 300]].map(([lat, lon, r]) => [...P({ lat, lon }), r]);
const SG = new Grid(40); for (const s of spots) SG.add(s[0] - s[2], s[0] + s[2], s[1] - s[2], s[1] + s[2], s);
const special = (x, z) => (Math.abs(x) < 302 && Math.abs(z) < 302) || Math.hypot(x - ix.citadel.x, z - ix.citadel.z) < 345 || SG.at(x, z).some(s => Math.hypot(x - s[0], z - s[1]) < s[2]);
const wet = (x, z) => RV.at(x, z).some(s => sdist(x, z, s[0], s[1]) < s[2] / 2 + 1);
/** Distance to the edge of the nearest street, leaving out the pieces in `own`. */
const toRoad = (x, z, own) => { let d = 99; for (const s of RG.at(x, z)) { if (own && own.has(s[3])) continue; d = Math.min(d, sdist(x, z, s[0], s[1]) - s[2] / 2); } return d; };
const back = (w) => w >= 5 ? 2.3 : 0.7;      // from the edge of the asphalt to the house fronts

// ---- streets put together again from the pieces the cells cut them into
const ends = new Map(), ek = (p) => Math.round(p[0] * 10) + ',' + Math.round(p[1] * 10);
const use = pieces.filter(r => r.k === 'r' && r.w >= 3.5);
use.forEach(r => { for (const e of [0, 1]) { const k = ek(e ? r.p.at(-1) : r.p[0]); if (!ends.has(k)) ends.set(k, []); ends.get(k).push([r, e]); } });
const done = new Set(), streets = [];
const next = (r, e) => { const l = ends.get(ek(e ? r.p.at(-1) : r.p[0])); if (l.length !== 2) return null; const o = l[0][0] === r ? l[1] : l[0]; return done.has(o[0]) || Math.abs(o[0].w - r.w) > 0.6 || !!o[0].o !== !!r.o || (r.o && o[1] === e) ? null : o; };
for (const r of use) {
  if (done.has(r)) continue; done.add(r); let p = r.p.slice(), w = r.w; const own = new Set([r]);
  for (let c = [r, 1]; ;) { const o = next(c[0], c[1]); if (!o) break; done.add(o[0]); own.add(o[0]); w = Math.max(w, o[0].w); p = p.concat((o[1] ? o[0].p.slice().reverse() : o[0].p).slice(1)); c = [o[0], o[1] ? 0 : 1]; }
  for (let c = [r, 0]; ;) { const o = next(c[0], c[1]); if (!o) break; done.add(o[0]); own.add(o[0]); w = Math.max(w, o[0].w); p = (o[1] ? o[0].p : o[0].p.slice().reverse()).slice(0, -1).concat(p); c = [o[0], o[1] ? 0 : 1]; }
  streets.push({ p, own, w, o: r.o });
}
streets.sort((a, b) => b.w - a.w);      // the main streets get their rows first

const cellOf = new Map(); tiles.forEach(t => { for (const k in t) cellOf.set(k, t[k]); });
const keyOf = (x, z) => Math.floor(x / CELL) + ',' + Math.floor(z / CELL);
const pack = (pts) => { const o = []; let x = 0, z = 0; for (const p of pts) { const a = Math.round(p[0] * 10), b = Math.round(p[1] * 10); o.push(a - x, b - z); x = a; z = b; } return o; };
/** Does a house of the map data stand behind this point of a street's side (nx, nz = away from the street)? Then that is the real row, set back behind its pavement. */
const real = (x, z, nx, nz) => { for (let d = 0; d <= 16; d += 1) if (hitPoly(HG, x + nx * d, z + nz * d)) return true; return false; };
/** Do two convex plots overlap? */
const cut = (A, B) => { for (const [X, Y] of [[A, B], [B, A]]) for (let i = 0; i < X.length; i++) { const a = X[i], b = X[(i + 1) % X.length], nx = a[1] - b[1], nz = b[0] - a[0]; let hi = -1e9; for (const p of Y) hi = Math.max(hi, (p[0] - a[0]) * nx + (p[1] - a[1]) * nz); if (hi <= 0.05 * Math.hypot(nx, nz)) return false; } return true; };
/** May a house stand on this plot? */
const free = (q, own, w) => {
  let A = 0;
  { const a = q[0], b = q[1], l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1, nx = -(b[1] - a[1]) / l, nz = (b[0] - a[0]) / l; for (const t of [0.1, 0.5, 0.9]) if (real(a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, nx, nz)) return false; }
  for (let i = 0; i < 4; i++) { const a = q[i], b = q[(i + 1) % 4], c = q[(i + 2) % 4]; A += a[0] * b[1] - b[0] * a[1]; if (Math.hypot(b[0] - a[0], b[1] - a[1]) < 3.2 || (b[0] - a[0]) * (c[1] - b[1]) - (b[1] - a[1]) * (c[0] - b[0]) <= 0) return false; }
  if (A / 2 < 16) return false;
  const near = new Set(), look = (x, z) => { if (special(x, z) || hitPoly(HG, x, z) || hitPoly(NO, x, z) || wet(x, z)) return false; for (const f of FG.at(x, z)) near.add(f); for (const h of HG.at(x, z)) for (const v of h) if (inPoly(v[0], v[1], q)) return false; return true; };
  for (let i = 0; i < 4; i++) {
    const a = q[i], b = q[(i + 1) % 4], n = Math.ceil(Math.hypot(b[0] - a[0], b[1] - a[1]) / 1.4);
    for (let s = 0; s < n; s++) { const x = a[0] + (b[0] - a[0]) * s / n, z = a[1] + (b[1] - a[1]) * s / n; if (toRoad(x, z, own) < (i === 0 ? 1.9 : 1.2) || toRoad(x, z) < back(w) - 0.35 || !look(x, z)) return false; }
  }
  if (!look((q[0][0] + q[2][0]) / 2, (q[0][1] + q[2][1]) / 2)) return false;
  for (const f of near) if (cut(q, f)) return false;
  return true;
};
let nH = 0, nRow = 0, nWall = 0, mWall = 0;
for (const st of streets) for (const side of st.o ? [1] : [1, 0]) {
  const p = side ? st.p : st.p.slice().reverse(), acc = [0]; for (let i = 1; i < p.length; i++) acc.push(acc[i - 1] + Math.hypot(p[i][0] - p[i - 1][0], p[i][1] - p[i - 1][1]));
  const L = acc.at(-1); if (L < 7) continue;
  let hint = 0; const pos = (s) => { s = Math.max(0, Math.min(L, s)); while (hint > 0 && acc[hint] > s) hint--; while (hint < p.length - 2 && acc[hint + 1] < s) hint++; const d = acc[hint + 1] - acc[hint] || 1, t = (s - acc[hint]) / d; return [p[hint][0] + (p[hint + 1][0] - p[hint][0]) * t, p[hint][1] + (p[hint + 1][1] - p[hint][1]) * t]; };
  const off = st.w / 2 + back(st.w);
  const front = (s) => { const a = pos(s - 3), b = pos(s + 3), c = pos(s), l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1; return [Math.round((c[0] - (b[1] - a[1]) / l * off) * 10) / 10, Math.round((c[1] + (b[0] - a[0]) / l * off) * 10) / 10]; };
  const covered = []; let s = 0.5, row = null, dep = 0, s0 = 0;
  const flush = () => {
    if (!row) return;
    const rings = rowRings(row, dep), v = OLD.some(o => Math.hypot(row[0][0] - o[0], row[0][1] - o[1]) < o[2]), key = (q) => keyOf((q[0][0] + q[2][0]) / 2, (q[0][1] + q[2][1]) / 2);
    rings.forEach(q => FG.poly(q)); nH += rings.length; nRow++; covered.push([s0, s]);
    for (let i = 0; i < rings.length;) { let j = i; const k = key(rings[i]); while (j < rings.length && key(rings[j]) === k) j++; const c = cellOf.get(k); if (c) (c.fill ||= []).push({ d: dep, ...(st.w >= 7 ? { s: 1 } : {}), ...(v ? { v: 1 } : {}), p: pack(row.slice(i, j + 1)) }); i = j; }
    row = null;
  };
  while (s < L - 4) {
    const w = Math.min(4.6 + hash(Math.round(s * 7), st.p[0][0]) * 3.4, L - s), b = front(s + w);
    if (row) { const rr = [...row, b]; if (rowRings(rr, dep).slice(-2).every(x => free(x, st.own, st.w))) { row = rr; s += w; } else { flush(); s += 0.3; } continue; }
    const a = front(s), d = [11, 8, 5.5].find(d => free(rowRings([a, b], d)[0], st.own, st.w));
    if (d) { row = [a, b]; dep = d; s0 = s; s += w; } else s += 1;
  }
  flush();
  // low walls along what is left
  if (st.w < 5) continue;
  let run = [];
  const end = () => {
    if (run.length > 2) { const u = [run[0]]; for (let i = 1; i < run.length - 1; i++) { const a = u.at(-1), b = run[i + 1]; if (Math.hypot(b[0] - a[0], b[1] - a[1]) > 24 || sdist(run[i][0], run[i][1], a, b) > 0.12) u.push(run[i]); } u.push(run.at(-1)); const c = cellOf.get(keyOf(run[0][0], run[0][1])); if (c) { (c.wall ||= []).push(pack(u)); nWall++; mWall += run.length; } }
    run = [];
  };
  const behind = (q) => { const c = pos(q), f = front(q); return real(f[0], f[1], (f[0] - c[0]) / off, (f[1] - c[1]) / off); };
  let ci = 0, len = 0;
  for (let q = 0.5; q < L; q += 1) {
    while (ci < covered.length && covered[ci][1] < q) ci++;
    const [x, z] = front(q), inRow = ci < covered.length && covered[ci][0] < q;
    if (inRow || toRoad(x, z, st.own) < 5 || toRoad(x, z) < back(st.w) - 0.5 || hitPoly(HG, x, z) || hitPoly(FG, x, z) || special(x, z) || ZN.some(r => inPoly(x, z, r)) || behind(q)) { end(); len = 0; continue; }
    if (++len % 32 === 0) { end(); q += 1; continue; }      // a way through on foot
    run.push([x, z]);
  }
  end();
}
files.forEach((f, i) => fs.writeFileSync(D + '/' + f, JSON.stringify(tiles[i])));
console.log(`streets ${streets.length}, new houses ${nH} in ${nRow} rows, low walls ${nWall} (${(mWall / 1000).toFixed(0)} km), military shapes kept free ${nMil}, data ${(files.reduce((a, f) => a + fs.statSync(D + '/' + f).size, 0) / 1048576).toFixed(1)} MB, biggest file ${Math.max(...files.map(f => fs.statSync(D + '/' + f).size / 1024)).toFixed(0)} KB`);
const top = [...cellOf].map(([k, c]) => [(c.fill || []).reduce((a, r) => a + r.p.length / 2 - 1, 0), k, c.buildings.length]).sort((a, b) => b[0] - a[0]); console.log('most new houses in a cell', top.slice(0, 5).map(t => t.join('/')).join(' '), 'average', (nH / top.length).toFixed(0));
