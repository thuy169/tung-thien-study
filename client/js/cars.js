// Ô tô của người chơi (gara): mỗi dòng xe có dáng riêng – đường nắp ca-pô, kính lái, nóc, đuôi, vòm bánh, hông xe –
// dựng từ một bộ thông số (STYLE), rồi gắn đèn, lưới tản nhiệt, cánh gió… riêng cho từng xe (CARS).
// Thân xe là một vỏ liền: sơn, kính và hốc bánh là ba phần của cùng một lưới. Hình lúc ở gần và ở xa: carlod.js.
import * as THREE from 'three';
import { Kit, Rig, SKIN2, SHELL, wheel, tube, ball, quad, disc, roundBox, lower, dyed } from './carlod.js';

/** Smooth curve through [x, y] points (cubic Hermite, finite-difference tangents). */
function curve(pts) {
  const n = pts.length, m = pts.map((p, i) => { const a = pts[Math.max(0, i - 1)], b = pts[Math.min(n - 1, i + 1)]; return (b[1] - a[1]) / (b[0] - a[0] || 1); });
  return (x) => {
    if (x <= pts[0][0]) return pts[0][1]; if (x >= pts[n - 1][0]) return pts[n - 1][1];
    let i = 0; while (x > pts[i + 1][0]) i++;
    const h = pts[i + 1][0] - pts[i][0], t = (x - pts[i][0]) / h, t2 = t * t, t3 = t2 * t;
    return (2 * t3 - 3 * t2 + 1) * pts[i][1] + (t3 - 2 * t2 + t) * h * m[i] + (-2 * t3 + 3 * t2) * pts[i + 1][1] + (t3 - t2) * h * m[i + 1];
  };
}
const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v)), mix = (a, b, t) => a + (b - a) * t, smooth = (t) => t * t * (3 - 2 * t);

// L length, W half width, H roof height, gc ground clearance, R wheel radius, ax axles (fractions of the length, 0 = nose),
// nose / hood heights, cowl [u, y] = foot of the windscreen, roof [u0, u1] = the flat part of the roof,
// deck [u, y] = foot of the rear glass, tail height, wr half width of the roof, tf / tr plan taper of nose / tail,
// fhip / hip = swelling over the front / rear wheels, waist = narrowing between them, two = two seats, pill = pillars (u), rf = radius of the front wheels if they are smaller
const STYLE = {
  hatch: { L: 3.7, W: 0.81, H: 1.5, gc: 0.16, R: 0.29, ax: [0.2, 0.82], nose: 0.68, hood: 0.8, cowl: [0.27, 0.93], roof: [0.4, 0.82], deck: [0.965, 1.0], tail: 0.9, wr: 0.62, tf: 0.82, tr: 0.9, pill: [0.56, 0.8] },
  sedan: { L: 4.6, W: 0.9, H: 1.44, gc: 0.15, R: 0.32, ax: [0.19, 0.8], nose: 0.64, hood: 0.79, cowl: [0.3, 0.92], roof: [0.43, 0.68], deck: [0.86, 0.99], tail: 0.93, wr: 0.61, tf: 0.8, tr: 0.86, pill: [0.52, 0.7] },
  limo: { L: 5.3, W: 0.95, H: 1.48, gc: 0.15, R: 0.35, ax: [0.17, 0.8], nose: 0.72, hood: 0.86, cowl: [0.29, 0.97], roof: [0.41, 0.7], deck: [0.87, 1.02], tail: 0.94, wr: 0.65, tf: 0.86, tr: 0.88, pill: [0.5, 0.71] },
  suv: { L: 4.75, W: 0.95, H: 1.68, gc: 0.21, R: 0.37, ax: [0.185, 0.8], nose: 0.84, hood: 1.0, cowl: [0.27, 1.1], roof: [0.38, 0.86], deck: [0.968, 1.14], tail: 1.02, wr: 0.7, tf: 0.84, tr: 0.9, pill: [0.51, 0.74] },
  suvc: { L: 5.0, W: 1.0, H: 1.62, gc: 0.2, R: 0.4, ax: [0.18, 0.79], nose: 0.78, hood: 0.96, cowl: [0.29, 1.06], roof: [0.41, 0.68], deck: [0.95, 1.16], tail: 1.04, wr: 0.68, tf: 0.82, tr: 0.88, hip: 0.03, pill: [0.52, 0.72] },
  box: { L: 5.0, W: 0.99, H: 1.86, gc: 0.23, R: 0.4, ax: [0.18, 0.79], nose: 0.98, hood: 1.12, cowl: [0.25, 1.2], roof: [0.33, 0.94], deck: [0.985, 1.24], tail: 1.16, wr: 0.8, tf: 0.9, tr: 0.94, pill: [0.49, 0.72] },
  muscle: { L: 4.75, W: 0.96, H: 1.36, gc: 0.14, R: 0.35, ax: [0.17, 0.79], nose: 0.62, hood: 0.78, cowl: [0.36, 0.89], roof: [0.5, 0.64], deck: [0.9, 0.96], tail: 0.9, wr: 0.57, tf: 0.84, tr: 0.88, hip: 0.03, pill: [0.63] },
  gt: { L: 4.7, W: 0.97, H: 1.33, gc: 0.12, R: 0.36, rf: 0.345, ax: [0.17, 0.8], nose: 0.56, hood: 0.73, cowl: [0.38, 0.86], roof: [0.52, 0.64], deck: [0.93, 0.92], tail: 0.82, wr: 0.56, tf: 0.78, tr: 0.84, hip: 0.04, waist: 0.03, pill: [0.65] },
  p911: { L: 4.5, W: 0.95, H: 1.3, gc: 0.12, R: 0.35, rf: 0.335, ax: [0.18, 0.78], nose: 0.5, hood: 0.63, cowl: [0.3, 0.82], roof: [0.43, 0.54], deck: [0.94, 0.8], tail: 0.7, wr: 0.57, tf: 0.74, tr: 0.84, fhip: 0.02, hip: 0.06, waist: 0.03, pill: [0.58] },
  gtr: { L: 4.7, W: 0.95, H: 1.37, gc: 0.12, R: 0.36, ax: [0.18, 0.79], nose: 0.6, hood: 0.79, cowl: [0.34, 0.9], roof: [0.47, 0.64], deck: [0.88, 0.99], tail: 0.95, wr: 0.59, tf: 0.82, tr: 0.9, pill: [0.6] },
  wedge: { L: 4.6, W: 1.0, H: 1.14, gc: 0.11, R: 0.36, rf: 0.33, ax: [0.2, 0.79], nose: 0.4, hood: 0.5, cowl: [0.27, 0.66], roof: [0.44, 0.55], deck: [0.86, 0.84], tail: 0.78, wr: 0.56, tf: 0.7, tr: 0.9, hip: 0.03, waist: 0.02, two: true, pill: [0.57] },
  mid: { L: 4.6, W: 0.98, H: 1.2, gc: 0.11, R: 0.36, rf: 0.335, ax: [0.19, 0.79], nose: 0.44, hood: 0.58, cowl: [0.28, 0.72], roof: [0.43, 0.56], deck: [0.84, 0.86], tail: 0.8, wr: 0.56, tf: 0.72, tr: 0.88, fhip: 0.02, hip: 0.04, waist: 0.04, two: true, pill: [0.58] },
  hyper: { L: 4.7, W: 1.02, H: 1.12, gc: 0.1, R: 0.36, rf: 0.33, ax: [0.19, 0.8], nose: 0.38, hood: 0.52, cowl: [0.3, 0.68], roof: [0.43, 0.53], deck: [0.82, 0.84], tail: 0.74, wr: 0.5, tf: 0.66, tr: 0.86, fhip: 0.03, hip: 0.05, waist: 0.07, two: true, pill: [0.56] },
  chiron: { L: 4.55, W: 1.02, H: 1.21, gc: 0.11, R: 0.37, rf: 0.345, ax: [0.19, 0.79], nose: 0.5, hood: 0.63, cowl: [0.3, 0.76], roof: [0.43, 0.57], deck: [0.86, 0.85], tail: 0.78, wr: 0.56, tf: 0.74, tr: 0.88, fhip: 0.02, hip: 0.05, waist: 0.05, two: true, pill: [0.58] },
};
// what makes each car its own: head = headlamps, grille, tail = rear lamps, ex = exhaust pipes (exC = in the middle), wing, intake = side intakes,
// aero = splitter / skirts / diffuser, rails, clad = black wheel-arch trim, drl = light bar across the nose
export const carShape = (id) => STYLE[(CARS[id] || CARS.sedan)[0]];      // the numbers of its body, for crashes (bodies.js)
export const CARS = {
  sedan: ['sedan', { head: 'box', grille: 'bar', tail: 'slim', ex: 1 }], suv: ['suv', { head: 'box', grille: 'bar', tail: 'tall', ex: 1, rails: true, clad: true }],
  x5: ['hatch', { head: 'box', grille: 'bar', tail: 'tall', ex: 1 }], x6: ['hatch', { head: 'slim', grille: 'none', tail: 'bar', drl: true }],
  x7: ['sedan', { head: 'box', grille: 'bar', tail: 'slim', ex: 1 }], x8: ['sedan', { head: 'slim', grille: 'bar', tail: 'slim', ex: 1 }],
  x9: ['sedan', { head: 'slim', grille: 'hex', tail: 'round2', ex: 2 }], x10: ['suv', { head: 'slim', grille: 'none', tail: 'bar', drl: true, clad: true }],
  x11: ['sedan', { head: 'slim', grille: 'hex', tail: 'slim', ex: 2 }], x12: ['suv', { head: 'box', grille: 'big', tail: 'tall', ex: 1, rails: true, clad: true }],
  x15: ['sedan', { head: 'slim', grille: 'bar', tail: 'slim', ex: 2 }], x16: ['sedan', { head: 'slim', grille: 'kidney', tail: 'slim', ex: 2 }],
  x17: ['box', { head: 'slim', grille: 'none', tail: 'bar', drl: true, clad: true }], x18: ['suv', { head: 'slim', grille: 'hex', tail: 'bar', ex: 2 }],
  x19: ['box', { head: 'box', grille: 'big', tail: 'tall', ex: 1, rails: true, clad: true }], x20: ['limo', { head: 'slim', grille: 'big', tail: 'slim', ex: 2 }],
  x21: ['muscle', { head: 'box', grille: 'hex', tail: 'bars3', ex: 4, wing: 'lip' }], x22: ['muscle', { head: 'slim', grille: 'bar', tail: 'box', ex: 2, wing: 'lip' }],
  x23: ['gt', { head: 'slim', grille: 'kidneyT', tail: 'slim', ex: 4, wing: 'lip', aero: true }], x24: ['suvc', { head: 'quad', grille: 'wide', tail: 'bar', ex: 2 }],
  x25: ['box', { head: 'slim', grille: 'bar', tail: 'tall', ex: 2 }], x26: ['limo', { head: 'slim', grille: 'big', tail: 'slim', ex: 2 }],
  x27: ['limo', { head: 'box', grille: 'big', tail: 'tall', ex: 2 }], x28: ['gt', { head: 'quad', grille: 'hex', tail: 'round2', ex: 2 }],
  x29: ['gtr', { head: 'slim', grille: 'hex', tail: 'round4', ex: 4, wing: 'big', aero: true }], x30: ['p911', { head: 'round', grille: 'none', tail: 'bar', ex: 4, wing: 'big' }],
  x33: ['mid', { head: 'slim', grille: 'hex', tail: 'slim', ex: 2, intake: true, aero: true }], x34: ['suvc', { head: 'slim', grille: 'wide', tail: 'y', ex: 4, aero: true }],
  x35: ['box', { head: 'box', grille: 'big', tail: 'tall', ex: 2 }], x36: ['gt', { head: 'slim', grille: 'mouth', tail: 'slim', ex: 4, aero: true }],
  x37: ['gt', { head: 'slim', grille: 'bar', tail: 'round4', ex: 4 }], x38: ['mid', { head: 'tear', grille: 'none', tail: 'bar', exC: 2, intake: true, aero: true }],
  x39: ['wedge', { head: 'y', grille: 'none', tail: 'y', ex: 4, intake: true, aero: true }], x40: ['mid', { head: 'tear', grille: 'none', tail: 'round4', ex: 2, intake: true, aero: true, wing: 'lip' }],
  x41: ['gt', { head: 'tear', grille: 'mouth', tail: 'round4', ex: 4, aero: true }], x42: ['wedge', { head: 'y', grille: 'none', tail: 'y', exC: 2, intake: true, aero: true, wing: 'big' }],
  x43: ['mid', { head: 'slim', grille: 'none', tail: 'round4', exC: 2, intake: true, aero: true, wing: 'lip' }], x44: ['hyper', { head: 'slim', grille: 'none', tail: 'slim', exC: 3, intake: true, aero: true, wing: 'big' }],
  x45: ['wedge', { head: 'y', grille: 'none', tail: 'y', exC: 2, intake: true, aero: true, wing: 'lip' }], x46: ['hyper', { head: 'tear', grille: 'none', tail: 'round2', exC: 1, intake: true, aero: true }],
  x47: ['hyper', { head: 'quad', grille: 'mouth', tail: 'round4', exC: 4, intake: true, aero: true }], x48: ['hyper', { head: 'tear', grille: 'none', tail: 'slim', exC: 1, intake: true, aero: true, wing: 'big' }],
  x49: ['chiron', { head: 'quad', grille: 'shoe', tail: 'bar', exC: 2, intake: true, aero: true }], x50: ['hyper', { head: 'tear', grille: 'none', tail: 'slim', exC: 1, intake: true, aero: true, wing: 'big' }],
};

/** Everything the shape needs, as functions of u (0 = nose … 1 = tail). */
function frame(S) {
  const body = curve([[0, S.nose], [S.cowl[0] * 0.5, S.hood], S.cowl, [(S.cowl[0] + S.deck[0]) / 2, (S.cowl[1] + S.deck[1]) / 2], S.deck, [1, S.tail]]);
  const roofC = curve([S.cowl, [S.roof[0], S.H - 0.018], [(S.roof[0] + S.roof[1]) / 2, S.H], [S.roof[1], S.H - 0.022], S.deck]);
  const plan = curve([[0, S.tf], [0.045, Math.min(1, (S.tf + 1) / 2 + 0.06)], [0.17, 0.985], [0.5, 1 - (S.waist || 0)], [0.83, 1], [0.955, Math.min(1, (S.tr + 1) / 2 + 0.06)], [1, S.tr]]);
  const F = { S, body, z: (u) => (u - 0.5) * S.L };
  F.roof = (u) => (u > S.cowl[0] && u < S.deck[0] ? Math.max(body(u), roofC(u)) : body(u));
  F.hc = (u) => F.roof(u) - body(u);
  F.w = (u) => S.W * (plan(u) + (S.fhip || 0) * Math.exp(-(((u - S.ax[0]) / 0.09) ** 2)) + (S.hip || 0) * Math.exp(-(((u - S.ax[1]) / 0.1) ** 2)));
  F.floor = (u) => S.gc + 0.09 * (Math.max(0, 1 - u / 0.06) ** 2 + Math.max(0, 1 - (1 - u) / 0.06) ** 2);
  // wheel arches: half circles round the centres of the wheels, straight down from there; cuts = sections that keep their edges sharp
  F.R = [S.rf || S.R, S.R]; F.arch = (u) => { let y = 0; S.ax.forEach((a, i) => { const d = (u - a) * S.L, r = F.R[i] + 0.05; if (Math.abs(d) < r) y = Math.max(y, F.R[i] + Math.sqrt(r * r - d * d)); }); return y; };
  F.cuts = S.ax.flatMap((a, i) => [1.004, 0.996, 0.96, 0.88, 0.76].flatMap(k => [-k, k]).map(k => a + (k * (F.R[i] + 0.05)) / S.L));
  F.seatZ = F.z(S.roof[0]) + (S.two ? 0.22 : 0.3); F.seatX = Math.min(0.4, S.wr - 0.2); F.seat = Math.max(S.gc + 0.1, Math.min(0.46, S.H - 0.93)); F.recline = clamp((0.47 - F.seat) * 1.5, 0.08, 0.42);
  return F;
}
const SIDE = curve([[0, 0.94], [0.18, 0.984], [0.42, 1], [0.8, 0.995], [1, 0.955]]);      // how far the side of the body bulges, from the sill up to the shoulder
/** One cross-section, right half from the middle of the floor up to the middle of the roof (12 points). */
function half(F, u) {
  const S = F.S, w = F.w(u), fl = F.floor(u), ya = Math.max(fl, F.arch(u)), yb = F.body(u), over = (y, k) => (y + ya + k + Math.hypot(y - ya - k, 0.04)) / 2, sh = over(yb - 0.035, 0.035), yr = F.roof(u), t = smooth(clamp(F.hc(u) / 0.2));      // over: where the bonnet is lower than the wheel, the wing rises above it
  const open = ya > fl + 0.005, xi = Math.max(0.2, w - (open ? 0.285 : 0.34)), wr = Math.min(S.wr, w * 0.9);
  const P = [[0, fl], [xi, fl], [xi, ya], ...[[0, 0], [0.42, 0.25], [0.8, 0.6], [1, 1]].map(([k, q]) => { const y = Math.max(fl + (sh - fl) * k, ya + (sh - ya) * q); return [w * SIDE((y - fl) / (sh - fl)), y]; }),
    [mix(w * 0.86, w * 0.925, t), mix(over(yb - 0.013, 0.045), sh + 0.03, t)], [mix(w * 0.66, wr + 0.03, t), mix(over(yb - 0.003, -0.005), yr - 0.075, t)], [mix(w * 0.48, wr - 0.035, t), mix(yb + 0.012, yr - 0.026, t)], [mix(w * 0.25, wr * 0.5, t), mix(yb + 0.02, yr - 0.004, t)], [0, mix(yb + 0.02, yr, t)]];
  // round the nose and the tail off
  const e = Math.min(u, 1 - u); if (e < 0.03) { const k = 0.5 + 0.5 * Math.sqrt(1 - (1 - e / 0.03) ** 2), yc = (fl + yb) / 2; for (const p of P) { p[0] *= 0.82 + 0.18 * k; p[1] = yc + (p[1] - yc) * k; } }
  return P;
}
const geos = {};
/** The shell in three parts with the same corners: [paint, glass, dark lining (floor, wheel wells)], and the three once more with fewer faces. */
function shell(key, F) {
  if (geos[key]) return geos[key];
  const S = F.S, n = Math.round(S.L / 0.05), us = [...Array.from({ length: n + 1 }, (_, i) => i / n), ...F.cuts].sort((a, b) => a - b), N = us.length - 1, pos = [], M = 23;
  for (let i = 0; i <= N; i++) { const u = us[i], P = half(F, u), z = F.z(u); for (let j = 0; j < 12; j++) pos.push(P[j][0], P[j][1], z); for (let j = 10; j >= 0; j--) pos.push(-P[j][0], P[j][1], z); }
  const pillar = (u0, u1) => (S.pill || []).some(p => p > u0 - 0.004 && p < u1 + 0.004);
  const look = us.slice(1).map((v, i) => {      // windows in the strip behind section i: 1 at the side, 2 above; they go by the even steps
    const k0 = Math.floor(((us[i] + v) / 2) * n), u0 = k0 / n, u1 = (k0 + 1) / n, um = (u0 + u1) / 2, hc = F.hc(um);
    const side = hc > 0.17 && um > S.cowl[0] + 0.05 && um < S.deck[0] - 0.035 && !pillar(u0, u1);
    const screen = (um > S.cowl[0] + 0.012 && um < S.roof[0] - 0.006 && hc > 0.03) || (um > S.roof[1] + 0.012 && um < S.deck[0] - 0.012 && hc > 0.03);
    return (side ? 1 : 0) + (screen ? 2 : 0);
  });
  for (const i of [0, N]) pos.push(0, (F.floor(us[i]) + F.body(us[i])) / 2, F.z(us[i]));      // the middle of the nose and of the tail
  const faces = (L) => {
    const idx = [[], [], []]; for (let q = 0; q + 1 < L.length; q++) for (let j = 0; j < M - 1; j++) { const k = j < 11 ? j : 21 - j, w = look[L[q]], a = L[q] * M + j, d = L[q + 1] * M + j; idx[k < 3 ? 2 : (k === 7 && w & 1) || (k >= 9 && w & 2) ? 1 : 0].push(a, a + 1, d + 1, a, d + 1, d); }
    for (let j = 0; j < M - 1; j++) idx[0].push((N + 1) * M, j + 1, j, (N + 1) * M + 1, N * M + j, N * M + j + 1); return idx;
  }, all = us.map((_, i) => i), idx = faces(all), few = faces(all.filter(i => us[i] < 0.045 || us[i] > 0.955 || look[i] !== look[i - 1] || F.cuts.includes(us[i]) || Math.round(us[i] * n) % 2 === 0));      // few: for the shapes further away
  // normals from the neighbours along and across; the lining has its own, so that the edges of the paint stay crisp
  const at = (i, j) => new THREE.Vector3().fromArray(pos, (i * M + j) * 3), slope = (p, q, r) => { const a = p && q.clone().sub(p), b = r && r.clone().sub(q), l = a ? a.length() : 0, m = b ? b.length() : 0; return l < 1e-6 ? b : m < 1e-6 ? a : a.multiplyScalar(m / l).addScaledVector(b, l / m); };
  const nor = new Float32Array(pos.length); for (let i = 0; i <= N; i++) for (let j = 3; j < M - 3; j++) { const q = at(i, j), n = slope(j > 3 ? at(i, j - 1) : null, q, j < M - 4 ? at(i, j + 1) : null).cross(slope(i ? at(i - 1, j) : null, q, i < N ? at(i + 1, j) : null)).normalize(); if (!i || i === N) { n.z += i ? 0.8 : -0.8; n.normalize(); } n.toArray(nor, (i * M + j) * 3); }
  for (const i of [0, N]) { for (const j of [0, 1, 2, M - 3, M - 2, M - 1]) nor[(i * M + j) * 3 + 2] = i ? 1 : -1; nor[pos.length - (i ? 1 : 4)] = i ? 1 : -1; }
  const P = new THREE.Float32BufferAttribute(pos, 3), out = new THREE.BufferAttribute(nor, 3), part = (I, normal) => { const q = new THREE.BufferGeometry(); q.setAttribute('position', P); q.setIndex(I); if (normal) q.setAttribute('normal', normal); else q.computeVertexNormals(); return q; };
  return (geos[key] = [idx, few].flatMap(I => [part(I[0], out), part(I[1], out), part(I[2])]));
}

const DARK = 0x121316, CHROME = 0xc4c9ce, WHITE = 0xf4f1e6, RED = 0xd3140f, AMBER = 0xff9c33;
/** Trim, lamps and what is inside of one car. */
function trim(id, F, D) {
  const S = F.S, s = new Kit().as('trim'), lm = new Kit().as('light'), zf = -S.L / 2, zr = S.L / 2, sport = !!D.aero;
  const at = (u) => ({ z: F.z(u), w: F.w(u), yb: F.body(u), fl: F.floor(u) });
  // ---- nose
  const n = at(0.012), h = at(0.06), top = n.yb, low = F.floor(0) + 0.14;
  s.add(roundBox(n.w * (sport ? 1.5 : 1.25), sport ? 0.15 : 0.11, 0.07), DARK, [0, low, zf + 0.025]);                       // lower intake
  if (sport) { s.add(roundBox(n.w * 1.9, 0.022, 0.26), DARK, [0, F.floor(0) + 0.015, zf + 0.1]); s.pair(roundBox(0.3, 0.13, 0.06), DARK, [n.w * 0.72, low + 0.02, zf + 0.06], [0, -0.5, 0]); }
  const gy = top - 0.12, G = D.grille; s.as('trim', 0, 1);
  if (G === 'bar') { s.add(roundBox(n.w * 1.05, 0.1, 0.05), DARK, [0, gy, zf]); s.add(roundBox(n.w * 1.08, 0.016, 0.055), CHROME, [0, gy + 0.055, zf]); s.add(ball(0.045, 0.045, 0.02), CHROME, [0, gy, zf - 0.03]); }
  if (G === 'hex') { s.add(roundBox(n.w * 0.95, 0.24, 0.05, 3), DARK, [0, gy - 0.07, zf - 0.002]); for (const y of [-0.14, -0.07, 0, 0.03]) s.add(roundBox(n.w * 0.9, 0.012, 0.055), 0x2b2d31, [0, gy + y, zf - 0.004]); }
  if (G === 'wide') { s.add(roundBox(n.w * 1.5, 0.2, 0.05, 3), DARK, [0, gy - 0.05, zf]); for (const y of [-0.1, -0.03, 0.04]) s.add(roundBox(n.w * 1.4, 0.014, 0.055), 0x2b2d31, [0, gy + y, zf - 0.003]); }
  if (G === 'kidney' || G === 'kidneyT') { const t = G === 'kidneyT' ? 0.3 : 0.15; s.pair(roundBox(0.27, t + 0.03, 0.045, 3), CHROME, [0.155, gy - t / 2 + 0.07, zf + 0.002]); s.pair(roundBox(0.23, t, 0.05, 3), DARK, [0.155, gy - t / 2 + 0.07, zf - 0.002]); }
  if (G === 'big') { s.add(roundBox(0.72, 0.34, 0.05, 5), CHROME, [0, gy - 0.07, zf + 0.004]); for (let i = -4; i <= 4; i++) s.add(roundBox(0.02, 0.29, 0.05), 0x2a2c30, [i * 0.07, gy - 0.07, zf - 0.006]); }
  if (G === 'mouth') { const f0 = F.floor(0) + 0.03, ry = Math.min(0.15, (top - f0 - 0.03) / 2); s.add(ball(n.w * 0.62, ry, 0.05, 24, 12), DARK, [0, f0 + ry, zf + 0.01]); s.add(new THREE.TorusGeometry(1, 0.03, 6, 30).scale(n.w * 0.62, ry, 1), CHROME, [0, f0 + ry, zf - 0.02]); }
  if (G === 'shoe') { s.add(ball(0.2, 0.17, 0.05, 22, 12), DARK, [0, gy - 0.07, zf + 0.012]); s.add(new THREE.TorusGeometry(1, 0.045, 6, 30).scale(0.2, 0.17, 1), CHROME, [0, gy - 0.07, zf - 0.02]); }
  // the same grille for the middle (2) and the far shape (4): flat, in the colours that one sees there on average; thinned out it lost its bars and its outline
  const flat = (on, w, h, hex, y, z, n = 0, x = 0) => s.as('trim', 0, on).add(n ? disc(w, h, n) : quad(w, h), hex, [x, y, zf - z], [0, Math.PI, 0]);
  if (G === 'bar') { flat(2, n.w * 1.05, 0.1, DARK, gy, 0.02); flat(2, n.w * 1.08, 0.02, CHROME, gy + 0.055, 0.03); flat(2, 0.09, 0.09, CHROME, gy, 0.034, 2); flat(4, n.w * 1.06, 0.12, 0x46484b, gy + 0.005, 0.02); }
  if (G === 'hex') flat(6, n.w * 0.95, 0.24, 0x17181b, gy - 0.07, 0.025, 3);
  if (G === 'wide') flat(6, n.w * 1.5, 0.2, 0x17181b, gy - 0.05, 0.025, 3);
  if (G === 'kidney' || G === 'kidneyT') { const t = G === 'kidneyT' ? 0.3 : 0.15; for (const x of [-0.155, 0.155]) { flat(2, 0.27, t + 0.03, CHROME, gy - t / 2 + 0.07, 0.018, 3, x); flat(2, 0.23, t, DARK, gy - t / 2 + 0.07, 0.028, 3, x); flat(4, 0.27, t + 0.03, t > 0.2 ? 0x3a3b3e : 0x46484b, gy - t / 2 + 0.07, 0.025, 3, x); } }
  if (G === 'big') { flat(2, 0.72, 0.34, CHROME, gy - 0.07, 0.018, 5); for (let i = -4; i <= 4; i++) flat(2, 0.02, 0.29, 0x2a2c30, gy - 0.07, 0.028, 0, i * 0.07); flat(4, 0.72, 0.34, 0x9a9da1, gy - 0.07, 0.025, 5); }
  if (G === 'mouth' || G === 'shoe') { const f0 = F.floor(0) + 0.03, [a, b, y, r] = G === 'shoe' ? [0.2, 0.17, gy - 0.07, 0.045] : [n.w * 0.62, Math.min(0.15, (top - f0 - 0.03) / 2), f0 + Math.min(0.15, (top - f0 - 0.03) / 2), 0.03]; for (const [on, z] of [[2, 0.02], [4, 0.045]]) { flat(on, a * 2 * (1 + r), b * 2 * (1 + r), CHROME, y, z, 2); flat(on, a * 2 * (1 - 2 * r), b * 2 * (1 - 2 * r), DARK, y, z + 0.01, 2); } }
  s.as('trim');
  if (D.drl) lm.add(roundBox(h.w * 1.5, 0.018, 0.03), WHITE, [0, top - 0.035, zf + 0.012]);
  const hx = h.w * 0.7, hy = h.yb - 0.035, hz = h.z;
  if (D.head === 'slim') lm.pair(ball(0.19, 0.03, 0.1, 18, 10), WHITE, [hx, hy, hz], [0.2, -0.5, 0.1]);
  if (D.head === 'box') lm.pair(ball(0.16, 0.07, 0.1, 18, 10), WHITE, [hx, hy - 0.02, hz], [0.15, -0.4, 0.05]);
  if (D.head === 'round') { lm.pair(ball(0.1, 0.07, 0.11, 18, 12), WHITE, [hx * 0.98, hy + 0.035, hz + 0.05], [0.25, 0, 0]); s.pair(new THREE.TorusGeometry(0.1, 0.012, 6, 22), DARK, [hx * 0.98, hy + 0.045, hz + 0.045], [-1.2, 0, 0]); }
  if (D.head === 'quad') { lm.pair(ball(0.06, 0.05, 0.06), WHITE, [hx * 0.72, hy - 0.01, hz - 0.03], [0.2, 0, 0]); lm.pair(ball(0.07, 0.055, 0.07), WHITE, [hx * 1.08, hy - 0.01, hz + 0.03], [0.2, 0, 0]); }
  if (D.head === 'tear') lm.pair(ball(0.07, 0.032, 0.25, 14, 10), WHITE, [hx * 1.02, hy + 0.035, hz + 0.16], [0.16, -0.16, 0]);
  if (D.head === 'y') { lm.pair(ball(0.2, 0.026, 0.085, 16, 8), WHITE, [hx, hy + 0.01, hz], [0.2, -0.6, 0.12]); lm.pair(ball(0.1, 0.02, 0.05, 12, 8), WHITE, [hx * 0.8, hy - 0.05, hz - 0.06], [0.2, -0.5, -0.5]); }
  lm.pair(ball(0.03, 0.02, 0.03), AMBER, [h.w * 0.96, hy - 0.02, hz + 0.1]);
  const plate = (y, z, x = 0) => { s.as('trim', 0, 1).add(roundBox(0.44, 0.115, 0.016, 6), 0xf7f7f2, [x, y, z]); s.as('trim', 0, 6).add(quad(0.44, 0.115), 0xf7f7f2, [x, y, z + Math.sign(z) * 0.012], [0, z < 0 ? Math.PI : 0, 0]); s.as('trim'); }; plate(low + (sport ? 0.0 : 0.13), zf - (G === 'mouth' ? 0.046 : 0.026), G === 'shoe' ? 0.5 : 0);      // number plates
  // ---- tail
  const r = at(0.985), ty = r.yb - 0.1, T = D.tail, rw = r.w;
  if (sport) { s.add(roundBox(rw * 1.55, 0.13, 0.05, 3), DARK, [0, ty - 0.02, zr - 0.006]); s.add(roundBox(rw * 1.4, 0.13, 0.22), DARK, [0, F.floor(1) + 0.05, zr - 0.1]); for (let i = -2; i <= 2; i++) s.add(roundBox(0.02, 0.12, 0.24), 0x24262a, [i * rw * 0.26, F.floor(1) + 0.05, zr - 0.1]); }
  else s.add(roundBox(rw * 1.5, 0.11, 0.08), DARK, [0, F.floor(1) + 0.12, zr - 0.03]);
  if (T === 'bar') { lm.add(roundBox(rw * 1.72, 0.035, 0.05), RED, [0, ty, zr - 0.012]); lm.pair(ball(0.13, 0.04, 0.07), RED, [rw * 0.78, ty, zr - 0.07], [0, 0.5, 0]); }
  if (T === 'slim') lm.pair(ball(0.24, 0.035, 0.07, 18, 10), RED, [rw * 0.62, ty, zr - 0.05], [0, 0.42, 0]);
  if (T === 'box') lm.pair(ball(0.17, 0.075, 0.07, 18, 10), RED, [rw * 0.64, ty - 0.01, zr - 0.05], [0, 0.4, 0]);
  if (T === 'tall') lm.pair(ball(0.07, 0.2, 0.07, 14, 12), RED, [rw * 0.86, ty - 0.08, zr - 0.07], [0, 0.6, 0]);
  if (T === 'round2') lm.pair(ball(0.085, 0.085, 0.04, 18, 12), RED, [rw * 0.6, ty, zr - 0.04], [0, 0.3, 0]);
  if (T === 'round4') { lm.pair(ball(0.075, 0.075, 0.04, 18, 12), RED, [rw * 0.74, ty, zr - 0.06], [0, 0.4, 0]); lm.pair(ball(0.065, 0.065, 0.04, 18, 12), RED, [rw * 0.42, ty, zr - 0.025], [0, 0.15, 0]); }
  if (T === 'bars3') for (const k of [0.44, 0.6, 0.76]) lm.pair(roundBox(0.055, 0.17, 0.05), RED, [rw * k, ty - 0.01, zr - 0.02 - (k - 0.44) * 0.12]);
  if (T === 'y') { lm.pair(ball(0.2, 0.022, 0.06, 16, 8), RED, [rw * 0.62, ty + 0.02, zr - 0.05], [0, 0.4, 0.12]); lm.pair(ball(0.11, 0.02, 0.05, 12, 8), RED, [rw * 0.5, ty - 0.04, zr - 0.035], [0, 0.3, -0.5]); }
  plate(sport ? F.floor(1) + 0.2 : ty - 0.13, zr + 0.012);
  const pipe = new THREE.CylinderGeometry(0.047, 0.052, 0.16, 16), py = F.floor(1) + (sport ? 0.11 : 0.06);
  if (D.exC) for (let i = 0; i < D.exC; i++) s.add(pipe, CHROME, [(i - (D.exC - 1) / 2) * 0.12, D.exC > 2 ? py + 0.02 : ty - 0.02 > py + 0.3 ? py + 0.16 : py + 0.05, zr - 0.03], [Math.PI / 2, 0, 0]);
  if (D.ex === 1) s.add(pipe, CHROME, [rw * 0.6, py, zr - 0.04], [Math.PI / 2, 0, 0]);
  if (D.ex === 2) s.pair(pipe, CHROME, [rw * 0.6, py, zr - 0.04], [Math.PI / 2, 0, 0]);
  if (D.ex === 4) { s.pair(pipe, CHROME, [rw * 0.66, py, zr - 0.04], [Math.PI / 2, 0, 0]); s.pair(pipe, CHROME, [rw * 0.66 - 0.12, py, zr - 0.035], [Math.PI / 2, 0, 0]); }
  // ---- sides
  const m = at(S.cowl[0] + 0.03); s.pair(ball(0.04, 0.055, 0.09, 12, 10), DARK, [m.w + 0.085, m.yb + 0.09, m.z], [0, 0.2, 0]); s.both(tube([[m.w * 0.9, m.yb + 0.04, m.z + 0.03], [m.w + 0.07, m.yb + 0.085, m.z + 0.01]], 0.014), DARK);
  const doors = S.two ? [S.cowl[0] + 0.015, S.pill[0] + 0.02] : [S.cowl[0] + 0.015, S.pill[0], (S.pill[1] ?? S.pill[0] + 0.18) - 0.01];
  for (const u of doors) { const q = at(u), sh = q.yb - 0.035, y0 = Math.max(q.fl, F.arch(u)) + 0.04; const e = half(F, u).slice(3, 7), P = []; e.forEach(([x, y], i) => { if (i) P.push([(x + e[i - 1][0]) / 2 + 0.002, (y + e[i - 1][1]) / 2, q.z]); P.push([x + 0.002, i ? y : y0, q.z]); }); s.both(tube(P, 0.0045, { seg: 12, sides: 4 }), 0x0b0b0d); }
  for (const u of doors.slice(1)) { const q = at(u - 0.03); s.pair(roundBox(0.02, 0.022, 0.13), sport ? DARK : CHROME, [q.w * 0.985, q.yb - 0.1, q.z]); }
  if (D.intake) { const q = at(S.ax[1] - 0.15), y0 = S.gc + (q.yb - S.gc) * 0.52; s.pair(ball(0.045, 0.13, 0.27, 12, 12), 0x0a0a0c, [q.w - 0.015, y0, q.z], [0, 0.08, 0]); }
  if (sport) { const a = at(S.ax[0]), b = at(S.ax[1]), len = (b.z - a.z) - 2 * S.R - 0.25; s.pair(roundBox(0.07, 0.035, len), DARK, [F.w(0.5) * 0.95, S.gc + 0.012, (a.z + b.z) / 2]); }
  if (D.clad) for (const ua of S.ax) { const q = at(ua); s.pair(new THREE.TorusGeometry(S.R + 0.065, 0.024, 5, 20, Math.PI), DARK, [q.w * 0.992, S.R, q.z], [0, Math.PI / 2, 0]); }
  if (D.rails) {      // the ends stand on the roof
    const x = S.wr - 0.05, y = S.H + 0.045, foot = (u) => { const P = half(F, u), i = P.findIndex((p, k) => k > 8 && p[0] <= x), [a, b] = [P[i - 1], P[i]]; return [x, mix(a[1], b[1], (a[0] - x) / (a[0] - b[0])) + 0.018, F.z(u)]; }, a = foot(S.roof[0] + 0.03), b = foot(S.roof[1] - 0.02);
    s.both(tube([a, [x + 0.01, y, a[2] + 0.15], [x + 0.01, y, b[2] - 0.15], b], 0.017), CHROME);
  }
  if (D.wing === 'big') { const q = at(0.94), y1 = q.yb + 0.27, zw = zr - 0.32; s.pair(roundBox(0.035, 0.3, 0.15), DARK, [q.w * 0.5, q.yb + 0.12, zw]); s.add(roundBox(q.w * 1.95, 0.028, 0.3), DARK, [0, y1, zw + 0.03], [-0.12, 0, 0]); s.pair(roundBox(0.022, 0.14, 0.36), DARK, [q.w * 0.975, y1 + 0.02, zw + 0.03]);
    s.as('trim', 0, 4).add(new THREE.BoxGeometry(q.w * 1.95, 0.05, 0.28), DARK, [0, y1, zw + 0.03], [-0.12, 0, 0]); for (const r of [-1, 1]) s.pair(quad(0.15, 0.3), DARK, [q.w * 0.5, q.yb + 0.12, zw], [0, (r * Math.PI) / 2, 0]); s.as('trim'); }      // from far away the wing is a plain one
  if (D.wing === 'lip') { const q = at(0.975); s.add(roundBox(q.w * 1.6, 0.03, 0.16), DARK, [0, q.yb + 0.03, zr - 0.13], [-0.25, 0, 0]); }
  // ---- inside: seats, dashboard, steering wheel; only the near shape has them
  s.as('trim', 0, 1); const sx = F.seatX, sz = F.seatZ, sy = F.seat, grey = 0x34373d, rec = 0.12 + F.recline;
  for (const x of [-sx, sx]) { s.add(roundBox(0.46, 0.12, 0.48, 6), grey, [x, sy - 0.05, sz + 0.02]); s.add(roundBox(0.44, 0.6, 0.11, 6), grey, [x, sy + 0.27, sz + 0.3 + rec * 0.25], [rec, 0, 0]); s.add(roundBox(0.24, 0.15, 0.09, 6), grey, [x, sy + 0.62, sz + 0.37 + rec * 0.6], [rec, 0, 0]); }
  if (!S.two) { s.add(roundBox(sx * 2 + 0.5, 0.13, 0.48), grey, [0, sy - 0.04, sz + 0.86]); s.add(roundBox(sx * 2 + 0.5, 0.56, 0.12), grey, [0, sy + 0.26, sz + 1.14], [0.24, 0, 0]); }
  const cz = F.z(S.cowl[0]); s.add(roundBox(S.wr * 1.9, 0.2, 0.34, 6), 0x1b1d21, [0, S.cowl[1] - 0.1, Math.max(cz + 0.3, sz - 0.72)]);
  s.add(new THREE.TorusGeometry(0.165, 0.016, 8, 24), 0x0e0e10, [-sx, sy + 0.46, sz - 0.42], [-0.4, 0, 0]);
  return s.with(lm);
}

const paints = {};
const paint = (c) => paints[c] || (paints[c] = new THREE.MeshPhysicalMaterial({ color: c, roughness: 0.34, metalness: 0.55, clearcoat: 1, clearcoatRoughness: 0.06, envMapIntensity: 1.25, side: THREE.DoubleSide }));
const GLASS = new THREE.MeshStandardMaterial({ color: 0x0c151d, roughness: 0.05, metalness: 0.6, transparent: true, opacity: 0.7, envMapIntensity: 1.7, depthWrite: false, side: THREE.DoubleSide });
const frames = {};
const frameOf = (id) => { const c = CARS[id] || CARS.sedan; return frames[c[0]] || (frames[c[0]] = frame(STYLE[c[0]])); };

/** Seats next to and behind the driver: [{ x, z, h }] relative to the driver. */
export function carSeats(id) {
  const F = frameOf(id), h = F.seat + 0.08, x = F.seatX * 2;
  return F.S.two ? [{ x, z: 0, h }] : [{ x, z: 0, h }, { x, z: 0.84, h }, { x: 0, z: 0.84, h }];
}
const PANE = { suv: 0x373735, suvc: 0x373735, box: 0x414243 };      // the glass from further away: a pane in the colour that one sees there on average; upright windows show more of what is behind them
const SHEEN = new THREE.Color().setRGB(0.02, 0.024, 0.034);      // the low shapes have no clear coat that mirrors the sky: a little of it goes into their colour
/** The car of that garage id in that colour: { g: what is drawn, wheels: [{ rotation.x }], … }. */
export function buildCar(id, color) {
  const c = CARS[id] || CARS.sedan, F = frameOf(id), S = F.S, [skin, glass, lining, skin2, glass2, lining2] = shell(c[0], F), tw = S.R > 0.34 ? 0.25 : 0.2, wheels = S.ax.flatMap((u, i) => [-1, 1].map(sx => wheel(F.R[i], tw, sx * (F.w(u) - tw / 2 - 0.015), F.R[i], F.z(u), c[1].aero ? 10 : 5)));
  const T = geos['t' + id] || (geos['t' + id] = (() => { const s = trim(id, F, c[1]).as('rubber', 0, 1).add(lining, 0x0b0b0d), near = s.geometry(); return { near, ...lower(s.as('rubber').add(lining2, 0x0b0b0d).as('coat', 1).add(skin2, 0xffffff).as('glass').add(glass2, PANE[c[0]] ?? 0x2c2a25), wheels, { mid: 1100, far: 300, shade: true }) }; })());
  const L = geos['c' + id + color] || (geos['c' + id + color] = [T.mid, T.far].map(g => dyed(g, [, new THREE.Color(color).add(SHEEN)])));
  return { g: new Rig({ mid: L[0], far: L[1], near: [[skin, paint(color)], [glass, GLASS], [T.near, SKIN2]], places: wheels, skin: SHELL }), wheels, len: S.L, r: S.R, car: true, seat: F.seat, recline: F.recline, off: [F.seatX, 0, -F.seatZ] };
}
