// Street traffic on the two roads outside the school: cars, motorbikes, a bus.
// Vehicles keep to the right (Vietnam), loop along each road, and are positioned from the wall clock,
// so every player sees the same cars in the same place without any network traffic.
// They stop (and honk) for anyone standing in their lane – cross at the zebra crossing in front of the gate.
// How they look near and far, and how they are drawn: carlod.js.
import * as THREE from 'three';
import { NOEL } from './noel-config.js';
import { Avatar, bakeFigure } from './avatars.js';
import { loft, panel, curve, sectionXY, sectionXZ } from './shapes.js';
import { Kit, Rig, Fleet, SKIN, wheel, tube, ball, quad, strip, roundBox, bare, thin, pick, low, lower, midShape, farShape, dyed } from './carlod.js';

import { EAST_LEN, eastPose } from './roads.js';
import { careful, extent, around, room } from './heed.js';

const lenOf = () => EAST_LEN - 40;   // ĐT416 follows its real, bent line: see roads.js
// lanes: direction and distance from the middle line (the lane beside the school is too narrow for through traffic); 3.25 m for a car and a motorbike side by side: they pass each other with a hand's breadth
const LANES = [
  { axis: 'z', c: 86, dir: 1, off: -1.25, kind: 'car' }, { axis: 'z', c: 86, dir: 1, off: -2.85, kind: 'moto' },
  { axis: 'z', c: 86, dir: -1, off: 1.25, kind: 'car' }, { axis: 'z', c: 86, dir: -1, off: 2.85, kind: 'moto' },
];
const CAR_COLORS = [0xffffff, 0xc62828, 0x1e3a8a, 0x111111, 0x9e9e9e, 0x2e7d32, 0xf9a825, 0x6d4c41, 0x0277bd];
const MOTO_COLORS = [0xc62828, 0x111111, 0x1565c0, 0xf5f5f5, 0x8e24aa, 0x2e7d32, 0xef6c00];
const SHIRTS = NOEL ? [0xc62828, 0xb71c1c, 0x1b6b3a, 0xd32f2f, 0xf5f2ea, 0x176b4d, 0x8e1b1b] : [0x1565c0, 0xfafafa, 0xc62828, 0x2e7d32, 0xf9a825, 0x5d4037, 0x7b1fa2];

const geoCache = {};
const G = (k, f) => geoCache[k] || (geoCache[k] = f());
const GLASS = new THREE.MeshStandardMaterial({ color: 0x14202b, roughness: 0.06, metalness: 0.5, transparent: true, opacity: 0.62, envMapIntensity: 1.6, depthWrite: false });
const DIM = { sedan: 0x5e5e60, suv: 0x737374 };      // the same glass from far away: a pane in the colour that one sees there on average (the SUV lets more light through)
const NEAR = 1, MID = 2, FAR = 4, CLOSE = 3, LOW = 6;      // in which shapes a piece appears (Kit.as)
const lin = (hex) => { const c = new THREE.Color(hex); return [c.r, c.g, c.b]; }, tints = (...hex) => [0, 1, 2, 3].map(i => lin(hex[i] ?? 0xffffff));
const own = (places) => places.map(w => ({ ...w, rotation: { x: 0 } }));      // every vehicle turns its own wheels
const letters = (w, h, font, y, bg, fg, text) => { const c = document.createElement('canvas'); c.width = w; c.height = h; const q = c.getContext('2d'); q.fillStyle = bg; q.fillRect(0, 0, w, h); q.fillStyle = fg; q.font = font; q.textAlign = 'center'; q.fillText(text, w / 2, y); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t; };

// ---- people in and on the vehicles: the same seamless figures as everybody else, frozen in a riding pose; [near, middle, far]
const SHIRT = 0xfffffe, HAIR = 0x16110e;      // SHIRT stands for the shirt in the baked figure: it gets its colour from the vehicle's tints
const DRIVE = { lean: 0.08, sh: 0.85, elbow: 0.45, thigh: 1.5, knee: -1.0 }, RIDE = { lean: -0.1, sh: 0.72, elbow: 0.42, out: 0.12, thigh: 1.2, knee: -1.28 }, DRIVER = { want: [2400, 150], cut: 0.78 }, BEHIND = { lean: -0.06, sh: 0.55, elbow: 0.9, out: 0.1, thigh: 1.1, knee: -1.45, knees: 0.28 };
function figure(key, seat, pose, { tint = 2, pants = 0x2b3440, girl = false, helmet = false, plain = false, want = [3400, 320, 110], cut = 0 }) {
  return G('fig' + key, () => {
    const av = new Avatar('r' + key, '#ffffff', { showLabel: false, adult: { girl, shirt: SHIRT, pants, hair: girl ? 'long' : 'short', lanyard: false } });
    av.setHat('none'); av.setScarf(null); av.hips.position.y = seat;
    av.spine.rotation.x = pose.lean; av.head.rotation.x = -pose.lean * 0.7;
    for (const q of av.arms) { q.sh.rotation.set(pose.sh, 0, q.side * (pose.out ?? 0.1)); q.elbow.rotation.x = pose.elbow; }
    av.legs.forEach((q, i) => { q.thigh.rotation.set(pose.thigh, 0, (i ? 1 : -1) * (pose.knees ?? 0)); q.knee.rotation.x = pose.knee; });
    const s = new Kit(), p = av.root.updateMatrixWorld(true) ?? av.head.getWorldPosition(new THREE.Vector3()), r = [av.head.rotation.x + pose.lean, 0, 0], v = new THREE.Vector3(), turn = new THREE.Quaternion().setFromEuler(new THREE.Euler(...r)), back = turn.clone().invert(), at = (x, y, z) => v.set(x, y, z).applyQuaternion(turn).add(p).toArray();
    bakeFigure(av, (g, hex) => {
      const q = g.attributes.position; if (helmet && hex === HAIR) for (let i = 0; i < q.count; i++) { v.fromBufferAttribute(q, i).sub(p).applyQuaternion(back); const y = v.y - 0.092, l = Math.hypot(v.x / 0.118, y / 0.125, v.z / 0.135); if (y > -0.02 && l > 0.93) q.setXYZ(i, ...at((v.x * 0.93) / l, 0.092 + (y * 0.93) / l, (v.z * 0.93) / l)); }      // the hair stays inside the helmet
      s.as('cloth', hex === SHIRT ? tint : 0).add(g, hex);
    });
    if (helmet) {   // helmet, visor, face mask
      for (const [on, w, h, k] of [[NEAR, 22, 11, 1], [MID, 10, 4, 1.02], [FAR, 7, 2, 1.07]]) s.as('gloss', 3, on).add(new THREE.SphereGeometry(k, w, h, 0, Math.PI * 2, 0, Math.PI * 0.56).scale(0.118, 0.125, 0.135), 0xffffff, at(0, 0.092, 0), r); s.as('cloth', 0, NEAR).add(new THREE.TorusGeometry(0.118, 0.008, 6, 22).scale(1, 1.13, 1), 0x222222, at(0, 0.07, 0), [r[0] + Math.PI / 2, 0, 0]);
      s.add(ball(0.085, 0.012, 0.07, 18, 8), 0x1a1a1c, at(0, 0.098, -0.125), [r[0] + 0.25, 0, 0]);
      s.add(ball(0.067, 0.048, 0.05, 18, 12), girl ? 0xf3d5dd : 0xe9eef2, at(0, 0.008, -0.058), r);
      if (NOEL && !plain) { s.add(new THREE.TorusGeometry(0.119, 0.013, 6, 22).scale(1, 1.13, 1), 0xf8f6f0, at(0, 0.085, 0), [r[0] + Math.PI / 2, 0, 0]); s.add(ball(0.035), 0xf8f6f0, at(0, 0.235, 0.02)); }
    }
    av.dispose(); const [near] = thin(bare(s.geometry()), [want[0]], { crease: 0.3 }), low = thin(pick(near, (x, y, z, finish) => finish !== 'gloss' && y > cut), want.slice(1), { crease: 0.3 });
    return [near, ...low.map((g, i) => new Kit().add(g, null).add(s.geometry({ lv: i + 1, own: true }), null).geometry())];
  });
}

/** Car / taxi / SUV, front = -z: lofted body, glasshouse with pillars, real lamps, seats and a driver. */
const CAR = {
  sedan: { L: 4.45, hw: 0.89, top: [[0, 0.6], [0.04, 0.7], [0.14, 0.8], [0.27, 0.9], [0.5, 0.94], [0.78, 0.98], [0.94, 0.97], [1, 0.86]], cab: [0.93, 1.45, -0.98, 1.42, -0.2, 0.86, 0.8, 0.6], seat: 0.42 },
  suv: { L: 4.6, hw: 0.93, top: [[0, 0.72], [0.04, 0.85], [0.14, 0.95], [0.26, 1.02], [0.5, 1.06], [0.9, 1.08], [1, 1.0]], cab: [1.05, 1.7, -1.05, 2.12, -0.35, 1.86, 0.84, 0.68], seat: 0.55, boxy: true, rails: true, lampY: 0.78, tailY: 0.9 },
};
/** Shapes of one body type: paint = tint 1, the driver's shirt = tint 2. */
const carKind = (kind) => G(kind, () => {
  const C = CAR[kind], L = C.L, [cy0, cy1, b0, b1, r0, r1, wb, wt] = C.cab, R = 0.335, axle = [-L / 2 + 0.86, L / 2 - 0.88], s = new Kit();
  const top = curve(C.top), bot = curve([[0, 0.4], [0.05, 0.24], [0.94, 0.25], [1, 0.42]]), hw = curve([[0, 0.66], [0.035, 0.8], [0.12, 0.95], [0.3, 1], [0.7, 1], [0.92, 0.95], [0.98, 0.84], [1, 0.74]]);
  // glasshouse outline at height s (0 = waist … 1 = roof)
  const cab = (s, grow = 0, N = 44) => { const k = Math.min(1, s), e = k ** 1.25; return sectionXZ(wb + (wt - wb) * e + grow, b0 + (r0 - b0) * k - grow, b1 + (r1 - b1) * (C.boxy ? k * k : k) + grow, cy0 + (cy1 - cy0) * k, 5.5, N); };
  s.as('paint', 1);
  s.add(loft([0, 1, 2, 3, 4, 6, 8, 11, 15, 19, 24, 29, 33, 36, 38, 40, 41, 42, 43, 44].map(i => sectionXY(C.hw * hw(i / 44), bot(i / 44), top(i / 44), -L / 2 + (i / 44) * L, 4.2, 30))), 0xffffff);      // closer rings where the body is bent
  for (const [on, N, steps] of [[CLOSE, 44, [0, 1, 2, 3, 4, 5, 6]], [FAR, 14, [0, 3, 6]]]) { const roof = []; for (const i of steps) { const k = i / 6, f = Math.sqrt(1 - (k * 0.98) ** 2); const c = cab(0.9 + 0.1 * Math.min(1, k * 1.2), on === FAR ? 0.012 : 0.004, N), y = cy0 + (cy1 - cy0) * 0.9 + (cy1 - cy0) * 0.16 * Math.sin((k * Math.PI) / 2); roof.push(c.map(p => [p[0] * (0.35 + 0.65 * f), y, (r0 + r1) / 2 + (p[2] - (r0 + r1) / 2) * (0.35 + 0.65 * f)])); } if (on === FAR) roof.push(roof[2].map(p => [0, p[1], (r0 + r1) / 2])); s.as('paint', 1, on).add(loft(roof, { caps: on !== FAR }), 0xffffff); }
  // pillars follow the glass
  const pillars = [2, 6, 15, 19, 24, 28, 37, 41, 0, 21]; for (const m of pillars) s.as('paint', 1, CLOSE).add(tube([0, 0.3, 0.6, 0.92].map(k => cab(k, 0.002)[m]), m % 21 ? 0.03 : 0.028, { seg: 5, sides: 7 }), 0xffffff).as('paint', 1, FAR).add(strip(cab(0.02, 0.03)[m], cab(0.92, 0.03)[m], 0.055, [0, (r0 + r1) / 2]), 0xffffff);
  const mirror = [C.hw + 0.07, cy0 + 0.07, b0 + 0.5]; s.as('paint', 1, CLOSE).pair(ball(0.1, 0.065, 0.075), 0xffffff, mirror); s.as('paint', 1, FAR); for (const ry of [0, Math.PI]) s.pair(quad(0.18, 0.12), 0xffffff, mirror, [0, ry, 0]);
  const zf = -L / 2, zr = L / 2, W = C.hw, dark = 0x17181b, chrome = 0xb9bec4, white = 0xf7f7f2, places = [], half = (z) => W * hw((z + L / 2) / L);
  for (const z of axle) for (const sx of [-1, 1]) {      // the dark plate of the wheel arch lies on the side of the body, which runs towards the middle at the nose and the tail
    const w = half(z), a = Math.atan((half(z + 0.4) - half(z - 0.4)) / 0.8); s.as('parts', 0, CLOSE).add(new THREE.CylinderGeometry(R + 0.065, R + 0.065, 0.12, 16, 1, false, 0, Math.PI), 0x0c0c0e, [sx * (w - 0.05), R + 0.01, z], [0, sx * a, Math.PI / 2]); s.add(new THREE.TorusGeometry(R + 0.065, 0.016, 4, 16, Math.PI), dark, [sx * (w + 0.008), R + 0.01, z], [0, Math.PI / 2 + sx * a, 0]);
    s.as('parts', 0, FAR).add(new THREE.CircleGeometry(R + 0.08, 6, 0, Math.PI), 0x0c0c0e, [sx * (w + 0.012), R + 0.01, z], [0, sx * (Math.PI / 2 + a * 0.5), 0]); places.push(wheel(R, 0.21, sx * (w - 0.068), R, z));
  }
  s.as('parts', 0, CLOSE).add(roundBox(W * 1.86, 0.1, L * 0.5), dark, [0, 0.27, 0]);                                                  // sills
  s.add(roundBox(W * 1.05, 0.15, 0.08, 6), dark, [0, 0.4, zf + 0.02]); s.add(roundBox(W * 0.92, 0.1, 0.06, 6), dark, [0, 0.585, zf + 0.0]); s.add(roundBox(W * 1.3, 0.13, 0.1, 6), dark, [0, 0.36, zr - 0.02]);
  for (const [y, z] of [[0.41, zf - 0.035], [0.62, zr + 0.012]]) { s.as('parts', 0, NEAR).add(new THREE.BoxGeometry(0.47, 0.1, 0.02), white, [0, y, z]).add(panel(0.5, 0.13, 0.025), white, [0, y, z + Math.sign(z) * 0.0105], [0, z < 0 ? Math.PI : 0, 0]); s.as('parts', 0, LOW).add(quad(0.5, 0.13), white, [0, y, z + Math.sign(z) * 0.011], [0, z < 0 ? Math.PI : 0, 0]); }
  s.as('metal', 0, CLOSE).add(roundBox(W * 0.94, 0.018, 0.05), chrome, [0, 0.635, zf + 0.0]); s.add(ball(0.05, 0.05, 0.02, 24, 14, -1), chrome, [0, 0.6, zf - 0.03]);
  for (const on of [NEAR, MID]) { s.as('parts', 0, on); for (let i = 0; i < 5; i++) for (const z of [zf - 0.048, zr + 0.026]) s.add(quad(0.035, 0.065), 0x222222, [-0.17 + i * 0.085, z < 0 ? 0.41 : 0.62, z], [0, z < 0 ? Math.PI : 0, 0]); }
  for (const sx of [-1, 1]) {
    for (const z of [b0 + 0.62, 0.34, b1 - 0.36]) { const P = [[sx * (W + 0.001), 0.36, z], [sx * (W + 0.004), 0.62, z], [sx * (W - 0.03), cy0 - 0.06, z]]; s.as('parts', 0, NEAR).add(tube(P, 0.005, { seg: 5 }), 0x101012).as('parts', 0, MID); for (let i = 0; i < 2; i++) s.add(strip(P[i], P[i + 1], 0.013, [0, z], 0.004), 0x101012); }   // door gaps
    for (const z of [0.16, 1.02]) s.as('metal', 0, NEAR).add(roundBox(0.025, 0.028, 0.16), chrome, [sx * (W - 0.004), cy0 - 0.17, z]).as('metal', 0, MID).add(quad(0.16, 0.03), chrome, [sx * (W + 0.012), cy0 - 0.17, z], [0, (sx * Math.PI) / 2, 0]);
    s.as('metal', 0, NEAR).add(ball(0.02, 0.05, 0.062), 0x9fb3c0, [sx * (W + 0.07), cy0 + 0.07, b0 + 0.565]);
  }
  if (C.rails) for (const sx of [-1, 1]) s.as('metal', 0, CLOSE).add(tube([[sx * 0.56, cy1 + 0.0, -0.2], [sx * 0.57, cy1 + 0.09, 0], [sx * 0.57, cy1 + 0.09, 1.4], [sx * 0.56, cy1 - 0.02, 1.65]], 0.018), chrome);
  s.as('parts', 0, CLOSE); if (NOEL) { s.add(new THREE.TorusGeometry(0.12, 0.036, 7, 18), 0x1f6b3a, [0, 0.59, zf - 0.06]); for (let i = 0; i < 7; i++) s.add(ball(0.016), 0xd32f2f, [Math.cos(i * 0.9) * 0.12, 0.59 + Math.sin(i * 0.9) * 0.12, zf - 0.1]); s.add(ball(0.05, 0.028, 0.014), 0xc62828, [-0.04, 0.48, zf - 0.1], [0, 0, 0.4]); s.add(ball(0.05, 0.028, 0.014), 0xc62828, [0.04, 0.48, zf - 0.1], [0, 0, -0.4]); }
  const y = C.lampY ?? 0.66, ty = C.tailY ?? 0.8, lamp = (on) => s.as('lamp', 0, on);
  lamp(CLOSE).pair(ball(0.18, 0.058, 0.06, 16, 10), 0x23262b, [W * 0.64, y, zf + 0.115], [0, -0.42, 0.1]); s.pair(ball(0.045, 0.04, 0.05), 0xf2ecd8, [W * 0.54, y, zf + 0.075]); s.pair(ball(0.045, 0.04, 0.05), 0xf2ecd8, [W * 0.7, y + 0.008, zf + 0.115]); s.pair(ball(0.04, 0.036, 0.025, 24, 14, -1), 0xe8e0c4, [W * 0.72, 0.4, zf + 0.06]);
  s.pair(ball(0.17, 0.06, 0.06, 22, 12, 1), 0x9c0f0c, [W * 0.68, ty, zr - 0.085], [0, 0.36, 0]); s.pair(ball(0.05, 0.04, 0.04, 24, 14, 1), 0xd9761a, [W * 0.46, ty, zr - 0.035]);
  // from far away: lamps, grille, bumpers and number plates are rectangles on the body
  lamp(FAR).pair(quad(0.3, 0.09), 0x85837c, [W * 0.64, y, zf + 0.045], [0, Math.PI - 0.42, 0]); s.pair(quad(0.27, 0.09), 0x9c0f0c, [W * 0.67, ty, zr + 0.01], [0, 0.3, 0]);
  s.as('parts', 0, FAR); for (const [w, h, hex, y1, z] of [[W * 1.05, 0.15, dark, 0.4, zf - 0.025], [W * 0.92, 0.1, dark, 0.585, zf - 0.035], [W * 1.3, 0.13, dark, 0.36, zr + 0.04]]) s.add(quad(w, h), hex, [0, y1, z], [0, z < 0 ? Math.PI : 0, 0]); s.pair(quad(L * 0.5, 0.1), dark, [W * 0.94, 0.27, 0], [0, Math.PI / 2, 0]);
  // inside: dashboard, seats, steering wheel, driver; the middle shape makes do with plain blocks. The body is closed below the windows: a floor and cushions would never be seen
  s.as('parts', 0, NEAR).add(roundBox(wb * 1.8, 0.22, 0.34, 6), 0x1d1f23, [0, cy0 - 0.12, b0 + 0.55]);
  for (const sx of [-0.4, 0.4]) { s.add(roundBox(0.46, 0.6, 0.13, 8, 8), 0x3b3f46, [sx, C.seat + 0.28, 0.46], [0.2, 0, 0]); s.add(roundBox(0.26, 0.16, 0.09, 8, 8), 0x3b3f46, [sx, C.seat + 0.68, 0.55], [0.1, 0, 0]); }
  s.add(roundBox(1.3, 0.56, 0.14), 0x3b3f46, [0, C.seat + 0.24, 1.28], [0.24, 0, 0]);
  s.add(new THREE.TorusGeometry(0.17, 0.016, 6, 20), 0x111113, [-0.4, cy0 - 0.02, b0 + 0.86], [-0.45, 0, 0]);
  s.as('parts', 0, MID).add(new THREE.BoxGeometry(wb * 1.8, 0.1, 0.3), 0x1d1f23, [0, cy0 - 0.06, b0 + 0.55]); for (const sx of [-0.4, 0.4]) s.add(new THREE.BoxGeometry(0.36, 0.5, 0.12), 0x3b3f46, [sx, C.seat + 0.5, 0.52], [0.16, 0, 0]); s.add(new THREE.BoxGeometry(1.3, 0.3, 0.14), 0x3b3f46, [0, C.seat + 0.37, 1.3], [0.24, 0, 0]);
  const man = figure('drv', 0.5, DRIVE, DRIVER), glass = new Kit().as('glass').add(loft([0, 0.15, 0.3, 0.45, 0.6, 0.75, 0.9].map(k => cab(k, -0.004)), { caps: false }), DIM[kind]), at = [-0.4, C.seat + 0.07 - 0.5, 0.2]; s.as('cloth', 0, NEAR).add(pick(man[0], (x, y) => y > 0.35), null, at).as('cloth', 0, MID).add(man[1], null, at);      // his feet would stick out under the floor
  return { near: s.geometry(), glass: glass.geometry(), midGlass: thin(glass.geometry(), [120])[0], places, len: L, ...lower(new Kit().with(s).with(new Kit().as('glass', 0, NEAR + FAR).add(loft([0, 0.3, 0.6, 0.88].map(k => cab(k))), DIM[kind])), places, { mid: 790, far: 190 }) };
});
function makeCar(color, type) {
  const K = carKind(CAR[type] ? type : 'sedan'), shirt = [0x4a6fa5, 0xf0ede4, 0x6a4b3a][color % 3];
  return { g: new THREE.Object3D(), kind: type, tints: tints(color, shirt), wheels: own(K.places), len: K.len, r: 0.335 };
}
/** A taxi is a saloon with a lit box on the roof. */
const taxiKind = () => G('taxi', () => { const x = letters(256, 80, 'bold 58px Arial', 60, '#ffd400', '#14212b', 'TAXI'); return { ...carKind('sedan'), extra: [new THREE.BoxGeometry(0.46, 0.15, 0.16).translate(0, CAR.sedan.cab[1] + 0.1, 0.25), new THREE.MeshStandardMaterial({ map: x, emissive: 0xffffff, emissiveMap: x, emissiveIntensity: 0.35 })] }; });
const busKind = () => G('bus', () => {
  const L = 10.5, hw = 1.24, y0 = 0.42, y1 = 3.12, body = [], gl = new Kit().as('glass', 0, NEAR), s = new Kit(), side = hw + 0.004, places = [], dark = 0x17181b, white = 0xf7f7f2;
  for (const [u, k, d] of [[0, 0.84, 0.16], [0.006, 0.93, 0.07], [0.018, 0.985, 0.02], [0.04, 1, 0], [0.96, 1, 0], [0.985, 0.98, 0.03], [0.996, 0.93, 0.08], [1, 0.85, 0.16]]) body.push(sectionXY(hw * k, y0 + d * 0.5, y1 - d, -L / 2 + u * L, 8, 40));
  s.as('bus').add(loft(body), 0x1f8a4c); const shade = 0x155a35;      // a window from further away: 38 % of the green paint shines through the glass, so it takes the light like the paint
  // the flat ones stand off the body, more so in the far shape: at 60 m the depth buffer tells apart 4 mm, at 130 m 2 cm
  const flat = (w, h, hex, [x, y, z], ry, out = 0) => { for (const [on, d] of [[MID, 0.02], [FAR, 0.06]]) { const q = d + out; s.on = on; s.add(quad(w, h), hex, [x + Math.sin(ry) * q, y, z + Math.cos(ry) * q], [0, ry, 0]); } };
  /** window pane; stripe or bar on the side of the bus; box: rounded close by, plain further away */
  const pane = (w, h, r, pos, ry) => { gl.add(panel(w, h, r), 0x14202b, pos, [0, ry, 0]); s.as('bus'); flat(w - 0.02, h - 0.02, shade, pos, ry); };
  const bar = (sx, w, h, hex, y, z) => { s.as('parts', 0, NEAR).add(roundBox(w < 0.1 ? 0.02 : 0.012, h, w), hex, [sx * side, y, z]); s.as('parts'); flat(w, h, hex, [sx * side, y, z], (sx * Math.PI) / 2, w < 0.1 ? 0.02 : 0.01); };
  const box = (w, h, d, hex, pos, low = LOW) => { s.as('parts', 0, NEAR).add(roundBox(w, h, d, 6), hex, pos); s.as('parts', 0, low).add(new THREE.BoxGeometry(w, h, d), hex, pos); };
  for (const sx of [-1, 1]) {
    const door = sx > 0, ry = (sx * Math.PI) / 2;
    for (let i = 0; i < 6; i++) if (!(door && (i === 0 || i === 3))) pane(1.4, 0.95, 0.08, [sx * side, 2.18, -3.45 + i * 1.5], ry);
    if (door) for (const z of [-3.95, 1.05]) { for (const dz of [-0.29, 0.29]) pane(0.52, 1.9, 0.05, [side, 1.62, z + dz], ry); for (const dz of [-0.58, 0, 0.58]) bar(1, 0.045, 2.0, 0xd7dadd, 1.62, z + dz); }
    bar(sx, L - 0.8, 0.2, 0xf4f4ee, 1.32, 0); bar(sx, L - 0.8, 0.07, 0xf5b914, 1.14, 0);
    s.as('parts', 0, CLOSE).add(tube([[sx * 1.18, 2.75, -L / 2 + 0.1], [sx * 1.4, 2.72, -L / 2 - 0.16], [sx * 1.42, 2.5, -L / 2 - 0.18]], 0.018), 0x1a1a1d); box(0.18, 0.36, 0.07, 0x1a1a1d, [sx * 1.42, 2.36, -L / 2 - 0.18]);
    for (const z of [-L / 2 + 2.15, L / 2 - 2.3]) {
      s.as('parts', 0, CLOSE).add(new THREE.CylinderGeometry(0.6, 0.6, 0.1, 20, 1, false, 0, Math.PI), 0x0c0c0e, [sx * (hw - 0.045), 0.5, z], [0, 0, Math.PI / 2]); s.as('parts', 0, NEAR).add(new THREE.TorusGeometry(0.6, 0.02, 4, 20, Math.PI), dark, [sx * side, 0.5, z], [0, Math.PI / 2, 0]);
      s.as('parts', 0, FAR).add(new THREE.CircleGeometry(0.61, 6, 0, Math.PI), 0x0c0c0e, [sx * (side + 0.015), 0.5, z], [0, ry, 0]); places.push(wheel(0.5, 0.29, sx * (hw - 0.1), 0.5, z, 8));
    }
  }
  pane(2.1, 1.28, 0.16, [0, 1.92, -L / 2 - 0.006], Math.PI); pane(1.9, 0.85, 0.12, [0, 2.25, L / 2 + 0.006], 0);
  box(2.25, 0.3, 0.14, dark, [0, 0.6, -L / 2]); box(2.2, 0.28, 0.12, dark, [0, 0.6, L / 2]); s.as('parts', 0, NEAR); for (const z of [-L / 2 - 0.08, L / 2 + 0.07]) s.as('parts', 0, NEAR).add(roundBox(0.5, 0.14, 0.02), white, [0, 0.62, z]).as('parts', 0, LOW).add(quad(0.5, 0.14), white, [0, 0.62, z * 1.002], [0, z < 0 ? Math.PI : 0, 0]);
  s.as('parts', 0, NEAR); for (const x of [-0.45, 0.4]) s.add(tube([[x, 1.3, -L / 2 - 0.03], [x + 0.3, 1.85, -L / 2 - 0.03]], 0.011), 0x111113);
  box(1.5, 0.22, 2.2, 0xe6e8ea, [0, 3.2, -1]);
  for (const [rx, ry, rz, hex, x, y, z] of [[0.17, 0.1, 0.045, 0xe9e4d2, 0.86, 0.92, -L / 2], [0.07, 0.08, 0.05, 0xff9c33, 1.1, 0.92, -L / 2 + 0.03], [0.08, 0.17, 0.05, 0xd0201c, 1.02, 1.05, L / 2], [0.07, 0.07, 0.05, 0xff9c33, 1.02, 1.32, L / 2]]) { const e = Math.sign(z); s.as('lamp', 0, NEAR).pair(ball(rx, ry, rz, 20, 12, e), hex, [x, y, z]); s.as('lamp', 0, LOW).pair(quad(rx * 1.75, ry * 1.75), hex, [x, y, z + e * (rz - 0.005)], [0, e < 0 ? Math.PI : 0, 0]); }
  s.as('parts', 0, NEAR).add(roundBox(2.3, 0.06, L - 0.6), 0x4d5258, [0, 0.6, 0]);      // from here on only whoever sits inside can see it
  for (let i = 0; i < 6; i++) for (const x of [-0.85, -0.4, 0.4, 0.85]) { const z = -2.1 + i * 1.02; if (x > 0 && i === 3) continue; s.add(roundBox(0.42, 0.1, 0.42), 0x2f6fb0, [x, 1.02, z]); s.add(roundBox(0.42, 0.6, 0.08, 8, 8), 0x2f6fb0, [x, 1.34, z + 0.22], [0.12, 0, 0]); s.add(new THREE.BoxGeometry(0.06, 0.4, 0.3), 0x8d949b, [x, 0.8, z]); }
  for (const z of [-2.9, -0.4, 2.2]) s.add(tube([[0.12, 0.62, z], [0.12, 2.95, z]], 0.018), 0xf5b914);
  s.as('cloth', 0, NEAR).add(figure('drv', 0.5, DRIVE, DRIVER)[0], null, [-0.7, 1.12 - 0.5, -4.0]);
  const t = letters(512, 96, 'bold 58px Arial', 68, '#0d0d10', '#ffb300', '89  SƠN TÂY'), sign = panel(1.7, 0.32, 0.04), uv = sign.attributes.uv, p = sign.attributes.position; for (let i = 0; i < uv.count; i++) uv.setXY(i, p.getX(i) / 1.7 + 0.5, p.getY(i) / 0.32 + 0.5);
  return { near: s.geometry(), glass: gl.geometry(), places, len: L, extra: [sign.rotateY(Math.PI).translate(0, 2.78, -L / 2 - 0.012), new THREE.MeshStandardMaterial({ map: t, emissive: 0xffffff, emissiveMap: t, emissiveIntensity: 0.5 })], ...lower(s, places, { mid: 760, far: 180 }) };
});
function makeBus() { const K = busKind(); return { g: new THREE.Object3D(), kind: 'bus', tints: tints(0xffffff, 0x9cc3e6), wheels: own(K.places), len: K.len, r: 0.5 }; }

/** Scooter with a curved leg shield, floorboard, seat, mirrors…; its paint is tint 1. */
const scooterKit = () => G('scooterKit', () => {
  const s = new Kit().as('scoot', 1), sec = (z, hw, a, b) => sectionXY(hw, a, b, z, 3, 18), dark = 0x1a1a1d, steel = 0xa9afb5;
  s.add(loft([sec(0.06, 0.05, 0.4, 0.6), sec(0.1, 0.13, 0.33, 0.72), sec(0.3, 0.17, 0.36, 0.76), sec(0.6, 0.165, 0.46, 0.78), sec(0.85, 0.11, 0.6, 0.79), sec(0.97, 0.04, 0.69, 0.77)]), 0xffffff);        // tail
  const shield = []; for (let i = 0; i <= 10; i++) { const u = i / 10, y = 0.3 + u * 0.74, w = 0.15 + 0.07 * Math.sin(u * Math.PI * 0.9) - u * u * 0.05, z = -0.3 - 0.2 * u + 0.1 * u * u - 0.1 * (1 - u) ** 3; shield.push(Array.from({ length: 16 }, (_, j) => { const q = (j / 16) * Math.PI * 2, x = Math.cos(q) * w; return [x, y, z + Math.sin(q) * 0.028 + (x / w) ** 2 * 0.07]; })); }
  s.add(loft(shield), 0xffffff);
  s.add(roundBox(0.3, 0.07, 0.52), 0xffffff, [0, 0.28, -0.1]);                                                                 // floorboard
  const fender = []; for (let i = 0; i <= 10; i++) { const q = -0.5 + (i / 10) * 2.5, w = 0.07 * Math.sin(((i * 1.2 + 1) / 14) * Math.PI) + 0.012; fender.push(Array.from({ length: 10 }, (_, j) => { const e = (j / 10) * Math.PI * 2, R = 0.318 + Math.sin(e) * 0.012 - (Math.cos(e) ** 2) * 0.02; return [Math.cos(e) * w, 0.28 + Math.sin(q) * R, -0.64 - Math.cos(q) * R]; })); } s.as('scoot', 1, CLOSE).add(loft(fender), 0xffffff).as('scoot', 1, FAR); for (let i = 0; i < 3; i++) { const q = 0.05 + i * 0.75; s.add(quad(0.13, 0.26), 0xffffff, [0, 0.28 + Math.sin(q) * 0.33, -0.64 - Math.cos(q) * 0.33], [q, Math.PI, 0]); } s.as('scoot', 1);
  s.add(ball(0.13, 0.085, 0.11, 22, 14), 0xffffff, [0, 1.07, -0.46]);                                                          // handlebar cover
  s.as('parts').add(loft([[0.02, 0.06, 0.77, 0.8], [0.08, 0.12, 0.75, 0.825], [0.3, 0.145, 0.745, 0.83], [0.46, 0.14, 0.75, 0.855], [0.75, 0.12, 0.76, 0.87], [0.88, 0.06, 0.78, 0.85]].map(([z, w, a, b]) => sectionXY(w, a, b, z, 3, 16))), dark);
  s.as('metal'); for (const x of [-0.075, 0.075]) s.add(tube([[x, 0.28, -0.64], [x * 0.9, 0.62, -0.53]], 0.017), steel); s.as('parts').add(tube([[0, 0.55, -0.52], [0, 1.05, -0.44]], 0.025), dark);
  s.as('metal').add(tube([[-0.34, 1.07, -0.34], [-0.2, 1.1, -0.42], [0, 1.08, -0.45], [0.2, 1.1, -0.42], [0.34, 1.07, -0.34]], 0.012, { seg: 12 }), steel); s.as('parts');
  for (const sx of [-1, 1]) { s.add(tube([[sx * 0.24, 1.092, -0.4], [sx * 0.35, 1.068, -0.335]], 0.019), dark); s.add(tube([[sx * 0.2, 1.1, -0.42], [sx * 0.26, 1.22, -0.42], [sx * 0.3, 1.3, -0.4]], 0.006, { seg: 5 }), dark); s.add(ball(0.055, 0.04, 0.012), dark, [sx * 0.31, 1.32, -0.395]); s.as('metal').add(ball(0.045, 0.031, 0.008), 0xa9c0cc, [sx * 0.31, 1.32, -0.386]);
    s.as('parts', 0, MID); for (const ry of [0, Math.PI]) { s.add(quad(0.1, 0.07), dark, [sx * 0.31, 1.32, -0.39], [0, ry, 0]); s.add(quad(0.012, 0.2), dark, [sx * 0.27, 1.21, -0.41], [0, ry, ry ? sx * 0.38 : -sx * 0.38]); } s.as('parts'); }
  s.add(roundBox(0.22, 0.2, 0.36), 0x55595f, [0, 0.36, 0.3]); s.as('metal').add(tube([[0.13, 0.3, 0.2], [0.16, 0.3, 0.45], [0.16, 0.36, 0.78]], t => 0.025 + 0.028 * Math.min(1, t * 2), { seg: 8 }), steel); s.as('parts');   // engine, exhaust
  s.add(tube([[-0.12, 0.34, 0.3], [-0.1, 0.28, 0.6]], 0.03), 0x55595f); s.add(tube([[-0.13, 0.6, 0.62], [-0.1, 0.32, 0.6]], 0.02), 0xc0392b);
  s.as('metal').add(tube([[-0.11, 0.83, 0.7], [-0.11, 0.9, 0.9], [0, 0.91, 0.98], [0.11, 0.9, 0.9], [0.11, 0.83, 0.7]], 0.011, { seg: 14 }), steel); s.as('parts');
  s.add(roundBox(0.2, 0.14, 0.012, 6), 0xf7f7f2, [0, 0.58, 0.96], [0.25, 0, 0]); s.add(ball(0.1, 0.05, 0.12), dark, [0, 0.5, 0.86]);
  s.as('lamp').add(ball(0.075, 0.05, 0.04, 18, 12), 0xe9e4d2, [0, 1.075, -0.55]); s.pair(ball(0.035, 0.022, 0.02), 0xff9c33, [0.12, 0.85, -0.475]); s.add(ball(0.075, 0.035, 0.03), 0xd0201c, [0, 0.73, 0.96]);
  s.as('lamp', 0, FAR).add(quad(0.13, 0.09), 0xe9e4d2, [0, 1.075, -0.6], [0, Math.PI, 0]); s.add(quad(0.13, 0.06), 0xd0201c, [0, 0.73, 1.0]); s.as('parts', 0, FAR).add(quad(0.2, 0.14), 0xf7f7f2, [0, 0.58, 0.985], [0.25, 0, 0]); return s;
});
const SCOOTER = [wheel(0.28, 0.1, 0, 0.28, -0.64, 5, false), wheel(0.28, 0.12, 0, 0.28, 0.6, 5, false)];
/** The scooter alone for the middle and the far shape: [geometry, geometry]. */
const slim = (kit, mid, far) => low(kit, 0.04, 0.12, mid, far).map((g, i) => new Kit().add(g, null).add(kit.geometry({ lv: i + 1, own: true }), null).geometry());
const scooterLow = () => G('scooterLow', () => slim(scooterKit(), 500, 160));
/** Scooter with its people: shirt = tint 2, helmet = tint 3, the passenger's shirt = tint 4. */
const motoKind = (girl, two) => G('moto' + girl + two, () => {
  const riders = [[figure('m' + girl, 0.9, RIDE, { girl, helmet: true, pants: girl ? 0x3d4a63 : 0x2b3138 }), [0, 0, 0.2]], ...(two ? [[figure('p' + !girl, 0.94, BEHIND, { tint: 4, girl: !girl, helmet: true, pants: 0x39414d }), [0, 0, 0.6]]] : [])], s = new Kit().with(scooterKit()); for (const [f, at] of riders) s.as('cloth', 0, NEAR).add(f[0], null, at);
  const low = (lv) => [[scooterLow()[lv - 1]], ...riders.map(([f, at]) => [f[lv], at])]; return { near: s.geometry(), places: SCOOTER, len: 1.95, mid: midShape(low(1), SCOOTER), far: farShape(low(2), SCOOTER) };
});
function makeMoto(color, shirt, helmet, passenger) {
  const girl = (color + shirt) % 5 < 2;
  return { g: new THREE.Object3D(), kind: `moto${girl ? 'G' : 'B'}${passenger ? 2 : ''}`, tints: tints(color, shirt, NOEL ? 0xc62828 : helmet, SHIRTS[(SHIRTS.indexOf(shirt) + 3) % SHIRTS.length]), wheels: own(SCOOTER), len: 1.95, r: 0.28 };
}
export { makeCar, makeBus, makeMoto, carKind, taxiKind, busKind, motoKind, GLASS, CAR_COLORS, MOTO_COLORS, SHIRTS };      // for the traffic of the crossroads (nt/jtraffic.js)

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
  if (V.car) return buildCar(kind, V.color);
  if (V.sport) return { ...makeSportBike(V.color), car: false, sport: true, rear: 0.68, hipY: 0.87, hipZ: 0.1 };
  const D = [, V.color], S = G('scooter' + V.color, () => ({ near: dyed(scooterKit().geometry(), D), mid: dyed(midShape([[scooterLow()[0]]], SCOOTER), D), far: dyed(farShape([[scooterLow()[1]]], SCOOTER), D) })), places = own(SCOOTER);
  return { g: new Rig({ ...S, near: [[S.near, SKIN]], places }), wheels: places, len: 1.95, r: 0.28, car: false };
}
/** Sport motorbike with a full fairing: the player's avatar is the rider (see avatars.js). */
const SPORT = [wheel(0.3, 0.11, 0, 0.3, -0.72, 5, false), wheel(0.31, 0.17, 0, 0.31, 0.68, 5, false)];
function makeSportBike(color) {
  const S = G('sport' + color, () => {
    const s = new Kit().as('sport'), sec = (z, hw, a, b, n = 24) => sectionXY(hw, a, b, z, 3, n), dark = 0x16171a, steel = 0xa9afb5;
    s.add(loft([sec(-0.88, 0.03, 0.74, 0.88), sec(-0.76, 0.13, 0.52, 1.0), sec(-0.5, 0.2, 0.3, 1.02), sec(-0.2, 0.21, 0.24, 0.9), sec(0.06, 0.17, 0.24, 0.62), sec(0.22, 0.06, 0.28, 0.5)]), color);   // nose and side fairing
    s.add(loft([sec(-0.42, 0.1, 0.86, 0.98), sec(-0.3, 0.17, 0.8, 1.06), sec(-0.05, 0.18, 0.78, 1.05), sec(0.12, 0.13, 0.76, 0.95), sec(0.22, 0.08, 0.76, 0.88)]), color);                              // tank
    s.add(loft([sec(0.44, 0.13, 0.8, 0.9), sec(0.62, 0.12, 0.86, 0.98), sec(0.84, 0.07, 0.93, 1.03), sec(0.99, 0.02, 0.99, 1.03)]), color);                                                           // tail
    s.add(ball(0.075, 0.04, 0.27, 16, 10), color, [0, 0.63, -0.72]);                                                                                                                                 // front mudguard
    s.as('parts').add(loft([sec(0.14, 0.12, 0.8, 0.86, 20), sec(0.3, 0.15, 0.8, 0.88, 20), sec(0.5, 0.13, 0.82, 0.9, 20), sec(0.62, 0.1, 0.86, 0.93, 20)]), dark);                 // seat
    for (const x of [-0.1, 0.1]) { s.as('metal').add(tube([[x, 0.3, -0.72], [x, 0.98, -0.47]], 0.024), steel); s.as('parts').add(tube([[x, 0.44, 0.16], [x, 0.31, 0.68]], 0.03), 0x4a4e54); }
    s.add(tube([[-0.31, 0.97, -0.38], [-0.12, 1.0, -0.47], [0.12, 1.0, -0.47], [0.31, 0.97, -0.38]], 0.014), dark); for (const x of [-1, 1]) s.add(tube([[x * 0.2, 0.985, -0.43], [x * 0.32, 0.965, -0.375]], 0.02), dark);
    s.as('glass').add(ball(0.15, 0.1, 0.14, 18, 10), 0x0d1318, [0, 1.07, -0.66], [0.5, 0, 0]);                                                                     // windscreen
    s.as('parts').add(roundBox(0.24, 0.32, 0.42), 0x4a4e54, [0, 0.46, 0.0]); s.add(roundBox(0.2, 0.1, 0.3), dark, [0, 0.72, 0.3]);                                    // engine, subframe
    s.as('metal').add(tube([[0.13, 0.3, 0.05], [0.2, 0.36, 0.45], [0.21, 0.56, 0.9]], t => 0.03 + 0.03 * Math.min(1, t * 2), { seg: 10 }), steel);                 // exhaust
    for (const x of [-1, 1]) { s.add(tube([[x * 0.12, 0.44, 0.3], [x * 0.22, 0.44, 0.3]], 0.013), steel); s.add(tube([[x * 0.12, 0.62, 0.62], [x * 0.2, 0.6, 0.62]], 0.012), steel); }   // foot pegs
    s.as('parts').add(roundBox(0.2, 0.13, 0.012, 6), 0xf7f7f2, [0, 0.7, 1.0], [0.3, 0, 0]); s.add(ball(0.09, 0.03, 0.14), dark, [0, 0.66, 0.86]);
    s.as('lamp').pair(ball(0.045, 0.028, 0.03, 14, 10), 0xe9e4d2, [0.065, 0.84, -0.845]); s.add(ball(0.06, 0.025, 0.02), 0xd0201c, [0, 1.0, 1.0]); s.pair(ball(0.02, 0.02, 0.03), 0xff9c33, [0.17, 0.92, -0.6]);
    s.as('lamp', 0, FAR).pair(quad(0.08, 0.05), 0xe9e4d2, [0.065, 0.84, -0.88], [0, Math.PI, 0]); s.add(quad(0.11, 0.05), 0xd0201c, [0, 1.0, 1.03]); s.as('parts', 0, FAR).add(quad(0.2, 0.13), 0xf7f7f2, [0, 0.7, 1.02], [0.3, 0, 0]);
    return { near: s.geometry(), ...lower(s, SPORT, { mid: 700, far: 200 }) };
  }), places = own(SPORT);
  return { g: new Rig({ ...S, near: [[S.near, SKIN]], places }), wheels: places, len: 2.05, r: 0.3 };
}

/** White and blue police motorbike with a rear box and a blue light; the rider can be hidden. */
export function makePoliceBike() {
  const S = G('csgt', () => {
    const D = [, 0xf2f4f6, 0xc8a661, 0xf7f7f7], s = new Kit().as('parts'), man = figure('csgt', 0.9, RIDE, { helmet: true, plain: true, pants: 0xc8a661 }).map(g => dyed(g, D)), at = [0, 0, 0.2];
    s.add(roundBox(0.36, 0.3, 0.32, 6), 0xf2f4f6, [0, 1.0, 0.86]); s.add(roundBox(0.37, 0.07, 0.33, 6), 0x1d4f9c, [0, 0.98, 0.86]); s.pair(roundBox(0.02, 0.05, 0.5), 0x1d4f9c, [0.172, 0.62, 0.42]); s.add(roundBox(0.28, 0.05, 0.02), 0x1d4f9c, [0, 0.72, -0.5]);
    s.as('parts', 0, CLOSE).add(roundBox(0.36, 0.34, 0.02, 6), 0xcfe2ec, [0, 1.24, -0.5], [0.45, 0, 0]); s.as('parts', 0, FAR); for (const ry of [0, Math.PI]) s.add(quad(0.35, 0.33), 0xcfe2ec, [0, 1.24, -0.5], [0.45, ry, 0]); s.as('lamp', 0, LOW).add(ball(0.05, 0.06, 0.05, 6, 4), 0x1b4fd6, [0, 1.21, 0.9]);
    const low = slim(new Kit().with(scooterKit()).with(s), 600, 210).map(g => dyed(g, D)), t = letters(128, 48, 'bold 36px Arial', 37, '#1d4f9c', '#fff', 'CSGT');
    const lamp = new THREE.MeshStandardMaterial({ color: 0x1b4fd6, emissive: 0x2a66ff, emissiveIntensity: 0.1, roughness: 0.2 });
    return { near: dyed(new Kit().with(scooterKit()).with(s).geometry(), D), man: man[0].translate(...at), plate: [new THREE.PlaneGeometry(0.3, 0.11).translate(0, 1.07, 1.026), new THREE.MeshStandardMaterial({ map: t, roughness: 0.5 })], lamp, bulb: ball(0.05, 0.06, 0.05), mid: midShape([[low[0]], [man[1], at]], SCOOTER), far: farShape([[low[1]], [man[2], at]], SCOOTER), alone: [midShape([[low[0]]], SCOOTER), farShape([[low[1]]], SCOOTER)] };
  });
  const places = own(SCOOTER), rider = new THREE.Object3D(), lamp = S.lamp.clone(), bulb = new THREE.Mesh(S.bulb, lamp), g = new Rig({ mid: S.mid, far: S.far, near: [[S.near, SKIN], S.plate], places, rider: [rider, S.man, ...S.alone], bulb }); bulb.position.set(0, 1.21, 0.9);
  return { g, wheels: places, r: 0.28, rider, lamp };
}

export class Traffic {
  constructor(scene) {
    // the shapes of every kind that is on the road; the constructor below picks the colours
    const kinds = { sedan: carKind('sedan'), suv: carKind('suv'), taxi: taxiKind(), bus: busKind(), motoB: motoKind(false, false), motoG: motoKind(true, false), motoB2: motoKind(false, true), motoG2: motoKind(true, true) };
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
        v.hold = 0; v.dodge = 0; v.goal = null; v.wait = 0; v.crash = 0; v.now = v.speed;      // seconds spent waiting for people in the lane; metres to the left of its lane (round a parked vehicle), where it wants to be; how long it waits behind somebody; seconds it stands after a crash; speed
        v.s = 0; v.prevS = null;
        this.vehicles.push(v);
      }
    });
    this.root = new Fleet(kinds, this.vehicles, GLASS); scene.add(this.root);
    this.honkT = 0;
  }

  /** time: wall-clock seconds (shared by all players); player: local Player (to carry); obs: whatever stands or drives in the way (bodies of crash.js). */
  update(dt, time, player, audio, obs = []) {
    this.honkT -= dt; const w = Math.max(0, Math.min(5, time - (this.lastT ?? time - dt))); this.lastT = time;      // w: how far the clock went on; dt is cut off when a picture takes long, and whoever stands would creep on
    // 1) place every vehicle from the shared clock, minus the time it spent waiting (local only)
    for (const v of this.vehicles) {
      const L = v.lane;
      const RL = lenOf(L);
      let s = ((v.base + (time - v.hold) * v.speed) % RL + RL) % RL - RL / 2;
      s *= L.dir;
      const off = L.off + (v === this.riding ? 0 : Math.sin(time * 0.3 + v.wobble) * (L.kind === 'moto' ? 0.06 : 0.05)) + (v.bus ? 0.14 * L.dir : 0) + v.dodge * L.dir, lat = L.c + off;
      v.along = s; v.lat = lat; v.off = off; v.atEnd = Math.abs(s) > RL / 2 - 18;
      let fx, fz;
      if (L.axis === 'z') { const c = eastPose(s + EAST_LEN / 2); v.nx = c.dz; v.nz = -c.dx; v.x = c.x + v.nx * off; v.z = c.z + v.nz * off; fx = c.dx * L.dir; fz = c.dz * L.dir; }
      else { v.nx = 0; v.nz = 1; v.x = s; v.z = lat; fx = L.dir; fz = 0; }
      v.fx = fx; v.fz = fz;      // unit vector of travel; the vehicle's right-hand side is (-fz, fx)
      v.g.position.set(v.x, 0, v.z);
      v.yaw = Math.atan2(-fx, -fz) + (v.tilt || 0); v.g.rotation.y = v.yaw;
      const moved = v.prevS === null ? 0 : Math.abs(s - v.prevS);
      v.moving = moved > 1e-3 && moved < 5; v.prevS = s;
      const spin = moved < 5 ? moved / v.r : 0;
      for (const w of v.wheels) w.rotation.x -= spin;
    }
    // 2) who has to wait: someone or something in the lane ahead, or the vehicle in front of us waiting. Whoever stands behind a parked vehicle for a while drives round it.
    for (const v of this.vehicles) {
      const L = v.lane, half = v.len / 2; let blocked = false, honk = false, near = null, beside = false; if (v.skipT > 0) v.skipT -= dt;
      if (v.crash > 0) { v.crash -= dt; v.hold += w; v.now = 0; for (const o of obs) if (Math.hypot(o.x - v.x, o.z - v.z) < 12) careful(v, o); continue; }
      for (const o of obs) {
        if (v.skipT > 0 && o.who === 'car' && Math.hypot(o.vx || 0, o.vz || 0) < 0.5) continue; if (Math.abs(o.x - v.x) > 24 || Math.abs(o.z - v.z) > 24) continue; const e = extent(o, v.x, v.z, v.fx, v.fz); if (v.goal !== null && e.a1 > -half - 1.2 && e.a0 < half + 6 && o.who !== 'foot' && Math.hypot(o.vx || 0, o.vz || 0) < 0.5 && e.l0 - v.dodge < v.halfW + 0.3 && e.l1 - v.dodge > -v.halfW - 0.3) beside = true;
        if (e.a1 < -half || e.a0 > half + 3.5 || e.l0 > v.halfW + 0.25 || e.l1 < -v.halfW - 0.25 || !careful(v, o)) continue; blocked = true; honk ||= o.who === 'foot' || o.who === 'me'; if (!near || e.a0 < near.e.a0) near = { o, e };
      }
      v.wait = near ? v.wait + dt : 0; let k = 1; if (near && (v.goal === null || Math.abs(v.goal - v.dodge) < 0.15) && v.wait > 2.5 && near.o.who !== 'foot' && Math.hypot(near.o.vx || 0, near.o.vz || 0) < 0.5) { const d = around(near.e, v.halfW, v.dodge); if (d !== null && room(v, this.vehicles, d, v.halfW, v.wait)) { v.goal = d; v.past = near.o.key; } }
      if (near && v.wait > 20 && near.o.who === 'car' && Math.hypot(near.o.vx || 0, near.o.vz || 0) < 0.5) { v.skipT = 12; v.wait = 0; }      // the last way out: straight through it, better than a street that stands for ever
      if (v.goal !== null) {
        const off = v.goal - v.dodge; if (near && Math.abs(off) > 0.15 && near.e.a0 > half + 0.4) { blocked = false; k = 0.12; } else if (!near) k = 0.45; if (v.goal && !beside && !near) v.goal = 0;
        const step = Math.max(-1.3 * dt, Math.min(1.3 * dt, off)); v.dodge += step; v.tilt = (v.tilt || 0) + ((dt > 0 ? Math.atan2(step / dt, 4) : 0) - (v.tilt || 0)) * Math.min(1, dt * 5); if (v.goal === 0 && Math.abs(v.dodge) < 0.01) { v.dodge = 0; v.goal = null; v.past = ''; }
      } else if (v.tilt) v.tilt = Math.abs(v.tilt) < 0.002 ? 0 : v.tilt * (1 - Math.min(1, dt * 5));
      let give = false; if (!blocked) for (const o of this.vehicles) {
        if (o === v) continue; if (o.lane !== L) { if (Math.abs(o.dodge) > 0.3 && v.goal === null && Math.abs(o.x - v.x) < 16 && Math.abs(o.z - v.z) < 16) { const e = extent({ x: o.x, z: o.z, fx: o.fx, fz: o.fz, hl: o.len / 2, hw: o.halfW }, v.x, v.z, v.fx, v.fz); if (e.a1 > half && e.a0 < half + 7 && e.l0 < v.halfW + 0.2 && e.l1 > -v.halfW - 0.2) give = true; } continue; }      // somebody drives round a parked vehicle and comes over to this side
        const gap = (o.along - v.along) * L.dir;   // > 0: o is in front of us
        if (gap > 0 && gap < (o.len + v.len) / 2 + 2.2) { blocked = true; break; }
      }
      v.give = give ? (v.give || 0) + dt : 0; if (give && v.give < 7) blocked = true; if (blocked) k = 0; v.hold += w * (1 - k); v.now = v.speed * k;
      if (blocked) {
        if (honk && this.honkT <= 0 && audio?.honk) { audio.honk(L.kind === 'moto'); this.honkT = 2.5; }
      }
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
  /** Where to step out: the side of the road next to the vehicle, past the motorbikes. free(x, z): can one stand there? (walls and houses come close to the asphalt: then nearer to it, or on the other side) */
  exitPoint(free = () => true) {
    const v = this.riding; if (!v) return null;
    const sd = Math.sign(v.lane.off), at = (o) => ({ x: v.x + v.nx * (o - v.off), z: v.z + v.nz * (o - v.off) }), all = [5.7, 4.9, 4.2, 6.4, -4.9, -4.2, -5.7].map(o => at(o * sd));
    return all.find(q => free(q.x, q.z)) || all[2];
  }
}
