// Ô tô của người chơi (gara): mỗi dòng xe có dáng riêng – đường nắp ca-pô, kính lái, nóc, đuôi, vòm bánh, hông xe –
// dựng từ một bộ thông số (STYLE), rồi gắn đèn, lưới tản nhiệt, cánh gió… riêng cho từng xe (CARS).
// Thân xe là một vỏ liền: sơn, kính và hốc bánh là ba nhóm vật liệu của cùng một lưới.
import * as THREE from 'three';
import { Sculpt, tube, ball, roundBox } from './shapes.js';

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
// fhip / hip = swelling over the front / rear wheels, waist = narrowing between them, two = two seats, pill = pillars (u)
const STYLE = {
  hatch: { L: 3.7, W: 0.81, H: 1.5, gc: 0.16, R: 0.29, ax: [0.2, 0.82], nose: 0.68, hood: 0.8, cowl: [0.27, 0.93], roof: [0.4, 0.82], deck: [0.965, 1.0], tail: 0.9, wr: 0.62, tf: 0.82, tr: 0.9, pill: [0.56, 0.8] },
  sedan: { L: 4.6, W: 0.9, H: 1.44, gc: 0.15, R: 0.32, ax: [0.19, 0.8], nose: 0.64, hood: 0.79, cowl: [0.3, 0.92], roof: [0.43, 0.68], deck: [0.86, 0.99], tail: 0.93, wr: 0.61, tf: 0.8, tr: 0.86, pill: [0.52, 0.7] },
  limo: { L: 5.3, W: 0.95, H: 1.48, gc: 0.15, R: 0.35, ax: [0.17, 0.8], nose: 0.72, hood: 0.86, cowl: [0.29, 0.97], roof: [0.41, 0.7], deck: [0.87, 1.02], tail: 0.94, wr: 0.65, tf: 0.86, tr: 0.88, pill: [0.5, 0.71] },
  suv: { L: 4.75, W: 0.95, H: 1.68, gc: 0.21, R: 0.37, ax: [0.185, 0.8], nose: 0.84, hood: 1.0, cowl: [0.27, 1.1], roof: [0.38, 0.86], deck: [0.968, 1.14], tail: 1.02, wr: 0.7, tf: 0.84, tr: 0.9, pill: [0.51, 0.74] },
  suvc: { L: 5.0, W: 1.0, H: 1.62, gc: 0.2, R: 0.4, ax: [0.18, 0.79], nose: 0.78, hood: 0.96, cowl: [0.29, 1.06], roof: [0.41, 0.68], deck: [0.95, 1.16], tail: 1.04, wr: 0.68, tf: 0.82, tr: 0.88, hip: 0.03, pill: [0.52, 0.72] },
  box: { L: 5.0, W: 0.99, H: 1.86, gc: 0.23, R: 0.4, ax: [0.18, 0.79], nose: 0.98, hood: 1.12, cowl: [0.25, 1.2], roof: [0.33, 0.94], deck: [0.985, 1.24], tail: 1.16, wr: 0.8, tf: 0.9, tr: 0.94, pill: [0.49, 0.72] },
  muscle: { L: 4.75, W: 0.96, H: 1.36, gc: 0.14, R: 0.35, ax: [0.17, 0.79], nose: 0.62, hood: 0.78, cowl: [0.36, 0.89], roof: [0.5, 0.64], deck: [0.9, 0.96], tail: 0.9, wr: 0.57, tf: 0.84, tr: 0.88, hip: 0.03, pill: [0.63] },
  gt: { L: 4.7, W: 0.97, H: 1.33, gc: 0.12, R: 0.36, ax: [0.17, 0.8], nose: 0.56, hood: 0.73, cowl: [0.38, 0.86], roof: [0.52, 0.64], deck: [0.93, 0.92], tail: 0.82, wr: 0.56, tf: 0.78, tr: 0.84, hip: 0.04, waist: 0.03, pill: [0.65] },
  p911: { L: 4.5, W: 0.95, H: 1.3, gc: 0.12, R: 0.35, ax: [0.18, 0.78], nose: 0.5, hood: 0.63, cowl: [0.3, 0.82], roof: [0.43, 0.54], deck: [0.94, 0.8], tail: 0.7, wr: 0.57, tf: 0.74, tr: 0.84, fhip: 0.02, hip: 0.06, waist: 0.03, pill: [0.58] },
  gtr: { L: 4.7, W: 0.95, H: 1.37, gc: 0.12, R: 0.36, ax: [0.18, 0.79], nose: 0.6, hood: 0.79, cowl: [0.34, 0.9], roof: [0.47, 0.64], deck: [0.88, 0.99], tail: 0.95, wr: 0.59, tf: 0.82, tr: 0.9, pill: [0.6] },
  wedge: { L: 4.6, W: 1.0, H: 1.14, gc: 0.11, R: 0.36, ax: [0.2, 0.79], nose: 0.4, hood: 0.5, cowl: [0.27, 0.66], roof: [0.44, 0.55], deck: [0.86, 0.84], tail: 0.78, wr: 0.56, tf: 0.7, tr: 0.9, hip: 0.03, waist: 0.02, two: true, pill: [0.57] },
  mid: { L: 4.6, W: 0.98, H: 1.2, gc: 0.11, R: 0.36, ax: [0.19, 0.79], nose: 0.44, hood: 0.58, cowl: [0.28, 0.72], roof: [0.43, 0.56], deck: [0.84, 0.86], tail: 0.8, wr: 0.56, tf: 0.72, tr: 0.88, fhip: 0.02, hip: 0.04, waist: 0.04, two: true, pill: [0.58] },
  hyper: { L: 4.7, W: 1.02, H: 1.12, gc: 0.1, R: 0.36, ax: [0.19, 0.8], nose: 0.38, hood: 0.52, cowl: [0.3, 0.68], roof: [0.43, 0.53], deck: [0.82, 0.84], tail: 0.74, wr: 0.5, tf: 0.66, tr: 0.86, fhip: 0.03, hip: 0.05, waist: 0.07, two: true, pill: [0.56] },
  chiron: { L: 4.55, W: 1.02, H: 1.21, gc: 0.11, R: 0.37, ax: [0.19, 0.79], nose: 0.5, hood: 0.63, cowl: [0.3, 0.76], roof: [0.43, 0.57], deck: [0.86, 0.85], tail: 0.78, wr: 0.56, tf: 0.74, tr: 0.88, fhip: 0.02, hip: 0.05, waist: 0.05, two: true, pill: [0.58] },
};
// what makes each car its own: head = headlamps, grille, tail = rear lamps, ex = exhaust pipes (exC = in the middle), wing, intake = side intakes,
// aero = splitter / skirts / diffuser, rails, clad = black wheel-arch trim, drl = light bar across the nose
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
  F.arch = (u) => { let y = 0; for (const a of S.ax) { const d = (u - a) * S.L, r = S.R + 0.065; if (Math.abs(d) < r) y = Math.max(y, Math.sqrt(r * r - d * d)); } return y; };
  F.seatZ = F.z(S.roof[0]) + (S.two ? 0.22 : 0.3); F.seatX = Math.min(0.4, S.wr - 0.2); F.seat = Math.max(S.gc + 0.1, Math.min(0.46, S.H - 0.93)); F.recline = clamp((0.47 - F.seat) * 1.5, 0.08, 0.42);
  return F;
}
/** One cross-section, right half from the middle of the floor up to the middle of the roof (12 points). */
function half(F, u) {
  const S = F.S, w = F.w(u), fl = F.floor(u), ya = Math.max(fl, F.arch(u)), yb = F.body(u), sh = Math.max(ya + 0.05, yb - 0.035), yr = F.roof(u), t = smooth(clamp(F.hc(u) / 0.2));
  const xi = Math.max(0.2, w - 0.34), wr = Math.min(S.wr, w * 0.9), open = ya > fl + 0.005;
  const P = [[0, fl], [xi, fl], [xi, ya], [w * (open ? 0.985 : 0.94), ya], [w, ya + (sh - ya) * 0.42], [w * 0.995, ya + (sh - ya) * 0.8], [w * 0.955, sh],
    [mix(w * 0.86, w * 0.925, t), mix(yb - 0.013, sh + 0.03, t)], [mix(w * 0.66, wr + 0.03, t), mix(yb - 0.003, yr - 0.075, t)], [mix(w * 0.48, wr - 0.035, t), mix(yb + 0.012, yr - 0.026, t)], [mix(w * 0.25, wr * 0.5, t), mix(yb + 0.02, yr - 0.004, t)], [0, mix(yb + 0.02, yr, t)]];
  // round the nose and the tail off
  const e = Math.min(u, 1 - u); if (e < 0.03) { const k = 0.5 + 0.5 * Math.sqrt(1 - (1 - e / 0.03) ** 2), yc = (fl + yb) / 2; for (const p of P) { p[0] *= 0.82 + 0.18 * k; p[1] = yc + (p[1] - yc) * k; } }
  return P;
}
const geos = {};
/** The shell: groups 0 = paint, 1 = glass, 2 = dark lining (floor, wheel wells). */
function shell(key, F) {
  if (geos[key]) return geos[key];
  const S = F.S, N = Math.round(S.L / 0.05), pos = [], idx = [[], [], []], M = 23;
  for (let i = 0; i <= N; i++) { const u = i / N, P = half(F, u), z = F.z(u); for (let j = 0; j < 12; j++) pos.push(P[j][0], P[j][1], z); for (let j = 10; j >= 0; j--) pos.push(-P[j][0], P[j][1], z); }
  const pillar = (u0, u1) => (S.pill || []).some(p => p > u0 - 0.004 && p < u1 + 0.004);
  for (let i = 0; i < N; i++) {
    const u0 = i / N, u1 = (i + 1) / N, um = (u0 + u1) / 2, hc = F.hc(um);
    const side = hc > 0.17 && um > S.cowl[0] + 0.05 && um < S.deck[0] - 0.035 && !pillar(u0, u1);
    const screen = (um > S.cowl[0] + 0.012 && um < S.roof[0] - 0.006 && hc > 0.03) || (um > S.roof[1] + 0.012 && um < S.deck[0] - 0.012 && hc > 0.03);
    for (let j = 0; j < M - 1; j++) {
      const k = j < 11 ? j : 21 - j, g = k < 3 ? 2 : k === 7 ? (side ? 1 : 0) : k >= 9 ? (screen ? 1 : 0) : 0;
      const a = i * M + j, b = a + 1, c = a + M + 1, d = a + M; idx[g].push(a, b, c, a, c, d);
    }
  }
  // close the nose and the tail
  for (const [i, flip] of [[0, true], [N, false]]) { const u = i / N, c = pos.length / 3; pos.push(0, (F.floor(u) + F.body(u)) / 2, F.z(u)); for (let j = 0; j < M - 1; j++) { const a = i * M + j, b = a + 1; if (flip) idx[0].push(c, b, a); else idx[0].push(c, a, b); } }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  g.setIndex([...idx[0], ...idx[1], ...idx[2]]); g.addGroup(0, idx[0].length, 0); g.addGroup(idx[0].length, idx[1].length, 1); g.addGroup(idx[0].length + idx[1].length, idx[2].length, 2);
  g.computeVertexNormals(); return (geos[key] = g);
}

const DARK = 0x121316, CHROME = 0xc4c9ce, WHITE = 0xf4f1e6, RED = 0xd3140f, AMBER = 0xff9c33;
/** Trim (matte, vertex colours) and lamps (glowing) of one car. */
function trim(id, F, D) {
  if (geos['t' + id]) return geos['t' + id];
  const S = F.S, s = new Sculpt(), lm = new Sculpt(), zf = -S.L / 2, zr = S.L / 2, sport = !!D.aero;
  const at = (u) => ({ z: F.z(u), w: F.w(u), yb: F.body(u), fl: F.floor(u) });
  // ---- nose
  const n = at(0.012), h = at(0.06), top = n.yb, low = F.floor(0) + 0.14;
  s.add(roundBox(n.w * (sport ? 1.5 : 1.25), sport ? 0.15 : 0.11, 0.07), DARK, [0, low, zf + 0.025]);                       // lower intake
  if (sport) { s.add(roundBox(n.w * 1.9, 0.022, 0.26), DARK, [0, F.floor(0) + 0.015, zf + 0.1]); s.pair(roundBox(0.3, 0.13, 0.06), DARK, [n.w * 0.72, low + 0.02, zf + 0.06], [0, -0.5, 0]); }
  const gy = top - 0.12, G = D.grille;
  if (G === 'bar') { s.add(roundBox(n.w * 1.05, 0.1, 0.05), DARK, [0, gy, zf]); s.add(roundBox(n.w * 1.08, 0.016, 0.055), CHROME, [0, gy + 0.055, zf]); s.add(ball(0.045, 0.045, 0.02), CHROME, [0, gy, zf - 0.03]); }
  if (G === 'hex') { s.add(roundBox(n.w * 0.95, 0.24, 0.05, 3), DARK, [0, gy - 0.07, zf - 0.002]); for (const y of [-0.14, -0.07, 0, 0.03]) s.add(roundBox(n.w * 0.9, 0.012, 0.055), 0x2b2d31, [0, gy + y, zf - 0.004]); }
  if (G === 'wide') { s.add(roundBox(n.w * 1.5, 0.2, 0.05, 3), DARK, [0, gy - 0.05, zf]); for (const y of [-0.1, -0.03, 0.04]) s.add(roundBox(n.w * 1.4, 0.014, 0.055), 0x2b2d31, [0, gy + y, zf - 0.003]); }
  if (G === 'kidney' || G === 'kidneyT') { const t = G === 'kidneyT' ? 0.3 : 0.15; s.pair(roundBox(0.27, t + 0.03, 0.045, 3), CHROME, [0.155, gy - t / 2 + 0.07, zf + 0.002]); s.pair(roundBox(0.23, t, 0.05, 3), DARK, [0.155, gy - t / 2 + 0.07, zf - 0.002]); }
  if (G === 'big') { s.add(roundBox(0.72, 0.34, 0.05, 5), CHROME, [0, gy - 0.07, zf + 0.004]); for (let i = -4; i <= 4; i++) s.add(roundBox(0.02, 0.29, 0.05), 0x2a2c30, [i * 0.07, gy - 0.07, zf - 0.006]); }
  if (G === 'mouth') { s.add(ball(n.w * 0.62, 0.15, 0.05, 24, 12), DARK, [0, gy - 0.1, zf + 0.01]); s.add(new THREE.TorusGeometry(1, 0.03, 6, 30).scale(n.w * 0.62, 0.15, 1), CHROME, [0, gy - 0.1, zf - 0.02]); }
  if (G === 'shoe') { s.add(ball(0.2, 0.17, 0.05, 22, 12), DARK, [0, gy - 0.07, zf + 0.012]); s.add(new THREE.TorusGeometry(1, 0.045, 6, 30).scale(0.2, 0.17, 1), CHROME, [0, gy - 0.07, zf - 0.02]); }
  if (D.drl) lm.add(roundBox(h.w * 1.5, 0.018, 0.03), WHITE, [0, top - 0.035, zf + 0.012]);
  const hx = h.w * 0.7, hy = h.yb - 0.035, hz = h.z;
  if (D.head === 'slim') lm.pair(ball(0.19, 0.03, 0.1, 18, 10), WHITE, [hx, hy, hz], [0.2, -0.5, 0.1]);
  if (D.head === 'box') lm.pair(ball(0.16, 0.07, 0.1, 18, 10), WHITE, [hx, hy - 0.02, hz], [0.15, -0.4, 0.05]);
  if (D.head === 'round') { lm.pair(ball(0.1, 0.07, 0.11, 18, 12), WHITE, [hx * 0.98, hy + 0.035, hz + 0.05], [0.25, 0, 0]); s.pair(new THREE.TorusGeometry(0.1, 0.012, 6, 22), DARK, [hx * 0.98, hy + 0.045, hz + 0.045], [-1.2, 0, 0]); }
  if (D.head === 'quad') { lm.pair(ball(0.06, 0.05, 0.06), WHITE, [hx * 0.72, hy - 0.01, hz - 0.03], [0.2, 0, 0]); lm.pair(ball(0.07, 0.055, 0.07), WHITE, [hx * 1.08, hy - 0.01, hz + 0.03], [0.2, 0, 0]); }
  if (D.head === 'tear') lm.pair(ball(0.07, 0.032, 0.25, 14, 10), WHITE, [hx * 1.02, hy + 0.035, hz + 0.16], [0.16, -0.16, 0]);
  if (D.head === 'y') { lm.pair(ball(0.2, 0.026, 0.085, 16, 8), WHITE, [hx, hy + 0.01, hz], [0.2, -0.6, 0.12]); lm.pair(ball(0.1, 0.02, 0.05, 12, 8), WHITE, [hx * 0.8, hy - 0.05, hz - 0.06], [0.2, -0.5, -0.5]); }
  lm.pair(ball(0.03, 0.02, 0.03), AMBER, [h.w * 0.96, hy - 0.02, hz + 0.1]);
  s.add(roundBox(0.44, 0.115, 0.016), 0xf7f7f2, [0, low + (sport ? 0.0 : 0.13), zf - 0.026]);                                                    // number plates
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
  s.add(roundBox(0.44, 0.115, 0.016), 0xf7f7f2, [0, sport ? F.floor(1) + 0.2 : ty - 0.13, zr + 0.012]);
  const pipe = new THREE.CylinderGeometry(0.047, 0.052, 0.16, 16), py = F.floor(1) + (sport ? 0.11 : 0.06);
  if (D.exC) for (let i = 0; i < D.exC; i++) s.add(pipe, CHROME, [(i - (D.exC - 1) / 2) * 0.12, D.exC > 2 ? py + 0.02 : ty - 0.02 > py + 0.3 ? py + 0.16 : py + 0.05, zr - 0.03], [Math.PI / 2, 0, 0]);
  if (D.ex === 1) s.add(pipe, CHROME, [rw * 0.6, py, zr - 0.04], [Math.PI / 2, 0, 0]);
  if (D.ex === 2) s.pair(pipe, CHROME, [rw * 0.6, py, zr - 0.04], [Math.PI / 2, 0, 0]);
  if (D.ex === 4) { s.pair(pipe, CHROME, [rw * 0.66, py, zr - 0.04], [Math.PI / 2, 0, 0]); s.pair(pipe, CHROME, [rw * 0.66 - 0.12, py, zr - 0.035], [Math.PI / 2, 0, 0]); }
  // ---- sides
  const m = at(S.cowl[0] + 0.03); s.pair(ball(0.04, 0.055, 0.09, 12, 10), DARK, [m.w + 0.085, m.yb + 0.09, m.z], [0, 0.2, 0]); s.pair(tube([[m.w * 0.9, m.yb + 0.04, m.z + 0.03], [m.w + 0.07, m.yb + 0.085, m.z + 0.01]], 0.014), DARK, [0, 0, 0]);
  const doors = S.two ? [S.cowl[0] + 0.015, S.pill[0] + 0.02] : [S.cowl[0] + 0.015, S.pill[0], (S.pill[1] ?? S.pill[0] + 0.18) - 0.01];
  for (const u of doors) { const q = at(u), sh = q.yb - 0.035, y0 = Math.max(q.fl, F.arch(u)) + 0.04; s.pair(tube([[q.w * 0.965, y0, q.z], [q.w + 0.003, y0 + (sh - y0) * 0.45, q.z], [q.w * 0.96, sh, q.z]], 0.0045, { seg: 6, sides: 5 }), 0x0b0b0d, [0, 0, 0]); }
  for (const u of doors.slice(1)) { const q = at(u - 0.03); s.pair(roundBox(0.02, 0.022, 0.13), sport ? DARK : CHROME, [q.w * 0.985, q.yb - 0.1, q.z]); }
  if (D.intake) { const q = at(S.ax[1] - 0.15), y0 = S.gc + (q.yb - S.gc) * 0.52; s.pair(ball(0.045, 0.13, 0.27, 12, 12), 0x0a0a0c, [q.w - 0.015, y0, q.z], [0, 0.08, 0]); }
  if (sport) { const a = at(S.ax[0]), b = at(S.ax[1]), len = (b.z - a.z) - 2 * S.R - 0.25; s.pair(roundBox(0.07, 0.035, len), DARK, [F.w(0.5) * 0.95, S.gc + 0.012, (a.z + b.z) / 2]); }
  if (D.clad) for (const ua of S.ax) { const q = at(ua); s.pair(new THREE.TorusGeometry(S.R + 0.075, 0.024, 6, 26, Math.PI), DARK, [q.w * 0.992, 0.0, q.z], [0, Math.PI / 2, 0]); }
  if (D.rails) { const y = S.H + 0.045, a = F.z(S.roof[0] + 0.03), b = F.z(S.roof[1] - 0.02); s.pair(tube([[S.wr - 0.05, y - 0.06, a], [S.wr - 0.04, y, a + 0.15], [S.wr - 0.04, y, b - 0.15], [S.wr - 0.05, y - 0.06, b]], 0.017), CHROME, [0, 0, 0]); }
  if (D.wing === 'big') { const q = at(0.94), y1 = q.yb + 0.27, zw = zr - 0.32; s.pair(roundBox(0.035, 0.3, 0.15), DARK, [q.w * 0.5, q.yb + 0.12, zw]); s.add(roundBox(q.w * 1.95, 0.028, 0.3), DARK, [0, y1, zw + 0.03], [-0.12, 0, 0]); s.pair(roundBox(0.022, 0.14, 0.36), DARK, [q.w * 0.975, y1 + 0.02, zw + 0.03]); }
  if (D.wing === 'lip') { const q = at(0.975); s.add(roundBox(q.w * 1.6, 0.03, 0.16), DARK, [0, q.yb + 0.03, zr - 0.13], [-0.25, 0, 0]); }
  // ---- inside: seats, dashboard, steering wheel
  const sx = F.seatX, sz = F.seatZ, sy = F.seat, grey = 0x34373d, rec = 0.12 + F.recline;
  for (const x of [-sx, sx]) { s.add(roundBox(0.46, 0.12, 0.48), grey, [x, sy - 0.05, sz + 0.02]); s.add(roundBox(0.44, 0.6, 0.11), grey, [x, sy + 0.27, sz + 0.3 + rec * 0.25], [rec, 0, 0]); s.add(roundBox(0.24, 0.15, 0.09), grey, [x, sy + 0.62, sz + 0.37 + rec * 0.6], [rec, 0, 0]); }
  if (!S.two) { s.add(roundBox(sx * 2 + 0.5, 0.13, 0.48), grey, [0, sy - 0.04, sz + 0.86]); s.add(roundBox(sx * 2 + 0.5, 0.56, 0.12), grey, [0, sy + 0.26, sz + 1.14], [0.24, 0, 0]); }
  const cz = F.z(S.cowl[0]); s.add(roundBox(S.wr * 1.9, 0.2, 0.34), 0x1b1d21, [0, S.cowl[1] - 0.1, Math.max(cz + 0.3, sz - 0.72)]);
  s.add(new THREE.TorusGeometry(0.165, 0.016, 8, 24), 0x0e0e10, [-sx, sy + 0.46, sz - 0.42], [-0.4, 0, 0]);
  return (geos['t' + id] = [s.geometry(), lm.geometry()]);
}

const paints = {};
const paint = (c) => paints[c] || (paints[c] = new THREE.MeshPhysicalMaterial({ color: c, roughness: 0.34, metalness: 0.55, clearcoat: 1, clearcoatRoughness: 0.06, envMapIntensity: 1.25, side: THREE.DoubleSide }));
const GLASS = new THREE.MeshStandardMaterial({ color: 0x0c151d, roughness: 0.05, metalness: 0.6, transparent: true, opacity: 0.7, envMapIntensity: 1.7, depthWrite: false, side: THREE.DoubleSide });
const LINING = new THREE.MeshStandardMaterial({ color: 0x0b0b0d, roughness: 0.9, side: THREE.DoubleSide });
const PARTS = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.5, metalness: 0.15 });
const LIGHTS = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.18, emissive: 0xffffff, emissiveIntensity: 0.06 });
const frames = {};
const frameOf = (id) => { const c = CARS[id] || CARS.sedan; return frames[c[0]] || (frames[c[0]] = frame(STYLE[c[0]])); };

/** Seats next to and behind the driver: [{ x, z, h }] relative to the driver. */
export function carSeats(id) {
  const F = frameOf(id), h = F.seat + 0.08, x = F.seatX * 2;
  return F.S.two ? [{ x, z: 0, h }] : [{ x, z: 0, h }, { x, z: 0.84, h }, { x: 0, z: 0.84, h }];
}
/** The car of that garage id in that colour. wheel(parent, r, w, x, y, z, spokes) comes from traffic.js. */
export function buildCar(id, color, wheel) {
  const c = CARS[id] || CARS.sedan, F = frameOf(id), S = F.S, g = new THREE.Group();
  const body = new THREE.Mesh(shell(c[0], F), [paint(color), GLASS, LINING]); body.castShadow = body.receiveShadow = true; g.add(body);
  const [t, l] = trim(id, F, c[1]); const tm = new THREE.Mesh(t, PARTS); tm.castShadow = true; g.add(tm, new THREE.Mesh(l, LIGHTS));
  const wheels = [], tw = S.R > 0.34 ? 0.25 : 0.2;
  for (const u of S.ax) for (const sx of [-1, 1]) wheels.push(wheel(g, S.R, tw, sx * (F.w(u) - tw / 2 - 0.015), S.R, F.z(u), c[1].aero ? 10 : 5));
  return { g, wheels, len: S.L, r: S.R, car: true, seat: F.seat, recline: F.recline, off: [F.seatX, 0, -F.seatZ] };
}
