// Puts the houses where houses really stand and takes away everything that was only invented:
//   node tools/real-houses.mjs <raw OSM folder> <client/data/region> <footprints.jsonl> [more footprints …]
// Footprints: building outlines found in satellite pictures (Global ML Building Footprints © Microsoft, ODbL; Google Open Buildings, CC BY 4.0 / ODbL), one JSON per line,
// { r: ring in tenths of a metre of the game world, c: confidence }. Known is only WHERE a house stands and how big it is. Storeys, colours and doors of these houses are guessed:
// they carry o: 1. Surveyed houses (sv, a) and the houses of OpenStreetMap stay. The rows of tools/fill-houses.mjs (fill) and their walls (wall) are thrown away, so this comes after it.
// Written: buildings with { r, f, lv, o: 1 }, fill rows { d, s, p, o: 1 } where one outline covers a whole row of tube houses, wall (front walls of yards), lv for houses nobody counted.
import fs from 'node:fs'; import path from 'node:path'; import { fileURLToPath, pathToFileURL } from 'node:url';
const root = path.dirname(path.dirname(fileURLToPath(import.meta.url))), imp = (...p) => import(pathToFileURL(path.join(root, 'client', 'js', ...p)).href);
const { lonLatToWorld } = await imp('geo.js'), { LAKE } = await imp('schoollake.js'), { packRow, unpackRow, rowRings } = await imp('rows.js');
const [RAW, D, ...FP] = process.argv.slice(2), files = fs.readdirSync(D).filter(f => /^r_.*\.json$/.test(f)), tiles = files.map(f => JSON.parse(fs.readFileSync(path.join(D, f), 'utf8'))), ix = JSON.parse(fs.readFileSync(path.join(D, 'index.json'), 'utf8'));
const m = (p) => [p[0] / 10, p[1] / 10], CELL = 300, keyOf = (x, z) => Math.floor(x / CELL) + ',' + Math.floor(z / CELL), cells = new Map(); for (const t of tiles) for (const k in t) cells.set(k, t[k]);
const hash = (a, b, i = 0) => { const s = Math.sin(a * 127.1 + b * 311.7 + i * 74.7) * 43758.5453; return s - Math.floor(s); };
const inPoly = (x, z, r) => { let c = false; for (let i = 0, j = r.length - 1; i < r.length; j = i++) { const a = r[i], b = r[j]; if ((a[1] > z) !== (b[1] > z) && x < (b[0] - a[0]) * (z - a[1]) / (b[1] - a[1]) + a[0]) c = !c; } return c; };
const area = (r) => { let a = 0; for (let i = 0; i < r.length; i++) { const p = r[i], q = r[(i + 1) % r.length]; a += p[0] * q[1] - q[0] * p[1]; } return a / 2; }, mid = (r) => { let x = 0, z = 0; for (const p of r) { x += p[0]; z += p[1]; } return [x / r.length, z / r.length]; };
class Grid {
  constructor(g) { this.g = g; this.m = new Map(); }
  add(x0, x1, z0, z1, v) { const g = this.g; for (let x = Math.floor(x0 / g); x <= Math.floor(x1 / g); x++) for (let z = Math.floor(z0 / g); z <= Math.floor(z1 / g); z++) { const k = x * 100003 + z, l = this.m.get(k); if (l) l.push(v); else this.m.set(k, [v]); } }
  poly(r) { let a = 1e9, b = -1e9, c = 1e9, d = -1e9; for (const p of r) { a = Math.min(a, p[0]); b = Math.max(b, p[0]); c = Math.min(c, p[1]); d = Math.max(d, p[1]); } this.add(a, b, c, d, r); }
  at(x, z) { return this.m.get(Math.floor(x / this.g) * 100003 + Math.floor(z / this.g)) || []; }
  hit(x, z) { return this.at(x, z).some(r => inPoly(x, z, r)); }
}
// ---- what is there, and where nothing may be put
const HG = new Grid(16), NO = new Grid(40), RG = new Grid(24), RV = new Grid(24), SG = new Grid(40), spots = ix.places.map(p => [p.x, p.z, 8]); let gone = 0, goneRows = 0, goneWalls = 0;
for (const c of cells.values()) {
  for (const w of c.fill || []) { goneRows++; gone += w.p.length / 2 - 1 - ((w.g || 0) & 1) - ((w.g || 0) >> 1); } goneWalls += (c.wall || []).length; delete c.fill; delete c.wall;
  c.buildings = c.buildings.filter(b => !b.o);
  for (const r of c.roads) if (r.k === 'r' || r.w >= 2.5) for (let i = 0; i < r.p.length - 1; i++) { const a = m(r.p[i]), b = m(r.p[i + 1]), w = r.w / 2 + 16; RG.add(Math.min(a[0], b[0]) - w, Math.max(a[0], b[0]) + w, Math.min(a[1], b[1]) - w, Math.max(a[1], b[1]) + w, [a, b, r.w, r.k]); }
  for (const b of c.buildings) HG.poly(b.r.map(m)); for (const n of ['water', 'pond', 'plaza', 'zone', 'yard']) for (const w of c[n] || []) NO.poly(w.map(m)); for (const g of c.green) if (g.k === 'p') NO.poly(g.r.map(m));
  for (const r of c.rivers) for (let i = 0; i < r.p.length - 1; i++) { const a = m(r.p[i]), b = m(r.p[i + 1]), w = r.w / 2 + 2; RV.add(Math.min(a[0], b[0]) - w, Math.max(a[0], b[0]) + w, Math.min(a[1], b[1]) - w, Math.max(a[1], b[1]) + w, [a, b, r.w]); }
  for (const l of c.lm || []) for (const r of l[7] || []) NO.poly(r.map(m));      // the hand-made places
}
NO.poly(LAKE); for (const a of ix.areas || []) NO.poly(a[1]); for (const s of spots) SG.add(s[0] - s[2], s[0] + s[2], s[1] - s[2], s[1] + s[2], s);
const P = (g) => lonLatToWorld(g.lon, g.lat), same = (a, b) => a.lat === b.lat && a.lon === b.lon, seen = new Set(); let nMil = 0;
for (const f of fs.readdirSync(RAW).filter(f => f.endsWith('.json'))) for (const e of JSON.parse(fs.readFileSync(path.join(RAW, f), 'utf8'))) {      // military areas stay empty (as in fill-houses.mjs)
  const t = e.tags || {}, id = e.type + e.id; if (seen.has(id) || !(t.landuse === 'military' || t.military)) continue; seen.add(id);
  const ways = e.geometry ? [e.geometry.slice()] : (e.members || []).filter(x => x.geometry && x.role !== 'inner').map(x => x.geometry.slice());
  while (ways.length) { let cur = ways.pop(); for (let grown = true; grown && !same(cur[0], cur.at(-1));) { grown = false; for (let i = 0; i < ways.length; i++) { const w = ways[i]; if (same(w[0], cur.at(-1))) cur = cur.concat(w.slice(1)); else if (same(w.at(-1), cur.at(-1))) cur = cur.concat(w.slice(0, -1).reverse()); else continue; ways.splice(i, 1); grown = true; break; } } if (same(cur[0], cur.at(-1))) { NO.poly(cur.map(P)); nMil++; } }
}
const near = (x, z, a, b) => { const dx = b[0] - a[0], dz = b[1] - a[1], t = Math.max(0, Math.min(1, ((x - a[0]) * dx + (z - a[1]) * dz) / (dx * dx + dz * dz || 1))); return [a[0] + dx * t, a[1] + dz * t]; };
/** The nearest street: [distance to its edge, foot x, foot z, width, dx, dz]. */
const road = (x, z, least = 0) => { let best = null; for (const s of RG.at(x, z)) { if (s[2] < least) continue; const q = near(x, z, s[0], s[1]), d = Math.hypot(x - q[0], z - q[1]) - s[2] / 2; if (!best || d < best[0]) { const l = Math.hypot(s[1][0] - s[0][0], s[1][1] - s[0][1]) || 1; best = [d, q[0], q[1], s[2], (s[1][0] - s[0][0]) / l, (s[1][1] - s[0][1]) / l]; } } return best; };
const back = (w) => w >= 5 ? 1.6 : 0.6, wet = (x, z) => RV.at(x, z).some(s => { const q = near(x, z, s[0], s[1]); return Math.hypot(x - q[0], z - q[1]) < s[2] / 2 + 1; });
const MOAT = [[-636.5,-3479.7],[-637.9,-3479.9],[-650.7,-3479.8],[-662,-3481.1],[-672.6,-3481.5],[-808.6,-3467.4],[-821.3,-3468.8],[-831.6,-3478.5],[-861.8,-3604.2],[-871.5,-3619.5],[-883.2,-3635.7],[-889.2,-3652.7],[-890.6,-3672.1],[-886.1,-3693.6],[-884.1,-3711.9],[-899.4,-3836.7],[-892.4,-3848.7],[-882.6,-3854],[-766.1,-3884.6],[-754.7,-3891.1],[-730.7,-3909.1],[-719,-3912.1],[-713.8,-3913.6],[-702.4,-3913.8],[-676,-3908.1],[-664,-3907.4],[-539.8,-3923.6],[-528.7,-3921],[-521.4,-3910.2],[-488.8,-3792.8],[-482.6,-3778.6],[-469.3,-3763.6],[-464.6,-3748.1],[-462.2,-3730.8],[-464.9,-3713.3],[-464.4,-3698.3],[-451.2,-3553.9],[-457,-3540.3],[-468.7,-3530.9],[-602.5,-3491.6],[-611.4,-3488.3],[-622.5,-3484.5],[-631.4,-3481.3]];      // outer edge of the moat (OUT_W, OUT_E of client/js/citadel.js): inside it everything is made by hand
const moat = (x, z) => x > -930 && x < -420 && z > -3960 && z < -3430 && (inPoly(x, z, MOAT) || MOAT.some((p, i) => { const q = near(x, z, p, MOAT[(i + 1) % MOAT.length]); return Math.hypot(x - q[0], z - q[1]) < 17; }));      // and on its bank
const special = (x, z) => (Math.abs(x) < 302 && Math.abs(z) < 302) || moat(x, z) || SG.at(x, z).some(s => Math.hypot(x - s[0], z - s[1]) < s[2]);
const WARDS = JSON.parse(fs.readFileSync(path.join(root, 'client', 'data', 'wards.json'), 'utf8')).filter(w => /^Phường /.test(w[0])).flatMap(w => w[1]), inWard = (x, z) => WARDS.some(r => inPoly(x, z, r));
const HEART = lonLatToWorld(105.5052, 21.1392), CROSS = lonLatToWorld(105.4958, 21.1163), OLD = lonLatToWorld(105.4705, 21.1580);
/** 3 the old town, 2 the streets between it and the crossroads at hospital 105, 1 the rest of the wards, 0 communes, -1 Đường Lâm. */
const place = (x, z) => { const h = Math.hypot(x - HEART[0], z - HEART[1]); if (h < 950) return 3; if (Math.hypot(x - OLD[0], z - OLD[1]) < 1500) return -1; const c = near(x, z, HEART, CROSS); return Math.hypot(x - c[0], z - c[1]) < 450 ? 2 : inWard(x, z) ? 1 : 0; };
/** Guessed storeys. Outside the centre never more than 3, in Đường Lâm never more than 2. */
function storeys(x, z, A, big) {
  const t = hash(x, z, 31), w = place(x, z), r = road(x, z, 5), front = r && r[0] < 22; if (A < 28) return 1; if (A > 380) return w >= 2 ? 1 + (t > 0.5) + (t > 0.8) : 1 + (t > 0.72); if (big) return 1 + (t > 0.6);
  if (w === -1) return t < 0.62 ? 1 : 2; if (w === 3) return front ? t < 0.12 ? 1 : t < 0.42 ? 2 : t < 0.78 ? 3 : t < 0.96 ? 4 : 5 : t < 0.2 ? 1 : t < 0.62 ? 2 : t < 0.93 ? 3 : 4;
  if (w === 2) return front ? t < 0.22 ? 1 : t < 0.58 ? 2 : t < 0.9 ? 3 : 4 : t < 0.34 ? 1 : t < 0.76 ? 2 : 3; return t < (w ? 0.42 : 0.52) ? 1 : t < 0.88 ? 2 : 3;
}
// ---- mapped houses that reach onto the asphalt give up that strip
const lack = (x, z) => { let w = 0, d = null; for (const s of RG.at(x, z)) { if (s[3] !== 'r') continue; const q = near(x, z, s[0], s[1]), l = Math.hypot(x - q[0], z - q[1]), e = s[2] / 2 + 0.25 - l; if (e > w) { w = e; d = l > 0.05 ? [(x - q[0]) / l, (z - q[1]) / l] : null; } } return [w, d]; }; let nCut = 0;
for (const c of cells.values()) for (const b of c.buildings) {
  if (b.sv || b.a || b.ov) continue; const r = b.r.map(m), A = Math.abs(area(r)); let hit = false;
  for (let t = 0; t < 4; t++) { let any = false; for (let i = 0; i < r.length; i++) { const n = (i + 1) % r.length; for (const k of [0, 0.25, 0.5, 0.75]) { const [w, d] = lack(r[i][0] + (r[n][0] - r[i][0]) * k, r[i][1] + (r[n][1] - r[i][1]) * k); if (w <= 0.03 || !d) continue; any = hit = true; for (const [j, g] of [[i, 1 - k], [n, k]]) if (g > 0.2) { r[j][0] += d[0] * w; r[j][1] += d[1] * w; } } } if (!any) break; }
  if (hit && Math.abs(area(r)) > A * 0.45) { b.r = r.map(p => [Math.round(p[0] * 10), Math.round(p[1] * 10)]); nCut++; }
}
// ---- outlines → plots
/** Smallest rectangle round an outline: centre, unit vector along its long side, half sizes. */
const rect = (r) => { let best = null; for (let i = 0; i < r.length; i++) { const a = r[i], b = r[(i + 1) % r.length], l = Math.hypot(b[0] - a[0], b[1] - a[1]); if (l < 0.8) continue; const ux = (b[0] - a[0]) / l, uz = (b[1] - a[1]) / l; let u0 = 1e9, u1 = -1e9, v0 = 1e9, v1 = -1e9; for (const p of r) { const u = p[0] * ux + p[1] * uz, v = -p[0] * uz + p[1] * ux; u0 = Math.min(u0, u); u1 = Math.max(u1, u); v0 = Math.min(v0, v); v1 = Math.max(v1, v); } const A = (u1 - u0) * (v1 - v0); if (!best || A < best.A) { const u = (u0 + u1) / 2, v = (v0 + v1) / 2; best = { A, x: u * ux - v * uz, z: u * uz + v * ux, ux, uz, a: (u1 - u0) / 2, b: (v1 - v0) / 2 }; } } if (best && best.b > best.a) best = { ...best, ux: -best.uz, uz: best.ux, a: best.b, b: best.a }; return best; };
const ringOf = (q) => { const { x, z, ux, uz, a, b } = q; return [[x - ux * a + uz * b, z - uz * a - ux * b], [x + ux * a + uz * b, z + uz * a - ux * b], [x + ux * a - uz * b, z + uz * a + ux * b], [x - ux * a - uz * b, z - uz * a + ux * b]]; };
const probe = (r, step = 1.6) => { const o = []; for (let i = 0; i < r.length; i++) { const a = r[i], b = r[(i + 1) % r.length], n = Math.max(1, Math.ceil(Math.hypot(b[0] - a[0], b[1] - a[1]) / step)); for (let s = 0; s < n; s++) o.push([a[0] + (b[0] - a[0]) * s / n, a[1] + (b[1] - a[1]) * s / n]); } return o; };
const inner = (r) => { const c = mid(r), X = r.map(p => p[0]), Z = r.map(p => p[1]), o = [c], s = Math.max(1.2, Math.sqrt(Math.abs(area(r))) / 7); for (let x = Math.min(...X) + s / 2; x < Math.max(...X); x += s) for (let z = Math.min(...Z) + s / 2; z < Math.max(...Z); z += s) if (inPoly(x, z, r)) o.push([x, z]); return o; };
const near2 = (q) => { const s = new Set(), R = Math.hypot(q.a, q.b); for (let x = q.x - R; x <= q.x + R + 15.9; x += 16) for (let z = q.z - R; z <= q.z + R + 15.9; z += 16) for (const h of HG.at(Math.min(x, q.x + R), Math.min(z, q.z + R))) s.add(h); return s; };
/** Does this outline lie on (or show) a house that is there already? Share of its own area. */
const covered = (r) => { const s = inner(r); return s.filter(p => HG.hit(p[0], p[1])).length / s.length; };
const hold = (r, list) => { let n = 0; for (const h of list) { const c = mid(h); if (inPoly(c[0], c[1], r)) n += Math.abs(area(h)); } return n / Math.abs(area(r)); };
const off = (r) => { let worst = 0, dir = null; for (const p of probe(r)) for (const s of RG.at(p[0], p[1])) { const q = near(p[0], p[1], s[0], s[1]), d = Math.hypot(p[0] - q[0], p[1] - q[1]), lack = s[2] / 2 + back(s[2]) - d; if (lack > worst) { worst = lack; dir = [q[0], q[1], s]; } } return [worst, dir]; };
const no = { cell: 0, ngo: 0, khu: 0, trung: 0, duong: 0, nho: 0, quandoi: 0 }; let nNew = 0, nRow = 0, nRowH = 0, nMoved = 0, nPoly = 0, nWall = 0, mWall = 0;
const all = []; for (const f of FP) for (const l of fs.readFileSync(f, 'utf8').split('\n')) { if (!l) continue; const q = JSON.parse(l); const sure = !(q.c > 0) ? 1 : q.c; if (sure < 0.65) continue; if (!cells.has(keyOf(q.r[0][0] / 10, q.r[0][1] / 10))) { no.cell++; continue; } let r = q.r.map(m); if (area(r) < 0) r.reverse(); if (sure < 0.7 && area(r) < 90) { no.ngo++; continue; } all.push(r); }
all.sort((a, b) => area(b) - area(a)); const placed = [];
/** Split a long outline along its street into tube houses: the row is known, how it is divided is a guess. */
function asRow(q, r) {
  const s = road(q.x, q.z, 3.5); if (!s) return false; const w = place(q.x, q.z), par = Math.abs(s[4] * q.ux + s[5] * q.uz), long = par > 0.94, across = par < 0.34; if (!long && !across) return false;
  const L = long ? q.a : q.b, dep = long ? q.b : q.a, gap = s[0] - dep; if (gap > 9 || L * 2 < (w >= 2 ? 8.5 : 22) || dep * 2 < 5 || (w < 2 && s[3] < 5)) return false;
  // side towards the street
  let [vx, vz] = long ? [-q.uz, q.ux] : [q.ux, q.uz]; if ((s[1] - q.x) * vx + (s[2] - q.z) * vz < 0) { vx = -vx; vz = -vz; }      // v: towards the street; the front runs so that the plots lie on its right-hand side (rows.js)
  const tx = -vz, tz = vx, n = Math.max(1, Math.round(L * 2 / (w >= 2 ? 4.7 : 5.6))), d = Math.min(dep * 2, 22), F = [q.x + vx * dep, q.z + vz * dep], pts = []; let sum = 0; const ws = Array.from({ length: n }, (_, i) => { const v = 0.82 + hash(q.x + i, q.z, 5) * 0.36; sum += v; return v; });
  let at = -L; pts.push([F[0] - tx * L, F[1] - tz * L]); for (const v of ws) { at += v / sum * L * 2; pts.push([F[0] + tx * at, F[1] + tz * at]); }
  let rings = rowRings(pts, d); if (area(rings[0]) < 0 || !inPoly(...mid(rings[n >> 1]), r.length ? ringOf(q) : r)) { pts.reverse(); rings = rowRings(pts, d); if (!inPoly(...mid(rings[n >> 1]), ringOf(q))) return false; }
  const c = cells.get(keyOf(q.x, q.z)); if (!c) return false; (c.fill ||= []).push({ d: Math.round(d * 10) / 10, s: w >= 2 && s[3] >= 7 ? 1 : w === -1 ? 4 : w >= 2 ? 0 : 3, o: 1, p: packRow(pts) }); for (const g of rings) HG.poly(g); nRow++; nRowH += n; return true;
}
for (let r of all) {
  const A = area(r); if (A < 12) { no.nho++; continue; } let q = rect(r); if (!q || q.b < 1.4) { no.nho++; continue; }
  const c = [q.x, q.z], S = inner(r); if (special(...c) || NO.hit(...c) || S.filter(p => NO.hit(p[0], p[1])).length > S.length * 0.35 || wet(...c) || Math.hypot(c[0] - OLD[0], c[1] - OLD[1]) < 330) { no.khu++; continue; }
  if (covered(r) > 0.22 || hold(r, near2(q)) > 0.3) { no.trung++; continue; }
  const fits = A / (q.a * q.b * 4); let shape = fits > 0.72 || r.length > 14 || A < 70 ? ringOf(q) : r, use = shape === r ? null : q;
  if (use && fits < 0.9) { const k = Math.sqrt(Math.max(0.72, fits)); use = { ...q, a: q.a * k, b: q.b * k }; shape = ringOf(use); }      // a ragged outline: a rectangle of about the same area
  // off the street: move back, or lose a little of the front
  let ok = false; for (let t = 0; t < 5; t++) { const [d, to] = off(shape); if (d <= 0.02) { ok = true; break; } if (t === 4 || d > 6.5) break; const o = mid(shape), l = Math.hypot(o[0] - to[0], o[1] - to[1]) || 1, x = (o[0] - to[0]) / l * (d + 0.05), z = (o[1] - to[1]) / l * (d + 0.05); shape = shape.map(p => [p[0] + x, p[1] + z]); if (use) use = { ...use, x: use.x + x, z: use.z + z }; if (!t) nMoved++; }
  if (!ok && use) for (const k of [0.8, 0.62, 0.46]) { const u = { ...use, a: Math.max(1.8, use.a * k), b: Math.max(1.6, use.b * k) }, s = ringOf(u); if (off(s)[0] <= 0.3 && covered(s) < 0.05) { use = u; shape = s; ok = true; break; } }
  if (!ok) { no.duong++; continue; }
  // neighbours: give way a little instead of standing in each other
  const clash = () => probe(shape, 1.2).some(p => HG.hit(p[0], p[1])) || [...near2(use || rect(shape))].some(h => h.some(p => inPoly(p[0], p[1], shape)));
  if (clash()) { let done = false; const u0 = use || { ...rect(shape) }; for (const k of [0.94, 0.86, 0.76, 0.66]) { use = { ...u0, a: u0.a * k, b: u0.b * k }; shape = ringOf(use); if (!clash()) { done = true; break; } } if (!done) { no.trung++; continue; } }
  if (use && use.b < 1.3) { no.nho++; continue; }
  if (use && asRow(use, r)) continue;
  if (!use) nPoly++; HG.poly(shape); placed.push(shape); nNew++;
}
// ---- their fronts (f, as in bake-region.mjs: 0 against a neighbour, 1 free, 2 to a street, 3 the best side when there is no street), storeys
const sides = (r) => { const f = r.map((p, i) => { const n = r[(i + 1) % r.length], dx = n[0] - p[0], dz = n[1] - p[1], L = Math.hypot(dx, dz) || 1, nx = dz / L, nz = -dx / L, o = [(p[0] + n[0]) / 2, (p[1] + n[1]) / 2]; if (HG.hit(o[0] + nx * 1.1, o[1] + nz * 1.1)) return 0; if (L < 2.4) return 1; for (const d of [2.5, 5, 8, 11, 14]) { const x = o[0] + nx * d, z = o[1] + nz * d; if (HG.hit(x, z)) break; if ((road(x, z)?.[0] ?? 99) < 0.8) return 2; } return 1; }); if (!f.includes(2)) { let b = -1, bd = 60; f.forEach((v, i) => { if (v !== 1) return; const p = r[i], n = r[(i + 1) % r.length], L = Math.hypot(n[0] - p[0], n[1] - p[1]), d = (road((p[0] + n[0]) / 2, (p[1] + n[1]) / 2)?.[0] ?? 40) - L * 0.8; if (d < bd) { bd = d; b = i; } }); if (b >= 0) f[b] = 3; } return f.join(''); };
const T = (r) => r.map(p => [Math.round(p[0] * 10), Math.round(p[1] * 10)]), mine = [];
for (const r of placed) { const c = mid(r), cell = cells.get(keyOf(...c)); if (!cell) { no.cell++; continue; } const f = sides(r); cell.buildings.push({ r: T(r), f, lv: storeys(c[0], c[1], area(r), !!0), o: 1 }); mine.push([r, f]); }
let counted = 0; for (const c of cells.values()) for (const b of c.buildings) { if (b.o || b.a || b.sv || b.lv || b.h || b.k || b.v || b.n) continue; const r = b.r.map(m), o = mid(r); b.lv = storeys(o[0], o[1], Math.abs(area(r))); b.g = 1; counted++; mine.push([r, b.f]); }      // g: storeys guessed
// ---- yards: a low wall with an opening along the street before houses that stand back from it
const WG = new Grid(16), dens = (x, z) => [[0, 0], [14, 0], [-14, 0], [0, 14], [0, -14]].reduce((s, d) => s + (HG.at(x + d[0], z + d[1]).length > 0), 0);
for (const [r, f] of mine) for (let i = 0; i < r.length; i++) {
  if (f[i] !== '2') continue; const p = r[i], n = r[(i + 1) % r.length], L = Math.hypot(n[0] - p[0], n[1] - p[1]); if (L < 3.5) continue; const o = [(p[0] + n[0]) / 2, (p[1] + n[1]) / 2], s = road(o[0], o[1], 3); if (!s || s[0] < 4.2 || s[0] > 17 || hash(o[0], o[1], 9) > 0.72 || special(...o) || NO.hit(...o)) continue;
  const w = s[3] / 2 + back(s[3]) + 0.5, sx = o[0] - s[1], sz = o[1] - s[2], l = Math.hypot(sx, sz) || 1, nx = sx / l, nz = sz / l, half = Math.min(9, L / 2 + 1.6), tx = -nz, tz = nx, gate = (hash(o[0], o[1], 4) - 0.5) * half, line = (a, b) => { const q = []; for (let t = a; t <= b + 0.01; t += 0.8) { const x = s[1] + nx * w + tx * t, z = s[2] + nz * w + tz * t, d = road(x, z); if (HG.hit(x, z) || NO.hit(x, z) || wet(x, z) || (d && d[0] < 0.55) || WG.at(x, z).some(v => Math.hypot(v[0] - x, v[1] - z) < 0.7)) break; q.push([x, z]); } if (q.length < 3) return; for (const v of q) WG.add(v[0] - 1, v[0] + 1, v[1] - 1, v[1] + 1, v); const c = cells.get(keyOf(...q[0])); if (c) { (c.wall ||= []).push(packRow([q[0], q.at(-1)])); nWall++; mWall += (q.length - 1) * 0.8; } };
  line(-half, gate - 1.3); line(gate + 1.3, half); break;
}
ix.credit = 'Dữ liệu bản đồ © OpenStreetMap contributors (ODbL); vị trí nhà: Google Open Buildings (CC BY 4.0 / ODbL)'; fs.writeFileSync(path.join(D, 'index.json'), JSON.stringify(ix));
files.forEach((f, i) => fs.writeFileSync(path.join(D, f), JSON.stringify(tiles[i])));
console.log(`invented houses thrown away ${gone} (${goneRows} rows), walls ${goneWalls}`); console.log(`footprints ${all.length} in the map: new houses ${nNew} (${nPoly} with their own outline), rows ${nRow} with ${nRowH} houses, moved off a street ${nMoved}`);
console.log('left out:', JSON.stringify(no), '| storeys written for OSM houses', counted, '| cut back from a street', nCut, '| yard walls', nWall, (mWall / 1000).toFixed(1) + ' km', '| military', nMil, '| data', (files.reduce((a, f) => a + fs.statSync(path.join(D, f)).size, 0) / 1048576).toFixed(1), 'MB');
