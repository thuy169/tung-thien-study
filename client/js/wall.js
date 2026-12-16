// Bảng lưu bút toàn trường: a cork board where everyone pins sticky notes.
// - openWall(ctx): full-screen board UI (click an empty spot → write a note → pin it)
// - drawWallTexture(canvas, notes): the same board painted onto the 3D board in the courtyard
import { modal, show } from './rooms.js';

export const PAPERS = {
  yellow: '#fff27a', pink: '#ffb3cf', blue: '#a9dcff', green: '#bff0a5',
  orange: '#ffc47a', purple: '#d9c2ff', white: '#fbfaf4',
};
const esc = (s) => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const timeStr = (ts) => { const d = new Date(ts); return d.toLocaleDateString('vi-VN', { day: '2-digit', month: '2-digit' }) + ' ' + d.toLocaleTimeString('vi-VN', { hour: '2-digit', minute: '2-digit' }); };

let W = null;   // { el, ctx }

/** ctx: { notes(): array, me: {id, name}, send(t, data), toast, onOpen, onClose } */
export function openWall(ctx) {
  const el = modal('wallModal', 'BẢNG LƯU BÚT', 'Lưu bút Tùng Thiện – dán một lời nhắn cho cả trường', 'wall-modal');
  const body = el.querySelector('.act-body');
  body.innerHTML = `
    <div class="wall-top"><span class="wall-count"></span><span class="muted small">Bấm vào chỗ trống trên bảng để dán giấy note · rê chuột lên note để đọc rõ</span></div>
    <div class="wall-frame"><div class="wall-board"></div></div>
    <div class="wall-compose hidden">
      <textarea maxlength="240" placeholder="Viết lời nhắn, lời chúc, kỷ niệm… (tối đa 240 ký tự)"></textarea>
      <div class="wall-papers">${Object.entries(PAPERS).map(([k, c], i) => `<button data-paper="${k}" class="${i ? '' : 'on'}" style="background:${c}" title="${k}"></button>`).join('')}</div>
      <div class="row gap"><button class="btn" data-cancel>Hủy</button><button class="btn primary" data-post>📌 Dán lên bảng</button></div>
    </div>`;
  W = { el, ctx, pos: null, paper: 'yellow' };
  const board = body.querySelector('.wall-board'), comp = body.querySelector('.wall-compose'), ta = comp.querySelector('textarea');
  board.onclick = (e) => {
    if (e.target.closest('.wnote')) return;
    const r = board.getBoundingClientRect();
    W.pos = { x: Math.min(0.92, Math.max(0.02, (e.clientX - r.left) / r.width - 0.04)), y: Math.min(0.86, Math.max(0.02, (e.clientY - r.top) / r.height - 0.05)) };
    renderWall();
    comp.classList.remove('hidden'); ta.focus();
  };
  comp.querySelectorAll('[data-paper]').forEach(b => b.onclick = () => {
    W.paper = b.dataset.paper; comp.querySelectorAll('[data-paper]').forEach(x => x.classList.toggle('on', x === b)); renderWall();
  });
  comp.querySelector('[data-cancel]').onclick = () => { W.pos = null; comp.classList.add('hidden'); renderWall(); };
  comp.querySelector('[data-post]').onclick = () => {
    const text = ta.value.trim();
    if (!text) { ta.focus(); return; }
    ctx.send('wallPost', { text, paper: W.paper, x: W.pos.x, y: W.pos.y, rot: Math.round(Math.random() * 10 - 5) });
    ta.value = ''; W.pos = null; comp.classList.add('hidden'); renderWall();
  };
  ta.onkeydown = (e) => { e.stopPropagation(); if (e.key === 'Enter' && (e.ctrlKey || e.metaKey)) comp.querySelector('[data-post]').click(); };
  show(el, { ...ctx, onClose: () => { W = null; ctx.onClose?.(); } });
  renderWall();
}

/** Re-render the board UI if it is open (call after the wall changes). */
export function renderWall() {
  if (!W) return;
  const { el, ctx } = W, notes = ctx.notes();
  const board = el.querySelector('.wall-board');
  el.querySelector('.wall-count').textContent = `📝 ${notes.length} tờ note`;
  const mine = (n) => n.by === ctx.me.id && n.name === ctx.me.name;
  board.innerHTML = notes.map((n, i) => `
    <div class="wnote" style="left:${n.x * 100}%;top:${n.y * 100}%;background:${PAPERS[n.paper] || PAPERS.yellow};transform:rotate(${n.rot || 0}deg);z-index:${i + 1}">
      <i class="pin" style="background:${n.color}"></i>
      ${mine(n) ? `<button class="wdel" data-del="${esc(n.id)}" title="Gỡ note của bạn">✕</button>` : ''}
      <div class="wtext">${esc(n.text)}</div>
      <div class="wby">— ${esc(n.name)} · ${timeStr(n.ts)}</div>
    </div>`).join('') +
    (W.pos ? `<div class="wnote ghost" style="left:${W.pos.x * 100}%;top:${W.pos.y * 100}%;background:${PAPERS[W.paper]}"><i class="pin"></i><div class="wtext">Note của bạn sẽ ở đây…</div></div>` : '');
  board.querySelectorAll('[data-del]').forEach(b => b.onclick = (e) => { e.stopPropagation(); ctx.send('wallDel', { id: b.dataset.del }); });
}

// ---------------------------------------------------------------- 3D board texture
function corkPattern(g, w, h) {
  g.fillStyle = '#b5834f'; g.fillRect(0, 0, w, h);
  let s = 7;
  const rnd = () => ((s = (s * 16807) % 2147483647) / 2147483647);
  for (let i = 0; i < 9000; i++) {
    g.fillStyle = `rgba(${rnd() < 0.5 ? '90,55,25' : '230,190,140'},${0.15 + rnd() * 0.25})`;
    g.fillRect(rnd() * w, rnd() * h, 1 + rnd() * 3, 1 + rnd() * 3);
  }
}
function wrapLines(g, text, maxW, maxLines) {
  const words = String(text).replace(/\s+/g, ' ').split(' '), lines = [];
  let line = '';
  for (const w of words) {
    const t = line ? line + ' ' + w : w;
    if (g.measureText(t).width > maxW && line) { lines.push(line); line = w; if (lines.length >= maxLines) break; } else line = t;
  }
  if (lines.length < maxLines && line) lines.push(line);
  if (lines.length === maxLines && words.join(' ').length > lines.join(' ').length) lines[maxLines - 1] = lines[maxLines - 1].replace(/.{0,2}$/, '') + '…';
  return lines;
}
export function drawWallTexture(canvas, notes) {
  const g = canvas.getContext('2d'), w = canvas.width, h = canvas.height;
  corkPattern(g, w, h);
  const head = Math.round(h * 0.13);
  g.fillStyle = '#7a1f1f'; g.fillRect(0, 0, w, head);
  g.fillStyle = '#ffd54f'; g.font = `bold ${Math.round(head * 0.55)}px "Segoe UI", Arial`; g.textAlign = 'center'; g.textBaseline = 'middle';
  g.fillText('📌 LƯU BÚT TÙNG THIỆN – nhấn E để dán note', w / 2, head / 2 + 2);
  const nw = w * 0.14, nh = nw * 0.95;
  const list = notes.slice(-80);
  for (const n of list) {
    const x = n.x * (w - nw), y = head + n.y * (h - head - nh);
    g.save(); g.translate(x + nw / 2, y + nh / 2); g.rotate((n.rot || 0) * Math.PI / 180);
    g.fillStyle = 'rgba(0,0,0,.25)'; g.fillRect(-nw / 2 + 4, -nh / 2 + 5, nw, nh);
    g.fillStyle = PAPERS[n.paper] || PAPERS.yellow; g.fillRect(-nw / 2, -nh / 2, nw, nh);
    g.fillStyle = n.color || '#e53935'; g.beginPath(); g.arc(0, -nh / 2 + 10, 7, 0, Math.PI * 2); g.fill();
    g.fillStyle = '#2a2a2a'; g.textAlign = 'left'; g.textBaseline = 'top';
    const fs = Math.round(nw * 0.1); g.font = `${fs}px "Segoe Print", "Comic Sans MS", "Segoe UI", sans-serif`;
    wrapLines(g, n.text, nw - 16, 5).forEach((l, i) => g.fillText(l, -nw / 2 + 8, -nh / 2 + 22 + i * fs * 1.2));
    g.font = `italic ${Math.round(fs * 0.8)}px "Segoe UI", sans-serif`; g.fillStyle = '#555';
    g.fillText('— ' + String(n.name).slice(0, 14), -nw / 2 + 8, nh / 2 - fs - 4);
    g.restore();
  }
  if (!list.length) {
    g.fillStyle = 'rgba(255,255,255,.85)'; g.font = `${Math.round(h * 0.06)}px "Segoe UI", sans-serif`; g.textAlign = 'center';
    g.fillText('Chưa có lời nhắn nào – hãy là người đầu tiên!', w / 2, h * 0.58);
  }
}
