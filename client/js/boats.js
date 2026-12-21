// The boat landing on the lake behind the school: pedal swans and rowing boats you can really steer.
// Every boat has two places: whoever boards first steers, a friend can sit beside them.
// No extra network messages: the boat number travels in the player's state ("bk"): 10 + n = steering boat n, 30 + n = passenger.
import * as THREE from 'three';
import { Sculpt, loft, tube, ball, roundBox, curve, sectionXY } from './shapes.js';

const WATER = -0.55, DECK = 0.12;
export const DOCK = { x: -58, gate: 1.7, z0: 145.2, z1: 157, head: [-69.5, -46.5, 157, 160] };
// the lake, as a closed outline (school shore, then the far bank)
// (the real lake lies west and south-west of the school plot; the shore runs a few metres outside the plot boundary)
const LAKE = [[3.4, 154.4], [6, 146.6], [-58, 146.6], [-78, 146.6], [-86.6, 134.2], [-88.6, 120], [-81.6, 106.2], [-88.4, 98.6], [-93, 95.6], [-112, 101.6], [-124.5, 97.5], [-128.6, 87], [-130.6, 52], [-132.6, 22], [-125.5, 5.4], [-107.4, -10.5], [-64.4, -45.5], [-50.6, -58.2], [-50.6, -63.4],
  [-190, -63.4], [-193, -10], [-190, 50], [-194, 110], [-180, 160], [-140, 192], [-80, 202], [-36, 199.4]];     // the east end stops short of ĐT416 (roads.js)
export const FAR_BANK = LAKE.slice(19);
const ISLAND = { x: -135, z: 160, r: 7.5 };
const KINDS = [
  { kind: 'swan', color: 0xfbfaf6, name: 'thiên nga trắng' }, { kind: 'row', color: 0x2f6f9f, name: 'thuyền xanh' }, { kind: 'duck', color: 0xffcf33, name: 'vịt vàng' }, { kind: 'row', color: 0xa8432f, name: 'thuyền đỏ' },
  { kind: 'swan', color: 0xf6b3c6, name: 'thiên nga hồng' }, { kind: 'row', color: 0x3f7d4a, name: 'thuyền xanh lá' },
];
const HOMES = [[-66.4, 162, Math.PI / 2], [-60.8, 161.9, Math.PI / 2], [-55.2, 162, -Math.PI / 2], [-49.6, 161.9, -Math.PI / 2], [-65.4, 154.9, Math.PI / 2], [-50.6, 155, -Math.PI / 2]];

// ------------------------------------------------------------------ models (front = -z, waterline at y = 0)
/** Open hull: a shell with a floor inside. w, top, keel: functions of 0 (bow) … 1 (stern). */
function hull(L, w, top, keel, floor, t = 0.045, n = 2.6, N = 14) {
  const sp = (v, p) => Math.sign(v) * Math.abs(v) ** p, rings = [];
  for (let i = 0; i <= 26; i++) {
    const u = i / 26, z = -L / 2 + u * L, W = w(u), T = top(u), K = keel(u), F = Math.min(T - 0.02, Math.max(K + t, floor)), ring = [];
    for (let j = 0; j <= N; j++) { const a = (j / N) * Math.PI; ring.push([W * sp(Math.cos(a), 2 / n), T - (T - K) * sp(Math.sin(a), 2 / n), z]); }
    const wi = Math.max(0.004, W - t);
    for (let j = N; j >= 0; j--) { const a = (j / N) * Math.PI; ring.push([wi * sp(Math.cos(a), 2 / n), T - (T - F) * sp(Math.sin(a), 2 / 5), z]); }
    rings.push(ring);
  }
  return loft(rings);
}
function swanBoat(hex, duck) {
  const s = new Sculpt(), c = new THREE.Color(hex), shade = c.clone().multiplyScalar(0.86).getHex(), trim = duck ? 0x2b6cb0 : 0x2f86c9;
  const w = curve([[0, 0.1], [0.06, 0.36], [0.2, 0.66], [0.45, 0.8], [0.8, 0.72], [0.95, 0.5], [1, 0.28]]), top = curve([[0, 0.42], [0.2, 0.36], [0.6, 0.36], [0.85, 0.46], [1, 0.62]]), keel = curve([[0, 0.02], [0.12, -0.2], [0.8, -0.2], [1, 0.08]]);
  s.add(hull(3, w, top, keel, 0.04), hex);
  s.add(hull(3.04, u => w(u) + 0.02, () => 0.12, u => Math.min(0.05, keel(u) + 0.1), -1), trim);                       // water line stripe
  // front deck (the breast) and the tail
  s.add(ball(0.56, 0.3, 0.62, 28, 18), hex, [0, 0.3, -0.98]);
  for (const [x, y, k] of [[0, 0.66, 1], [-0.17, 0.6, 0.85], [0.17, 0.6, 0.85]]) s.add(ball(0.13 * k, 0.07, 0.36 * k), k === 1 ? hex : shade, [x, y, 1.4], [-0.75, x * 1.2, 0]);
  s.add(ball(0.5, 0.24, 0.4, 24, 16), hex, [0, 0.4, 1.2]);
  // folded wings: three rows of feathers on each side
  for (const side of [-1, 1]) for (let r = 0; r < 3; r++) for (let i = 0; i < 4 - r; i++) {
    s.add(ball(0.05, 0.17 - r * 0.02, 0.36 - r * 0.04, 16, 10), r % 2 ? shade : hex, [side * (0.79 + r * 0.025 - i * 0.02), 0.3 + r * 0.11, -0.28 + i * 0.32 + r * 0.06], [-0.32, side * -0.07, side * -0.14]);
  }
  if (duck) {
    s.add(tube([[0, 0.35, -1.16], [0, 0.72, -1.22], [0, 1.02, -1.24]], t => 0.27 - t * 0.08), hex);
    s.add(ball(0.3, 0.28, 0.31, 28, 20), hex, [0, 1.22, -1.27]);
    s.add(ball(0.15, 0.035, 0.2, 20, 12), 0xf28a1c, [0, 1.17, -1.61], [0.1, 0, 0]); s.add(ball(0.13, 0.03, 0.17, 20, 12), 0xdd7412, [0, 1.125, -1.58], [0.22, 0, 0]);
    s.add(tube([[0, 1.46, -1.22], [0.02, 1.58, -1.18], [0.07, 1.6, -1.1]], t => 0.03 * (1 - t * 0.7), { seg: 10, sides: 8 }), hex);
    s.pair(ball(0.055, 0.065, 0.03), 0xffffff, [0.15, 1.29, -1.52], [0, -0.5, 0]); s.pair(ball(0.033, 0.042, 0.02), 0x15151a, [0.158, 1.29, -1.545], [0, -0.5, 0]); s.pair(ball(0.01), 0xffffff, [0.152, 1.31, -1.566]);
  } else {
    s.add(tube([[0, 0.28, -1.2], [0, 0.7, -1.5], [0, 1.08, -1.47], [0, 1.4, -1.27], [0, 1.68, -1.24], [0, 1.83, -1.38], [0, 1.82, -1.52]], t => 0.2 - 0.115 * Math.min(1, t * 1.35) + 0.03 * Math.max(0, t - 0.8) * 5, { seg: 44, sides: 18 }), hex);
    s.add(ball(0.115, 0.105, 0.155, 24, 16), hex, [0, 1.8, -1.5], [0.25, 0, 0]);
    s.add(tube([[0, 1.79, -1.6], [0, 1.745, -1.74], [0, 1.7, -1.86]], t => 0.062 - t * 0.036, { seg: 12, flat: 1 }), 0xf08a24); s.add(ball(0.042, 0.04, 0.05), 0x1b1b1f, [0, 1.825, -1.63]);
    s.pair(ball(0.018, 0.024, 0.024), 0x15151a, [0.099, 1.83, -1.56]); s.pair(ball(0.006), 0xffffff, [0.114, 1.84, -1.57]);
    s.add(new THREE.TorusGeometry(0.135, 0.025, 10, 28), 0xc62828, [0, 1.2, -1.4], [1.1, 0, 0]); s.add(ball(0.035), 0xd9a520, [0, 1.11, -1.53]);   // a ribbon with a small bell
  }
  // seats, pedals, steering lever, canopy
  for (const x of [-0.34, 0.34]) {
    s.add(roundBox(0.56, 0.1, 0.46), trim, [x, 0.35, 0.22]); s.add(roundBox(0.56, 0.5, 0.09), trim, [x, 0.62, 0.48], [0.16, 0, 0]); s.add(roundBox(0.5, 0.26, 0.4), 0xe4e6e8, [x, 0.18, 0.24]);
  }
  s.add(tube([[-0.62, 0.22, -0.52], [0.62, 0.22, -0.52]], 0.016), 0xa9adb3); s.add(tube([[0, 0.05, -0.2], [0, 0.48, -0.16]], 0.014), 0xa9adb3); s.add(ball(0.035), 0x222222, [0, 0.5, -0.16]);
  for (const x of [-0.45, -0.23, 0.23, 0.45]) s.add(roundBox(0.12, 0.03, 0.1), 0x2a2a2e, [x, 0.22 + (x * 100 % 2 ? 0.09 : -0.07), -0.52]);
  for (const x of [-0.64, 0.64]) for (const z of [-0.62, 0.82]) s.add(tube([[x, 0.34, z], [x * 0.95, 1.46, z]], 0.017), 0xe9ebee);
  const R = []; for (const [k, y] of [[0.0, 1.62], [0.5, 1.61], [0.85, 1.57], [1, 1.5], [1.02, 1.44], [0.97, 1.44], [0.5, 1.52], [0, 1.53]]) R.push(Array.from({ length: 36 }, (_, i) => { const a = (i / 36) * Math.PI * 2, f = (v) => Math.sign(v) * Math.abs(v) ** 0.5; return [0.76 * Math.max(k, 0.01) * f(Math.cos(a)), y, 0.1 + 0.92 * Math.max(k, 0.01) * f(Math.sin(a))]; }));
  s.add(loft(R), duck ? 0xe2574c : trim);
  for (let i = -3; i <= 3; i++) s.add(ball(0.11, 0.07, 0.012), i % 2 ? 0xffffff : duck ? 0xe2574c : trim, [i * 0.21, 1.42, -0.8]), s.add(ball(0.11, 0.07, 0.012), i % 2 ? 0xffffff : duck ? 0xe2574c : trim, [i * 0.21, 1.42, 1.0]);
  return s.geometry();
}
function rowBoat(hex) {
  const s = new Sculpt(), wood = 0xb98250, dark = 0x7c5230;
  const w = curve([[0, 0.02], [0.08, 0.22], [0.25, 0.5], [0.5, 0.62], [0.8, 0.54], [1, 0.4]]), top = curve([[0, 0.58], [0.2, 0.42], [0.55, 0.34], [0.85, 0.38], [1, 0.46]]), keel = curve([[0, 0.12], [0.1, -0.1], [0.4, -0.18], [0.85, -0.15], [1, -0.04]]);
  s.add(hull(3.9, w, top, keel, -0.02, 0.035, 2.2), hex);
  for (const side of [-1, 1]) {   // gunwale and two planking battens
    const line = (k, dy) => Array.from({ length: 14 }, (_, i) => { const u = 0.015 + (i / 13) * 0.985; return [side * (w(u) * k + 0.008), top(u) - dy, -1.95 + u * 3.9]; });
    s.add(tube(line(1, 0), 0.026, { seg: 40, sides: 8 }), dark); s.add(tube(line(0.995, 0.11), 0.011, { seg: 40, sides: 6 }), 0xf2efe6);
    s.add(tube([[side * 0.62, 0.34, 0.02], [side * 0.62, 0.46, 0.02]], 0.014), 0x8d949b);
  }
  for (const [z, wd] of [[-0.95, 0.82], [0.36, 1.18], [1.35, 1.0]]) { s.add(roundBox(wd, 0.045, 0.3), wood, [0, 0.27, z]); s.pair(roundBox(0.05, 0.26, 0.22), dark, [wd * 0.36, 0.13, z]); }
  for (let i = -3; i <= 3; i++) s.add(new THREE.BoxGeometry(0.085, 0.014, 2.5), i % 2 ? wood : 0xa87444, [i * 0.095, 0, 0.1]);
  s.add(new THREE.TorusGeometry(0.2, 0.05, 12, 30), 0xf05a28, [0, 0.18, -0.55], [-1.3, 0, 0]); for (const a of [0, 1.57, 3.14, 4.71]) s.add(ball(0.06, 0.056, 0.056), 0xffffff, [Math.cos(a) * 0.2, 0.18 + Math.sin(a) * 0.2 * 0.27, -0.55 - Math.sin(a) * 0.2 * 0.96]);
  return s.geometry();
}
function oar() {
  const s = new Sculpt();
  s.add(tube([[-0.5, 0, 0], [1.45, 0, 0]], 0.019, { sides: 10 }), 0xc79a63); s.add(tube([[-0.55, 0, 0], [-0.36, 0, 0]], 0.024, { sides: 10 }), 0x3a2a1c);
  s.add(ball(0.27, 0.012, 0.075, 18, 10), 0xe8dcc3, [1.62, 0, 0]); s.add(ball(0.08, 0.013, 0.07, 12, 8), 0xc0392b, [1.8, 0, 0]);
  return s.geometry();
}
function liveDuck(green) {
  const s = new Sculpt(), b = green ? 0x9c958b : 0xfaf8f1;
  s.add(ball(0.12, 0.095, 0.2), b, [0, 0.06, 0]); s.add(ball(0.05, 0.03, 0.09), b, [0, 0.13, 0.19], [-0.6, 0, 0]);
  s.add(tube([[0, 0.1, -0.13], [0, 0.2, -0.18], [0, 0.26, -0.18]], t => 0.05 - t * 0.012, { seg: 10 }), green ? 0x1f6b45 : b); s.add(ball(0.05, 0.048, 0.06), green ? 0x1f6b45 : b, [0, 0.285, -0.2]);
  s.add(ball(0.024, 0.01, 0.045), 0xf0972a, [0, 0.275, -0.275]); s.pair(ball(0.008), 0x111111, [0.041, 0.298, -0.228]); s.pair(ball(0.03, 0.06, 0.13), green ? 0x6d5a48 : 0xeeeae0, [0.1, 0.08, 0.03]);
  return s.geometry();
}

// ------------------------------------------------------------------ the landing (static, built with the world)
export function buildDock(world) {
  const { M, b, coll, fl } = world, { x, gate, z0, z1, head: [hx0, hx1, hz0, hz1] } = DOCK;
  const deck = (x0, x1, za, zb) => {
    for (let z = za + 0.11; z < zb; z += 0.22) b.box(M.brown, x1 - x0, 0.05, 0.2, (x0 + x1) / 2, DECK - 0.025, z, { tile: 2 });
    for (const px of [x0 + 0.12, x1 - 0.12]) b.box(M.woodDark, 0.12, 0.16, zb - za, px, DECK - 0.13, (za + zb) / 2, { tile: 2 });
    fl.poly([[x0, za], [x1, za], [x1, zb], [x0, zb]], DECK);
  };
  deck(x - gate, x + gate, z0, z1); deck(hx0, hx1, hz0, hz1);
  const post = (px, pz, h = 0.95) => { b.geo(M.woodDark, new THREE.CylinderGeometry(0.075, 0.085, h + 1.6, 10), [px, (h - 1.6) / 2, pz]); b.geo(M.white, new THREE.SphereGeometry(0.085, 10, 8), [px, h, pz]); };
  const rope = (P, Q) => { const g = new THREE.TubeGeometry(new THREE.CatmullRomCurve3([new THREE.Vector3(P[0], 0.82, P[1]), new THREE.Vector3((P[0] + Q[0]) / 2, 0.64, (P[1] + Q[1]) / 2), new THREE.Vector3(Q[0], 0.82, Q[1])]), 10, 0.016, 6); b.geo(M.white, g, [0, 0, 0]); };
  const rail = (P, Q, step = 2.4) => { const L = Math.hypot(Q[0] - P[0], Q[1] - P[1]), n = Math.max(1, Math.round(L / step)), at = (i) => [P[0] + ((Q[0] - P[0]) * i) / n, P[1] + ((Q[1] - P[1]) * i) / n]; for (let i = 0; i <= n; i++) { post(...at(i)); if (i) rope(at(i - 1), at(i)); } };
  for (const s of [-1, 1]) { rail([x + s * gate, z0 + 0.6], [x + s * gate, z1]); rail([s < 0 ? hx0 : hx1, hz0], [s < 0 ? hx0 : hx1, hz1]); }
  for (const px of [x - 5.6, x, x + 5.6]) post(px, hz1 - 0.06, 0.55);   // mooring posts between the boats
  for (const px of [x - 4.4, x + 4.4]) post(px, hz0 + 0.06, 0.55);
  // nobody falls in: thin walls along every edge of the deck
  const wall = (P, Q) => coll.seg(P, Q, 0.08, -2, 2.2);
  for (const s of [-1, 1]) { wall([x + s * gate, z0 - 0.3], [x + s * gate, z1]); wall([x + s * gate, hz0], [s < 0 ? hx0 : hx1, hz0]); wall([s < 0 ? hx0 : hx1, hz0], [s < 0 ? hx0 : hx1, hz1]); }
  wall([hx0, hz1], [hx1, hz1]);
  // gate with the sign
  for (const s of [-1, 1]) { b.geo(M.woodDark, new THREE.CylinderGeometry(0.11, 0.13, 3.1, 14), [x + s * (gate + 0.12), 1.55, z0 - 0.35]); coll.aabb(x + s * (gate + 0.12) - 0.13, x + s * (gate + 0.12) + 0.13, z0 - 0.5, z0 - 0.2, 0, 3); }
  const cv = document.createElement('canvas'); cv.width = 1024; cv.height = 208; const g = cv.getContext('2d');
  g.fillStyle = '#1d5c86'; g.fillRect(0, 0, 1024, 208); g.strokeStyle = '#f5d98b'; g.lineWidth = 12; g.strokeRect(12, 12, 1000, 184);
  g.fillStyle = '#fff'; g.textAlign = 'center'; g.font = 'bold 84px "Segoe UI", Arial'; g.fillText('BẾN THUYỀN HỌC TRÒ', 512, 106); g.font = '42px "Segoe UI", Arial'; g.fillStyle = '#ffe9a8'; g.fillText('Đạp vịt  ·  Chèo thuyền  ·  Nhớ mặc áo phao', 512, 168);
  const t = new THREE.CanvasTexture(cv); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8;
  b.box(M.woodDark, 4.1, 0.92, 0.28, x, 2.75, z0 - 0.35, { tile: 2 });
  for (const [dz, ry] of [[-0.5, Math.PI], [-0.2, 0]]) { const m = new THREE.Mesh(new THREE.PlaneGeometry(3.95, 0.8), new THREE.MeshStandardMaterial({ map: t, roughness: 0.6 })); m.position.set(x, 2.75, z0 + dz); m.rotation.y = ry; world.root.add(m); }
  // rack with life jackets and rings at the land end
  const s = new Sculpt(), rx = x + 3.6, rz = z0 - 1.2;
  s.add(tube([[-0.9, 0, 0], [-0.9, 1.75, 0]], 0.03), 0x6b4a2e).add(tube([[0.9, 0, 0], [0.9, 1.75, 0]], 0.03), 0x6b4a2e).add(tube([[-1, 1.68, 0], [1, 1.68, 0]], 0.026), 0x6b4a2e);
  for (let i = 0; i < 5; i++) { const px = -0.7 + i * 0.35, col = i % 2 ? 0xffb300 : 0xf4511e; s.pair(roundBox(0.12, 0.5, 0.09), col, [0.075, 0, 0]); s.list.slice(-2).forEach(q => q.translate(px, 1.3, 0)); s.add(roundBox(0.28, 0.07, 0.1), 0x222222, [px, 1.2, 0]); s.add(new THREE.TorusGeometry(0.07, 0.012, 6, 16), 0x333333, [px, 1.6, 0]); }
  for (const px of [-0.45, 0.45]) { s.add(new THREE.TorusGeometry(0.24, 0.06, 12, 32), 0xffffff, [px, 0.5, 0.05]); for (let k = 0; k < 4; k++) s.add(ball(0.075, 0.066, 0.066), 0xe53935, [px + Math.cos(k * 1.571 + 0.78) * 0.24, 0.5 + Math.sin(k * 1.571 + 0.78) * 0.24, 0.05]); }
  const rack = new THREE.Mesh(s.geometry(), new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.7 })); rack.position.set(rx, 0, rz); rack.rotation.y = Math.PI; rack.castShadow = true; world.root.add(rack);
  coll.aabb(rx - 1, rx + 1, rz - 0.12, rz + 0.12, 0, 1.8);
  world.places.push({ name: 'Bến thuyền (hồ)', x, z: z0 + 2, yaw: Math.PI });
  // small island with trees, and the far bank
  const I = ISLAND, ring = (r) => Array.from({ length: 22 }, (_, i) => { const a = (i / 22) * Math.PI * 2, k = r * (1 + 0.08 * Math.sin(a * 3 + 1)); return [I.x + Math.cos(a) * k, I.z + Math.sin(a) * k]; });
  b.prism(M.stone, ring(I.r - 0.9), -1.2, -0.3, { tile: 1.5, bottom: false }); b.prism(M.grass, ring(I.r - 1.4), -1.2, -0.12, { tile: 3, bottom: false });
  for (const [dx, dz, k, kind] of [[-2, 1, 1.1, 'green'], [2.6, -1.4, 0.85, 'autumn'], [0.6, 3.2, 0.8, 'green']]) world.tree(I.x + dx, I.z + dz, k, false, kind, -0.15);
  b.prism(M.grass, [...FAR_BANK, [20.5, 300], [-300, 300], [-300, -64]], -1.2, 0, { tile: 3, bottom: false });
  for (let i = 0; i < FAR_BANK.length - 1; i++) b.span(M.stone, FAR_BANK[i], FAR_BANK[i + 1], -1.3, 0.08, 0.6, { tile: 1.5 });
}

// ------------------------------------------------------------------ the boats
const inPoly = (x, z) => { let c = false; for (let i = 0, j = LAKE.length - 1; i < LAKE.length; j = i++) { const [xi, zi] = LAKE[i], [xj, zj] = LAKE[j]; if ((zi > z) !== (zj > z) && x < ((xj - xi) * (z - zi)) / (zj - zi) + xi) c = !c; } return c; };
const DECKS = [[DOCK.x - DOCK.gate, DOCK.x + DOCK.gate, DOCK.z0, DOCK.z1], DOCK.head];
/** Keep a round body of radius r inside the lake and clear of the dock and the island. Returns true when it touched something. */
export function keepAfloat(p, r = 1.15) {
  let hit = false, best = null, bd = 1e9;
  for (let i = 0, j = LAKE.length - 1; i < LAKE.length; j = i++) {
    const [ax, az] = LAKE[j], [bx, bz] = LAKE[i], dx = bx - ax, dz = bz - az, t = Math.max(0, Math.min(1, ((p.x - ax) * dx + (p.z - az) * dz) / (dx * dx + dz * dz))), qx = ax + dx * t, qz = az + dz * t, d = Math.hypot(p.x - qx, p.z - qz);
    if (d < bd) { bd = d; best = [qx, qz]; }
  }
  const inside = inPoly(p.x, p.z);
  if (!inside || bd < r) { const s = inside ? 1 : -1, k = bd || 1e-3; p.x = best[0] + ((p.x - best[0]) / k) * s * r; p.z = best[1] + ((p.z - best[1]) / k) * s * r; hit = true; }
  for (const [x0, x1, z0, z1] of DECKS) {
    const qx = Math.max(x0, Math.min(x1, p.x)), qz = Math.max(z0, Math.min(z1, p.z)), dx = p.x - qx, dz = p.z - qz, d = Math.hypot(dx, dz);
    if (d >= r) continue; hit = true;
    if (d > 1e-4) { p.x = qx + (dx / d) * r; p.z = qz + (dz / d) * r; }
    else { const o = [[p.x - x0, -1, 0], [x1 - p.x, 1, 0], [z1 - p.z, 0, 1]].sort((a, c) => a[0] - c[0])[0]; p.x += o[1] * (o[0] + r); p.z += o[2] * (o[0] + r); }
  }
  const ix = p.x - ISLAND.x, iz = p.z - ISLAND.z, id = Math.hypot(ix, iz); if (id < ISLAND.r + r) { p.x = ISLAND.x + (ix / (id || 1)) * (ISLAND.r + r); p.z = ISLAND.z + (iz / (id || 1)) * (ISLAND.r + r); hit = true; }
  return hit;
}

const angle = (d) => Math.atan2(Math.sin(d), Math.cos(d));
const WATER_POLY = LAKE.map(([x, z]) => [x === 19 ? 20 : x, z]);
/** Open water at this point (not the landing, not the island)? People must never stand there. */
export function inWater(x, z) {
  if (x > 20 || z < -64) return false;
  if (DECKS.some(([x0, x1, z0, z1]) => x >= x0 - 0.05 && x <= x1 + 0.05 && z >= z0 - 2.2 && z <= z1 + 0.05)) return false;
  if (Math.hypot(x - ISLAND.x, z - ISLAND.z) < ISLAND.r) return false;
  let c = false; for (let i = 0, j = WATER_POLY.length - 1; i < WATER_POLY.length; j = i++) { const [xi, zi] = WATER_POLY[i], [xj, zj] = WATER_POLY[j]; if ((zi > z) !== (zj > z) && x < ((xj - xi) * (z - zi)) / (zj - zi) + xi) c = !c; }
  return c;
}
export class Boats {
  constructor(scene) {
    this.root = new THREE.Group(); scene.add(this.root);
    const mat = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.42 }), woodMat = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.7 }), og = oar();
    this.wakeMat = new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.25, depthWrite: false });
    this.list = KINDS.map((k, i) => {
      const g = new THREE.Group(), row = k.kind === 'row', m = new THREE.Mesh(row ? rowBoat(k.color) : swanBoat(k.color, k.kind === 'duck'), row ? woodMat : mat);
      m.castShadow = m.receiveShadow = true; g.add(m);
      const oars = row ? [-1, 1].map(s => { const p = new THREE.Group(); p.position.set(s * 0.62, 0.46, 0.02); const o = new THREE.Mesh(og, woodMat); o.castShadow = true; if (s < 0) o.rotation.y = Math.PI; p.add(o); g.add(p); return p; }) : null;
      const wake = new THREE.Mesh(new THREE.RingGeometry(0.9, 1.0, 40, 1, Math.PI * 0.1, Math.PI * 0.8), this.wakeMat.clone()); wake.rotation.x = -Math.PI / 2; wake.position.set(0, 0.015, 0.4); g.add(wake);
      const [x, z, yaw] = HOMES[i]; this.root.add(g);
      return { ...k, i, row, g, oars, wake, x, z, yaw, v: 0, phase: 0, rock: i, home: HOMES[i], seats: row ? [[0, 0.36], [0, 1.35]] : [[-0.34, 0.2], [0.34, 0.2]], floor: row ? -0.02 : 0.06, seatY: row ? 0.27 : 0.38, drive: null, pass: null };
    });
    const dg = [liveDuck(false), liveDuck(true)];
    this.ducks = Array.from({ length: 9 }, (_, i) => { const m = new THREE.Mesh(dg[i % 3 === 2 ? 1 : 0], woodMat); m.scale.setScalar(i % 3 === 1 ? 0.72 : 1); this.root.add(m); return m; });
    this.mine = null;   // { b, role: 0 steering | 1 passenger }
  }
  /** Boat with a free place next to somebody standing on the landing. */
  nearest(pos) {
    if (pos.z < DOCK.z0 || this.mine) return null;
    let best = null, bd = 3.1;
    for (const b of this.list) { if (b.drive && b.pass) continue; const d = Math.hypot(pos.x - b.x, pos.z - b.z); if (d < bd) { bd = d; best = b; } }
    return best;
  }
  board(b) { this.mine = { b, role: b.drive ? 1 : 0, t: 0 }; }
  /** Step out. Returns where to stand on the landing, or null when the boat is too far from it. */
  leave(force = false) {
    const b = this.mine?.b; if (!b) return null;
    let best = null, bd = force ? 1e9 : 3.4;
    for (const [x0, x1, z0, z1] of DECKS) { const x = Math.max(x0 + 0.5, Math.min(x1 - 0.5, b.x)), z = Math.max(z0 + 0.5, Math.min(z1 - 0.5, b.z)), d = Math.hypot(x - b.x, z - b.z); if (d < bd) { bd = d; best = { x, z, y: DECK }; } }
    if (!best) return null;
    if (force) best = { x: DOCK.x, z: DOCK.z1 + 1.5, y: DECK };
    if (force && !b.pass) { [b.x, b.z, b.yaw] = b.home; b.v = 0; }
    this.mine = null; return best;
  }
  pose() {
    const m = this.mine; if (!m) return null;
    const { b, role } = m, [sx, sz] = b.seats[role], c = Math.cos(b.yaw), s = Math.sin(b.yaw);
    return { x: b.x + sx * c + sz * s, z: b.z - sx * s + sz * c, y: WATER + b.floor, seatY: WATER + b.seatY, yaw: b.yaw, boat: true, code: (role ? 30 : 10) + b.i };
  }
  /** Remote player's state → how their figure sits. */
  remote(p, code, y) {
    const b = this.list[code >= 30 ? code - 30 : code - 10]; p.boat = b ? code : 0; if (!b) return;
    p.avatar.sitting = true; p.avatar.seatY = y - b.floor + b.seatY; p.avatar.boat = code >= 30 ? null : b.row ? 'row' : 'pedal';
  }
  update(dt, time, player, others, me) {
    for (const b of this.list) { b.drive = b.pass = null; }
    for (const p of others) { if (!p.boat || !p.avatar) continue; const b = this.list[p.boat >= 30 ? p.boat - 30 : p.boat - 10]; if (p.boat >= 30) b.pass = p; else if (!b.drive || p.id < b.drive.id) b.drive = p; }
    const m = this.mine;
    if (m) {   // two people claimed the same place, or the one who steered has left
      if (!m.role && m.b.drive && m.b.drive.id < me) { m.role = 1; m.t = 0; }
      else if (m.role) { m.t = m.b.drive ? 0 : m.t + dt; if (m.t > 0.8) { m.role = 0; m.t = 0; } }
    }
    for (const b of this.list) {
      const px = b.x, pz = b.z;
      if (m?.b === b && !m.role) this.steer(b, dt, player);
      else if (b.drive) {
        const a = b.drive.avatar.root, [sx, sz] = b.seats[0], yaw = a.rotation.y, c = Math.cos(yaw), s = Math.sin(yaw);
        b.yaw = yaw; b.x = a.position.x - sx * c - sz * s; b.z = a.position.z + sx * s - sz * c;
        b.v = Math.hypot(b.x - px, b.z - pz) / Math.max(dt, 1e-3); if (b.v > 8) b.v = 0;
      } else if (!(m?.b === b)) {   // nobody on board: it drifts back to its mooring
        const k = 1 - Math.exp(-dt * 0.9), [hx, hz, hy] = b.home;
        b.x += (hx - b.x) * k; b.z += (hz - b.z) * k; b.yaw += angle(hy - b.yaw) * k; b.v = 0;
      }
      b.phase += dt * (0.2 + Math.abs(b.v) * (b.row ? 1.15 : 2.1)) * (Math.abs(b.v) > 0.12 ? Math.sign(b.v) : 0);
      const t = time * 1.1 + b.rock * 1.7, push = b.row ? Math.max(0, Math.sin(b.phase)) * Math.min(1, Math.abs(b.v)) : 0;
      b.g.position.set(b.x, WATER + Math.sin(t) * 0.018, b.z); b.g.rotation.set(Math.sin(t * 0.8) * 0.012 + push * 0.02, b.yaw, Math.sin(t * 0.63 + 1) * 0.02 - (b.turn || 0) * 0.04, 'YXZ');
      if (b.oars) b.oars.forEach((o, j) => { const s = j ? 1 : -1, on = Math.min(1, Math.abs(b.v) * 1.5); o.rotation.set(0, s * Math.cos(b.phase) * 0.55 * on, s * (on ? -0.3 + Math.sin(b.phase) * -0.16 * on + 0.1 * (1 - on) : -0.16)); });
      const w = Math.min(1, Math.abs(b.v) / 2.5), r = (time * 0.8 + b.rock * 0.3) % 1; b.wake.visible = w > 0.05; b.wake.scale.setScalar(0.8 + r * 1.3); b.wake.material.opacity = w * 0.35 * (1 - r); b.wake.rotation.z = Math.PI;
    }
    this.ducks.forEach((d, i) => {   // three little families swimming in wide loops
      const f = Math.floor(i / 3), T = time * 0.045 * (f % 2 ? -1 : 1) - (i % 3) * 0.05 * (f % 2 ? -1 : 1) + f * 2.1, R = 9 + f * 4, cx = [-20, -125, -161][f], cz = [176, 122, 40][f];
      d.position.set(cx + Math.cos(T) * R * 1.5, WATER - 0.01 + Math.sin(time * 2 + i) * 0.006, cz + Math.sin(T) * R * 0.8);
      const dx = -Math.sin(T) * 1.5 * (f % 2 ? -1 : 1), dz = Math.cos(T) * 0.8 * (f % 2 ? -1 : 1); d.rotation.y = Math.atan2(-dx, -dz);
    });
  }
  steer(b, dt, player) {
    const k = player.keys, on = player.enabled, go = on ? (k.has('KeyW') || k.has('ArrowUp') ? 1 : 0) - (k.has('KeyS') || k.has('ArrowDown') ? 0.55 : 0) : 0, turn = on ? (k.has('KeyD') || k.has('ArrowRight') ? 1 : 0) - (k.has('KeyA') || k.has('ArrowLeft') ? 1 : 0) : 0;
    const max = (b.row ? 3.2 : 2.7) * (k.has('ShiftLeft') || k.has('ShiftRight') ? 1.4 : 1), pulse = b.row ? 0.55 + 0.9 * Math.max(0, Math.sin(b.phase)) : 1;
    b.v += (go * max - b.v) * Math.min(1, dt * (go ? 0.9 * pulse : 0.45));
    b.turn = (b.turn || 0) + (turn - (b.turn || 0)) * Math.min(1, dt * 3);
    const dy = -b.turn * dt * (0.35 + 0.5 * Math.min(1, Math.abs(b.v) / 2)) * (b.v < -0.1 ? -1 : 1);
    b.yaw += dy; player.yaw += dy;
    b.x -= Math.sin(b.yaw) * b.v * dt; b.z -= Math.cos(b.yaw) * b.v * dt;
    for (const o of this.list) { if (o === b) continue; const dx = b.x - o.x, dz = b.z - o.z, d = Math.hypot(dx, dz) || 1; if (d < 2.3) { const f = Math.min(1, dt * 4); b.x += (dx / d) * (2.3 - d) * f; b.z += (dz / d) * (2.3 - d) * f; b.v *= 0.97; } }
    const x = b.x, z = b.z; if (keepAfloat(b) && Math.hypot(b.x - x, b.z - z) > 0.004) { if (Math.abs(b.v) > 1.2) this.onBump?.(); b.v *= 0.9; }
  }
}
