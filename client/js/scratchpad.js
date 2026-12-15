// Shared scratchpad: team notes (LaTeX-capable) and a shared chalk whiteboard.
import { renderRich } from './mathtext.js';

const esc = (s) => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

export class Scratchpad {
  constructor(net) {
    this.net = net;
    this.list = document.getElementById('notesList');
    this.input = document.getElementById('noteInput');
    this.canvas = document.getElementById('boardCanvas');
    this.ctx = this.canvas.getContext('2d');
    this.color = '#ffffff'; this.size = 4; this.eraser = false;
    this.strokes = [];

    document.querySelectorAll('#drawer .tab').forEach(t => t.addEventListener('click', () => this.showTab(t.dataset.tab)));
    document.getElementById('noteSend').addEventListener('click', () => this.sendNote());
    this.input.addEventListener('keydown', (e) => { if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); this.sendNote(); } });
    document.querySelectorAll('.formula-bar button').forEach(b => b.addEventListener('click', () => {
      const ins = b.dataset.ins, el = this.input, s = el.selectionStart ?? el.value.length;
      el.value = el.value.slice(0, s) + ins + el.value.slice(el.selectionEnd ?? s);
      el.focus(); el.selectionStart = el.selectionEnd = s + ins.length;
    }));
    document.querySelectorAll('.sw').forEach(b => b.addEventListener('click', () => {
      document.querySelectorAll('.sw').forEach(x => x.classList.remove('active')); b.classList.add('active');
      this.color = b.dataset.c; this.eraser = false; document.getElementById('eraserBtn').classList.remove('primary');
    }));
    document.getElementById('eraserBtn').addEventListener('click', (e) => { this.eraser = !this.eraser; e.target.classList.toggle('primary', this.eraser); });
    document.getElementById('penSize').addEventListener('input', (e) => { this.size = Number(e.target.value); });
    document.getElementById('clearBoardBtn').addEventListener('click', () => { if (confirm('Xóa bảng nháp của cả nhóm?')) this.net.send('clearBoard'); });
    this.bindDrawing();
  }

  showTab(name) {
    document.querySelectorAll('#drawer .tab').forEach(t => t.classList.toggle('active', t.dataset.tab === name));
    document.getElementById('tab-notes').classList.toggle('hidden', name !== 'notes');
    document.getElementById('tab-board').classList.toggle('hidden', name !== 'board');
    if (name === 'board') this.redraw();
  }

  sendNote() {
    const text = this.input.value.trim();
    if (!text) return;
    this.net.send('note', { text });
    this.input.value = '';
  }

  setNotes(notes) { this.list.innerHTML = ''; notes.forEach(n => this.addNote(n, false)); this.list.scrollTop = this.list.scrollHeight; }
  addNote(n, scroll = true) {
    const d = document.createElement('div');
    d.className = 'note'; d.style.setProperty('--c', n.color);
    const time = new Date(n.ts).toLocaleTimeString('vi-VN', { hour: '2-digit', minute: '2-digit' });
    d.innerHTML = `<div class="who"><b>${esc(n.name)}</b> · ${time}</div><div>${renderRich(n.text)}</div>`;
    this.list.appendChild(d);
    if (scroll) this.list.scrollTop = this.list.scrollHeight;
  }

  // ---------------------------------------------------------------- whiteboard
  bindDrawing() {
    let cur = null;
    const pt = (e) => { const r = this.canvas.getBoundingClientRect(); return [(e.clientX - r.left) / r.width, (e.clientY - r.top) / r.height]; };
    this.canvas.addEventListener('pointerdown', (e) => {
      this.canvas.setPointerCapture(e.pointerId);
      cur = { c: this.color, w: this.eraser ? this.size * 5 : this.size, e: this.eraser, pts: [pt(e)] };
    });
    this.canvas.addEventListener('pointermove', (e) => {
      if (!cur) return;
      const p = pt(e), last = cur.pts[cur.pts.length - 1];
      if (Math.hypot(p[0] - last[0], p[1] - last[1]) < 0.003) return;
      cur.pts.push(p);
      this.drawSegment(cur, cur.pts.length - 2);
      if (cur.pts.length >= 380) { this.commit(cur); cur = { ...cur, pts: [p] }; }
    });
    const end = () => { if (cur) { if (cur.pts.length === 1) { cur.pts.push([cur.pts[0][0] + 0.001, cur.pts[0][1]]); this.drawSegment(cur, 0); } this.commit(cur); } cur = null; };
    this.canvas.addEventListener('pointerup', end);
    this.canvas.addEventListener('pointercancel', end);
  }

  commit(stroke) {
    this.strokes.push(stroke);
    this.net.send('stroke', { c: stroke.c, w: stroke.w, e: stroke.e, pts: stroke.pts.map(p => [+p[0].toFixed(4), +p[1].toFixed(4)]) });
  }

  drawSegment(s, i) {
    const { ctx, canvas } = this, W = canvas.width, H = canvas.height;
    ctx.save();
    ctx.globalCompositeOperation = s.e ? 'destination-out' : 'source-over';
    ctx.strokeStyle = s.c; ctx.lineWidth = s.w; ctx.lineCap = 'round'; ctx.lineJoin = 'round';
    ctx.globalAlpha = s.e ? 1 : 0.92;
    ctx.beginPath(); ctx.moveTo(s.pts[i][0] * W, s.pts[i][1] * H); ctx.lineTo(s.pts[i + 1][0] * W, s.pts[i + 1][1] * H); ctx.stroke();
    ctx.restore();
  }

  drawStroke(s) { for (let i = 0; i < s.pts.length - 1; i++) this.drawSegment(s, i); }
  setStrokes(list) { this.strokes = [...list]; this.redraw(); }
  addStroke(s) { this.strokes.push(s); this.drawStroke(s); }
  clear() { this.strokes = []; this.redraw(); }
  redraw() { this.ctx.clearRect(0, 0, this.canvas.width, this.canvas.height); this.strokes.forEach(s => this.drawStroke(s)); }
}
