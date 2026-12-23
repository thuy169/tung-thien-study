// Turns raw OpenStreetMap data (Overpass "out geom" JSON, any number of files) into the map of the whole Sơn Tây
// area that the game loads piece by piece, in the SAME coordinates as the school (x/z metres, the school's axes:
// the game's "north" is 38.7° east of true north).
//   node tools/bake-region.mjs <folder with raw *.json> <client/data/region>
// Output: index.json (overview for the big map, places to travel to) and one file per 1800 m tile holding its
// 300 m cells. Coordinates ×10 (integers) in the cells, whole metres in the index.
// Map data © OpenStreetMap contributors (ODbL). Military areas are left empty on purpose.
import fs from 'node:fs';
import { lonLatToWorld, enToWorld, NORTH } from '../client/js/geo.js';
import { keyhole, shoreWoods } from './lake-shore.mjs';
import { LAKE, POND_W, PLOT } from '../client/js/schoollake.js';
import { EAST, EAST_W } from '../client/js/roads.js';
// The square of 600 x 600 m round the school: OpenStreetMap knows little of it and is up to 9 m off, so that its houses, lanes and ground were read off the
// satellite picture and from Street View by eye (numbers only); outside the square the map is OpenStreetMap's.
const VIC = JSON.parse(fs.readFileSync(new URL('./school-vicinity.json', import.meta.url), 'utf8'));
const [dir, out] = process.argv.slice(2);
const ROT = NORTH;
const CELL = 300, TILE = 6, CAMPUS = 300;
const area = (r) => { let a = 0; for (let i = 0; i < r.length; i++) { const p = r[i], n = r[(i + 1) % r.length]; a += p[0] * n[1] - n[0] * p[1]; } return a / 2; };
const cen = (r) => r.reduce((s, p) => [s[0] + p[0] / r.length, s[1] + p[1] / r.length], [0, 0]);
const areaCen = (r) => { let a = 0, x = 0, z = 0; for (let i = 0; i < r.length; i++) { const p = r[i], n = r[(i + 1) % r.length], k = p[0] * n[1] - n[0] * p[1]; a += k; x += (p[0] + n[0]) * k; z += (p[1] + n[1]) * k; } return [x / (3 * a), z / (3 * a)]; };
const [CX, CZ] = enToWorld(0, 0);
const P = (g) => lonLatToWorld(g.lon, g.lat);
const q = (p) => [Math.round(p[0] * 10), Math.round(p[1] * 10)], q1 = (p) => [Math.round(p[0]), Math.round(p[1])];
const inPoly = (p, r) => { let c = false; for (let i = 0, j = r.length - 1; i < r.length; j = i++) { const a = r[i], b = r[j]; if ((a[1] > p[1]) !== (b[1] > p[1]) && p[0] < (b[0] - a[0]) * (p[1] - a[1]) / (b[1] - a[1]) + a[0]) c = !c; } return c; };
const segDist = (p, a, b) => { const dx = b[0] - a[0], dz = b[1] - a[1], L = dx * dx + dz * dz || 1, t = Math.max(0, Math.min(1, ((p[0] - a[0]) * dx + (p[1] - a[1]) * dz) / L)); return Math.hypot(p[0] - a[0] - dx * t, p[1] - a[1] - dz * t); };
const bbox = (r) => { let x0 = 1e9, x1 = -1e9, z0 = 1e9, z1 = -1e9; for (const p of r) { x0 = Math.min(x0, p[0]); x1 = Math.max(x1, p[0]); z0 = Math.min(z0, p[1]); z1 = Math.max(z1, p[1]); } return [x0, x1, z0, z1]; };
function simplify(r, tol = 0.18, minLen = 0.4) {
  let ch = true;
  while (ch && r.length > 3) { ch = false; for (let i = 0; i < r.length && r.length > 3; i++) { const a = r[(i + r.length - 1) % r.length], b = r[i], c = r[(i + 1) % r.length]; if (Math.hypot(b[0] - a[0], b[1] - a[1]) < minLen || segDist(b, a, c) < tol) { r.splice(i, 1); ch = true; i--; } } }
  return r;
}
function thin(line, tol) {   // Douglas–Peucker for open lines
  if (line.length < 3) return line; let best = 0, bi = 0; const a = line[0], b = line.at(-1);
  for (let i = 1; i < line.length - 1; i++) { const d = segDist(line[i], a, b); if (d > best) { best = d; bi = i; } }
  if (best < tol) return [a, b]; return thin(line.slice(0, bi + 1), tol).slice(0, -1).concat(thin(line.slice(bi), tol));
}
const same = (a, b) => a.lat === b.lat && a.lon === b.lon;
function stitch(ways) {
  const segs = ways.map(w => w.slice()), rings = [];
  while (segs.length) {
    let cur = segs.pop(), grown = true;
    while (grown && !(cur.length > 3 && same(cur[0], cur.at(-1)))) {
      grown = false; const a = cur[0], b = cur.at(-1);
      for (let i = 0; i < segs.length; i++) { const s = segs[i];
        if (same(s[0], b)) cur = cur.concat(s.slice(1)); else if (same(s.at(-1), b)) cur = cur.concat(s.slice(0, -1).reverse());
        else if (same(s.at(-1), a)) cur = s.slice(0, -1).concat(cur); else if (same(s[0], a)) cur = s.slice(1).reverse().concat(cur); else continue;
        segs.splice(i, 1); grown = true; break; }
    }
    if (cur.length > 3 && same(cur[0], cur.at(-1))) rings.push(cur);
  }
  return rings;
}
const geoms = (e) => e.geometry ? (e.geometry.length > 3 && same(e.geometry[0], e.geometry.at(-1)) ? [e.geometry] : []) : stitch((e.members || []).filter(m => m.geometry && m.role !== 'inner').map(m => m.geometry));
const ring = (g) => { const r = g.map(P); r.pop(); return r; };
/** The holes of an area (islands, clearings) that lie in its outer line r. */
const holes = (e, r, tol, minLen, least = 12) => e.geometry ? [] : stitch(e.members.filter(m => m.geometry && m.role === 'inner').map(m => m.geometry)).map(g => simplify(ring(g), tol, minLen)).filter(h => h.length > 2 && Math.abs(area(h)) > least && inPoly(areaCen(h), r));

// ---- load, drop duplicates (tiles overlap)
const seen = new Set(), els = [];
for (const f of fs.readdirSync(dir).filter(f => f.endsWith('.json'))) for (const e of JSON.parse(fs.readFileSync(dir + '/' + f, 'utf8'))) { const k = e.type[0] + e.id; if (!seen.has(k)) { seen.add(k); els.push(e); } }
console.log('elements', els.length, 'plot centre', CX.toFixed(1), CZ.toFixed(1));

const mil = [], castle = [];
for (const e of els) { const t = e.tags || {}; if (t.landuse === 'military' || t.military) for (const g of geoms(e)) { const r = ring(g); mil.push({ r, b: bbox(r) }); } if (t.historic === 'castle' && e.geometry) castle.push(ring(e.geometry)); }
const banned = (p) => mil.some(m => p[0] >= m.b[0] && p[0] <= m.b[1] && p[1] >= m.b[2] && p[1] <= m.b[3] && inPoly(p, m.r));
const inCastle = (p) => castle.some(r => inPoly(p, r));
const inCampus = (p) => Math.abs(p[0]) < CAMPUS && Math.abs(p[1]) < CAMPUS;

// ---- roads
const WIDTH = { motorway: 16, trunk: 15, primary: 13, secondary: 11, tertiary: 9, trunk_link: 8, secondary_link: 8, primary_link: 8, tertiary_link: 7, unclassified: 6.5, residential: 5.5, living_street: 4.5, service: 3.6, pedestrian: 5, track: 3, path: 2, footway: 2.2, steps: 2.2 };
const MAJOR = { motorway: 1, trunk: 1, primary: 1, secondary: 2, tertiary: 3, trunk_link: 3, primary_link: 3, secondary_link: 3, tertiary_link: 3, unclassified: 4 };
const roads = [];
/** The parts of a line outside the school's square, cut exactly at its border. */
const outside = (pts) => {
  const out = []; let run = [];
  for (let i = 1; i < pts.length; i++) {
    const a = pts[i - 1], b = pts[i], at = (t) => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t]; let t0 = 0, t1 = 1;
    for (const x of [0, 1]) { const d = b[x] - a[x]; if (Math.abs(d) < 1e-9) { if (Math.abs(a[x]) >= CAMPUS) t1 = -1; continue; } const u = (-CAMPUS - a[x]) / d, v = (CAMPUS - a[x]) / d; t0 = Math.max(t0, Math.min(u, v)); t1 = Math.min(t1, Math.max(u, v)); }
    if (t1 - t0 < 1e-6) { if (!run.length) run = [a]; run.push(b); continue; }
    if (t0 > 0) { if (!run.length) run = [a]; run.push(at(t0)); } if (run.length > 1) out.push(run); run = t1 < 1 ? [at(t1), b] : [];
  }
  if (run.length > 1) out.push(run); return out;
};
let east = null;
for (const e of els) {
  const t = e.tags || {}; if (!t.highway || !WIDTH[t.highway] || !e.geometry || t.area === 'yes' || t.tunnel === 'yes') continue;
  const all = e.geometry.map(P); if (t.oneway === '-1') all.reverse(); if (e.id === 1204804442) east = t;
  // Main roads by their number of lanes. A divided road is mapped as two one-way carriageways: each is only its own half
  // (o: 1), and the planted median is worked out below. The national roads have two lanes: 1 + 1, or 2 on each side of a median.
  const main = /^(trunk|primary|secondary)$/.test(t.highway), one = main && (t.oneway === 'yes' || t.oneway === '-1'), lanes = parseInt(t.lanes) || 0;
  let w = Math.min(22, parseFloat(t.width) || WIDTH[t.highway]);
  if (one) w = t.highway === 'trunk' ? 7 : 3.5 * Math.min(3, Math.max(2, lanes)); else if (t.highway === 'trunk') w = lanes >= 4 ? 14 : 9;
  let run = []; const flush = () => { if (run.length > 1) roads.push({ n: t.name || '', k: ['footway', 'path', 'steps', 'pedestrian'].includes(t.highway) ? 'f' : 'r', w, p: run, m: MAJOR[t.highway] || 9, ref: t.ref || '', o: one ? 1 : 0 }); run = []; };
  for (const pts of outside(all)) { for (let i = 0; i < pts.length; i++) { if (i && banned([(pts[i][0] + pts[i - 1][0]) / 2, (pts[i][1] + pts[i - 1][1]) / 2])) { flush(); } run.push(pts[i]); } flush(); }
}
// inside the school's square: ĐT416 on the line of client/js/roads.js, the lanes as they were traced
roads.push({ n: east?.name || '', k: 'r', w: EAST_W, p: EAST, m: MAJOR[east?.highway] || 3, ref: east?.ref || '', o: 0, vic: 1, nv: 1 });      // nv: no pavement beside it
console.log('ĐT416 at the school:', east?.name, east?.highway, EAST_W, 'm');
for (const l of VIC.lanes) roads.push({ n: l.n, k: 'r', w: l.w, p: l.p, m: 9, ref: '', o: 0, vic: 1, s: l.s });

// ---- medians: the strip between two opposite one-way carriageways
const medians = [], OW = roads.filter(r => r.o);
{
  const opp = (x, z, ux, uz, self) => {      // the nearest opposite carriageway on the left-hand side: [distance, index]
    let best = null;
    OW.forEach((o, oi) => { if (o === self) return; for (let i = 0; i < o.p.length - 1; i++) { const a = o.p[i], b = o.p[i + 1], L = Math.hypot(b[0] - a[0], b[1] - a[1]); if (L < 0.1) continue; const vx = (b[0] - a[0]) / L, vz = (b[1] - a[1]) / L; if (vx * ux + vz * uz > -0.9) continue; const s = (x - a[0]) * vx + (z - a[1]) * vz; if (s < -0.5 || s > L + 0.5) continue; const qx = a[0] + vx * s - x, qz = a[1] + vz * s - z, d = Math.hypot(qx, qz); if (d > 24 || qx * uz - qz * ux < 0) continue; if (!best || d < best[0]) best = [d, oi]; } });
    return best;
  };
  const walk = (r, fn) => { for (let i = 0; i < r.p.length - 1; i++) { const a = r.p[i], b = r.p[i + 1], L = Math.hypot(b[0] - a[0], b[1] - a[1]); if (L < 0.1) continue; const ux = (b[0] - a[0]) / L, uz = (b[1] - a[1]) / L, n = Math.max(1, Math.round(L / 4)); for (let s = 0; s < n; s++) fn(a[0] + ux * L * s / n, a[1] + uz * L * s / n, ux, uz); fn(b[0], b[1], ux, uz); } };
  // a carriageway is never wider than half the distance to the other one (less the kerb of the median)
  const gaps = OW.map(r => { const g = []; walk(r, (x, z, ux, uz) => { const o = opp(x, z, ux, uz, r); if (o) g.push(o[0]); }); g.sort((a, b) => a - b); return g; });
  OW.forEach((r, i) => { const g = gaps[i]; if (g.length > 4) r.w = Math.max(5.5, Math.min(r.w, Math.floor((g[Math.floor(g.length * 0.2)] - 0.8) * 2) / 2)); });
  OW.forEach((r, ri) => {
    let run = [], ws = []; const flush = () => { if (run.length > 2) { ws.sort((a, b) => a - b); medians.push({ w: +ws[ws.length >> 1].toFixed(1), p: run }); } run = []; ws = []; };
    walk(r, (x, z, ux, uz) => { const o = opp(x, z, ux, uz, r); if (!o || o[1] < ri) { flush(); return; } const e = o[0] - r.w / 2 - OW[o[1]].w / 2; if (e < 0.4) { flush(); return; } const m = r.w / 2 + e / 2; if (ws.length && Math.abs(e - ws[0]) > 1.2) { const l = run.at(-1); flush(); run.push(l); } run.push([x + uz * m, z - ux * m]); ws.push(e); });
    flush();
  });
  console.log('one-way carriageways', OW.length, 'medians', medians.length, 'widths', [...new Set(OW.map(r => r.w))].join(' '));
}

// ---- buildings
const B = [];
for (const e of els) {
  const t = e.tags || {}; if (!t.building) continue;
  for (const g of geoms(e)) {
    let r = ring(g); if (r.length < 3) continue;
    const c = cen(r); if (inCampus(c) || banned(c) || inCastle(c)) continue;
    r = simplify(r); if (area(r) < 0) r.reverse();
    const A = Math.abs(area(r)); if (A < 9 || r.length < 3) continue;
    const kind = t.amenity === 'place_of_worship' ? (t.religion === 'christian' ? 'church' : 'temple') : (t.amenity || t.leisure || (t.building !== 'yes' ? t.building : ''));
    B.push({ r, c, A, lv: Math.round(parseFloat(t['building:levels']) || 0), h: parseFloat(t.height) || 0, n: t.name || '', kind });
  }
}
for (const [x, z, L, W, turn, lv, rt, rc, o = {}] of VIC.houses) {      // rt, rc: kind and colour of the roof; rw: colour of the walls; rg: height of the ground floor
  const a = turn * Math.PI / 180, c = Math.cos(a), s = Math.sin(a), r = [[-L, -W], [L, -W], [L, W], [-L, W]].map(([u, v]) => [x + (u * c - v * s) / 2, z + (u * s + v * c) / 2]); if (area(r) < 0) r.reverse();
  if (!inCampus([x, z]) && B.some(b => !b.rt && inPoly([x, z], b.r))) continue;      // over the border the map has it already
  B.push({ r, c: [x, z], A: L * W, lv, h: 0, n: o.n || '', kind: o.k || '', rt, rc, rw: o.c, rg: o.g });
}
// Some blocks are mapped twice: every house, and one outline round all of them. The outline is not one more house: it only tells where the yard is (cells: yard; the
// same test as blockOutlines in client/js/housebits.js). And a small house without any tag that lies wholly inside a bigger one is only a part of it.
const yards = [];
{
  const g = 60, M = new Map(); B.forEach((b, i) => { const c = b.r.reduce((s, p) => [s[0] + p[0] / b.r.length, s[1] + p[1] / b.r.length], [0, 0]); b.m = c; const k = Math.floor(c[0] / g) + ',' + Math.floor(c[1] / g); if (!M.has(k)) M.set(k, []); M.get(k).push(b); });
  const out = new Set(B.filter(b => { if (b.A < 150 || b.kind || b.lv || b.h) return false; const [x0, x1, z0, z1] = bbox(b.r); let n = 0, a = 0; for (let x = Math.floor(x0 / g); x <= Math.floor(x1 / g); x++) for (let z = Math.floor(z0 / g); z <= Math.floor(z1 / g); z++) for (const s of M.get(x + ',' + z) || []) if (s.A < b.A && inPoly(s.m, b.r)) { n++; a += s.A; } return n > 1 && a > b.A * 0.6; }));
  for (let i = B.length - 1; i >= 0; i--) if (out.has(B[i])) yards.push(...B.splice(i, 1));
  const covers = (b, s) => { const [x0, x1, z0, z1] = bbox(s.r); let n = 0, h = 0; for (let i = 0; i < 144; i++) { const p = [x0 + (x1 - x0) * (i % 12 + 0.5) / 12, z0 + (z1 - z0) * (Math.floor(i / 12) + 0.5) / 12]; if (inPoly(p, s.r)) { n++; if (inPoly(p, b.r)) h++; } } return n > 0 && h / n > 0.95; }, big = new Set(yards), part = new Set();
  for (const b of B) { const [x0, x1, z0, z1] = bbox(b.r); for (let x = Math.floor(x0 / g); x <= Math.floor(x1 / g); x++) for (let z = Math.floor(z0 / g); z <= Math.floor(z1 / g); z++) for (const s of M.get(x + ',' + z) || []) if (s.A < b.A && !big.has(s) && !s.kind && !s.lv && !s.h && !s.n && inPoly(s.m, b.r) && covers(b, s)) part.add(s); } for (let i = B.length - 1; i >= 0; i--) if (part.has(B[i])) B.splice(i, 1);
  console.log('outlines round houses that are mapped one by one:', yards.length, 'houses inside another one:', part.size);
}
const G = new Map(), gc = 20, key = (x, z) => Math.floor(x / gc) + ',' + Math.floor(z / gc);
B.forEach((b, i) => { const [x0, x1, z0, z1] = bbox(b.r); for (let x = Math.floor(x0 / gc); x <= Math.floor(x1 / gc); x++) for (let z = Math.floor(z0 / gc); z <= Math.floor(z1 / gc); z++) { const k = x + ',' + z; if (!G.has(k)) G.set(k, []); G.get(k).push(i); } });
const hitB = (p, self) => (G.get(key(p[0], p[1])) || []).some(i => i !== self && inPoly(p, B[i].r));
const RG = new Map();
roads.forEach((rd, i) => { if (rd.k !== 'r') return; for (let j = 0; j < rd.p.length - 1; j++) { const a = rd.p[j], b = rd.p[j + 1], n = Math.ceil(Math.hypot(b[0] - a[0], b[1] - a[1]) / 10); for (let s = 0; s <= n; s++) { const k = key(a[0] + (b[0] - a[0]) * s / n, a[1] + (b[1] - a[1]) * s / n); if (!RG.has(k)) RG.set(k, new Set()); RG.get(k).add(i + ':' + j); } } });
const nearRoad = (p) => { let best = 99; for (const dx of [-1, 0, 1]) for (const dz of [-1, 0, 1]) for (const id of RG.get(key(p[0] + dx * gc, p[1] + dz * gc)) || []) { const [i, j] = id.split(':').map(Number), rd = roads[i]; best = Math.min(best, segDist(p, rd.p[j], rd.p[j + 1]) - rd.w / 2); } return best; };
B.forEach((b, bi) => {
  b.f = b.r.map((p, i) => {
    const n = b.r[(i + 1) % b.r.length], dx = n[0] - p[0], dz = n[1] - p[1], L = Math.hypot(dx, dz) || 1, nx = dz / L, nz = -dx / L, m = [(p[0] + n[0]) / 2, (p[1] + n[1]) / 2];
    if (hitB([m[0] + nx * 1.1, m[1] + nz * 1.1], bi)) return 0;
    for (const d of [2.5, 5, 8, 11, 14]) { const s = [m[0] + nx * d, m[1] + nz * d]; if (hitB(s, bi)) break; if (nearRoad(s) < 0.8) return 2; }
    return 1;
  });
  if (!b.f.includes(2)) { let best = -1, bd = 40; b.f.forEach((f, i) => { if (f !== 1) return; const p = b.r[i], n = b.r[(i + 1) % b.r.length], d = nearRoad([(p[0] + n[0]) / 2, (p[1] + n[1]) / 2]); if (d < bd) { bd = d; best = i; } }); if (best >= 0) b.f[best] = 3; }
});

// ---- cells
const cells = new Map();
const cell = (cx, cz) => { const k = cx + ',' + cz; if (!cells.has(k)) cells.set(k, { roads: [], buildings: [], water: [], rivers: [], green: [], plaza: [], labels: [] }); return cells.get(k); };
const ck = (p) => [Math.floor(p[0] / CELL), Math.floor(p[1] / CELL)];
const campusCell = (cx, cz) => (cx === 0 || cx === -1) && (cz === 0 || cz === -1);
let X0 = 1e9, X1 = -1e9, Z0 = 1e9, Z1 = -1e9;
for (const b of B) { const [cx, cz] = ck(b.c); X0 = Math.min(X0, cx); X1 = Math.max(X1, cx); Z0 = Math.min(Z0, cz); Z1 = Math.max(Z1, cz); }
function splitLine(pts, emit) {   // cut a line into the cells it runs through
  const d = [pts[0]]; for (let i = 1; i < pts.length; i++) { const a = pts[i - 1], b = pts[i], n = Math.max(1, Math.ceil(Math.hypot(b[0] - a[0], b[1] - a[1]) / 25)); for (let s = 1; s <= n; s++) d.push([a[0] + (b[0] - a[0]) * s / n, a[1] + (b[1] - a[1]) * s / n]); }
  let run = [d[0]], cur = null;
  for (let i = 1; i < d.length; i++) { const k = ck([(d[i][0] + d[i - 1][0]) / 2, (d[i][1] + d[i - 1][1]) / 2]); if (cur && (k[0] !== cur[0] || k[1] !== cur[1])) { emit(cur, run); run = [d[i - 1]]; } cur = k; run.push(d[i]); }
  if (cur && run.length > 1) emit(cur, run);
}
const inRange = (k) => k[0] >= X0 - 1 && k[0] <= X1 + 1 && k[1] >= Z0 - 1 && k[1] <= Z1 + 1 && !campusCell(k[0], k[1]);
for (const r of roads) splitLine(r.p, (k, run) => { if (inRange(k) || (r.vic && campusCell(...k))) cell(k[0], k[1]).roads.push({ n: r.n, k: r.k, w: r.w, ...(r.o ? { o: 1 } : {}), ...(r.s ? { s: r.s } : {}), ...(r.nv ? { nv: 1 } : {}), p: thin(run, 0.05).map(q) }); });
for (const m of medians) splitLine(m.p, (k, run) => { if (inRange(k)) (cell(k[0], k[1]).med ||= []).push({ w: m.w, p: thin(run, 0.08).map(q) }); });
// the old villages of Đường Lâm (laterite walls, low tiled roofs): houses near their communal houses are marked
const OLD = [[21.15848, 105.47047, 420], [21.16164, 105.46812, 380], [21.1553, 105.4745, 300]].map(([lat, lon, r]) => [...P({ lat, lon }), r]);
for (const b of B) { const k = ck(b.c); const o = { r: b.r.map(q), f: b.f.join('') }; if (OLD.some(v => Math.hypot(b.c[0] - v[0], b.c[1] - v[1]) < v[2])) o.v = 1; if (b.lv) o.lv = b.lv; if (b.h) o.h = b.h; if (b.n) o.n = b.n; if (b.kind) o.k = b.kind; for (const x of ['rt', 'rc', 'rw', 'rg']) if (b[x]) o[x] = b[x]; cell(k[0], k[1]).buildings.push(o); }
for (const y of yards) { const k = ck(y.c); (cell(k[0], k[1]).yard ||= []).push(y.r.map(q)); }
function clip(r, x0, x1, z0, z1) {   // Sutherland–Hodgman against a rectangle
  for (const [ax, v, sg] of [[0, x0, 1], [0, x1, -1], [1, z0, 1], [1, z1, -1]]) {
    const o = []; if (!r.length) break;
    for (let i = 0; i < r.length; i++) { const a = r[i], b = r[(i + 1) % r.length], ia = (a[ax] - v) * sg >= 0, ib = (b[ax] - v) * sg >= 0; if (ia) o.push(a); if (ia !== ib) { const t = (v - a[ax]) / (b[ax] - a[ax]); o.push([a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t]); } }
    r = o;
  }
  return r;
}
function putPoly(r, emit, far = 1) {      // far: how many cells beyond the last house
  const [x0, x1, z0, z1] = bbox(r);
  for (let cx = Math.max(X0 - far, Math.floor(x0 / CELL)); cx <= Math.min(X1 + far, Math.floor(x1 / CELL)); cx++) for (let cz = Math.max(Z0 - far, Math.floor(z0 / CELL)); cz <= Math.min(Z1 + far, Math.floor(z1 / CELL)); cz++) {
    if (campusCell(cx, cz)) continue;
    const c = clip(r, cx * CELL, cx * CELL + CELL, cz * CELL, cz * CELL + CELL); if (c.length < 3 || Math.abs(area(c)) < 6) continue;
    if (cx >= -2 && cx <= 0 && cz === 1 && emit.dry) { for (const p of minus(triangles(c), WET)) emit(cell(cx, cz), p.map(q)); continue; }      // nothing of the land lies on the lake beside the school
    emit(cell(cx, cz), simplify(c, 0.1, 0.3).map(q));
  }
}
/** Ear clipping; every triangle turns the same way. */
function triangles(r) {
  const p = area(r) < 0 ? r.slice().reverse() : r.slice(), out = [], X = (a, b, c) => (b[0] - a[0]) * (c[1] - a[1]) - (b[1] - a[1]) * (c[0] - a[0]);
  for (let guard = 0; p.length > 3 && guard < 4000; guard++) { let done = false; for (let i = 0; i < p.length && !done; i++) { const a = p[(i + p.length - 1) % p.length], b = p[i], c = p[(i + 1) % p.length], k = X(a, b, c); if (k < -1e-9) continue; if (k > 1e-9 && p.some(v => v !== a && v !== b && v !== c && X(a, b, v) > 1e-9 && X(b, c, v) > 1e-9 && X(c, a, v) > 1e-9)) continue; if (k > 1e-6) out.push([a, b, c]); p.splice(i, 1); done = true; } if (!done) break; }
  if (p.length === 3) out.push(p); return out;
}
/** Convex pieces less other convex pieces (both turning the same way): convex pieces again. */
function minus(list, holes) {
  const HB = holes.map(h => [h, bbox(h)]), side = (r, a, b, s) => { const d = (p) => ((b[0] - a[0]) * (p[1] - a[1]) - (b[1] - a[1]) * (p[0] - a[0])) * s, o = []; for (let i = 0; i < r.length; i++) { const p = r[i], n = r[(i + 1) % r.length], u = d(p), v = d(n); if (u >= 0) o.push(p); if ((u >= 0) !== (v >= 0)) { const t = u / (u - v); o.push([p[0] + (n[0] - p[0]) * t, p[1] + (n[1] - p[1]) * t]); } } return o; };
  for (const [h, b] of HB) list = list.flatMap(p => { const c = bbox(p); if (c[0] > b[1] || c[1] < b[0] || c[2] > b[3] || c[3] < b[2]) return [p]; let core = p; for (let i = 0; i < h.length && core.length > 2; i++) core = side(core, h[i], h[(i + 1) % h.length], 1); if (core.length < 3 || Math.abs(area(core)) < 0.05) return [p]; const out = []; let rest = p; for (let i = 0; i < h.length; i++) { const a = h[i], e = h[(i + 1) % h.length], o = side(rest, a, e, -1); if (o.length > 2 && Math.abs(area(o)) > 0.3) out.push(o); rest = side(rest, a, e, 1); if (rest.length < 3) break; } return out; });
  return list;
}
const WET = [LAKE, POND_W].flatMap(triangles);
const over = { roads: [], water: [], rivers: [], labels: [] };
let nW = 0, nG = 0;
// Water goes on beyond the last cells of the map, so that nobody standing at its shore sees it end in a straight line: 600 m further, Hồ Đồng Mô as a whole.
const SEA = 3, WOODED = [16094562], lakes = [], golf = [], dams = [], reaches = (r) => { const [x0, x1, z0, z1] = bbox(r); return x1 > (X0 - SEA) * CELL && x0 < (X1 + SEA + 1) * CELL && z1 > (Z0 - SEA) * CELL && z0 < (Z1 + SEA + 1) * CELL; };
/** The point of a lake that lies furthest from every shore: there its name is written. */
const middle = (r) => { const [x0, x1, z0, z1] = bbox(r), n = 44; let best = r[0], bd = 0; for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) { const p = [x0 + (x1 - x0) * (i + 0.5) / n, z0 + (z1 - z0) * (j + 0.5) / n]; if (!inPoly(p, r)) continue; let d = 1e9; for (let k = 0; k < r.length && d > bd; k++) d = Math.min(d, segDist(p, r[k], r[(k + 1) % r.length])); if (d > bd) { bd = d; best = p; } } return best; };
for (const e of els) {
  const t = e.tags || {};
  if (t.name && !t.highway && (t.amenity || t.leisure || t.historic || t.tourism || t.building || t.place) && t.name !== 'Giếng Ngọc') {
    const c = e.geometry ? cen(e.geometry.map(P)) : e.lat ? P(e) : null;
    if (c && !banned(c) && !inCampus(c)) {
      const kd = t.place || t.historic || t.tourism || t.amenity || t.leisure || 'building';
      if (!t.place) { const k = ck(c); if (inRange(k)) cell(k[0], k[1]).labels.push({ n: t.name, p: q(c), k: kd }); }
      if (t.place || t.historic || t.tourism || ['place_of_worship', 'marketplace', 'townhall', 'hospital', 'university', 'college'].includes(t.amenity)) over.labels.push({ n: t.name, p: q1(c), k: kd });
    }
  }
  if (t.building || t.highway && t.area !== 'yes' || e.id === 1584781571) continue;      // way 1584781571: the lake beside the school as a machine saw it, across street and houses; its real banks are in client/js/schoollake.js
  if (t.waterway === 'dam') { for (const g of geoms(e)) { const r = simplify(ring(g)); dams.push(r); putPoly(r, (cl, r) => cl.green.push({ k: 'd', r })); } continue; }      // a grass bank without trees and houses
  const isWater = t.natural === 'water' || t.landuse === 'reservoir' || t.landuse === 'basin';
  const isGreen = t.leisure === 'park' || t.leisure === 'pitch' || t.leisure === 'stadium' || t.natural === 'wood' || ['forest', 'grass', 'meadow', 'flowerbed', 'farmland', 'orchard', 'cemetery'].includes(t.landuse);
  const isPlaza = t.highway && t.area === 'yes';
  if (!isWater && !isGreen && !isPlaza) continue;
  for (const g of geoms(e)) {
    const r0 = simplify(ring(g)); if (r0.length < 3) continue; const c = cen(r0);
    if ((inCastle(c) && t.leisure !== 'park') || (r0.length < 40 && banned(c))) continue;
    const h = holes(e, r0, 0.18, 0.4), r1 = h.length ? keyhole(r0, h) : r0;
    if (isWater) {
      const lake = /^(lake|reservoir)$/.test(t.water) && Math.abs(area(r0)) > 1e5; if (!reaches(r0)) continue; nW++; putPoly(r1, (cl, r) => cl.water.push(r), WOODED.includes(e.id) ? 99 : SEA); if (t.golf) golf.push(r0);
      if (Math.abs(area(r0)) > 1500) { const o = simplify(r0.slice(), 4, 6), i = holes(e, r0, 4, 6, 1500); over.water.push((i.length ? keyhole(o, i) : o).map(q1)); }
      if (lake && t.name) { const p = middle(r1), k = ck(p); over.labels.push({ n: t.name, p: q1(p), k: 'lake' }); if (inRange(k)) cell(k[0], k[1]).labels.push({ n: t.name, p: q(p), k: 'lake' }); lakes.push({ id: e.id, name: t.name, o: r0, h }); }
    } else if (isPlaza) putPoly(r1, (cl, r) => cl.plaza.push(r));
    else { nG++; const k = t.leisure === 'pitch' || t.leisure === 'stadium' ? 'p' : t.natural === 'wood' || t.landuse === 'forest' || t.landuse === 'orchard' ? 'w' : t.landuse === 'farmland' ? 'f' : 'g'; putPoly(r1, Object.assign((cl, r) => cl.green.push({ k, r }), { dry: 1 })); }
  }
}
// the canal of the school's square was traced, the line of the map lies up to 12 m beside it: outside, its first 120 m lead over from the traced mouth
const MOUTH = VIC.ground.filter(g => g.k === 'water').flatMap(g => g.p.flatMap((a, i) => { const b = g.p[(i + 1) % g.p.length]; return [0, 1].some(x => Math.abs(a[x]) === CAMPUS && a[x] === b[x]) ? [[(a[0] + b[0]) / 2, (a[1] + b[1]) / 2]] : []; }));
const led = (run) => { for (const back of [0, 1]) { const r = back ? run.slice().reverse() : run; const m = MOUTH.find(q => Math.hypot(q[0] - r[0][0], q[1] - r[0][1]) < 15); if (!m || !r[0].some(v => Math.abs(Math.abs(v) - CAMPUS) < 1e-6)) continue; const d = [m[0] - r[0][0], m[1] - r[0][1]]; let s = 0; r.forEach((p, i) => { if (i) s += Math.hypot(p[0] - r[i - 1][0], p[1] - r[i - 1][1]); const k = Math.max(0, 1 - s / 120); p.to = [p[0] + d[0] * k, p[1] + d[1] * k]; }); for (const p of r) { if (p.to) [p[0], p[1]] = p.to; delete p.to; } const x = Math.abs(Math.abs(m[0]) - CAMPUS) < 1e-6 ? 0 : 1, step = [...m]; step[x] += Math.sign(m[x]) * 7; run.splice(back ? run.length - 1 : 1, 0, step); } return run; };      // step: it meets the border square, so that both ends fit
for (const e of els) {
  const t = e.tags || {}; if (!t.waterway || t.waterway === 'dam' || !e.geometry || t.tunnel) continue;
  const w = t.waterway === 'river' ? 16 : t.waterway === 'canal' ? 6 : 3, pts = e.geometry.map(P);
  for (const part of outside(pts)) splitLine(led(part.map(p => [...p])), (k, run) => { if (inRange(k)) cell(k[0], k[1]).rivers.push({ w, p: thin(run, 0.1).map(q) }); });
  if (w >= 6) over.rivers.push({ w, p: thin(pts, 4).map(q1) });
}
// ---- what covers the ground in the school's square. A piece lies on top of those before it: these are cut, so that no two layers fight for one place.
{
  const put = (r, emit) => { const [x0, x1, z0, z1] = bbox(r); for (let cx = Math.floor(x0 / CELL); cx <= Math.floor(x1 / CELL); cx++) for (let cz = Math.floor(z0 / CELL); cz <= Math.floor(z1 / CELL); cz++) if (campusCell(cx, cz)) { const c = clip(r, cx * CELL, cx * CELL + CELL, cz * CELL, cz * CELL + CELL); if (c.length > 2 && Math.abs(area(c)) > 1) emit(cell(cx, cz), c.map(q)); } };
  const T = VIC.ground.map(g => ({ k: g.k, s: g.s, t: triangles(g.p) })), own = [...WET, ...triangles(PLOT)]; let n = 0;
  VIC.ground.forEach((g, i) => {
    if (g.k === 'water') { put(g.p, (c, r) => c.water.push(r)); if (Math.abs(area(g.p)) > 900) over.water.push(g.p.map(q1)); return; }
    if (g.k === 'f') { put(g.p, (c, r) => c.green.push({ k: 'f', r })); return; }
    for (const p of minus(T[i].t, [...own, ...T.slice(i + 1).filter(o => (o.k !== g.k || g.k === 'c' || g.k === 'e') && o.k !== 'f').flatMap(o => o.t)])) put(p, (c, r) => { n++; c.green.push({ k: g.k, r, ...(g.s ? { s: g.s } : {}), ...(g.t ? { t: g.t } : {}) }); });
  });
  for (const r of VIC.water) { put(r, (c, r) => c.water.push(r)); over.water.push(r.map(q1)); }
  putPoly(POND_W, (c, r) => c.water.push(r)); over.water.push(POND_W.map(q1), LAKE.map(q1));
  for (const [x, z, r, kind] of VIC.trees) { const k = ck([x, z]); if (campusCell(...k)) (cell(...k).tr ||= []).push([Math.round(x * 10), Math.round(z * 10), r, ...(kind ? [kind] : [])]); }
  for (const [x, z, a] of VIC.lamps) { const k = ck([x, z]); if (campusCell(...k)) (cell(...k).lp ||= []).push([Math.round(x * 10), Math.round(z * 10), a]); }
  for (const w of VIC.walls) splitLine(w.p, (k, run) => { if (campusCell(...k)) (cell(...k).tw ||= []).push([w.h, w.c || 0, ...thin(run, 0.05).map(q)]); });
  for (const l of VIC.labels) { const k = ck(l.p); cell(...k).labels.push({ n: l.n, p: q(l.p), k: l.k }); over.labels.push({ n: l.n, p: q1(l.p), k: l.k }); }
  for (const cx of [-1, 0]) for (const cz of [-1, 0]) cell(cx, cz).vic = 1;
  console.log('school square: houses', VIC.houses.length, 'lanes', VIC.lanes.length, 'ground', VIC.ground.length, 'in', n, 'pieces');
}
// ---- the land round Hồ Đồng Mô. The raw data end north of it (they were fetched for lat ≥ 21.0934), so that nothing is known of what grows there: ASSUMED is
// a wooded shore with gaps, wooded islands, and open grass with single trees round the water hazards of the golf course. Streets, houses, fields and the dam that are
// mapped keep free of it; when real data for the shore are fetched, take the lake out of WOODED.
for (const l of lakes) if (WOODED.includes(l.id)) {
  const b = bbox(l.o), near = (r) => { const c = bbox(r); return c[0] < b[1] + 150 && c[1] > b[0] - 150 && c[2] < b[3] + 150 && c[3] > b[2] - 150; }, full = []; for (const r of dams) if (near(r)) full.push({ r, off: 7 }); for (const m of mil) if (near(m.r)) full.push({ r: m.r, off: 5 }); for (const x of B) if (near(x.r)) full.push({ r: x.r, off: 12 });
  for (const e of els) { const t = e.tags || {}; if (e.id === l.id || t.golf || !(t.natural === 'water' || t.natural === 'wood' || t.leisure === 'park' || ['farmland', 'forest', 'orchard', 'grass', 'meadow', 'cemetery', 'reservoir', 'basin'].includes(t.landuse))) continue; for (const g of geoms(e)) { const r = simplify(ring(g), 1, 2); if (near(r)) { const h = holes(e, r, 1, 2); full.push({ r: h.length ? keyhole(r, h) : r, off: t.natural === 'water' ? 4 : 2 }); } } }
  const S = shoreWoods(l, { keep: roads.filter(r => near(r.p)).map(r => ({ p: r.p, off: r.w / 2 + (r.w >= 7 ? 30 : 6) })), full, golf: golf.filter(near), simplify });
  for (const r of S.wood) putPoly(r, (cl, r) => cl.green.push({ k: 'w', r }), 99); for (const r of S.lawn) putPoly(r, (cl, r) => cl.green.push({ k: 'g', r }), 99); for (const r of l.h) putPoly(r, (cl, r) => cl.green.push({ k: 'w', r }), 99);
  (over.areas ||= []).push([l.name, S.band.map(q1)]); console.log(`${l.name}: ${(Math.abs(area(l.o)) / 1e6).toFixed(2)} km², islands ${l.h.length}, assumed woods ${S.wood.length} (${(S.wood.reduce((a, r) => a + Math.abs(area(r)), 0) / 1e4).toFixed(0)} ha with their part under the water), lawns ${S.lawn.length}`);
}
for (const r of roads) if (r.m <= 4 && r.k === 'r') over.roads.push({ n: r.n || r.ref, m: r.m, p: thin(r.p, 3).map(q1) });

// ---- places to travel to: looked up in the map data by name; a spot on the nearest street is used
const WANT = JSON.parse(fs.readFileSync(new URL('./region-places.json', import.meta.url), 'utf8'));
const places = [];
const roadPts = []; for (const r of roads) if (r.k === 'r' && r.w >= 3.6) for (let i = 0; i < r.p.length - 1; i++) roadPts.push([r.p[i], r.p[i + 1]]);
for (const wnt of WANT) {
  let c = null, found = '';
  if (wnt.match) { const re = new RegExp(wnt.match, 'i'); for (const e of els) { const t = e.tags || {}; if (!t.name || t.highway || !re.test(t.name)) continue; const p = e.geometry ? cen(e.geometry.map(P)) : e.lat ? P(e) : e.members ? cen(e.members.filter(m => m.geometry).flatMap(m => m.geometry).map(P)) : null; if (p && (!wnt.near || Math.hypot(...P({ lat: wnt.near[0], lon: wnt.near[1] }).map((v, i) => v - p[i])) < 1500)) { c = p; found = t.name; break; } } }
  if (!c && wnt.at) c = P({ lat: wnt.at[0], lon: wnt.at[1] });
  if (!c) { console.log('place not found:', wnt.name); continue; }
  let best = null, bd = 260;
  for (const [a, b] of roadPts) { const dx = b[0] - a[0], dz = b[1] - a[1], L = dx * dx + dz * dz || 1, t = Math.max(0, Math.min(1, ((c[0] - a[0]) * dx + (c[1] - a[1]) * dz) / L)), p = [a[0] + dx * t, a[1] + dz * t], d = Math.hypot(p[0] - c[0], p[1] - c[1]); if (d < bd && !banned(p)) { bd = d; best = p; } }
  const s = best || c, yaw = best && bd > 3 ? Math.atan2(-(c[0] - s[0]), -(c[1] - s[1])) : 0;
  places.push({ name: wnt.name, x: +s[0].toFixed(1), z: +s[1].toFixed(1), yaw: +yaw.toFixed(2), group: wnt.group || '' });
  console.log('place', wnt.name, found ? `(«${found}»)` : '(theo toạ độ)', s.map(v => v.toFixed(0)).join(','), 'cách đường', bd.toFixed(0));
}

// ---- write
fs.mkdirSync(out, { recursive: true });
for (const f of fs.readdirSync(out)) if (/^r_.*\.json$/.test(f)) fs.unlinkSync(out + '/' + f);
const tiles = new Map();
for (const [k, c] of cells) { const [cx, cz] = k.split(',').map(Number); if (!c.roads.length && !c.buildings.length && !c.water.length && !c.rivers.length && !c.green.length && !c.plaza.length) continue; const tk = Math.floor(cx / TILE) + '_' + Math.floor(cz / TILE); if (!tiles.has(tk)) tiles.set(tk, {}); tiles.get(tk)[k] = c; }
let total = 0;
for (const [tk, t] of tiles) { const s = JSON.stringify(t); total += s.length; fs.writeFileSync(`${out}/r_${tk}.json`, s); }
const citadel = P({ lat: 21.139130699774267, lon: 105.50446885198836 });
const index = { credit: 'Dữ liệu bản đồ © OpenStreetMap contributors (ODbL)', cell: CELL, tile: TILE, rot: ROT, range: [X0 - 1, X1 + 1, Z0 - 1, Z1 + 1], tiles: [...tiles.keys()], citadel: { x: +citadel[0].toFixed(1), z: +citadel[1].toFixed(1) }, places, ...over };
fs.writeFileSync(out + '/index.json', JSON.stringify(index));
console.log(`roads ${roads.length}, buildings ${B.length}, water ${nW}, green ${nG}, military areas left empty ${mil.length}, cells ${cells.size}, tiles ${tiles.size}, ${(total / 1048576).toFixed(1)} MB + index ${(fs.statSync(out + '/index.json').size / 1024).toFixed(0)} KB`);
console.log('range', index.range.join(' '), 'citadel at', citadel.map(v => v.toFixed(0)).join(','), 'biggest tile', Math.max(...[...tiles.values()].map(t => JSON.stringify(t).length / 1024)).toFixed(0), 'KB');
