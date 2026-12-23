// Ground of the school yard and the garden: paths with clean corners and kerbs, lamp posts, benches, foot of the flagpole, flower beds.
// Called from campusplan.js; everything is merged into the materials of those zones.
import * as THREE from 'three';
import { hash } from './townkit.js';
import { ringMould, runMould, softBox, strip, stripEdges, turned } from './campuskit.js';
import { plantBed, planterRing } from './campustrees.js';
import { pipe, stick } from './campussport.js';
import { flowerTexture } from './textures.js';

/** Concrete kerb, 12 cm wide and 9 cm high, along a way; its outer side is on the left when walking. */
const kerb = (W, way) => W.b.add(W.M.concrete, runMould(way, [[0, 0], [0, 0.07], [-0.02, 0.09], [-0.1, 0.09], [-0.12, 0.07], [-0.12, 0.02]], { tile: 1, caps: true }));
/** A path of constant width with mitred corners and a kerb on both sides. */
export function pathWay(W, way, w, mat, { y = 0.04, tile = 2, kerbs = true } = {}) {
  W.b.add(mat, strip(way, w, y, tile)); if (!kerbs) return; const [L, R] = stripEdges(way, w, 0.1); kerb(W, L); kerb(W, R.reverse());
}

/** Prototypes: lamp post (its light sits at (0, 4, -0.6)), park bench of slats on two bent frames. */
export function defineYard(I, M) {
  I.define('lampPost', b => {
    b.geo(M.metal, turned([[0.17, 0], [0.17, 0.04], [0.11, 0.08], [0.1, 0.42], [0.07, 0.47], [0.05, 4.2]], 6), [0, 0, 0]); b.add(M.metal, stick([0, 4.12, 0.03], [0, 4.22, -0.45], 0.06));
    b.geo(M.metal, softBox(0.27, 0.07, 0.56, 0.03), [0, 4.22, -0.66]); b.box(M.lamp, 0.2, 0.03, 0.42, 0, 4.175, -0.66);
  });
  I.define('parkBench', b => {
    for (const z of [-0.17, -0.055, 0.06, 0.175]) b.box(M.wood, 1.6, 0.035, 0.095, 0, 0.445, z); for (const [y, z] of [[0.64, 0.255], [0.79, 0.295]]) b.box(M.wood, 1.6, 0.11, 0.03, 0, y, z, { rx: 0.24 });
    for (const x of [-0.62, 0.62]) for (const [P, Q] of [[[x, 0, -0.2], [x, 0.43, -0.16]], [[x, 0, 0.27], [x, 0.42, 0.18]], [[x, 0.41, -0.21], [x, 0.41, 0.23]], [[x, 0.41, 0.21], [x, 0.86, 0.33]]]) b.add(M.metal, pipe(P, Q, 0.028));
  });
}

/** All blossoms of the beds (W.flowers) as one instanced mesh. */
export function flowerMesh(list) {
  const im = new THREE.InstancedMesh(new THREE.PlaneGeometry(1, 1), new THREE.MeshStandardMaterial({ map: flowerTexture(), alphaTest: 0.4, side: THREE.DoubleSide, roughness: 0.85, name: 'flowers' }), list.length), m = new THREE.Matrix4(), q = new THREE.Quaternion(), c = new THREE.Color(), V = THREE.Vector3;
  list.forEach((l, i) => { im.setMatrixAt(i, m.compose(new V(...l.p), q.setFromEuler(new THREE.Euler(l.r[0], l.r[1], l.r[2], 'YXZ')), new V(l.s, l.s, l.s))); im.setColorAt(i, c.setHSL(l.hue[0], l.hue[1], l.hue[2] + (hash(i, 7) - 0.5) * 0.08)); });
  im.name = 'flowers'; im.receiveShadow = true; im.computeBoundingSphere(); return im;
}
/** Foot of the flagpole: two steps like the stage (brick, pale edge), a steel collar and the knob on top (h). */
export function poleFoot(W, x, z, h) {
  const M = W.M, b = W.b; b.geo(M.brickWall, ringMould(1.2, 1.2, [[-0.03, 0], [-0.03, 0.21]], 0.96), [x, 0, z]); b.geo(M.concrete, ringMould(1.2, 1.2, [[-0.03, 0.2], [0, 0.205], [0, 0.28], [-0.02, 0.3], [-0.52, 0.3]], 1.2), [x, 0, z]);
  b.geo(M.brickWall, ringMould(0.7, 0.7, [[-0.03, 0.3], [-0.03, 0.51]], 0.96), [x, 0, z]); b.geo(M.concrete, ringMould(0.7, 0.7, [[-0.03, 0.5], [0, 0.505], [0, 0.58], [-0.02, 0.6], [-0.7, 0.6]], 1.2), [x, 0, z]);
  b.geo(M.steel, turned([[0.17, 0], [0.17, 0.03], [0.1, 0.06], [0.085, 0.2], [0.07, 0.21]], 14), [x, 0.6, z]); b.geo(M.steel, turned([[0.02, -0.02], [0.07, 0.02], [0.085, 0.08], [0.06, 0.14], [0, 0.17]], 10), [x, h, z]);
}
/** Flower bed 2.2 × 1.1 m: brick edge with a cap to sit on (0.35 m), clipped green, flowers of one colour. */
export function flowerBed(W, x, z, hue) {
  const M = W.M, b = W.b, hx = 1.1, hz = 0.55, [wall, cap] = planterRing(hx, hz, 0.25, 0.2); b.geo(M.brickWall, wall, [x, 0, z]); b.geo(M.concrete, cap, [x, 0, z]); b.geo(M.soil, new THREE.PlaneGeometry(1.84, 0.74), [x, 0.31, z], [-Math.PI / 2, 0, 0]);
  plantBed(W.leafCards, x, z, 0.29, hx - 0.28, hz - 0.28, 0.3);
  W.flowers = W.flowers || []; for (let i = 0; i < 14; i++) { const u = (hash(i, x) - 0.5) * 1.6, w = (hash(i, x, 2) - 0.5) * 0.6; W.flowers.push({ p: [x + u, 0.62 + hash(i, 3, x) * 0.12, z + w], r: [-1.25 + hash(i, 4) * 0.6, hash(i, x, 5) * 6.28, 0], s: 0.34 + hash(i, 6) * 0.14, hue }); }
  W.coll.aabb(x - hx, x + hx, z - hz, z + hz, 0, 0.35);      // solid sides, walkable top
}
