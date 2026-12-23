// Reeds and tufts of grass along the edge of the large lakes. No map tells where they really grow: they stand in patches worked out from noise and leave most of
// the shore open, and they stay low, because from the shore road one shall look over them onto the water. Cards from the plant sheet of the fields, in pieces of
// 100 m that are drawn only near the player.
import * as THREE from 'three';
import { Mesher, hash } from './townkit.js';
import { noise } from './cuts.js';
import { plantMaterial, PLANT } from './crops.js';
import { month } from './season.js';

const PIECE = 100, SEEN = 150;
/** l.r = the outline of the water in this cell (land on the outer side); l.water = height of the water, l.tall = how much taller than usual; bare(i) = there is no bank along its side i (border of the cell, slit); near(box, pad) = streets there. */
export function reeds(town, ctx, l, bare, near) {
  const M = new Map(), m = month(), dry = m >= 11 || m <= 3, n = l.r.length, UP = [0, 1, 0];
  const piece = (x, z) => { const k = Math.floor(x / PIECE) + ',' + Math.floor(z / PIECE); if (!M.has(k)) M.set(k, { M: new Mesher(), x: 0, z: 0, n: 0 }); const o = M.get(k); o.x += x; o.z += z; o.n++; return o.M; };
  const card = (x, z, a, w, h, box, y, top, foot, lean = 0) => { const X = Math.cos(a) * w / 2, Z = Math.sin(a) * w / 2, k = piece(x, z), lx = -Math.sin(a) * lean * h, lz = Math.cos(a) * lean * h, [u, v, U, V] = box, c = [[[x - X, y, z - Z], UP, [u + 0.002, v + 0.003], foot], [[x + X, y, z + Z], UP, [u + U - 0.002, v + 0.003], foot], [[x + X + lx, y + h, z + Z + lz], UP, [u + U - 0.002, v + V - 0.002], top], [[x - X + lx, y + h, z - Z + lz], UP, [u + 0.002, v + V - 0.002], top]]; for (const e of [0, 1, 2, 0, 2, 3]) k.vert(...c[e]); };
  for (let i = 0; i < n; i++) {
    const a = l.r[i], c = l.r[(i + 1) % n], L = Math.hypot(c[0] - a[0], c[1] - a[1]); if (L < 0.4 || bare(i)) continue; const dx = (c[0] - a[0]) / L, dz = (c[1] - a[1]) / L;
    for (let s = hash(a[0], a[1], 101) * 0.9, j = 0; s < L; s += 0.34 + hash(j, a[0], 102) * 0.5, j++) {
      const x = a[0] + dx * s, z = a[1] + dz * s; if (!town.inB(x, z)) continue; const p = noise(x / 34, z / 34, 14), r = hash(x, z, 103), q = hash(z, x, 104), t = hash(x, j, 105) * 3.14;
      if (p > 0.56) {      // a bed of reeds: out into the water, the thicker the patch the further
        const wide = Math.min(6, (p - 0.56) * 40), d = -0.6 + r * (0.8 + wide), X = x - dz * d, Z = z + dx * d; if (near([X, Z, X, Z], 1.5).length) continue; const e = 0.8 + q * 0.34, h = (0.55 + hash(j, z, 106) * 0.75) * (0.7 + Math.min(0.4, (p - 0.56) * 3)), g = hash(j, x, 107), top = dry ? [(0.62 + g * 0.26) * e, (0.62 + g * 0.1) * e, 0.36 * e] : [0.56 * e, (0.74 + g * 0.1) * e, 0.38 * e], foot = dry ? [0.3 * e, 0.29 * e, 0.17 * e] : [0.22 * e, 0.32 * e, 0.15 * e], lean = (g - 0.5) * 0.5;
        for (const o of [0, 1.25]) card(X, Z, t + o, 0.55 + q * 0.5, h * (l.tall || 1), g < 0.45 ? PLANT.tuft : PLANT.grass, l.water ?? 0.03, top, foot, o ? -lean : lean);      // leaves of rice and grass drawn out to the height of reeds
      } else if (p > 0.38 && r < 0.62) {      // tufts on the bank
        const d = 0.3 + q * 1.5, X = x + dz * d, Z = z - dx * d; if (near([X, Z, X, Z], 0.6).length) continue; const e = 0.8 + q * 0.3, h = 0.24 + hash(j, z, 108) * 0.26, top = dry ? [0.92 * e, 0.86 * e, 0.6 * e] : [0.8 * e, 0.92 * e, 0.6 * e], foot = [0.44 * e, 0.46 * e, 0.3 * e];
        for (const o of [0, 1.4]) card(X, Z, t + o, 0.7 + r * 0.6, h, PLANT.grass, 0.01, top, foot);
      }
    }
  }
  for (const o of M.values()) { const g = new THREE.Group(), b = o.M.build(plantMaterial(), { cast: false }); b.name = g.name = 'reeds'; g.add(b); ctx.root.add(g); (town.close ||= []).push({ g, x: o.x / o.n, z: o.z / o.n, r: SEEN }); }
}
