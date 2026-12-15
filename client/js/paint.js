// Art room: paint on the easel canvas (brush, palette, sizes, eraser, bucket fill, undo, save as PNG).
import { modal, show } from './rooms.js';

const COLORS = ['#1d1d1f', '#ffffff', '#e53935', '#fb8c00', '#fdd835', '#43a047', '#00897b', '#1e88e5', '#3949ab', '#8e24aa', '#d81b60', '#6d4c41', '#90a4ae', '#ffccbc', '#c5e1a5', '#b3e5fc'];
const P = { color: '#1e88e5', size: 10, tool: 'brush', undo: [] };
let saved = null;

export function openPaint(ctx) {
  const el = modal('paintModal', 'PHÒNG MĨ THUẬT', '🎨 Giá vẽ – vẽ tranh', 'paint-modal');
  const body = el.querySelector('.act-body');
  body.innerHTML = `<div class="paint"><div class="paint-side">
    <div class="food-sub">Màu</div><div class="pal">${COLORS.map(c => `<button data-c="${c}" style="background:${c}" class="${P.color === c ? 'on' : ''}"></button>`).join('')}<label class="pal-pick">🎨<input type="color" id="ptPick" value="${P.color}"></label></div>
    <div class="food-sub">Dụng cụ</div><div class="rb-cmds">${[['brush', '🖌️ Cọ'], ['pencil', '✏️ Bút chì'], ['spray', '💨 Bình xịt'], ['fill', '🪣 Đổ màu'], ['eraser', '🧽 Tẩy']].map(([k, n]) => `<button class="chip ${P.tool === k ? 'on' : ''}" data-t="${k}">${n}</button>`).join('')}</div>
    <label class="field small">Cỡ nét: <b id="ptSz">${P.size}</b><input type="range" id="ptSize" min="1" max="60" value="${P.size}"></label>
    <div class="row gap wrap"><button class="btn" data-undo>↶ Hoàn tác</button><button class="btn" data-clear>🗑 Giấy mới</button><button class="btn primary" data-save>💾 Lưu tranh (PNG)</button></div>
    <div class="muted small">Gợi ý đề bài: “Ngôi trường của em”, “Phong cảnh quê hương”, “Tĩnh vật hoa quả”.</div></div>
    <canvas id="ptCv" width="800" height="560"></canvas></div>`;
  const cv = body.querySelector('#ptCv'), g = cv.getContext('2d', { willReadFrequently: true });
  if (saved) g.putImageData(saved, 0, 0); else { g.fillStyle = '#fffdf6'; g.fillRect(0, 0, 800, 560); }
  const pos = (e) => { const r = cv.getBoundingClientRect(); return [(e.clientX - r.left) * 800 / r.width, (e.clientY - r.top) * 560 / r.height]; };
  const push = () => { P.undo.push(g.getImageData(0, 0, 800, 560)); if (P.undo.length > 20) P.undo.shift(); };
  let down = false, last = null;
  const stroke = (a, b) => {
    const col = P.tool === 'eraser' ? '#fffdf6' : P.color;
    if (P.tool === 'spray') { g.fillStyle = col; for (let i = 0; i < P.size * 2; i++) { const r = Math.random() * P.size, t = Math.random() * 6.28; g.fillRect(b[0] + Math.cos(t) * r, b[1] + Math.sin(t) * r, 1.4, 1.4); } return; }
    g.strokeStyle = col; g.lineCap = g.lineJoin = 'round'; g.lineWidth = P.tool === 'pencil' ? Math.max(1, P.size / 4) : P.size;
    g.globalAlpha = P.tool === 'pencil' ? 0.85 : 1; g.beginPath(); g.moveTo(a[0], a[1]); g.lineTo(b[0], b[1]); g.stroke(); g.globalAlpha = 1;
  };
  cv.onpointerdown = (e) => { cv.setPointerCapture(e.pointerId); push(); const p = pos(e); if (P.tool === 'fill') { fill(g, p[0] | 0, p[1] | 0, P.color); return; } down = true; last = p; stroke(p, p); };
  cv.onpointermove = (e) => { if (!down) return; const p = pos(e); stroke(last, p); last = p; };
  cv.onpointerup = () => { down = false; saved = g.getImageData(0, 0, 800, 560); };
  body.querySelector('#ptSize').oninput = (e) => { P.size = +e.target.value; body.querySelector('#ptSz').textContent = P.size; };
  body.querySelector('#ptPick').oninput = (e) => { P.color = e.target.value; };
  body.querySelector('.paint-side').onclick = (e) => {
    const b = e.target.closest('button'); if (!b) return; ctx.audio?.click();
    if (b.dataset.c) { P.color = b.dataset.c; if (P.tool === 'eraser') P.tool = 'brush'; body.querySelectorAll('.pal button').forEach(x => x.classList.toggle('on', x === b)); }
    if (b.dataset.t) { P.tool = b.dataset.t; body.querySelectorAll('[data-t]').forEach(x => x.classList.toggle('on', x === b)); }
    if (b.dataset.undo !== undefined && P.undo.length) { g.putImageData(P.undo.pop(), 0, 0); saved = g.getImageData(0, 0, 800, 560); }
    if (b.dataset.clear !== undefined) { push(); g.fillStyle = '#fffdf6'; g.fillRect(0, 0, 800, 560); saved = null; }
    if (b.dataset.save !== undefined) { const a = document.createElement('a'); a.download = 'tranh-cua-em.png'; a.href = cv.toDataURL('image/png'); a.click(); ctx.toast?.('💾 Đã lưu tranh vào thư mục Tải xuống.', 'ok'); }
  };
  show(el, ctx);
}
function fill(g, x, y, hex) {
  const img = g.getImageData(0, 0, 800, 560), d = img.data, n = parseInt(hex.slice(1), 16), to = [n >> 16, n >> 8 & 255, n & 255];
  const i0 = (y * 800 + x) * 4, from = [d[i0], d[i0 + 1], d[i0 + 2]];
  if (from.every((v, i) => Math.abs(v - to[i]) < 4)) return;
  const same = (i) => Math.abs(d[i] - from[0]) + Math.abs(d[i + 1] - from[1]) + Math.abs(d[i + 2] - from[2]) < 60;
  const stack = [[x, y]], seen = new Uint8Array(800 * 560);
  while (stack.length) {
    const [px, py] = stack.pop(); let i = (py * 800 + px) * 4;
    if (px < 0 || py < 0 || px >= 800 || py >= 560 || seen[py * 800 + px] || !same(i)) continue;
    seen[py * 800 + px] = 1;
    d[i] = to[0]; d[i + 1] = to[1]; d[i + 2] = to[2]; d[i + 3] = 255;
    stack.push([px + 1, py], [px - 1, py], [px, py + 1], [px, py - 1]);
  }
  g.putImageData(img, 0, 0);
}
