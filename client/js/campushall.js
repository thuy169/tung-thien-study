// Round hall: what one sees from close by – stone foot and transoms under the glass, portal with open doors, canopy on round columns,
// platform with steps and a ramp; inside: lamps, floor rings, honour board, reception counter. Also the lobby's sofa and potted plant.
// Called from World.buildRotunda with { cx, cz, R, th0 } (th0 = half the arc of the glass wall).
import * as THREE from 'three';
import { softBox, runMould, turned } from './campuskit.js';
import { rods } from './campusgate.js';

const V3 = THREE.Vector3, disc = (r, n = 14) => new THREE.CircleGeometry(r, n).rotateX(Math.PI / 2);      // (looking down)
const arc = (cx, cz, r, a0, a1, n) => Array.from({ length: n + 1 }, (_, i) => { const a = a0 + (a1 - a0) * i / n; return [cx + Math.cos(a) * r, cz + Math.sin(a) * r]; });

export function hallFront(W, { cx, cz, R, th0, y, top }) {
  const M = W.M, b = W.b, gap = 0.2197;      // half angle of the entrance: the four bays without glass
  // stone foot and two transoms round the glass, once on each side of the entrance (walked so that the outside lies on the left)
  for (const [a0, a1] of [[-th0, -gap], [gap, th0]]) {
    b.add(M.stone, runMould(arc(cx, cz, R - 0.1, a0, a1, 22), [[0.17, 0], [0.17, 0.52], [0.13, 0.57], [0.0, 0.57]], { tile: 1.6, caps: true }));
    for (const h of [2.35, 2.95]) b.add(M.frame, runMould(arc(cx, cz, R - 0.1, a0, a1, 22), [[0.0, h], [0.07, h], [0.07, h + 0.055], [0.0, h + 0.055]], { tile: 1 }));
  }
  for (const a of [0.36, 0.95, 1.55, 2.15]) for (const s of [-1, 1]) {      // round columns just behind the glass
    const x = cx + Math.cos(a) * (R - 0.75), z = cz + s * Math.sin(a) * (R - 0.75); b.geo(M.white, turned([[0.27, 0], [0.27, 0.1], [0.2, 0.13], [0.2, top - y - 0.12], [0.28, top - y]], 14), [x, y, z]); W.coll.aabb(x - 0.2, x + 0.2, z - 0.2, z + 0.2, y, top);
  }
  // portal: posts, a transom, glass above and beside the door, both leaves standing open
  const px = cx + (R - 0.1) * Math.cos(gap) + 0.04, w = 2.05, d = 1.32;
  for (const z of [-w + 0.03, -d, d, w - 0.03]) b.box(M.frame, 0.12, 3.2 - y, 0.08, px, (y + 3.2) / 2, cz + z); b.box(M.frame, 0.14, 0.12, w * 2, px, 2.56, cz); b.box(M.curtain, 0.02, 0.58, w * 2 - 0.1, px, 2.91, cz, { tile: 0 });
  for (const s of [-1, 1]) {
    const z = cz + s * (w + d) / 2; b.box(M.curtain, 0.02, 2.2, w - d, px, y + 1.1, z, { tile: 0 }); b.box(M.frame, 0.08, 0.14, w - d, px, y + 0.07, z); b.box(M.frame, 0.06, 0.05, w - d, px, y + 0.95, z); W.coll.aabb(px - 0.06, px + 0.06, z - (w - d) / 2, z + (w - d) / 2, y, 3.2);
    const lz = cz + s * (d - 0.03), L = 1.26, x0 = px + 0.05; b.box(M.curtain, L - 0.12, 2.04, 0.02, x0 + L / 2, y + 1.1, lz, { tile: 0 });
    for (const x of [x0 + 0.04, x0 + L - 0.04]) b.box(M.steel, 0.07, 2.16, 0.045, x, y + 1.1, lz); for (const h of [0.08, 2.14]) b.box(M.steel, L, 0.1, 0.045, x0 + L / 2, y + h, lz); for (const o of [-0.06, 0.06]) b.box(M.steel, 0.03, 0.6, 0.03, x0 + L - 0.16, y + 1.05, lz + o);
    W.coll.aabb(x0, x0 + L, lz - 0.04, lz + 0.04, y, y + 2.2);
  }
  // platform level with the floor inside, a step in front and on the south side, a ramp with a handrail on the north side
  const x1 = cx + R + 3.1, x0 = cx + R - 0.42, H = 3.5, slab = (ax, bx, az, bz, h) => { b.box(M.stair, bx - ax, h, bz - az, (ax + bx) / 2, h / 2, (az + bz) / 2, { tile: 1.5 }); W.fl.poly([[ax, az], [bx, az], [bx, bz], [ax, bz]], h); };
  slab(x0, x1, cz - H, cz + H, y); slab(x1 - 0.01, x1 + 0.36, cz - H, cz + H + 0.36, y / 2); slab(x0, x1, cz + H - 0.01, cz + H + 0.36, y / 2);
  for (const [ax, bx, az, bz, h] of [[x1 - 0.05, x1 + 0.012, cz - H, cz + H, y], [x1 + 0.31, x1 + 0.372, cz - H, cz + H + 0.36, y / 2]]) b.box(M.black, bx - ax, 0.02, bz - az, (ax + bx) / 2, h + 0.002, (az + bz) / 2, { tile: 1 });      // dark nosings: the edge must be seen
  b.box(M.black, 1.5, 0.014, 2.3, px + 0.1, y + 0.007, cz, { tile: 1 });
  { const rx = x1 - 1.5, L = 3.3, z0 = cz - H, z1 = z0 - L, g = new THREE.BufferGeometry(), P = [[rx, 0.03, z1], [x1, 0.03, z1], [x1, y, z0], [rx, y, z0]], F = (p) => [p[0], 0, p[2]], pos = [];
    for (const q of [[P[0], P[3], P[2], P[1]], [P[1], P[2], F(P[2]), F(P[1])], [P[3], P[0], F(P[0]), F(P[3])]]) for (const i of [0, 1, 2, 0, 2, 3]) pos.push(...q[i]);
    g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(Array.from({ length: pos.length / 3 }, (_, i) => [pos[i * 3] / 1.5, (pos[i * 3 + 2] + pos[i * 3 + 1]) / 1.5]).flat(), 2)); g.computeVertexNormals(); b.add(M.stair, g);
    W.fl.ramp({ ox: rx, oz: z1, dx: 1, dz: 0, nx: 0, nz: 1, p(u, v) { return [this.ox + u, this.oz + v]; } }, 0, 1.5, 0, L, 0.03, y);
    const a = Math.atan2(y - 0.03, L), posts = []; for (let i = 0; i <= 3; i++) posts.push([x1 - 0.05, z1 + 0.1 + (L - 0.2) * i / 3]); b.add(M.steel, rods(posts, [[0.02, 0], [0.02, 1.02]])); for (const h of [0.55, 0.98]) b.box(M.steel, 0.045, 0.045, L, x1 - 0.05, h + (y + 0.03) / 2 - 0.06, (z0 + z1) / 2, { rx: -a });
    W.coll.aabb(x1 - 0.09, x1 - 0.01, z1, z0, 0, 1.1); }
  // canopy
  const cy = 3.4, cw = 3.62, mx = cx + R + 1.7; b.geo(M.white, softBox(cw, 0.26, 7.1, 0.04, 2), [mx, cy, cz]); b.geo(M.orange, softBox(cw + 0.08, 0.09, 7.18, 0.03, 2), [mx, cy + 0.15, cz]);
  for (const dz of [-3, 3]) { const x = cx + R + 2.95, z = cz + dz; b.geo(M.white, turned([[0.27, 0], [0.27, 0.07], [0.17, 0.14], [0.155, cy - y - 0.26], [0.24, cy - y - 0.12]], 16), [x, y, z]); W.coll.aabb(x - 0.17, x + 0.17, z - 0.17, z + 0.17, 0, cy); }
  for (const dx of [0.7, 2.5]) for (const dz of [-1.7, 1.7]) b.geo(M.tube, disc(0.13), [cx + R + dx, cy - 0.133, cz + dz]);
}

export function hallLobby(W, { cx, cz, y, top }) {
  const M = W.M, b = W.b;
  // ceiling: a hanging ring of light round the column, small lamps in a circle; the same circle again in the floor
  const ring = (r, prof, n = 36) => runMould(arc(cx - 2, cz, r, 0, Math.PI * 2, n).slice(0, n), prof, { closed: true, tile: 1 }), h = top - 0.3;
  b.add(M.white, ring(2.35, [[-0.3, h], [0, h], [0, h + 0.12], [-0.3, h + 0.12], [-0.3, h]])); b.add(M.tube, ring(2.16, [[-0.08, h - 0.004], [0.08, h - 0.004]])); b.add(M.steel, rods([0, 1, 2, 3].map(k => [cx - 2 + 2.2 * Math.cos(k * 1.571 + 0.6), cz + 2.2 * Math.sin(k * 1.571 + 0.6)]), [[0.008, h + 0.1], [0.008, top]]));
  for (let i = 0; i < 11; i++) { const a = -2.1 + i * 0.42; b.geo(M.tube, disc(0.11, 10), [cx + Math.cos(a) * 6.7, top - 0.006, cz + Math.sin(a) * 6.7]); }
  const flat = (r0, r1, mat, n = 40) => b.geo(mat, new THREE.RingGeometry(r0, r1, n), [cx - 2, y + 0.005, cz], [-Math.PI / 2, 0, 0]); flat(2.0, 2.3, M.stone); flat(2.62, 2.7, M.orange);
  b.geo(M.stone, turned([[0.62, 0], [0.62, 0.3], [0.58, 0.34], [0.44, 0.34]], 20), [cx - 2, y, cz]);      // foot of the big column
  // honour board on a foot, framed; the back carries the plan of the school (World.buildFence hangs it there)
  const hx = cx + 3.2; b.geo(M.woodDark, softBox(0.56, 0.12, 4.7, 0.03, 1), [hx, y + 0.06, cz]); b.geo(M.woodDark, softBox(0.18, 2.62, 4.4, 0.03, 1), [hx, y + 1.4, cz]);
  for (const s of [-1, 1]) for (const [w, hh, yy, z] of [[4.4, 0.09, 2.74, 0], [4.4, 0.09, 0.27, 0], [0.09, 2.56, 1.5, -2.16], [0.09, 2.56, 1.5, 2.16]]) b.geo(M.orange, softBox(0.045, hh, w, 0.015, 1), [hx + s * 0.105, y + yy, cz + z]);
  // reception counter: battens in front, a pale top, the lower desk behind it
  const rx = cx - 5.5, rz = cz + 4; b.box(M.black, 0.42, 0.1, 3.06, rx, y + 0.05, rz, { tile: 1 }); b.geo(M.woodDark, softBox(0.46, 0.92, 3.2, 0.02, 1), [rx, y + 0.55, rz]);
  b.add(M.wood, rods(Array.from({ length: 27 }, (_, i) => [rx + 0.235, rz - 1.5 + i * 3.0 / 26]), [[0.018, y + 0.13], [0.018, y + 0.98]])); b.geo(M.white, softBox(0.7, 0.055, 3.36, 0.02, 1), [rx + 0.03, y + 1.035, rz]);
  b.geo(M.wood, softBox(0.6, 0.035, 3.1, 0.012, 1), [rx - 0.5, y + 0.74, rz]); for (const z of [-1.5, 1.5]) b.box(M.woodDark, 0.56, 0.72, 0.03, rx - 0.5, y + 0.36, rz + z, { tile: 1 });
  for (const z of [-0.8, 0.8]) { b.geo(M.black, softBox(0.03, 0.34, 0.56, 0.01, 1), [rx - 0.36, y + 1.0, rz + z]); b.box(M.black, 0.12, 0.09, 0.2, rx - 0.36, y + 0.79, rz + z); W.inst.place('chairBlue', rx - 1.15, y, rz + z, -Math.PI / 2); W.seatAt(rx - 1.15, y, rz + z, -Math.PI / 2, 0.46); }
  W.addLabel('Quầy hướng dẫn', 'Tiếp đón – Hỏi đáp', rx + 0.262, y + 0.62, rz, Math.PI / 2, 1.3, 0.4); W.coll.aabb(rx - 0.8, rx + 0.35, rz - 1.65, rz + 1.65, y, y + 1.1);
  W.interiorLightSpots.push(new V3(cx, top - 0.9, cz));
}

/** Sofa with cushions, 2.0 × 0.85 m, seat at 0.44 m (front = -z). */
export function defineSofa(I, M) {
  I.define('sofa', b => {
    const F = M.fabric, at = (g, x, y, z, rx = 0) => b.geo(F, g, [x, y, z], [rx, 0, 0]);
    b.add(M.metal, rods([[-0.88, -0.33], [0.88, -0.33], [-0.88, 0.33], [0.88, 0.33]], [[0.016, 0], [0.022, 0.13]])); at(softBox(1.96, 0.17, 0.8, 0.03), 0, 0.2, 0); at(softBox(1.94, 0.56, 0.17, 0.05), 0, 0.52, 0.335);
    for (const x of [-0.545, 0, 0.545]) { at(softBox(0.535, 0.17, 0.62, 0.055), x, 0.355, -0.08); at(softBox(0.52, 0.4, 0.15, 0.06), x, 0.63, 0.205, 0.2); }
    for (const x of [-0.905, 0.905]) at(softBox(0.17, 0.5, 0.82, 0.06), x, 0.38, 0);
  });
}
/** Glazed pot with a bushy plant of long arching leaves. */
export function definePot(I, M) {
  I.define('pot', b => {
    b.geo(M.white, turned([[0.15, 0], [0.2, 0.05], [0.235, 0.4], [0.262, 0.42], [0.262, 0.46], [0.225, 0.46], [0.21, 0.42]], 12), [0, 0, 0]); b.geo(M.soil, new THREE.CircleGeometry(0.215, 10), [0, 0.425, 0], [-Math.PI / 2, 0, 0]);
    const pos = [], n = 17; for (let i = 0; i < n; i++) {
      const a = i * 2.4, up = 0.52 + ((i * 7) % 5) * 0.13, out = 0.2 + ((i * 3) % 4) * 0.07, c = Math.cos(a), s = Math.sin(a), at = (t, side) => { const r = 0.03 + out * t * (0.5 + t * 0.7), h = 0.42 + up * (t * 1.45 - t * t * 0.62), w = 0.052 * Math.sin(Math.PI * Math.min(1, 0.12 + t * 0.88)) + 0.004; return [c * r - s * w * side, h, s * r + c * w * side]; };
      for (let k = 0; k < 3; k++) { const A = at(k / 3, -1), B = at(k / 3, 1), C = at((k + 1) / 3, 1), D = at((k + 1) / 3, -1); for (const q of [[A, B, C, A, C, D], [A, C, B, A, D, C]]) for (const p of q) pos.push(...p); }
    }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(new Float32Array(pos.length / 3 * 2), 2)); g.computeVertexNormals(); b.add(M.green, g);
  });
}
