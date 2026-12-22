// Turns raw OpenStreetMap data (Overpass "out geom" JSON, any number of files) into the map of the whole Sơn Tây
// area that the game loads piece by piece, in the SAME coordinates as the school (x/z metres, the school's axes:
// the game's "north" is 38.7° east of true north).
//   node tools/bake-region.mjs <folder with raw *.json> <client/data/region>
// Output: index.json (overview for the big map, places to travel to) and one file per 1800 m tile holding its
// 300 m cells. Coordinates ×10 (integers) in the cells, whole metres in the index.
// Map data © OpenStreetMap contributors (ODbL). Military areas are left empty on purpose.
import fs from 'node:fs';
const [dir, out] = process.argv.slice(2);
const LAT0 = 21.109138, LON0 = 105.487021, ROT = 38.7 * Math.PI / 180, C = Math.cos(ROT), S = Math.sin(ROT);
const PLOT = [[-42.8, -68.6], [102.2, -68.0], [105.4, -62.2], [76.0, 60.2], [73.8, 68.1], [70.0, 77.5], [55.5, 98.2], [17.3, 94.2], [11.0, 129.8], [3.3, 129.7], [-2.9, 138.9], [-26.3, 131.4], [-46.4, 136.1], [-62.7, 142.1], [-74.5, 133.2], [-79.7, 120.6], [-74.8, 105.5], [-83.6, 94.4], [-92.5, 90.2], [-111.9, 95.8], [-120.2, 93.2], [-122.4, 86.1], [-123.9, 52.3], [-125.9, 23.2], [-119.7, 7.9], [-103.3, -6.7], [-60.4, -41.2], [-43.2, -56.8]];
const CELL = 300, TILE = 6, CAMPUS = 300;
const area = (r) => { let a = 0; for (let i = 0; i < r.length; i++) { const p = r[i], n = r[(i + 1) % r.length]; a += p[0] * n[1] - n[0] * p[1]; } return a / 2; };
const cen = (r) => r.reduce((s, p) => [s[0] + p[0] / r.length, s[1] + p[1] / r.length], [0, 0]);
const areaCen = (r) => { let a = 0, x = 0, z = 0; for (let i = 0; i < r.length; i++) { const p = r[i], n = r[(i + 1) % r.length], k = p[0] * n[1] - n[0] * p[1]; a += k; x += (p[0] + n[0]) * k; z += (p[1] + n[1]) * k; } return [x / (3 * a), z / (3 * a)]; };
const [CX, CZ] = areaCen(PLOT);
const kx = 111320 * Math.cos(LAT0 * Math.PI / 180), ky = 110750;
const P = (g) => { const e = (g.lon - LON0) * kx, n = (g.lat - LAT0) * ky; return [C * e - S * n + CX, -S * e - C * n + CZ]; };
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
for (const e of els) {
  const t = e.tags || {}; if (!t.highway || !WIDTH[t.highway] || !e.geometry || t.area === 'yes' || t.tunnel === 'yes') continue;
  const pts = e.geometry.map(P); if (t.oneway === '-1') pts.reverse();
  // Main roads by their number of lanes. A divided road is mapped as two one-way carriageways: each is only its own half
  // (o: 1), and the planted median is worked out below. The national roads have two lanes: 1 + 1, or 2 on each side of a median.
  const main = /^(trunk|primary|secondary)$/.test(t.highway), one = main && (t.oneway === 'yes' || t.oneway === '-1'), lanes = parseInt(t.lanes) || 0;
  let w = Math.min(22, parseFloat(t.width) || WIDTH[t.highway]);
  if (one) w = t.highway === 'trunk' ? 7 : 3.5 * Math.min(3, Math.max(2, lanes)); else if (t.highway === 'trunk') w = lanes >= 4 ? 14 : 9;
  let run = []; const flush = () => { if (run.length > 1) roads.push({ n: t.name || '', k: ['footway', 'path', 'steps', 'pedestrian'].includes(t.highway) ? 'f' : 'r', w, p: run, m: MAJOR[t.highway] || 9, ref: t.ref || '', o: one ? 1 : 0 }); run = []; };
  for (let i = 0; i < pts.length; i++) { if (i && banned([(pts[i][0] + pts[i - 1][0]) / 2, (pts[i][1] + pts[i - 1][1]) / 2])) { flush(); } run.push(pts[i]); }
  flush();
}
// the school's own two roads (kept straight in the game) are joined to the nearest real road outside the campus square
// (ĐT416 itself needs no link: client/js/roads.js carries its real line through the campus square)
for (const end of [[-299, -78], [299, -78]]) {
  let best = null, bd = 450;
  for (const r of roads) if (r.k === 'r' && r.w >= 5.5) for (const p of r.p) { if (inCampus([p[0] * 0.97, p[1] * 0.97])) continue; const d = Math.hypot(p[0] - end[0], p[1] - end[1]); if (d < bd) { bd = d; best = p; } }
  if (best) { roads.push({ n: '', k: 'r', w: 9, p: [end, best], m: 3, ref: '' }); console.log('link', end.join(','), '->', best.map(v => v.toFixed(0)).join(','), bd.toFixed(0) + ' m'); } else console.log('no link for', end.join(','));
}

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
for (const r of roads) splitLine(r.p, (k, run) => { if (inRange(k)) cell(k[0], k[1]).roads.push({ n: r.n, k: r.k, w: r.w, ...(r.o ? { o: 1 } : {}), p: thin(run, 0.05).map(q) }); });
for (const m of medians) splitLine(m.p, (k, run) => { if (inRange(k)) (cell(k[0], k[1]).med ||= []).push({ w: m.w, p: thin(run, 0.08).map(q) }); });
// the old villages of Đường Lâm (laterite walls, low tiled roofs): houses near their communal houses are marked
const OLD = [[21.15848, 105.47047, 420], [21.16164, 105.46812, 380], [21.1553, 105.4745, 300]].map(([lat, lon, r]) => [...P({ lat, lon }), r]);
for (const b of B) { const k = ck(b.c); const o = { r: b.r.map(q), f: b.f.join('') }; if (OLD.some(v => Math.hypot(b.c[0] - v[0], b.c[1] - v[1]) < v[2])) o.v = 1; if (b.lv) o.lv = b.lv; if (b.h) o.h = b.h; if (b.n) o.n = b.n; if (b.kind) o.k = b.kind; cell(k[0], k[1]).buildings.push(o); }
function clip(r, x0, x1, z0, z1) {   // Sutherland–Hodgman against a rectangle
  for (const [ax, v, sg] of [[0, x0, 1], [0, x1, -1], [1, z0, 1], [1, z1, -1]]) {
    const o = []; if (!r.length) break;
    for (let i = 0; i < r.length; i++) { const a = r[i], b = r[(i + 1) % r.length], ia = (a[ax] - v) * sg >= 0, ib = (b[ax] - v) * sg >= 0; if (ia) o.push(a); if (ia !== ib) { const t = (v - a[ax]) / (b[ax] - a[ax]); o.push([a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t]); } }
    r = o;
  }
  return r;
}
function putPoly(r, emit) {
  const [x0, x1, z0, z1] = bbox(r);
  for (let cx = Math.max(X0 - 1, Math.floor(x0 / CELL)); cx <= Math.min(X1 + 1, Math.floor(x1 / CELL)); cx++) for (let cz = Math.max(Z0 - 1, Math.floor(z0 / CELL)); cz <= Math.min(Z1 + 1, Math.floor(z1 / CELL)); cz++) {
    if (campusCell(cx, cz)) continue;
    const c = clip(r, cx * CELL, cx * CELL + CELL, cz * CELL, cz * CELL + CELL); if (c.length < 3 || Math.abs(area(c)) < 6) continue;
    emit(cell(cx, cz), simplify(c, 0.1, 0.3).map(q));
  }
}
const over = { roads: [], water: [], rivers: [], labels: [] };
let nW = 0, nG = 0;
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
  if (t.building || t.highway && t.area !== 'yes') continue;
  const isWater = t.natural === 'water' || t.landuse === 'reservoir' || t.landuse === 'basin';
  const isGreen = t.leisure === 'park' || t.leisure === 'pitch' || t.leisure === 'stadium' || t.natural === 'wood' || ['forest', 'grass', 'meadow', 'flowerbed', 'farmland', 'orchard', 'cemetery'].includes(t.landuse);
  const isPlaza = t.highway && t.area === 'yes';
  if (!isWater && !isGreen && !isPlaza) continue;
  for (const g of geoms(e)) {
    const r0 = simplify(ring(g)); if (r0.length < 3) continue; const c = cen(r0);
    if ((inCastle(c) && t.leisure !== 'park') || (r0.length < 40 && banned(c))) continue;
    if (isWater) { nW++; putPoly(r0, (cl, r) => cl.water.push(r)); if (Math.abs(area(r0)) > 1500) over.water.push(simplify(r0.slice(), 4, 6).map(q1)); }
    else if (isPlaza) putPoly(r0, (cl, r) => cl.plaza.push(r));
    else { nG++; const k = t.leisure === 'pitch' || t.leisure === 'stadium' ? 'p' : t.natural === 'wood' || t.landuse === 'forest' || t.landuse === 'orchard' ? 'w' : t.landuse === 'farmland' ? 'f' : 'g'; putPoly(r0, (cl, r) => cl.green.push({ k, r })); }
  }
}
for (const e of els) {
  const t = e.tags || {}; if (!t.waterway || !e.geometry || t.tunnel) continue;
  const w = t.waterway === 'river' ? 16 : t.waterway === 'canal' ? 6 : 3, pts = e.geometry.map(P);
  splitLine(pts, (k, run) => { if (inRange(k)) cell(k[0], k[1]).rivers.push({ w, p: thin(run, 0.1).map(q) }); });
  if (w >= 6) over.rivers.push({ w, p: thin(pts, 4).map(q1) });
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
for (const [k, c] of cells) { const [cx, cz] = k.split(',').map(Number); if (campusCell(cx, cz)) continue; if (!c.roads.length && !c.buildings.length && !c.water.length && !c.rivers.length && !c.green.length && !c.plaza.length) continue; const tk = Math.floor(cx / TILE) + '_' + Math.floor(cz / TILE); if (!tiles.has(tk)) tiles.set(tk, {}); tiles.get(tk)[k] = c; }
let total = 0;
for (const [tk, t] of tiles) { const s = JSON.stringify(t); total += s.length; fs.writeFileSync(`${out}/r_${tk}.json`, s); }
const citadel = P({ lat: 21.139130699774267, lon: 105.50446885198836 });
const index = { credit: 'Dữ liệu bản đồ © OpenStreetMap contributors (ODbL)', cell: CELL, tile: TILE, rot: ROT, range: [X0 - 1, X1 + 1, Z0 - 1, Z1 + 1], tiles: [...tiles.keys()], citadel: { x: +citadel[0].toFixed(1), z: +citadel[1].toFixed(1) }, places, ...over };
fs.writeFileSync(out + '/index.json', JSON.stringify(index));
console.log(`roads ${roads.length}, buildings ${B.length}, water ${nW}, green ${nG}, military areas left empty ${mil.length}, cells ${cells.size}, tiles ${tiles.size}, ${(total / 1048576).toFixed(1)} MB + index ${(fs.statSync(out + '/index.json').size / 1024).toFixed(0)} KB`);
console.log('range', index.range.join(' '), 'citadel at', citadel.map(v => v.toFixed(0)).join(','), 'biggest tile', Math.max(...[...tiles.values()].map(t => JSON.stringify(t).length / 1024)).toFixed(0), 'KB');
