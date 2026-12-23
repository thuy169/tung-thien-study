// Lobby of the main house: lamps, floor rings, honour board, reception counter. Also the lobby's sofa and potted plant. Called from campusplan.js.
import * as THREE from 'three';
import { softBox, runMould, turned } from './campuskit.js';
import { rods } from './campusgate.js';

const V3 = THREE.Vector3, disc = (r, n = 14) => new THREE.CircleGeometry(r, n).rotateX(Math.PI / 2);      // (looking down)
const arc = (cx, cz, r, a0, a1, n) => Array.from({ length: n + 1 }, (_, i) => { const a = a0 + (a1 - a0) * i / n; return [cx + Math.cos(a) * r, cz + Math.sin(a) * r]; });

export function hallLobby(W, { cx, cz, y, top, desk }) {
  const M = W.M, b = W.b;
  // ceiling: a hanging ring of light round the column, small lamps in a circle; the same circle again in the floor
  const ring = (r, prof, n = 36) => runMould(arc(cx - 2, cz, r, 0, Math.PI * 2, n).slice(0, n), prof, { closed: true, tile: 1 }), h = top - 0.3;
  b.add(M.white, ring(2.35, [[-0.3, h], [0, h], [0, h + 0.12], [-0.3, h + 0.12], [-0.3, h]])); b.add(M.tube, ring(2.16, [[-0.08, h - 0.004], [0.08, h - 0.004]])); b.add(M.steel, rods([0, 1, 2, 3].map(k => [cx - 2 + 2.2 * Math.cos(k * 1.571 + 0.6), cz + 2.2 * Math.sin(k * 1.571 + 0.6)]), [[0.008, h + 0.1], [0.008, top]]));
  for (const x of [-1.5, 3]) for (let i = 0; i < 9; i++) b.geo(M.tube, disc(0.11, 10), [cx + x, top - 0.006, cz - 13 + i * 3.25]);
  const flat = (r0, r1, mat, n = 40) => b.geo(mat, new THREE.RingGeometry(r0, r1, n), [cx - 2, y + 0.005, cz], [-Math.PI / 2, 0, 0]); flat(2.0, 2.3, M.stone); flat(2.62, 2.7, M.orange);
  // honour board on a foot, framed; the back carries the plan of the school (World.buildFence hangs it there)
  const hx = cx + 3.2; b.geo(M.woodDark, softBox(0.56, 0.12, 4.7, 0.03, 1), [hx, y + 0.06, cz]); b.geo(M.woodDark, softBox(0.18, 2.62, 4.4, 0.03, 1), [hx, y + 1.4, cz]);
  for (const s of [-1, 1]) for (const [w, hh, yy, z] of [[4.4, 0.09, 2.74, 0], [4.4, 0.09, 0.27, 0], [0.09, 2.56, 1.5, -2.16], [0.09, 2.56, 1.5, 2.16]]) b.geo(M.orange, softBox(0.045, hh, w, 0.015, 1), [hx + s * 0.105, y + yy, cz + z]);
  // reception counter: battens in front, a pale top, the lower desk behind it
  const [rx, rz] = desk; b.box(M.black, 0.42, 0.1, 3.06, rx, y + 0.05, rz, { tile: 1 }); b.geo(M.woodDark, softBox(0.46, 0.92, 3.2, 0.02, 1), [rx, y + 0.55, rz]);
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
