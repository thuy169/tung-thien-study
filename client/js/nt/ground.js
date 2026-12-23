// The open crossroads itself: one wide sheet of asphalt with its painted lines, the lane to the right behind its concrete blocks, planted strips, the triangular
// garden with the round bed, flags and boards, trees and lamps. Plan J of plan.js (u = metres east, v = metres south); the look follows Street View (May 2026), nothing is copied.
import { ASPHALT, GARDEN, BED, BOARD, BARRIER, SLIP, MEDIANS, ZEBRAS, STOPS, HATCH, KEEPCLEAR, LINES } from './plan.js';
import { lin } from '../townkit.js';

export const WORDS = [
  ['AN TOÀN GIAO THÔNG – HẠNH PHÚC CỦA MỌI NHÀ', '#c4231c', '#ffe45c'], ['SƠN TÂY XANH – SẠCH – ĐẸP – VĂN MINH', '#c4231c', '#ffe45c'], ['CHẤP HÀNH TÍN HIỆU ĐÈN GIAO THÔNG', '#1c5fb0', '#ffffff'], ['GIỮ GÌN VỆ SINH MÔI TRƯỜNG', '#2c7d3a', '#ffffff'],
];
const WHITE = [0.95, 0.95, 0.92], YELLOW = [0.93, 0.76, 0.3], Y = 0.043;
const len = (a, b) => Math.hypot(b[0] - a[0], b[1] - a[1]), mix = (a, b, t) => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t], inside = (p, r) => { let c = false; for (let i = 0, j = r.length - 1; i < r.length; j = i++) { const a = r[i], b = r[j]; if ((a[1] > p[1]) !== (b[1] > p[1]) && p[0] < (b[0] - a[0]) * (p[1] - a[1]) / (b[1] - a[1]) + a[0]) c = !c; } return c; };
/** Points every `step` metres along a line: fn(point, direction, metres from its start). */
const along = (line, step, fn, first = step / 2) => { let s = 0, next = first; for (let i = 1; i < line.length; i++) { const a = line[i - 1], b = line[i], L = len(a, b), d = [(b[0] - a[0]) / L, (b[1] - a[1]) / L]; for (; next <= s + L; next += step) fn([a[0] + d[0] * (next - s), a[1] + d[1] * (next - s)], d, next); s += L; } return s; };

export default function ground(k) {
  const paint = k.S.paint, W = (p) => { const w = k.p(...p); return [w[0], Y, w[1]]; }, bar = (a, b, w, col = WHITE) => { const L = len(a, b) || 1, n = [-(b[1] - a[1]) / L * w / 2, (b[0] - a[0]) / L * w / 2]; paint.quad(W([a[0] + n[0], a[1] + n[1]]), W([b[0] + n[0], b[1] + n[1]]), W([b[0] - n[0], b[1] - n[1]]), W([a[0] - n[0], a[1] - n[1]]), null, col, [0, 1, 0]); };

  // ---- pavement beside the asphalt, the asphalt, its kerb
  k.S.pave.ribbon([...ASPHALT, ASPHALT[0]].map(p => k.p(...p)), 10.4, 0.0205, [1, 0.98, 0.95], 3);
  k.ground('asphalt', ASPHALT, 0.0322, '#ffffff', [GARDEN]);
  const mouth = (p) => p[0] > 11 && p[0] < 21 && p[1] > 15.6 && p[1] < 34;      // the drive of the hospital
  ASPHALT.forEach((a, i) => { const b = ASPHALT[(i + 1) % ASPHALT.length]; if ((a[1] > 171 && b[1] > 171) || (i === 17) || (a[0] < -38 && b[0] < -27 && a[1] < -42 && b[1] < -51) || (a[0] > 97 && b[0] > 97)) return; const n = Math.max(1, Math.round(len(a, b) / 3)); for (let j = 0; j < n; j++) { const p = mix(a, b, j / n), q = mix(a, b, (j + 1) / n); if (!mouth(mix(p, q, 0.5))) k.sweep('stone', [[...p, 0.02], [...q, 0.02]], 0.24, 0.11, { col: '#d9d5c8', caps: false }); } });

  // ---- paint: zebra crossings, stop lines, striped triangle, "keep clear", lanes, arrows
  for (const [a, b] of ZEBRAS) { const L = len(a, b), d = [(b[0] - a[0]) / L, (b[1] - a[1]) / L]; for (let s = 0.25; s < L; s += 1) { const p = [a[0] + d[0] * s, a[1] + d[1] * s]; bar([p[0] - d[1] * 1.7, p[1] + d[0] * 1.7], [p[0] + d[1] * 1.7, p[1] - d[0] * 1.7], 0.5); } }
  for (const s of Object.values(STOPS)) bar(s[0], s[1], 0.36);
  { const [a, b, c] = HATCH; for (const [p, q] of [[a, b], [b, c], [c, a]]) bar(p, q, 0.22); for (let t = 0.1; t < 0.99; t += 0.075) bar(mix(a, b, t), mix(a, c, t), 0.34); }
  { const [a, b, c, d] = KEEPCLEAR; for (const [p, q] of [[a, b], [b, c], [c, d], [d, a]]) bar(p, q, 0.14, YELLOW); for (let t = 0.1; t < 1; t += 0.13) { bar(mix(a, b, t), mix(d, c, Math.min(1, t + 0.3)), 0.12, YELLOW); bar(mix(a, b, t), mix(d, c, Math.max(0, t - 0.3)), 0.12, YELLOW); } }
  const arrow = (p, d, turn = 0) => { const n = [-d[1], d[0]], at = (f, s) => [p[0] + d[0] * f + n[0] * s, p[1] + d[1] * f + n[1] * s], tri = (q, w) => { const e = [-w[1], w[0]], P = (f, s) => W([q[0] + w[0] * f + e[0] * s, q[1] + w[1] * f + e[1] * s]); paint.tri(P(0, 0.42), P(0, -0.42), P(1.2, 0), [0, 0], [1, 0], [1, 1], WHITE, [0, 1, 0]); }; bar(at(-2, 0), at(turn ? 0.4 : 1, 0), 0.16); if (turn) { bar(at(0.4, 0), at(0.4, turn * 0.8), 0.16); tri(at(0.4, turn * 0.7), [n[0] * turn, n[1] * turn]); } else tri(at(1, 0), d); };
  const clear = (p) => (p[0] > -42 && p[0] < 24 && p[1] > -34 && p[1] < 32) && !(p[0] > 12 + (18 - p[1]) * 0.55);      // the open middle: no lines there
  for (const [name, w, one, line] of LINES) {
    if (!one || !name) { if (name === 'Thanh Vị') continue; if (name) along(line, 6, (p, d) => bar([p[0] - d[0] * 1.5, p[1] - d[1] * 1.5], [p[0] + d[0] * 1.5, p[1] + d[1] * 1.5], 0.15, YELLOW)); continue; }
    const slip = line === SLIP, n = slip ? 1 : Math.max(2, Math.round(w / 3.4)); for (let j = 1; j < n; j++) { const o = -w / 2 + w * j / n; along(line, 7, (p, d) => { const q = [p[0] - d[1] * o, p[1] + d[0] * o]; if (!clear(q) && !inside(q, GARDEN)) bar([q[0] - d[0] * 1.5, q[1] - d[1] * 1.5], [q[0] + d[0] * 1.5, q[1] + d[1] * 1.5], 0.15); }); }
    if (slip) along(line, 26, (p, d) => arrow(p, d), 10);
  }
  for (const [s, turn] of [[STOPS.S, 0], [STOPS.SW, 0], [STOPS.NW, 0], [STOPS.NE, 0]]) { const L = len(...s), e = [(s[1][0] - s[0][0]) / L, (s[1][1] - s[0][1]) / L], d = [e[1], -e[0]]; for (const [t, k2] of [[0.27, -1], [0.75, turn]]) arrow([s[0][0] + e[0] * L * t - d[0] * 7, s[0][1] + e[1] * L * t - d[1] * 7], d, k2); }

  // ---- concrete blocks between the crossroads and the lane to the right: red and white foot, blue boards with a white arrow; the post with black and yellow chevrons at the head
  const gap = (p) => len(p, [3.3, 32.6]) < 2.3 || len(p, [25.1, -7.7]) < 2.4;      // where people walk across
  along(BARRIER, 1.34, (p, d, s) => {
    if (gap(p)) return; const K = k.sub(p[0], p[1], d[0], d[1]), i = Math.round(s / 1.34); K.block('stone', -0.62, 0.62, -0.22, 0.22, 0.02, 0.26, { col: i % 2 ? '#c8322a' : '#f0eee6' }); K.block('stone', -0.62, 0.62, -0.15, 0.15, 0.26, 0.78, { col: '#d8d4c8' }); K.wall(-0.67, 0.67, -0.22, 0.22, 0, 1.25);
    if (i % 5 === 2) { K.box(-0.03, 0.03, -0.03, 0.03, 0.78, 1.1, '#9aa0a4'); K.box(-0.36, 0.36, -0.03, 0.03, 1.1, 1.72, '#1d5fc0'); for (const f of [-1, 1]) { const m = k.ctx.plain, X = (a, y) => K.X(a, f * 0.036, y), N = K.dir(0, f); m.quad(X(-0.22, 1.36), X(0.02, 1.36), X(0.02, 1.46), X(-0.22, 1.46), null, lin('#ffffff'), [N[0], 0, N[1]]); m.tri(X(0.02, 1.24), X(0.02, 1.58), X(0.26, 1.41), [0, 0], [1, 0], [0, 1], lin('#ffffff'), [N[0], 0, N[1]]); } }
  });
  { const a = BARRIER[0], K = k.sub(a[0], a[1] + 1.1, 1, 0); K.lathe('plain', 0, 0, 0.02, [[0.42, 0], [0.42, 0.3], [0.3, 0.34], [0.3, 1.5], [0, 1.52]], { col: '#e8b81e', n: 14 }); for (let i = 0; i < 4; i++) K.lathe('plain', 0, 0, 0.42 + i * 0.28, [[0.306, 0], [0.306, 0.13]], { col: '#17181a', n: 14 }); K.wall(-0.4, 0.4, -0.4, 0.4, 0, 1.6); K.box(-0.4, 0.4, 0.31, 0.35, 1.6, 2.4, '#1d5fc0'); { const m = k.ctx.plain, X = (a, y) => K.X(a, 0.362, y), N = K.dir(0, 1), c = lin('#ffffff'), n = [N[0], 0, N[1]]; m.quad(X(-0.26, 1.94), X(0.02, 1.94), X(0.02, 2.06), X(-0.26, 2.06), null, c, n); m.tri(X(0.02, 1.8), X(0.02, 2.2), X(0.3, 2), [0, 0], [1, 0], [0, 1], c, n); } K.box(-0.035, 0.035, -0.035, 0.035, 1.5, 2.4, '#9aa0a4'); }

  // ---- planted strips in the arms
  for (const [line, w] of MEDIANS) for (let i = 1; i < line.length; i++) {
    const a = line[i - 1], b = line[i], L = len(a, b), K = k.sub(a[0], a[1], (b[0] - a[0]) / L, (b[1] - a[1]) / L), h = w / 2; K.block('stone', -0.02, L + 0.02, -h, h, 0, 0.22, { col: '#cfcabb' }); K.wall(0, L, -h, h, 0, 1.25); for (let s = 0; s < L - 0.3; s += 6) K.hedge(s + (s ? 0 : 0.2), Math.min(L, s + 6) - (s + 6 >= L ? 0.2 : 0), -h + 0.12, h - 0.12, 0.2, 0.86, '#5f8f3c');
  }

  // ---- the garden: kerb, lawn, round bed with its path, flags along the side to the crossroads, boards
  k.prism('stone', GARDEN, 0, 0.17, { col: '#d9d5c8', topMat: 'lawn', topCol: '#ffffff' }); k.floor(GARDEN, 0.17);
  const [bu, bv] = BED.at, ring = (r, n = 28) => Array.from({ length: n }, (_, i) => [bu + Math.cos(i * 2 * Math.PI / n) * r, bv + Math.sin(i * 2 * Math.PI / n) * r]); k.ground('pave', ring(BED.path), 0.185, '#ffffff', [ring(BED.r)]);
  for (const [a, b] of [[[-30.2, 45], [-21, 41]], [[-34, 53.6], [-24, 69]], [[-44.6, 49.4], [-62, 55]]]) { const L = len(a, b), n = [-(b[1] - a[1]) / L * 0.8, (b[0] - a[0]) / L * 0.8]; k.ground('pave', [[a[0] + n[0], a[1] + n[1]], [b[0] + n[0], b[1] + n[1]], [b[0] - n[0], b[1] - n[1]], [a[0] - n[0], a[1] - n[1]]], 0.186); }
  k.lathe('stone', bu, bv, 0.17, [[BED.r, 0], [BED.r, 0.34], [BED.r - 0.28, 0.34], [BED.r - 0.28, 0.26], [0, 0.42]], { col: '#c9c3b2', n: 28 }); for (let i = 0; i < 14; i++) k.wall(bu + Math.cos(i * 0.449) * 4.4 - 0.5, bu + Math.cos(i * 0.449) * 4.4 + 0.5, bv + Math.sin(i * 0.449) * 4.4 - 0.5, bv + Math.sin(i * 0.449) * 4.4 + 0.5, 0, 1.5);
  k.near(() => { const FL = ['#d8342c', '#f2c12e', '#e76a9a', '#f0efe8', '#8a4fb0']; for (let r = 0; r < 4; r++) { const R = BED.r - 0.7 - r * 0.95, n = Math.round(R * 7); for (let i = 0; i < n; i++) { const a = i * 2 * Math.PI / n; k.ball(bu + Math.cos(a) * R, bv + Math.sin(a) * R, 0.62 + (i % 3) * 0.04, 0.16, 0.13, FL[r % 5]); } } });
  for (let r = 0; r < 4; r++) { const R = BED.r - 0.7 - r * 0.95, n = 12 - r * 2; for (let i = 0; i < n; i++) { const a = i * 2 * Math.PI / n + r; k.ball(bu + Math.cos(a) * R, bv + Math.sin(a) * R, 0.5, 0.5, 0.24, '#4f7f34', true); } }
  k.palm(bu, bv, 7.4); for (const [u, v] of [[-47.6, 37], [-29, 38.6], [-25.4, 47], [-24, 58], [-46.4, 56.6], [-33, 57.4]]) k.palm(u, v, 6.2);
  for (const [u, v, s, kind] of [[-68, 48.6, 1.05, 'xacu'], [-63, 52.6, 0.95, 'sau'], [-61, 43, 1.05, 'xacu'], [-55.6, 38, 0.9, 'sau'], [-57, 49, 0.95, 'bang'], [-52, 44.6, 0.85, 'phuong'], [-57, 58.6, 0.85, 'sau'], [-49, 61.6, 0.9, 'xacu'], [-41.4, 68.4, 0.9, 'sau'], [-34, 67, 0.95, 'xacu'], [-36.6, 74, 0.8, 'sau'], [-30, 76.4, 0.95, 'xacu'], [-24, 73, 0.9, 'sau'], [-26.6, 82.6, 0.95, 'xacu'], [-20.6, 82, 0.9, 'sau'], [-22.4, 90.6, 0.95, 'xacu'], [-19.6, 95.4, 0.7, 'sau']]) k.tree(u, v, s, kind);
  const side = [[-50.6, 31.4], [-44.6, 32.4], [-38, 32], [-33.4, 33], [-28, 36], [-24.6, 40.4], [-22.4, 45.6], [-21, 52], [-20.2, 59], [-19.6, 67], [-19.2, 75]];      // red flags all along the kerb
  along(side, 3.3, (p, d, s) => { const K = k.sub(p[0], p[1], d[0], d[1]); K.box(-0.025, 0.025, -0.025, 0.025, 0.17, 4.2, '#d9dcde'); K.box(0.03, 1.02, -0.012, 0.012, 3.3, 4.05, '#d8231c'); if (Math.round(s / 3.3) % 2) K.box(0.4, 0.64, -0.018, 0.018, 3.56, 3.8, '#ffd21f'); });
  const board = (a, b, y0, y1, id) => { const L = len(a, b), n = [(b[1] - a[1]) / L, -(b[0] - a[0]) / L], K = k.sub(a[0], a[1], (b[0] - a[0]) / L, (b[1] - a[1]) / L); K.box(-0.12, L + 0.12, -0.1, 0.1, y0 - 0.12, y1 + 0.12, '#c9ccce'); K.box(0, L, -0.115, 0.115, y0, y1, WORDS[id][1]); for (const t of [0.4, L / 2, L - 0.4]) K.box(t - 0.07, t + 0.07, -0.07, 0.07, 0.17, y0, '#8f9498', { solid: 1 }); for (const f of [1, -1]) k.text([a[0] + n[0] * 0.13 * f, a[1] + n[1] * 0.13 * f], [b[0] + n[0] * 0.13 * f, b[1] + n[1] * 0.13 * f], (y0 + y1) / 2 - L * 0.0625, (y0 + y1) / 2 + L * 0.0625, [n[0] * f, n[1] * f], id); };
  board(...BOARD, 1.5, 3.9, 0); board([-47, 34.6], [-39.6, 34.2], 1.3, 2.5, 2); board([-35, 34.8], [-28.6, 38.4], 1.3, 2.4, 1); board([-24.2, 63], [-23.4, 70], 1.3, 2.4, 3);

  // ---- trees on the pavement between the lane to the right and the wall of the hospital, shade trees of the arms
  for (const [u, v, s, kind] of [[25.6, 11.6, 1.05, 'xacu'], [29.4, 5, 1.2, 'xacu'], [32.8, -2.4, 1.25, 'xacu'], [36.6, -8.6, 1.2, 'sau'], [41, -15.8, 0.95, 'bang'], [46.6, -23.6, 0.8, 'sau'], [52.4, -31.6, 0.85, 'xacu'], [59, -40, 0.85, 'sau'], [66, -48, 0.95, 'xacu'], [13.4, 41, 1, 'xacu'], [11, 49.4, 0.9, 'sau'], [10, 58, 1, 'xacu'], [9.4, 67, 0.95, 'sau'], [9.2, 77, 1.05, 'xacu'], [9.4, 87, 0.95, 'xacu'], [8, 121, 1, 'xacu'], [7.6, 134, 1, 'sau'],
    [-24.4, 124, 1, 'xacu'], [-24, 136, 1, 'xacu'], [-22, 150, 0.95, 'sau'], [-84.4, 32.6, 0.8, 'sau'], [-99.2, 45.4, 0.85, 'bang'], [6.4, -42, 0.55, 'bang'], [19, -52.4, 0.6, 'bang'], [31.4, -62.8, 0.6, 'sau'], [48, -76.4, 0.9, 'sau'], [60, -86, 0.9, 'xacu'], [-104, 82, 0.9, 'xacu'], [-112, 92, 0.9, 'sau']]) k.tree(u, v, s, kind);

  // ---- light: tall masts with four lamps at the crossroads, street lamps along the arms
  const mast = (u, v) => { k.lathe('plain', u, v, 0, [[0.34, 0], [0.34, 0.35], [0.16, 0.4], [0.09, 13.6]], { col: '#c4c8cb', n: 10 }); k.wall(u - 0.3, u + 0.3, v - 0.3, v + 0.3, 0, 4); for (const [a, b] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { k.box(u + Math.min(0, a) * 1.3 - 0.05, u + Math.max(0, a) * 1.3 + 0.05, v + Math.min(0, b) * 1.3 - 0.05, v + Math.max(0, b) * 1.3 + 0.05, 13.4, 13.5, '#c4c8cb'); k.box(u + a * 1.3 - 0.3, u + a * 1.3 + 0.3, v + b * 1.3 - 0.3, v + b * 1.3 + 0.3, 13.26, 13.4, '#e9ecee'); k.glow(u + a * 1.3, v + b * 1.3, 13.2, { halo: 1.6 }); } };
  mast(-40.4, 31.6); mast(26.8, 8.2);
  const lamp = (u, v, tu, tv) => { const a = k.p(u, v), b = k.p(tu, tv); k.ctx.lamps.push([a[0], a[1], Math.atan2(b[1] - a[1], b[0] - a[0])]); };
  for (const [u, v, tu, tv] of [[-22.6, 142, -10, 142], [-25, 111.4, -8, 111], [8, 103, -4, 103], [8.6, 62, -4, 62], [-97.4, 44, -90, 53.6], [-73, 21.6, -66, 31], [-120.6, 57, -112, 68], [-95, 71, -101, 63], [6, -40.4, 14, -31], [38, -68, 46, -58], [68, -91.6, 76, -82], [51.6, -31, 43, -41], [77, -57.4, 69, -67], [-29.4, -29, -22, -36]]) lamp(u, v, tu, tv);
}
