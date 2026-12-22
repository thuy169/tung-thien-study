// Cơ thể người liền khối: mỗi phần (áo, quần, tay, chân, đầu, tóc, giày, ba lô) là một bề mặt trơn duy nhất,
// dựng từ trường khoảng cách (SDF) rồi gắn vào khung xương, nên vai, khuỷu, hông, gối uốn cong mà không hở khớp.
// Toạ độ: tư thế chuẩn (tay dang 43°, chân hơi dạng), đơn vị mét, mặt nhìn về -z, gốc giữa hai bàn chân.
import * as THREE from 'three';
import { simplify, compact, weld, lids } from './simplify.js';

export const HIP_Y = 0.8, THIGH = 0.36, SHIN = 0.34, UPPER = 0.24, FORE = 0.21, SPINE_Y = 0.84, SHOULDER_Y = 0.38, HEAD_Y = 0.58;
export const shoulderX = (girl) => (girl ? 0.144 : 0.17);
const ARM_A = 0.75, LEG_A = 0.09, HIP_X = 0.078, THIGH_Y = HIP_Y - 0.01;
const SA = Math.sin(ARM_A), CA = Math.cos(ARM_A), SL = Math.sin(LEG_A), CL = Math.cos(LEG_A);

// ------------------------------------------------------------------ distance helpers (plain numbers: this runs a lot)
const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);
const sstep = (a, b, v) => { const t = clamp((v - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); };
const smin = (a, b, k) => { const h = k - Math.abs(a - b); return h > 0 ? Math.min(a, b) - (h * h) / (4 * k) : Math.min(a, b); };
const smax = (a, b, k) => -smin(-a, -b, k);
const ell = (x, y, z, rx, ry, rz) => { const a = x / rx, b = y / ry, c = z / rz, k0 = Math.sqrt(a * a + b * b + c * c), d = a / rx, e = b / ry, f = c / rz, k1 = Math.sqrt(d * d + e * e + f * f); return k1 < 1e-6 ? -Math.min(rx, ry, rz) : (k0 * (k0 - 1)) / k1; };
const ball = (x, y, z, r) => Math.sqrt(x * x + y * y + z * z) - r;
const cap = (x, y, z, ax, ay, az, bx, by, bz, r0, r1 = r0) => { const ux = bx - ax, uy = by - ay, uz = bz - az, px = x - ax, py = y - ay, pz = z - az, t = clamp((px * ux + py * uy + pz * uz) / (ux * ux + uy * uy + uz * uz), 0, 1), dx = px - ux * t, dy = py - uy * t, dz = pz - uz * t; return Math.sqrt(dx * dx + dy * dy + dz * dz) - (r0 + (r1 - r0) * t); };
const rbox = (x, y, z, hx, hy, hz, r) => { const a = Math.abs(x) - hx + r, b = Math.abs(y) - hy + r, c = Math.abs(z) - hz + r, A = Math.max(a, 0), B = Math.max(b, 0), C = Math.max(c, 0); return Math.sqrt(A * A + B * B + C * C) + Math.min(Math.max(a, b, c), 0) - r; };
/** Smooth table lookup: T = [[t, v, v2…], …] sorted by t. */
const look = (T, t, c = 1) => { if (t <= T[0][0]) return T[0][c]; for (let i = 1; i < T.length; i++) if (t <= T[i][0]) { const a = T[i - 1], b = T[i], k = (t - a[0]) / (b[0] - a[0]), s = k * k * (3 - 2 * k); return a[c] + (b[c] - a[c]) * (0.5 * k + 0.5 * s); } return T[T.length - 1][c]; };
const noise = (x, y, z) => Math.sin(x * 1.0 + 1.7 * Math.sin(y * 0.9 + z)) * Math.sin(y * 1.1 + 1.3 * Math.sin(z * 1.2 - x * 0.7)) * Math.cos(z * 0.9 + Math.sin(x * 0.8 + y * 0.5));

// ------------------------------------------------------------------ surface nets
/** Mesh of {f < 0} inside box B = [x0,x1,y0,y1,z0,z1] with cell size h; exact gradients as normals. Works in steps (see made()). */
function* mesher(f, B, h) {
  const nx = Math.ceil((B[1] - B[0]) / h) + 1, ny = Math.ceil((B[3] - B[2]) / h) + 1, nz = Math.ceil((B[5] - B[4]) / h) + 1;
  const V = new Float32Array(nx * ny * nz).fill(1), id = (i, j, k) => i + nx * (j + ny * k), Q = 4, lim = h * Q * 1.25;
  for (let K = 0; K < nz; K += Q) { for (let J = 0; J < ny; J += Q) for (let I = 0; I < nx; I += Q) {
    const c = f(B[0] + (I + 1.5) * h, B[2] + (J + 1.5) * h, B[4] + (K + 1.5) * h), far = Math.abs(c) > lim;
    for (let k = K; k < Math.min(nz, K + Q); k++) for (let j = J; j < Math.min(ny, J + Q); j++) for (let i = I; i < Math.min(nx, I + Q); i++) V[id(i, j, k)] = far ? c : f(B[0] + i * h, B[2] + j * h, B[4] + k * h);
  } yield; }
  const cell = new Int32Array(nx * ny * nz).fill(-1), pos = [], idx = [];
  const E = [[0, 1], [2, 3], [4, 5], [6, 7], [0, 2], [1, 3], [4, 6], [5, 7], [0, 4], [1, 5], [2, 6], [3, 7]], v = new Float32Array(8);
  for (let k = 0; k < nz - 1; k++) for (let j = 0; j < ny - 1; j++) for (let i = 0; i < nx - 1; i++) {
    let m = 0; for (let q = 0; q < 8; q++) { v[q] = V[id(i + (q & 1), j + ((q >> 1) & 1), k + (q >> 2))]; if (v[q] < 0) m |= 1 << q; }
    if (m === 0 || m === 255) continue;
    let x = 0, y = 0, z = 0, n = 0;
    for (const [a, b] of E) if ((v[a] < 0) !== (v[b] < 0)) { const t = v[a] / (v[a] - v[b]); x += (a & 1) + ((b & 1) - (a & 1)) * t; y += ((a >> 1) & 1) + (((b >> 1) & 1) - ((a >> 1) & 1)) * t; z += (a >> 2) + ((b >> 2) - (a >> 2)) * t; n++; }
    cell[id(i, j, k)] = pos.length / 3; pos.push(B[0] + (i + x / n) * h, B[2] + (j + y / n) * h, B[4] + (k + z / n) * h);
  }
  yield;
  const quad = (a, b, c, d, flip) => { if (a < 0 || b < 0 || c < 0 || d < 0) return; if (flip) idx.push(a, c, b, a, d, c); else idx.push(a, b, c, a, c, d); };
  for (let k = 1; k < nz - 1; k++) for (let j = 1; j < ny - 1; j++) for (let i = 1; i < nx - 1; i++) {
    const s = V[id(i, j, k)] < 0;
    if (s !== V[id(i + 1, j, k)] < 0) quad(cell[id(i, j - 1, k - 1)], cell[id(i, j, k - 1)], cell[id(i, j, k)], cell[id(i, j - 1, k)], !s);
    if (s !== V[id(i, j + 1, k)] < 0) quad(cell[id(i - 1, j, k - 1)], cell[id(i - 1, j, k)], cell[id(i, j, k)], cell[id(i, j, k - 1)], !s);
    if (s !== V[id(i, j, k + 1)] < 0) quad(cell[id(i - 1, j - 1, k)], cell[id(i, j - 1, k)], cell[id(i, j, k)], cell[id(i - 1, j, k)], !s);
  }
  const P = new Float32Array(pos), N = new Float32Array(pos.length), e = h * 0.3; yield;
  for (let i = 0; i < P.length; i += 3) {
    if (i % 3000 === 0) yield;
    for (let pass = 0; pass < 2; pass++) {
      const x = P[i], y = P[i + 1], z = P[i + 2];
      let gx = f(x + e, y, z) - f(x - e, y, z), gy = f(x, y + e, z) - f(x, y - e, z), gz = f(x, y, z + e) - f(x, y, z - e); const l = Math.hypot(gx, gy, gz) || 1; gx /= l; gy /= l; gz /= l;
      N[i] = gx; N[i + 1] = gy; N[i + 2] = gz;
      if (!pass) { const d = clamp(f(x, y, z), -h * 0.5, h * 0.5); P[i] -= gx * d; P[i + 1] -= gy * d; P[i + 2] -= gz * d; }
    }
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.BufferAttribute(P, 3)); g.setAttribute('normal', new THREE.BufferAttribute(N, 3)); g.setIndex(idx);
  return g;
}

// ------------------------------------------------------------------ body profiles: [y, half width, half depth, centre z]
const TORSO = {
  m: [[0.70, 0.142, 0.105, 0.008], [0.80, 0.152, 0.11, 0.008], [0.88, 0.146, 0.1, 0.002], [0.98, 0.14, 0.098, -0.002], [1.08, 0.152, 0.106, 0], [1.17, 0.158, 0.108, 0.004], [1.235, 0.14, 0.094, 0.01], [1.29, 0.094, 0.074, 0.014], [1.335, 0.06, 0.058, 0.014], [1.40, 0.052, 0.054, 0.012]],
  f: [[0.70, 0.152, 0.108, 0.01], [0.79, 0.16, 0.112, 0.012], [0.88, 0.13, 0.094, 0.002], [0.96, 0.117, 0.086, -0.002], [1.06, 0.13, 0.093, 0], [1.15, 0.138, 0.096, 0.004], [1.225, 0.124, 0.085, 0.01], [1.285, 0.082, 0.066, 0.014], [1.33, 0.053, 0.052, 0.014], [1.40, 0.047, 0.049, 0.012]],
};
const torso = (g, x, y, z) => { const T = TORSO[g], a = look(T, y, 1), b = look(T, y, 2), w = x / a, q = (z - look(T, y, 3)) / b, n = Math.sqrt(w * w + q * q); return (n - 1) * (n < 1e-4 ? b : (Math.sqrt(x * x + z * z) + 1e-5) / n * 0.98); };
// arm / leg coordinates: t along the limb from the joint, (s, q) across it
const armX = (x, y, sx) => (Math.abs(x) - sx) * SA - (y - SPINE_Y - SHOULDER_Y) * CA, armS = (x, y, sx) => (Math.abs(x) - sx) * CA + (y - SPINE_Y - SHOULDER_Y) * SA;
const legT = (x, y) => (Math.abs(x) - HIP_X) * SL - (y - THIGH_Y) * CL, legS = (x, y) => (Math.abs(x) - HIP_X) * CL + (y - THIGH_Y) * SL;
const tube = (t, s, q, T, t0, t1) => { const r = look(T, t), d = Math.sqrt(s * s + q * q) - r; return t < t0 ? Math.sqrt(Math.max(0, d + r) ** 2 + (t0 - t) ** 2) - r : Math.max(d, t - t1); };

const SKIN_ARM = [[0, 0.05], [0.06, 0.046], [0.15, 0.041], [0.225, 0.036], [0.27, 0.0385], [0.33, 0.035], [0.43, 0.0245], [0.47, 0.026]];
const SLEEVE = { short: [[-0.02, 0.058], [0.06, 0.06], [0.15, 0.062]], long: [[-0.02, 0.057], [0.08, 0.055], [0.2, 0.049], [0.26, 0.049], [0.34, 0.044], [0.46, 0.036]], rolled: [[-0.02, 0.057], [0.08, 0.055], [0.2, 0.05], [0.27, 0.052]] };
const SKIN_LEG = [[0, 0.076], [0.1, 0.074], [0.25, 0.058], [0.345, 0.0465], [0.39, 0.046], [0.47, 0.0525], [0.58, 0.041], [0.66, 0.031], [0.72, 0.033]];
const TROUSER = [[0, 0.088], [0.1, 0.086], [0.22, 0.074], [0.35, 0.064], [0.5, 0.062], [0.68, 0.0615]], WIDE = [[0, 0.08], [0.1, 0.079], [0.35, 0.074], [0.69, 0.09]];

/** Shirt / jacket / tunic / coat. o: { girl, sleeve, coat, santa } */
export function shirtField(o) {
  const g = o.girl ? 'f' : 'm', sx = shoulderX(o.girl), sl = SLEEVE[o.sleeve || 'short'], end = sl[sl.length - 1][0], low = o.coat ? 0.69 : 0.865, puff = o.coat ? 0.014 : 0.006;
  return (x, y, z) => {
    let d = torso(g, x, Math.max(y, 0.86), z) - puff;
    if (o.coat && y < 0.95) { d -= Math.max(0, 0.9 - y) * 0.16; d = smin(d, smax(ell(Math.abs(x) - 0.06, y - 0.79, z - 0.044, 0.1, 0.12, 0.092), z - 0.13, 0.02), 0.06); d = smin(d, ell(Math.abs(x) - 0.07, y - 0.74, z + 0.01, 0.104, 0.12, 0.112), 0.05); }
    else if (!o.coat) d += 0.005 * sstep(0.9, 0.88, y) - 0.008 * sstep(0.1, 0, Math.abs(y - 0.915) * 2);          // the cloth bags a little over the belt
    if (o.girl) d = smin(d, ell(Math.abs(x) - 0.052, y - 1.135, z + 0.066, 0.056, 0.058, 0.046) - puff, 0.05);
    if (o.santa) d = smin(d, ell(x, y - 0.965, z + 0.045, 0.2, 0.19, 0.19), 0.08);
    const ax = Math.abs(x);
    d = smin(d, cap(ax, y, z, 0.03, 1.315, 0.016, sx - 0.02, 1.235, 0.004, 0.034, 0.05), 0.04);        // trapezius → shoulder
    const t = armX(x, y, sx), s = armS(x, y, sx);
    if (t > -0.12) d = smin(d, tube(t, s, z, sl, 0, end) - (o.coat ? 0.006 : 0), 0.045 * sstep(0.2, 0.02, t) + 0.004);
    // soft folds: at the waist, the armpits and the elbows
    d += 0.0035 * noise(x * 34, y * 46, z * 34) * (sstep(1.1, 0.9, y) * 0.8 + 0.35) + (t > 0.15 ? 0.0028 * Math.sin(t * 120 + z * 40) * sstep(0.09, 0, Math.abs(t - UPPER)) : 0);
    return smax(smax(smax(d, low - y, 0.012), y - 1.335, 0.01), t - end, 0.012);
  };
}
/** Trousers. o: { girl, wide, boots } (the hem lies on the shoes, or ends inside high boots) */
export function pantsField(o) {
  const g = o.girl ? 'f' : 'm', T = o.wide ? WIDE : TROUSER, end = o.boots ? 0.665 : 0.69;
  return (x, y, z) => {
    let d = torso(g, x, y, z) - (o.wide ? 0 : 0.005); d = Math.max(d, 0.74 - y);
    const ax = Math.abs(x), t = legT(x, y), s = legS(x, y);
    d = smin(d, ell(ax - 0.06, y - 0.78, z - 0.048, o.wide ? 0.06 : 0.075, 0.08, 0.064), 0.04);
    const leg = tube(t, s, z + 0.004 - 0.012 * sstep(0.2, 0.5, t), T, 0, end);
    d = smin(d, leg, 0.035 * sstep(0.25, 0.0, t) + 0.002);
    d += 0.003 * noise(x * 30, y * 34, z * 30) + (t < 0.5 ? 0.0032 * Math.sin(t * 95 + z * 35) * sstep(0.1, 0, Math.abs(t - THIGH)) : 0.0032 * Math.sin((t + 0.665 - end) * 95 + z * 35) * sstep(0.56, 0.68, t + 0.665 - end));
    // crease down the front
    if (!o.wide && z < 0) d -= 0.003 * sstep(0.014, 0, Math.abs(s)) * sstep(0.08, 0.2, t);
    return smax(smax(d, y - 0.9, 0.01), t - end, 0.012);
  };
}
export const legField = (x, y, z) => { const t = legT(x, y), s = legS(x, y); let d = tube(t, s, z - 0.018 * sstep(0.36, 0.48, t) * sstep(0.68, 0.52, t) + 0.004, SKIN_LEG, 0, 0.73); d = smin(d, ball(s, t - 0.36, z + 0.03, 0.022), 0.03); return smax(d, 0.17 - t, 0.01); };   // (the skirt hides the rest)
export const sockField = (x, y, z) => smax(legField(x, y, z) - 0.0035 - 0.0018 * sstep(0.02, 0, Math.abs(legT(x, y) - 0.6)), 0.585 - legT(x, y), 0.006);
/** Inside Santa's boots. */
export const bootField = (x, y, z) => Math.max(Math.hypot(legS(x, y), z - 0.005) - 0.066, 0.53 - legT(x, y));
/** Arm with a real hand: palm, four slightly curled fingers and a thumb. */
export function armField(girl) {
  const sx = shoulderX(girl), k = girl ? 0.9 : 1;
  const F = [[-0.027, 0.066], [-0.009, 0.074], [0.009, 0.069], [0.026, 0.052]];
  return (x, y, z) => {
    const t = armX(x, y, sx), s = armS(x, y, sx), r = look(SKIN_ARM, t) * k;
    const flat = sstep(0.36, 0.45, t), e = Math.sqrt((s * (1 + flat * 0.22)) ** 2 + (z * (1 - flat * 0.14)) ** 2);
    let d = t < 0 ? Math.sqrt(e * e + t * t) - r : Math.max(e - r, t - 0.47);
    if (t < 0.36) return d;
    d = smin(d, ell(s + 0.002, t - 0.497, z, 0.0165, 0.052, 0.041 * k), 0.02);
    for (let i = 0; i < 4; i++) { const [q, L] = F[i], qz = q * k; d = smin(d, smin(cap(s, t, z, 0, 0.53, qz, -0.008, 0.53 + L * 0.5, qz * 1.02, 0.0098 * k, 0.0088 * k), cap(s, t, z, -0.008, 0.53 + L * 0.5, qz * 1.02, -0.026, 0.53 + L, qz, 0.0088 * k, 0.0072 * k), 0.004), 0.005); }
    d = smin(d, smin(cap(s, t, z, -0.004, 0.472, -0.024, -0.012, 0.512, -0.05, 0.0135 * k, 0.0105 * k), cap(s, t, z, -0.012, 0.512, -0.05, -0.02, 0.545, -0.052, 0.0105 * k, 0.0085 * k), 0.006), 0.01);
    return d;
  };
}
/** Shoe in ankle space (ground at y = -0.09). */
export const shoeField = (x, y, z) => {
  const w = 1 + 0.12 * sstep(0, -0.12, z), X = x / w;
  let d = smin(cap(X, (y + 0.048) * 1.05, z, 0, 0, 0.03, 0, -0.004, -0.085, 0.038, 0.039), cap(X, (y + 0.055) * 1.15, z, 0, 0, -0.085, 0, -0.006, -0.135, 0.039, 0.03), 0.02);
  d = smin(d, cap(x, y, z, 0, 0.005, 0.008, 0, -0.05, 0.0, 0.039, 0.037), 0.025);
  d = Math.max(d, y - 0.018);
  const sole = smax(Math.abs(y + 0.079) - 0.011, smin(cap(X, 0, z, 0, 0, 0.034, 0, 0, -0.08, 0.041, 0.045), cap(X, 0, z, 0, 0, -0.08, 0, 0, -0.136, 0.045, 0.033), 0.02), 0.008);
  return Math.min(Math.max(d, -0.085 - y), sole);
};

// ------------------------------------------------------------------ head (head space: neck joint at the origin)
export function headField(girl) {
  const j = girl ? 0.93 : 1, nk = girl ? 0.9 : 1;
  return (x, y, z) => {
    const a = Math.abs(x);
    let d = ell(x, y - 0.108, z - 0.012, 0.0775, 0.09, 0.096);
    d = smin(d, ell(x, y - 0.043, z + 0.022, 0.062 * j, 0.066, 0.066), 0.045);
    d = smin(d, ball(x, y + 0.0125, z + 0.0665, 0.0205 * j), 0.03);                                    // chin
    d = smin(d, ball(a - (girl ? 0.036 : 0.041), y - 0.015, z + 0.02, girl ? 0.012 : 0.017), 0.04);                         // jaw corners
    d = smin(d, ell(a - 0.036, y - 0.046, z + 0.062, 0.026, 0.024, 0.024), 0.03);                    // cheeks
    d = smin(d, cap(a, y, z, 0.012, 0.104, -0.079, 0.042, 0.103, -0.066, 0.011, 0.009), 0.025);       // brow
    d = smax(d, -ell(a - 0.032, y - 0.079, z + 0.1, 0.021, 0.0125, 0.0165), 0.014);                  // eye sockets
    d = smin(d, ell(a - 0.0315, y - 0.0795, z + 0.0735, 0.0165, 0.0115, 0.0135), 0.005);              // eyelids
    d = smin(d, cap(x, y, z, 0, 0.092, -0.0825, 0, 0.05, -0.1, 0.0045, 0.0082 * (girl ? 0.92 : 1.05)), 0.014);   // nose
    d = smin(d, ball(a - 0.0095, y - 0.0455, z + 0.0925, 0.0068), 0.007);
    d = smin(d, ell(x, y - 0.0185 + a * 0.12, z + 0.0875 - a * 0.28, 0.021, 0.0046, 0.0075), 0.006);  // lips
    d = smin(d, ell(x, y - 0.0085 - a * 0.1, z + 0.087 - a * 0.3, 0.0175, 0.0054, 0.0075), 0.005);
    d += 0.0016 * sstep(0.0026, 0, Math.abs(y - 0.0136)) * sstep(0.022, 0.014, a) * sstep(-0.07, -0.085, z);
    // ears
    const ex = a - 0.079 - (z - 0.01) * 0.3, ey = y - 0.072, ez = z - 0.014;
    d = smin(d, smax(ell(ex, ey, ez, 0.0085, 0.031, 0.019), -ell(ex - 0.008, ey - 0.003, ez + 0.002, 0.006, 0.02, 0.011), 0.004), 0.006);
    d = smin(d, cap(x, y, z * 0.96, 0, -0.17, 0.018, 0, 0.0, 0.014, 0.05 * nk, 0.0425 * nk), 0.022);
    if (!girl) d = smin(d, ball(x, y + 0.062, z + 0.036, 0.008), 0.02);
    return Math.max(d, -0.17 - y);
  };
}
/** Hair volume by style; strands are ridges that follow the direction the hair is combed. */
export function hairField(style) {
  const short = ['short', 'buzz', 'spiky'].includes(style), back = style === 'pony' || style === 'bun', thick = style === 'buzz' ? 0.005 : short ? 0.013 : back ? 0.0075 : 0.0115;
  return (x, y, z) => {
    const a = Math.abs(x), yy = y - 0.11, zz = z - 0.014;
    let d = ell(x, yy, zz, 0.078 + thick, 0.09 + thick * 1.25, 0.096 + thick);
    const face = ell(x * (1 + 0.1 * Math.sin(y * 60)), y - 0.052, z + 0.122, 0.084, style === 'buzz' ? 0.1 : back ? 0.103 : 0.092, 0.092);
    d = smax(d, -face, 0.01);
    if (short) {
      d = smax(d, 0.098 - z * 0.95 - y, 0.012); d = smax(d, -ell(a - 0.085, y - 0.07, z - 0.012, 0.03, 0.044, 0.028), 0.01);
      if (style === 'short') { d = smin(d, ell(x - 0.012, y - 0.172 - x * 0.12, z + 0.048, 0.07, 0.03, 0.052), 0.025); d = smin(d, ell(x - 0.03, y - 0.151, z + 0.077, 0.044, 0.018, 0.016), 0.014); }
    } else {
      // side locks in front of the ears, parted fringe
      d = smin(d, cap(a, y, z, 0.05, 0.168, -0.06, 0.08, 0.1, -0.034, back ? 0.007 : 0.014, back ? 0.006 : 0.011), 0.02); d = smin(d, cap(a, y, z, 0.08, 0.1, -0.034, 0.079, 0.035, -0.022, back ? 0.006 : 0.011, 0.003), 0.012);
      if (back) { const u = x - 0.012; d = smin(d, cap(Math.abs(u), y, z, 0.006, 0.182, -0.066, 0.06, 0.128, -0.07, 0.009, 0.006), 0.012); }
      else if (style !== 'bob') d = smin(d, cap(x, y, z, -0.028, 0.172, -0.07, 0.056, 0.126, -0.066, 0.014, 0.009), 0.014);
      else d = smin(d, smax(ell(x, y - 0.13, z + 0.052, 0.076, 0.034, 0.05), 0.112 + 0.004 * Math.sin(x * 260) - y, 0.004), 0.012);
      d = smax(d, (style === 'pony' || style === 'bun' ? 0.045 - z * 0.75 : 0.0) - y, 0.012);
      if (style === 'pony') { d = smin(d, ell(x, y - 0.125, z - 0.122, 0.026, 0.026, 0.026), 0.012); const t = clamp((0.13 - y) / 0.3, 0, 1); d = smin(d, smax(ell(x, y + 0.01, z - 0.142 + 0.03 * Math.sin(t * 3), 0.034 * (1.15 - t * 0.4), 0.15, 0.03), y - 0.14, 0.01), 0.012); }
      if (style === 'bun') d = smin(d, ell(x, y - 0.17, z - 0.105, 0.044, 0.038, 0.04) + 0.003 * Math.sin(Math.atan2(y - 0.17, x) * 5 + (z - 0.105) * 120), 0.008);
      if (style === 'bob' || style === 'long') {
        const L = style === 'long' ? -0.2 : -0.035, back = smax(ell(x, 0, z - 0.02, 0.088 + (style === 'bob' ? 0.008 * sstep(0.08, -0.02, y) : -0.006 * sstep(0.05, -0.15, y)), 1, 0.086 + (style === 'long' ? 0.012 * sstep(0, -0.12, y) : 0)), smax(y - 0.12, L + 0.012 * Math.sin(x * 40) - y, 0.01), 0.008);
        const open = y < -0.02 ? 0.006 - z + 0.06 * sstep(-0.02, -0.1, y) : -0.022 - z;     // open towards the face and over the shoulders
        d = smin(d, smax(smax(back, open, 0.01), -ell(x, 0, z - 0.004, 0.062, 1, 0.058), 0.006), 0.012);
      }
    }
    // strands
    const ang = Math.atan2(x + 0.02, zz + 0.02 + (short ? 0.03 : 0)), low = sstep(0.1, 0.04, y);
    const st = Math.sin(ang * 28 + Math.sin(y * 40) * 0.8) * 0.6 + Math.sin(ang * 47 + y * 24) * 0.3 + Math.sin(x * 300) * 0.2 * low;
    if (back && y > 0.02 && z < 0.1) { const q = Math.atan2(x - 0.012, yy + 0.05); d += 0.0009 * Math.sin(q * 30 + Math.sin(z * 30) * 0.6) + 0.004 * sstep(0.004, 0, Math.abs(x - 0.012)) * sstep(0.15, 0.17, y) * sstep(0.02, -0.02, z); }
    else d += (style === 'buzz' ? 0.0003 : 0.0013) * st;
    if (style === 'spiky' && y > 0.14) d -= 0.016 * Math.max(0, Math.sin(x * 95 + 1) * Math.sin(z * 85)) * sstep(0.14, 0.18, y);
    return d;
  };
}
const collarField = (girl) => { const k = girl ? 0.9 : 1; return (x, y, z) => {
  const a = Math.abs(x), Y = y - 0.49, zc = z - 0.013, ring = Math.sqrt(x * x + zc * zc) - (0.0585 + Y * -0.16) * k;
  let d = smax(Math.abs(ring) - 0.0048, Math.abs(Y + (zc < 0 ? 0.1 * -zc : 0)) - 0.02, 0.003);
  return zc < 0 ? smax(d, 0.011 + (Y + 0.02) * 0.45 - a, 0.002) : d;
}; };
const packField = (x, y, z) => {    // spine space
  let d = rbox(x, y - 0.262, z - 0.158, 0.128 - 0.02 * sstep(0.3, 0.44, y), 0.17, 0.056, 0.045);
  d += 0.004 * sstep(0.005, 0, Math.abs(z - 0.172)) * sstep(0.2, 0.24, y);                           // main zip
  let p = rbox(x, y - 0.185, z - 0.218, 0.1, 0.078, 0.03, 0.024); p += 0.0035 * sstep(0.005, 0, Math.abs(y - 0.236)); d = smin(d, p, 0.006);
  for (const s of [-1, 1]) d = smin(d, rbox(x - s * 0.126, y - 0.19, z - 0.16, 0.018, 0.06, 0.036, 0.016), 0.008);
  return Math.min(d, Math.max(Math.abs(Math.hypot(x, y - 0.425) - 0.026) - 0.005, Math.abs(z - 0.135) - 0.009));
};
const strapField = (shirt) => (x, y, z) => {
  const a = Math.abs(x), Y = y + SPINE_Y, body = shirt(x, Y, z);
  const cx = 0.078 + 0.03 * sstep(1.2, 1.0, Y), half = 0.017;
  return smax(smax(Math.abs(body - 0.002) - 0.0075, Math.abs(a - cx) - half, 0.004), Math.max(0.965 - Y, z - 0.1), 0.004);
};

// ------------------------------------------------------------------ skinning
export const BONES = ['hips', 'spine', 'shL', 'elL', 'shR', 'elR', 'thL', 'knL', 'thR', 'knR', 'head', 'anL', 'anR'];
export function bindInverses(girl) {
  const sx = shoulderX(girl), list = [], T = (x, y, rz) => new THREE.Matrix4().makeRotationZ(rz).setPosition(x, y, 0);
  list.push(T(0, HIP_Y, 0), T(0, SPINE_Y, 0));
  for (const s of [-1, 1]) { const y = SPINE_Y + SHOULDER_Y; list.push(T(s * sx, y, s * ARM_A), T(s * (sx + UPPER * SA), y - UPPER * CA, s * ARM_A)); }
  for (const s of [-1, 1]) list.push(T(s * HIP_X, THIGH_Y, s * LEG_A), T(s * (HIP_X + THIGH * SL), THIGH_Y - THIGH * CL, s * LEG_A));
  list.push(T(0, SPINE_Y + HEAD_Y, 0)); for (const s of [-1, 1]) list.push(T(s * (HIP_X + (THIGH + SHIN) * SL), THIGH_Y - (THIGH + SHIN) * CL, s * LEG_A));      // these three only carry stiff things
  return list.map(m => m.invert());
}
/** weigh(x, y, z) → [[bone, weight], …] (at most 4) */
function skin(g, weigh) {
  const p = g.attributes.position, n = p.count, I = new Uint16Array(n * 4), W = new Float32Array(n * 4);
  for (let i = 0; i < n; i++) { const l = weigh(p.getX(i), p.getY(i), p.getZ(i)).filter(q => q[1] > 0.004).sort((a, b) => b[1] - a[1]).slice(0, 4), s = l.reduce((a, q) => a + q[1], 0) || 1; l.forEach(([b, w], k) => { I[i * 4 + k] = b; W[i * 4 + k] = w / s; }); }
  g.setAttribute('skinIndex', new THREE.BufferAttribute(I, 4)); g.setAttribute('skinWeight', new THREE.BufferAttribute(W, 4)); return g;
}
const armW = (girl) => { const sx = shoulderX(girl); return (x, y) => { const s = x > 0 ? 4 : 2, e = sstep(UPPER - 0.045, UPPER + 0.045, armX(x, y, sx)); return [[s, 1 - e], [s + 1, e]]; }; };
const shirtW = (o) => { const sx = shoulderX(o.girl), g = o.girl ? 'f' : 'm', aw = armW(o.girl); return (x, y, z) => {
  const t = armX(x, y, sx), s = armS(x, y, sx), dArm = Math.sqrt(s * s + z * z + (t < 0 ? t * t : 0)) - 0.056, w = t < -0.07 ? 0 : sstep(-0.03, 0.045, torso(g, x, y, z) - dArm) * sstep(-0.07, 0.03, t), h = sstep(0.95, 0.85, y) * (1 - w);
  if (o.coat && y < 0.84) { const L = sstep(0.1, -0.1, x), k = 0.55 * sstep(0.84, 0.69, y); return [[0, 1 - k], [6, k * L], [8, k * (1 - L)]]; }
  return [[0, h], [1, (1 - w) * (1 - h)], ...aw(x, y).map(([b, v]) => [b, v * w])]; }; };
const legW = (x, y) => { const t = legT(x, y), s = x > 0 ? 8 : 6, o = x > 0 ? 6 : 8, up = sstep(-0.045, 0.085, t), other = 0.5 * sstep(0.03, 0, Math.abs(x)) * sstep(0.12, 0.04, t), k = sstep(THIGH - 0.05, THIGH + 0.05, t); return [[0, 1 - up], [s, up * (1 - k) * (1 - other)], [s + 1, up * k * (1 - other)], [o, up * other]]; };

// ------------------------------------------------------------------ cached parts; every part exists in several levels of detail
const cache = new Map();
const once = (key, make) => { if (!cache.has(key)) cache.set(key, make()); return cache.get(key); };
export const bodyStats = { ms: 0, parts: 0 };
/** Something that is made only once: at a stroke when it is asked for, or bit by bit beforehand (step, see pumpParts). */
export function made(make) {
  let g = null, it = null; const get = () => { if (!get.ready) get.step(Infinity); return g; }; get.ready = false;
  get.step = (until) => { if (get.ready) return true; it ||= make(); const t = performance.now(); let r; try { do r = it.next(); while (!r.done && performance.now() < until); } catch (e) { it = null; get.broken = true; throw e; } bodyStats.ms += performance.now() - t; if (!r.done) return false; g = r.value; it = null; get.ready = true; bodyStats.parts++; return true; };
  return get;
}
/** Waits in steps for something made() that another job needs first. */
export function* ready(get) { for (; !get.ready; yield) get.step(0); return get(); }
/** Corners P with bent knees and elbows and one leg far in front of the other. weigh as for skin(). */
function* bent(P, weigh, girl) {
  const M = once('bent' + !!girl, () => {
    const inv = bindInverses(girl), at = inv.map(m => m.clone().invert()), Q = inv.map(() => new THREE.Matrix4()), T = new THREE.Matrix4(), turn = (i, a, up = null) => { const w = up === null ? at[i].clone() : new THREE.Matrix4().multiplyMatrices(Q[up], at[i]); Q[i].copy(w.multiply(T.makeRotationX(a)).multiply(inv[i])); };
    for (const i of [2, 4]) { turn(i, 0.4); turn(i + 1, 1.1, i); } for (const i of [6, 8]) { turn(i, i > 6 ? 1.35 : 0.35); turn(i + 1, -1.1, i); } return Q.map(m => m.elements);
  });
  const R = new Float32Array(P.length);
  for (let i = 0; i < P.length; i += 3) {
    const x = P[i], y = P[i + 1], z = P[i + 2]; let s = 0, a = 0, b = 0, c = 0;
    for (const [j, w] of weigh(x, y, z)) { const m = M[j]; s += w; a += w * (m[0] * x + m[4] * y + m[8] * z + m[12]); b += w * (m[1] * x + m[5] * y + m[9] * z + m[13]); c += w * (m[2] * x + m[6] * y + m[10] * z + m[14]); }
    R[i] = a / s; R[i + 1] = b / s; R[i + 2] = c / s; if (i % 1500 === 0) yield;
  }
  return R;
}
/** A lighter version of mesh g whose surface is at most about eps metres off. Normals: exact = from this field, soft = the average of what was there, else as they were. bend: [weigh, girl] = this shape bends with the joints: it is judged bent, or straight pleats would lose the corners that a lap needs. */
export function* lean(g, eps, { finish = null, tag = null, apart = false, exact = null, e = 0.001, close = false, joined = true, soft = true, bend = null } = {}) {
  let P = g.attributes.position.array, N = g.attributes.normal.array, I = g.index?.array; if (!joined) ({ P, N, I } = weld(P, N, I)); else N = N.slice();
  const cls = tag && Uint8Array.from({ length: P.length / 3 }, (_, i) => tag(P[i * 3], P[i * 3 + 1], P[i * 3 + 2])); let keep = yield* simplify(bend ? yield* bent(P, ...bend) : P, I, eps, { N: soft && !exact ? N : null, tag: cls, apart }); if (close) keep = lids(keep);
  const c = compact(keep, P.length / 3), n = c.from.length, p = new Float32Array(n * 3), q = new Float32Array(n * 3); yield;
  for (let i = 0; i < n; i++) {
    const v = c.from[i] * 3, x = p[i * 3] = P[v], y = p[i * 3 + 1] = P[v + 1], z = p[i * 3 + 2] = P[v + 2]; let a = N[v], b = N[v + 1], d = N[v + 2];
    if (exact) { a = exact(x + e, y, z) - exact(x - e, y, z); b = exact(x, y + e, z) - exact(x, y - e, z); d = exact(x, y, z + e) - exact(x, y, z - e); }
    const l = Math.hypot(a, b, d) || 1; q[i * 3] = a / l; q[i * 3 + 1] = b / l; q[i * 3 + 2] = d / l;
  }
  const o = new THREE.BufferGeometry(); o.setAttribute('position', new THREE.BufferAttribute(p, 3)); o.setAttribute('normal', new THREE.BufferAttribute(q, 3)); o.setIndex(new THREE.BufferAttribute(c.I, 1)); yield; return (finish && finish(o)) || o;
}
/** How far the surface may move [near, from about 14 m, from about 45 m] in metres; a pixel is 2 mm wide at 1 m, 27 mm at 14 m, 86 mm at 45 m. */
const EPS = [0.0008, 0.0042, 0.016];
/** [as fine as possible, coarse] and, for the figures that are drawn (bodylod.js): near, mid, far (lighter: how far is made, for a mesh that has been cut). */
function part(key, h, box, field, finish, { eps = EPS, tag = null, apart = false, keep = false, bend = null } = {}) {
  return once(key, () => {
    const full = (k) => made(function* () { let g = yield* mesher(field, box, h * k); g = finish ? finish(g) || g : g; g.computeBoundingSphere(); return g; }), p = [full(1), full(2.1)];
    p.near = made(function* () { return yield* lean(keep ? yield* ready(p[0]) : yield* mesher(field, box, h), eps[0], { finish, tag, apart, bend, exact: field, e: h * 0.3 }); });
    p.mid = made(function* () { return yield* lean(yield* ready(p[1]), eps[1], { finish, tag, apart, bend }); });
    p.lighter = (g) => lean(g, eps[2], { finish, tag, apart, bend }); p.far = made(function* () { return yield* p.lighter(yield* ready(p.mid)); });
    return p;
  });
}
/** A part that bends with the joints. */
const limb = (key, h, box, field, weigh, girl, o = {}) => part(key, h, box, field, g => skin(g, weigh), { ...o, bend: [weigh, girl] });
const K = (o) => Object.entries(o).filter(e => e[1]).map(e => e.join(':')).join('|');
export const shirtPart = (o) => limb('shirt' + K(o), 0.0125, [-0.62, 0.62, 0.66, 1.36, o.santa ? -0.28 : -0.16, 0.16], shirtField(o), shirtW(o), o.girl);
export const pantsPart = (o) => limb('pants' + K(o), 0.0125, [-0.27, 0.27, 0.065, 0.93, -0.15, 0.17], pantsField(o), legW, o.girl);
export const armsPart = (girl) => limb('arms' + girl, 0.0062, [-0.66, 0.66, 0.74, 1.3, -0.09, 0.07], armField(girl), armW(girl), girl, { eps: [0.0005, 0.0042, 0.015], keep: true });      // (the finest one is there early: the hand that holds food in the first person is cut from it, foodview.js)
export const legsPart = () => limb('legs', 0.0095, [-0.26, 0.26, 0.05, 0.88, -0.1, 0.1], legField, legW, true);
export const socksPart = () => limb('socks', 0.0085, [-0.22, 0.22, 0.05, 0.24, -0.07, 0.08], sockField, legW, true);
export const collarPart = (girl) => part('collar' + girl, 0.0042, [-0.08, 0.08, 0.435, 0.53, -0.1, 0.085], collarField(girl), null, { eps: [0.0005, 0.007, 0.016] });
export const packPart = () => part('pack', 0.0105, [-0.17, 0.17, 0.06, 0.47, 0.08, 0.27], packField);
/** Straps of the backpack; from 14 m on two ribbons on the shirt, made of n pieces each. */
export const strapPart = (o) => once('straps' + K(o), () => {
  const shirt = shirtField(o), ribbon = (n) => made(function* () {
    const pos = [], nor = [], idx = [], e = 0.002, y0 = 1.13 - SPINE_Y;
    for (const s of [-1, 1]) for (let i = 0; i <= n; i++) {      // from the waist in front over the shoulder to the back, seen from the middle of the chest
      const a = -0.92 + (i / n) * 3.05, cy = Math.sin(a), cz = -Math.cos(a);
      for (const w of [-1, 1]) {
        let lo = 0.02, hi = 0.3, x = 0, Y = 0, z = 0; for (let k = 0; k < 16; k++) { const r = (lo + hi) / 2; Y = 1.13 + cy * r; z = cz * r; x = s * (0.078 + 0.03 * sstep(1.2, 1.0, Y)) + w * 0.017; if (shirt(x, Y, z) < 0.009) lo = r; else hi = r; }
        pos.push(x, y0 + cy * lo, z); const q = [shirt(x + e, Y, z) - shirt(x - e, Y, z), shirt(x, Y + e, z) - shirt(x, Y - e, z), shirt(x, Y, z + e) - shirt(x, Y, z - e)], l = Math.hypot(...q) || 1; nor.push(...q.map(v => v / l));
      }
      if (i) { const q = pos.length / 3 - 4; idx.push(q, q + 2, q + 1, q + 1, q + 2, q + 3); }
    }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(nor, 3)); g.setIndex(idx); return g;
  });
  return Object.assign(part('strap' + K(o), 0.0065, [-0.15, 0.15, 0.1, 0.53, -0.16, 0.13], strapField(shirt)), { mid: ribbon(14), far: ribbon(6) });
});
export const hairPart = (style) => part('hair' + style, 0.0052, [-0.115, 0.115, -0.23, 0.235, -0.125, 0.185], hairField(style), null, { eps: [0.0006, 0.0042, 0.015] });
// the face is painted on a flat picture seen from the front. 1 = where something is painted, 2 = the back, which takes plain skin, 0 = between them
const faceZone = (x, y, z) => { const a = Math.abs(x); return z > -0.012 && a < 0.066 ? 2 : z <= -0.012 && a < 0.064 && y > -0.012 && y < 0.112 ? 1 : 0; };
export const headPart = (girl) => part('head' + girl, 0.0038, [-0.11, 0.11, -0.18, 0.215, -0.125, 0.125], headField(girl), (g) => {
  const p = g.attributes.position, uv = new Float32Array(p.count * 2);
  for (let i = 0; i < p.count; i++) { const x = p.getX(i), y = p.getY(i), back = faceZone(x, y, p.getZ(i)) === 2; uv[i * 2] = back ? (x > 0 ? 0.985 : 0.015) : (x + 0.1) / 0.2; uv[i * 2 + 1] = back ? 0.02 : Math.min(0.99, Math.max(0.01, (y + 0.06) / 0.26)); }
  g.setAttribute('uv', new THREE.BufferAttribute(uv, 2));
}, { eps: [0.0003, 0.0036, 0.014], tag: faceZone, apart: true });      // (1 and 2 never share a triangle: the picture would be smeared round the head)
const SOLE = -0.069, shoeShape = () => part('shoeShape', 0.0066, [-0.07, 0.07, -0.1, 0.035, -0.19, 0.09], shoeField, null, { eps: [0.0006, 0.0042, 0.015] });
export const shoePart = (upper, sole) => once(`shoe${upper}${sole}`, () => {
  const a = new THREE.Color(upper), b = new THREE.Color(sole), shape = shoeShape();
  const paint = (from) => made(function* () {   // upper and sole meet in a straight line: the triangles are cut there, corners on the line are doubled
    const g = yield* ready(from), P = g.attributes.position, N = g.attributes.normal, I = g.index, ids = new Map(), pos = [], nor = [], col = [], idx = [];
    /** Corner between i and j (k of the way), once for the upper (0) and once for the sole (1). */
    const corner = (i, j, k, part) => { const id = Math.min(i, j) + '_' + Math.max(i, j) + '_' + part; let n = ids.get(id); if (n === undefined) { ids.set(id, n = pos.length / 3); for (const [A, to] of [[P, pos], [N, nor]]) for (let c = 0; c < 3; c++) to.push(A.getComponent(i, c) + (A.getComponent(j, c) - A.getComponent(i, c)) * k); col.push(...(part ? b : a).toArray()); } return n; };
    for (let i = 0; i < I.count; i += 3) { const t = [I.getX(i), I.getX(i + 1), I.getX(i + 2)], y = t.map(j => P.getY(j) - SOLE); for (const part of [0, 1]) { const f = []; for (let k = 0; k < 3; k++) { const m = (k + 1) % 3; if (y[k] < 0 === !!part) f.push(corner(t[k], t[k], 0, part)); if (y[k] < 0 !== y[m] < 0) f.push(corner(t[k], t[m], y[k] / (y[k] - y[m]), part)); } for (let k = 1; k + 1 < f.length; k++) idx.push(f[0], f[k], f[k + 1]); } }
    const o = new THREE.BufferGeometry(); o.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); o.setAttribute('normal', new THREE.Float32BufferAttribute(nor, 3)); o.setAttribute('color', new THREE.Float32BufferAttribute(col, 3)); o.setIndex(idx); o.computeBoundingSphere(); return o;
  });
  const dye = made(function* () { const g = (yield* ready(shape.far)).clone(), n = g.attributes.position.count, c = a.clone().lerp(b, 0.05); g.setAttribute('color', new THREE.Float32BufferAttribute(Array.from({ length: n }, () => c.toArray()).flat(), 3)); return g; });      // (far away the sole is thinner than a pixel)
  return Object.assign([paint(shape[0]), paint(shape[1])], { near: paint(shape.near), mid: paint(shape.mid), far: dye });
});
/** Santa's beard, moustache and eyebrows (head space). */
export const beardPart = () => part('beard', 0.0058, [-0.11, 0.11, -0.19, 0.14, -0.15, 0.05], (x, y, z) => {
  const a = Math.abs(x); let d = ell(x, y + 0.05, z + 0.062, 0.072, 0.1, 0.048);
  d = smin(d, cap(a, y, z, 0.079, 0.085, -0.012, 0.062, -0.01, -0.045, 0.013, 0.028), 0.03);
  d = smax(d, -ell(x, y - 0.013, z + 0.1, 0.02, 0.008, 0.03), 0.006);
  d = smin(d, cap(a, y, z, 0.007, 0.032, -0.104, 0.046, 0.014, -0.092, 0.0125, 0.005), 0.005);
  d = Math.min(d, cap(a, y, z, 0.016, 0.106, -0.089, 0.048, 0.104, -0.074, 0.0085, 0.005));
  return d + 0.0022 * Math.sin(x * 300 + Math.sin(y * 60) * 1.5) + 0.0012 * Math.sin(x * 520 + y * 90);
});
/** Something closed (a fur hem) that bends with the shirt o. */
export const hemPart = (key, g, o) => once('hem' + key, () => same(g(), shirtW(o), o.girl));
const same = (q, weigh, girl) => { const finish = (x) => skin(x, weigh), g = finish(q), f = () => g; f.ready = true; const p = [f, f], o = { finish, joined: false, bend: [weigh, girl] }; p.near = made(() => lean(g, EPS[0], o)); p.inner = made(() => lean(g, EPS[1], o)); p.mid = made(() => lean(g, EPS[1], { ...o, close: true })); p.far = made(() => lean(g, EPS[2], { ...o, close: true })); return p; };
/** Detailed meshes are made a few milliseconds per frame, so the game never stutters. pumpParts() runs once per frame (main.js); everyFrame: what else hangs on it. */
const queue = new Set(), urgent = new Set(), lists = [urgent, queue], frame = []; let pace = 12;
export const everyFrame = (fn) => frame.push(fn);
export function setPace(ms) { pace = ms; }
export function dropPart(p) { queue.delete(p); urgent.delete(p); }
export function wantPart(p, now = false) { if (p.ready || p.broken || urgent.has(p)) return; if (now) { queue.delete(p); urgent.add(p); } else queue.add(p); }      // (broken: there was an error in it. It is tried once and never counts as made, or a figure without a mesh would stop every picture)
export function pumpParts(budget = pace) {
  for (const f of frame) f(); const until = performance.now() + budget;
  for (const l of lists) for (const p of l) { try { if (!p.step(until)) return queue.size + urgent.size; } catch (e) { console.error(e); } l.delete(p); if (performance.now() > until) return queue.size + urgent.size; }
  return 0;
}
/** Inside the panels of an áo dài (roughly): the trousers of the figures far away must not show through. */
export const panelField = (x, y, z) => { if (y > 0.9 || y < 0.2) return 1; const t = (0.902 - y) / 0.702, h = Math.max(0.8, y), r = 0.019 + t * 0.035, X = look(TORSO.f, h, 1) + r, Z = look(TORSO.f, h, 2) + r; return (Math.hypot(x / X, (z - look(TORSO.f, h, 3)) / Z) - 1) * Math.min(X, Z); };
/** Pleated skirt, or (slit) the two long panels of an áo dài. */
export function skirtPart(o = {}) {
  return once('skirt' + K(o), () => {
    const y0 = 0.902, y1 = o.panel ? 0.2 : 0.475, rows = o.panel ? 22 : 14, cols = 220, T = TORSO.f, pos = [], idx = [];
    const sides = o.panel ? [[Math.PI * 1.1, Math.PI * 1.9], [Math.PI * 0.1, Math.PI * 0.9]] : [[0, Math.PI * 2]];
    for (const [a0, a1] of sides) {
      const base = pos.length / 3, n = o.panel ? 40 : cols;
      for (let r = 0; r <= rows; r++) for (let c = 0; c <= n; c++) {
        const t = r / rows, y = y0 + (y1 - y0) * t, a = a0 + ((a1 - a0) * c) / n, hip = Math.max(0.8, y), grow = o.panel ? 0.019 + t * 0.035 : 0.0075 + Math.pow(t, 1.3) * 0.066;
        const pl = o.panel ? 0.006 * Math.sin(a * 9 + t * 2) * t : 0.0075 * (Math.sin(a * 22) + 0.3 * Math.sin(a * 44 + 1)) * sstep(0.05, 0.6, t), X = look(T, hip, 1) + grow + pl, Z = look(T, hip, 2) + grow + pl;
        pos.push(Math.cos(a) * X, y, Math.sin(a) * Z + look(T, hip, 3));
      }
      for (let r = 0; r < rows; r++) for (let c = 0; c < n; c++) { const q = base + r * (n + 1) + c; idx.push(q, q + 1, q + n + 1, q + 1, q + n + 2, q + n + 1); }
    }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setIndex(idx); g.computeVertexNormals();
    return same(g, (x, y) => { const L = sstep(0.09, -0.09, x), k = sstep(0.84, o.panel ? 0.5 : 0.6, y) * (o.panel ? 0.85 : 0.96), kn = o.panel ? sstep(0.5, 0.3, y) * 0.55 : 0; return [[0, 1 - k], [6, k * L * (1 - kn)], [8, k * (1 - L) * (1 - kn)], [L > 0.5 ? 7 : 9, k * kn]]; }, true);
  });
}
/** Band around the body at height y (world, bind pose) that hugs the clothes: belts, fur trim. Returned in bind space. */
export function bandGeometry(key, field, y, half, thick, { zc = 0, round = true } = {}) {
  return once('band' + key, () => {
    const n = 48, m = 8, pos = [], idx = [];
    for (let i = 0; i <= n; i++) {
      const a = (i / n) * Math.PI * 2, cx = Math.cos(a), cz = Math.sin(a); let lo = 0.02, hi = 0.4;
      for (let k = 0; k < 18; k++) { const r = (lo + hi) / 2; if (field(cx * r, y, zc + cz * r) < 0) lo = r; else hi = r; }
      for (let j = 0; j <= m; j++) { const b = (j / m) * Math.PI * 2, e = round ? 1 : 0.45, u = Math.sign(Math.cos(b)) * Math.pow(Math.abs(Math.cos(b)), e), v = Math.sign(Math.sin(b)) * Math.pow(Math.abs(Math.sin(b)), e), r = lo + u * thick; pos.push(cx * r, y + v * half, zc + cz * r); }
    }
    for (let i = 0; i < n; i++) for (let j = 0; j < m; j++) { const q = i * (m + 1) + j; idx.push(q, q + 1, q + m + 1, q + 1, q + m + 2, q + m + 1); }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setIndex(idx); g.computeVertexNormals(); return g;
  });
}
/** z of the clothes' front surface at (x, y) in bind space. */
export function frontZ(field, x, y) { let lo = 0, hi = -0.4; for (let k = 0; k < 18; k++) { const m = (lo + hi) / 2; if (field(x, y, m) < 0) lo = m; else hi = m; } return lo; }
/** Cloth strip lying on the chest from (x0,y0) to (x1,y1): ties, coat trim, plackets, lanyards. */
export function stripGeometry(key, field, pts, width, lift = 0.004) {
  return once('strip' + key, () => {
    const pos = [], idx = [], n = 16, at = (t) => { const s = t * (pts.length - 1), i = Math.min(pts.length - 2, Math.floor(s)), k = s - i; return pts[i].map((v, q) => v + (pts[i + 1][q] - v) * k); };
    const S = [-1, -0.8]; if (width > 0.1) for (let k = -7; k <= 7; k++) S.push(k / 10); S.push(0.8, 1); const C = S.length;
    for (let i = 0; i <= n; i++) { const [x, y, wk = 1] = at(i / n); for (const s of S) { const X = x + (s * width * wk) / 2; pos.push(X, y, frontZ(field, X, y) - (Math.abs(s) === 1 ? (width > 0.1 ? lift * 0.6 : 0) : lift)); } }
    for (let i = 0; i < n; i++) for (let j = 0; j < C - 1; j++) { const q = i * C + j; idx.push(q, q + 1, q + C, q + 1, q + C + 1, q + C); }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setIndex(idx); g.computeVertexNormals(); return g;
  });
}

// ------------------------------------------------------------------ painted face
/** Colour picture of the face (eyes, brows, lips, blush). closed = blink. */
export function faceTexture(skinHex, girl, { closed = false, old = false, hair = '#16110e' } = {}) {
  return once(`face${skinHex}${girl}${closed}${old}${hair}`, () => {
    const c = document.createElement('canvas'); c.width = c.height = 1024; const g = c.getContext('2d'), base = new THREE.Color(skinHex), css = '#' + base.getHexString();
    g.fillStyle = css; g.fillRect(0, 0, 1024, 1024);
    g.setTransform(1024 / 200, 0, 0, -1024 / 260, 512, 1024 - (60 * 1024) / 260);   // now in millimetres, y up, x = 0 in the middle
    const blob = (x, y, rx, ry, col, a) => { g.save(); g.translate(x, y); g.scale(rx, ry); const q = g.createRadialGradient(0, 0, 0, 0, 0, 1); q.addColorStop(0, col + Math.round(a * 255).toString(16).padStart(2, '0')); q.addColorStop(1, col + '00'); g.fillStyle = q; g.beginPath(); g.arc(0, 0, 1, 0, 7); g.fill(); g.restore(); };
    for (const s of [-1, 1]) { blob(s * 37, 44, 22, 17, '#d9604c', girl ? 0.2 : 0.11); blob(s * 32, 81, 25, 15, '#8a4a30', 0.16); blob(s * 6.5, 41, 3.4, 2.2, '#4a1f14', 0.75); blob(s * 11, 47, 5, 8, '#a85a40', 0.14); }
    blob(0, 50, 9, 8, '#d9604c', 0.13); blob(0, -2, 16, 5, '#8a4a30', 0.18); blob(0, 27, 5, 7, '#8a4a30', 0.1);
    // lips
    const lip = girl ? '#c4545a' : '#b0675c', W = girl ? 20 : 21.5;
    g.lineJoin = 'round'; g.fillStyle = lip; g.globalAlpha = girl ? 0.85 : 0.62;
    g.beginPath(); g.moveTo(-W, 14.5); g.bezierCurveTo(-12, 19, -6, 24, -3, 22.6); g.quadraticCurveTo(0, 21, 3, 22.6); g.bezierCurveTo(6, 24, 12, 19, W, 14.5); g.bezierCurveTo(11, 2.5, -11, 2.5, -W, 14.5); g.fill();
    g.globalAlpha = 1; blob(0, 8.5, 10, 3, '#ffd9d0', 0.35);
    g.strokeStyle = '#5c231f'; g.lineWidth = 0.9; g.beginPath(); g.moveTo(-W - 0.5, 15); g.bezierCurveTo(-10, 12.4, -4, 14.8, 0, 13.6); g.bezierCurveTo(4, 14.8, 10, 12.4, W + 0.5, 15); g.stroke();
    for (const s of [-1, 1]) {
      g.save(); g.translate(s * 31.5, 79.5); g.scale(s, 1);     // x grows outwards
      const H = girl ? 7.2 : 6.1, eye = () => { g.beginPath(); g.moveTo(-14, -2.2); g.bezierCurveTo(-9, H * 0.92, 3, H * 1.16, 14.5, 1.4); g.bezierCurveTo(9, -H * 0.9, -5, -H * 0.95, -14, -2.2); };
      if (closed) { g.strokeStyle = '#2a1712'; g.lineWidth = 1.6; g.beginPath(); g.moveTo(-14, -2); g.bezierCurveTo(-6, -6, 6, -6, 14.5, 0); g.stroke(); }
      else {
        g.save(); eye(); g.clip(); g.fillStyle = '#f3efea'; g.fillRect(-20, -15, 40, 30); blob(-13, -2, 4, 4, '#c8756a', 0.5);
        const ir = girl ? 6.7 : 6.1; let q = g.createRadialGradient(0, 0.4, 1, 0, 0.4, ir); q.addColorStop(0, '#5f3a1f'); q.addColorStop(0.65, '#3d2414'); q.addColorStop(1, '#1a0e08'); g.fillStyle = q; g.beginPath(); g.arc(0, 0.4, ir, 0, 7); g.fill();
        g.fillStyle = '#080504'; g.beginPath(); g.arc(0, 0.4, 2.9, 0, 7); g.fill(); blob(0, 8, 18, 5.5, '#2a1712', 0.55);
        g.fillStyle = '#ffffff'; g.beginPath(); g.arc(s * -2.1, 3, 1.5, 0, 7); g.fill(); g.globalAlpha = 0.5; g.beginPath(); g.arc(s * 2.2, -2, 0.8, 0, 7); g.fill(); g.globalAlpha = 1; g.restore();
        g.strokeStyle = '#1c0f0b'; g.lineCap = 'round'; g.lineWidth = girl ? 1.9 : 1.35; g.beginPath(); g.moveTo(-14, -2.2); g.bezierCurveTo(-9, H * 0.92, 3, H * 1.16, 14.5, 1.4); if (girl) g.lineTo(17, 3); g.stroke();
        g.lineWidth = 0.5; g.globalAlpha = 0.55; g.beginPath(); g.moveTo(14.5, 1.4); g.bezierCurveTo(9, -H * 0.9, -5, -H * 0.95, -13, -2.8); g.stroke(); g.globalAlpha = 1;
        if (girl) { g.lineWidth = 0.55; for (let i = 0; i < 6; i++) { const x = 5 + i * 1.9, y = H * 0.84 * (1 - ((x - 1) / 17) ** 2) + 0.8; g.beginPath(); g.moveTo(x, y); g.quadraticCurveTo(x + 0.8, y + 0.9, x + 1.9, y + 1.3); g.stroke(); } }
        g.strokeStyle = '#7a4432'; g.globalAlpha = 0.6; g.lineWidth = 0.7; g.beginPath(); g.moveTo(-12.5, 1.5); g.bezierCurveTo(-7, H + 2.6, 4, H + 3.8, 14, 4.4); g.stroke(); g.globalAlpha = 1;
      }
      // eyebrow: many short hairs
      g.strokeStyle = old ? '#b9b7b0' : hair; g.lineWidth = girl ? 0.7 : 1.0; g.globalAlpha = 0.72;
      for (let i = 0; i < 46; i++) { const t = i / 45, x = -13 + t * 30, y = 18.5 + Math.sin(t * 2.5 + 0.15) * 4.2 - (t > 0.75 ? (t - 0.75) * 9 : 0), w = (girl ? 1.5 : 2.5) * (1 - t * 0.6); g.beginPath(); g.moveTo(x - 1, y - w); g.lineTo(x + 2.4, y + w * 0.9); g.stroke(); }
      g.globalAlpha = 1;
      if (old) { g.strokeStyle = '#8a5038'; g.globalAlpha = 0.4; g.lineWidth = 0.7; for (const k of [-3, 0, 3]) { g.beginPath(); g.moveTo(17, 1 + k * 0.4); g.lineTo(23, 1 + k * 1.3); g.stroke(); } g.beginPath(); g.moveTo(-11, -9); g.quadraticCurveTo(0, -14, 11, -8); g.stroke(); g.beginPath(); g.moveTo(-17, -36); g.quadraticCurveTo(-8, -46, -6, -58); g.stroke(); g.globalAlpha = 1; }
      g.restore();
    }
    g.setTransform(1, 0, 0, 1, 0, 0); g.fillStyle = '#ffffff'; g.fillRect(0, 0, 48, 48);      // a white corner for everything that is no face: a whole figure shares this picture (WHITE in bodylod.js)
    const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; return t;
  });
}
