// Realistic props for the shops and the canteen: printed product packaging (one texture atlas)
// and pans of real dishes seen from above (drawn with foodart.js).
import * as THREE from 'three';
import { drawFood } from './foodart.js';

/** PlaneGeometry whose UVs show one cell [u0,v0,u1,v1] of an atlas. */
export function cellPlane(w, h, r) {
  const g = new THREE.PlaneGeometry(w, h), uv = g.attributes.uv;
  for (let i = 0; i < uv.count; i++) uv.setXY(i, r[0] + uv.getX(i) * (r[2] - r[0]), r[1] + uv.getY(i) * (r[3] - r[1]));
  return g;
}
/** Open cylinder (label band round a bottle) showing one atlas cell. */
export function cellBand(rad, h, r) {
  const g = new THREE.CylinderGeometry(rad, rad, h, 14, 1, true), uv = g.attributes.uv;
  for (let i = 0; i < uv.count; i++) uv.setXY(i, r[0] + uv.getX(i) * (r[2] - r[0]), r[1] + uv.getY(i) * (r[3] - r[1]));
  return g;
}

// name, background, accent, kind of picture
export const PRODUCTS = {
  groc: [['MÌ TÔM', '#e53935', '#ffd54f', 'noodle'], ['SỮA TƯƠI', '#e3f2fd', '#1e88e5', 'milk'], ['BIM BIM', '#fdd835', '#e53935', 'chips'], ['BÁNH QUY', '#8d5524', '#ffe0b2', 'cookie'],
    ['NƯỚC MẮM', '#ffecb3', '#bf360c', 'fish'], ['DẦU ĂN', '#fff59d', '#2e7d32', 'drop'], ['GẠO TÁM', '#fafafa', '#558b2f', 'rice'], ['CÀ PHÊ', '#3e2723', '#ffcc80', 'cup'],
    ['KẸO DẺO', '#f8bbd0', '#ad1457', 'candy'], ['SỮA CHUA', '#ffffff', '#e91e63', 'milk'], ['GIẤY ĂN', '#e1f5fe', '#0277bd', 'leaf'], ['XÀ PHÒNG', '#c8e6c9', '#1b5e20', 'drop'],
    ['DẦU GỘI', '#7b1fa2', '#f3e5f5', 'drop'], ['KEM ĐÁNH RĂNG', '#ffffff', '#d32f2f', 'star'], ['BÁNH GẠO', '#ffe0b2', '#e65100', 'rice'], ['NGŨ CỐC', '#ff9800', '#4e342e', 'cookie']],
  drink: [['NƯỚC NGỌT', '#c62828', '#ffffff', 'bubble'], ['TRÀ XANH', '#2e7d32', '#fff59d', 'leaf'], ['NƯỚC SUỐI', '#e3f2fd', '#1565c0', 'drop'], ['NƯỚC CAM', '#fb8c00', '#ffffff', 'orange']],
  med: [['PARACETAMOL 500mg', '#ffffff', '#1565c0', 'pill'], ['VITAMIN C', '#ff9800', '#ffffff', 'orange'], ['BĂNG CÁ NHÂN', '#ffe0b2', '#c62828', 'cross'], ['NƯỚC MUỐI', '#e3f2fd', '#0277bd', 'drop'],
    ['SIRO HO', '#7b1fa2', '#ffffff', 'drop'], ['NHỎ MẮT', '#e0f7fa', '#00838f', 'drop'], ['KHẨU TRANG', '#e3f2fd', '#1e88e5', 'mask'], ['DẦU GIÓ', '#2e7d32', '#ffeb3b', 'leaf']],
  vpp: [['VỞ 96 TRANG', '#1e88e5', '#ffffff', 'book'], ['BÚT BI (hộp 20)', '#ffffff', '#1565c0', 'pen'], ['BÚT CHÌ 2B', '#fdd835', '#212121', 'pen'], ['THƯỚC KẺ', '#e0f2f1', '#00897b', 'ruler'],
    ['COMPA', '#eceff1', '#455a64', 'star'], ['MÀU NƯỚC', '#ffffff', '#e53935', 'paint'], ['GIẤY NOTE', '#fff176', '#f57f17', 'book'], ['TẨY', '#f8bbd0', '#1565c0', 'star']],
};
const ORDER = ['groc', 'drink', 'med', 'vpp'];
let atlas = null;
/** { mat, cell(pool, i) → uv rect, count(pool) } */
export function productAtlas() {
  if (atlas) return atlas;
  const CW = 128, CH = 160, COLS = 8;
  const all = ORDER.flatMap(p => PRODUCTS[p].map(x => [p, ...x]));
  const ROWS = Math.ceil(all.length / COLS);
  const cv = document.createElement('canvas'); cv.width = CW * COLS; cv.height = CH * ROWS;
  const g = cv.getContext('2d');
  all.forEach(([, name, bg, ac, pic], i) => {
    const x = (i % COLS) * CW, y = Math.floor(i / COLS) * CH;
    g.save(); g.translate(x, y);
    g.fillStyle = bg; g.fillRect(0, 0, CW, CH);
    g.fillStyle = ac; g.fillRect(0, 0, CW, 22); g.fillRect(0, CH - 16, CW, 16);           // top + bottom bands
    g.globalAlpha = 0.18; g.beginPath(); g.arc(CW * 0.85, CH * 0.2, 44, 0, 7); g.fill(); g.globalAlpha = 1;
    g.fillStyle = bg; g.font = 'bold 13px Arial'; g.textAlign = 'center'; g.fillText('TÙNG THIỆN', CW / 2, 16);
    // picture
    const cx = CW / 2, cy = 72;
    g.fillStyle = ac; g.strokeStyle = ac; g.lineWidth = 5;
    const circ = (xx, yy, r, c) => { g.fillStyle = c; g.beginPath(); g.arc(xx, yy, r, 0, 7); g.fill(); };
    switch (pic) {
      case 'noodle': circ(cx, cy, 30, '#fff3e0'); g.strokeStyle = '#f9a825'; g.lineWidth = 3; for (let k = 0; k < 6; k++) { g.beginPath(); g.moveTo(cx - 24, cy - 12 + k * 5); g.bezierCurveTo(cx - 8, cy - 22 + k * 5, cx + 8, cy - 2 + k * 5, cx + 24, cy - 12 + k * 5); g.stroke(); } break;
      case 'milk': g.fillStyle = '#ffffff'; g.fillRect(cx - 18, cy - 24, 36, 50); g.fillStyle = ac; g.fillRect(cx - 18, cy - 4, 36, 12); circ(cx + 26, cy + 20, 10, '#ffffff'); break;
      case 'chips': for (let k = 0; k < 5; k++) { g.fillStyle = k % 2 ? '#ffb300' : '#ffca28'; g.beginPath(); g.ellipse(cx - 20 + k * 10, cy + (k % 2) * 8, 14, 9, k, 0, 7); g.fill(); } break;
      case 'cookie': for (let k = 0; k < 3; k++) { circ(cx - 20 + k * 20, cy, 16, '#d7a35f'); g.fillStyle = '#4e342e'; for (let d = 0; d < 4; d++) g.fillRect(cx - 26 + k * 20 + d * 4, cy - 4 + (d % 2) * 7, 3, 3); } break;
      case 'fish': g.fillStyle = ac; g.beginPath(); g.ellipse(cx, cy, 28, 13, 0, 0, 7); g.fill(); g.beginPath(); g.moveTo(cx + 24, cy); g.lineTo(cx + 40, cy - 12); g.lineTo(cx + 40, cy + 12); g.fill(); circ(cx - 16, cy - 3, 3, '#fff'); break;
      case 'drop': g.fillStyle = ac; g.beginPath(); g.moveTo(cx, cy - 30); g.bezierCurveTo(cx + 26, cy, cx + 20, cy + 26, cx, cy + 26); g.bezierCurveTo(cx - 20, cy + 26, cx - 26, cy, cx, cy - 30); g.fill(); break;
      case 'rice': for (let k = 0; k < 14; k++) { g.fillStyle = '#f5f5f5'; g.strokeStyle = '#bdbdbd'; g.lineWidth = 1; g.beginPath(); g.ellipse(cx - 24 + (k % 5) * 12, cy - 14 + Math.floor(k / 5) * 13, 5, 2.5, k, 0, 7); g.fill(); g.stroke(); } break;
      case 'cup': g.fillStyle = '#ffffff'; g.fillRect(cx - 18, cy - 14, 32, 34); g.strokeStyle = '#ffffff'; g.lineWidth = 5; g.beginPath(); g.arc(cx + 18, cy + 2, 9, -1.5, 1.5); g.stroke(); g.fillStyle = '#6d4c41'; g.fillRect(cx - 15, cy - 11, 26, 6); break;
      case 'candy': for (let k = 0; k < 4; k++) circ(cx - 18 + (k % 2) * 34, cy - 12 + Math.floor(k / 2) * 26, 11, ['#e91e63', '#ffeb3b', '#4caf50', '#03a9f4'][k]); break;
      case 'leaf': g.fillStyle = ac; g.beginPath(); g.ellipse(cx, cy, 26, 13, -0.6, 0, 7); g.fill(); g.strokeStyle = bg; g.lineWidth = 2; g.beginPath(); g.moveTo(cx - 20, cy + 14); g.lineTo(cx + 18, cy - 12); g.stroke(); break;
      case 'star': g.fillStyle = ac; g.beginPath(); for (let k = 0; k < 10; k++) { const a = k * Math.PI / 5 - Math.PI / 2, r = k % 2 ? 12 : 28; g.lineTo(cx + Math.cos(a) * r, cy + Math.sin(a) * r); } g.fill(); break;
      case 'bubble': for (let k = 0; k < 7; k++) { g.strokeStyle = ac; g.lineWidth = 3; g.beginPath(); g.arc(cx - 20 + (k * 17) % 44, cy - 20 + (k * 11) % 44, 5 + (k % 3) * 3, 0, 7); g.stroke(); } break;
      case 'orange': circ(cx, cy, 26, '#ff9800'); circ(cx, cy, 20, '#ffb74d'); g.strokeStyle = '#ffe0b2'; g.lineWidth = 2; for (let k = 0; k < 8; k++) { g.beginPath(); g.moveTo(cx, cy); g.lineTo(cx + Math.cos(k * 0.785) * 20, cy + Math.sin(k * 0.785) * 20); g.stroke(); } break;
      case 'pill': for (let k = 0; k < 6; k++) { g.save(); g.translate(cx - 24 + (k % 3) * 24, cy - 12 + Math.floor(k / 3) * 26); g.rotate(0.6); g.fillStyle = '#fff'; g.strokeStyle = ac; g.lineWidth = 2; g.beginPath(); g.ellipse(0, 0, 10, 6, 0, 0, 7); g.fill(); g.stroke(); g.restore(); } break;
      case 'cross': g.fillStyle = ac; g.fillRect(cx - 8, cy - 26, 16, 52); g.fillRect(cx - 26, cy - 8, 52, 16); break;
      case 'mask': g.fillStyle = '#ffffff'; g.beginPath(); g.ellipse(cx, cy, 30, 18, 0, 0, 7); g.fill(); g.strokeStyle = ac; g.lineWidth = 2; for (let k = -1; k <= 1; k++) { g.beginPath(); g.moveTo(cx - 24, cy + k * 7); g.lineTo(cx + 24, cy + k * 7); g.stroke(); } break;
      case 'book': g.fillStyle = '#ffffff'; g.fillRect(cx - 24, cy - 28, 48, 56); g.strokeStyle = ac; g.lineWidth = 1.5; for (let k = 0; k < 8; k++) { g.beginPath(); g.moveTo(cx - 18, cy - 20 + k * 6); g.lineTo(cx + 18, cy - 20 + k * 6); g.stroke(); } break;
      case 'pen': for (let k = 0; k < 3; k++) { g.save(); g.translate(cx - 18 + k * 18, cy); g.rotate(0.3); g.fillStyle = ['#1565c0', '#c62828', '#212121'][k]; g.fillRect(-4, -28, 8, 48); g.beginPath(); g.moveTo(-4, 20); g.lineTo(4, 20); g.lineTo(0, 30); g.fill(); g.restore(); } break;
      case 'ruler': g.fillStyle = '#b2dfdb'; g.fillRect(cx - 34, cy - 10, 68, 20); g.fillStyle = '#004d40'; for (let k = 0; k < 14; k++) g.fillRect(cx - 32 + k * 5, cy - 10, 1, k % 5 ? 6 : 11); break;
      case 'paint': ['#e53935', '#fdd835', '#43a047', '#1e88e5', '#8e24aa', '#fb8c00'].forEach((c, k) => { g.fillStyle = c; g.fillRect(cx - 30 + (k % 3) * 21, cy - 18 + Math.floor(k / 3) * 22, 17, 17); }); break;
    }
    // name (wraps to 2 lines)
    g.fillStyle = (pic === 'cup' || bg === '#3e2723' || bg === '#7b1fa2' || bg === '#c62828' || bg === '#2e7d32' || bg === '#e53935' || bg === '#1e88e5' || bg === '#8d5524') ? '#ffffff' : '#1d1d1d';
    g.font = 'bold 17px Arial'; g.textAlign = 'center';
    const words = name.split(' '); let lines = [name];
    if (g.measureText(name).width > CW - 10 && words.length > 1) { const h = Math.ceil(words.length / 2); lines = [words.slice(0, h).join(' '), words.slice(h).join(' ')]; }
    lines.forEach((l, k) => g.fillText(l, CW / 2, 122 + k * 17, CW - 8));
    g.fillStyle = bg; g.font = 'bold 11px Arial'; g.fillText(['250g', '500ml', '1 hộp', '100g', '330ml'][i % 5], CW / 2, CH - 4);
    g.restore();
  });
  const tex = new THREE.CanvasTexture(cv); tex.colorSpace = THREE.SRGBColorSpace; tex.anisotropy = 8;
  const mat = new THREE.MeshStandardMaterial({ map: tex, roughness: 0.55, emissive: 0xffffff, emissiveMap: tex, emissiveIntensity: 0.22 });
  const index = {}; let n = 0; for (const p of ORDER) { index[p] = n; n += PRODUCTS[p].length; }
  const cell = (pool, i) => {
    const k = index[pool] + (i % PRODUCTS[pool].length), cx = k % COLS, cy = Math.floor(k / COLS);
    return [cx / COLS, 1 - (cy + 1) / ROWS, (cx + 1) / COLS, 1 - cy / ROWS];
  };
  atlas = { mat, cell, count: (p) => PRODUCTS[p].length, color: (p, i) => PRODUCTS[p][i % PRODUCTS[p].length][1] };
  return atlas;
}

let fAtlas = null;
export const PAN_DISHES = ['rice', 'porkegg', 'chicken', 'fish', 'tofu', 'beef', 'shrimp', 'ribs', 'omelet', 'spinach', 'cabbage', 'choy', 'chayote', 'cucumber', 'friedrice', 'sticky'];
/** Food seen from above, filling a rectangular gastronorm pan: { mat, cell(i) }. */
export function foodAtlas() {
  if (fAtlas) return fAtlas;
  const CW = 256, CH = 160, COLS = 4, ROWS = Math.ceil(PAN_DISHES.length / COLS);
  const cv = document.createElement('canvas'); cv.width = CW * COLS; cv.height = CH * ROWS;
  const g = cv.getContext('2d');
  PAN_DISHES.forEach((id, i) => {
    const x = (i % COLS) * CW, y = Math.floor(i / COLS) * CH;
    g.save(); g.beginPath(); g.rect(x, y, CW, CH); g.clip();
    g.fillStyle = '#b9bec4'; g.fillRect(x, y, CW, CH);
    // three overlapping portions so the whole pan looks full
    for (const [dx, dy, r] of [[0.25, 0.5, 0.42], [0.75, 0.5, 0.42], [0.5, 0.45, 0.4]]) drawFood(g, id, x + CW * dx, y + CH * dy, CH * r * 1.25, 1);
    g.restore();
  });
  const tex = new THREE.CanvasTexture(cv); tex.colorSpace = THREE.SRGBColorSpace; tex.anisotropy = 8;
  const mat = new THREE.MeshStandardMaterial({ map: tex, roughness: 0.45, emissive: 0xffffff, emissiveMap: tex, emissiveIntensity: 0.18 });
  const cell = (i) => { const k = i % PAN_DISHES.length, cx = k % COLS, cy = Math.floor(k / COLS); return [cx / COLS + 0.004, 1 - (cy + 1) / ROWS + 0.006, (cx + 1) / COLS - 0.004, 1 - cy / ROWS - 0.006]; };
  fAtlas = { mat, cell };
  return fAtlas;
}
