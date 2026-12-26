// Phố Phó Đức Chính beside the flower garden, seen in Street View (Google car, May 2026): the eating house with green glazed roofs on the moat side and the
// steel gate of the walking street, which stands with one foot on either pavement. Everything drives and walks under the gate. Built by vuonhoa.js in the frame of the garden.
import * as THREE from 'three';
import { canvas } from '../landkit.js';
import { lin } from '../townkit.js';

const lerp = (a, b, t) => a + (b - a) * t, TAU = Math.PI * 2;
let mesh = null;
/** Expanded metal: a net of flat diamonds one sees through. */
export const netting = () => mesh ||= new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.6, metalness: 0.25, alphaTest: 0.35, side: THREE.DoubleSide, name: 'gateNet', map: (() => {
  const t = canvas(256, 256, (g, w) => { g.clearRect(0, 0, w, w); g.lineWidth = 9; const n = 4, k = w / n; for (const [c, o] of [['#77785f', 1.5], ['#b9b797', -1]]) { g.strokeStyle = c; for (let i = -n; i <= 2 * n; i++) for (const s of [1, -1]) { g.beginPath(); g.moveTo(i * k + o, 0); g.lineTo((i + s * n) * k + o, w); g.stroke(); } } });
  t.wrapS = t.wrapT = THREE.RepeatWrapping; return t; })() });

const STEEL = '#8d938f', DARK = '#6d7472';
/** The gate. Its frame: u = across the street towards the garden, 0 = middle between its feet, v = away from Phố Lê Lợi; words look back to −v. `word` = number of the words. */
export function steelGate(K, word) {
  const V = [-0.55, 0.55], col = lin('#ffffff'), S = 0.9;
  const bar = (a, b, w = 0.07, c = STEEL) => K.sweep('plain', [a, b], w, w, { col: c, caps: false });
  /** One flat box of lattice: outline of four corners [u, y] (going round), its two faces of net, the rods along the edges and between the faces. n: how many fields the zigzag has. */
  const part = (q, { v = V, n = 0, net = true, w = 0.075 } = {}) => {
    for (const z of v) { if (net) K.m('net').quad(...q.map(([u, y]) => K.X(u, z, y)), null, col, K.f ? [K.dir(0, z)[0], 0, K.dir(0, z)[1]] : [0, 0, 1]); q.forEach((p, i) => { const r = q[(i + 1) % 4]; bar([p[0], z, p[1]], [r[0], z, r[1]], w); }); }
    for (const [u, y] of q) bar([u, v[0], y], [u, v[1], y], w * 0.8, DARK);
    for (let i = 0; i < n; i++) for (const [a, b] of [[0, 1], [3, 2]]) { const P = (t) => [lerp(q[a][0], q[b][0], t), lerp(q[a][1], q[b][1], t)], [s, e] = [P(i / n), P((i + 1) / n)], f = i % 2; K.near(() => { bar([s[0], v[f], s[1]], [e[0], v[1 - f], e[1]], 0.045, DARK); bar([e[0], v[0], e[1]], [e[0], v[1], e[1]], 0.045, DARK); }); }
  };
  // net pictures are laid in metres: quad() takes [u0, v0, u1, v1], so each face gets its own piece of the pattern
  const m = K.m('net'), was = m.quad.bind(m); m.quad = (a, b, c, d, uv, ...r) => was(a, b, c, d, [0, 0, Math.hypot(b[0] - a[0], b[2] - a[2], b[1] - a[1]) * S, Math.hypot(d[0] - a[0], d[2] - a[2], d[1] - a[1]) * S], ...r);
  for (const g of [-1, 1]) {
    const X = (a) => a * g; part([[X(7.5), 0.1], [X(5.95), 0.1], [X(4.35), 6.35], [X(5.5), 6.75]], { n: 7 });      // leaning leg on its pavement
    for (const u of [7.4, 6.05]) for (const z of V) { K.block('stone', Math.min(X(u - 0.2), X(u + 0.2)), Math.max(X(u - 0.2), X(u + 0.2)), z - 0.2, z + 0.2, 0, 0.12, { col: '#9b9d99' }); }
    K.wall(Math.min(X(7.55), X(5.9)), Math.max(X(7.55), X(5.9)), -0.7, 0.7, 0, 2.2);
    part([[X(8.75), 0], [X(7.75), 0], [X(7.75), 1.55], [X(8.75), 1.55]], { v: [-0.45, 0.45] }); K.wall(Math.min(X(8.75), X(7.75)), Math.max(X(8.75), X(7.75)), -0.5, 0.5, 0, 1.6);      // box of mesh beside the foot
    part([[X(2.4), 6.35], [X(1.1), 6.35], [X(1.55), 8.5], [X(2.05), 8.5]], { n: 3 });      // legs of the crown
    for (const z of V) { bar([X(4.6), z, 6.4], [X(2.05), z, 7.9], 0.06); bar([X(3.7), z, 6.4], [X(2.2), z, 7.2], 0.05); }      // stays
    part([[X(3.55), 8.0], [X(2.2), 8.75], [X(2.65), 9.45], [X(4.1), 8.85]]);      // tilted square with a key pattern
    for (const z of V) { const p = [[3.75, 8.75], [3.4, 8.3], [2.75, 8.65], [3, 9], [3.3, 8.85]]; p.slice(1).forEach((q, i) => bar([X(p[i][0]), z, p[i][1]], [X(q[0]), z, q[1]], 0.06, '#a9aea6')); }
    part([[X(2.3), 9.5], [X(1.45), 9.5], [X(1.45), 9.8], [X(2.3), 9.8]]); part([[X(2.3), 9.8], [X(1.95), 9.8], [X(1.95), 10.75], [X(2.3), 10.75]]); part([[X(1.95), 10.45], [X(1.2), 10.45], [X(1.2), 10.75], [X(1.95), 10.75]]); part([[X(1.5), 10.15], [X(1.2), 10.15], [X(1.2), 10.45], [X(1.5), 10.45]], { net: false });      // the fret at the top corners
  }
  part([[-5.4, 5.6], [5.4, 5.6], [5.4, 6.5], [-5.4, 6.5]], { n: 12 });      // the beam over the street
  { const A = Array.from({ length: 11 }, (_, i) => { const t = i / 5 - 1; return [t * 3.35, 5.5 - 0.62 * t * t]; }); for (const z of V) for (let i = 0; i < 10; i++) { const [a, b] = [A[i], A[i + 1]], up = (p) => [p[0], Math.max(p[1] + 0.02, 5.6 - 0.35 * (p[0] / 3.35) ** 2)]; bar([a[0], z, a[1] - 0.25], [b[0], z, b[1] - 0.25], 0.07); bar([up(a)[0], z, up(a)[1]], [up(b)[0], z, up(b)[1]], 0.06); if (i % 2) bar([a[0], z, a[1] - 0.25], [up(a)[0], z, up(a)[1]], 0.045, DARK); } }      // flat arch under it
  part([[-2.3, 8.45], [2.3, 8.45], [2.3, 9.5], [-2.3, 9.5]], { n: 5 }); part([[-1.05, 9.6], [1.05, 9.6], [1.05, 10.4], [-1.05, 10.4]], { n: 2 });
  // the words, once for each side of the gate
  K.text([-2.3, -0.66], [2.3, -0.66], 8.5, 9.45, [0, -1], word);
  // flowers and scrolls of painted sheet on both faces
  const flower = (u, y, r, z, n) => K.near(() => { const k = 25, P = (i, q) => { const a = i / k * TAU + 0.3, R = r * q * (0.72 + 0.28 * Math.abs(Math.cos(a * 2.5))); return K.X(u + Math.cos(a) * R, z, y + Math.sin(a) * R); }, N = [...K.dir(0, n)], f = [N[0], 0, N[1]], pl = K.m('plain'); for (let i = 0; i < k; i++) { pl.tri(K.X(u, z, y), P(i, 1), P(i + 1, 1), [0, 0], [0, 0], [0, 0], lin(i % 5 === 2 ? '#e9dfe0' : '#f4eff0'), f); const c = K.X(u, z + n * 0.02, y), Q = (j) => { const a = j / k * TAU; return K.X(u + Math.cos(a) * r * 0.2, z + n * 0.02, y + Math.sin(a) * r * 0.2); }; pl.tri(c, Q(i), Q(i + 1), [0, 0], [0, 0], [0, 0], lin('#d79ab0'), f); } });
  const scroll = (u, y, g, s, z) => K.near(() => { for (const [c, k, dy] of [['#3f86ad', 1, 0], ['#eef2f3', 0.72, 0.09]]) K.curl('plain', [u, z, y + dy * s], [g, 0], 1.5 * s * k, -28, 250, 0.03, 0.12 * s, { col: c, n: 9, tip: 0.4 }); });
  for (const [z, n] of [[-0.6, -1], [0.6, 1]]) {
    for (const [u, y, r] of [[0, 6.12, 0.62], [-2.5, 6.0, 0.4], [-1.9, 6.05, 0.4], [2.5, 6.0, 0.4], [1.95, 6.05, 0.38], [-4.9, 6.05, 0.4], [4.9, 6.05, 0.4], [-5.95, 3.75, 0.52], [5.95, 3.75, 0.52]]) flower(u, y, r, z, n);
    for (const [u, y, g, s] of [[0.7, 6.1, 1, 0.55], [-0.7, 6.1, -1, 0.55], [-3, 6.15, -1, 0.7], [3, 6.15, 1, 0.7], [-4.4, 6.1, 1, 0.5], [4.4, 6.1, -1, 0.5], [-5.6, 4.4, 1, 0.5], [5.6, 4.4, -1, 0.5]]) scroll(u, y, g, s, z);
  }
}

const GREEN = '#5d6d5c', CREAM = '#d8cbb0', JOINT = '#bfb094', WOOD = '#3d2a24', RED = '#8c3b32', PILLAR = '#6a4038';
/** The eating house. Its frame: u = 0 … 24.3 from its end at Phố Lê Lợi to the other end, v = 0 the front on the pavement, + towards the moat. */
export function eatingHouse(K) {
  const L = 24.3, tower = (a, b, end) => {
    K.block('granit', a - 0.12, b + 0.12, -0.12, 5.2, 0, 0.42, { col: RED }); K.box(a, b, 0, 5, 0.42, 3.5, CREAM); for (const y of [1.2, 2, 2.8]) K.near(() => K.box(a - 0.006, b + 0.006, -0.006, 5, y, y + 0.03, JOINT)); K.wall(a - 0.1, b + 0.1, -0.1, 5, 0, 3.4);
    // front: dark lattice window under a round-cornered frame, white fretwork below it
    const c = (a + b) / 2, w = 0.95; K.box(c - w - 0.12, c + w + 0.12, -0.05, 0, 1.2, 3.1, '#e7dcc4'); K.box(c - w, c + w, -0.07, 0, 1.3, 3, '#2a2322'); K.box(c - w, c + w, -0.1, 0, 0.5, 1.12, '#efece2');
    K.near(() => { for (let i = 0; i <= 4; i++) { const u = c - w + 0.03 + i * (2 * w - 0.06) / 4; K.box(u - 0.03, u + 0.03, -0.11, 0, 1.3, 3, WOOD); } for (const y of [1.3, 1.85, 2.45, 2.94]) K.box(c - w, c + w, -0.11, 0, y, y + 0.06, WOOD); for (let i = 0; i < 4; i++) { const u = c - w + 0.24 + i * 0.475; K.box(u - 0.15, u + 0.15, -0.105, 0, 0.62, 1, '#8f8a7e'); K.box(u - 0.05, u + 0.05, -0.115, 0, 0.6, 1.02, '#efece2'); } });
    for (const u of [a + 0.12, b - 0.12]) { K.lathe('granit', u, -0.32, 0, [[0.24, 0], [0.24, 0.42], [0.14, 0.44]], { col: RED, n: 10 }); K.lathe('plain', u, -0.32, 0.42, [[0.13, 0], [0.12, 2.9]], { col: PILLAR, n: 10 }); K.wall(u - 0.2, u + 0.2, -0.5, -0.1, 0, 2.8); }
    // the end wall away from the middle: windows of the same kind
    const e = end < 0 ? a : b; K.box(Math.min(e, e + end * 0.06), Math.max(e, e + end * 0.06), 1.4, 3.4, 1.2, 2.9, '#2a2322');
    K.roof4(a - 0.95, b + 0.95, -0.95, 5.8, 3.2, 2.5, { type: 'hip', cut: 0.42, lift: 0.42, out: 0.2, curve: 1.15, col: GREEN, ridgeCol: '#b7b2a0', under: '#7a6a58', rw: 0.16, rh: 0.2, curls: 0.4, seg: 14 });
    K.box(a + 0.25, b - 0.25, 0.3, 4.6, 3.6, 5.5, CREAM); K.box(a + 0.5, b - 0.5, 0.25, 4.65, 4.15, 5.0, '#2a2322'); K.box(a + 0.2, b - 0.2, 0.7, 4.2, 4.15, 5.0, '#2a2322');
    K.near(() => { for (let i = 0; i < 3; i++) { const u0 = a + 0.62 + i * (b - a - 1.24) / 3, d = (b - a - 1.24) / 3 - 0.06; for (const [x0, x1, y0, y1] of [[0, d, 4.24, 4.29], [0, d, 4.86, 4.91], [0, 0.05, 4.24, 4.91], [d - 0.05, d, 4.24, 4.91], [d * 0.28, d * 0.72, 4.42, 4.47], [d * 0.28, d * 0.72, 4.68, 4.73]]) K.box(u0 + x0, u0 + x1, 0.2, 0.26, y0, y1, '#7d4a3c'); } });
    K.roof4(a - 0.95, b + 0.95, -0.85, 5.7, 5.35, 2.35, { type: 'hip', ridge: 0.5, lift: 0.5, out: 0.22, curve: 1.2, col: GREEN, ridgeCol: '#b7b2a0', under: '#7a6a58', rw: 0.17, rh: 0.2, ends: 0, curls: 0.45, seg: 14 });
    K.lathe('plain', c, 2.42, 7.6, [[0.12, 0], [0.16, 0.12], [0.06, 0.22], [0.1, 0.32], [0.03, 0.5], [0, 0.7]], { col: '#4a4f4a', n: 8 });
    K.near(() => { for (const u of [a - 0.55, b + 0.55]) for (const y of [2.72, 4.85]) lantern(u, -0.6, y); });
  }, lantern = (u, v, y) => { K.blob('plain', u, v, y, [0.24, 0.21, 0.24], { col: '#c8241c', n: 9, k: 5 }); K.box(u - 0.09, u + 0.09, v - 0.09, v + 0.09, y + 0.19, y + 0.24, '#d9a93c'); K.box(u - 0.07, u + 0.07, v - 0.07, v + 0.07, y - 0.42, y - 0.2, '#d9a93c'); };
  tower(0, 3.7, -1); tower(L - 3.9, L, 1);
  // between the towers: one long hall set back under its eaves, the entrance in front of it with steps and its own roof
  const a = 3.7, b = L - 3.9; K.block('granit', a, b, 0.2, 5, 0, 0.36, { col: '#8f8b82', floor: 1 }); K.box(a, b, 1.5, 6.4, 0.36, 3.3, CREAM); K.wall(a, b, 1.5, 6.4, 0, 3.3);
  for (const [s, e, d] of [[4.3, 5.9, 0], [6.3, 7.9, 0], [14, 15.6, 1], [16.1, 17.7, 0], [18.3, 20, 0]]) { K.box(s, e, 1.44, 1.5, d ? 0.36 : 0.85, 2.85, WOOD); K.box(s + 0.12, e - 0.12, 1.42, 1.46, d ? 0.5 : 1, 2.7, '#1f1a1a'); K.near(() => { for (let i = 1; i < 4; i++) { const u = lerp(s, e, i / 4); K.box(u - 0.03, u + 0.03, 1.4, 1.46, d ? 0.36 : 0.85, 2.85, '#6a3f34'); } K.box(s, e, 1.4, 1.46, 2.1, 2.16, '#6a3f34'); }); }
  for (const u of [4.2, 6.1, 8, 13.6, 15.8, 18, 20.2]) { K.lathe('plain', u, 0.35, 0.36, [[0.17, 0], [0.13, 0.12], [0.12, 2.85]], { col: PILLAR, n: 9 }); K.wall(u - 0.14, u + 0.14, 0.2, 0.5, 0, 2.8); }
  { const e0 = 8.4, e1 = 13.2; K.stairs?.(e0 + 0.9, e1 - 0.9, -0.1, 0.36, { rise: 0.18, run: 0.32, mat: 'granit', col: '#a9543f', cheek: 0.2 }); K.box(e0, e0 + 0.55, 0, 1.5, 0.36, 3.6, CREAM); K.box(e1 - 0.55, e1, 0, 1.5, 0.36, 3.6, CREAM); for (const u of [e0, e1 - 0.55]) K.wall(u, u + 0.55, 0, 1.5, 0, 3.4); K.box(e0 + 0.55, e1 - 0.55, 1.4, 1.5, 0.36, 3, '#241d1c'); K.box(e0 + 0.55, e1 - 0.55, 0.1, 0.25, 3, 3.6, '#3a2a5a');
    K.roof4(e0 - 0.9, e1 + 0.9, -0.9, 5.6, 3.65, 1.75, { type: 'hip', ridge: 1.6, lift: 0.4, out: 0.2, curve: 1.15, col: GREEN, ridgeCol: '#b7b2a0', under: '#7a6a58', rw: 0.17, rh: 0.22, ends: 0.4, curls: 0.4, seg: 14 }); }
  K.roof4(a - 0.4, b + 0.4, -0.5, 7, 3.15, 1.55, { type: 'hip', ridge: 13, lift: 0.1, out: 0, curve: 1.08, col: GREEN, ridgeCol: '#b7b2a0', under: '#7a6a58', rw: 0.16, rh: 0.2, ends: 0, curls: 0, seg: 12 });
  // roof of green glass on thin posts behind, over the edge of the moat
  K.box(1, L - 1.4, 5, 7.2, 2.9, 2.98, '#8ea596'); for (const u of [1.2, 6.5, 12, 17.5, L - 1.6]) K.box(u - 0.05, u + 0.05, 7, 7.1, 0, 2.9, '#7c8482');
  K.near(() => {      // little red flags along the eaves, plants in tubs, the two balls of coloured lanterns
    const pl = K.m('plain'), N = K.dir(0, -1); for (let i = 0; i < 46; i++) { const u = 3.9 + i * 0.35; if (u > 8 && u < 13.8) continue; const c = lin(i % 2 ? '#d23a24' : '#e0702a'); pl.tri(K.X(u, -0.3, 2.95), K.X(u + 0.26, -0.3, 2.95), K.X(u + 0.13, -0.3, 2.62), [0, 0], [0, 0], [0, 0], c, [N[0], 0, N[1]]); pl.tri(K.X(u + 0.26, -0.29, 2.95), K.X(u, -0.29, 2.95), K.X(u + 0.13, -0.29, 2.62), [0, 0], [0, 0], [0, 0], c, [-N[0], 0, -N[1]]); }
    for (const [u, v] of [[-0.6, -0.9], [4.6, -0.5], [7.9, -0.6], [13.9, -0.6], [L + 0.5, -0.7]]) K.pot(u, v, 0, 1.05, { col: '#dedbd0', plant: 'buihoa', size: 0.5 });
    const T = ['#d23a24', '#e6b52a', '#3f8a4a', '#2f6fb0', '#d9688a', '#e8e4d8', '#e07a2a']; K.box(15.3, 15.36, -1.5, -1.44, 0, 2.7, '#3a3a3c'); for (let i = 0; i < 22; i++) { const s = i * 2.399, r = 0.6 * Math.sqrt((i % 11) / 11 + 0.05); K.blob('plain', 15.33 + Math.cos(s) * r, -1.47, 2.0 + Math.sin(s) * r * 0.95, [0.14, 0.14, 0.14], { col: T[i % 7], n: 7, k: 4 }); }
  });
}

/** Tower of white and yellow pipes in a round bed of red flowers, which stood beside Phố Nguyễn Thái Học (picture of December 2023). Its frame: (0, 0) = middle, v+ away from the street. */
export function pipeTower(K) {
  K.lathe('stone', 0, 0, 0, [[2.9, 0], [2.9, 0.34], [2.62, 0.38], [2.6, 0.26]], { col: '#eceae2', n: 28 }); K.lathe('plain', 0, 0, 0, [[2.62, 0.27], [0, 0.42]], { col: '#4d6a34', n: 20 });
  for (let i = 0; i < 8; i++) { const a = i / 8 * TAU, B = K.sub(Math.cos(a) * 2.2, Math.sin(a) * 2.2, -Math.sin(a), Math.cos(a)); B.wall(-1.15, 1.15, -0.6, 0.65, 0, 1.2); }
  K.near(() => { for (let i = 0; i < 74; i++) { const a = i * 2.39996, r = 0.75 + 1.75 * Math.sqrt((i % 37 + 0.5) / 37), c = i % 7 === 0 ? '#e9c23a' : i % 4 === 0 ? '#d9484a' : '#c4242c'; K.blob('plain', Math.cos(a) * r, Math.sin(a) * r, 0.42, [0.2, 0.13, 0.2], { col: c, n: 6, k: 4 }); } });
  // three rings of pipes; each ring climbs once round the middle, so the top is a slanting line seen from every side
  for (const [R, n, lo, hi, w] of [[0.95, 20, 1.5, 4.3, 0.075], [0.62, 14, 2.6, 5.6, 0.08], [0.3, 8, 4.4, 6.9, 0.085]]) for (let i = 0; i < n; i++) { const a = i / n * TAU + 0.9, H = lerp(lo, hi, 0.5 - 0.5 * Math.cos(a + R * 2)); K.lathe('plain', Math.cos(a) * R, Math.sin(a) * R, 0.35, [[w, 0], [w, H], [0, H + 0.12]], { col: i % 3 === 1 ? '#e6cf6a' : '#f3f1ea', n: 6 }); }
  for (const [R, y] of [[0.97, 1.4], [0.97, 2.4], [0.66, 3.2]]) K.near(() => { const p = Array.from({ length: 17 }, (_, i) => [Math.cos(i / 16 * TAU) * R, Math.sin(i / 16 * TAU) * R, y]); K.tube('plain', p, 0.03, { col: '#d9c25a', n: 4, size: () => 1 }); });
  // white scrolls that spring from its foot
  for (let i = 0; i < 6; i++) { const a = i / 6 * TAU + 0.3, c = Math.cos(a), s = Math.sin(a); K.tube('plain', [[c * 1.05, s * 1.05, 0.4], [c * 1.35, s * 1.35, 1.35], [c * 1.8, s * 1.8, 1.55], [c * 2.05, s * 2.05, 1.1], [c * 1.85, s * 1.85, 0.85]], 0.055, { col: i % 2 ? '#f3f1ea' : '#e6cf6a', n: 5, size: () => 1 }); }
}
