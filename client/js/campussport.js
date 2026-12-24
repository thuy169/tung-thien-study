// Sports equipment of the campus: basketball boards, football goals, volleyball net and the umpire's chair. All nets are one
// half-transparent picture (M.net, 4 × 4 meshes), so the nets of a zone cost one draw call.
import * as THREE from 'three';
import { quads, softBox, wallRim } from './campuskit.js';

const V3 = THREE.Vector3, UP = new V3(0, 1, 0);
const BOARD = 1.2, RING = 1.575, HIGH = 3.05;      // from the baseline to the face of the board and to the middle of the ring; height of the ring (FIBA)

/** Square bar from A to B. */
export function stick(A, B, t) {
  const a = new V3(...A), d = new V3(...B).sub(a), l = d.length(), g = new THREE.BoxGeometry(t, l, t); g.applyQuaternion(new THREE.Quaternion().setFromUnitVectors(UP, d.clone().normalize())); g.translate(a.x + d.x / 2, a.y + d.y / 2, a.z + d.z / 2); return g;
}

/** Thin tube from A to B, n-sided, without ends. */
export function pipe(A, B, r, n = 3) {
  const a = new V3(...A), d = new V3(...B).sub(a), l = d.length(); return new THREE.CylinderGeometry(r, r, l, n, 1, true).applyQuaternion(new THREE.Quaternion().setFromUnitVectors(UP, d.normalize())).translate((A[0] + B[0]) / 2, (A[1] + B[1]) / 2, (A[2] + B[2]) / 2);
}

/** Basketball board with ring and net. (x, z) = middle of the baseline, (dx, dz) = direction into the court, y = floor. It stands on a padded
 *  post behind the baseline, or (wall = distance from the baseline back to a wall) hangs on that wall. */
export function basket(W, x, z, dx, dz, y = 0, wall = 0) {
  const M = W.M, b = W.b, ry = Math.atan2(-dz, dx), put = (m, g) => b.geo(m, g, [x, y, z], [0, ry, 0]), box = (m, w, h, d, px, py, pz) => put(m, new THREE.BoxGeometry(w, h, d).translate(px, py, pz)), bar = (A, B, t) => put(M.metal, stick(A, B, t));
  box(M.white, 0.03, 1.05, 1.8, BOARD - 0.017, 3.425, 0); for (const [w, h, py] of [[1.7, 0.95, 3.425], [0.49, 0.35, 3.225]]) put(M.red, wallRim(w, h, 0.05, 0.006).rotateY(Math.PI / 2).translate(BOARD - 0.002, py, 0));
  put(M.orange, new THREE.TorusGeometry(0.235, 0.011, 4, 18).rotateX(Math.PI / 2).translate(RING, HIGH, 0)); box(M.orange, 0.17, 0.035, 0.13, BOARD + 0.075, HIGH - 0.02, 0);
  { const g = new THREE.CylinderGeometry(0.228, 0.14, 0.42, 12, 1, true).translate(RING, HIGH - 0.215, 0), a = g.attributes.uv; for (let i = 0; i < a.count; i++) { const u = a.getX(i) * 12, v = a.getY(i) * 3.4; a.setXY(i, (u + v) / 4, (u - v) / 4); } put(M.net, g); }      // (the meshes of this net stand on their corners)
  if (wall) for (const s of [-0.36, 0.36]) { bar([-wall, 3.25, s], [BOARD - 0.05, 3.25, s], 0.055); bar([-wall, 4.05, s], [BOARD - 0.05, 3.72, s], 0.055); box(M.metal, 0.02, 1, 0.13, -wall + 0.01, 3.65, s); }
  else {
    put(M.metal, new THREE.CylinderGeometry(0.08, 0.1, 3.02, 10, 1, true).translate(-0.8, 1.51, 0)); box(M.metal, 0.5, 0.03, 0.5, -0.8, 0.04, 0); put(M.blueRoof, softBox(0.3, 1.75, 0.3, 0.06, 1e3).translate(-0.8, 1.06, 0));      // (tile 1000 = one spot of the ribbed sheet: plain blue)
    bar([-0.86, 2.94, 0], [BOARD - 0.05, 3.5, 0], 0.11); bar([-0.8, 2.2, 0], [0.24, 3.2, 0], 0.07); box(M.metal, 0.05, 0.62, 0.7, BOARD - 0.055, 3.4, 0);
    W.coll.add(x - dx * 0.8, z - dz * 0.8, 0.16, 0.16, dx, dz, y, y + 3);
  }
  (W.hoops = W.hoops || []).push(new V3(x + dx * RING, y + HIGH, z + dz * RING));
}

/** Net and rear frame of a football goal whose posts stand at (x, z ± hw), bar at height h; s = direction away from the field. */
export function goalNet(W, x, z, s, hw, h) {
  const a = 0.55, d = 1.4, P = (o, y, w) => [x + s * o, y, z + w], T = 0.48, l = Math.hypot(h, d - a), q = [[[P(0, h, -hw), P(0, h, hw), P(a, h, hw), P(a, h, -hw)], [0, 1, 0], T], [[P(d, 0.03, -hw), P(d, 0.03, hw), P(a, h, hw), P(a, h, -hw)], [s * h / l, (d - a) / l, 0], T]], bars = [[P(d, 0.03, -hw), P(d, 0.03, hw)]];
  for (const k of [-hw, hw]) { q.push([[P(0, 0.03, k), P(d, 0.03, k), P(a, h, k), P(0, h, k)], [0, 0, Math.sign(k)], T]); bars.push([P(0, 0.03, k), P(d, 0.03, k)], [P(d, 0.03, k), P(a, h, k)], [P(a, h, k), P(0, h, k)]); }
  W.b.add(W.M.net, quads(q)); for (const [A, B] of bars) W.b.add(W.M.steel, stick(A, B, 0.045));
}

/** Volleyball net across x, from z - hw to z + hw: dark meshes of 10 cm, white bands, and the two rods over the side lines (hz). */
export function volleyNet(W, x, z, hw, hz, top) {
  const M = W.M, b = W.b, H = 1, g = new THREE.PlaneGeometry(hw * 2, H), a = g.attributes.uv; for (let i = 0; i < a.count; i++) a.setXY(i, a.getX(i) * hw * 2 / 0.4, a.getY(i) * H / 0.4);
  const net = new THREE.Mesh(g, new THREE.MeshStandardMaterial({ map: M.net.map, color: 0x23262b, transparent: true, depthWrite: false, side: THREE.DoubleSide, forceSinglePass: true, roughness: 0.9, name: 'netDark' })); net.rotation.y = Math.PI / 2; net.position.set(x, top - H / 2, z); W.root.add(net);
  b.box(M.white, 0.03, 0.07, hw * 2, x, top - 0.035, z, { tile: 1 }); b.box(M.white, 0.02, 0.04, hw * 2, x, top - H, z, { tile: 1 });
  for (const s of [-1, 1]) { b.box(M.white, 0.025, H, 0.05, x, top - H / 2, z + s * hz, { tile: 1 }); for (let i = 0; i < 9; i++) b.box(i % 2 ? M.white : M.red, 0.016, 0.2, 0.016, x, top - H + 0.1 + i * 0.2, z + s * (hz + 0.03), { tile: 0 }); }
}

/** High chair of the umpire; he looks along +z, over the end of the net. */
export function umpireChair(W, x, z) {
  const M = W.M, b = W.b, H = 1.72, G = (sx, sz, t) => [x + sx * (0.34 - 0.12 * t), H * t, z + sz * (0.36 - 0.18 * t)], add = (A, B, t) => b.add(M.white, stick(A, B, t));
  for (const sx of [-1, 1]) for (const sz of [-1, 1]) add(G(sx, sz, 0), G(sx, sz, 1), 0.045);
  for (const t of [0.17, 0.35, 0.53, 0.71]) add(G(-1, -1, t), G(1, -1, t), 0.035); for (const sx of [-1, 1]) add(G(sx, -1, 0.35), G(sx, 1, 0.35), 0.03);      // rungs behind, a tie on each side
  b.geo(M.blueRoof, softBox(0.52, 0.05, 0.44, 0.02, 1e3), [x, H + 0.02, z]); b.geo(M.blueRoof, softBox(0.5, 0.34, 0.04, 0.02, 1e3), [x, H + 0.42, z - 0.22], [-0.12, 0, 0]); b.box(M.white, 0.5, 0.03, 0.2, x, H - 0.42, z + 0.34, { tile: 1 });
  for (const s of [-1, 1]) { add([x + s * 0.25, H, z - 0.2], [x + s * 0.25, H + 0.58, z - 0.25], 0.03); add([x + s * 0.25, H + 0.24, z - 0.22], [x + s * 0.25, H + 0.24, z + 0.18], 0.035); add([x + s * 0.25, H, z + 0.16], [x + s * 0.25, H + 0.24, z + 0.16], 0.03); }
  W.coll.aabb(x - 0.35, x + 0.35, z - 0.38, z + 0.38, 0, 1.75);
}
