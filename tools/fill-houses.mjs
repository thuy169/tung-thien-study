// Lines every street with houses where the map data has none, so that no street runs through nothing (run after clear-roads.mjs):
// (and after apply-survey.mjs: nothing is invented inside the zones of a surveyed street, nor in front of a house that is in the map data)
//   node tools/fill-houses.mjs <folder with raw *.json> <client/data/region>
// These rows are NOT surveyed houses. A row follows its street exactly: neighbours share their side walls and stand at one distance
// from the kerb. They are cut as tube houses ("nhà ống"): fronts of 3.8–5.2 m, every tenth one of double width, plots 10–16 m deep where
// there is room, less where there is none. A cell gets  fill: { d: depth, s: 1 on a shopping street (2 in a commune: lower houses), p: packed points between the
// house fronts, see client/js/rows.js, g: 1 / 2 the first / last of these points belongs to the piece of the row in the next cell }  and  wall: packed lines = low garden walls where no house can stand (ponds, parks, narrow
// gaps). Military areas, water, parks, woods, the shore of Hồ Đồng Mô (index: areas), the citadel and the surroundings of named places stay free. Running it twice gives
// the same result.
// In the old village (Đường Lâm) the narrow lanes run between laterite walls: a cell gets  lw: packed lines of walls wherever no house
// stands at the lane,  gt: [[x, z, nx, nz]] small roofed gates in them (n = away from the lane, ×100)  and  vt: [[x, z, size, kind]] trees in the yards.
// nr: [[width, one-way, x, z, x, z]] (tenths of a metre) = streets of the neighbouring cells that reach into a cell: town.js puts no tree or pole on them.
// nc: the clear places of the neighbouring cells (apply-survey.mjs) that reach into a cell or stand close to its edge.
import fs from 'node:fs';
import { lonLatToWorld } from '../client/js/geo.js';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
const root = path.dirname(path.dirname(fileURLToPath(import.meta.url)));
const { LAKE } = await import(pathToFileURL(path.join(root, 'client', 'js', 'schoollake.js')).href);
const { rowRings } = await import(pathToFileURL(path.join(root, 'client', 'js', 'rows.js')).href);
const ENDS = process.argv.includes('--ends'), [RAW, D] = process.argv.slice(2);      // --ends: only the ends of streets for the neighbouring cells (nr, nc); rows, walls and lanes stay as they are (tools/real-houses.mjs puts the houses)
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
const pieces = [], HG = new Grid(16), FI = new Grid(40), NO = new Grid(40), RG = new Grid(24), RV = new Grid(24), FG = new Grid(16), FR = new Grid(16), FQ = new Grid(16), ZN = [];
const segs = (G, p, w, pad, o) => { for (let i = 0; i < p.length - 1; i++) { const a = p[i], b = p[i + 1]; G.add(Math.min(a[0], b[0]) - w / 2 - pad, Math.max(a[0], b[0]) + w / 2 + pad, Math.min(a[1], b[1]) - w / 2 - pad, Math.max(a[1], b[1]) + w / 2 + pad, [a, b, w, o]); } };
const spots = ix.places.map(p => [p.x, p.z, 16]);
for (const t of tiles) for (const k in t) {
  const c = t[k]; if (!ENDS) { delete c.fill; delete c.wall; delete c.lw; delete c.gt; delete c.vt; } delete c.nr; delete c.nc;
  for (const r of c.roads) { const p = r.p.map(m), o = { ...r, p }; pieces.push(o); segs(RG, p, r.w, 9, o); }
  for (const b of c.buildings) {
    const r = b.r.map(m); HG.poly(r);      // … and a strip of 2.2 m before each of its fronts stays open, so that its door or shop can be reached (FR; FQ: a little deeper, for the check at the end)
    r.forEach((p, i) => { const q = r[(i + 1) % r.length], l = Math.hypot(q[0] - p[0], q[1] - p[1]); if (!(+b.f?.[i] >= 2) || l < 1.6) return; const x = (q[0] - p[0]) / l, z = (q[1] - p[1]) / l, at = (s, o) => [p[0] + x * s + z * o, p[1] + z * s - x * o]; FR.poly([at(0.4, 0.1), at(0.4, 2.2), at(l - 0.4, 2.2), at(l - 0.4, 0.1)]); FQ.poly([at(0.4, 0.1), at(0.4, 2.3), at(l - 0.4, 2.3), at(l - 0.4, 0.1)]); });
  }
  for (const w of [...c.water, ...(c.pond || [])]) NO.poly(w.map(m)); for (const w of c.plaza) NO.poly(w.map(m));
  for (const w of c.zone || []) { const z = w.map(m); NO.poly(z); ZN.push(z); } for (const y of c.yard || []) NO.poly(y.map(m));      // yard: a block whose houses are mapped one by one
  for (const g of c.green) (g.k === 'f' ? FI : NO).poly(g.r.map(m));
  for (const r of c.rivers) segs(RV, r.p.map(m), r.w, 3);
  for (const l of c.labels) spots.push([l.p[0] / 10, l.p[1] / 10, 24]);
}
NO.poly(LAKE); for (const a of ix.areas || []) NO.poly(a[1]); const shore = (x, z) => (ix.areas || []).some(a => inPoly(x, z, a[1]));      // the banks of a reservoir are not built on, and no wall stands between its shore road and the water
const P = (g) => lonLatToWorld(g.lon, g.lat);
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
const cut = (A, B, least = 0.05) => { for (const [X, Y] of [[A, B], [B, A]]) for (let i = 0; i < X.length; i++) { const a = X[i], b = X[(i + 1) % X.length], nx = a[1] - b[1], nz = b[0] - a[0]; let hi = -1e9; for (const p of Y) hi = Math.max(hi, (p[0] - a[0]) * nx + (p[1] - a[1]) * nz); if (hi <= least * Math.hypot(nx, nz)) return false; } return true; };
/** May a house stand on this plot? */
const free = (q, own, w, back1 = 2.4) => {      // back1: how narrow the back may be
  let A = 0;
  { const a = q[0], b = q[1], l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1, nx = -(b[1] - a[1]) / l, nz = (b[0] - a[0]) / l; for (const t of [0.1, 0.5, 0.9]) if (real(a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, nx, nz)) return false; }
  for (let i = 0; i < 4; i++) { const a = q[i], b = q[(i + 1) % 4], c = q[(i + 2) % 4]; A += a[0] * b[1] - b[0] * a[1]; if (Math.hypot(b[0] - a[0], b[1] - a[1]) < (i === 2 ? back1 : 3.2) || (b[0] - a[0]) * (c[1] - b[1]) - (b[1] - a[1]) * (c[0] - b[0]) <= 0) return false; }
  if (A / 2 < 16) return false;
  const near = new Set(), look = (x, z) => { if (special(x, z) || hitPoly(HG, x, z) || hitPoly(NO, x, z) || wet(x, z)) return false; for (const f of FG.at(x, z)) near.add(f); if (back1 < 3) for (const f of FR.at(x, z)) near.add(f); for (const h of HG.at(x, z)) for (const v of h) if (inPoly(v[0], v[1], q)) return false; return true; };
  for (let i = 0; i < 4; i++) {
    const a = q[i], b = q[(i + 1) % 4], n = Math.ceil(Math.hypot(b[0] - a[0], b[1] - a[1]) / 1.4);
    for (let s = 0; s < n; s++) { const x = a[0] + (b[0] - a[0]) * s / n, z = a[1] + (b[1] - a[1]) * s / n; if (toRoad(x, z, own) < (i === 0 ? 1.9 : 1.2) || toRoad(x, z) < back(w) - 0.35 || !look(x, z)) return false; }
  }
  if (!look((q[0][0] + q[2][0]) / 2, (q[0][1] + q[2][1]) / 2)) return false;
  for (const f of near) if (cut(q, f)) return false;
  return true;
};
/** Mapped houses and invented ones must not stand in each other's way: is this plot within 2.2 m before a mapped front, or a mapped house within 2.2 m before its own? */
const tight = (q) => {
  const a = q[0], b = q[1], l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1, x = (b[0] - a[0]) / l, z = (b[1] - a[1]) / l, at = (s, o) => [a[0] + x * s + z * o, a[1] + z * s - x * o], S = [at(0.4, 0.1), at(l - 0.4, 0.1), at(l - 0.4, 2.2), at(0.4, 2.2)], near = new Set();
  for (let i = 0; i < 4; i++) { const u = q[i], v = q[(i + 1) % 4], n = Math.ceil(Math.hypot(v[0] - u[0], v[1] - u[1]) / 4); for (let s = 0; s < n; s++) for (const f of FQ.at(u[0] + (v[0] - u[0]) * s / n, u[1] + (v[1] - u[1]) * s / n)) near.add(f); } for (const f of near) if (cut(q, f, 0.1)) return true;
  const m = Math.ceil(l / 1.2); for (let i = 0; i <= m; i++) for (const o of [0.3, 1.2, 2.2]) if (hitPoly(HG, ...at(0.4 + (l - 0.8) * i / m, o))) return true; for (const c of S) for (const h of HG.at(...c)) if (h.some(v => inPoly(v[0], v[1], S))) return true; return false;
};
// In the communes (xã) and on the far bank of the river the houses on the streets are lower than in the two wards (phường): rows there get s: 2
const WARDS = JSON.parse(fs.readFileSync(path.join(root, 'client', 'data', 'wards.json'), 'utf8')).filter(w => /^Phường /.test(w[0])).flatMap(w => w[1]), town = (p) => WARDS.some(r => inPoly(p[0], p[1], r));
let nH = 0, nRow = 0, nWall = 0, mWall = 0, mVil = 0, nTight = 0;
const inOld = (x, z) => OLD.some(o => Math.hypot(x - o[0], z - o[1]) < o[2]);      // no invented houses in the lanes of the old village: walls and trees stand there instead (below)
for (const st of ENDS ? [] : streets) for (const side of st.w < 6 && inOld(...st.p[st.p.length >> 1]) ? [] : st.o ? [1] : [1, 0]) {
  const p = side ? st.p : st.p.slice().reverse(), acc = [0]; for (let i = 1; i < p.length; i++) acc.push(acc[i - 1] + Math.hypot(p[i][0] - p[i - 1][0], p[i][1] - p[i - 1][1]));
  const L = acc.at(-1); if (L < 7) continue;
  let hint = 0; const pos = (s) => { s = Math.max(0, Math.min(L, s)); while (hint > 0 && acc[hint] > s) hint--; while (hint < p.length - 2 && acc[hint + 1] < s) hint++; const d = acc[hint + 1] - acc[hint] || 1, t = (s - acc[hint]) / d; return [p[hint][0] + (p[hint + 1][0] - p[hint][0]) * t, p[hint][1] + (p[hint + 1][1] - p[hint][1]) * t]; };
  const off = st.w / 2 + back(st.w);
  const front = (s) => { const a = pos(s - 3), b = pos(s + 3), c = pos(s), l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1; return [Math.round((c[0] - (b[1] - a[1]) / l * off) * 10) / 10, Math.round((c[1] + (b[0] - a[0]) / l * off) * 10) / 10]; };
  const covered = [], vil = st.p.some(q => OLD.some(o => Math.hypot(q[0] - o[0], q[1] - o[1]) < o[2] + 45)), depths = vil ? [11, 8, 5.5] : st.w >= 7 ? [16, 14, 12, 10, 8, 5.5] : [13, 11, 9.5, 8, 5.5], b1 = vil ? 3.2 : 2.4; let s = 0.5, row = null, dep = 0, s0 = 0;      // vil: the streets that pass the old village keep their first, wider plots, because walls, gates and trees of its lanes were laid round them
  const flush = () => {
    if (!row) return;
    const rings = rowRings(row, dep), key = (q) => q.no ? '' : keyOf((q[0][0] + q[2][0]) / 2, (q[0][1] + q[2][1]) / 2);
    rings.forEach(q => { FG.poly(q); if (tight(q)) { q.no = true; nTight++; nH--; } }); nH += rings.length; nRow++; covered.push([s0, s]);      // q.no: this one plot of the row stays empty
    for (let i = 0; i < rings.length;) { let j = i; const k = key(rings[i]); while (j < rings.length && key(rings[j]) === k) j++; const c = cellOf.get(k), g = (i ? 1 : 0) + (j < rings.length ? 2 : 0); if (c) (c.fill ||= []).push({ d: dep, ...(st.w >= 7 ? { s: town(rings[i][0]) ? 1 : 2 } : {}), ...(g ? { g } : {}), p: pack(row.slice(g & 1 ? i - 1 : i, g & 2 ? j + 2 : j + 1)) }); i = j; }
    row = null;
  };
  if (vil) mVil += L;
  while (s < L - (vil ? 4 : 3.8)) {
    const k = hash(Math.round(s * 7), st.p[0][0]), w = Math.min(vil ? 4.6 + k * 3.4 : hash(Math.round(s * 7), st.p[0][1]) < 0.1 ? 7.6 + k * 1.9 : 3.8 + k * 1.4, L - s), b = front(s + w);
    if (row) { const rr = [...row, b]; if (rowRings(rr, dep).slice(-2).every(x => free(x, st.own, st.w, b1))) { row = rr; s += w; } else { flush(); s += 0.3; } continue; }
    const a = front(s), d = depths.find(d => free(rowRings([a, b], d)[0], st.own, st.w, b1));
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
    if (inRow || toRoad(x, z, st.own) < 5 || toRoad(x, z) < back(st.w) - 0.5 || hitPoly(HG, x, z) || hitPoly(FG, x, z) || special(x, z) || shore(x, z) || ZN.some(r => inPoly(x, z, r)) || behind(q)) { end(); len = 0; continue; }
    if (++len % 32 === 0) { end(); q += 1; continue; }      // a way through on foot
    run.push([x, z]);
  }
  end();
}

// ---- lanes of the old village
const built = (x, z) => hitPoly(HG, x, z) || hitPoly(FG, x, z), gates = new Grid(24);
let nLane = 0, mLane = 0, nGate = 0, nTree = 0;
for (const st of ENDS ? [] : streets) {
  const h = st.p[st.p.length >> 1]; if (st.w >= 6 || !inOld(...h)) continue;
  for (const side of [1, 0]) {
    const p = side ? st.p : st.p.slice().reverse(), acc = [0]; for (let i = 1; i < p.length; i++) acc.push(acc[i - 1] + Math.hypot(p[i][0] - p[i - 1][0], p[i][1] - p[i - 1][1]));
    const L = acc.at(-1), off = st.w * 0.43 + 0.12, pos = (s) => { s = Math.max(0, Math.min(L, s)); let i = 0; while (i < p.length - 2 && acc[i + 1] < s) i++; const t = (s - acc[i]) / (acc[i + 1] - acc[i] || 1); return [p[i][0] + (p[i + 1][0] - p[i][0]) * t, p[i][1] + (p[i + 1][1] - p[i][1]) * t]; };
    const edge = (s) => { const a = pos(s - 1), b = pos(s + 1), c = pos(s), l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1, n = [-(b[1] - a[1]) / l, (b[0] - a[0]) / l]; return [c[0] + n[0] * off, c[1] + n[1] * off, ...n]; };
    let run = [];
    const line = (pts) => { if (pts.length < 2) return; const u = [pts[0]]; for (let i = 1; i < pts.length - 1; i++) { const a = u.at(-1), b = pts[i + 1]; if (Math.hypot(b[0] - a[0], b[1] - a[1]) > 22 || sdist(pts[i][0], pts[i][1], a, b) > 0.1) u.push(pts[i]); } u.push(pts.at(-1)); const c = cellOf.get(keyOf(...pts[0])); if (c) { (c.lw ||= []).push(pack(u)); nLane++; mLane += pts.length * 0.7; } };
    const end = () => {
      const r = run; run = []; if (r.length < 3) return; const len = r.length * 0.7, n = len > 6 ? Math.max(1, Math.round(len / 17)) : 0; let from = 0;
      for (let g = 0; g < n; g++) {      // a gate about every 17 m, where there is a yard behind it
        const want = Math.round((g + 0.5) * r.length / n), ok = (i) => i >= from + 3 && i < r.length - 3 && [1, 2.2, 3.4].every(d => !built(r[i][0] + r[i][2] * d, r[i][1] + r[i][3] * d)), i = [0, 1, -1, 2, -2, 3, -3, 4, -4, 6, -6].map(d => want + d).find(ok); if (i === undefined) continue;
        const [x, z, nx, nz] = r[i], c = cellOf.get(keyOf(x, z)); if (!c) continue; (c.gt ||= []).push([Math.round(x * 10), Math.round(z * 10), Math.round(nx * 100), Math.round(nz * 100)]); gates.add(x - 3, x + 3, z - 3, z + 3, [x, z]); nGate++;
        const cutAt = (k) => { const a = r[k], b = r[i], l = Math.hypot(a[0] - b[0], a[1] - b[1]) || 1, t = 1.02 / l; return [b[0] + (a[0] - b[0]) * t, b[1] + (a[1] - b[1]) * t]; }; line([...r.slice(from, i - 1), cutAt(i - 2)]); r[i + 1] = [...cutAt(i + 2), 0, 0]; from = i + 1;
      }
      line(r.slice(from));
    };
    for (let q = 1.6; q < L - 1.6; q += 0.7) {
      const e = edge(q), [x, z, nx, nz] = e, at = (d) => [x + nx * d, z + nz * d];
      if ([-0.1, 0.4, 0.9, 1.4].some(d => built(...at(d))) || toRoad(x, z, st.own) < 0.7 || toRoad(x, z) < off - st.w / 2 - 0.06 || hitPoly(NO, x, z) || hitPoly(FI, ...at(2)) || wet(x, z) || ![3, 5, 7, 9, 11, 13, 15, 17, 19].some(d => built(...at(d)))) { end(); continue; }
      run.push(e);
    }
    end();
  }
}
// trees in the yards: areca palms, bananas, longans and jackfruit trees (kinds chosen by chance, only where the map shows neither house nor lane)
for (const [k, c] of cellOf) {
  const [cx, cz] = k.split(',').map(Number); if (ENDS || !c.buildings.some(b => b.v)) continue;
  for (let i = 0; i < 38; i++) for (let j = 0; j < 38; j++) {
    const x = cx * CELL + (i + 0.15 + hash(i + cx * 40, j + cz * 40) * 0.7) * CELL / 38, z = cz * CELL + (j + 0.15 + hash(j + cz * 40, i - cx * 40) * 0.7) * CELL / 38, a = hash(x, z), b = hash(z, x); if (a > 0.78 || !inOld(x, z)) continue;
    const small = b < 0.42, R = small ? 0.8 : 1.7; if (built(x, z) || hitPoly(NO, x, z) || hitPoly(FI, x, z) || wet(x, z) || toRoad(x, z) < R + 0.4 || gates.at(x, z).some(g => Math.hypot(g[0] - x, g[1] - z) < 2.6)) continue;
    if ([0, 1, 2, 3, 4, 5, 6, 7].some(q => built(x + Math.cos(q * 0.785) * R, z + Math.sin(q * 0.785) * R))) continue;
    (c.vt ||= []).push([Math.round(x * 10), Math.round(z * 10), Math.round((small ? 0.8 + a * 0.5 : 0.45 + a * 0.75) * 100) / 100, b < 0.16 ? 'cau' : b < 0.42 ? 'chuoi' : b < 0.8 ? 'sau' : b < 0.93 ? 'xacu' : 'tre']); nTree++;
  }
}
// streets that run on into the next cell (they are cut at a corner, up to 12 m further on) or along its edge
let nNear = 0;
for (const [k, c] of cellOf) for (const r of c.roads) if (r.k === 'r') for (let i = 1; i < r.p.length; i++) {
  const a = r.p[i - 1], b = r.p[i], l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1, nx = -(b[1] - a[1]) / l * r.w / 2, nz = (b[0] - a[0]) / l * r.w / 2, n = Math.ceil(l / 20), to = new Set();
  for (let j = 0; j <= n; j++) for (const o of [-1, 0, 1]) { const x = (a[0] + (b[0] - a[0]) * j / n) / 10 + nx * o, z = (a[1] + (b[1] - a[1]) * j / n) / 10 + nz * o; to.add(keyOf(x, z)); if (r.w >= 5) for (const [u, v] of [[4, 0], [-4, 0], [0, 4], [0, -4]]) to.add(keyOf(x + u, z + v)); }
  to.delete(k); for (const q of to) { const e = cellOf.get(q); if (e) { (e.nr ||= []).push([Math.round(r.w * 10), r.o ? 1 : 0, ...a, ...b]); nNear++; } }
}
for (const [k, c] of cellOf) for (const q of c.clear || []) { const to = new Set(), X = q.map(p => p[0] / 10), Z = q.map(p => p[1] / 10); for (const x of [Math.min(...X) - 6, Math.max(...X) + 6]) for (const z of [Math.min(...Z) - 6, Math.max(...Z) + 6]) to.add(keyOf(x, z)); to.delete(k); for (const n of to) if (cellOf.has(n)) (cellOf.get(n).nc ||= []).push(q); }
console.log(`ends of streets given to the next cell ${nNear}`);
console.log(`old village: streets beside it with their first plots ${(mVil / 1000).toFixed(1)} km (each side counted), walls ${nLane} (${(mLane / 1000).toFixed(1)} km), gates ${nGate}, trees ${nTree}`);
files.forEach((f, i) => fs.writeFileSync(D + '/' + f, JSON.stringify(tiles[i])));
console.log(`streets ${streets.length}, new houses ${nH} in ${nRow} rows (${nTight} plots left empty before mapped houses), low walls ${nWall} (${(mWall / 1000).toFixed(0)} km), military shapes kept free ${nMil}, data ${(files.reduce((a, f) => a + fs.statSync(D + '/' + f).size, 0) / 1048576).toFixed(1)} MB, biggest file ${Math.max(...files.map(f => fs.statSync(D + '/' + f).size / 1024)).toFixed(0)} KB`);
const top = [...cellOf].map(([k, c]) => [(c.fill || []).reduce((a, r) => a + r.p.length / 2 - 1 - (r.g & 1) - (r.g >> 1), 0), k, c.buildings.length]).sort((a, b) => b[0] - a[0]); console.log('most new houses in a cell', top.slice(0, 5).map(t => t.join('/')).join(' '), 'average', (nH / top.length).toFixed(0));
