// Turns raw OpenStreetMap data (Overpass "out geom" JSON) into the compact town file the game loads.
//   node tools/bake-town.mjs <raw.json> <lat0> <lon0> <centre east m> <centre north m> <radius m> <out.json>
// Coordinates in the output: x = east, z = south, metres ×10 (integers), relative to the district centre.
// Map data © OpenStreetMap contributors (ODbL).
import fs from 'node:fs';
const [raw, lat0, lon0, ce, cn, R, out] = [process.argv[2], +process.argv[3], +process.argv[4], +process.argv[5], +process.argv[6], +process.argv[7], process.argv[8]];
const els = JSON.parse(fs.readFileSync(raw, 'utf8'));
const kx = 111320 * Math.cos(lat0 * Math.PI / 180), ky = 110750;
const P = (g) => [(g.lon - lon0) * kx - ce, -((g.lat - lat0) * ky - cn)];
const q = (p) => [Math.round(p[0] * 10), Math.round(p[1] * 10)];
const area = (r) => { let a = 0; for (let i = 0; i < r.length; i++) { const p = r[i], n = r[(i + 1) % r.length]; a += p[0] * n[1] - n[0] * p[1]; } return a / 2; };
const cen = (r) => r.reduce((s, p) => [s[0] + p[0] / r.length, s[1] + p[1] / r.length], [0, 0]);
const inPoly = (p, r) => { let c = false; for (let i = 0, j = r.length - 1; i < r.length; j = i++) { const a = r[i], b = r[j]; if ((a[1] > p[1]) !== (b[1] > p[1]) && p[0] < (b[0] - a[0]) * (p[1] - a[1]) / (b[1] - a[1]) + a[0]) c = !c; } return c; };
const segDist = (p, a, b) => { const dx = b[0] - a[0], dz = b[1] - a[1], L = dx * dx + dz * dz || 1, t = Math.max(0, Math.min(1, ((p[0] - a[0]) * dx + (p[1] - a[1]) * dz) / L)); return Math.hypot(p[0] - a[0] - dx * t, p[1] - a[1] - dz * t); };
const ring = (geom) => { let r = geom.map(P); if (r.length > 2 && Math.hypot(r[0][0] - r.at(-1)[0], r[0][1] - r.at(-1)[1]) < 0.05) r.pop(); return r; };
/** Drop points that add nothing (nearly straight, or closer than 0.4 m). */
function simplify(r) {
  let ch = true;
  while (ch && r.length > 3) {
    ch = false;
    for (let i = 0; i < r.length && r.length > 3; i++) {
      const a = r[(i + r.length - 1) % r.length], b = r[i], c = r[(i + 1) % r.length];
      if (Math.hypot(b[0] - a[0], b[1] - a[1]) < 0.4 || segDist(b, a, c) < 0.18) { r.splice(i, 1); ch = true; i--; }
    }
  }
  return r;
}
const rings = (e) => e.geometry ? [e.geometry] : (e.members || []).filter(m => m.geometry && m.role !== 'inner').map(m => m.geometry);
const WIDTH = { trunk: 15, primary: 13, secondary: 11, secondary_link: 8, primary_link: 8, tertiary: 9, unclassified: 6.5, residential: 5.5, living_street: 4.5, service: 3.6, pedestrian: 5, track: 3, path: 2, footway: 2.2, steps: 2.2 };

const mil = [], castle = [];
for (const e of els) { const t = e.tags || {}; if (t.landuse === 'military' || t.military) for (const g of rings(e)) mil.push(ring(g)); if (t.historic === 'castle' && e.geometry) castle.push(ring(e.geometry)); }
const banned = (p) => mil.some(r => inPoly(p, r));
const inCastle = (p) => castle.some(r => inPoly(p, r));

// ---- roads
const roads = [];
for (const e of els) {
  const t = e.tags || {}; if (!t.highway || !WIDTH[t.highway] || !e.geometry) continue;
  if (t.area === 'yes') continue;
  const pts = e.geometry.map(P), w = parseFloat(t.width) || WIDTH[t.highway];
  let run = [];
  const flush = () => { if (run.length > 1 && !banned(run[run.length >> 1])) roads.push({ n: t.name || '', k: ['footway', 'path', 'steps', 'pedestrian'].includes(t.highway) ? 'f' : 'r', w, p: run }); run = []; };
  for (const p of pts) { if (Math.hypot(p[0], p[1]) < R + 40) run.push(p); else flush(); }
  flush();
}
// ---- buildings
const B = [];
for (const e of els) {
  const t = e.tags || {}; if (!t.building) continue;
  for (const g of rings(e)) {
    let r = ring(g); if (r.length < 3) continue;
    const c = cen(r); if (Math.hypot(c[0], c[1]) > R || banned(c) || inCastle(c)) continue;
    r = simplify(r); if (area(r) < 0) r.reverse();      // in (x east, z south) a positive area is clockwise seen from above
    const A = Math.abs(area(r)); if (A < 9 || r.length < 3) continue;
    const kind = t.amenity === 'place_of_worship' ? (t.religion === 'christian' ? 'church' : 'temple') : (t.amenity || t.leisure || (t.building !== 'yes' ? t.building : ''));
    B.push({ r, c, A, lv: Math.round(parseFloat(t['building:levels']) || 0), h: parseFloat(t.height) || 0, n: t.name || '', kind });
  }
}
// spatial grid of buildings for the facade classification
const G = new Map(), cell = 20, key = (x, z) => Math.floor(x / cell) + ',' + Math.floor(z / cell);
B.forEach((b, i) => { const xs = b.r.map(p => p[0]), zs = b.r.map(p => p[1]); for (let x = Math.floor(Math.min(...xs) / cell); x <= Math.floor(Math.max(...xs) / cell); x++) for (let z = Math.floor(Math.min(...zs) / cell); z <= Math.floor(Math.max(...zs) / cell); z++) { const k = x + ',' + z; if (!G.has(k)) G.set(k, []); G.get(k).push(i); } });
const hitB = (p, self) => (G.get(key(p[0], p[1])) || []).some(i => i !== self && inPoly(p, B[i].r));
const RG = new Map();
roads.forEach((rd, i) => { if (rd.k !== 'r') return; for (let j = 0; j < rd.p.length - 1; j++) { const a = rd.p[j], b = rd.p[j + 1], n = Math.ceil(Math.hypot(b[0] - a[0], b[1] - a[1]) / 10); for (let s = 0; s <= n; s++) { const k = key(a[0] + (b[0] - a[0]) * s / n, a[1] + (b[1] - a[1]) * s / n); if (!RG.has(k)) RG.set(k, new Set()); RG.get(k).add(i + ':' + j); } } });
const nearRoad = (p) => { let best = 99; for (const dx of [-1, 0, 1]) for (const dz of [-1, 0, 1]) for (const id of RG.get(key(p[0] + dx * cell, p[1] + dz * cell)) || []) { const [i, j] = id.split(':').map(Number), rd = roads[i]; best = Math.min(best, segDist(p, rd.p[j], rd.p[j + 1]) - rd.w / 2); } return best; };
B.forEach((b, bi) => {
  // per wall: 0 = party wall (a neighbour stands against it), 1 = open side, 2 = street front
  b.f = b.r.map((p, i) => {
    const n = b.r[(i + 1) % b.r.length], dx = n[0] - p[0], dz = n[1] - p[1], L = Math.hypot(dx, dz) || 1;
    const nx = dz / L, nz = -dx / L, m = [(p[0] + n[0]) / 2, (p[1] + n[1]) / 2];
    if (hitB([m[0] + nx * 1.1, m[1] + nz * 1.1], bi)) return 0;
    for (const d of [2.5, 5, 8, 11, 14]) { const s = [m[0] + nx * d, m[1] + nz * d]; if (hitB(s, bi)) break; if (nearRoad(s) < 0.8) return 2; }
    return 1;
  });
  if (!b.f.includes(2)) {   // no wall sees a street: the longest open wall nearest to a road still gets the door
    let best = -1, bd = 40; b.f.forEach((f, i) => { if (f !== 1) return; const p = b.r[i], n = b.r[(i + 1) % b.r.length], d = nearRoad([(p[0] + n[0]) / 2, (p[1] + n[1]) / 2]); if (d < bd) { bd = d; best = i; } });
    if (best >= 0) b.f[best] = 3;   // 3 = front of a house in an alley or yard (door and windows, no shop)
  }
});
// ---- areas
const water = [], green = [], plaza = [], labels = [];
for (const e of els) {
  const t = e.tags || {};
  if (t.name && !t.highway && (t.amenity || t.leisure || t.historic || t.tourism || t.building) && t.name !== 'Giếng Ngọc') {
    const c = e.geometry ? cen(e.geometry.map(P)) : e.lat ? P(e) : null;
    if (c && Math.hypot(c[0], c[1]) < R && !banned(c)) labels.push({ n: t.name, p: q(c), k: t.historic || t.tourism || t.amenity || t.leisure || 'building' });
  }
  if (!e.geometry) continue;
  const r0 = ring(e.geometry), c = cen(r0); if (Math.hypot(c[0], c[1]) > R + 60 && !t.waterway) continue;
  if (banned(c)) continue;
  if (t.natural === 'water' && !inCastle(c)) water.push(simplify(r0).map(q));
  else if (t.highway && t.area === 'yes') plaza.push(simplify(r0).map(q));
  else if (t.leisure === 'park' || t.leisure === 'pitch' || t.leisure === 'stadium' || t.natural === 'wood' || ['forest', 'grass', 'meadow', 'flowerbed', 'farmland'].includes(t.landuse)) { if (!inCastle(c) || t.leisure === 'park') green.push({ k: t.leisure === 'pitch' || t.leisure === 'stadium' ? 'p' : t.natural === 'wood' || t.landuse === 'forest' ? 'w' : t.landuse === 'farmland' ? 'f' : 'g', r: simplify(r0).map(q) }); }
}
const rivers = [];
for (const e of els) { const t = e.tags || {}; if (!t.waterway || !e.geometry) continue; let run = []; const fl = () => { if (run.length > 1) rivers.push({ w: t.waterway === 'river' ? 24 : 5, p: run.map(q) }); run = []; }; for (const p of e.geometry.map(P)) { if (Math.hypot(p[0], p[1]) < R + 80) run.push(p); else fl(); } fl(); }

const data = {
  credit: 'Dữ liệu bản đồ © OpenStreetMap contributors (ODbL)', lat: lat0 + cn / ky, lon: lon0 + ce / kx, radius: R,
  roads: roads.map(r => ({ n: r.n, k: r.k, w: r.w, p: r.p.map(q) })),
  buildings: B.map(b => { const o = { r: b.r.map(q), f: b.f.join('') }; if (b.lv) o.lv = b.lv; if (b.h) o.h = b.h; if (b.n) o.n = b.n; if (b.kind) o.k = b.kind; return o; }),
  water, rivers, green, plaza, labels,
};
fs.mkdirSync(out.replace(/[\\/][^\\/]+$/, ''), { recursive: true });
fs.writeFileSync(out, JSON.stringify(data));
const fc = [0, 0, 0, 0]; B.forEach(b => b.f.forEach(f => fc[f]++));
console.log(`roads ${roads.length} (named ${new Set(roads.map(r => r.n).filter(Boolean)).size}), buildings ${B.length}, walls party/side/front/yard ${fc.join('/')}, water ${water.length}, rivers ${rivers.length}, green ${green.length}, plaza ${plaza.length}, labels ${labels.length}, military areas skipped ${mil.length}, ${(fs.statSync(out).size / 1024).toFixed(0)} KB`);
console.log('kinds', JSON.stringify(B.reduce((m, b) => { if (b.kind) m[b.kind] = (m[b.kind] || 0) + 1; return m; }, {})), 'with levels', B.filter(b => b.lv).length, 'area median', B.map(b => b.A).sort((a, b) => a - b)[B.length >> 1].toFixed(0));
