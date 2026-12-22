// Procedural PBR-ish textures drawn on canvases (no external image assets needed).
// Each generator returns { map, normalMap?, roughnessMap? } as THREE textures.
import * as THREE from 'three';

// ------------------------------------------------------------------ noise helpers
function hash(x, y, seed) {
  let h = (x * 374761393 + y * 668265263 + seed * 2147483647) | 0;
  h = Math.imul(h ^ (h >>> 13), 1274126177);
  return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
}
function smooth(t) { return t * t * (3 - 2 * t); }
function vnoise(x, y, seed = 1, period = 0, periodY = period) {
  const xi = Math.floor(x), yi = Math.floor(y);
  const xf = x - xi, yf = y - yi;
  const w = (a, p = period) => (p ? ((a % p) + p) % p : a), y0 = w(yi, periodY), y1 = w(yi + 1, periodY);
  const a = hash(w(xi), y0, seed), b = hash(w(xi + 1), y0, seed);
  const c = hash(w(xi), y1, seed), d = hash(w(xi + 1), y1, seed);
  const u = smooth(xf), v = smooth(yf);
  return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
}
// Tileable fBm: `period` is the base lattice period (texture wraps when coordinates span exactly `period`).
function fbm(x, y, seed = 1, oct = 4, period = 0) {
  let s = 0, amp = 0.5, f = 1, norm = 0;
  for (let i = 0; i < oct; i++) {
    s += amp * vnoise(x * f, y * f, seed + i * 17, period ? period * f : 0);
    norm += amp; amp *= 0.5; f *= 2;
  }
  return s / norm;
}

function mkCanvas(w, h = w) { const c = document.createElement('canvas'); c.width = w; c.height = h; return c; }

export function toTexture(canvas, { srgb = true, repeat = [1, 1], aniso = 8 } = {}) {
  const t = new THREE.CanvasTexture(canvas);
  t.colorSpace = srgb ? THREE.SRGBColorSpace : THREE.NoColorSpace;
  t.wrapS = t.wrapT = THREE.RepeatWrapping;
  t.repeat.set(repeat[0], repeat[1]);
  t.anisotropy = aniso;
  t.needsUpdate = true;
  return t;
}

/** Build a tangent-space normal map from a Float32Array height field (wraps around edges). */
function normalFromHeight(height, w, h, strength = 2) {
  const c = mkCanvas(w, h);
  const ctx = c.getContext('2d');
  const img = ctx.createImageData(w, h);
  for (let y = 0; y < h; y++) {
    for (let x = 0; x < w; x++) {
      const l = height[y * w + ((x - 1 + w) % w)], r = height[y * w + ((x + 1) % w)];
      const u = height[((y - 1 + h) % h) * w + x], d = height[((y + 1) % h) * w + x];
      let nx = (l - r) * strength, ny = (d - u) * strength, nz = 1;
      const len = Math.hypot(nx, ny, nz); nx /= len; ny /= len; nz /= len;
      const i = (y * w + x) * 4;
      img.data[i] = (nx * 0.5 + 0.5) * 255; img.data[i + 1] = (ny * 0.5 + 0.5) * 255; img.data[i + 2] = (nz * 0.5 + 0.5) * 255; img.data[i + 3] = 255;
    }
  }
  ctx.putImageData(img, 0, 0);
  return c;
}

/** Generic per-pixel generator. fn(u, v, x, y) -> [r,g,b,height(0..1), rough(0..1)] */
function generate(size, fn, { normalStrength = 2, rough = false } = {}) {
  const c = mkCanvas(size), ctx = c.getContext('2d');
  const img = ctx.createImageData(size, size);
  const height = new Float32Array(size * size);
  const rc = rough ? mkCanvas(size) : null;
  const rimg = rough ? rc.getContext('2d').createImageData(size, size) : null;
  for (let y = 0; y < size; y++) for (let x = 0; x < size; x++) {
    const o = fn(x / size, y / size, x, y);
    const i = (y * size + x) * 4;
    img.data[i] = o[0]; img.data[i + 1] = o[1]; img.data[i + 2] = o[2]; img.data[i + 3] = 255;
    height[y * size + x] = o[3] ?? 0;
    if (rough) { const r = (o[4] ?? 0.5) * 255; rimg.data[i] = r; rimg.data[i + 1] = r; rimg.data[i + 2] = r; rimg.data[i + 3] = 255; }
  }
  ctx.putImageData(img, 0, 0);
  const out = { color: c, normal: normalFromHeight(height, size, size, normalStrength) };
  if (rough) { rc.getContext('2d').putImageData(rimg, 0, 0); out.rough = rc; }
  return out;
}

const mix = (a, b, t) => a + (b - a) * t;
const mixc = (c1, c2, t) => [mix(c1[0], c2[0], t), mix(c1[1], c2[1], t), mix(c1[2], c2[2], t)];
const clamp01 = (v) => Math.max(0, Math.min(1, v));

function pack(g, repeat = [1, 1]) {
  return {
    map: toTexture(g.color, { repeat }),
    normalMap: toTexture(g.normal, { srgb: false, repeat }),
    roughnessMap: g.rough ? toTexture(g.rough, { srgb: false, repeat }) : null,
  };
}

// ------------------------------------------------------------------ material textures
/** Varnished wood. The fibres run along u: growth rings, fine fibres and pores are all long in that direction (crossing them looks like wickerwork). */
export function woodTexture(size = 512, tone = [150, 98, 58]) {
  const dark = tone.map(v => v * 0.6), grain = (u, v, nu, nv, seed, oct = 3) => { let s = 0, a = 0.5, n = 0; for (let i = 0, f = 1; i < oct; i++, f *= 2) { s += a * vnoise(u * nu * f, v * nv * f, seed + i * 17, nu * f, nv * f); n += a; a *= 0.55; } return s / n; };
  return pack(generate(size, (u, v) => {
    const warp = grain(u, v, 2, 5, 3) * 9 + grain(u, v, 5, 12, 5, 2) * 1.6, ring = Math.pow(Math.sin((v * 22 + warp) * Math.PI) * 0.5 + 0.5, 2.2), fibre = grain(u, v, 5, 90, 7), broad = grain(u, v, 1, 3, 13, 2);
    const t = clamp01(ring * 0.5 + (fibre - 0.28) * 0.75 + (broad - 0.5) * 0.35), c = mixc(tone, dark, t), pore = grain(u, v, 14, 220, 11, 1) > 0.86 ? 0.8 : 1;
    return [c[0] * pore, c[1] * pore, c[2] * pore, 0.35 - t * 0.2 - (pore < 1 ? 0.15 : 0), 0.42 + t * 0.25];
  }, { normalStrength: 0.9, rough: true }));
}

/** Cream ceramic floor tiles, 2x2 tiles per texture. */
export function floorTileTexture(size = 512) {
  const tiles = 2, grout = 0.012;
  return pack(generate(size, (u, v) => {
    const tu = (u * tiles) % 1, tv = (v * tiles) % 1;
    const g = Math.min(tu, 1 - tu, tv, 1 - tv);
    const tileId = Math.floor(u * tiles) + Math.floor(v * tiles) * 7;
    const base = mixc([226, 216, 196], [205, 194, 172], hash(tileId, 3, 9) * 0.6);
    const speck = fbm(u * 90, v * 90, 5, 3, 90);
    const dots = hash(Math.floor(u * 260), Math.floor(v * 260), 2) > 0.93 ? 0.82 : 1;
    let c = mixc(base, [180, 168, 150], speck * 0.35).map(x => x * dots);
    let h = 0.6, r = 0.18 + speck * 0.15;
    if (g < grout) { c = [120, 112, 100]; h = 0; r = 0.9; }
    else if (g < grout * 2.2) { h = 0.6 * ((g - grout) / (grout * 1.2)); }
    return [c[0], c[1], c[2], h, r];
  }, { normalStrength: 3, rough: true }));
}

export function paintTexture(size = 256, color = [238, 226, 190], grime = 0.06, seed = 1) {
  return pack(generate(size, (u, v) => {
    const n = fbm(u * 8, v * 8, seed, 5, 8);
    const s = fbm(u * 50, v * 50, seed + 4, 2, 50);
    const k = 1 - grime * n - 0.03 * s;
    return [color[0] * k, color[1] * k, color[2] * k, s * 0.15, 0.85];
  }, { normalStrength: 0.8, rough: false }));
}

/** Exterior render: yellow wash with rain streaks near the bottom of the texture. */
export function exteriorWallTexture(size = 512) {
  return pack(generate(size, (u, v) => {
    const n = fbm(u * 6, v * 6, 21, 5, 6);
    const streak = fbm(u * 40, v * 2, 23, 3, 40) * clamp01((v - 0.55) * 2.2);
    const s = fbm(u * 80, v * 80, 25, 2, 80);
    const c = mixc([233, 196, 106], [170, 140, 80], n * 0.25 + streak * 0.45);
    return [c[0] - s * 10, c[1] - s * 10, c[2] - s * 8, s * 0.3 + n * 0.1, 0.9];
  }, { normalStrength: 1.5 }));
}

export function brickPaverTexture(size = 512) {
  const rows = 8;
  return pack(generate(size, (u, v) => {
    const ry = v * rows, row = Math.floor(ry);
    const bx = u * rows / 2 + (row % 2) * 0.5;
    const col = Math.floor(bx);
    const fx = bx - col, fy = ry - row;
    const g = Math.min(fx * 2, (1 - fx) * 2, fy, 1 - fy);
    const id = hash(((col % (rows / 2)) + rows / 2) % (rows / 2), row, 13);
    const n = fbm(u * 40, v * 40, 31, 3, 40);
    let c = mixc([168, 78, 52], [120, 60, 44], id * 0.7 + n * 0.3);
    let h = 0.5 + n * 0.2, r = 0.75;
    if (g < 0.06) { c = mixc([90, 88, 80], [60, 70, 50], n); h = 0; r = 1; }
    return [c[0], c[1], c[2], h, r];
  }, { normalStrength: 2.5, rough: true }));
}

export function grassTexture(size = 512) {
  return pack(generate(size, (u, v) => {
    const n = fbm(u * 10, v * 10, 41, 5, 10);
    const blades = fbm(u * 160, v * 40, 43, 2, 160);
    const dry = fbm(u * 3, v * 3, 47, 3, 3);
    let c = mixc([70, 112, 44], [42, 78, 30], blades);
    c = mixc(c, [128, 122, 64], clamp01((dry - 0.55) * 2.5) * 0.6);
    c = c.map(x => x * (0.85 + n * 0.3));
    return [c[0], c[1], c[2], blades, 0.95];
  }, { normalStrength: 2 }));
}

export function concreteTexture(size = 256, tint = [168, 166, 160]) {
  return pack(generate(size, (u, v) => {
    const n = fbm(u * 6, v * 6, 51, 5, 6), s = fbm(u * 60, v * 60, 53, 2, 60);
    const c = tint.map(x => x * (0.82 + n * 0.25 - s * 0.06));
    return [c[0], c[1], c[2], s, 0.9];
  }, { normalStrength: 1.5 }));
}

export function barkTexture(size = 256) {
  return pack(generate(size, (u, v) => {
    const n = fbm(u * 12, v * 3, 61, 5, 12);
    const ridge = Math.abs(Math.sin((u * 14 + n * 2) * Math.PI));
    const c = mixc([92, 74, 58], [48, 38, 30], ridge * 0.7 + n * 0.3);
    return [c[0], c[1], c[2], 1 - ridge, 0.95];
  }, { normalStrength: 3.5 }));
}

// ------------------------------------------------------------------ painted / text textures
function chalkFont(px) { return `${px}px "Segoe Print", "Bradley Hand", "Comic Sans MS", cursive`; }

export function chalkboardTexture() {
  const w = 2048, h = 640;
  const c = mkCanvas(w, h), ctx = c.getContext('2d');
  ctx.fillStyle = '#1f4434'; ctx.fillRect(0, 0, w, h);
  // smudges
  for (let i = 0; i < 90; i++) {
    const x = Math.random() * w, y = Math.random() * h, r = 40 + Math.random() * 180;
    const g = ctx.createRadialGradient(x, y, 0, x, y, r);
    g.addColorStop(0, `rgba(210,230,215,${0.02 + Math.random() * 0.05})`); g.addColorStop(1, 'rgba(210,230,215,0)');
    ctx.fillStyle = g; ctx.fillRect(x - r, y - r, r * 2, r * 2);
  }
  // eraser sweeps
  ctx.globalAlpha = 0.05; ctx.strokeStyle = '#e8f0e8'; ctx.lineWidth = 60;
  for (let i = 0; i < 10; i++) { ctx.beginPath(); const y = Math.random() * h; ctx.moveTo(Math.random() * w * 0.3, y); ctx.bezierCurveTo(w * 0.4, y - 60, w * 0.6, y + 60, w * (0.7 + Math.random() * 0.3), y); ctx.stroke(); }
  ctx.globalAlpha = 1;
  const d = new Date();
  const days = ['Chủ nhật', 'Thứ Hai', 'Thứ Ba', 'Thứ Tư', 'Thứ Năm', 'Thứ Sáu', 'Thứ Bảy'];
  ctx.fillStyle = 'rgba(245,245,235,0.86)';
  ctx.font = chalkFont(46);
  ctx.fillText(`${days[d.getDay()]}, ngày ${d.getDate()} tháng ${d.getMonth() + 1} năm ${d.getFullYear()}`, 60, 90);
  ctx.font = chalkFont(40); ctx.fillText('Sĩ số: 40   Vắng: 0', w - 520, 90);
  ctx.font = chalkFont(84); ctx.textAlign = 'center';
  ctx.fillText('ÔN TẬP THI TỐT NGHIỆP THPT', w / 2, 260);
  ctx.font = chalkFont(54); ctx.fillStyle = 'rgba(255,236,170,0.85)';
  ctx.fillText('“Học nhóm – cùng nhau tiến bộ”', w / 2, 360);
  ctx.textAlign = 'left'; ctx.font = chalkFont(44); ctx.fillStyle = 'rgba(235,245,240,0.75)';
  ctx.fillText("f(x) = x³ − 3x + 1   ⇒   f'(x) = 3x² − 3", 120, 500);
  ctx.fillText('T = 2π√(m/k)', 1350, 500);
  // chalk grain
  const img = ctx.getImageData(0, 0, w, h);
  for (let i = 0; i < img.data.length; i += 4) { const k = 0.9 + Math.random() * 0.12; img.data[i] *= k; img.data[i + 1] *= k; img.data[i + 2] *= k; }
  ctx.putImageData(img, 0, 0);
  return toTexture(c, { repeat: [1, 1] });
}

export function bannerTexture(text, { bg = '#b3201b', fg = '#ffd54a', w = 2048, h = 200, font = 'bold 110px "Segoe UI", Arial, sans-serif' } = {}) {
  const c = mkCanvas(w, h), ctx = c.getContext('2d');
  ctx.fillStyle = bg; ctx.fillRect(0, 0, w, h);
  ctx.fillStyle = 'rgba(255,255,255,0.06)'; for (let i = 0; i < h; i += 6) ctx.fillRect(0, i, w, 2);
  ctx.fillStyle = fg; ctx.font = font; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  ctx.fillText(text, w / 2, h / 2 + 4);
  return toTexture(c);
}

/** Centred line of text that is made smaller until it fits into maxW. */
function fitText(ctx, s, x, y, px, maxW, font = 'bold', face = '"Segoe UI", Arial, sans-serif') { do { ctx.font = `${font} ${px}px ${face}`; } while (ctx.measureText(s).width > maxW && (px -= 2) > 10); ctx.fillText(s, x, y); }

export function schoolSignTexture() {
  const w = 4096, h = 272, c = mkCanvas(w, h), ctx = c.getContext('2d');      // the board is 13 × 0.86 m: the same proportion, or the letters come out stretched
  const g = ctx.createLinearGradient(0, 0, 0, h); g.addColorStop(0, '#1f4e9c'); g.addColorStop(1, '#173a76');
  ctx.fillStyle = g; ctx.fillRect(0, 0, w, h);
  ctx.strokeStyle = '#f2d16b'; ctx.lineWidth = 7; ctx.strokeRect(14, 14, w - 28, h - 28);
  ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillStyle = '#ffffff'; fitText(ctx, 'SỞ GIÁO DỤC VÀ ĐÀO TẠO HÀ NỘI', w / 2, 72, 80, w * 0.8);
  ctx.fillStyle = '#ffe27a'; fitText(ctx, 'TRƯỜNG THPT TÙNG THIỆN', w / 2, 184, 136, w * 0.8);
  return toTexture(c);
}

export function corkboardTexture() {
  const w = 1024, h = 640, c = mkCanvas(w, h), ctx = c.getContext('2d');
  const img = ctx.createImageData(w, h);
  for (let i = 0; i < w * h; i++) { const n = Math.random(); img.data[i * 4] = 170 + n * 40; img.data[i * 4 + 1] = 125 + n * 30; img.data[i * 4 + 2] = 80 + n * 20; img.data[i * 4 + 3] = 255; }
  ctx.putImageData(img, 0, 0);
  ctx.fillStyle = '#b3201b'; ctx.fillRect(0, 0, w, 90);
  ctx.fillStyle = '#fff'; ctx.font = 'bold 60px "Segoe UI", Arial'; ctx.textAlign = 'center'; ctx.fillText('BẢNG TIN', w / 2, 66);      // (one texture for all rooms)
  ctx.textAlign = 'left';
  const papers = [
    [40, 120, 280, 220, '#fdfbf3', 'Thời khóa biểu'], [350, 130, 300, 200, '#fff6d6', 'Lịch thi thử'], [690, 115, 290, 250, '#eef6ff', 'Nội quy lớp học'],
    [60, 380, 250, 220, '#e9ffe9', 'Gương người tốt'], [360, 370, 300, 230, '#fdfbf3', 'Thông báo Đoàn'], [700, 400, 270, 200, '#ffeef0', 'Câu lạc bộ Toán'],
  ];
  for (const [x, y, pw, ph, col, title] of papers) {
    ctx.save(); ctx.translate(x + pw / 2, y + ph / 2); ctx.rotate((Math.random() - 0.5) * 0.06);
    ctx.shadowColor = 'rgba(0,0,0,0.35)'; ctx.shadowBlur = 8; ctx.shadowOffsetY = 4;
    ctx.fillStyle = col; ctx.fillRect(-pw / 2, -ph / 2, pw, ph); ctx.shadowColor = 'transparent';
    ctx.fillStyle = '#223'; ctx.font = 'bold 26px "Segoe UI", Arial'; ctx.fillText(title, -pw / 2 + 16, -ph / 2 + 40);
    ctx.fillStyle = 'rgba(40,50,70,0.45)';
    for (let l = 0; l < 6; l++) ctx.fillRect(-pw / 2 + 16, -ph / 2 + 64 + l * 24, (pw - 40) * (0.5 + Math.random() * 0.5), 6);
    ctx.fillStyle = ['#e53935', '#1e88e5', '#43a047', '#fdd835'][Math.floor(Math.random() * 4)];
    ctx.beginPath(); ctx.arc(0, -ph / 2 + 10, 9, 0, Math.PI * 2); ctx.fill();
    ctx.restore();
  }
  return toTexture(c);
}

export function clockFaceTexture() {
  const s = 512, c = mkCanvas(s), ctx = c.getContext('2d');
  ctx.fillStyle = '#f7f5ef'; ctx.beginPath(); ctx.arc(s / 2, s / 2, s / 2 - 4, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#222'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.font = 'bold 54px Georgia, serif';
  for (let i = 1; i <= 12; i++) { const a = (i / 12) * Math.PI * 2; ctx.fillText(String(i), s / 2 + Math.sin(a) * 190, s / 2 - Math.cos(a) * 190); }
  for (let i = 0; i < 60; i++) {
    const a = (i / 60) * Math.PI * 2, r0 = i % 5 ? 228 : 216;
    ctx.lineWidth = i % 5 ? 3 : 7; ctx.strokeStyle = '#333';
    ctx.beginPath(); ctx.moveTo(s / 2 + Math.sin(a) * r0, s / 2 - Math.cos(a) * r0); ctx.lineTo(s / 2 + Math.sin(a) * 240, s / 2 - Math.cos(a) * 240); ctx.stroke();
  }
  return toTexture(c);
}

export function flagTexture() {
  const w = 600, h = 400, c = mkCanvas(w, h), ctx = c.getContext('2d');
  ctx.fillStyle = '#da251d'; ctx.fillRect(0, 0, w, h);
  ctx.fillStyle = '#ffff00'; ctx.beginPath();
  const cx = w / 2, cy = h / 2, R = h * 0.3, r = R * 0.382;
  for (let i = 0; i < 10; i++) { const a = -Math.PI / 2 + (i * Math.PI) / 5, rr = i % 2 ? r : R; ctx.lineTo(cx + Math.cos(a) * rr, cy + Math.sin(a) * rr); }
  ctx.closePath(); ctx.fill();
  return toTexture(c, { repeat: [1, 1] });
}

/** Leaf cluster billboard with alpha. */
/** Net of white cord, 4 × 4 meshes, the holes transparent (a trace of white in them keeps the cords white from afar). */
export function netTexture() {
  const c = mkCanvas(128), g = c.getContext('2d'); g.fillStyle = 'rgba(255,255,255,0.012)'; g.fillRect(0, 0, 128, 128); g.fillStyle = '#fff';
  for (let i = 0; i < 4; i++) { g.fillRect(i * 32 + 14, 0, 4, 128); g.fillRect(0, i * 32 + 14, 128, 4); } for (let i = 0; i < 16; i++) { g.beginPath(); g.arc((i % 4) * 32 + 16, Math.floor(i / 4) * 32 + 16, 4, 0, 7); g.fill(); }
  return toTexture(c);
}
/** Ribbed sheet metal, 1 m wide: four ribs with a light and a dark flank, dirt running down. White – the material gives the colour. */
export function ribTexture() {
  const c = mkCanvas(128), g = c.getContext('2d'), grey = (v, x, w) => { g.fillStyle = `rgb(${v},${v},${v})`; g.fillRect(x, 0, w, 128); }; grey(246, 0, 128);
  for (let i = 0; i < 4; i++) { const x = i * 32 + 10; grey(214, x, 3); grey(255, x + 3, 8); grey(150, x + 11, 4); grey(204, x + 15, 3); }
  for (let i = 0; i < 40; i++) { g.fillStyle = `rgba(96,84,66,${0.02 + (i % 5) * 0.012})`; g.fillRect((i * 47) % 128, 0, 1 + (i % 3) * 2, 128); }
  return toTexture(c);
}
/** A handful of blossoms seen from above, white petals (coloured by the instance) round a dark yellow middle. */
export function flowerTexture() {
  const c = mkCanvas(256), g = c.getContext('2d'); g.fillStyle = 'rgba(255,255,255,0.012)'; g.fillRect(0, 0, 256, 256);
  for (const [x, y, r, a] of [[60, 66, 40, 0.2], [150, 48, 34, 0.9], [206, 112, 38, 0.4], [118, 122, 42, 1.3], [44, 164, 36, 0.7], [176, 190, 42, 0.1], [98, 212, 34, 0.5]]) {
    for (let ring = 0; ring < 2; ring++) for (let i = 0; i < 9; i++) { const t = a + (i + ring * 0.5) * 0.698, k = ring ? 0.62 : 1, v = ring ? 255 : 206 + (i % 3) * 14; g.save(); g.translate(x, y); g.rotate(t); g.fillStyle = `rgb(${v},${v},${v})`; g.beginPath(); g.ellipse(r * 0.56 * k, 0, r * 0.44 * k, r * 0.23, 0, 0, 7); g.fill(); g.restore(); }
    g.fillStyle = '#8f7a34'; g.beginPath(); g.arc(x, y, r * 0.2, 0, 7); g.fill();
  }
  return toTexture(c);
}
export function leafClusterTexture(size = 256) {
  const c = mkCanvas(size), ctx = c.getContext('2d');
  for (let i = 0; i < 170; i++) {
    const a = Math.random() * Math.PI * 2, d = Math.sqrt(Math.random()) * size * 0.42;
    const x = size / 2 + Math.cos(a) * d, y = size / 2 + Math.sin(a) * d;
    const L = 10 + Math.random() * 16;
    const shade = 0.55 + Math.random() * 0.45;
    ctx.fillStyle = `rgb(${Math.round(60 * shade)},${Math.round(118 * shade + 10)},${Math.round(40 * shade)})`;
    ctx.save(); ctx.translate(x, y); ctx.rotate(Math.random() * Math.PI * 2);
    ctx.beginPath(); ctx.ellipse(0, 0, L, L * 0.45, 0, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = 'rgba(30,60,20,0.5)'; ctx.lineWidth = 1; ctx.beginPath(); ctx.moveTo(-L, 0); ctx.lineTo(L, 0); ctx.stroke();
    ctx.restore();
  }
  const t = toTexture(c);
  t.wrapS = t.wrapT = THREE.ClampToEdgeWrapping;
  return t;
}

export function dustSpriteTexture() {
  const s = 64, c = mkCanvas(s), ctx = c.getContext('2d');
  const g = ctx.createRadialGradient(s / 2, s / 2, 0, s / 2, s / 2, s / 2);
  g.addColorStop(0, 'rgba(255,255,255,1)'); g.addColorStop(0.3, 'rgba(255,255,255,0.5)'); g.addColorStop(1, 'rgba(255,255,255,0)');
  ctx.fillStyle = g; ctx.fillRect(0, 0, s, s);
  return toTexture(c);
}

export function bookSpineTexture() {
  // Rows of book spines, used on shelf front planes.
  const w = 1024, h = 256, c = mkCanvas(w, h), ctx = c.getContext('2d');
  ctx.fillStyle = '#2a1e14'; ctx.fillRect(0, 0, w, h);
  let x = 4;
  const cols = ['#7b2d26', '#1f4e79', '#2e6b3f', '#c9a227', '#5b3a73', '#8c4a2f', '#2f5d62', '#a33b3b', '#e0d6c2', '#3b3b3b', '#b86b2b'];
  while (x < w - 10) {
    const bw = 14 + Math.random() * 26, bh = h * (0.7 + Math.random() * 0.28);
    const col = cols[Math.floor(Math.random() * cols.length)];
    ctx.fillStyle = col; ctx.fillRect(x, h - bh, bw - 2, bh);
    ctx.fillStyle = 'rgba(255,255,255,0.12)'; ctx.fillRect(x + 2, h - bh, 3, bh);
    ctx.fillStyle = 'rgba(255,220,150,0.55)'; ctx.fillRect(x + 3, h - bh + 18, bw - 8, 3); ctx.fillRect(x + 3, h - 30, bw - 8, 3);
    x += bw;
    if (Math.random() < 0.05) x += 20;
  }
  return toTexture(c);
}

export function classSignTexture(text, sub = '') {
  const w = 512, h = 192, c = mkCanvas(w, h), ctx = c.getContext('2d');
  ctx.fillStyle = '#1f4e9c'; ctx.fillRect(0, 0, w, h);
  ctx.strokeStyle = '#f2d16b'; ctx.lineWidth = 8; ctx.strokeRect(8, 8, w - 16, h - 16);
  ctx.fillStyle = '#fff'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  ctx.font = 'bold 84px "Segoe UI", Arial'; ctx.fillText(text, w / 2, sub ? 80 : h / 2);
  if (sub) { ctx.font = '34px "Segoe UI", Arial'; ctx.fillStyle = '#ffe27a'; ctx.fillText(sub, w / 2, 148); }
  return toTexture(c);
}

// ------------------------------------------------------------------ campus textures (new school, Tổng mặt bằng)
export function whiteRenderTexture(size = 256) {
  return pack(generate(size, (u, v) => {
    const n = fbm(u * 6, v * 6, 71, 5, 6), s = fbm(u * 70, v * 70, 73, 2, 70);
    const k = 0.93 + n * 0.07 - s * 0.03;
    return [236 * k, 237 * k, 240 * k, s * 0.2, 0.85];
  }, { normalStrength: 0.8 }));
}

export function asphaltTexture(size = 256) {
  return pack(generate(size, (u, v) => {
    const n = fbm(u * 8, v * 8, 81, 4, 8), g = hash(Math.floor(u * 300), Math.floor(v * 300), 83);
    const k = 70 + n * 25 + (g > 0.9 ? 35 : 0);
    return [k, k, k + 3, g, 0.92];
  }, { normalStrength: 0.45 }));
}

/** Grey/white interlocking-circle pavers like the courtyard render. 1 texture = 1.2 m. */
export function circlePaverTexture(size = 512) {
  return pack(generate(size, (u, v) => {
    const cells = 4, cu = (u * cells) % 1, cv = (v * cells) % 1;
    const ix = Math.floor(u * cells), iy = Math.floor(v * cells);
    const flip = (ix + iy) % 2;
    const r = Math.hypot(flip ? cu : 1 - cu, cv);
    const ring = Math.abs(((r * 3) % 1) - 0.5);
    const joint = ring > 0.46 || cu < 0.015 || cv < 0.015;
    const n = fbm(u * 50, v * 50, 91, 2, 50);
    const base = ((Math.floor(r * 3)) % 2) ? [212, 214, 218] : [176, 180, 188];
    const c = joint ? [120, 122, 126] : base.map(x => x * (0.92 + n * 0.12));
    return [c[0], c[1], c[2], joint ? 0 : 0.6, joint ? 1 : 0.8];
  }, { normalStrength: 2.5, rough: true }));
}

export function waterNormalTexture(size = 256) {
  const g = generate(size, (u, v) => {
    const h = fbm(u * 6, v * 6, 101, 5, 6) * 0.7 + fbm(u * 20, v * 14, 103, 3, 20) * 0.3;
    return [0, 0, 0, h, 0];
  }, { normalStrength: 6 });
  return toTexture(g.normal, { srgb: false, repeat: [24, 24] });
}

export function solarPanelTexture() {
  const c = mkCanvas(256), ctx = c.getContext('2d');
  ctx.fillStyle = '#1d3f8f'; ctx.fillRect(0, 0, 256, 256);
  ctx.strokeStyle = '#9fb6e6'; ctx.lineWidth = 2;
  for (let i = 0; i <= 256; i += 32) { ctx.beginPath(); ctx.moveTo(i, 0); ctx.lineTo(i, 256); ctx.stroke(); ctx.beginPath(); ctx.moveTo(0, i); ctx.lineTo(256, i); ctx.stroke(); }
  const g = ctx.createLinearGradient(0, 0, 256, 256); g.addColorStop(0, 'rgba(255,255,255,0.18)'); g.addColorStop(0.5, 'rgba(255,255,255,0)'); g.addColorStop(1, 'rgba(255,255,255,0.1)');
  ctx.fillStyle = g; ctx.fillRect(0, 0, 256, 256);
  return toTexture(c);
}

export function tileWallTexture(size = 256) {
  return pack(generate(size, (u, v) => {
    const rows = 10, ry = v * rows, row = Math.floor(ry), bx = u * 3 + (row % 2) * 0.5, col = Math.floor(bx);
    const fx = bx - col, fy = ry - row, joint = fx < 0.02 || fy < 0.06;
    const id = hash(col, row, 111);
    const c = joint ? [200, 196, 190] : mixc([118, 96, 92], [96, 78, 76], id);
    return [c[0], c[1], c[2], joint ? 0 : 0.6, 0.5];
  }, { normalStrength: 2 }));
}

/** Whole football pitch + running track on one canvas (outer W x H metres). */
export function pitchTexture(W, H, track = 4.5) {
  const ppm = 36, c = mkCanvas(Math.round(W * ppm), Math.round(H * ppm)), ctx = c.getContext('2d');
  const px = (m) => m * ppm;
  ctx.fillStyle = '#b8473d'; ctx.fillRect(0, 0, c.width, c.height);
  // track grain
  const img = ctx.getImageData(0, 0, c.width, c.height);
  for (let i = 0; i < img.data.length; i += 4) { const k = 0.9 + Math.random() * 0.14; img.data[i] *= k; img.data[i + 1] *= k; img.data[i + 2] *= k; }
  ctx.putImageData(img, 0, 0);
  ctx.strokeStyle = 'rgba(255,255,255,0.92)'; ctx.lineWidth = px(0.08);
  for (let l = 0; l <= 4; l++) { const o = px(l * track / 4 + 0.15); roundRectPath(ctx, o, o, c.width - 2 * o, c.height - 2 * o, px(track + 6 - l * track / 4)); ctx.stroke(); }
  // start / finish line and lane numbers on both straights
  for (const [x, dir] of [[0, 1], [c.width - px(track), -1]]) {
    const y = c.height / 2 + dir * px(9); ctx.fillStyle = '#fff'; ctx.fillRect(x + px(0.15), y, px(track - 0.3), px(0.16));
    ctx.font = `bold ${px(0.8)}px Arial`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    for (let l = 0; l < 4; l++) { ctx.save(); ctx.translate(x + px(0.15 + (l + 0.5) * track / 4), y - dir * px(0.9)); ctx.rotate(dir > 0 ? 0 : Math.PI); ctx.fillText(String(dir > 0 ? 4 - l : l + 1), 0, 0); ctx.restore(); }
  }
  // pitch
  const x0 = px(track), y0 = px(track), pw = c.width - 2 * x0, ph = c.height - 2 * y0;
  const stripes = 12;
  for (let i = 0; i < stripes; i++) { ctx.fillStyle = i % 2 ? '#3d9a3a' : '#4bb046'; ctx.fillRect(x0, y0 + (ph * i) / stripes, pw, ph / stripes + 1); }
  ctx.strokeStyle = '#f4f4f4'; ctx.lineWidth = px(0.12);
  const m = px(1.5);
  ctx.strokeRect(x0 + m, y0 + m, pw - 2 * m, ph - 2 * m);
  ctx.beginPath(); ctx.moveTo(x0 + m, y0 + ph / 2); ctx.lineTo(x0 + pw - m, y0 + ph / 2); ctx.stroke();
  ctx.beginPath(); ctx.arc(x0 + pw / 2, y0 + ph / 2, px(5), 0, Math.PI * 2); ctx.stroke();
  const spot = (x, y) => { ctx.fillStyle = '#f4f4f4'; ctx.beginPath(); ctx.arc(x, y, px(0.16), 0, Math.PI * 2); ctx.fill(); };
  spot(x0 + pw / 2, y0 + ph / 2); spot(x0 + pw / 2, y0 + m + px(5.5)); spot(x0 + pw / 2, y0 + ph - m - px(5.5));
  [[x0 + m, y0 + m], [x0 + pw - m, y0 + m], [x0 + pw - m, y0 + ph - m], [x0 + m, y0 + ph - m]].forEach(([x, y], i) => { ctx.beginPath(); ctx.arc(x, y, px(1), i * Math.PI / 2, (i + 1) * Math.PI / 2); ctx.stroke(); });
  for (const top of [true, false]) {
    const by = top ? y0 + m : y0 + ph - m, dir = top ? 1 : -1;
    ctx.strokeRect(x0 + pw / 2 - px(10), top ? by : by - px(8), px(20), px(8));
    ctx.strokeRect(x0 + pw / 2 - px(4.5), top ? by : by - px(3), px(9), px(3));
    ctx.beginPath(); ctx.arc(x0 + pw / 2, by + dir * px(8), px(4), top ? 0.2 * Math.PI : 1.2 * Math.PI, top ? 0.8 * Math.PI : 1.8 * Math.PI); ctx.stroke();
  }
  const t = toTexture(c); t.wrapS = t.wrapT = THREE.ClampToEdgeWrapping;
  return t;
}

export function courtTexture(W = 28, H = 15, R3 = 6.75) {      // R3 = radius of the three-point line
  const ppm = 48, c = mkCanvas(W * ppm, H * ppm), ctx = c.getContext('2d'), px = (m) => m * ppm;
  ctx.fillStyle = '#3aa65a'; ctx.fillRect(0, 0, c.width, c.height);
  ctx.fillStyle = '#c84a3c';
  ctx.fillRect(0, c.height / 2 - px(2.45), px(5.8), px(4.9)); ctx.fillRect(c.width - px(5.8), c.height / 2 - px(2.45), px(5.8), px(4.9));
  ctx.fillStyle = '#3d7fd0'; ctx.beginPath(); ctx.arc(c.width / 2, c.height / 2, px(1.8), 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#f2c94c'; ctx.beginPath(); ctx.arc(c.width / 2, c.height / 2, px(0.9), 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = '#fff'; ctx.lineWidth = px(0.09);
  ctx.strokeRect(px(0.1), px(0.1), c.width - px(0.2), c.height - px(0.2));
  ctx.beginPath(); ctx.arc(c.width / 2, c.height / 2, px(1.8), 0, Math.PI * 2); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(c.width / 2, 0); ctx.lineTo(c.width / 2, c.height); ctx.stroke();
  // both ends: key, free-throw circle, no-charge arc, three-point line with its straight corners, rebound marks
  const arc = (x, r, a0, a1) => { ctx.beginPath(); ctx.arc(x, 0, r, a0, a1); ctx.stroke(); }, line = (...p) => { ctx.beginPath(); ctx.moveTo(px(p[0]), px(p[1])); ctx.lineTo(px(p[2]), px(p[3])); ctx.stroke(); };
  for (const s of [0, 1]) {
    ctx.save(); ctx.translate(s ? c.width : 0, c.height / 2); if (s) ctx.scale(-1, 1);
    const hx = 1.575, cy = H / 2 - 0.9, q = Math.asin(cy / R3), ex = hx + R3 * Math.cos(q);
    ctx.strokeRect(px(0.1), px(-2.45), px(5.7), px(4.9)); arc(px(5.8), px(1.8), -Math.PI / 2, Math.PI / 2);
    ctx.save(); ctx.setLineDash([px(0.35), px(0.35)]); arc(px(5.8), px(1.8), Math.PI / 2, Math.PI * 1.5); ctx.restore();
    arc(px(hx), px(R3), -q, q); line(0.1, -cy, ex, -cy); line(0.1, cy, ex, cy); arc(px(hx), px(1.25), -Math.PI / 2, Math.PI / 2);
    for (const k of [-1, 1]) for (const x of [1.75, 2.6, 3.45, 4.3]) line(x, k * 2.45, x, k * 2.62);
    ctx.restore();
  }
  const t = toTexture(c); t.wrapS = t.wrapT = THREE.ClampToEdgeWrapping;
  return t;
}

/** Curved roof sign: red letters on transparent background. */
export function letterSignTexture(text, color = '#d7261e') {
  const c = mkCanvas(4096, 360), ctx = c.getContext('2d');
  ctx.font = 'bold 250px "Times New Roman", Georgia, serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  ctx.lineWidth = 14; ctx.strokeStyle = '#ffffff'; ctx.strokeText(text, 2048, 190);
  ctx.fillStyle = color; ctx.fillText(text, 2048, 190);
  const t = toTexture(c); t.wrapS = t.wrapT = THREE.ClampToEdgeWrapping;
  return t;
}

/** Board on the sports hall: a basketball, a volleyball and a football above the name of the hall. */
export function sportsPanelTexture() {
  const c = mkCanvas(1024, 512), ctx = c.getContext('2d');
  const g = ctx.createLinearGradient(0, 0, 0, 512); g.addColorStop(0, '#8b5531'); g.addColorStop(1, '#7a4a2a');
  ctx.fillStyle = g; ctx.fillRect(0, 0, 1024, 512);
  for (let x = 0; x < 1024; x += 64) { ctx.fillStyle = 'rgba(0,0,0,0.08)'; ctx.fillRect(x, 0, 3, 512); }
  const R = 74, ball = (x, fill, line, draw) => {
    ctx.save(); ctx.translate(x, 190); ctx.beginPath(); ctx.arc(0, 0, R, 0, Math.PI * 2); ctx.fillStyle = fill; ctx.fill(); ctx.save(); ctx.clip(); ctx.strokeStyle = line; ctx.lineWidth = 6; ctx.lineCap = 'round'; draw(); ctx.restore();
    ctx.strokeStyle = '#fff'; ctx.lineWidth = 7; ctx.beginPath(); ctx.arc(0, 0, R, 0, Math.PI * 2); ctx.stroke(); ctx.restore();
  }, line = (...p) => { ctx.beginPath(); p.forEach(([x, y], i) => i ? ctx.lineTo(x, y) : ctx.moveTo(x, y)); ctx.stroke(); }, arc = (x, y, r) => { ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.stroke(); };
  ball(302, '#d8742f', '#3a2013', () => { line([-R, 0], [R, 0]); line([0, -R], [0, R]); arc(-R * 1.28, 0, R * 0.95); arc(R * 1.28, 0, R * 0.95); });
  ball(512, '#f4f1e6', '#2f5f9e', () => { for (let k = 0; k < 3; k++) { ctx.save(); ctx.rotate(k * Math.PI * 2 / 3); arc(-R * 0.95, -R * 0.5, R * 1.08); arc(-R * 1.1, -R * 0.62, R * 0.94); ctx.restore(); } });
  ball(722, '#f7f7f5', '#222', () => {
    const at = (k, r) => [Math.sin(k * Math.PI * 2 / 5) * r, -Math.cos(k * Math.PI * 2 / 5) * r]; ctx.fillStyle = '#222'; ctx.beginPath(); for (let k = 0; k < 5; k++) ctx.lineTo(...at(k, R * 0.36)); ctx.fill();
    for (let k = 0; k < 5; k++) { line(at(k, R * 0.36), at(k, R * 0.74)); line(at(k + 0.5, R * 0.86), at(k, R * 0.74), at(k - 0.5, R * 0.86)); ctx.beginPath(); ctx.moveTo(...at(k, R * 0.74)); ctx.lineTo(...at(k + 0.2, R)); ctx.lineTo(...at(k - 0.2, R)); ctx.fill(); }
  });
  ctx.fillStyle = '#fff'; ctx.font = 'bold 54px "Segoe UI", Arial'; ctx.textAlign = 'center'; ctx.fillText('NHÀ ĐA NĂNG', 512, 380);
  return toTexture(c);
}

export function honorBoardTexture() {
  const c = mkCanvas(1024, 640), ctx = c.getContext('2d');
  const g = ctx.createLinearGradient(0, 0, 0, 640); g.addColorStop(0, '#8e1b14'); g.addColorStop(1, '#5e0f0b');
  ctx.fillStyle = g; ctx.fillRect(0, 0, 1024, 640);
  ctx.strokeStyle = '#f2cf6b'; ctx.lineWidth = 16; ctx.strokeRect(20, 20, 984, 600);
  ctx.fillStyle = '#ffd86b'; ctx.textAlign = 'center'; fitText(ctx, 'BẢNG VÀNG THÀNH TÍCH', 512, 130, 84, 880, 'bold', '"Times New Roman", serif');
  ctx.fillStyle = '#ffeec2';
  ['Nhấn E để xem kết quả các nhóm học', 'Học sinh giỏi Quốc tế – Quốc gia – Thành phố', 'Niềm tự hào Xứ Đoài'].forEach((s, i) => fitText(ctx, s, 512, 260 + i * 90, 40, 880, ''));
  return toTexture(c);
}

/** One big canvas holding many small text labels (room signs) → a single material / draw call. */
export class LabelAtlas {
  constructor(cols = 8, rows = 24, cw = 256, ch = 80) {
    this.cols = cols; this.rows = rows; this.cw = cw; this.ch = ch; this.n = 0;
    this.canvas = mkCanvas(cols * cw, rows * ch); this.at = new Map();
    this.ctx = this.canvas.getContext('2d');
    this.texture = toTexture(this.canvas);
    this.texture.wrapS = this.texture.wrapT = THREE.ClampToEdgeWrapping;
  }
  /** Draw a label; returns UV rect [u0, v0, u1, v1]. */
  add(text, sub = '', { bg = '#1f4e9c', fg = '#ffffff' } = {}) {
    const key = text + '|' + sub + bg + fg, i = this.at.has(key) ? this.at.get(key) : this.n++ % (this.cols * this.rows), old = this.at.has(key); this.at.set(key, i);      // (WC, Lên tầng …: the same words share a cell)
    const x = (i % this.cols) * this.cw, y = Math.floor(i / this.cols) * this.ch, ctx = this.ctx, uv = [x / this.canvas.width, 1 - (y + this.ch) / this.canvas.height, (x + this.cw) / this.canvas.width, 1 - y / this.canvas.height]; if (old) return uv;
    ctx.fillStyle = bg; ctx.fillRect(x, y, this.cw, this.ch);
    ctx.strokeStyle = '#f2d16b'; ctx.lineWidth = 4; ctx.strokeRect(x + 4, y + 4, this.cw - 8, this.ch - 8);
    ctx.fillStyle = fg; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    let fs = sub ? 34 : 40;
    ctx.font = `bold ${fs}px "Segoe UI", Arial`;
    while (ctx.measureText(text).width > this.cw - 20 && fs > 14) { fs -= 2; ctx.font = `bold ${fs}px "Segoe UI", Arial`; }
    ctx.fillText(text, x + this.cw / 2, y + (sub ? 30 : this.ch / 2));
    if (sub) { ctx.font = '20px "Segoe UI", Arial'; ctx.fillStyle = '#ffe27a'; ctx.fillText(sub, x + this.cw / 2, y + 60); }
    this.texture.needsUpdate = true;
    const W = this.canvas.width, H = this.canvas.height;
    return [x / W, 1 - (y + this.ch) / H, (x + this.cw) / W, 1 - y / H];
  }
}

/** Drain cover plates of cast concrete with slots, seen from above: 4 plates of 0.32 × 0.32 m per texture. */
export function drainTexture() {
  const c = mkCanvas(256, 64), ctx = c.getContext('2d'); ctx.fillStyle = '#8d8a83'; ctx.fillRect(0, 0, 256, 64);
  const img = ctx.getImageData(0, 0, 256, 64); for (let i = 0; i < 256 * 64; i++) { const n = 0.86 + fbm((i % 256) / 6, Math.floor(i / 256) / 6, 141, 3) * 0.3; for (let k = 0; k < 3; k++) img.data[i * 4 + k] *= n; } ctx.putImageData(img, 0, 0);
  for (let p = 0; p < 4; p++) { ctx.fillStyle = '#4a4843'; ctx.fillRect(p * 64, 0, 2, 64); ctx.fillStyle = '#24221f'; for (let i = 0; i < 6; i++) for (const y of [9, 36]) ctx.fillRect(p * 64 + 9 + i * 8.6, y, 4, 19); }
  ctx.fillStyle = '#5c5953'; ctx.fillRect(0, 0, 256, 3); ctx.fillRect(0, 61, 256, 3); return toTexture(c);
}

/** Brickwork as built: red bricks 22 × 7 cm in stretcher bond, pale cement joints. One texture = 0.96 m (4 bricks × 12 courses). */
export function brickWallTexture(size = 512) {
  const cols = 4, rows = 12;
  return pack(generate(size, (u, v) => {
    const ry = v * rows, row = Math.floor(ry), bx = u * cols + (row % 2) * 0.5, col = Math.floor(bx), fx = (bx - col) * 24, fy = (ry - row) * 8, wob = (fbm(u * 40, v * 40, 131, 2, 40) - 0.5) * 0.5;
    const e = Math.min(fx, 24 - fx, fy, 8 - fy) + wob, id = hash(((col % cols) + cols) % cols, row, 133), n = fbm(u * 60, v * 60, 135, 3, 60), dirt = fbm(u * 5, v * 5, 137, 3, 5);
    if (e < 0.55) { const k = 0.82 + n * 0.22 - dirt * 0.12; return [186 * k, 176 * k, 160 * k, 0.1 + n * 0.1, 1]; }
    let c = mixc([178, 82, 56], [136, 58, 42], id); if (id > 0.88) c = [104, 52, 44]; const k = (0.86 + n * 0.26) * (1 - dirt * 0.16) * (e < 0.95 ? 0.92 : 1);
    return [c[0] * k, c[1] * k, c[2] * k, 0.75 + n * 0.2, 0.86];
  }, { normalStrength: 2.2, rough: true }));
}

function roundRectPath(ctx, x, y, w, h, r) {
  r = Math.min(r, w / 2, h / 2);
  ctx.beginPath(); ctx.moveTo(x + r, y); ctx.arcTo(x + w, y, x + w, y + h, r); ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r); ctx.arcTo(x, y, x + w, y, r); ctx.closePath();
}
