// DearBloom Photobooth, 13 LKV-12, khu đô thị HUD Sơn Tây. The name, the address and the colours (cream, brown letters, wine red, dark green, red curtains, a camera before a curtain) come from the page of the shop;
// nobody could see its front or its rooms from outside, so the front, the plan of the room and the prices are made up. The little pictures are drawn here: no photograph and no real face is used.
// Frame: a = along the front from its left corner, d = into the house; the front looks at the inner street behind the avenue.
import { Mesher, canvasTex, lin, hash } from '../townkit.js';
import * as THREE from 'three';
import { stage, act, staff } from './stage.js';
import { house } from './shop-house.js';
import { openCounter } from './shop-window.js';
import { turned, box, lamp, bar, plate, blob, round, wheel, lid, shelves, counter, till, stool, plant, outdoors, teddy, aircon, pick } from './shop-kit.js';

export const DEAR = { w: 4.83, deep: 7.6, I: 7.2, F: 0.17, g: 4.1, th: 3.4, lv: 3 };
const CREAM = '#efe6d6', WINE = '#6d1526', BROWN = '#8a4b22', GREEN = '#4d7468';
export const WORDS = [['\u00a0', CREAM, BROWN], ['SELFBOOTH · CHỤP LẤY LIỀN', WINE, '#f3dfa8'], ['BUỒNG 1', CREAM, BROWN], ['BUỒNG 2', CREAM, BROWN], ['QUẦY LẤY ẢNH', WINE, '#f3dfa8']];
const COUNTER = { place: 'KHU ĐÔ THỊ HUD SƠN TÂY', sign: 'DearBloom Photobooth', color: WINE, hello: 'Chào em! Chọn khung ảnh rồi vào buồng nhé, mỗi lượt chụp bốn kiểu.', goods: [
  { icon: '🎞️', name: 'Dải ảnh 4 kiểu', price: 50000, food: null }, { icon: '🖼️', name: 'Khung ảnh 6 kiểu', price: 70000, food: null }, { icon: '👯', name: 'Ảnh nhóm (4 bạn)', price: 100000, food: null }, { icon: '🌸', name: 'Khung hoa DearBloom', price: 60000, food: null }, { icon: '🔖', name: 'Móc khóa ảnh', price: 30000, food: null }, { icon: '📒', name: 'Sổ dán ảnh nhỏ', price: 45000, food: null }] };

// ------------------------------------------------------------------ one picture with the name of the shop and the strips of little portraits
const A = 1024, LOGO = [0, 0, 1024, 206], STRIPS = 10, SW = 100, SH = 400, SY = 340, BIG = [0, 750, 512, 274], DARK = [512, 750, 512, 274];
let mat = null; const uvOf = ([x, y, w, h]) => [(x + 2) / A, 1 - (y + h - 2) / A, (x + w - 2) / A, 1 - (y + 2) / A];
function picture() {
  return mat ||= new THREE.MeshStandardMaterial({ name: 'dearbloom', roughness: 0.6, vertexColors: true, map: canvasTex(A, A, (g) => {
    const logo = ([x, y, w, h], bg, ink, flower, small) => { g.save(); g.beginPath(); g.rect(x, y, w, h); g.clip(); g.fillStyle = bg; g.fillRect(x, y, w, h); g.translate(x + w / 2, y + h / 2); const k = Math.min(w / 1024 * 1.25, h / 320); g.scale(k, k); g.fillStyle = ink; g.textAlign = 'center'; g.textBaseline = 'alphabetic';
      g.font = 'italic 190px "Snell Roundhand", "Edwardian Script ITC", "Palace Script MT", "Brush Script MT", "Segoe Script", Georgia, serif'; g.fillText('Dear', -130, 18); g.font = 'bold 128px Georgia, "Times New Roman", serif'; const L = ['B', 'L', '*', 'O', 'M']; let p = -150; for (const c of L) { const q = c === '*' ? 104 : g.measureText(c).width; if (c === '*') { g.fillStyle = flower; for (let i = 0; i < 5; i++) { const t = i * 1.2566 - 1.5708; g.beginPath(); g.ellipse(p + 52 + Math.cos(t) * 24, 74 + Math.sin(t) * 24, 25, 19, t, 0, 7); g.fill(); } g.fillStyle = bg; g.beginPath(); g.arc(p + 52, 74, 10, 0, 7); g.fill(); g.fillStyle = ink; } else g.fillText(c, p + q / 2, 118); p += q + 10; }
      if (small) { g.font = '28px Georgia, serif'; g.fillText('P H O T O B O O T H', 100, 152); } g.restore(); };
    logo(LOGO, CREAM, BROWN, '#b0562a', true); logo(BIG, GREEN, '#3a2a1e', '#7a3a22', true); logo(DARK, WINE, '#f0d9a0', '#f7ecc8', true);
    const face = (x, y, w, h, s) => { const B = ['#2f5f54', '#a8202c', '#e9a9b8', '#2f5f9a', '#efe3cc', '#8f7fb4'][s % 6]; g.fillStyle = B; g.fillRect(x, y, w, h); for (let i = 0, n = 1 + Math.floor(hash(s, 3) * 2); i < n; i++) { const cx = x + w * (n === 1 ? 0.5 : 0.31 + i * 0.38), cy = y + h * (0.47 + hash(s, i, 5) * 0.06), r = h * 0.2, hair = ['#231a18', '#4a2f22', '#171418'][Math.floor(hash(s, i, 6) * 3)]; g.fillStyle = ['#f3efe8', '#c8485a', '#39506e', '#e8c25a'][Math.floor(hash(s, i, 7) * 4)]; g.beginPath(); g.ellipse(cx, y + h * 1.02, r * 1.5, h * 0.33, 0, Math.PI, 0); g.fill(); g.fillStyle = hair; g.beginPath(); g.arc(cx, cy - r * 0.15, r * 1.17, 0, 7); g.fill(); if (hash(s, i, 8) < 0.6) g.fillRect(cx - r * 1.15, cy, r * 2.3, r * 1.25); g.fillStyle = '#f2cdb0'; g.beginPath(); g.ellipse(cx, cy + r * 0.12, r * 0.84, r * 0.95, 0, 0, 7); g.fill(); g.fillStyle = '#2a2020'; for (const e of [-1, 1]) { g.beginPath(); g.arc(cx + e * r * 0.34, cy + r * 0.08, r * 0.1, 0, 7); g.fill(); } g.strokeStyle = '#b0483e'; g.lineWidth = Math.max(1.5, r * 0.1); g.beginPath(); g.arc(cx, cy + r * 0.35, r * 0.3, 0.3, 2.84); g.stroke(); if (hash(s, i, 9) < 0.3) { g.fillStyle = '#f7b8c8'; for (const e of [-1, 1]) { g.beginPath(); g.ellipse(cx + e * r * 0.5, cy - r * 1.5, r * 0.2, r * 0.55, e * 0.2, 0, 7); g.fill(); } } } };
    for (let i = 0; i < STRIPS; i++) { const x = i * 102, c = ['#16161a', '#f6f1e6', WINE, '#2c4a7a', '#f3cdd6'][i % 5]; g.fillStyle = c; g.fillRect(x, SY, SW, SH); for (let j = 0; j < 4; j++) face(x + 8, SY + 8 + j * 90, SW - 16, 82, i * 7 + j * 3); g.fillStyle = i % 5 === 1 || i % 5 === 4 ? BROWN : '#f0d9a0'; g.font = 'italic bold 19px Georgia, serif'; g.textAlign = 'center'; g.fillText('DearBloom', x + SW / 2, SY + 387); }
  }) });
}
/** Draws rectangles of that picture: list of [kit, s0, s1, t, y0, y1, part, looks to +1 | −1]. */
function hang(k, root, list) { const M = new Mesher(); for (const [K, s0, s1, t, y0, y1, part, dir = 1] of list) K.sheet(M, [s0, t], [s1, t], y0, y1, [0, dir], uvOf(part), '#ffffff'); const o = M.build(picture(), { cast: false }); o.name = 'dearbloom'; root.add(o); }
const strip = (i) => [(i % STRIPS) * 102, SY, SW, SH];

/** A curtain in folds from s0 to s1 on a rail. */
function curtain(U, s0, s1, t, y0, y1, col) { if (!U.draw) return; const n = Math.max(3, Math.round((s1 - s0) / 0.11)), w = (s1 - s0) / n, c = lin(col), m = U.m('room'); for (let i = 0; i < n; i++) { const a = s0 + i * w, q = t + 0.05, V = [[a, t], [a + w / 2, q], [a + w, t]]; for (let j = 0; j < 2; j++) for (const g of [1, -1]) { const N = U.dir(j ? 0.5 * g : -0.5 * g, 0.86 * g); m.quad(U.X(...V[j], y0), U.X(...V[j + 1], y0), U.X(...V[j + 1], y1), U.X(...V[j], y1), null, c.map(v => v * (j ? 0.72 : 1)), [N[0], 0, N[1]]); } } }

function room({ R, w, I, F, C }) {
  // floor of pale wood, cream walls, a dark red strip along their foot
  if (R.draw) { for (let i = 0; i < 14; i++) lid(R, 0.11, w - 0.11, 0.1 + i * (I - 0.1) / 14, 0.1 + (i + 1) * (I - 0.1) / 14 - 0.008, F, i % 2 ? '#cbb08a' : '#c2a67f', 'room'); const L = turned(R, 0.12, 0, 0, 1, true), T = turned(R, w - 0.12, 0, 0, 1); for (const U of [L, T]) box(U, 0.1, I, 0, 0.015, F, F + 0.1, WINE, { sides: 'bt' }); for (const d of [1.4, 3.4, 5.4]) lamp(R, w / 2 - 0.5, w / 2 + 0.5, d, d + 0.12, C - 0.04, C - 0.005, '#fff3dc', 'lrfbu'); }
  // two booths along the left wall: wooden shell, curtain half drawn, green or red cloth behind the stool, camera and ring of light
  const D = 1.72, B0 = 2.5; for (let i = 0; i < 2; i++) {
    const d0 = 1.35 + i * (B0 + 0.12), d1 = d0 + B0, top = F + 2.35, x1 = 0.12 + D, back = i ? '#9c1f2c' : GREEN;
    for (const d of [d0, d1 - 0.06]) { box(R, 0.12, x1, d, d + 0.06, F, top, CREAM, { sides: 'lrfbtu' }); R.wall(0.12, x1, d, d + 0.06, F, top); } box(R, 0.12, x1, d0, d1, top, top + 0.08, '#dccbb0', { sides: 'lrfbtu' });
    const U = turned(R, x1, d0, 0, 1); box(U, 0, B0, -0.02, 0.05, top - 0.36, top + 0.08, WINE, { sides: 'lrfbtu' }); if (R.draw) R.text([x1 + 0.056, d0 + 0.55], [x1 + 0.056, d1 - 0.55], top - 0.32, top - 0.145, [1, 0], 2 + i); curtain(U, 0.06, 1.05, 0.0, F + 0.06, top - 0.34, '#8f1626'); R.wall(x1 - 0.06, x1 + 0.06, d0, d0 + 1.05, F, top);
    if (R.draw) { const P = turned(R, 0, d1 - 0.07, 1, 0); curtain(P, 0.14, x1 - 0.04, 0.0, F + 0.02, top - 0.05, back); const q = (0.12 + x1) / 2, e = d0 + 0.22; box(R, q - 0.3, q + 0.3, d0 + 0.06, e, F + 0.75, F + 1.95, '#2b2b30', { sides: 'lrbtuf' }); box(R, q - 0.22, q + 0.22, e, e + 0.008, F + 0.86, F + 1.16, '#8fb8c8', { sides: 'f' }); plate(R, q - 0.22, q + 0.22, e + 0.012, F + 0.86, F + 1.16, '#a9d0dc'); const V = turned(R, q, e, 0, 1); wheel(V, 0, 0.09, 0, F + 1.5, 0.075, '#1a1b1e', { n: 14 }); wheel(V, 0, 0.025, 0, F + 1.5, 0.2, '#fff6e2', { n: 20, hole: 0.15 }); for (const s of [-1, 1]) lamp(R, q + s * 0.55 - 0.05, q + s * 0.55 + 0.05, d0 + 0.07, d0 + 0.11, F + 0.9, F + 1.9, '#fff6e6'); }
    stool(R, 0.98, d1 - 0.62, 0.98, d0, F, '#c9a273', 0.5, 'Ngồi vào buồng chụp ảnh');
  }
  // right: props, mirror with lamps, counter, wall of strips
  const T = turned(R, w - 0.12, 0, 0, 1); shelves(turned(R, w - 0.12, 1.0, 0, 1), 1.5, 0.3, F, [0.5, 0.95, 1.4], { col: '#f4ead8', back: '#e9dcc4', side: '#cdb48c', bay: 1.5, top: 1.85, light: false, fill: (Q, a, b, t, y, f, j) => { for (let s = a + 0.17, i = 0; s < b - 0.1; s += 0.3, i++) { const c = pick(['#f3b9c8', '#8f1626', '#f0d27a', '#7f9fc4', '#ffffff'], hash(i, j, 4)); if (j === 0) teddy(turned(Q, s, t - 0.15, 1, 0), 0, 0, y, 0.62, pick(['#c9a078', '#f2e6d2', '#8a5f40'], hash(i, 3))); else if (j === 1) { round(Q, s, t - 0.15, y, [[0.13, 0], [0.13, 0.012], [0.078, 0.02], [0.07, 0.11], [0, 0.12]], c, 12); box(Q, s - 0.08, s + 0.08, t - 0.235, t - 0.065, y + 0.03, y + 0.045, '#3a2a24', { sides: 'lrfb' }); } else { round(Q, s, t - 0.15, y, [[0.085, 0], [0.085, 0.03], [0.07, 0.03]], c, 12); for (const g of [-1, 1]) blob(Q, s + g * 0.05, t - 0.15, y + 0.13, [0.028, 0.1, 0.018], i % 2 ? '#f7f1ea' : '#f3b9c8', 6, 4); } } } });
  if (R.draw) { box(T, 2.75, 3.75, 0, 0.03, F + 0.85, F + 1.95, '#c9a273', { sides: 'lrbtuf' }); plate(T, 2.81, 3.69, 0.045, F + 0.91, F + 1.89, '#b9ced3'); plate(T, 2.9, 3.05, 0.05, F + 0.95, F + 1.85, '#d3e1e4'); for (let i = 0; i < 5; i++) for (const s of [2.78, 3.72]) blob(T, s, 0.05, F + 0.98 + i * 0.21, [0.03, 0.03, 0.03], '#fff3d0', 8, 5, 'lamp'); }
  const K = turned(R, w - 1.25, 6.45, 0, -1); counter(K, 1.9, 0.5, F, { col: WINE, top: '#f4ead8', stripe: '#c9a273' }); if (R.draw) { till(K, 0.45, 0.24, F + 0.97); box(K, 1.1, 1.6, 0.06, 0.42, F + 0.95, F + 1.2, '#e9e7e2', { top: '#cfd2d4' }); box(K, 1.2, 1.5, 0.42, 0.5, F + 1.0, F + 1.01, '#ffffff'); R.text([0.5 * w, I - 0.02], [w - 0.3, I - 0.02], F + 2.45, F + 2.68, [0, -1], 4); }
  staff(R, w - 0.55, 5.5, 0, 5.3, F, { id: 'nt-dear', girl: true, shirt: 0xefe6d6, pants: 0x3a2a2e, apron: 0x6d1526, hair: 'long', say: 'Vào buồng kéo rèm lại rồi bấm nút nhé, máy đếm ba giây là chụp!' });
  act(R, w - 1.75, 5.4, F, 'Chọn khung ảnh – DearBloom Photobooth', (ctx) => openCounter(COUNTER, ctx)); aircon(T, 4.0, F + 2.75);
  if (R.draw) { const H = [], back = turned(R, 0, I, 1, 0, true); for (let i = 0; i < 9; i++) H.push([back, 2.05 + (i % 9) * 0.27, 2.05 + (i % 9) * 0.27 + 0.2, 0.02, F + 1.45 - (i % 2) * 0.07, F + 2.25 - (i % 2) * 0.07, strip(i)]); for (let i = 0; i < 4; i++) H.push([T, 3.95 + i * 0.27, 4.15 + i * 0.27, 0.02, F + 1.15 + (i % 2) * 0.06, F + 1.95 + (i % 2) * 0.06, strip(i + 3)]); H.push([back, 0.25, 1.85, 0.02, F + 1.2, F + 2.056, DARK]); hang(R, R.ctx.root, H); }
}

export default function dearbloom(k) {
  const { w, I, F } = DEAR, H = k.sub(0, 0, 1, 0), { C } = house(H, { ...DEAR, door: [1.75, 3.25], front: 'glass', paint: CREAM, trim: '#fbf6ec', wall: '#f3ead9', up: ['balcony', 'glazed'], rail: 'bars', railCol: '#5a3a28', roof: 'flat', frame: '#5a3a28', winFrame: '#5a3a28', pier: WINE, awning: ['cloth', WINE, 1.0], sign: { id: 0, bg: CREAM, fg: BROWN, h: 1.05, rim: '#b0774a', lamps: 1 }, skins: ['plaster', 'plaster'], left: 11, right: 11, seed: 1312, no: null }), R = k.sub(0, 0, 1, 0);
  const S = turned(k.sub(0, 0, 1, 0), 0, 0, 1, 0, true), OP = F + 2.62; hang(k, k.ctx.root, [[S, 0.1, w - 0.1, 0.165, OP + 0.13, OP + 1.06, LOGO], [S, 0.3, 1.35, -0.045, F + 1.15, F + 1.712, BIG], ...[0, 1, 2, 3].map(i => [S, 3.42 + i * 0.28, 3.63 + i * 0.28, -0.045, F + 1.0 + (i % 2) * 0.08, F + 1.84 + (i % 2) * 0.08, strip(i)])]);
  stage(R, [0, w, 0, I, F, C], (Q) => room({ R: Q, w, I, F, C }), { r: 21 });
  const O = k.sub(0, 0, 1, 0), dry = k.sub(0, 0, 1, 0); O.draw = true; O.dry = dry; O.near(() => outdoors(() => { for (const a of [0.55, w - 0.55]) plant(O, a, -0.45, 0.02, 1.2, { solid: true, kind: 'leaf', pot: '#8a4a3a' });
    { const V = turned(O, 1.45, -1.15, 1, 0, true); for (const g of [0, 1]) box(V, -0.3, 0.3, -0.03 - g * 0.3, -g * 0.3, 0.02, 1.0, '#5a3a28', { sides: 'lrfbtu', mat: 'plain' }); O.wall(1.12, 1.78, -1.2, -0.8, 0, 1); } }));
  hang(k, k.ctx.root, [[turned(k.sub(0, 0, 1, 0), 1.45, -1.15, 1, 0, true), -0.27, 0.27, 0.012, 0.35, 0.64, DARK]]);
}
