// Cổng làng Mông Phụ (Đường Lâm): the last old village gate of the place – a tiled house across the lane between four pillars of worn grey-brown plaster over laterite.
// Measured in four street pictures of May 2026 (bearings to the pillars, errors under 0.4°): 5.3 m wide and 7.3 m deep over the pillars, passage 3.7 m wide, eaves 3.25 m, ridge 5.36 m, pillars 4.4 m.
// No source gives words for a board on it, so there are none. u: across the lane (to the right = pond side), v: into the village.
import { C, ART } from './kit.js';

export const WORDS = [];
// the figures of the photo: round strokes, cut into thin rows (runs of [from, to, row] in metres)
const near = (x, y, a, b) => { const dx = b[0] - a[0], dy = b[1] - a[1], t = Math.max(0, Math.min(1, ((x - a[0]) * dx + (y - a[1]) * dy) / (dx * dx + dy * dy))); return Math.hypot(x - a[0] - dx * t, y - a[1] - dy * t); };
const PATH = { 2: [...Array.from({ length: 13 }, (_, i) => { const w = (165 - i * 17.5) * Math.PI / 180; return [0.41 + Math.cos(w) * 0.29, 0.86 + Math.sin(w) * 0.29]; }), [0.14, 0.13], [0.74, 0.13]], 6: [[0.68, 1.15], [0.42, 1.03], [0.22, 0.78], [0.13, 0.46], ...Array.from({ length: 17 }, (_, i) => { const w = (170 + i * 22.5) * Math.PI / 180; return [0.42 + Math.cos(w) * 0.29, 0.42 + Math.sin(w) * 0.29]; })] };
const FIG = Object.fromEntries(Object.entries(PATH).map(([d, p]) => { const runs = [], ink = (x, y) => p.some((q, i) => i && near(x, y, p[i - 1], q) < 0.13); for (let r = 0; r < 26; r++) { const y = (r + 0.5) * 0.05; let from = null; for (let i = 0; i <= 44; i++) { const x = i * 0.02 - 0.02, on = i < 44 && ink(x, y); if (on && from === null) from = x - 0.01; if (!on && from !== null) { runs.push([from, x - 0.01, r]); from = null; } } } return [d, runs]; }));

export default function build(K) {
  const PU = 2.43, PV = 3.43, W = 2.52, IN = 2.15, DO = 1.85, EAVE = 3.25, RISE = 2.11, EV = 3.62;      // pillars, outer and inner face of the end walls, half opening, roof
  const pale = '#9c8a74', dark = '#6e6152', deep = '#574b3f', wood = { col: '#4b382a' }, bark = '#7d7060';
  // ---- four square pillars: plinth, shaft with sunken fields, belt, upper shaft, stepped head and knob
  const pier = (u, v) => {
    const q = (a, y0, y1, col = dark, mat = 'plaster') => K.block(mat, u - a, u + a, v - a, v + a, y0, y1, { col, sides: 'lrfbtu' });
    q(0.31, 0, 0.4, [1.1, 1.05, 1], 'ong'); q(0.28, 0.4, 0.5); q(0.235, 0.5, 3.27); q(0.27, 3.27, 3.32); q(0.3, 3.32, 3.4, deep); q(0.235, 3.4, 3.92); q(0.27, 3.92, 3.98); q(0.31, 3.98, 4.15, deep); q(0.2, 4.15, 4.27); q(0.13, 4.27, 4.43, deep);
    for (const [a, b] of [[0, -1], [0, 1], [1, 0], [-1, 0]]) for (const [y0, y1] of [[0.72, 3.1], [3.5, 3.84]]) { const e = 0.244, w = 0.14; K.sheet(K.m('plain'), [u + a * e + b * w, v + b * e - a * w], [u + a * e - b * w, v + b * e + a * w], y0, y1, [a, b], null, deep); }
    K.wall(u - 0.28, u + 0.28, v - 0.28, v + 0.28, 0, 4.3);
  };
  for (const s of [-1, 1]) for (const v of [-PV, PV]) pier(s * PU, v);
  // ---- end walls: laterite blocks at the foot, old plaster above, copings down the slopes, a stepped finial on both ends of the ridge
  for (const s of [-1, 1]) {
    K.gableWall(s * W, -3.24, 3.24, 0, 3.47, 1.89, s, { mat: 'plaster', t: W - IN, up: 0.12, step: 0, col: pale, cap: dark, back: '#b19c86' });
    K.block('ong', s * (W + 0.015), s * (IN - 0.015), -3.2, 3.2, 0, 0.6, { col: [1.2, 1.15, 1.05], sides: 'lr' });
    const u = s * (W - 0.18); for (const [a, y0, y1, c] of [[0.24, 5.36, 5.56, dark], [0.16, 5.56, 5.72, deep], [0.2, 5.72, 5.79, dark], [0.09, 5.79, 5.96, deep]]) K.block('plaster', u - a, u + a, -a, a, y0, y1, { col: c, sides: 'lrfbtu' });
  }
  K.roof4(-IN - 0.02, IN + 0.02, -EV, EV, EAVE, RISE, { type: 'gable', curve: 1.03, col: '#97806c', ridgeCol: dark, under: '#4f3d30', rw: 0.24, rh: 0.2, ends: 0, sag: 0.08, seg: 18, edges: false });
  // ---- inside: plaster pilasters at both ends with a small head, plank doors folded open, boards behind them, raised foot along both sides
  for (const s of [-1, 1]) {
    for (const g of [-1, 1]) { K.block('plaster', s * DO, s * IN, g * 2.49, g * 2.88, 0, 2.9, { col: '#a7937c', sides: 'lrfb' }); K.block('plaster', s * (DO - 0.06), s * IN, g * 2.43, g * 2.94, 2.9, 3.03, { col: dark, sides: 'lrfbtu' }); K.wall(...(s > 0 ? [DO, IN] : [-IN, -DO]), ...(g > 0 ? [2.49, 2.88] : [-2.88, -2.49]), 0, 3); }
    for (const [a, b, n, c] of [[-0.6, 1.4, 2, '#8f7a63'], [-1.7, -0.6, 1, '#7b6754']]) { K.art(ART.planks, [s * DO, a], [s * DO, b], 0.14, 2.86, [-s, 0], { count: n, col: c }); K.block('wood', s * DO, s * (DO + 0.06), a, b, 0.14, 2.86, { col: '#5d4a3a', sides: 'fbt' }); }
    K.wall(...(s > 0 ? [DO, IN] : [-IN, -DO]), -1.7, 1.4, 0, 2.9); K.block('cement', s * 1.58, s * IN, -3.15, 3.15, 0, 0.12, { col: '#b5aa98', sides: s > 0 ? 'lt' : 'rt' });
    for (const v of [-2.05, 1.9]) K.block('wood', s * (DO + 0.02), s * (DO + 0.16), v - 0.07, v + 0.07, 0.12, 3.6, { ...wood, sides: 'lrfb' });
    // heavy beam under the eaves with carved ends
    K.block('wood', -2.12, 2.12, s * 3.17, s * 3.33, 3.06, 3.24, { ...wood, sides: 'fbtu' }); for (const e of [-1, 1]) K.block('wood', e * 1.72, e * 2.12, s * 3.19, s * 3.31, 2.93, 3.06, { ...wood, sides: 'lrfbu' });
  }
  for (const v of [-2.68, -0.6, 1.4, 2.68]) K.block('wood', -IN, IN, v - 0.07, v + 0.07, 2.96, 3.12, { ...wood, sides: 'fbtu' });
  for (const [v, y] of [[0, 5.02], [-1.7, 4.05], [1.7, 4.05]]) K.block('wood', -IN, IN, v - 0.07, v + 0.07, y, y + 0.14, { ...wood, sides: 'fbu' });
  for (const v of [-1.7, 1.7]) K.block('wood', -0.07, 0.07, v - 0.07, v + 0.07, 3.1, 4.06, { ...wood, sides: 'lrfb' });
  K.floor([[-W, -EV], [W, -EV], [W, EV], [-W, EV]], 3.3);      // nobody gets up there: it keeps rain out of the passage

  // ---- outside, left: low wall of laterite blocks that holds the grass; it turns into the side lane
  const LW = [[-2.3, -3.72], [-2.14, -5], [-1.39, -11.2], [-0.5, -19.6], [-0.75, -20.9], [-1.7, -21.9], [-4, -22.4], [-13.5, -23.4]];
  K.fence(LW, 0.48, { mat: 'ong', cap: null, t: 0.32, col: [1.35, 1.35, 1.3] }); K.prism('ong', [...LW.map(([u, v], i) => [u - (i < 5 ? 0.12 : 0), v + (i > 4 ? 0.12 : 0)]), [-13.5, -5.4], [-3.2, -3.72]], 0, 0.4, { topMat: 'lawn', topCol: '#ffffff', floor: 1 });
  // right: pink brick walk between a white kerb and the pond
  const KERB = [[3.3, -3.9], [4.07, -10.84], [5.1, -18], [5.7, -23.1], [7.2, -29.5], [9.6, -34.8], [13.2, -42.5]];
  K.ground('lane', [...KERB, [15.6, -41], [12.2, -31.5], [11, -28.5], [9.5, -21.9], [8.6, -15.8], [8.3, -10.5], [7.3, -3.9]], 0.034, [1.05, 1.5, 1.62]); K.sweep('plaster', KERB.map(p => [...p, 0]), 0.16, 0.13, { col: '#ddd8ca' });
  K.ground('asphalt', [[-2.15, -3.4], [2.15, -3.4], [3.3, -3.9], [4.05, -10.84], [5.05, -18], [5.62, -23.1], [7.1, -29.5], [1, -29.5], [-0.5, -24], [-0.55, -21], [-0.3, -19.6], [-1.2, -11.2], [-1.96, -5]], 0.034, [1.6, 1.5, 1.38]); K.ground('plain', [[2.5, -4.1], [3.22, -3.9], [3.99, -10.84], [5.02, -18], [4.5, -18], [3.3, -10.8]], 0.0355, '#a3907a');
  K.ground('asphalt', [[-14, -28.2], [-14, -24.6], [-4, -23.6], [-1.6, -23], [-0.4, -22], [1.2, -24], [1.6, -29.5]], 0.0335, [1.75, 1.66, 1.52]);
  // village side: walk behind a low plastered wall with a white coping, plants in front of it, the pond behind
  const VW = [[2.75, 3.75], [2.8, 12], [2.1, 22], [0.9, 33], [-0.7, 43], [-1.7, 50], [-2.1, 53.4]];
  K.fence(VW, 0.66, { mat: 'plaster', cap: null, t: 0.2, col: '#aab59a' }); K.sweep('plaster', VW.map(p => [...p, 0.66]), 0.3, 0.09, { col: '#e8e6dc' }); K.ground('lane', [...VW.slice(0, 6), [0.8, 50], [2.8, 40.6], [4.7, 30.3], [5.6, 19.6], [6.6, 8.9], [6.9, 3.6]], 0.034, [1, 1.42, 1.55]);
  // ---- the stand with the figures 2026: glowing red at the foot, orange, then pale; the 0 is a sun with the gate in it
  const mix = (t) => { const a = [214, 38, 34], b = [240, 120, 52], c = [246, 214, 184], [p, q, k] = t < 0.55 ? [a, b, t / 0.55] : [b, c, (t - 0.55) / 0.45]; return '#' + p.map((x, i) => Math.round(x + (q[i] - x) * k).toString(16).padStart(2, '0')).join(''); };
  { const V0 = -5.5, V1 = -5.3, y0 = 0.36, put = (d, u0) => { for (const [a, b, r] of FIG[d]) K.block('plain', u0 + a, u0 + b, V0, V1, y0 + r * 0.05, y0 + r * 0.05 + 0.051, { col: mix(r / 25), sides: 'lrfbt' }); };
    put(2, 3.72); put(2, 5.36); put(6, 6.26);
    const cu = 4.95, cy = 1.0, R = 0.56, ring = (r, n = 26) => Array.from({ length: n }, (_, i) => [cu - 3.7 + Math.cos(i * 2 * Math.PI / n) * r, cy + Math.sin(i * 2 * Math.PI / n) * r]);
    K.panel('plain', [3.7, V0], [7.2, V0], [0, -1], ring(R), { t: 0.2, col: '#ef7a34', rimCol: '#e0502c' }); K.panel('plain', [3.7, V0 - 0.02], [7.2, V0 - 0.02], [0, -1], ring(0.3), { t: 0.03, col: '#fbeedd', rim: false, both: false });
    for (let i = 0; i < 16; i++) { const a = i * Math.PI / 8, x = Math.cos(a), y = Math.sin(a), P = (r, d) => [cu - 3.7 + x * r - y * d, cy + y * r + x * d]; K.panel('plain', [3.7, V0 - 0.02], [7.2, V0 - 0.02], [0, -1], [P(0.34, -0.035), P(0.52, -0.05), P(0.52, 0.05), P(0.34, 0.035)], { t: 0.02, col: '#fff1df', rim: false, both: false }); }
    K.block('plain', cu - 0.2, cu + 0.2, V0 - 0.05, V0 - 0.02, 0.98, 1.05, { col: '#d23a2c' }); K.block('plain', cu - 0.14, cu + 0.14, V0 - 0.05, V0 - 0.02, 1.05, 1.13, { col: '#d23a2c' }); for (const e of [-0.13, 0.13]) K.block('plain', cu + e - 0.04, cu + e + 0.04, V0 - 0.05, V0 - 0.02, 0.8, 0.98, { col: '#d23a2c' });
    K.block('plain', 3.5, 7.1, -5.72, -5.1, 0, 0.36, { col: '#d92a26', topCol: '#e4533a' }); K.block('plain', 4, 7.05, -6.02, -5.72, 0, 0.27, { col: '#cf2422', topCol: '#dd3a2e' }); K.block('plain', 4.3, 6.8, -6.035, -6.02, 0.1, 0.18, { col: '#e8c35a', sides: 'f' }); K.wall(3.5, 7.1, -6.02, -5.1, 0, 1.5); }
  K.block('plaster', 4.2, 7.3, -4.7, -4.5, 0, 0.87, { col: '#cfc8b6', topCol: '#e8e6dc', solid: 1 });
  K.near(() => {
    // tilted board with the story of the gate, white bowls on their feet, benches, thin lamp post
    for (const u of [3.0, 3.75]) K.block('plain', u - 0.025, u + 0.025, -3.78, -3.73, 0, 0.92, { col: '#54504a' }); K.art4(ART.planks, [2.9, -4.02, 0.62], [3.85, -4.02, 0.62], [3.85, -3.62, 0.98], [2.9, -3.62, 0.98], [0, -0.7, 0.7], '#cfd3cf');
    for (const [u, v] of [[7.55, -6.25], [7.8, -10.6], [8.15, -15.8], [9, -21.9]]) { K.lathe('plaster', u, v, 0, [[0.2, 0], [0.2, 0.06], [0.1, 0.14], [0.09, 0.5], [0.2, 0.62], [0.37, 0.82], [0.4, 0.9], [0.33, 0.9], [0, 0.84]], { col: '#e9e7e0', n: 12 }); K.tree(u, v, 0.17, 'buihoa', 0.8); K.wall(u - 0.2, u + 0.2, v - 0.2, v + 0.2, 0, 0.9); }
    for (let i = 0; i < 4; i++) { const u = 9.3 + i * 0.5, v = -23.4 - i * 1.9; for (const e of [-0.5, 0.5]) K.block('stone', u - 0.16, u + 0.16, v + e - 0.06, v + e + 0.06, 0.03, 0.4, { col: '#d9d6cc' }); K.block('stone', u - 0.2, u + 0.2, v - 0.75, v + 0.75, 0.4, 0.48, { col: '#e6e3da', solid: 1, floor: 1 }); }
    for (const v of [9, 14.5, 20]) { const u = 6.1 - v * 0.05; for (const e of [-0.5, 0.5]) K.block('stone', u - 0.16, u + 0.16, v + e - 0.06, v + e + 0.06, 0.03, 0.4, { col: '#d9d6cc' }); K.block('stone', u - 0.2, u + 0.2, v - 0.7, v + 0.7, 0.4, 0.48, { col: '#e6e3da', solid: 1, floor: 1 }); }
    for (const [a, b] of [[[6.7, 4.2], [6.5, 9]], [[6.5, 9], [5.6, 18]], [[5.6, 18], [4.6, 30]]]) K.sweep('plain', [[...a, 0.42], [...b, 0.42]], 0.05, 0.05, { col: '#8a5a40' });
    // red ribbons, lanterns and small hats in the branch over the walk
    const R = (i, k) => { const x = Math.sin(i * 127.1 + k * 311.7) * 43758.5; return x - Math.floor(x); };
    for (let i = 0; i < 46; i++) { const u = 3.4 + R(i, 1) * 4.4, v = -9.6 + (R(i, 2) - 0.5) * 3.2, l = 0.35 + R(i, 3) * 0.75, y = 2.45 + R(i, 4) * 1.7, w = 0.022 + R(i, 5) * 0.02; K.block('plain', u - w, u + w, v - 0.006, v + 0.006, y, y + l, { col: i % 9 === 0 ? '#eadfd8' : i % 3 ? '#d8261f' : '#e8402c', sides: 'fb' }); }
    for (const [u, v, y, s] of [[3.9, -9.3, 4.2, 0.19], [5.2, -8.6, 3.5, 0.13], [6.6, -9.8, 3.3, 0.14], [4.5, -10.6, 3.0, 0.12], [7.2, -8.9, 3.7, 0.15]]) { K.lathe('plain', u, v, y, [[s * 0.5, 0], [s * 0.92, s * 0.5], [s, s * 1.2], [s * 0.92, s * 1.9], [s * 0.5, s * 2.4]], { col: '#c92a28', n: 12 }); K.block('plain', u - s * 0.4, u + s * 0.4, v - s * 0.4, v + s * 0.4, y - 0.05, y, { col: '#d8b04a' }); K.block('plain', u - 0.02, u + 0.02, v - 0.02, v + 0.02, y - 0.4, y - 0.05, { col: '#d8261f' }); }
    for (const [u, v, y] of [[6.1, -9.4, 3.9], [7.5, -9.9, 3.0], [5.4, -10.4, 2.75]]) K.lathe('plain', u, v, y, [[0.24, 0], [0.03, 0.17], [0, 0.18]], { col: '#d9c391', n: 12 });
  });
  K.lathe('plain', 6, -23.5, 0, [[0.11, 0], [0.07, 0.4], [0.05, 8.3]], { col: '#8d9698', n: 8 }); K.sweep('plain', [[6, -23.5, 8.3], [5.2, -23.4, 8.75], [4.3, -23.3, 8.8]], 0.06, 0.06, { col: '#8d9698' }); K.block('plain', 3.9, 4.4, -23.4, -23.2, 8.74, 8.84, { col: '#3e6fa8', sides: 'lrfbtu' }); K.glow(4.15, -23.3, 8.7, { halo: 1.4 }); K.wall(5.88, 6.12, -23.62, -23.38, 0, 3);

  // ---- the old duối at the left corner: stout pale trunk, dense dark leaves from the ground up to the top of the roof
  { const u = -3.0, v = -4.6; K.tube('stone', [[u, v, 0.3], [u - 0.12, v + 0.05, 1.3], [u - 0.02, v + 0.25, 2.6], [u - 0.4, v + 0.3, 4.6], [u - 1, v + 0.3, 7.6]], 0.31, { col: '#a59a86' }); K.tube('stone', [[u - 0.7, v + 0.9, 0.3], [u - 0.9, v + 1, 1.8], [u - 0.8, v + 1.1, 3.6]], 0.2, { col: '#a59a86' }); K.tube('stone', [[u - 0.1, v + 0.1, 1.6], [u + 0.25, v - 0.3, 2.5], [u + 0.3, v - 0.4, 3.6]], 0.15, { col: '#a59a86' });
    K.wall(u - 0.4, u + 0.3, v - 0.3, v + 0.4, 0, 3); K.wall(u - 1.1, u - 0.5, v + 0.7, v + 1.3, 0, 3);
    for (const [a, b, y, z] of [[-3.6,-5.1,0.3,1.15],[-6.4,-4.4,0.2,1.2],[-4.4,-3.6,0.8,1.2],[-4.9,-4.9,1.9,1.45],[-6.2,-4,1.8,1.4],[-3.2,-4,3.5,1.35],[-6,-4.3,3.6,1.4],[-3.9,-3.8,5.3,1.45],[-2.75,-5,1.9,0.9],[-2.6,-4.7,3.1,1.05],[-2.4,-4.6,4.3,1.1],[-7,-4.4,5,1.3],[-5.8,-5,7,1.2],[-4.4,-4.6,9.6,1.5],[-3.2,-4.4,8.8,1.3],[-2,-4.2,7.2,1.15],[-1.7,-4.4,6.1,0.95],[-5.7,-4.4,8.6,1.5],[-4.3,-4.6,11,1.25]]) K.tree(a, b, z, 'bui', y); }
  // ---- the banyan (more than 300 years old by the sources): fluted trunk on its roots, long limbs, one of them over the lane; no hanging roots in the way
  { const u = -3.35, v = -15.8; for (const [a, b, r] of [[0, 0, 0.6], [0.5, -0.2, 0.36], [-0.5, 0.25, 0.38], [0.15, 0.5, 0.34], [-0.2, -0.5, 0.36], [0.45, 0.35, 0.28]]) K.tube('stone', [[u + a * 1.5, v + b * 1.5, 0.2], [u + a * 1.15, v + b * 1.15, 1.2], [u + a * 0.95, v + b * 0.95, 2.6], [u + a * 0.7, v + b * 0.7, 4.4]], r, { col: bark, n: 9, size: (t) => 1.1 - 0.35 * t });
    for (let i = 0; i < 11; i++) { const a = i * 0.571 + 0.2, l = 1.9 + (i * 37 % 10) * 0.11, c = Math.cos(a), d = Math.sin(a); if (u + c * l > -1.35) continue; K.tube('stone', [[u + c * 0.55, v + d * 0.55, 1.5], [u + c * 0.95, v + d * 0.95, 0.75], [u + c * l * 0.75, v + d * l * 0.75, 0.46], [u + c * l, v + d * l, 0.36]], 0.24, { col: bark, n: 7, size: (t) => 1.1 - 0.7 * t }); }
    const limb = (p, r) => K.tube('stone', p, r, { col: '#6b5f52', n: 7, size: (t) => 1 - 0.72 * t });
    limb([[u + 0.2, v + 0.2, 3.8], [-1.6, -13.6, 6.4], [1.2, -11.2, 7.6], [3.8, -9.6, 7.2], [5.8, -9.3, 5.6], [6.8, -9.4, 4]], 0.3); limb([[3.0, -10.1, 7.45], [4.6, -10.6, 6.4], [5.4, -11, 5.2]], 0.12); limb([[1.2, -11.2, 7.6], [2.6, -8.2, 8.8], [4.4, -7.4, 8.6]], 0.13);
    limb([[u, v, 3.9], [-5.4, -13.4, 6.2], [-7.4, -10.6, 7.2], [-8, -8.4, 7]], 0.28); limb([[u, v, 3.9], [-5, -17.6, 6.4], [-7.6, -19.6, 7.6]], 0.27); limb([[u, v, 3.9], [-2, -18, 6.8], [0.8, -20.6, 8.6]], 0.25); limb([[u, v, 4], [u - 0.2, v + 0.3, 8], [u + 0.3, v, 12]], 0.4);
    K.wall(u - 0.95, u + 0.95, v - 0.95, v + 0.95, 0, 4);
    for (const [a, b, y, z] of [[-3.6,-15.2,14.6,3],[-1.4,-17.4,13.4,2.8],[-6.4,-16.8,13.2,2.8],[-4.6,-12.6,13,2.8],[-0.6,-13.6,11.8,2.7],[-8.6,-14.4,10.8,2.7],[1.8,-16.2,10.6,2.5],[-3,-19.8,11,2.7],[-7.2,-19.6,9.4,2.6],[-7.6,-11,9.2,2.5],[2.2,-19.4,8.8,2.3],[1.6,-12.4,9,2.2],[-10.6,-17,7.4,2.4],[-10.4,-12.6,6.8,2.3],[-2.6,-10.4,9.6,2.1],[-0.2,-21.6,7.8,2.1],[-4.6,-21.8,7.2,2.2],[-8.4,-8.8,6,1.7],[-6.4,-9.4,6.8,1.7],[4,-14,9.2,1.9],[-8.6,-20.4,5.4,1.9],[-6.4,-17.4,4.6,1.6],[-9.4,-15.4,4.4,1.8],[-5.8,-15,6.2,1.8],[-5.2,-18.2,1.7,1.25],[-6.6,-16.2,1.3,1.3],[-4.2,-18.6,3.4,1.4],[-6.2,-14.6,3.1,1.25],[4.6,-10.4,6.8,1.35],[6.2,-9.6,6.2,1.4],[5.2,-8.6,5,1.2],[6.4,-10.3,3.8,1.15],[4.4,-9.8,4.4,0.95],[5.6,-9.3,3,0.9],[4.6,-7.6,7.8,1.2],[8.2,-10,3.8,0.95],[6.9,-8.4,3.5,0.8],[4,-9.4,5.4,0.95],[7.8,-9.4,2.7,0.9],[6.2,-9,2.6,0.7],[8.4,-9.2,5,1.1],[3.9,-8.2,6.6,1],[3.9,-9.2,3.7,0.6],[4.6,-9,3.1,0.62]]) K.tree(a, b, z, 'bui', y); }
  // ---- bamboo and bushes behind the duối, shrubs along the end wall, frangipani beside the board
  for (const [u, v, k, z] of [[-8.6, -3.6, 'tre', 0.85], [-10.4, -2.4, 'tre', 0.95], [-7.2, -2.2, 'tre', 0.8], [-5.2, -1.2, 'nhan', 0.6], [-4.4, 1.6, 'nhan', 0.5], [-7.4, 0.8, 'sau', 0.8], [-9.6, -6.2, 'bui', 1.3], [-6.8, -6.6, 'bui', 1], [-4.6, -6.4, 'bui', 0.9], [-3.9, -7.6, 'bui', 0.6], [-9.8, -20.8, 'bui', 1], [-6.2, -21.2, 'bui', 0.8], [5.2, -3.4, 'buido', 1.2], [5.9, -2.2, 'caynon', 0.6], [4.4, -1.4, 'bui', 0.7], [7, -27.4, 0.62, 0], [3.4, 4.6, 'hoagiay', 0.5]]) if (typeof k === 'string') K.tree(u, v, z, k); else K.tree(u, v, k, 'phuong');
  { const H = [[-2.95, 4.4], [-2.85, 12], [-2.95, 18], [-3.7, 26], [-4.9, 36.5], [-6.3, 45], [-7.2, 50.5]]; let c = 0.4;
    for (let i = 1; i < H.length; i++) { const [a, b] = [H[i - 1], H[i]], L = Math.hypot(b[0] - a[0], b[1] - a[1]), S = K.sub(...a, (b[0] - a[0]) / L, (b[1] - a[1]) / L); S.wall(0, L, 0, 1.5, 0, 1.25); S.block('lawn', 0, L, 0.3, 1.45, 0, 0.98, { col: [0.75, 1.1, 0.45], sides: 'lrfbt' }); for (; c < L; c += 1) { S.tree(c, 0.45, 1.2, 'buicat', 0.01); S.tree(c + 0.5, 1.15, 1.18, 'buicat', 0.01); } c -= L; } }
  // thatched huts: a cone or a long roof of straw on posts
  const straw = '#a89878', strawDark = '#7f7058', cone = (u, v, r, y, h) => { K.lathe('wood', u, v, y, [[r, 0], [r * 0.98, 0.12], [r * 0.52, h * 0.55], [r * 0.12, h], [0, h + 0.05]], { col: straw, n: 14 }); K.lathe('wood', u, v, y - 0.03, [[r * 0.98, 0], [0.05, h * 0.8]], { col: strawDark, n: 14 }); };
  const thatch = (u, v, du, dv, l, d, y, h, wall = null) => { const S = K.sub(u, v, du, dv); S.roof4(-l / 2, l / 2, -d / 2, d / 2, y, h, { type: 'hip', ridge: l * 0.45, lift: 0, out: 0, col: '#b8a684', ridgeCol: strawDark, under: strawDark, ends: 0, curls: 0, rw: 0.3, rh: 0.14, seg: 8, sag: 0.05 }); for (const a of [-1, 1]) for (const b of [-1, 1]) S.block('wood', a * (l / 2 - 0.5) - 0.08, a * (l / 2 - 0.5) + 0.08, b * (d / 2 - 0.5) - 0.08, b * (d / 2 - 0.5) + 0.08, 0, y + 0.35, { col: '#5f4a38', solid: 1 }); if (wall) S.block('wood', -l / 2 + 0.6, l / 2 - 0.6, -d / 2 + 0.6, d / 2 - 0.6, 0, y + 0.2, { col: wall, solid: 1 }); };
  thatch(-9.6, 11.4, 0.1, 1, 4.2, 3.4, 2.1, 1.5, '#7a5e48'); thatch(-15, 25.5, 1, 0.2, 3.6, 3, 1.9, 1.3); thatch(-22, 42.5, 0.7, 0.72, 9.5, 5, 2.3, 1.9, '#7d6450'); thatch(-13.4, 51.6, 0.28, 0.96, 6.4, 4, 2.15, 1.5);
  cone(-14.4, 18.8, 2, 2, 1.25); K.post(-14.4, 18.8, 0, 2.9, 0.09, { col: '#5f4a38' }); cone(-10.6, 32, 1.4, 1.9, 0.9); K.post(-10.6, 32, 0, 2.6, 0.08, { col: '#5f4a38' });
  K.near(() => { { const S = K.sub(-11.4, 39.4, 0.7, 0.72); for (const a of [-0.9, 0.9]) for (const b of [-0.6, 0.6]) S.block('wood', a - 0.05, a + 0.05, b - 0.05, b + 0.05, 0, 1.9, { col: '#6b4c36' }); S.roof4(-1.2, 1.2, -0.95, 0.95, 1.85, 0.75, { type: 'gable', col: '#8a7055', ends: 0, edges: false, seg: 4, rw: 0.12, rh: 0.1 }); S.block('wood', -0.8, 0.8, -0.3, 0.3, 0.42, 0.5, { col: '#6b4c36' }); }
    K.lathe('plain', -10.4, 43.4, 0, [[0.07, 0], [0.04, 4.4]], { col: '#2f3436', n: 8 }); K.block('plain', -10.8, -10, 43.2, 43.6, 4.4, 4.46, { col: '#23282c', sides: 'lrfbtu' }); K.glow(-10.4, 43.4, 4.3, { halo: 1 }); K.ground('lane', [[-9, 13.5], [-7.8, 13.7], [-8.6, 24], [-10.6, 34], [-13, 40.6], [-14.2, 40], [-11.8, 33.4], [-9.8, 23.6]], 0.034, [1.05, 1.4, 1.5]); });
  // rose garden, trees and bamboo behind it, trees round the pond and between the benches
  const Q = (i, k) => { const x = Math.sin(i * 91.7 + k * 47.3) * 24634.6; return x - Math.floor(x); };
  for (let i = 0; i < 26; i++) { const v = 6.5 + i * 1.57, u = -5.6 - (v > 18 ? (v - 18) * 0.13 : 0) - Q(i, 1) * 5; if (Math.hypot(u + 9.6, v - 11.4) > 3 && Math.hypot(u + 10.6, v - 32) > 1.8) K.tree(u, v, 0.42 + Q(i, 2) * 0.4, i % 4 === 0 ? 'buihoa' : 'bui'); }
  for (const [u, v, k, z] of [[-13.8, 8, 'sau', 0.9], [-15.6, 13.6, 'xacu', 0.85], [-19, 21, 'nhan', 1], [-18.6, 30, 'xacu', 0.9], [-17.4, 36.4, 'xacu', 0.95], [-17.6, 47, 'xacu', 0.95], [-18.4, 51.6, 'nhan', 1.1], [-21, 34.6, 'cau', 0.9], [-24, 26, 'cau', 1], [-26, 30.4, 'cau', 0.95], [-20.4, 14.4, 'tre', 0.9], [-9.2, 47.6, 'nhan', 0.7], [-14.4, 57, 'xacu', 0.8],
    [5.3, 15.2, 'caynon', 0.7], [4.6, 25, 'xacu', 0.7], [3.5, 33.4, 'xoai', 0.75], [2.4, 38.4, 'xacu', 0.9], [1.6, 44.4, 'xacu', 0.95], [0.4, 51.6, 'nhan', 0.9], [-0.6, 56.2, 'xacu', 0.9]]) K.tree(u, v, z, k);
  for (let i = 0; i < 15; i++) { const v = 5 + i * 2.95; K.tree(3.15 - Math.max(0, v - 12) * 0.09, v, 0.3 + Q(i, 3) * 0.25, i % 3 ? 'bui' : 'buihoa', 0.01); }
  K.lathe('plain', 3.6, 14, 0, [[0.09, 0], [0.07, 5.8]], { col: '#8a8d8a', n: 7 }); K.wall(3.5, 3.7, 13.9, 14.1, 0, 3);
  [[4.1, 80.5], [11.9, 80.3], [22.3, 79.8], [32.1, 73], [35.5, 68.8], [36.4, 62.7], [36.8, 57.5], [36.9, 52], [38.5, 47], [38.2, 41.5], [37.7, 36.3], [38.9, 31.1], [38.5, 25.9], [38.3, 20.9], [39.9, 15.8], [39.9, 10.6], [39.9, 5.4], [38.5, -0.8], [37.1, -6], [34, -10.4], [30.9, -14.6], [33, -17.8], [33.5, -23], [30.6, -29.4], [27, -35.5]].forEach(([u, v], i) => { K.tree(u, v, 0.78 + Q(i, 4) * 0.35, ['xacu', 'nhan', 'sau', 'nhan', 'xacu', 'cau'][i % 6]); K.tree(u - 1.4 + Q(i, 5), v + 2.4, 1 + Q(i, 6) * 0.8, 'bui'); });
  // ---- the yard outside: concrete, on its far side a long low house with a brown roof and green shutters, royal palms behind; hut on the causeway between the ponds
  K.ground('asphalt', [[1.6, -29.5], [-2, -30], [-12, -31], [-13.6, -45], [-8.6, -71], [2, -78], [18, -76], [12.4, -57], [6.6, -44], [4.6, -36]], 0.0335, [1.75, 1.66, 1.52]);
  { const a = [-15.3, -46.7], b = [-10, -70.5], L = Math.hypot(b[0] - a[0], b[1] - a[1]), S = K.sub(...a, (b[0] - a[0]) / L, (b[1] - a[1]) / L), f = S.uv(...K.p(0, -58))[1] > 0 ? 1 : -1, V0 = f * 2.4; S.block('plaster', 0.2, L - 0.2, Math.min(V0, -V0), Math.max(V0, -V0), 0, 2.75, { col: '#eadcb4', solid: 1 }); S.roof4(-0.4, L + 0.4, -3.1, 3.1, 2.6, 1.5, { type: 'gable', col: '#7d5f4e', ends: 0, seg: 10, rh: 0.14, edges: false });
    for (let i = 0; i < 7; i++) { const x = 1.9 + i * (L - 3.8) / 6; S.block('plain', x - 0.62, x + 0.62, V0, V0 + f * 0.05, 0.05, 2.15, { col: i % 2 ? '#3f7a58' : '#4a8562', sides: 'lrfbt' }); S.block('plain', x - 0.75, x + 0.75, V0, V0 + f * 0.03, 0.02, 2.3, { col: '#f4eedd', sides: 'lrfbt' }); S.pot(x + 1.55, V0 + f * 0.7, 0, 0.8, { plant: 'bui', size: 0.35 }); }
    for (let i = 0; i < 8; i++) S.tree(1 + i * 3.1, -f * 5.6, 1.35 + Q(i, 7) * 0.25, 'cauvua'); }
  { const S = K.sub(-6.6, -73.6, 0.9, -0.43); S.block('plain', -3, 3, -2.2, 2.2, 0, 2.5, { col: '#4f8a66', solid: 1 }); S.roof4(-3.3, 3.3, -2.6, 2.6, 2.4, 1, { type: 'gable', col: '#b0925a', ends: 0, seg: 5, rh: 0.1, edges: false }); }
  // open hut with a straw roof beside the long house, small one of green sheets nearer to the side lane
  { const S = K.sub(-16.6, -43.4, -0.42, 0.9); for (const x of [-2.9, 0, 2.9]) for (const y of [-1.5, 1.5]) S.block('wood', x - 0.07, x + 0.07, y - 0.07, y + 0.07, 0, 2.3, { col: '#6b4f38', solid: 1 }); S.roof4(-3.3, 3.3, -2, 2, 2.2, 1.1, { type: 'gable', col: '#c0a468', ends: 0, seg: 5, rh: 0.1, edges: false }); S.block('wood', -2.9, 2.9, -0.4, 0.3, 0, 0.8, { col: '#7a5b40', solid: 1 }); }
  { const S = K.sub(-12.7, -34.6, -0.42, 0.9); S.block('plain', -1.7, 1.7, -1.5, 1.5, 0, 2.1, { col: '#4f8a66', solid: 1 }); S.roof4(-2, 2, -1.9, 1.9, 2, 1.2, { type: 'gable', col: '#c0a468', ends: 0, seg: 4, rh: 0.1, edges: false }); }
  for (const [u, v, z] of [[1.6, -77, 1.25], [5.4, -80, 1.3], [-2.4, -79.4, 1.2], [2.6, -82.6, 1.3]]) K.tree(u, v, z, 'nhan'); for (const [u, v, y, z] of [[1.8, -78.6, 5, 2.4], [5, -80.8, 5.4, 2.4], [-1.4, -80.4, 5, 2.4], [2.4, -76.2, 2.4, 1.9], [6.2, -78, 2.4, 1.8]]) K.tree(u, v, z, 'bui', y);
  thatch(13.6, -37.6, 0.45, -0.89, 3.6, 2.8, 2.2, 1.1); K.ground('lane', [[10.4, -36.6], [12.2, -34.4], [24.4, -38.2], [23.6, -40.4], [12.6, -40.4]], 0.0345, [1, 1.35, 1.45]); K.fence([[14.6, -35.6], [23.8, -37.6]], 0.5, { mat: 'ong', t: 0.2, cap: null }); K.fence([[14.8, -40.2], [23, -40.6]], 0.5, { mat: 'ong', t: 0.2, cap: null });
  // gate of the health station at the end of the side lane
  for (const v of [-28.3, -24.5]) K.block('plaster', -14.5, -14, v - 0.25, v + 0.25, 0, 3.1, { col: '#e8d7a4', solid: 1 }); K.block('plain', -14.35, -14.15, -28.3, -24.5, 3.1, 3.75, { col: '#2f62a8', sides: 'lrfbtu' });
  K.info(2.95, -3.9, 1.2, 'Đọc về cổng làng Mông Phụ', 'Cổng làng Mông Phụ', 'conglang');
}
