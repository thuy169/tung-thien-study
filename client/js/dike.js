// The dike of the Red River between Phú Thịnh and Phố Lê Lợi: a raised body of earth with grass slopes, the road with its two lanes on the crown, ramps where streets climb onto it. The map cells
// know nothing of it but that nothing grows and no house stands there (tools/dike.mjs, which also works out all cross-sections); it simply lies over their flat ground and streets.
// Its height is part of the ground itself (Floors.land in kit.js), not a floor over it: nobody can get under it, whatever has asked for the ground before the meshes were there.
// Course and embankment: © OpenStreetMap contributors; height, slopes, ramps and posts: chosen (the usual look of such a dike), not measured.
import * as THREE from 'three';
import { Mesher, hash } from './townkit.js';
import { landOf } from './dikeland.js';
import { shared } from './town.js';

const GRASS = [0.86, 0.92, 0.7], CONC = [1.5, 1.47, 1.38], TRACK = [1.5, 1.12, 0.76], EDGE = [2.0, 1.97, 1.86], WHITE = [0.95, 0.95, 0.92], YELLOW = [0.93, 0.8, 0.42], POST = [0.86, 0.85, 0.8], RED = [0.62, 0.05, 0.04];
const ROAD = 0.034, PART = 50, UP = [0, 1, 0];      // ROAD: asphalt over the earth, as on the flat; PART: cross-sections in one piece of the picture (200 m)

export class Dike {
  constructor(world) { this.world = world; this.parts = []; }
  /** The cross-sections; without them (file missing) the land stays flat. */
  async load() {
    const r = await fetch('data/dike.json').catch(() => null), d = r?.ok ? await r.json().catch(() => null) : null; if (!d?.bodies) return;
    this.bodies = d.bodies.map(b => ({ ...b, N: b.p.map((_, i) => { const a = b.p[Math.max(0, i - 1)], c = b.p[Math.min(b.p.length - 1, i + 1)], l = Math.hypot(c[0] - a[0], c[1] - a[1]) || 1; return [-(c[1] - a[1]) / l, (c[0] - a[0]) / l]; }) }));
    const main = this.bodies.find(b => b.d), n = Math.ceil((main.p.length - 1) / PART); this.world.fl.land = this.land = landOf(d.bodies);
    this.parts = Array.from({ length: n }, (_, i) => { const q = main.p.slice(i * PART, (i + 1) * PART + 1), m = q[q.length >> 1]; return { x: m[0], z: m[1], r: Math.max(...q.map(p => Math.hypot(p[0] - m[0], p[1] - m[1]))) + 30, list: [[main, i * PART, i * PART + q.length - 1]], g: null }; });
    for (const b of this.bodies) if (b !== main) { const m = b.p[b.p.length >> 1]; this.parts.reduce((a, c) => (Math.hypot(c.x - m[0], c.z - m[1]) < Math.hypot(a.x - m[0], a.z - m[1]) ? c : a)).list.push([b, 0, b.p.length - 1]); }
    this.posts();
  }
  /** Is this spot on the road of another body (a street that joins)? */
  joins(self, x, z, pad) { return this.bodies.some(b => b !== self && b.p.some((A, i) => { const B = b.p[i + 1]; if (!B || Math.abs(A[0] - x) + Math.abs(A[1] - z) > 30) return false; const dx = B[0] - A[0], dz = B[1] - A[1], t = Math.max(0, Math.min(1, ((x - A[0]) * dx + (z - A[1]) * dz) / (dx * dx + dz * dz || 1))); return Math.hypot(x - A[0] - dx * t, z - A[1] - dz * t) < A[3] / 2 + pad; })); }
  /** White posts with a red head along both edges of the crown, open where a street comes up; one bumps into them also while the picture of them is still missing. */
  posts() {
    const G = this.stakes = new Map(); for (const b of this.bodies) for (let i = b.d ? 2 : 3; i < b.p.length - 1; i += b.d ? 2 : 3) for (const s of [-1, 1]) {
      const p = b.p[i], o = (p[3] / 2 + b.v - 0.22) * s, x = p[0] + b.N[i][0] * o, z = p[1] + b.N[i][1] * o; if (p[2] < 0.9 || this.joins(b, x, z, b.d ? 1.3 : 0.6) || Math.abs(this.land(x, z) - p[2]) > 0.12) continue;
      this.world.coll.aabb(x - 0.08, x + 0.08, z - 0.08, z + 0.08, p[2] - 0.6, p[2] + 0.85); if (!G.has(b)) G.set(b, []); G.get(b).push([i, x, z, p[2], ...b.N[i]]);
    }
  }
  /** Shows what lies nearer than R, builds it when somebody comes near for the first time. */
  show(x, z, R) { for (const q of this.parts) { const on = Math.hypot(x - q.x, z - q.z) - q.r < R; if (on && !q.g) this.build(q); if (q.g) q.g.visible = on; } }
  build(q) {
    const SH = shared(this.world.M), grass = new Mesher(), asph = new Mesher(), paint = new Mesher(), plain = new Mesher(), g = q.g = new THREE.Group(); g.name = 'dike';
    /** Piece between two cross-sections: from o (at i), O (at j) to p, P metres beside the middle, y above the earth there. */
    const lay = (M, b, i, j, a, c, col, tile, lift) => { const V = (k, [o, y]) => [b.p[k][0] + b.N[k][0] * o, y + lift, b.p[k][1] + b.N[k][1] * o], U = (v) => [v[0] / tile, v[2] / tile], A = V(i, a(i)), B = V(j, a(j)), C = V(j, c(j)), D = V(i, c(i)); M.tri(A, B, C, U(A), U(B), U(C), col, UP); M.tri(A, C, D, U(A), U(C), U(D), col, UP); };
    /** The part of a round head between two directions: the end of a body, or the outer side of a bend. */
    const fan = (b, i, from, turn) => { const p = b.p[i], n = b.N[i], r = p[3] / 2, U = (v, t) => [v[0] / t, v[2] / t], at = (a, o, y) => [p[0] + Math.cos(a) * o, y, p[1] + Math.sin(a) * o]; const parts = Math.max(1, Math.ceil(Math.abs(turn) * 2.5)); for (let k = 0; k < parts; k++) { const a = from + turn * k / parts, c = from + turn * (k + 1) / parts, f = (e) => r + b.v + (Math.cos(e) * n[0] + Math.sin(e) * n[1] > 0 ? p[5] : p[4]), m = f((a + c) / 2), M = [p[0], p[2], p[1]], A = at(a, r + b.v, p[2]), C = at(c, r + b.v, p[2]), E = at(a, m, 0), F = at(c, m, 0); grass.tri(M, A, C, U(M, 5), U(A, 5), U(C, 5), GRASS, UP); grass.tri(A, E, F, U(A, 5), U(E, 5), U(F, 5), GRASS, UP); grass.tri(A, F, C, U(A, 5), U(F, 5), U(C, 5), GRASS, UP); const y = p[2] + ROAD, m2 = [p[0], y, p[1]], a2 = at(a, r, y), c2 = at(c, r, y); asph.tri(m2, a2, c2, U(m2, 6), U(a2, 6), U(c2, 6), tone(b), UP); } };
    const tone = (b) => (b.s === 'c' ? CONC : b.s === 'e' ? TRACK : [1, 1, 1]);
    for (const [b, i0, i1] of q.list) {
      const P = b.p, w = (k) => P[k][3] / 2, c = (k) => w(k) + b.v, h = (k) => P[k][2]; let run = i0 * 4;
      for (let i = i0; i < i1; i++) {
        const j = i + 1; run += 4; if (h(i) < 0.01 && h(j) < 0.01) continue;
        for (const s of [-1, 1]) {      // slopes in two bands with the tufts and bare spots of such grass, the verge, a rim of concrete along the asphalt
          const m = (k) => P[k][s < 0 ? 4 : 5], t = 0.9 + hash(i, s, 3) * 0.16, col = [GRASS[0] * t * (hash(i, s, 4) < 0.18 ? 1.12 : 1), GRASS[1] * t, GRASS[2] * t], low = col.map(v => v * 0.92), at = (f, y) => (k) => [s * (c(k) + m(k) * f), h(k) * y];
          lay(grass, b, i, j, at(0, 1), at(0.5, 0.5), col, 5, 0); lay(grass, b, i, j, at(0.5, 0.5), at(1, 0), low, 5, 0); lay(grass, b, i, j, (k) => [s * (c(k) + m(k)), 0], (k) => [s * (c(k) + m(k) + 0.25), -0.08], low, 5, 0);
          lay(grass, b, i, j, (k) => [s * (w(k) - 0.1), h(k)], (k) => [s * c(k), h(k)], GRASS, 5, 0); if (b.d) lay(asph, b, i, j, (k) => [s * (w(k) - 0.05), h(k)], (k) => [s * (w(k) + 0.24), h(k)], EDGE, 6, 0.03);
        }
        lay(asph, b, i, j, (k) => [-w(k), h(k)], (k) => [w(k), h(k)], tone(b), 6, ROAD); if (!b.d) continue;
        for (const s of [-1, 1]) if (!this.joins(b, P[i][0] + b.N[i][0] * s * (w(i) + 0.7), P[i][1] + b.N[i][1] * s * (w(i) + 0.7), 0.3)) lay(paint, b, i, j, (k) => [s * (w(k) - 0.32), h(k)], (k) => [s * (w(k) - 0.2), h(k)], WHITE, 6, ROAD + 0.008);
        if (i % 2) lay(paint, b, i, j, (k) => [-0.075, h(k)], (k) => [0.075, h(k)], YELLOW, 6, ROAD + 0.008);      // 4 m of the broken line between the lanes, 4 m of gap
      }
      const way = (k) => Math.atan2(P[k + 1][1] - P[k][1], P[k + 1][0] - P[k][0]); for (let i = i0; i <= i1; i++) {
        if (h(i) < 0.03) continue; if (i > i0 && i < i1) { const e = way(i - 1), t = Math.atan2(Math.sin(way(i) - e), Math.cos(way(i) - e)); if (Math.abs(t) > 0.02) fan(b, i, e - Math.sign(t) * Math.PI / 2, t); }
        else if (i === 0 && b.e[0]) fan(b, i, way(0) + Math.PI / 2, Math.PI); else if (i === P.length - 1 && b.e[1]) fan(b, i, way(i - 1) - Math.PI / 2, Math.PI);
      }
      for (const [i, x, z, y, nx, nz] of this.stakes.get(b) || []) if (i >= i0 && i < i1 + (b.d ? 0 : 1)) { plain.box(x, z, nx, nz, 0.07, 0.07, y - 0.1, y + 0.6, POST); plain.box(x, z, nx, nz, 0.072, 0.072, y + 0.6, y + 0.82, RED); }
    }
    for (const [M, mat, cast] of [[grass, SH.lawn, false], [asph, SH.asphalt, false], [paint, SH.paint, false], [plain, SH.plain, true]]) if (M.p.length) { const o = M.build(mat, { cast }); o.matrixAutoUpdate = false; o.updateMatrix(); g.add(o); }
    g.matrixAutoUpdate = false; this.world.root.add(g); g.updateMatrixWorld(true);
  }
}
