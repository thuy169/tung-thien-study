// Canvas textures for the subject rooms: periodic table, wall posters, computer desktop.
import * as THREE from 'three';

const tex = (c) => { const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; return t; };
const canvas = (w, h) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return [c, c.getContext('2d')]; };

const ELEMENTS = 'H He Li Be B C N O F Ne Na Mg Al Si P S Cl Ar K Ca Sc Ti V Cr Mn Fe Co Ni Cu Zn Ga Ge As Se Br Kr Rb Sr Y Zr Nb Mo Tc Ru Rh Pd Ag Cd In Sn Sb Te I Xe Cs Ba La Hf Ta W Re Os Ir Pt Au Hg Tl Pb Bi Po At Rn'.split(' ');
// [period, group] for Z = 1..86 (lanthanides collapsed into La)
function pos(z) {
  if (z === 1) return [1, 1]; if (z === 2) return [1, 18];
  if (z <= 10) { const i = z - 3; return [2, i < 2 ? i + 1 : i + 11]; }
  if (z <= 18) { const i = z - 11; return [3, i < 2 ? i + 1 : i + 11]; }
  if (z <= 36) return [4, z - 18];
  if (z <= 54) return [5, z - 36];
  if (z <= 57) return [6, z - 54];
  return [6, z - 68];
}const GROUP_COL = (z, g) => z === 1 ? '#7ec8e3' : g === 1 ? '#ff8a80' : g === 2 ? '#ffcc80' : g === 18 ? '#b39ddb' : g === 17 ? '#a5d6a7' : g >= 3 && g <= 12 ? '#ffe082' : [5, 6, 7, 8, 15, 16].includes(z) || z === 34 ? '#80cbc4' : '#cfd8dc';

export function periodicTableTexture() {
  const [c, g] = canvas(1400, 760);
  g.fillStyle = '#f7f5ef'; g.fillRect(0, 0, 1400, 760);
  g.fillStyle = '#1e3a8a'; g.font = 'bold 44px "Segoe UI", Arial'; g.textAlign = 'center';
  g.fillText('BẢNG TUẦN HOÀN CÁC NGUYÊN TỐ HÓA HỌC', 700, 58);
  const W = 72, H = 92, x0 = 52, y0 = 90;
  ELEMENTS.forEach((sym, i) => {
    const z = i + 1; const [p, gr] = pos(z);
    if (z >= 57 && z <= 71) return;
    const x = x0 + (gr - 1) * (W + 3), y = y0 + (p - 1) * (H + 3);
    g.fillStyle = GROUP_COL(z, gr); g.fillRect(x, y, W, H);
    g.strokeStyle = '#455a64'; g.lineWidth = 1.5; g.strokeRect(x, y, W, H);
    g.fillStyle = '#263238'; g.textAlign = 'left'; g.font = '15px Arial'; g.fillText(String(z), x + 5, y + 18);
    g.textAlign = 'center'; g.font = 'bold 32px Arial'; g.fillText(sym, x + W / 2, y + 60);
  });
  g.fillStyle = '#37474f'; g.font = '20px "Segoe UI", Arial'; g.textAlign = 'left';
  g.fillText('Kim loại kiềm • Kiềm thổ • Kim loại chuyển tiếp • Phi kim • Halogen • Khí hiếm', 52, 735);
  return tex(c);
}

/** Simple subject poster: title + bullet lines on a coloured card. */
export function posterTexture(title, lines, color = '#1e3a8a') {
  const [c, g] = canvas(700, 900);
  g.fillStyle = '#fbfaf6'; g.fillRect(0, 0, 700, 900);
  g.fillStyle = color; g.fillRect(0, 0, 700, 150);
  g.fillStyle = '#fff'; g.font = 'bold 50px "Segoe UI", Arial'; g.textAlign = 'center'; g.fillText(title, 350, 95);
  g.fillStyle = '#263238'; g.textAlign = 'left'; g.font = '34px "Segoe UI", Arial';
  lines.forEach((l, i) => g.fillText(l, 45, 230 + i * 78));
  g.strokeStyle = color; g.lineWidth = 12; g.strokeRect(6, 6, 688, 888);
  return tex(c);
}

/** What the IT-room monitors show: the exercise-lookup app on a school desktop. */
export function pcScreenTexture() {
  const [c, g] = canvas(512, 300);
  const grd = g.createLinearGradient(0, 0, 512, 300); grd.addColorStop(0, '#173d7a'); grd.addColorStop(1, '#0b1a33');
  g.fillStyle = grd; g.fillRect(0, 0, 512, 300);
  g.fillStyle = '#f6f8fb'; g.fillRect(40, 26, 432, 226);
  g.fillStyle = '#e6ebf2'; g.fillRect(40, 26, 432, 24);
  g.fillStyle = '#1f2937'; g.font = 'bold 14px Arial'; g.fillText('Tra cứu bài tập – Ngân hàng đề', 50, 43);
  g.fillStyle = '#fff'; g.strokeStyle = '#cfd7e3'; g.fillRect(52, 58, 408, 22); g.strokeRect(52, 58, 408, 22);
  for (let i = 0; i < 6; i++) { g.fillStyle = i === 1 ? '#dbe7ff' : '#fff'; g.fillRect(52, 88 + i * 26, 150, 22); g.fillStyle = ['#5b8cff', '#ff9f43', '#2ed3a0'][i % 3]; g.fillRect(56, 92 + i * 26, 30, 6); g.fillStyle = '#9aa4b2'; g.fillRect(56, 102 + i * 26, 120, 4); }
  g.fillStyle = '#fff'; g.fillRect(212, 88, 248, 156); g.fillStyle = '#374151';
  for (let i = 0; i < 7; i++) g.fillRect(222, 100 + i * 18, 200 - (i % 3) * 40, 5);
  g.fillStyle = '#2563eb'; g.fillRect(222, 222, 60, 14);
  g.fillStyle = 'rgba(20,24,34,.95)'; g.fillRect(0, 282, 512, 18);
  return tex(c);
}
