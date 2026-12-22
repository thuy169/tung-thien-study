// Houses along the streets inside the school's own square of ground (600 × 600 m), which has no cells of map data: world.js builds
// the school, the lake, the shops and the first rows; the rest of the street sides is filled here, in the same form as
// tools/fill-houses.mjs does it for the big map. What stands there already is found with the world's own colliders.
import { EAST, eastNear, front as frontXZ } from './roads.js';
import { FENCE } from './world.js';
import { pointInPoly } from './kit.js';
import { inWater } from './boats.js';
import { rowRings, packRow } from './rows.js';

const OFF = 9.5;      // centre line to house fronts: 6 m of road, 3 m of pavement
const STREETS = [EAST, [[299.5, -78], [120, -78]]], GATE = frontXZ(76, 0);

export function campusData(coll) {
  const fill = [], wall = [], plots = [];
  const taken = (x, z, pad) => Math.abs(x) > 299.6 || Math.abs(z) > 299.6 || coll.pointBlocked(x, 1, z, pad) || inWater(x, z) || pointInPoly(x, z, FENCE);
  const onStreet = (x, z, k) => eastNear(x, z).d < OFF - k || Math.abs(z + 78) < OFF - k;
  const free = (q) => {
    for (let i = 0; i < 4; i++) {
      const a = q[i], b = q[(i + 1) % 4], c = q[(i + 2) % 4], L = Math.hypot(b[0] - a[0], b[1] - a[1]);
      if (L < 3.2 || (b[0] - a[0]) * (c[1] - b[1]) - (b[1] - a[1]) * (c[0] - b[0]) <= 0) return false;
    }
    for (let u = 0; u <= 6; u++) for (let v = 0; v <= 8; v++) {      // the whole plot, not only its edge
      const x0 = q[0][0] + (q[1][0] - q[0][0]) * u / 6, z0 = q[0][1] + (q[1][1] - q[0][1]) * u / 6, x1 = q[3][0] + (q[2][0] - q[3][0]) * u / 6, z1 = q[3][1] + (q[2][1] - q[3][1]) * u / 6;
      const x = x0 + (x1 - x0) * v / 8, z = z0 + (z1 - z0) * v / 8;
      if (taken(x, z, 0.5) || onStreet(x, z, 0.4) || plots.some(p => pointInPoly(x, z, p))) return false;
    }
    return true;
  };
  for (const st of STREETS) for (const p of [st, st.slice().reverse()]) {
    const acc = [0]; for (let i = 1; i < p.length; i++) acc.push(acc[i - 1] + Math.hypot(p[i][0] - p[i - 1][0], p[i][1] - p[i - 1][1]));
    const L = acc.at(-1), pos = (s) => { s = Math.max(0, Math.min(L, s)); let i = 0; while (i < p.length - 2 && acc[i + 1] < s) i++; const t = (s - acc[i]) / (acc[i + 1] - acc[i]); return [p[i][0] + (p[i + 1][0] - p[i][0]) * t, p[i][1] + (p[i + 1][1] - p[i][1]) * t]; };
    const front = (s) => { const a = pos(s - 5), b = pos(s + 5), c = pos(s), l = Math.hypot(b[0] - a[0], b[1] - a[1]); return [c[0] - (b[1] - a[1]) / l * OFF, c[1] + (b[0] - a[0]) / l * OFF]; };
    const covered = []; let row = null, dep = 0, s = 0.5, s0 = 0;
    const flush = () => { if (row) { plots.push(...rowRings(row, dep)); covered.push([s0, s]); fill.push({ d: dep, s: 1, p: packRow(row) }); } row = null; };
    while (s < L - 4) {
      const w = Math.min(4.8 + Math.abs(Math.sin(s * 12.9)) * 3.2, L - s), b = front(s + w);
      if (row) { const rr = [...row, b]; if (rowRings(rr, dep).slice(-2).every(free)) { row = rr; s += w; } else { flush(); s += 0.3; } continue; }
      const a = front(s), d = [11, 8, 5.5].find(d => free(rowRings([a, b], d)[0]));
      if (d) { row = [a, b]; dep = d; s0 = s; s += w; } else s += 1;
    }
    flush();
    // a low wall wherever nothing at all would stop you within 8 m of the pavement
    let run = []; const end = () => { if (run.length > 2) for (let i = 0; i < run.length - 1; i += 8) { const r = run.slice(i, i + 9); if (r.length > 1) wall.push(packRow([r[0], r.at(-1)])); } run = []; };
    for (let q = 1; q < L; q += 1) {
      const [x, z] = front(q), c = pos(q), nx = (x - c[0]) / OFF, nz = (z - c[1]) / OFF;
      let stop = covered.some(k => k[0] <= q && q <= k[1]) || onStreet(x, z, 1) || Math.hypot(x - GATE[0], z - GATE[1]) < 9;      // (never across the school gate)
      for (let d = -0.4; d < 8 && !stop; d += 0.4) stop = coll.pointBlocked(x + nx * d, 0.8, z + nz * d, 0.2) || plots.some(p => pointInPoly(x + nx * d, z + nz * d, p));
      if (stop) end(); else run.push([x, z]);
    }
    end();
  }
  return { roads: [], buildings: [], green: [], water: [], plaza: [], rivers: [], labels: [], fill, wall };
}
