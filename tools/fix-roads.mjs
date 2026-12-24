// Two corrections of the streets in the baked map cells, made last of all (after fill-houses.mjs, and again whenever cells were baked, surveyed or filled anew):
//   node tools/fix-roads.mjs <client/data/region>
// 1) Đường tỉnh 416 has the same two lanes everywhere: 6.5 m of asphalt, as measured beside the school (client/js/roads.js: EAST_W); the map had given it 11 m, the default of its class.
//    Houses, trees and lamps stay where they are; along the surveyed part (tools/survey/dt416-son-loc.mjs) the pavement is laid on up to the asphalt.
// 2) The lanes round Nhà thờ Sơn Lộc, cut off at the border of the measured square round the school, run on: round the church (OpenStreetMap way 951420406) and over its forecourt to the lane at the gate.
// Running it twice changes nothing more.
import fs from 'node:fs';
import { rowRings, unpackRow } from '../client/js/rows.js';
import { EAST_W } from '../client/js/roads.js';
const D = process.argv[2], CELL = 300, files = fs.readdirSync(D).filter(f => /^r_.*\.json$/.test(f)), tiles = files.map(f => JSON.parse(fs.readFileSync(D + '/' + f, 'utf8'))), was = tiles.map(t => JSON.stringify(t)), cells = new Map(tiles.flatMap(t => Object.entries(t)));
const same = (a, b) => JSON.stringify(a) === JSON.stringify(b), m = (p) => [p[0] / 10, p[1] / 10], T = (p) => p.map(v => Math.round(v * 10)), hash = (a, b = 0, c = 0) => { const s = Math.sin(a * 127.1 + b * 311.7 + c * 74.7) * 43758.5453; return s - Math.floor(s); };      // hash: as in townkit.js
const inPoly = (x, z, r) => { let c = false; for (let i = 0, j = r.length - 1; i < r.length; j = i++) { const a = r[i], b = r[j]; if ((a[1] > z) !== (b[1] > z) && x < (b[0] - a[0]) * (z - a[1]) / (b[1] - a[1]) + a[0]) c = !c; } return c; };
const segDist = (x, z, a, b) => { const dx = b[0] - a[0], dz = b[1] - a[1], t = Math.max(0, Math.min(1, ((x - a[0]) * dx + (z - a[1]) * dz) / (dx * dx + dz * dz || 1))); return Math.hypot(x - a[0] - dx * t, z - a[1] - dz * t); };

// ---------------------------------------------------------------- 1) Đường tỉnh 416
const NAME = 'Đường tỉnh 416', own = (r) => r.n === NAME && r.k === 'r' && !r.x, side = 8.2;      // side: how far from the middle its surveyed pavement reaches (the houses begin at 8 m)
let km = 0, nTree = 0, nLamp = 0, nPave = 0, nNear = 0; const narrowed = new Map();
for (const [k, c] of cells) {
  const [cx, cz] = k.split(',').map(Number), [x0, z0] = [cx * CELL, cz * CELL], wide = c.roads.filter(r => own(r) && r.w > EAST_W); if (!c.roads.some(own)) continue;
  if (wide.length) {
    // the trees and lamps that town.js puts along a street of 8 m or more are written down where they stand now, otherwise they would go
    const plots = [...c.buildings.map(b => b.r.map(m)), ...(c.fill || []).flatMap(w => rowRings(unpackRow(w.p), w.d, w.g))], clear = [...(c.clear || []), ...(c.nc || [])].map(q => q.map(m)), L = [...c.roads.filter(r => r.k === 'r').map(r => [r.w, r.p.map(m)]), ...(c.nr || []).map(([w, , ...q]) => [w / 10, [m(q), m(q.slice(2))]])];
    const free = (x, z, pad) => x >= x0 - 6 && x <= x0 + CELL + 6 && z >= z0 - 6 && z <= z0 + CELL + 6 && !plots.some(r => inPoly(x, z, r)) && !clear.some(r => inPoly(x, z, r)) && !L.some(([w, p]) => p.slice(1).some((b, i) => segDist(x, z, p[i], b) < w / 2 + pad));
    for (const r of wide) {
      const p = r.p.map(m); let acc = 0, tree = (c.nt || []).includes(NAME) ? Infinity : 9, lamp = r.nv ? Infinity : 4, sd = 1;
      for (let i = 0; i < p.length - 1; i++) {
        const a = p[i], b = p[i + 1], l = Math.hypot(b[0] - a[0], b[1] - a[1]); if (l < 0.5) { acc += l; continue; } const dx = (b[0] - a[0]) / l, dz = (b[1] - a[1]) / l, e = r.w / 2 + 1.15, at = (s, o) => [a[0] + dx * s - dz * e * o, a[1] + dz * s + dx * e * o];
        for (; tree <= acc + l; tree += 17, sd = -sd) { const [x, z] = at(tree - acc, sd); if (free(x, z, 0.4)) { (c.tree ||= []).push([...T([x, z]), +(0.8 + hash(x, z) * 0.5).toFixed(2)]); nTree++; } }
        for (; lamp <= acc + l; lamp += 34) { const o = Math.round(lamp / 34) % 2 ? 1 : -1, [x, z] = at(lamp - acc, o); if (free(x, z, 0.3)) { (c.lp ||= []).push([...T([x, z]), +Math.atan2(-dx * o, dz * o).toFixed(3)]); nLamp++; } }
        acc += l;
      }
      km += acc / 1000;
    }
    for (const r of wide) r.w = EAST_W;
  }
  // the surveyed part (its houses, trees and paving are known) keeps its tiles, everywhere else the road runs between earth and concrete as beside the school (nv: no pavement)
  const town = (c.nt || []).includes(NAME) && z0 < -300;
  for (const r of c.roads) if (own(r)) {
    r.p.forEach((b, i) => { if (i) narrowed.set([...r.p[i - 1], ...b].join(), EAST_W * 10); }); if (!town) { r.nv = 1; continue; } r.pv ||= 'terrazzo';
    const p = r.p.map(m), n = p.length, off = (i, o) => { const a = p[Math.max(0, i - 1)], q = p[i], b = p[Math.min(n - 1, i + 1)]; let ux = q[0] - a[0], uz = q[1] - a[1], vx = b[0] - q[0], vz = b[1] - q[1]; if (!i) { ux = vx; uz = vz; } if (i === n - 1) { vx = ux; vz = uz; } const u = Math.hypot(ux, uz), v = Math.hypot(vx, vz); ux /= u; uz /= u; vx /= v; vz /= v; let x = ux + vx, z = uz + vz; const s = Math.hypot(x, z); x /= s; z /= s; const h = o / Math.max(0.5, x * ux + z * uz); return [q[0] - z * h, q[1] + x * h]; };
    for (let i = 0; i < n - 1; i++) for (const s of [1, -1]) {
      const parts = Math.max(1, Math.ceil(Math.hypot(p[i + 1][0] - p[i][0], p[i + 1][1] - p[i][1]) / 20)), edge = (o, j) => { const a = off(i, o), b = off(i + 1, o), t = j / parts; return [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t]; };
      for (let j = 0; j < parts; j++) {      // from the asphalt out to the strips laid by the survey, or to where they would begin and end
        const piece = (o) => [edge(s * (EAST_W / 2 - 0.1), j), edge(s * (EAST_W / 2 - 0.1), j + 1), edge(s * o, j + 1), edge(s * o, j)].map(T), a = piece(7.02), b = piece(side); c.pave = (c.pave || []).filter(q => !same(q, a) && !same(q, b));
        const e = edge(s * 7.6, j + 0.5); c.pave.push(c.pave.some(q => inPoly(...e, q.map(m))) ? a : b); nPave++;
      }
    }
  }
}
for (const c of cells.values()) for (const q of c.nr || []) { const w = narrowed.get(q.slice(2).join()); if (w && q[0] !== w) { q[0] = w; nNear++; } }

// ---------------------------------------------------------------- 2) the lanes at Nhà thờ Sơn Lộc
const LANES = [
  ['-1,-1', 3.5, [[-31.3, -300], [-31.9, -297.6], [-34.5, -293.3], [-72.7, -263.7], [-76.6, -264.3], [-91.2, -282.5], [-90.8, -286.4], [-74.1, -300]]],      // round the church; the two bends at its front are a little cut
  ['-1,-1', 3.5, [[-84.2, -273.8], [-88, -255], [-90, -240], [-90, -227.6]]],      // over the paved forecourt to the drive that comes in from Ngõ 183
];
let nLane = 0; for (const [k, w, p] of LANES) { const c = cells.get(k), q = p.map(T); if (!c) continue; if (!c.roads.some(r => same(r.p, q))) nLane++; c.roads = c.roads.filter(r => !same(r.p, q)); c.roads.push({ n: '', k: 'r', w, p: q }); }

let n = 0; tiles.forEach((t, i) => { const s = JSON.stringify(t); if (s !== was[i]) { fs.writeFileSync(D + '/' + files[i], s); n++; } });
console.log(`${NAME}: ${km.toFixed(1)} km now ${EAST_W} m wide, ${nTree} trees and ${nLamp} lamps written down where they stood, ${nPave} pieces of pavement, ${nNear} ends in neighbouring cells; ${nLane} lanes added at Nhà thờ Sơn Lộc; ${n} files changed`);
