// Street traffic on the two roads outside the school: cars, motorbikes, a bus.
// Vehicles keep to the right (Vietnam), loop along each road, and are positioned from the wall clock,
// so every player sees the same cars in the same place without any network traffic.
// They stop (and honk) for anyone standing in their lane – cross at the zebra crossing in front of the gate.
import * as THREE from 'three';
import { NOEL } from './noel-config.js';
import { Avatar, bakeFigure, viewer } from './avatars.js';
import { Sculpt, loft, tube, ball, roundBox, panel, curve, sectionXY, sectionXZ } from './shapes.js';

import { EAST_LEN, eastPose } from './roads.js';

const ROAD_LEN = 560;                 // the north road runs from -280 to +280
const lenOf = (L) => L.axis === 'z' ? EAST_LEN - 40 : ROAD_LEN;   // ĐT416 ('z') follows its real, bent line: see roads.js
// lanes: road axis ('z' = east road along z at x≈86, 'x' = north road along x at z≈-78), direction, lateral offset
const LANES = [
  { axis: 'z', c: 86, dir: 1, off: -2.6, kind: 'car' }, { axis: 'z', c: 86, dir: 1, off: -4.8, kind: 'moto' },
  { axis: 'z', c: 86, dir: -1, off: 2.6, kind: 'car' }, { axis: 'z', c: 86, dir: -1, off: 4.8, kind: 'moto' },
  { axis: 'x', c: -78, dir: 1, off: 2.6, kind: 'car' }, { axis: 'x', c: -78, dir: 1, off: 4.8, kind: 'moto' },
  { axis: 'x', c: -78, dir: -1, off: -2.6, kind: 'car' }, { axis: 'x', c: -78, dir: -1, off: -4.8, kind: 'moto' },
];
const CAR_COLORS = [0xffffff, 0xc62828, 0x1e3a8a, 0x111111, 0x9e9e9e, 0x2e7d32, 0xf9a825, 0x6d4c41, 0x0277bd];
const MOTO_COLORS = [0xc62828, 0x111111, 0x1565c0, 0xf5f5f5, 0x8e24aa, 0x2e7d32, 0xef6c00];
const SHIRTS = NOEL ? [0xc62828, 0xb71c1c, 0x1b6b3a, 0xd32f2f, 0xf5f2ea, 0x176b4d, 0x8e1b1b] : [0x1565c0, 0xfafafa, 0xc62828, 0x2e7d32, 0xf9a825, 0x5d4037, 0x7b1fa2];

const geoCache = {};
const G = (k, f) => geoCache[k] || (geoCache[k] = f());
const matCache = {};
const paint = (c, r = 0.28, m = 0.35) => matCache[c + '_' + r] || (matCache[c + '_' + r] = new THREE.MeshStandardMaterial({ color: c, roughness: r, metalness: m, envMapIntensity: 1.2 }));
const PARTS = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.55, metalness: 0.1 });
const CLOTH = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.85 });
const LIGHTS = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.2, emissive: 0xffffff, emissiveIntensity: 0.03 });
const GLASS = new THREE.MeshStandardMaterial({ color: 0x14202b, roughness: 0.06, metalness: 0.5, transparent: true, opacity: 0.62, envMapIntensity: 1.6, depthWrite: false });
const put = (g, geo, mat, shadow = true) => { const m = new THREE.Mesh(geo, mat); m.castShadow = shadow; m.receiveShadow = shadow; g.add(m); return m; };

/** Wheel with a round tyre and a spoked alloy rim (axle along x). */
function wheel(parent, r, w, x, y, z, spokes = 5) {
  const g = new THREE.Group(); g.position.set(x, y, z); parent.add(g);
  put(g, G(`wheel${r}_${w}_${spokes}`, () => {
    const s = new Sculpt(), T = [0, Math.PI / 2, 0], th = w / 2, in_ = r - Math.min(w * 0.75, r * 0.34);
    const prof = [[in_, -th * 0.9], [r - th * 0.35, -th], [r, -th * 0.55], [r, th * 0.55], [r - th * 0.35, th], [in_, th * 0.9], [in_, -th * 0.9]].map(p => new THREE.Vector2(p[0], p[1]));
    s.add(new THREE.LatheGeometry(prof, 30), 0x17171a, [0, 0, 0], [0, 0, Math.PI / 2]);
    s.add(new THREE.CylinderGeometry(in_ * 1.01, in_ * 1.01, w * 0.5, 26, 1), 0x3a3d42, [0, 0, 0], [0, 0, Math.PI / 2]);
    for (const k of [-1, 1]) {
      s.add(new THREE.TorusGeometry(in_ * 0.96, w * 0.07, 6, 30), 0xc9cdd2, [k * w * 0.36, 0, 0], T); s.add(ball(w * 0.12, in_ * 0.2, in_ * 0.2, 14, 8), 0xc9cdd2, [k * w * 0.34, 0, 0]);
      for (let i = 0; i < spokes; i++) { const q = (i / spokes) * Math.PI * 2; s.add(roundBox(w * 0.14, in_ * 0.9, in_ * 0.2, 3), 0xc0c4c9, [k * w * 0.34, Math.cos(q) * in_ * 0.5, Math.sin(q) * in_ * 0.5], [q, 0, 0]); }
    }
    return s.geometry();
  }), PARTS);
  return g;
}

// ---- people in and on the vehicles: the same seamless figures as everybody else, frozen in a riding pose
function figure(key, seat, pose, { shirt, pants = 0x2b3440, girl = false, helmet = 0, plain = false }) {
  return G('fig' + key, () => {
    const av = new Avatar('r' + key, '#ffffff', { showLabel: false, adult: { girl, shirt, pants, hair: girl ? 'long' : 'short', lanyard: false } });
    av.setHat('none'); av.setScarf(null); av.hips.position.y = seat;
    av.spine.rotation.x = pose.lean; av.head.rotation.x = -pose.lean * 0.7;
    for (const q of av.arms) { q.sh.rotation.set(pose.sh, 0, q.side * (pose.out ?? 0.1)); q.elbow.rotation.x = pose.elbow; }
    av.legs.forEach((q, i) => { q.thigh.rotation.set(pose.thigh, 0, (i ? 1 : -1) * (pose.knees ?? 0)); q.knee.rotation.x = pose.knee; });
    const s = new Sculpt(); bakeFigure(av, (g, hex) => s.add(g, hex));
    if (helmet) {   // helmet, visor, face mask
      const p = av.head.getWorldPosition(new THREE.Vector3()), r = [av.head.rotation.x + pose.lean, 0, 0], at = (x, y, z) => { const v = new THREE.Vector3(x, y, z).applyEuler(new THREE.Euler(...r)); return [p.x + v.x, p.y + v.y, p.z + v.z]; };
      s.add(new THREE.SphereGeometry(1, 26, 16, 0, Math.PI * 2, 0, Math.PI * 0.56).scale(0.118, 0.125, 0.135), helmet, at(0, 0.092, 0), r); s.add(new THREE.TorusGeometry(0.118, 0.008, 8, 30).scale(1, 1.13, 1), 0x222222, at(0, 0.07, 0), [r[0] + Math.PI / 2, 0, 0]);
      s.add(ball(0.085, 0.012, 0.07, 18, 8), 0x1a1a1c, at(0, 0.098, -0.125), [r[0] + 0.25, 0, 0]);
      s.add(ball(0.067, 0.048, 0.05, 18, 12), girl ? 0xf3d5dd : 0xe9eef2, at(0, 0.008, -0.058), r);
      if (NOEL && !plain) { s.add(new THREE.TorusGeometry(0.119, 0.013, 8, 26).scale(1, 1.13, 1), 0xf8f6f0, at(0, 0.085, 0), [r[0] + Math.PI / 2, 0, 0]); s.add(ball(0.035), 0xf8f6f0, at(0, 0.235, 0.02)); }
    }
    av.dispose(); return s.geometry();
  });
}

/** Car / taxi / SUV, front = -z: lofted body, glasshouse with pillars, real lamps, seats and a driver. */
const CAR = {
  sedan: { L: 4.45, hw: 0.89, top: [[0, 0.6], [0.04, 0.7], [0.14, 0.8], [0.27, 0.9], [0.5, 0.94], [0.78, 0.98], [0.94, 0.97], [1, 0.86]], cab: [0.93, 1.45, -0.98, 1.42, -0.2, 0.86, 0.8, 0.6], seat: 0.42 },
  suv: { L: 4.6, hw: 0.93, top: [[0, 0.72], [0.04, 0.85], [0.14, 0.95], [0.26, 1.02], [0.5, 1.06], [0.9, 1.08], [1, 1.0]], cab: [1.05, 1.7, -1.05, 2.12, -0.35, 1.86, 0.84, 0.68], seat: 0.55, boxy: true, rails: true, lampY: 0.78, tailY: 0.9 },
  // bodies of the cars a player can buy (garage)
  hatch: { L: 3.75, hw: 0.84, top: [[0, 0.6], [0.05, 0.72], [0.16, 0.82], [0.3, 0.92], [0.5, 0.96], [0.9, 1.0], [1, 0.9]], cab: [0.95, 1.5, -0.78, 1.62, -0.12, 1.46, 0.78, 0.62], seat: 0.44, boxy: true, lampY: 0.68, tailY: 0.86 },
  limo: { L: 5.5, hw: 0.94, top: [[0, 0.62], [0.035, 0.74], [0.12, 0.84], [0.24, 0.92], [0.5, 0.95], [0.82, 0.98], [0.95, 0.96], [1, 0.86]], cab: [0.94, 1.47, -1.3, 2.05, -0.5, 1.4, 0.82, 0.62], seat: 0.42, lampY: 0.7, tailY: 0.82 },
  coupe: { L: 4.45, hw: 0.93, top: [[0, 0.54], [0.05, 0.64], [0.18, 0.74], [0.32, 0.83], [0.5, 0.88], [0.8, 0.9], [0.95, 0.86], [1, 0.74]], cab: [0.87, 1.3, -0.82, 1.5, -0.02, 0.78, 0.8, 0.58], seat: 0.34, recline: 0.22, lampY: 0.6, tailY: 0.76 },
  super: { L: 4.5, hw: 0.99, top: [[0, 0.5], [0.05, 0.56], [0.2, 0.64], [0.35, 0.73], [0.55, 0.8], [0.8, 0.86], [0.95, 0.84], [1, 0.72]], cab: [0.76, 1.17, -0.78, 1.1, 0.02, 0.62, 0.8, 0.58], seat: 0.25, recline: 0.34, two: true, low: true, lampY: 0.54, tailY: 0.74 },
  hyper: { L: 4.7, hw: 1.03, top: [[0, 0.48], [0.05, 0.53], [0.2, 0.6], [0.36, 0.7], [0.55, 0.78], [0.8, 0.84], [0.94, 0.8], [1, 0.68]], cab: [0.73, 1.13, -0.72, 1.25, 0.08, 0.58, 0.79, 0.55], seat: 0.23, recline: 0.4, two: true, low: true, lampY: 0.52, tailY: 0.7 },
};
function makeCar(color, type, wing = false, noDriver = false) {
  const g = new THREE.Group(), kind = CAR[type] ? type : 'sedan', C = CAR[kind], L = C.L, [cy0, cy1, b0, b1, r0, r1, wb, wt] = C.cab, R = 0.335, axle = [-L / 2 + 0.86, L / 2 - 0.88];
  const top = curve(C.top), bot = curve([[0, 0.4], [0.05, 0.24], [0.94, 0.25], [1, 0.42]]), hw = curve([[0, 0.66], [0.035, 0.8], [0.12, 0.95], [0.3, 1], [0.7, 1], [0.92, 0.95], [0.98, 0.84], [1, 0.74]]);
  // glasshouse outline at height s (0 = waist … 1 = roof)
  const cab = (s, grow = 0) => { const k = Math.min(1, s), e = k ** 1.25; return sectionXZ(wb + (wt - wb) * e + grow, b0 + (r0 - b0) * k - grow, b1 + (r1 - b1) * (C.boxy ? k * k : k) + grow, cy0 + (cy1 - cy0) * k, 5.5, 44); };
  put(g, G(kind + 'body', () => {
    const s = new Sculpt(), rings = []; for (let i = 0; i <= 44; i++) { const u = i / 44, w = C.hw * hw(u); rings.push(sectionXY(w, bot(u), top(u), -L / 2 + u * L, 4.2, 36)); }
    s.add(loft(rings), 0xffffff);
    const roof = []; for (let i = 0; i <= 6; i++) { const k = i / 6, f = Math.sqrt(1 - (k * 0.98) ** 2); const c = cab(0.9 + 0.1 * Math.min(1, k * 1.2), 0.004), y = cy0 + (cy1 - cy0) * 0.9 + (cy1 - cy0) * 0.16 * Math.sin((k * Math.PI) / 2); roof.push(c.map(p => [p[0] * (0.35 + 0.65 * f), y, (r0 + r1) / 2 + (p[2] - (r0 + r1) / 2) * (0.35 + 0.65 * f)])); }
    s.add(loft(roof), 0xffffff);
    // pillars follow the glass
    for (const j of [2, 6, 10, 11, 12, 15, 19]) { if ((j === 10 || j === 12) || (j === 11)) continue; for (const m of [j, 43 - j]) s.add(tube([0, 0.3, 0.6, 0.92].map(k => cab(k, 0.002)[m]), 0.03, { seg: 8, sides: 8 }), 0xffffff); }
    for (const m of [0, 21]) s.add(tube([0, 0.3, 0.6, 0.92].map(k => cab(k, 0.002)[m]), 0.028, { seg: 8, sides: 8 }), 0xffffff);
    s.pair(ball(0.1, 0.065, 0.075), 0xffffff, [C.hw + 0.07, cy0 + 0.07, b0 + 0.5]);
    const q = s.geometry(); q.deleteAttribute('color'); return q;
  }), paint(color));
  put(g, G(kind + 'glass', () => loft([0, 0.15, 0.3, 0.45, 0.6, 0.75, 0.9].map(k => cab(k, -0.004)), { caps: false })), GLASS, false).renderOrder = 2;
  put(g, G(kind + 'parts', () => {
    const s = new Sculpt(), zf = -L / 2, zr = L / 2, W = C.hw, dark = 0x17181b, chrome = 0xb9bec4;
    for (const z of axle) for (const sx of [-1, 1]) { s.add(new THREE.CylinderGeometry(R + 0.065, R + 0.065, 0.12, 30, 1, false, 0, Math.PI), 0x0c0c0e, [sx * (W - 0.052), R + 0.01, z], [0, 0, Math.PI / 2]); s.add(new THREE.TorusGeometry(R + 0.065, 0.016, 8, 30, Math.PI), dark, [sx * (W + 0.006), R + 0.01, z], [0, Math.PI / 2, 0]); }
    s.add(roundBox(W * 1.86, 0.1, L * 0.5), dark, [0, 0.27, 0]);                                                  // sills
    s.add(roundBox(W * 1.05, 0.15, 0.08), dark, [0, 0.4, zf + 0.02]); if (C.low) { s.add(roundBox(W * 1.6, 0.07, 0.07), dark, [0, 0.33, zf + 0.05]); s.pair(roundBox(0.3, 0.1, 0.05), dark, [W * 0.55, 0.43, zf + 0.03]); s.pair(roundBox(0.34, 0.12, 0.04), dark, [W * 0.5, 0.5, zr - 0.0]); s.pair(new THREE.CylinderGeometry(0.05, 0.055, 0.12, 14), chrome, [0.2, 0.38, zr + 0.0], [Math.PI / 2, 0, 0]); }
    else { s.add(roundBox(W * 0.92, 0.1, 0.06), dark, [0, 0.585, zf + 0.0]); s.add(roundBox(W * 0.94, 0.018, 0.05), chrome, [0, 0.635, zf + 0.0]); s.add(ball(0.05, 0.05, 0.02), chrome, [0, 0.6, zf - 0.03]); }
    s.add(roundBox(0.5, 0.13, 0.02), 0xf7f7f2, [0, 0.41, zf - 0.035]); s.add(roundBox(0.5, 0.13, 0.02), 0xf7f7f2, [0, 0.62, zr + 0.012]); s.add(roundBox(W * 1.3, 0.13, 0.1), dark, [0, 0.36, zr - 0.02]);
    for (let i = 0; i < 5; i++) for (const z of [zf - 0.048, zr + 0.026]) s.add(new THREE.BoxGeometry(0.035, 0.065, 0.006), 0x222222, [-0.17 + i * 0.085, z < 0 ? 0.41 : 0.62, z]);
    for (const sx of [-1, 1]) {
      for (const z of [b0 + 0.62, 0.34, b1 - 0.36]) s.add(tube([[sx * (W + 0.001), 0.36, z], [sx * (W + 0.004), 0.62, z], [sx * (W - 0.03), cy0 - 0.06, z]], 0.005, { seg: 8, sides: 5 }), 0x101012);   // door gaps
      for (const z of [0.16, 1.02]) s.add(roundBox(0.025, 0.028, 0.16), chrome, [sx * (W - 0.004), cy0 - 0.17, z]);
      s.add(ball(0.02, 0.05, 0.062), 0x9fb3c0, [sx * (W + 0.07), cy0 + 0.07, b0 + 0.565]);
    }
    s.add(roundBox(wb * 1.9, 0.1, 2.5), 0x26282c, [0, 0.34, 0.2]); s.add(roundBox(wb * 1.8, 0.22, 0.34), 0x1d1f23, [0, cy0 - 0.12, b0 + 0.55]);   // floor, dashboard
    for (const sx of [-0.4, 0.4]) { s.add(roundBox(0.5, 0.14, 0.5), 0x3b3f46, [sx, C.seat - 0.06, 0.15]); s.add(roundBox(0.46, 0.6, 0.13), 0x3b3f46, [sx, C.seat + 0.28, 0.46], [0.2, 0, 0]); s.add(roundBox(0.26, 0.16, 0.09), 0x3b3f46, [sx, C.seat + 0.68, 0.55], [0.1, 0, 0]); }
    if (!C.two) { s.add(roundBox(1.3, 0.14, 0.5), 0x3b3f46, [0, C.seat - 0.06, 1.0]); s.add(roundBox(1.3, 0.56, 0.14), 0x3b3f46, [0, C.seat + 0.24, 1.28], [0.24, 0, 0]); }
    s.add(new THREE.TorusGeometry(0.17, 0.016, 8, 26), 0x111113, [-0.4, cy0 - 0.02, b0 + 0.86], [-0.45, 0, 0]);
    if (C.rails) for (const sx of [-1, 1]) s.add(tube([[sx * 0.56, cy1 + 0.0, -0.2], [sx * 0.57, cy1 + 0.09, 0], [sx * 0.57, cy1 + 0.09, 1.4], [sx * 0.56, cy1 - 0.02, 1.65]], 0.018), chrome);
    if (NOEL && !C.low) { s.add(new THREE.TorusGeometry(0.12, 0.036, 9, 24), 0x1f6b3a, [0, 0.59, zf - 0.06]); for (let i = 0; i < 7; i++) s.add(ball(0.016), 0xd32f2f, [Math.cos(i * 0.9) * 0.12, 0.59 + Math.sin(i * 0.9) * 0.12, zf - 0.1]); s.add(ball(0.05, 0.028, 0.014), 0xc62828, [-0.04, 0.48, zf - 0.1], [0, 0, 0.4]); s.add(ball(0.05, 0.028, 0.014), 0xc62828, [0.04, 0.48, zf - 0.1], [0, 0, -0.4]); }
    return s.geometry();
  }), PARTS);
  put(g, G(kind + 'lamps', () => {
    const s = new Sculpt(), y = C.lampY ?? 0.66, ty = C.tailY ?? 0.8;
    s.pair(ball(0.18, 0.058, 0.06, 22, 12), 0x23262b, [C.hw * 0.64, y, -L / 2 + 0.115], [0, -0.42, 0.1]); s.pair(ball(0.045, 0.04, 0.05), 0xf2ecd8, [C.hw * 0.54, y, -L / 2 + 0.075]); s.pair(ball(0.045, 0.04, 0.05), 0xf2ecd8, [C.hw * 0.7, y + 0.008, -L / 2 + 0.115]); s.pair(ball(0.04, 0.036, 0.025), 0xe8e0c4, [C.hw * 0.72, 0.4, -L / 2 + 0.06]);
    s.pair(ball(0.17, 0.06, 0.06, 22, 12), 0x9c0f0c, [C.hw * 0.68, ty, L / 2 - 0.085], [0, 0.36, 0]); s.pair(ball(0.05, 0.04, 0.04), 0xd9761a, [C.hw * 0.46, ty, L / 2 - 0.035]);
    return s.geometry();
  }), LIGHTS);
  if (wing) put(g, G(kind + 'wing', () => {   // rear wing on two posts
    const s = new Sculpt(), zw = L / 2 - 0.34, y0 = top(0.92) - 0.03, y1 = y0 + 0.27, dark = 0x141518;
    s.pair(roundBox(0.035, 0.3, 0.15), dark, [C.hw * 0.52, (y0 + y1) / 2, zw]); s.add(roundBox(C.hw * 1.92, 0.03, 0.3), dark, [0, y1, zw + 0.03], [-0.12, 0, 0]); s.pair(roundBox(0.025, 0.13, 0.34), dark, [C.hw * 0.96, y1 + 0.02, zw + 0.03]);
    return s.geometry();
  }), PARTS);
  if (!noDriver) {
    const shirt = [0x4a6fa5, 0xf0ede4, 0x6a4b3a][color % 3];
    const d = put(g, figure('drv' + kind + shirt, C.seat + 0.07, { lean: 0.08, sh: 0.85, elbow: 0.45, thigh: 1.5, knee: -1.0 }, { shirt }), CLOTH); d.position.set(-0.4, 0, 0.2); g.userData.driver = d;
  }
  if (type === 'taxi') {
    const cv = G('taxiSign', () => { const c = document.createElement('canvas'); c.width = 256; c.height = 80; const q = c.getContext('2d'); q.fillStyle = '#ffd400'; q.fillRect(0, 0, 256, 80); q.fillStyle = '#14212b'; q.font = 'bold 58px Arial'; q.textAlign = 'center'; q.fillText('TAXI', 128, 60); const x = new THREE.CanvasTexture(c); x.colorSpace = THREE.SRGBColorSpace; return new THREE.MeshStandardMaterial({ map: x, emissive: 0xffffff, emissiveMap: x, emissiveIntensity: 0.35 }); });
    const bx = put(g, G('taxiBox', () => new THREE.BoxGeometry(0.46, 0.15, 0.16)), cv); bx.position.set(0, cy1 + 0.1, 0.25);
  }
  const wheels = []; for (const x of [-C.hw + 0.065, C.hw - 0.065]) for (const z of axle) wheels.push(wheel(g, R, 0.21, x, R, z));
  return { g, wheels, len: L, r: R };
}
function makeBus() {
  const g = new THREE.Group(), L = 10.5, hw = 1.24, y0 = 0.42, y1 = 3.12;
  const body = []; for (const [u, k, d] of [[0, 0.84, 0.16], [0.006, 0.93, 0.07], [0.018, 0.985, 0.02], [0.04, 1, 0], [0.96, 1, 0], [0.985, 0.98, 0.03], [0.996, 0.93, 0.08], [1, 0.85, 0.16]]) body.push(sectionXY(hw * k, y0 + d * 0.5, y1 - d, -L / 2 + u * L, 8, 40));
  put(g, loft(body), paint(0x1f8a4c, 0.35, 0.2));
  const gl = new Sculpt(), s = new Sculpt(), lm = new Sculpt(), side = hw + 0.004;
  for (const sx of [-1, 1]) {
    const door = sx > 0;
    for (let i = 0; i < 6; i++) { const z = -3.45 + i * 1.5; if (door && (i === 0 || i === 3)) continue; gl.add(panel(1.4, 0.95, 0.08), 0xffffff, [sx * side, 2.18, z], [0, (sx * Math.PI) / 2, 0]); }
    if (door) for (const z of [-3.95, 1.05]) { gl.add(panel(0.52, 1.9, 0.05), 0xffffff, [side, 1.62, z - 0.29], [0, Math.PI / 2, 0]); gl.add(panel(0.52, 1.9, 0.05), 0xffffff, [side, 1.62, z + 0.29], [0, Math.PI / 2, 0]); for (const dz of [-0.58, 0, 0.58]) s.add(roundBox(0.02, 2.0, 0.045), 0xd7dadd, [side, 1.62, z + dz]); }
    s.add(roundBox(0.012, 0.2, L - 0.8), 0xf4f4ee, [sx * side, 1.32, 0]); s.add(roundBox(0.012, 0.07, L - 0.8), 0xf5b914, [sx * side, 1.14, 0]);
    s.add(tube([[sx * 1.18, 2.75, -L / 2 + 0.1], [sx * 1.4, 2.72, -L / 2 - 0.16], [sx * 1.42, 2.5, -L / 2 - 0.18]], 0.018), 0x1a1a1d); s.add(roundBox(0.18, 0.36, 0.07), 0x1a1a1d, [sx * 1.42, 2.36, -L / 2 - 0.18]);
    for (const z of [-L / 2 + 2.15, L / 2 - 2.3]) { s.add(new THREE.CylinderGeometry(0.6, 0.6, 0.1, 34, 1, false, 0, Math.PI), 0x0c0c0e, [sx * (hw - 0.045), 0.5, z], [0, 0, Math.PI / 2]); s.add(new THREE.TorusGeometry(0.6, 0.02, 8, 30, Math.PI), 0x17181b, [sx * side, 0.5, z], [0, Math.PI / 2, 0]); }
  }
  gl.add(panel(2.1, 1.28, 0.16), 0xffffff, [0, 1.92, -L / 2 - 0.006], [0, Math.PI, 0]); gl.add(panel(1.9, 0.85, 0.12), 0xffffff, [0, 2.25, L / 2 + 0.006]);
  s.add(roundBox(2.25, 0.3, 0.14), 0x17181b, [0, 0.6, -L / 2 - 0.0]); s.add(roundBox(2.2, 0.28, 0.12), 0x17181b, [0, 0.6, L / 2]); s.add(roundBox(0.5, 0.14, 0.02), 0xf7f7f2, [0, 0.62, -L / 2 - 0.08]); s.add(roundBox(0.5, 0.14, 0.02), 0xf7f7f2, [0, 0.62, L / 2 + 0.07]);
  for (const x of [-0.45, 0.4]) s.add(tube([[x, 1.3, -L / 2 - 0.03], [x + 0.3, 1.85, -L / 2 - 0.03]], 0.011), 0x111113);
  s.add(roundBox(1.5, 0.22, 2.2), 0xe6e8ea, [0, 3.2, -1]); s.add(roundBox(2.3, 0.06, L - 0.6), 0x4d5258, [0, 0.6, 0]);
  for (let i = 0; i < 6; i++) for (const x of [-0.85, -0.4, 0.4, 0.85]) { const z = -2.1 + i * 1.02; if (x > 0 && i === 3) continue; s.add(roundBox(0.42, 0.1, 0.42), 0x2f6fb0, [x, 1.02, z]); s.add(roundBox(0.42, 0.6, 0.08), 0x2f6fb0, [x, 1.34, z + 0.22], [0.12, 0, 0]); s.add(roundBox(0.06, 0.4, 0.3), 0x8d949b, [x, 0.8, z]); }
  for (const z of [-2.9, -0.4, 2.2]) s.add(tube([[0.12, 0.62, z], [0.12, 2.95, z]], 0.018), 0xf5b914);
  lm.pair(ball(0.17, 0.1, 0.045, 20, 12), 0xe9e4d2, [0.86, 0.92, -L / 2 - 0.0]); lm.pair(ball(0.07, 0.08, 0.05), 0xff9c33, [1.1, 0.92, -L / 2 + 0.03]); lm.pair(ball(0.08, 0.17, 0.05), 0xd0201c, [1.02, 1.05, L / 2 - 0.0]); lm.pair(ball(0.07, 0.07, 0.05), 0xff9c33, [1.02, 1.32, L / 2]);
  put(g, gl.geometry(), GLASS, false).renderOrder = 2; put(g, s.geometry(), PARTS); put(g, lm.geometry(), LIGHTS);
  const cv = document.createElement('canvas'); cv.width = 512; cv.height = 96; const c = cv.getContext('2d');
  c.fillStyle = '#0d0d10'; c.fillRect(0, 0, 512, 96); c.fillStyle = '#ffb300'; c.font = 'bold 58px Arial'; c.textAlign = 'center'; c.fillText('89  SƠN TÂY', 256, 68);
  const t = new THREE.CanvasTexture(cv); t.colorSpace = THREE.SRGBColorSpace;
  const sign = put(g, panel(1.7, 0.32, 0.04), new THREE.MeshStandardMaterial({ map: t, emissive: 0xffffff, emissiveMap: t, emissiveIntensity: 0.5 }), false); sign.position.set(0, 2.78, -L / 2 - 0.0); sign.rotation.y = Math.PI;
  { const uv = sign.geometry.attributes.uv, p = sign.geometry.attributes.position; for (let i = 0; i < uv.count; i++) uv.setXY(i, p.getX(i) / 1.7 + 0.5, p.getY(i) / 0.32 + 0.5); sign.position.z -= 0.012; }
  const d = put(g, figure('drvbus', 1.12, { lean: 0.08, sh: 0.85, elbow: 0.5, thigh: 1.4, knee: -1.3 }, { shirt: 0x9cc3e6 }), CLOTH); d.position.set(-0.7, 0, -4.0);
  const wheels = []; for (const x of [-hw + 0.1, hw - 0.1]) for (const z of [-L / 2 + 2.15, L / 2 - 2.3]) wheels.push(wheel(g, 0.5, 0.29, x, 0.5, z, 8));
  return { g, wheels, len: L, r: 0.5 };
}
/** Scooter with a curved leg shield, floorboard, seat, mirrors… and a rider wearing a helmet and a face mask. */
function makeMoto(color, shirt, helmet, passenger, police = false) {
  const g = new THREE.Group(), girl = !police && (color + shirt) % 5 < 2;
  const wheels = [wheel(g, 0.28, 0.1, 0, 0.28, -0.64, 5), wheel(g, 0.28, 0.12, 0, 0.28, 0.6, 5)];
  put(g, G('motoPaint', () => {
    const s = new Sculpt(), sec = (z, hw, a, b) => sectionXY(hw, a, b, z, 3, 24);
    s.add(loft([sec(0.06, 0.05, 0.4, 0.6), sec(0.1, 0.13, 0.33, 0.72), sec(0.3, 0.17, 0.36, 0.76), sec(0.6, 0.165, 0.46, 0.78), sec(0.85, 0.11, 0.6, 0.79), sec(0.97, 0.04, 0.69, 0.77)]), 0xffffff);        // tail
    const shield = []; for (let i = 0; i <= 14; i++) { const u = i / 14, y = 0.3 + u * 0.74, w = 0.15 + 0.07 * Math.sin(u * Math.PI * 0.9) - u * u * 0.05, z = -0.3 - 0.2 * u + 0.1 * u * u - 0.1 * (1 - u) ** 3; shield.push(Array.from({ length: 20 }, (_, j) => { const q = (j / 20) * Math.PI * 2, x = Math.cos(q) * w; return [x, y, z + Math.sin(q) * 0.028 + (x / w) ** 2 * 0.07]; })); }
    s.add(loft(shield), 0xffffff);
    s.add(roundBox(0.3, 0.07, 0.52), 0xffffff, [0, 0.28, -0.1]);                                                                 // floorboard
    const fender = []; for (let i = 0; i <= 12; i++) { const q = -0.5 + (i / 12) * 2.5, w = 0.07 * Math.sin(((i + 1) / 14) * Math.PI) + 0.012; fender.push(Array.from({ length: 12 }, (_, j) => { const e = (j / 12) * Math.PI * 2, R = 0.318 + Math.sin(e) * 0.012 - (Math.cos(e) ** 2) * 0.02; return [Math.cos(e) * w, 0.28 + Math.sin(q) * R, -0.64 - Math.cos(q) * R]; })); } s.add(loft(fender), 0xffffff);
    s.add(ball(0.13, 0.085, 0.11, 22, 14), 0xffffff, [0, 1.07, -0.46]);                                                          // handlebar cover
    const q = s.geometry(); q.deleteAttribute('color'); return q;
  }), paint(color, 0.25, 0.25));
  put(g, G('motoParts', () => {
    const s = new Sculpt(), dark = 0x1a1a1d, steel = 0xa9afb5;
    s.add(loft([[0.02, 0.06, 0.77, 0.8], [0.08, 0.12, 0.75, 0.825], [0.3, 0.145, 0.745, 0.83], [0.46, 0.14, 0.75, 0.855], [0.75, 0.12, 0.76, 0.87], [0.88, 0.06, 0.78, 0.85]].map(([z, w, a, b]) => sectionXY(w, a, b, z, 3, 22))), dark);
    for (const x of [-0.075, 0.075]) s.add(tube([[x, 0.28, -0.64], [x * 0.9, 0.62, -0.53]], 0.017), steel); s.add(tube([[0, 0.55, -0.52], [0, 1.05, -0.44]], 0.025), dark);
    s.add(tube([[-0.34, 1.07, -0.34], [-0.2, 1.1, -0.42], [0, 1.08, -0.45], [0.2, 1.1, -0.42], [0.34, 1.07, -0.34]], 0.012), steel); s.pair(tube([[0.24, 1.092, -0.4], [0.35, 1.068, -0.335]], 0.019), dark, [0, 0, 0]);
    for (const sx of [-1, 1]) { if (sx < 0) s.add(tube([[-0.24, 1.092, -0.4], [-0.35, 1.068, -0.335]], 0.019), dark); s.add(tube([[sx * 0.2, 1.1, -0.42], [sx * 0.26, 1.22, -0.42], [sx * 0.3, 1.3, -0.4]], 0.006), dark); s.add(ball(0.055, 0.04, 0.012), dark, [sx * 0.31, 1.32, -0.395]); s.add(ball(0.045, 0.031, 0.008), 0xa9c0cc, [sx * 0.31, 1.32, -0.386]); }
    s.add(roundBox(0.22, 0.2, 0.36), 0x55595f, [0, 0.36, 0.3]); s.add(tube([[0.13, 0.3, 0.2], [0.16, 0.3, 0.45], [0.16, 0.36, 0.78]], t => 0.025 + 0.028 * Math.min(1, t * 2), { seg: 14 }), steel);   // engine, exhaust
    s.add(tube([[-0.12, 0.34, 0.3], [-0.1, 0.28, 0.6]], 0.03), 0x55595f); s.add(tube([[-0.13, 0.6, 0.62], [-0.1, 0.32, 0.6]], 0.02), 0xc0392b);
    s.add(tube([[-0.11, 0.83, 0.7], [-0.11, 0.9, 0.9], [0, 0.91, 0.98], [0.11, 0.9, 0.9], [0.11, 0.83, 0.7]], 0.011), steel);
    s.add(roundBox(0.2, 0.14, 0.012), 0xf7f7f2, [0, 0.58, 0.96], [0.25, 0, 0]); s.add(ball(0.1, 0.05, 0.12), dark, [0, 0.5, 0.86]);
    return s.geometry();
  }), PARTS);
  put(g, G('motoLamps', () => { const s = new Sculpt(); s.add(ball(0.075, 0.05, 0.04, 18, 12), 0xe9e4d2, [0, 1.075, -0.55]); s.pair(ball(0.035, 0.022, 0.02), 0xff9c33, [0.12, 0.85, -0.475]); s.add(ball(0.075, 0.035, 0.03), 0xd0201c, [0, 0.73, 0.96]); return s.geometry(); }), LIGHTS);
  const hel = NOEL && !police ? 0xc62828 : helmet;
  g.userData.rider = put(g, figure(`m${shirt}${girl}${hel}`, 0.9, { lean: -0.1, sh: 0.72, elbow: 0.42, out: 0.12, thigh: 1.2, knee: -1.28 }, { shirt, girl, helmet: hel, plain: police, pants: police ? shirt : girl ? 0x3d4a63 : 0x2b3138 }), CLOTH); g.userData.rider.position.z = 0.2;
  if (passenger) { const sh = SHIRTS[(SHIRTS.indexOf(shirt) + 3) % SHIRTS.length]; put(g, figure(`p${sh}${hel}`, 0.94, { lean: -0.06, sh: 0.55, elbow: 0.9, out: 0.1, thigh: 1.1, knee: -1.45, knees: 0.28 }, { shirt: sh, girl: !girl, helmet: hel, pants: 0x39414d }), CLOTH).position.z = 0.6; }
  return { g, wheels, len: 1.95, r: 0.28 };
}

/** Vehicles a player can buy (garage): the traffic's own models with the player's avatar as the rider. Speeds in m/s (cruise, Shift). */
import { buildCar, carSeats } from './cars.js';
export const VEHICLES = {
  moto: { name: 'Xe máy', icon: '🛵', price: 3000000, speed: [13, 20], code: 4, color: 0xc62828 },
  motoX: { name: 'Xe tay ga cao cấp', icon: '🏍️', price: 8000000, speed: [15, 23], code: 5, color: 0xf4f4f0 },
  sedan: { name: 'Ô tô con 4 chỗ', icon: '🚗', price: 30000000, speed: [17, 27], code: 6, color: 0x1f4f9c, car: 'sedan' },
  suv: { name: 'Xe SUV gầm cao', icon: '🚙', price: 60000000, speed: [18, 29], code: 7, color: 0x23262b, car: 'suv' },
};
// 50 more, each dearer and faster than the one before: [name, icon, body, colour, rear wing]
// body: 'sc' = scooter, 'sb' = sport bike, else a car body of CAR. Shapes are the game's own generic bodies, no badges.
const FLEET = [
  ['Yamaha Exciter 155', '🏍️', 'sb', 0x1552b0], ['Honda Winner X', '🏍️', 'sb', 0xc62828], ['Vespa Sprint', '🛵', 'sc', 0xf2c230], ['Honda SH 350i', '🛵', 'sc', 0x101114],
  ['Kia Morning', '🚗', 'hatch', 0xe53935], ['VinFast VF 5', '🚗', 'hatch', 0x29a3b8], ['Toyota Vios', '🚗', 'sedan', 0xd9dbdd], ['Honda City', '🚗', 'sedan', 0x8a1c1c],
  ['Mazda 3', '🚗', 'sedan', 0x9b1b22], ['VinFast VF 8', '🚙', 'suv', 0x1f3f77], ['Toyota Camry', '🚗', 'sedan', 0x1a1b1e], ['Ford Everest', '🚙', 'suv', 0x6b6f73],
  ['Honda CBR650R', '🏍️', 'sb', 0xd32f2f], ['Kawasaki Z900', '🏍️', 'sb', 0x2e9e3a], ['Mercedes C 300', '🚗', 'sedan', 0xf1f1ee], ['BMW 530i', '🚗', 'sedan', 0x16335e],
  ['VinFast VF 9', '🚙', 'suv', 0x3a3d42], ['Lexus RX 350', '🚙', 'suv', 0xe7e3d8], ['Toyota Land Cruiser', '🚙', 'suv', 0x0f1012], ['Mercedes S 450', '🚘', 'limo', 0x15171a],
  ['Ford Mustang GT', '🏎️', 'coupe', 0xf2b705], ['Chevrolet Camaro', '🏎️', 'coupe', 0xe65100], ['BMW M4', '🏎️', 'coupe', 0x2f7d4f], ['Porsche Cayenne', '🚙', 'suv', 0x7a1f2b],
  ['Range Rover', '🚙', 'suv', 0x26382c], ['Mercedes-Maybach S 680', '🚘', 'limo', 0x3b2a22], ['Rolls-Royce Ghost', '🚘', 'limo', 0xe9e6df], ['Bentley Continental GT', '🏎️', 'coupe', 0x1d4d3a],
  ['Nissan GT-R', '🏎️', 'coupe', 0x9aa0a6, true], ['Porsche 911 Turbo S', '🏎️', 'coupe', 0xf4f4f0, true], ['Ducati Panigale V4', '🏍️', 'sb', 0xd40000], ['Kawasaki Ninja H2', '🏍️', 'sb', 0x1b1d1f],
  ['Audi R8', '🏎️', 'super', 0x8d9399], ['Lamborghini Urus', '🚙', 'suv', 0xf5d312], ['Rolls-Royce Cullinan', '🚙', 'suv', 0x2a1a4a], ['Aston Martin DBS', '🏎️', 'coupe', 0x3d5a4c],
  ['Ferrari Roma', '🏎️', 'coupe', 0x7d1418], ['McLaren 720S', '🏎️', 'super', 0xff7a00], ['Lamborghini Huracán', '🏎️', 'super', 0x69c529], ['Ferrari F8 Tributo', '🏎️', 'super', 0xd40000],
  ['Ferrari 812 Superfast', '🏎️', 'coupe', 0xf4c20d], ['Lamborghini Aventador SVJ', '🏎️', 'super', 0xf08a00, true], ['Ferrari SF90 Stradale', '🏎️', 'super', 0xc1121f], ['McLaren Senna', '🏎️', 'hyper', 0xf4f4f0, true],
  ['Lamborghini Revuelto', '🏎️', 'super', 0x7a2fbf], ['Ferrari LaFerrari', '🏎️', 'hyper', 0xd40000], ['Pagani Huayra', '🏎️', 'hyper', 0x20506e], ['Koenigsegg Agera RS', '🏎️', 'hyper', 0xe8e8e4, true],
  ['Bugatti Chiron', '🏎️', 'hyper', 0x12357a], ['Koenigsegg Jesko Absolut', '🏎️', 'hyper', 0xf26a1b],
];
FLEET.forEach(([name, icon, body, color, wing], i) => {
  const top = 30 + (i * 87) / 49, raw = 75e6 * 1.1419 ** i, unit = 10 ** (Math.floor(Math.log10(raw)) - 1);
  VEHICLES['x' + (i + 1)] = { name, icon, color, price: Math.round(raw / unit) * unit, speed: [Math.round(top * 6) / 10, Math.round(top * 10) / 10], code: 100 + i, ...(body === 'sb' ? { sport: true } : body === 'sc' ? {} : { car: body, wing: !!wing }) };
});
export const VEHICLE_BY_CODE = Object.fromEntries(Object.entries(VEHICLES).map(([k, v]) => [v.code, k]));
/** Where friends sit on a player's vehicle, relative to the driver (x to the right, z to the back) and the seat's height. */
export function vehicleSeats(kind) {
  const V = VEHICLES[kind]; if (!V) return [];
  if (!V.car) return [{ x: 0, z: V.sport ? 0.5 : 0.42, h: V.sport ? 0.97 : 0.9 }];
  return carSeats(kind);
}
export function makeVehicle(kind) {
  const V = VEHICLES[kind];
  if (V.car) return buildCar(kind, V.color, wheel);
  if (V.sport) return { ...makeSportBike(V.color), car: false, sport: true, rear: 0.68, hipY: 0.87, hipZ: 0.1 };
  const v = makeMoto(V.color, 0x4a6fa5, 0x222222, false, true); v.g.userData.rider.visible = false; return { ...v, car: false };
}
/** Sport motorbike with a full fairing: the player's avatar is the rider (see avatars.js). */
function makeSportBike(color) {
  const g = new THREE.Group();
  const wheels = [wheel(g, 0.3, 0.11, 0, 0.3, -0.72, 5), wheel(g, 0.31, 0.17, 0, 0.31, 0.68, 5)];
  put(g, G('sbPaint', () => {
    const s = new Sculpt(), sec = (z, hw, a, b) => sectionXY(hw, a, b, z, 3, 24);
    s.add(loft([sec(-0.88, 0.03, 0.74, 0.88), sec(-0.76, 0.13, 0.52, 1.0), sec(-0.5, 0.2, 0.3, 1.02), sec(-0.2, 0.21, 0.24, 0.9), sec(0.06, 0.17, 0.24, 0.62), sec(0.22, 0.06, 0.28, 0.5)]), 0xffffff);   // nose and side fairing
    s.add(loft([sec(-0.42, 0.1, 0.86, 0.98), sec(-0.3, 0.17, 0.8, 1.06), sec(-0.05, 0.18, 0.78, 1.05), sec(0.12, 0.13, 0.76, 0.95), sec(0.22, 0.08, 0.76, 0.88)]), 0xffffff);                              // tank
    s.add(loft([sec(0.44, 0.13, 0.8, 0.9), sec(0.62, 0.12, 0.86, 0.98), sec(0.84, 0.07, 0.93, 1.03), sec(0.99, 0.02, 0.99, 1.03)]), 0xffffff);                                                           // tail
    s.add(ball(0.075, 0.04, 0.27, 16, 10), 0xffffff, [0, 0.63, -0.72]);                                                                                                                                 // front mudguard
    const q = s.geometry(); q.deleteAttribute('color'); return q;
  }), paint(color, 0.22, 0.4));
  put(g, G('sbParts', () => {
    const s = new Sculpt(), dark = 0x16171a, steel = 0xa9afb5, sec = (z, hw, a, b) => sectionXY(hw, a, b, z, 3, 20);
    s.add(loft([sec(0.14, 0.12, 0.8, 0.86), sec(0.3, 0.15, 0.8, 0.88), sec(0.5, 0.13, 0.82, 0.9), sec(0.62, 0.1, 0.86, 0.93)]), dark);                 // seat
    for (const x of [-0.1, 0.1]) { s.add(tube([[x, 0.3, -0.72], [x, 0.98, -0.47]], 0.024), steel); s.add(tube([[x, 0.44, 0.16], [x, 0.31, 0.68]], 0.03), 0x4a4e54); }
    s.add(tube([[-0.31, 0.97, -0.38], [-0.12, 1.0, -0.47], [0.12, 1.0, -0.47], [0.31, 0.97, -0.38]], 0.014), dark); s.pair(tube([[0.2, 0.985, -0.43], [0.32, 0.965, -0.375]], 0.02), dark, [0, 0, 0]);
    s.add(ball(0.15, 0.1, 0.14, 18, 10), 0x0d1318, [0, 1.07, -0.66], [0.5, 0, 0]);                                                                     // windscreen
    s.add(roundBox(0.24, 0.32, 0.42), 0x4a4e54, [0, 0.46, 0.0]); s.add(roundBox(0.2, 0.1, 0.3), dark, [0, 0.72, 0.3]);                                    // engine, subframe
    s.add(tube([[0.13, 0.3, 0.05], [0.2, 0.36, 0.45], [0.21, 0.56, 0.9]], t => 0.03 + 0.03 * Math.min(1, t * 2), { seg: 14 }), steel);                 // exhaust
    s.pair(tube([[0.12, 0.44, 0.3], [0.22, 0.44, 0.3]], 0.013), steel, [0, 0, 0]); s.pair(tube([[0.12, 0.62, 0.62], [0.2, 0.6, 0.62]], 0.012), steel, [0, 0, 0]);   // foot pegs
    s.add(roundBox(0.2, 0.13, 0.012), 0xf7f7f2, [0, 0.7, 1.0], [0.3, 0, 0]); s.add(ball(0.09, 0.03, 0.14), dark, [0, 0.66, 0.86]);
    return s.geometry();
  }), PARTS);
  put(g, G('sbLamps', () => { const s = new Sculpt(); s.pair(ball(0.045, 0.028, 0.03, 14, 10), 0xe9e4d2, [0.065, 0.84, -0.845]); s.add(ball(0.06, 0.025, 0.02), 0xd0201c, [0, 1.0, 1.0]); s.pair(ball(0.02, 0.02, 0.03), 0xff9c33, [0.17, 0.92, -0.6]); return s.geometry(); }), LIGHTS);
  return { g, wheels, len: 2.05, r: 0.3 };
}

/** White and blue police motorbike with a rear box and a blue light; the rider can be hidden. */
export function makePoliceBike() {
  const v = makeMoto(0xf2f4f6, 0xc8a661, 0xf7f7f7, false, true), s = new Sculpt();
  s.add(roundBox(0.36, 0.3, 0.32), 0xf2f4f6, [0, 1.0, 0.86]); s.add(roundBox(0.37, 0.07, 0.33), 0x1d4f9c, [0, 0.98, 0.86]); s.pair(roundBox(0.02, 0.05, 0.5), 0x1d4f9c, [0.172, 0.62, 0.42]); s.add(roundBox(0.28, 0.05, 0.02), 0x1d4f9c, [0, 0.72, -0.5]);
  s.add(roundBox(0.36, 0.34, 0.02), 0xcfe2ec, [0, 1.24, -0.5], [0.45, 0, 0]);
  put(v.g, s.geometry(), PARTS);
  const c = document.createElement('canvas'); c.width = 128; c.height = 48; const q = c.getContext('2d'); q.fillStyle = '#1d4f9c'; q.fillRect(0, 0, 128, 48); q.fillStyle = '#fff'; q.font = 'bold 36px Arial'; q.textAlign = 'center'; q.fillText('CSGT', 64, 37);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; const pl = put(v.g, new THREE.PlaneGeometry(0.3, 0.11), new THREE.MeshStandardMaterial({ map: t, roughness: 0.5 }), false); pl.position.set(0, 1.07, 1.026);
  const lamp = new THREE.MeshStandardMaterial({ color: 0x1b4fd6, emissive: 0x2a66ff, emissiveIntensity: 0.1, roughness: 0.2 }), l = put(v.g, ball(0.05, 0.06, 0.05), lamp, false); l.position.set(0, 1.21, 0.9);
  return { g: v.g, wheels: v.wheels, r: v.r, rider: v.g.userData.rider, lamp };
}

export class Traffic {
  constructor(scene) {
    this.root = new THREE.Group(); scene.add(this.root);
    this.vehicles = [];
    let seed = 1234;
    const rnd = () => ((seed = (seed * 16807) % 2147483647) / 2147483647);
    LANES.forEach((lane, li) => {
      const n = lane.kind === 'car' ? 5 : 9;
      for (let i = 0; i < n; i++) {
        let v;
        // every vehicle of a lane drives at the lane's speed: they keep their spacing and never run into each other
        if (lane.kind === 'car') {
          const isBus = li === 0 && i === 0 || li === 6 && i === 2;
          v = isBus ? makeBus() : makeCar(CAR_COLORS[Math.floor(rnd() * CAR_COLORS.length)], ['sedan', 'suv', 'taxi', 'sedan'][Math.floor(rnd() * 4)]);
          v.speed = li === 0 || li === 6 ? 8.5 : 10.5;
          v.halfW = isBus ? 1.25 : 0.92; v.bus = isBus;
        } else {
          v = makeMoto(MOTO_COLORS[Math.floor(rnd() * MOTO_COLORS.length)], SHIRTS[Math.floor(rnd() * SHIRTS.length)], MOTO_COLORS[Math.floor(rnd() * MOTO_COLORS.length)], rnd() < 0.3);
          v.speed = li % 4 === 1 ? 8 : 7.5;
          v.halfW = 0.4;
        }
        v.lane = lane;
        v.base = (i / n) * lenOf(lane) + rnd() * (lenOf(lane) / n) * 0.5;   // spacing along the loop
        v.wobble = rnd() * 10;
        v.hold = 0;      // seconds spent waiting for people in the lane
        v.s = 0; v.prevS = null;
        this.root.add(v.g);
        this.vehicles.push(v);
      }
    });
    this.honkT = 0;
  }

  /** time: wall-clock seconds (shared by all players); player: local Player (to stop for / push aside / carry). */
  update(dt, time, player, audio) {
    this.honkT -= dt;
    // 1) place every vehicle from the shared clock, minus the time it spent waiting (local only)
    for (const v of this.vehicles) {
      const L = v.lane;
      const RL = lenOf(L);
      let s = ((v.base + (time - v.hold) * v.speed) % RL + RL) % RL - RL / 2;
      s *= L.dir;
      const off = L.off + (v === this.riding ? 0 : Math.sin(time * 0.3 + v.wobble) * (L.kind === 'moto' ? 0.25 : 0.05)), lat = L.c + off;
      v.along = s; v.lat = lat; v.off = off; v.atEnd = Math.abs(s) > RL / 2 - 18;
      let fx, fz;
      if (L.axis === 'z') { const c = eastPose(s + EAST_LEN / 2); v.nx = c.dz; v.nz = -c.dx; v.x = c.x + v.nx * off; v.z = c.z + v.nz * off; fx = c.dx * L.dir; fz = c.dz * L.dir; }
      else { v.nx = 0; v.nz = 1; v.x = s; v.z = lat; fx = L.dir; fz = 0; }
      v.fx = fx; v.fz = fz;      // unit vector of travel; the vehicle's right-hand side is (-fz, fx)
      v.g.position.set(v.x, 0, v.z);
      v.yaw = Math.atan2(-fx, -fz); v.g.rotation.y = v.yaw;
      const moved = v.prevS === null ? 0 : Math.abs(s - v.prevS);
      v.moving = moved > 1e-3 && moved < 5; v.prevS = s;
      const spin = moved < 5 ? moved / v.r : 0;
      for (const w of v.wheels) w.rotation.x -= spin;
      // far away: not drawn at all; only near ones cast a shadow
      const far = Math.hypot(v.x - viewer.x, v.z - viewer.z), near = far < 45;
      v.g.visible = far < (v.bus ? 260 : L.kind === 'moto' ? 130 : 190);
      if (near !== v.near) { v.near = near; v.g.traverse(o => { if (o.isMesh) { o.userData.sh ??= o.castShadow; o.castShadow = near && o.userData.sh; } }); }
    }
    // 2) who has to wait: someone standing in the lane ahead, or the vehicle in front of us waiting
    const p = player && !this.riding && player.pos.y < 1.5 ? player.pos : null;
    for (const v of this.vehicles) {
      const L = v.lane;
      let blocked = false, honk = false;
      if (p) {
        const ahead = (p.x - v.x) * v.fx + (p.z - v.z) * v.fz, side = Math.abs((p.z - v.z) * v.fx - (p.x - v.x) * v.fz);
        if (ahead > -v.len / 2 && ahead < v.len / 2 + 3.5 && side < v.halfW + 0.55) { blocked = true; honk = true; }
      }
      if (!blocked) for (const o of this.vehicles) {
        if (o === v || o.lane !== L) continue;
        const gap = (o.along - v.along) * L.dir;   // > 0: o is in front of us
        if (gap > 0 && gap < (o.len + v.len) / 2 + 2.2) { blocked = true; break; }
      }
      if (blocked) {
        v.hold += dt;
        if (honk && this.honkT <= 0 && audio?.honk) { audio.honk(L.kind === 'moto'); this.honkT = 2.5; }
      }
    }
    // 3) never walk through a vehicle: push the player out of its body
    if (p) for (const v of this.vehicles) {
      let a = (p.x - v.x) * v.fx + (p.z - v.z) * v.fz, l = (p.z - v.z) * v.fx - (p.x - v.x) * v.fz;     // along the vehicle, and to its right
      const ea = v.len / 2 + 0.3 - Math.abs(a), el = v.halfW + 0.3 - Math.abs(l);
      if (ea <= 0 || el <= 0) continue;
      if (el < ea) l = Math.sign(l || 1) * (v.halfW + 0.3); else a = Math.sign(a || 1) * (v.len / 2 + 0.3);
      p.x = v.x + v.fx * a - v.fz * l; p.z = v.z + v.fz * a + v.fx * l;
    }
  }

  // ---- riding along (đi nhờ xe): cars and the 89 bus
  /** A car / bus close enough to climb into, or null. */
  nearestRide(pos) {
    let best = null, bd = 1e9;
    for (const v of this.vehicles) {
      if (v.lane.kind !== 'car') continue;
      const a = Math.abs((pos.x - v.x) * v.fx + (pos.z - v.z) * v.fz), l = Math.abs((pos.z - v.z) * v.fx - (pos.x - v.x) * v.fz);
      if (a < v.len / 2 + 0.8 && l < v.halfW + 1.6 && pos.y < 1.5) { const d = a + l; if (d < bd) { bd = d; best = v; } }
    }
    return best;
  }
  /** Seat of the vehicle being ridden: world position (floor under the seat), seat height and facing. */
  ridePose() {
    const v = this.riding; if (!v) return null;
    const L = v.lane, fwd = L.dir;
    // passenger seat, right side (Vietnam: driver on the left); bus: a seat in the middle of the bus
    const sideOff = v.bus ? 0.4 : 0.4, backOff = v.bus ? 1.98 : 0.2;
    const x = v.x - v.fz * sideOff - v.fx * backOff, z = v.z + v.fx * sideOff - v.fz * backOff;      // to the right of the travel direction, a little back
    return { x, z, y: v.bus ? 0.62 : 0.1, seatY: v.bus ? 1.07 : 0.5, yaw: v.yaw, along: v.along, atEnd: v.atEnd, vehicle: v };
  }
  /** Where to step out: the side of the road (toward the pavement) next to the vehicle. */
  exitPoint() {
    const v = this.riding; if (!v) return null;
    const L = v.lane, k = Math.sign(L.off) * 6.4 - v.off;   // past the motorbike lane, on the pavement edge
    return { x: v.x + v.nx * k, z: v.z + v.nz * k };
  }
}
