// Surfaces for the historic buildings, drawn by code: old lime plaster, dark timber, square floor tiles, and one sheet of carved work
// (panel doors, turned rails, round windows, dragon panels, balusters, church windows and doors …). Nothing is taken from photographs.
import * as THREE from 'three';
import { canvas } from '../landkit.js';
import { hash, lateriteTexture, brickTexture, stoneTexture, mossy } from '../townkit.js';

const tiling = (t) => { t.wrapS = t.wrapT = THREE.RepeatWrapping; return t; }, std = (o) => new THREE.MeshStandardMaterial({ roughness: 0.92, vertexColors: true, ...o });

/** Lime plaster with damp clouds, dirty runs of rain and hairline cracks. White: the vertex colour gives the paint. One tile = 4 m. */
const plaster = () => tiling(canvas(512, 512, (g, w, h) => {
  g.fillStyle = '#f6f3ea'; g.fillRect(0, 0, w, h);
  const both = (f, y, r) => { f(y); if (y + r > h) f(y - h); if (y - r < 0) f(y + h); };
  for (let i = 0; i < 150; i++) { const r = 12 + hash(i, 1) * 58, x = hash(i, 3) * w, k = hash(i, 2); both((y) => { g.fillStyle = k < 0.55 ? `rgba(120,112,88,${0.02 + k * 0.05})` : `rgba(255,253,244,${0.05 + k * 0.05})`; g.beginPath(); g.ellipse(x, y, r, r * (0.6 + k * 0.5), k * 3, 0, 7); g.fill(); }, hash(i, 4) * h, r); }
  for (let i = 0; i < 80; i++) { const x = hash(i, 5) * w, l = 40 + hash(i, 7) * 190, b = 1 + hash(i, 8) * 5; both((y) => { const gr = g.createLinearGradient(0, y, 0, y + l); gr.addColorStop(0, 'rgba(66,64,52,0)'); gr.addColorStop(0.15, `rgba(66,64,52,${0.08 + hash(i, 9) * 0.12})`); gr.addColorStop(1, 'rgba(66,64,52,0)'); g.fillStyle = gr; for (let k = 0; k < 5; k++) { g.globalAlpha = [0.3, 0.55, 0.7, 0.55, 0.3][k]; g.fillRect(x - b + k * b * 0.6, y + (k % 2) * 7, b * 0.75, l); } g.globalAlpha = 1; }, hash(i, 6) * h, l); }
  g.strokeStyle = 'rgba(70,62,50,0.28)'; g.lineWidth = 1; for (let i = 0; i < 9; i++) { let x = hash(i, 11) * w, y = hash(i, 12) * h * 0.8; g.beginPath(); g.moveTo(x, y); for (let k = 0; k < 7; k++) { x += (hash(i, k, 13) - 0.5) * 34; y += 6 + hash(i, k, 14) * 16; g.lineTo(x, y); } g.stroke(); }
}));
/** Planed ironwood: grain along v, joints between the planks. Middle brown, the vertex colour makes it darker or red. One tile = 1 m. */
const wood = () => tiling(canvas(256, 256, (g, w, h) => {
  for (let p = 0; p < 4; p++) { const k = 0.9 + hash(p, 21) * 0.2; g.fillStyle = `rgb(${Math.round(176 * k)},${Math.round(142 * k)},${Math.round(112 * k)})`; g.fillRect(p * 64, 0, 64, h); for (let i = 0; i < 13; i++) { g.fillStyle = `rgba(62,38,22,${0.08 + hash(p, i, 22) * 0.16})`; g.fillRect(p * 64 + hash(p, i, 23) * 62, 0, 1 + hash(p, i, 24) * 2, h); } g.fillStyle = 'rgba(30,18,10,0.6)'; g.fillRect(p * 64, 0, 2, h); }
  for (let i = 0; i < 6; i++) { g.strokeStyle = 'rgba(56,34,20,0.35)'; g.lineWidth = 1.5; g.beginPath(); g.ellipse(hash(i, 25) * w, hash(i, 26) * h, 3 + hash(i, 27) * 4, 8 + hash(i, 28) * 10, 0, 0, 7); g.stroke(); }
}));
/** Square terracotta floor tiles, 30 cm, worn and mossy in the joints. One tile of the picture = 1.2 m. */
const terra = () => tiling(canvas(512, 512, (g, w) => {
  g.fillStyle = '#5d5140'; g.fillRect(0, 0, w, w); const n = 4, s = w / n;
  for (let r = 0; r < n; r++) for (let c = 0; c < n; c++) { const k = 0.84 + hash(r, c, 31) * 0.28; g.fillStyle = `rgb(${Math.min(255, Math.round(178 * k))},${Math.round(98 * k)},${Math.round(72 * k)})`; g.fillRect(c * s + 3, r * s + 3, s - 6, s - 6); for (let i = 0; i < 16; i++) { g.fillStyle = hash(r * 9 + c, i, 32) < 0.6 ? 'rgba(66,42,30,0.12)' : 'rgba(226,190,160,0.12)'; g.beginPath(); g.ellipse(c * s + 14 + hash(r, c, i, 33) * (s - 28), r * s + 14 + hash(c * 5 + r, i, 34) * (s - 28), 3 + hash(i, r, 35) * 12, 3 + hash(i, c, 36) * 8, 0, 0, 7); g.fill(); } }
}));

// ------------------------------------------------------------------ the sheet of carved work: 4 × 4 pictures
export const ART = { doors: 0, turned: 1, tho: 2, dragon: 3, baluster: 4, louvre: 5, glass: 6, churchDoor: 7, rose: 8, gable: 9, scroll: 10, lattice: 11, altar: 12, planks: 13, vents: 14, board: 15 };
const Q = 384;
export const artUV = (id) => { const c = id % 4, r = id >> 2, e = 0.003; return [c / 4 + e, 1 - (r + 1) / 4 + e, (c + 1) / 4 - e, 1 - r / 4 - e]; };
/** A part of a picture: fractions from its upper left corner. */
export const artSub = (id, x0, y0, x1, y1) => { const [a, b, c, e] = artUV(id), w = c - a, h = e - b; return [a + w * x0, e - h * y1, a + w * x1, e - h * y0]; };
const sheet = () => canvas(Q * 4, Q * 4, (g) => {
  const S = Q, R = (c, x, y, w, h) => { g.fillStyle = c; g.fillRect(x, y, w, h); }, line = (c, w, ...p) => { g.strokeStyle = c; g.lineWidth = w; g.beginPath(); p.forEach((q, i) => (i ? g.lineTo(...q) : g.moveTo(...q))); g.stroke(); }, disc = (c, x, y, r, ry = r) => { g.fillStyle = c; g.beginPath(); g.ellipse(x, y, r, ry, 0, 0, 7); g.fill(); }, ring = (c, w, x, y, r, a = 0, b = 6.3) => { g.strokeStyle = c; g.lineWidth = w; g.beginPath(); g.arc(x, y, r, a, b); g.stroke(); };
  const curl = (c, w, x, y, r, dir = 1) => { g.strokeStyle = c; g.lineWidth = w; g.beginPath(); for (let i = 0; i <= 26; i++) { const a = i * 0.42, q = r * (1 - i / 30); const X = x + Math.cos(a) * q * dir, Y = y + Math.sin(a) * q; i ? g.lineTo(X, Y) : g.moveTo(X, Y); } g.stroke(); };
  const lancet = (x0, x1, y0, ys) => { const w = x1 - x0; g.beginPath(); g.moveTo(x0, S); g.lineTo(x0, ys); g.quadraticCurveTo(x0 + w * 0.04, y0 + (ys - y0) * 0.35, x0 + w / 2, y0); g.quadraticCurveTo(x1 - w * 0.04, y0 + (ys - y0) * 0.35, x1, ys); g.lineTo(x1, S); g.closePath(); };
  // a dragon seen from the side: a winding body with scales, mane, claws, among clouds
  const dragon = (body, light) => {
    const at = (t) => [S * (0.1 + t * 0.74), S * (0.5 + Math.sin(t * 11) * 0.17 * (1 - t * 0.25))]; for (let i = 0; i <= 90; i++) { const t = i / 90, [x, y] = at(t); disc(body, x, y, S * (0.028 + 0.034 * Math.sin(Math.PI * Math.min(1, t * 1.15 + 0.08)))); }
    for (let i = 2; i < 88; i += 2) { const [x, y] = at(i / 90); ring(light, 2, x, y, S * 0.03, 3.5, 6); }
    const [hx, hy] = at(1); disc(body, hx + S * 0.03, hy, S * 0.075, S * 0.06); disc(body, hx + S * 0.1, hy + S * 0.02, S * 0.045, S * 0.03); disc(light, hx + S * 0.045, hy - S * 0.02, S * 0.013); for (let i = 0; i < 5; i++) line(light, 5, [hx, hy - 4], [hx - S * (0.05 + i * 0.022), hy - S * (0.13 - i * 0.03)]);
    for (const t of [0.24, 0.5, 0.76]) { const [x, y] = at(t); for (const d of [-1, 0, 1]) line(body, 6, [x, y], [x + d * 12, y + S * 0.13]); }
    for (const [x, y, r, d] of [[0.14, 0.16, 0.06, 1], [0.4, 0.13, 0.05, -1], [0.66, 0.15, 0.06, 1], [0.88, 0.18, 0.045, -1], [0.16, 0.86, 0.055, -1], [0.42, 0.88, 0.05, 1], [0.7, 0.86, 0.06, -1], [0.9, 0.84, 0.045, 1]]) curl(light, 5, x * S, y * S, r * S, d);
  };
  const draw = [
    // 0 panel doors (cửa bức bàn), four leaves
    () => { R('#2b1a10', 0, 0, S, S); const w = S / 4; for (let i = 0; i < 4; i++) { const x = i * w; R('#4d2f1c', x + 4, 6, w - 8, S - 6); R('#5e3b25', x + 8, 10, w - 16, S - 14); R('#21130b', x + 14, 18, w - 28, S * 0.26); for (let k = 0; k < 5; k++) { const c = x + 21 + k * (w - 42) / 4; R('#7a5234', c - 3, 20, 6, S * 0.25); disc('#8d6242', c, S * 0.1, 6, 9); disc('#8d6242', c, S * 0.2, 6, 9); } R('#4a2d1b', x + 14, S * 0.35, w - 28, S * 0.1); curl('#8d6242', 3, x + w * 0.36, S * 0.4, 14); curl('#8d6242', 3, x + w * 0.66, S * 0.4, 14, -1); R('#4a2d1b', x + 14, S * 0.49, w - 28, S * 0.36); R('#6b452c', x + 20, S * 0.51, w - 40, S * 0.32); R('#53331f', x + 27, S * 0.53, w - 54, S * 0.28); R('#4a2d1b', x + 14, S * 0.88, w - 28, S * 0.08); } R('#1b0f08', S / 2 - 2, 8, 4, S); disc('#a88a55', S / 2 - 12, S * 0.6, 7); disc('#a88a55', S / 2 + 12, S * 0.6, 7); },
    // 1 rail of turned wooden bars
    () => { R('#5b3a26', 0, 6, S, 34); R('#7a5238', 0, 10, S, 8); R('#5b3a26', 0, S - 42, S, 34); for (let i = 0; i < 9; i++) { const x = (i + 0.5) * S / 9; R('#4f3120', x - 7, 38, 14, S - 80); for (const [y, r, k] of [[0.2, 13, 16], [0.36, 10, 22], [0.5, 15, 14], [0.64, 10, 22], [0.8, 13, 16]]) { disc('#5f3d28', x, y * S, r, k); disc('#83593c', x - 4, y * S, 3, k * 0.7); } } },
    // 2 round window with the character for long life
    () => { disc('#cfc7b2', S / 2, S / 2, S * 0.49); disc('#efe8d6', S / 2, S / 2, S * 0.465); disc('#241d18', S / 2, S / 2, S * 0.385); const c = '#ded5bf', b = (x, y, w, h) => R(c, S * x, S * y, S * w, S * h); ring(c, 11, S / 2, S / 2, S * 0.36); b(0.485, 0.14, 0.03, 0.72); for (const [y, w] of [[0.22, 0.26], [0.31, 0.44], [0.4, 0.34], [0.49, 0.64], [0.58, 0.34], [0.67, 0.44], [0.76, 0.26]]) b(0.5 - w / 2, y, w, 0.026); for (const x of [0.29, 0.685]) { b(x, 0.31, 0.026, 0.1); b(x, 0.58, 0.026, 0.1); } },
    // 3 dragon in relief, gold on red
    () => { R('#7e2418', 0, 0, S, S); R('#c79a45', 10, 10, S - 20, S - 20); R('#8f2c1c', 20, 20, S - 40, S - 40); dragon('#c2923f', '#f0cf7c'); },
    // 4 stone balusters
    () => { R('#d5d0c2', 0, 0, S, 44); R('#efebdf', 0, 6, S, 10); R('#b7b1a1', 0, 38, S, 6); R('#cfc9ba', 0, S - 50, S, 50); R('#e6e1d3', 0, S - 50, S, 8); for (let i = 0; i < 6; i++) { const x = (i + 0.5) * S / 6; for (let y = 44; y < S - 50; y += 3) { const t = (y - 44) / (S - 94), r = 9 + 15 * Math.exp(-(((t - 0.66) / 0.17) ** 2)) + 7 * Math.exp(-(((t - 0.16) / 0.07) ** 2)); R('#c9c3b3', x - r, y, r * 2, 3.5); R('#eae5d8', x - r * 0.6, y, r * 0.7, 3.5); R('#a19b8b', x + r * 0.55, y, r * 0.42, 3.5); } } },
    // 5 pointed window with louvres
    () => { lancet(6, S - 6, 4, S * 0.42); g.fillStyle = '#e9e6dc'; g.fill(); lancet(38, S - 38, 44, S * 0.44); g.fillStyle = '#2d3634'; g.fill(); g.save(); lancet(38, S - 38, 44, S * 0.44); g.clip(); for (let y = 40; y < S; y += 17) { R('#59655f', 0, y, S, 6); R('#161c1b', 0, y + 10, S, 4); } R('#3d4845', S / 2 - 6, 0, 12, S); g.restore(); },
    // 6 pointed window with coloured glass
    () => { lancet(6, S - 6, 4, S * 0.42); g.fillStyle = '#d8d6c9'; g.fill(); g.save(); lancet(40, S - 40, 46, S * 0.44); g.clip(); R('#23313d', 0, 0, S, S); const C = ['#3f6f9a', '#b3503c', '#d3a63c', '#4c8a63', '#7a5b9a', '#5f8fb3']; for (let r = 0; r < 12; r++) for (let c = 0; c < 7; c++) { g.fillStyle = C[Math.floor(hash(r, c, 41) * 6)]; const x = c * 58 + (r % 2) * 29 - 10, y = r * 34; g.beginPath(); g.moveTo(x + 27, y); g.lineTo(x + 52, y + 32); g.lineTo(x + 27, y + 64); g.lineTo(x + 2, y + 32); g.closePath(); g.fill(); } R('#d8d6c9', S / 2 - 6, 0, 12, S); R('#d8d6c9', 0, S * 0.5, S, 9); g.restore(); },
    // 7 church door under a pointed arch
    () => { lancet(4, S - 4, 2, S * 0.4); g.fillStyle = '#dcd8ca'; g.fill(); g.save(); lancet(30, S - 30, 34, S * 0.42); g.clip(); R('#5e241b', 0, 0, S, S); for (let x = 30; x < S; x += 27) { R('#7a3226', x + 2, 0, 20, S); R('#431811', x + 23, 0, 4, S); } R('#3b140e', 0, S * 0.4, S, 12); for (const y of [0.52, 0.86]) for (const [a, b] of [[34, S / 2 - 34], [S - 34, S / 2 + 34]]) { line('#241d1a', 8, [a, y * S], [b, y * S]); disc('#241d1a', b, y * S, 9); } R('#2a0d08', S / 2 - 3, S * 0.41, 6, S); ring('#d9b25a', 6, S / 2, S * 0.26, S * 0.09); R('#d9b25a', S / 2 - 3, S * 0.18, 6, S * 0.16); R('#d9b25a', S / 2 - S * 0.06, S * 0.235, S * 0.12, 6); disc('#c9a24a', S / 2 - 15, S * 0.68, 7); disc('#c9a24a', S / 2 + 15, S * 0.68, 7); g.restore(); },
    // 8 rose window
    () => { disc('#dedbd0', S / 2, S / 2, S * 0.49); disc('#b9b6aa', S / 2, S / 2, S * 0.43); disc('#26323c', S / 2, S / 2, S * 0.4); const C = ['#4f82ad', '#b7533e', '#d6ab44', '#4d8c66']; for (let i = 0; i < 8; i++) { const a = i * Math.PI / 4; disc(C[i % 4], S / 2 + Math.cos(a) * S * 0.255, S / 2 + Math.sin(a) * S * 0.255, S * 0.085); ring('#dedbd0', 9, S / 2 + Math.cos(a) * S * 0.255, S / 2 + Math.sin(a) * S * 0.255, S * 0.095); } disc('#d6ab44', S / 2, S / 2, S * 0.1); ring('#dedbd0', 10, S / 2, S / 2, S * 0.12); },
    // 9 carved board under the ridge end
    () => { R('#4a2c1c', 0, 0, S, S); for (let y = 0; y < S; y += 32) R('#3a2114', 0, y, S, 3); const c = '#a87c48', d = '#c99f62'; disc('#6d4328', S / 2, S * 0.66, S * 0.17, S * 0.15); for (const k of [-1, 1]) { disc('#e8d9ae', S / 2 + k * S * 0.07, S * 0.62, 13); disc('#1a0f08', S / 2 + k * S * 0.07, S * 0.62, 6); curl(c, 8, S / 2 + k * S * 0.2, S * 0.56, S * 0.07, k); curl(c, 8, S / 2 + k * S * 0.31, S * 0.72, S * 0.075, k); curl(c, 7, S / 2 + k * S * 0.42, S * 0.85, S * 0.06, k); curl(c, 7, S / 2 + k * S * 0.11, S * 0.38, S * 0.06, k); line(d, 7, [S / 2 + k * 8, S * 0.5], [S / 2 + k * S * 0.12, S * 0.44], [S / 2 + k * S * 0.1, S * 0.5]); } R(d, S / 2 - S * 0.09, S * 0.75, S * 0.18, 9); for (let i = -4; i <= 4; i++) R('#e8d9ae', S / 2 + i * 13 - 4, S * 0.765, 8, 12); curl(d, 7, S / 2, S * 0.22, S * 0.05); },
    // 10 scroll (cuốn thư): a field for words between two rolls
    () => { R('#a2783a', S * 0.06, S * 0.3, S * 0.88, S * 0.4); R('#f1e7c8', S * 0.1, S * 0.335, S * 0.8, S * 0.33); for (const k of [0.045, 0.955]) { R('#8f3323', S * k - 13, S * 0.2, 26, S * 0.6); R('#c9604a', S * k - 7, S * 0.2, 6, S * 0.6); disc('#c79a45', S * k, S * 0.19, 17); disc('#c79a45', S * k, S * 0.81, 17); } for (const y of [0.24, 0.76]) for (let i = 0; i < 6; i++) curl('#b98a42', 6, S * (0.2 + i * 0.12), S * y, 19, i % 2 ? 1 : -1); },
    // 11 square lattice (chữ triện)
    () => { const c = '#6d4a31'; g.strokeStyle = c; g.lineWidth = 9; g.strokeRect(6, 6, S - 12, S - 12); const n = 4, s = S / n; for (let r = 0; r < n; r++) for (let k = 0; k < n; k++) { const x = k * s, y = r * s; line(c, 8, [x, y + s * 0.5], [x + s * 0.3, y + s * 0.5], [x + s * 0.3, y + s * 0.2], [x + s * 0.7, y + s * 0.2], [x + s * 0.7, y + s * 0.8], [x + s * 0.3, y + s * 0.8]); line(c, 8, [x + s * 0.7, y + s * 0.5], [x + s, y + s * 0.5]); line(c, 8, [x + s * 0.5, y], [x + s * 0.5, y + s * 0.2]); line(c, 8, [x + s * 0.5, y + s * 0.8], [x + s * 0.5, y + s]); } },
    // 12 front of an altar table, red lacquer and gilding
    () => { R('#7d1f16', 0, 0, S, S); R('#d0a24a', 0, 0, S, 26); R('#8f281b', 0, 10, S, 8); R('#d0a24a', 0, S * 0.3, S, 8); R('#d0a24a', 0, S * 0.84, S, 10); for (let i = 0; i < 4; i++) { const x = i * S / 4; R('#d0a24a', x, 26, 7, S); R('#a83a28', x + 16, S * 0.35, S / 4 - 26, S * 0.45); curl('#e2ba62', 6, x + S * 0.125, S * 0.57, S * 0.07, i % 2 ? 1 : -1); for (const y of [0.42, 0.73]) for (const k of [0.07, 0.18]) curl('#c9984a', 4, x + S * k, S * y, 13); curl('#e2ba62', 5, x + S * 0.125, S * 0.19, 21, i % 2 ? 1 : -1); } for (let i = 0; i < 16; i++) disc('#d0a24a', (i + 0.5) * S / 16, S * 0.92, 8, 14); },
    // 13 gate of heavy planks with studs
    () => { R('#2e1d13', 0, 0, S, S); for (let i = 0; i < 6; i++) { const x = i * S / 6, k = 0.9 + hash(i, 43) * 0.2; R(`rgb(${Math.round(92 * k)},${Math.round(60 * k)},${Math.round(40 * k)})`, x + 2, 0, S / 6 - 4, S); for (let j = 0; j < 7; j++) R('rgba(32,18,10,0.3)', x + 5 + hash(i, j, 44) * 48, 0, 2, S); } for (const y of [0.14, 0.5, 0.86]) { R('#3f281a', 0, S * y - 17, S, 34); R('#5c3d29', 0, S * y - 17, S, 6); for (let i = 0; i < 12; i++) disc('#1c1613', (i + 0.5) * S / 12, S * y, 6); } R('#170d07', S / 2 - 3, 0, 6, S); ring('#1c1613', 7, S / 2 - 30, S * 0.6, 14); ring('#1c1613', 7, S / 2 + 30, S * 0.6, 14); },
    // 14 pierced tiles in the lemon-flower pattern
    () => { const n = 4, s = S / n; g.strokeStyle = '#c9b48f'; g.lineWidth = 17; for (let r = 0; r <= n; r++) { R('#c9b48f', 0, r * s - 7, S, 14); R('#c9b48f', r * s - 7, 0, 14, S); } for (let r = 0; r < n; r++) for (let k = 0; k < n; k++) for (const [x, y, a] of [[0, 0, 0], [1, 0, 1.571], [1, 1, 3.142], [0, 1, 4.712]]) ring('#bfa67c', 12, (k + x) * s, (r + y) * s, s * 0.5, a, a + 1.571); },
    // 15 lacquered board with a gilt frame
    () => { R('#c79a45', 0, 0, S, S); R('#8a5f22', 12, 12, S - 24, S - 24); R('#d8ae5a', 18, 18, S - 36, S - 36); R('#6d1a12', 34, 34, S - 68, S - 68); for (let i = 0; i < 9; i++) for (const y of [23, S - 23]) curl('#7d5a22', 3, (i + 0.5) * S / 9, y, 8); },
  ];
  draw.forEach((f, i) => { g.save(); g.translate((i % 4) * S, (i >> 2) * S); g.beginPath(); g.rect(0, 0, S, S); g.clip(); f(); g.restore(); });
});

let M = null, PLASTER = null; const lime = () => PLASTER ||= plaster();
/** Materials of all historic buildings, made once. */
/** Plain paint that gives off k times its own colour. */
const glowing = (k) => { const m = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.75, side: THREE.DoubleSide, name: 'ntRoom' + k }); m.onBeforeCompile = (s) => { s.fragmentShader = s.fragmentShader.replace('#include <emissivemap_fragment>', `#include <emissivemap_fragment>\ntotalEmissiveRadiance += diffuseColor.rgb * ${k.toFixed(2)};`); }; m.customProgramCacheKey = () => 'ntRoom' + k; return m; };
export const skins = () => M ||= {
  laterite: mossy(std({ map: lateriteTexture(), roughness: 1, name: 'heritageLaterite' }), 99), ong: mossy(std({ map: lateriteTexture({ joint: '#b09a78', cols: ['#6f4d39', '#644332', '#785541', '#5a3d2e', '#7f5e47', '#6b4b3a'], gap: 13 }), roughness: 1, name: 'heritageOng' }), 99), brick: mossy(std({ map: brickTexture('#8f4a37', '#a99a84'), roughness: 1, name: 'heritageBrick' }), 99),
  plaster: std({ map: lime(), name: 'heritagePlaster' }), wash: mossy(std({ map: lime(), name: 'villageWash' }), 99), gach: mossy(std({ map: brickTexture('#c09c8a', '#968c7e'), roughness: 1, name: 'villageBrick' }), 99), stone: std({ map: tiling(stoneTexture('#d2cec2')), roughness: 0.95, name: 'heritageStone' }), wood: std({ map: wood(), roughness: 0.78, name: 'heritageWood' }), terra: std({ map: terra(), roughness: 0.95, name: 'heritageFloor' }),
  room: glowing(0.3), lamp: glowing(1.5), glass: Object.assign(new THREE.MeshStandardMaterial({ color: 0x9fc0cc, roughness: 0.08, metalness: 0.35, transparent: true, opacity: 0.32, vertexColors: true, side: THREE.DoubleSide, forceSinglePass: true, depthWrite: false, name: 'ntGlass' }), {}),      // rooms are lit by their own lamps: everything in them glows a little (skins of nt/*.js)
  art: std({ map: sheet(), roughness: 0.75, alphaTest: 0.45, side: THREE.DoubleSide, name: 'heritageArt' }),
};
/** How many metres one picture of the texture covers. */
export const TILE_M = { laterite: 1.6, ong: 1.6, brick: 1.2, gach: 1.2, plaster: 4, wash: 4, stone: 1, wood: 1, terra: 1.2, tiled: 1.2, plain: 1, lane: 2, pave: 3, lawn: 3, cement: 4, asphalt: 6 };
