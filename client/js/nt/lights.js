// The traffic lights of the crossroads at the hospital: four grey masts with a long arm over the lanes (three lamps in a row with the seconds beside them, a second set lower
// on the mast), and the little red and green men at the zebra crossings. Posts, arms and stop lines: SIGNALS in plan.js. The faces look against the way the drivers come.
// What they show hangs on the clock alone, so everybody sees the same; jtraffic.js (vehicles) and police.js (red light) ask the same functions.
import * as THREE from 'three';
import { SIGNALS, ZEBRAS, FORK, J0, GARDEN_H } from './plan.js';
import { ORIGIN, KX, KY, enToWorld, worldToEN } from '../geo.js';
import { Mesher, lin } from '../townkit.js';
import { canvas } from '../landkit.js';

export const WORDS = [];

// ------------------------------------------------------------------ plan J ↔ world
const E0 = (J0.lon - ORIGIN.lon) * KX, N0 = (J0.lat - ORIGIN.lat) * KY;
/** (u, v) of plan J → world [x, z], and back. */
export const toWorld = (u, v) => enToWorld(E0 + u, N0 - v);
export const toPlan = (x, z) => { const [e, n] = worldToEN(x, z); return [e - E0, N0 - n]; };

// ------------------------------------------------------------------ the cycle: phase 1 = Phố Tùng Thiện and QL21A, phase 2 = Phố Chùa Thông and Phố Thanh Vị
export const GREEN = 25, YELLOW = 3, CYCLE = 60;      // seconds; 2 s in which all are red end each half
const HALF = CYCLE / 2, GROUP = { S: 0, NW: 0, NE: 1, SW: 1, C1: 0, C2: 0, C3: 1 }, now = () => Date.now() / 1000;
const since = (id, t) => (((t - GROUP[id] * HALF) % CYCLE) + CYCLE) % CYCLE;
/** What the drivers of an approach see: c = 'g' green, 'y' yellow, 'r' red; left = seconds until it changes. */
export function state(id, t = now()) { const s = since(id, t); return s < GREEN ? { c: 'g', left: GREEN - s } : s < GREEN + YELLOW ? { c: 'y', left: GREEN + YELLOW - s } : { c: 'r', left: CYCLE - s }; }
/** What people see who want to cross that arm on foot (its drivers wait then): 'g' go, 'b' the green man blinks: do not start any more, 'r' wait. */
export function walk(id, t = now()) { const s = since(id, t), a = HALF, b = HALF + GREEN; return s >= a && s < b - 5 ? { c: 'g', left: b - 5 - s } : s >= b - 5 && s < b ? { c: 'b', left: b - s } : { c: 'r', left: (s < a ? a : a + CYCLE) - s }; }

// ------------------------------------------------------------------ riding through at red (police.js)
const LINE = [...SIGNALS, ...FORK.signals].map(({ id, from, stop: [a, b] }) => { const l = Math.hypot(b[0] - a[0], b[1] - a[1]), e = [(b[0] - a[0]) / l, (b[1] - a[1]) / l], n = [-e[1], e[0]], k = n[0] * from[0] + n[1] * from[1] < 0 ? -1 : 1; return { id, a, e, l, n: [n[0] * k, n[1] * k] }; });
/** The approach whose stop line somebody crossed between the two world positions, in the direction of its drivers, or null. */
export function crossed(prev, pos) {
  if (Math.hypot(pos.x - prev.x, pos.z - prev.z) > 8) return null;      // a jump, not a ride
  const p = toPlan(prev.x, prev.z), q = toPlan(pos.x, pos.z);
  for (const L of LINE) {
    const d0 = (p[0] - L.a[0]) * L.n[0] + (p[1] - L.a[1]) * L.n[1], d1 = (q[0] - L.a[0]) * L.n[0] + (q[1] - L.a[1]) * L.n[1]; if (d0 > 0 || d1 <= 0) continue;
    const t = d0 / (d0 - d1), s = (p[0] + (q[0] - p[0]) * t - L.a[0]) * L.e[0] + (p[1] + (q[1] - p[1]) * t - L.a[1]) * L.e[1]; if (s > -0.2 && s < L.l + 0.9) return L.id;      // up to the kerb on the right
  }
  return null;
}
/** Has the player just ridden over a stop line although it is red there? prev, pos: { x, z } in the world. */
export function redLight(prev, pos, player, t = now()) { if (!player?.bike || !prev) return false; const id = crossed(prev, pos); return !!id && state(id, t).c === 'r'; }

// ------------------------------------------------------------------ pictures
const LENS = 0.15, HALO = 2.1;      // radius of a lamp; the shine round it reaches that many times as far
/** White light on nothing, tinted by the materials: lamp made of many small diodes with its shine, standing man, walking man. */
const glowPicture = () => canvas(1024, 256, (g) => {
  const dots = (x, y, r, step, inside) => { g.fillStyle = 'rgba(255,255,255,1)'; for (let j = -40; j <= 40; j++) for (let i = -40; i <= 40; i++) { const a = x + (i + (j % 2) * 0.5) * step, b = y + j * step * 0.87; if (inside(a, b)) { g.beginPath(); g.arc(a, b, r, 0, 7); g.fill(); } } };
  const R = 128 / HALO, h = g.createRadialGradient(128, 128, R * 0.9, 128, 128, 126); h.addColorStop(0, 'rgba(255,255,255,0.17)'); h.addColorStop(0.35, 'rgba(255,255,255,0.06)'); h.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = h; g.fillRect(0, 0, 256, 256);
  g.fillStyle = 'rgba(255,255,255,0.6)'; g.beginPath(); g.arc(128, 128, R * 0.96, 0, 7); g.fill(); dots(128, 128, 2.9, 8.6, (a, b) => Math.hypot(a - 128, b - 128) < R * 0.9);
  // the two men: thick limbs with round ends
  const man = (x0, limbs) => { g.lineCap = 'round'; g.lineJoin = 'round'; g.strokeStyle = g.fillStyle = 'rgba(255,255,255,0.95)'; g.beginPath(); g.arc(x0 + limbs.head[0], limbs.head[1], 21, 0, 7); g.fill(); for (const [w, ...p] of limbs.lines) { g.lineWidth = w; g.beginPath(); p.forEach(([x, y], i) => (i ? g.lineTo(x0 + x, y) : g.moveTo(x0 + x, y))); g.stroke(); } };
  man(256, { head: [128, 42], lines: [[44, [128, 92], [128, 140]], [17, [98, 84], [92, 146]], [17, [158, 84], [164, 146]], [21, [116, 150], [114, 226]], [21, [140, 150], [142, 226]]] });
  man(512, { head: [136, 40], lines: [[36, [132, 90], [124, 136]], [16, [122, 82], [90, 108], [82, 140]], [16, [142, 84], [164, 116], [186, 126]], [21, [122, 142], [104, 182], [74, 222]], [21, [130, 142], [156, 178], [164, 226]]] });
});
const CELL = (i) => [i / 4 + 0.002, 0.004, (i + 1) / 4 - 0.002, 0.996];
/** Two figures made of seven bars each; the bars that are off can still be seen a little. */
const BARS = ['1110111', '0010010', '1011101', '1011011', '0111010', '1101011', '1101111', '1010010', '1111111', '1111011'];
function figures(g, x0, n, hex, dim) {
  g.fillStyle = '#0a0b0c'; g.fillRect(x0, 0, 128, 128); const W = 38, H = 41, T = 11;
  [...String(Math.min(99, n)).padStart(2, ' ')].forEach((ch, i) => {
    const x = x0 + 13 + i * 64, y = 17, on = BARS[ch] || '0000000', bar = (k, a, b, flat) => { g.fillStyle = on[k] === '1' ? hex : dim; const c = T / 2; g.beginPath(); for (const [p, q] of flat ? [[2, 0], [2 + c, -c], [W - 2 - c, -c], [W - 2, 0], [W - 2 - c, c], [2 + c, c]] : [[0, 2], [c, 2 + c], [c, H + 3 - c], [0, H + 3], [-c, H + 3 - c], [-c, 2 + c]]) g.lineTo(a + p, b + q); g.closePath(); g.fill(); };
    const y1 = y + H + 5, y2 = y1 + H + 5; bar(0, x, y, 1); bar(1, x, y, 0); bar(2, x + W, y, 0); bar(3, x, y1, 1); bar(4, x, y1, 0); bar(5, x + W, y1, 0); bar(6, x, y2, 1);
  });
}
const HEX = { r: ['#ff3322', '#250a08'], y: ['#ffc020', '#241a07'], g: ['#2dffa0', '#07221a'] };

// ------------------------------------------------------------------ what is built
const STEEL = '#a9afb3', DARK = '#1d1f22', BOARD = '#121315', RIM = '#f0f1ee', GLASS = { r: '#4a0f0c', y: '#4a330a', g: '#0c3a26' };
/** The frame of something that is looked at by people who move in the direction d: a = to their left, b = away from them, so its face looks to −b. */
const facing = (k, u, v, d) => k.sub(u, v, d[1], -d[0]);
/** Thin curved sheet that is seen from both sides: P(s, t) → [a, b, y], N(s, t) → direction. */
function sheet(K, P, N, nu, nv, col) {
  const m = K.m('plain'), c = lin(col), at = (i, j, k) => { const p = P(i / nu, j / nv), n = N(i / nu, j / nv), d = K.dir(n[0], n[1]); return [K.X(...p), [d[0] * k, n[2] * k, d[1] * k]]; }, sub = (p, q) => p.map((x, i) => x - q[i]);
  for (let j = 0; j < nv; j++) for (let i = 0; i < nu; i++) for (const k of [1, -1]) {
    const q = [at(i, j, k), at(i + 1, j, k), at(i + 1, j + 1, k), at(i, j + 1, k)], e = sub(q[1][0], q[0][0]), f = sub(q[3][0], q[0][0]), out = (e[1] * f[2] - e[2] * f[1]) * q[0][1][0] + (e[2] * f[0] - e[0] * f[2]) * q[0][1][1] + (e[0] * f[1] - e[1] * f[0]) * q[0][1][2] > 0;
    for (const w of out ? [0, 1, 2, 0, 2, 3] : [0, 2, 1, 0, 3, 2]) m.vert(q[w][0], q[w][1], [0, 0], c);
  }
}
/** One lamp at (a, y) on a board whose front is at b = f: dark glass, ring, hood; the light itself goes into the mesh `lit`. */
function lamp(K, lit, a, y, f, c) {
  const N = K.dir(0, -1), T = Math.PI * 2, R = LENS;
  K.m('plain').grid((s, t) => K.X(a + Math.cos(s * T) * R * t, f - 0.016 - 0.03 * (1 - t * t), y + Math.sin(s * T) * R * t), 16, 3, { face: [N[0], 0, N[1]], col: lin(GLASS[c]) });
  K.m('plain').grid((s, t) => { const r = R + 0.022 * t; return K.X(a + Math.cos(s * T) * r, f - 0.03 + 0.03 * t, y + Math.sin(s * T) * r); }, 16, 1, { face: [N[0], 0, N[1]], col: lin('#2b2d30') });
  const A = (s) => -0.75 + s * (Math.PI + 1.5), r = R + 0.014, deep = (s) => 0.1 + 0.17 * Math.max(0, Math.sin(A(s))) ** 0.7;      // open below, deepest above
  sheet(K, (s, t) => [a + Math.cos(A(s)) * r, f - 0.004 - deep(s) * t, y + Math.sin(A(s)) * r], (s) => [Math.cos(A(s)), 0, Math.sin(A(s))], 14, 1, DARK);
  const h = LENS * HALO; K.sheet(lit, [a - h, f - 0.052], [a + h, f - 0.052], y - h, y + h, [0, -1], CELL(0));
}
/** Board with a white rim, and the box of the lamps behind it. */
function board(K, a0, a1, y0, y1, f) { K.box(a0, a1, f + 0.006, f + 0.018, y0, y1, RIM, { under: 1 }); K.box(a0 + 0.035, a1 - 0.035, f, f + 0.006, y0 + 0.035, y1 - 0.035, BOARD, { under: 1 }); K.box(a0 + 0.12, a1 - 0.12, f + 0.018, f + 0.15, y0 + 0.1, y1 - 0.1, DARK, { under: 1 }); }
/** The seconds: a flat box with a small hood. */
function seconds(K, num, a, y, f, group) {
  const s = 0.19; K.box(a - s - 0.025, a + s + 0.025, f - 0.035, f, y - s - 0.025, y + s + 0.025, DARK, { under: 1 }); K.box(a - s - 0.03, a + s + 0.03, f - 0.13, f - 0.035, y + s + 0.012, y + s + 0.026, DARK, { under: 1 });
  K.sheet(num, [a - s, f - 0.038], [a + s, f - 0.038], y - s, y + s, [0, -1], [group / 2 + 0.004, 0.008, group / 2 + 0.496, 0.992]);
}
/** The two men in their box, seen by people who come in the direction d. */
function men(k, W, u, v, d, y, off) {
  const K = facing(k, u, v, d), f = -off - 0.17; K.box(-0.17, 0.17, f, f + 0.16, y, y + 0.66, DARK, { under: 1 }); K.box(-0.03, 0.03, f + 0.16, -off + 0.03, y + 0.12, y + 0.17, STEEL, { under: 1 }); K.box(-0.03, 0.03, f + 0.16, -off + 0.03, y + 0.49, y + 0.54, STEEL, { under: 1 });
  for (const [i, c] of [[1, 'r'], [0, 'g']]) {
    const m = y + 0.175 + i * 0.31, s = 0.13; K.sheet(K.m('plain'), [-s, f - 0.006], [s, f - 0.006], m - s, m + s, [0, -1], null, i ? '#2a0b09' : '#0a241a');
    for (const q of [-1, 1]) K.box(q * s - 0.008, q * s + 0.008, f - 0.12, f, m - s * 0.4, m + s + 0.012, DARK, { under: 1 }); K.box(-s - 0.008, s + 0.008, f - 0.15, f, m + s + 0.004, m + s + 0.018, DARK, { under: 1 });
    K.sheet(W[c], [-s + 0.012, f - 0.014], [s - 0.012, f - 0.014], m - s + 0.012, m + s - 0.012, [0, -1], CELL(i ? 1 : 2));
  }
}
/** Steel foot with four bolts on a small concrete block. */
function foot(K, y, r, s) { K.block('stone', -s, s, -s, s, 0, y + 0.07, { col: '#c4c0b4' }); K.box(-s * 0.72, s * 0.72, -s * 0.72, s * 0.72, y + 0.07, y + 0.09, '#8e9498'); for (const a of [-1, 1]) for (const b of [-1, 1]) K.lathe('plain', a * s * 0.54, b * s * 0.54, y + 0.09, [[0.022, 0], [0.022, 0.035], [0.012, 0.035], [0.012, 0.07], [0, 0.07]], { col: '#6f7579', n: 6, flat: true }); K.lathe('plain', 0, 0, y + 0.09, [[r * 1.22, 0], [r * 1.18, 0.05], [r, 0.07]], { col: '#8e9498', n: 12 }); }

/** The crossroads at the hospital, and the fork at Phố Cầu Trì with its stop lines and the zebra crossings that were missing there. */
const MAIN = { signals: SIGNALS, mid: [-14, 0], men: [['NE', 'NE', [27, -11.15], 1, ...ZEBRAS[0]], ['SW', 'SW', [-61.2, 15.3], 1, ZEBRAS[1][1], ZEBRAS[1][0]], ['S', 'S', [-24.3, 38.9], 1, ZEBRAS[3][1], ZEBRAS[2][0]]] };
export default function lights(k) { build(k, MAIN); }
export function fork(k) {
  const bar = (a, b, w) => { const l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1, n = [-(b[1] - a[1]) / l * w / 2, (b[0] - a[0]) / l * w / 2], W = (p, s) => { const q = k.p(p[0] + n[0] * s, p[1] + n[1] * s); return [q[0], 0.043, q[1]]; }; k.S.paint.quad(W(a, 1), W(b, 1), W(b, -1), W(a, -1), null, [0.95, 0.95, 0.92], [0, 1, 0]); };
  for (const s of FORK.signals) bar(...s.stop, 0.36); for (const [a, b] of FORK.zebras) { const l = Math.hypot(b[0] - a[0], b[1] - a[1]), d = [(b[0] - a[0]) / l, (b[1] - a[1]) / l]; for (let s = 0.25; s < l; s += 1) { const p = [a[0] + d[0] * s, a[1] + d[1] * s]; bar([p[0] - d[1] * 1.5, p[1] + d[0] * 1.5], [p[0] + d[1] * 1.5, p[1] - d[0] * 1.5], 0.5); } }
  build(k, FORK);
}
function build(k, set) {
  const L = [0, 1].map(() => ({ r: new Mesher(), y: new Mesher(), g: new Mesher() })), W = [0, 1].map(() => ({ r: new Mesher(), g: new Mesher() })), num = new Mesher();

  for (const { id, post, arm, from } of set.signals) {
    const group = GROUP[id], y0 = id === 'SW' ? GARDEN_H : 0.02, len = Math.hypot(arm[0] - post[0], arm[1] - post[1]), l = Math.hypot(...from), d = [from[0] / l, from[1] / l], lit = L[group];
    const A = k.sub(post[0], post[1], (arm[0] - post[0]) / len, (arm[1] - post[1]) / len), H = 6.25, Y = (a) => 5.52 + 0.3 * (a / len);      // height of the arm's middle: it rises a little
    foot(A, y0, 0.13, 0.3); A.lathe('plain', 0, 0, y0 + 0.09, [[0.13, 0], [0.09, H - 0.1], [0.07, H - 0.06], [0, H - 0.03]], { col: STEEL, n: 14 }); A.wall(-0.17, 0.17, -0.17, 0.17, 0, H);
    A.box(-0.07, 0.07, 0.105, 0.128, y0 + 0.55, y0 + 0.92, '#8f959a', { under: 1 }); A.box(0.035, 0.05, 0.126, 0.136, y0 + 0.7, y0 + 0.76, '#4b4f53', { under: 1 });      // little door for the cables
    // the arm with its flange and a stay
    A.box(0.085, 0.115, -0.13, 0.13, Y(0) - 0.15, Y(0) + 0.15, '#8e9498', { under: 1 }); A.box(0.115, 0.14, -0.13, 0.13, Y(0) - 0.15, Y(0) + 0.15, STEEL, { under: 1 }); A.tube('plain', [[0.12, 0, Y(0.12)], [len * 0.5, 0, Y(len * 0.5)], [len + 0.95, 0, Y(len + 0.95)]], 0.078, { col: STEEL, n: 10, size: (t) => 1 - 0.42 * t }); A.lathe('plain', len + 0.95, 0, Y(len + 0.95) - 0.045, [[0, 0], [0.045, 0.02], [0.045, 0.07], [0, 0.09]], { col: '#8e9498', n: 8 });
    A.tube('plain', [[0.09, 0, H - 0.12], [len * 0.42, 0, Y(len * 0.42) + 0.06]], 0.018, { col: STEEL, n: 6, size: () => 1 });
    // the row of lamps at its end: seconds, red, yellow, green, as the drivers see them from left to right
    const B = facing(k, arm[0], arm[1], d), y = Y(len) - 0.02, f = -0.27, at = (r) => -r;      // a runs to the drivers' left
    board(B, -0.97, 0.97, y - 0.32, y + 0.32, f); seconds(B, num, at(-0.68), y, f, group); [['r', -0.2], ['y', 0.22], ['g', 0.64]].forEach(([c, r]) => lamp(B, lit[c], at(r), y, f, c));
    for (const a of [-0.55, 0.55]) { B.box(a - 0.035, a + 0.035, f + 0.15, 0.09, y - 0.09, y - 0.05, '#8e9498', { under: 1 }); B.box(a - 0.035, a + 0.035, f + 0.15, 0.09, y + 0.07, y + 0.11, '#8e9498', { under: 1 }); B.box(a - 0.035, a + 0.035, 0.08, 0.1, y - 0.09, y + 0.11, '#8e9498', { under: 1 }); }
    // the second set on the mast
    const C = facing(k, post[0], post[1], d), g = -0.34; board(C, -0.27, 0.27, 2.72, 4.36, g); [['r', 4.12], ['y', 3.73], ['g', 3.34]].forEach(([c, h]) => lamp(C, lit[c], 0, h, g, c)); seconds(C, num, 0, 2.965, g, group);
    for (const h of [2.95, 4.0]) { C.box(-0.05, 0.05, g + 0.15, -0.09, h, h + 0.05, '#8e9498', { under: 1 }); C.lathe('plain', 0, 0, h - 0.01, [[0.135, 0], [0.135, 0.07]], { col: '#8e9498', n: 12 }); }
  }

  // ---- the men at both ends of the crossings: each box looks across the street to those who wait on the other side; where a mast stands, it carries the box
  const M = Object.fromEntries(set.signals.map(s => [s.id, s.post]));
  for (const [id, at, q, pole, a = M[at], b = q] of set.men) {      // a, b: end at the mast, far end
    const l = Math.hypot(b[0] - a[0], b[1] - a[1]), d = [(b[0] - a[0]) / l, (b[1] - a[1]) / l], G = W[GROUP[id]], y0 = id === 'S' ? GARDEN_H : 0.02;
    men(k, G, M[at][0], M[at][1], [-d[0], -d[1]], 1.98, 0.13); if (!pole) { men(k, G, q[0], q[1], d, 1.98, 0.13); continue; }
    const K = k.sub(q[0], q[1], d[0], d[1]); foot(K, y0, 0.055, 0.16); K.lathe('plain', 0, 0, y0 + 0.09, [[0.055, 0], [0.048, 2.75], [0.03, 2.8], [0, 2.81]], { col: STEEL, n: 10 }); K.wall(-0.07, 0.07, -0.07, 0.07, 0, 2.8); men(k, G, q[0], q[1], d, 2.1, 0.05);
  }

  // ---- light: one mesh for each colour of each phase, shown or not; nothing is ever rebuilt
  const { root, town } = k.ctx, map = glowPicture(), glow = (r, g, b) => { const m = new THREE.MeshBasicMaterial({ map, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, fog: false, name: 'ntSignal' }); m.color.setRGB(r, g, b); town.own.push(m); return m; };
  const MAT = { r: glow(2.6, 0.13, 0.07), y: glow(2.3, 1.15, 0.12), g: glow(0.1, 2, 0.85) };
  const mesh = (m, mat) => { const o = m.build(mat, { cast: false, receive: false }); o.visible = false; o.onBeforeRender = (R, S, C, geo, q) => { if (q !== mat) geo.setDrawRange(0, 0); }; o.onAfterRender = (R, S, C, geo, q) => { if (q !== mat) geo.setDrawRange(0, Infinity); }; root.add(o); return o; };      // (light is no solid thing: left out where the scene is drawn with another material)
  const lampOf = L.map(q => ({ r: mesh(q.r, MAT.r), y: mesh(q.y, MAT.y), g: mesh(q.g, MAT.g) })), manOf = W.map(q => ({ r: mesh(q.r, MAT.r), g: mesh(q.g, MAT.g) }));
  let pen = null; const face = canvas(256, 128, (g) => { pen = g; g.fillStyle = '#0a0b0c'; g.fillRect(0, 0, 256, 128); }), figuresMat = new THREE.MeshBasicMaterial({ map: face, name: 'ntSeconds' }); figuresMat.color.setScalar(1.5); town.own.push(figuresMat); root.add(num.build(figuresMat, { cast: false, receive: false }));

  const mid = k.p(...set.mid), was = ['', ''], man = ['', '']; let shown = '', fade = 1;
  /** About eight times a second (nt/stage.js): p = where the player is. */
  const tick = (p, t = now()) => {
    const d = Math.hypot(p.x - mid[0], p.z - mid[1]), s = [state('S', t), state('NE', t)], w = [walk('S', t), walk('NE', t)];
    for (const i of [0, 1]) {
      if (s[i].c !== was[i]) { was[i] = s[i].c; for (const c in lampOf[i]) lampOf[i][c].visible = c === was[i]; }
      const m = w[i].c === 'b' ? (t % 1 < 0.55 ? 'g' : '-') : w[i].c; if (m !== man[i]) { man[i] = m; for (const c in manOf[i]) manOf[i][c].visible = c === m; }
    }
    if (d < 150 || !shown) { const n = s.map(q => q.c + Math.ceil(q.left)).join(); if (n !== shown) { shown = n; s.forEach((q, i) => figures(pen, i * 128, Math.ceil(q.left), ...HEX[q.c])); face.needsUpdate = true; } }
    const o = Math.max(0.15, Math.min(1, (420 - d) / 260)); if (Math.abs(o - fade) > 0.03) { fade = o; for (const c in MAT) MAT[c].opacity = o; }      // the haze takes them, too
  };
  tick({ x: mid[0], z: mid[1] }); (town.ticks ||= []).push(tick);
}
