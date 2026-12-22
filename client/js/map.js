import { EAST } from './roads.js';
// Top-down map with live player dots and quick travel. Three views of the one continuous world: the campus
// (Tổng mặt bằng), the streets around you (built from the map cells that are loaded), and the whole Sơn Tây area.
const COLORS = {
  water: '#2f6f78', building: '#f3f1ea', paving: '#cfd3d8', pitch: '#4bab4a', court: '#3aa65a', garden: '#8cc66f', shed: '#3f7fd0', gate: '#e9782b',
};
const CAMPUS = { x0: -150, x1: 112, z0: -90, z1: 152 };
/** The school's plot as surveyed (digitised from the Thanh Bình plan, a few metres of error), world x/z in metres. */
export const PLOT = [[-42.8, -68.6], [102.2, -68.0], [105.4, -62.2], [76.0, 60.2], [73.8, 68.1], [70.0, 77.5], [55.5, 98.2], [17.3, 94.2], [11.0, 129.8], [3.3, 129.7], [-2.9, 138.9], [-26.3, 131.4], [-46.4, 136.1], [-62.7, 142.1], [-74.5, 133.2], [-79.7, 120.6], [-74.8, 105.5], [-83.6, 94.4], [-92.5, 90.2], [-111.9, 95.8], [-120.2, 93.2], [-122.4, 86.1], [-123.9, 52.3], [-125.9, 23.2], [-119.7, 7.9], [-103.3, -6.7], [-60.4, -41.2], [-43.2, -56.8]];
const PLAN_CELL = [[-42.8, -68.6], [102.2, -68.0], [106.5, -67.2], [109.5, -63.4], [79.9, 63.3], [76.8, 73.6], [70.2, 77.7], [-28.3, 70.2], [-62.3, 66.4], [-87.1, 58.1], [-106.3, 45.4], [-120.0, 31.0], [-139.3, 4.5], [-139.1, -2.4], [-65.0, -57.7], [-51.3, -65.2]];

export class CampusMap {
  constructor(canvas, placesEl, world, onTravel, region = null) {
    this.canvas = canvas; this.ctx = canvas.getContext('2d'); this.world = world; this.onTravel = onTravel; this.region = region; this.view = CAMPUS; this.mode = 'auto'; this.shown = 'campus'; this.placesEl = placesEl;
    placesEl.innerHTML = '';
    for (const p of world.places) this.button('📍', p);
    this.listRegion();
    const rooms = (world.roomPlaces || []).slice().sort((a, b) => a.name.localeCompare(b.name, 'vi'));
    if (rooms.length) { this.group('Phòng chức năng (dịch chuyển tới cửa phòng)'); for (const p of rooms) this.button('🚪', p); }
    // view switch above the map
    const bar = document.createElement('div'); bar.className = 'map-modes'; bar.style.cssText = 'display:flex;gap:6px;flex-wrap:wrap;margin:0 0 8px';
    for (const [m, label] of [['auto', '🧭 Tự chọn'], ['campus', '🏫 Sân trường'], ['near', '📍 Quanh tôi'], ['all', '🗺️ Toàn vùng Sơn Tây']]) {
      const b = document.createElement('button'); b.className = 'btn small'; b.textContent = label; b.dataset.mode = m;
      b.onclick = () => { this.mode = m; this.redraw?.(); }; bar.appendChild(b);
    }
    placesEl.parentNode.insertBefore(bar, placesEl); this.bar = bar;
    canvas.addEventListener('click', (e) => {
      const r = canvas.getBoundingClientRect(), px = (e.clientX - r.left) * canvas.width / r.width, py = (e.clientY - r.top) * canvas.height / r.height;
      let best = null, bd = 16;
      for (const p of [...world.places, ...(this.shown === 'campus' ? [] : this.region?.places || [])]) { const [a, b] = this.toScreen(p.x, p.z), d = Math.hypot(a - px, b - py); if (d < bd) { bd = d; best = p; } }
      if (best) onTravel(best);
    });
  }
  group(text) { const h = document.createElement('div'); h.className = 'map-group'; h.textContent = text; this.placesEl.insertBefore(h, this.anchor || null); }
  button(icon, p) { const b = document.createElement('button'); b.className = 'btn small'; b.textContent = icon + ' ' + p.name; b.onclick = () => this.onTravel(p); this.placesEl.insertBefore(b, this.anchor || null); }
  /** The places out in Sơn Tây (listed once the map of the area has arrived). */
  listRegion() {
    const rg = this.region; if (this.listed || !rg?.ready) return; this.listed = true;
    this.anchor = [...this.placesEl.children].find(el => el.classList.contains('map-group')) || null;
    let g = null;
    for (const p of rg.places) { if (p.group !== g) { g = p.group; this.group(g + ' (đi đường thật hoặc dịch chuyển)'); } this.button(/Thành cổ/.test(g) ? '🏯' : /Đường Lâm/.test(g) ? '🏘️' : '🛣️', p); }
    this.anchor = null;
  }
  get scale() { const v = this.view; return Math.min(this.canvas.width / (v.x1 - v.x0), this.canvas.height / (v.z1 - v.z0)); }
  toScreen(x, z) { const s = this.scale; return [(x - this.view.x0) * s, (z - this.view.z0) * s]; }
  toWorld(px, py) { const s = this.scale; return [px / s + this.view.x0, py / s + this.view.z0]; }

  draw(players, me) {
    this.listRegion();
    const mine = players.find(p => p.id === me), rg = this.region, out = !!(rg?.ready && mine && rg.has(mine.x, mine.z));
    const shown = this.shown = this.mode === 'auto' ? (out ? 'near' : 'campus') : (this.mode !== 'campus' && !rg?.ready ? 'campus' : this.mode);
    for (const b of this.bar.children) b.style.outline = b.dataset.mode === this.mode ? '2px solid #ffd54a' : '';
    const title = this.canvas.closest('.modal-card')?.querySelector('h2'), eyebrow = this.canvas.closest('.modal-card')?.querySelector('.eyebrow');
    if (title) title.textContent = shown === 'campus' ? 'Bản đồ Trường THPT Tùng Thiện' : shown === 'near' ? 'Bản đồ phố xá quanh bạn' : 'Bản đồ toàn vùng Sơn Tây';
    if (eyebrow) eyebrow.textContent = shown === 'campus' ? 'TỔNG MẶT BẰNG' : 'DỮ LIỆU © OPENSTREETMAP CONTRIBUTORS';
    if (shown === 'campus') this.drawCampus(players, me); else if (shown === 'near') this.drawNear(players, me, mine); else this.drawAll(players, me);
  }
  poly(pts) { const { ctx } = this; ctx.beginPath(); pts.forEach(([x, z], i) => { const [a, b] = this.toScreen(x, z); i ? ctx.lineTo(a, b) : ctx.moveTo(a, b); }); ctx.closePath(); }
  dots(players, me, floors = true) {
    const { ctx } = this;
    ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    for (const p of players) {
      const [x, y] = this.toScreen(p.x, p.z);
      ctx.fillStyle = p.color; ctx.strokeStyle = '#fff'; ctx.lineWidth = 2;
      ctx.beginPath(); ctx.arc(x, y, p.id === me ? 8 : 6, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      if (p.id === me) { ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x - Math.sin(p.yaw) * 18, y - Math.cos(p.yaw) * 18); ctx.stroke(); }
      ctx.font = '600 12px "Segoe UI", Arial'; ctx.lineWidth = 3; ctx.strokeStyle = 'rgba(0,0,0,0.55)'; ctx.fillStyle = '#fff';
      const label = p.name + (floors && p.floor ? ` (T${p.floor + 1})` : ''); ctx.strokeText(label, x, y - 14); ctx.fillText(label, x, y - 14);
    }
  }

  drawCampus(players, me) {
    this.view = CAMPUS;
    const { ctx, canvas } = this, s = this.scale;
    ctx.fillStyle = '#7fae5e'; ctx.fillRect(0, 0, canvas.width, canvas.height);
    // roads
    ctx.fillStyle = '#5b5e63';
    ctx.strokeStyle = '#5b5e63'; ctx.lineCap = 'butt'; ctx.lineJoin = 'round'; ctx.lineWidth = 12 * s; this.line(EAST);
    const b = this.toScreen(-300, -84)[1]; ctx.fillRect(0, b, canvas.width, 12 * s);
    const order = ['water', 'paving', 'garden', 'pitch', 'court', 'shed', 'building', 'gate'];
    const shapes = this.world.mapShapes.filter(s => s.kind !== 'fence').sort((p, q) => order.indexOf(p.kind) - order.indexOf(q.kind));
    for (const sh of shapes) {
      this.poly(sh.pts);
      ctx.fillStyle = sh.color && sh.kind === 'building' ? sh.color : COLORS[sh.kind] || '#ccc';
      ctx.globalAlpha = sh.kind === 'building' && !sh.color ? 0.96 : 0.9;
      ctx.fill(); ctx.globalAlpha = 1;
      if (sh.kind === 'building') { ctx.strokeStyle = '#e9782b'; ctx.lineWidth = 2; ctx.stroke(); }
    }
    // fence
    const fence = this.world.mapShapes.find(s => s.kind === 'fence');
    if (fence) { ctx.strokeStyle = 'rgba(40,40,40,0.7)'; ctx.setLineDash([6, 4]); ctx.lineWidth = 1.5; this.poly(fence.pts); ctx.stroke(); }
    // the surveyed plot and the planning cell it belongs to
    ctx.strokeStyle = 'rgba(255,255,255,0.55)'; ctx.setLineDash([2, 5]); ctx.lineWidth = 1.5; this.poly(PLAN_CELL); ctx.stroke();
    ctx.strokeStyle = '#ffd54a'; ctx.setLineDash([10, 5]); ctx.lineWidth = 2.5; this.poly(PLOT); ctx.stroke(); ctx.setLineDash([]);
    ctx.textAlign = 'left'; ctx.textBaseline = 'middle'; ctx.font = '600 12px "Segoe UI", Arial';
    const key = (y, col, dash, text) => { ctx.strokeStyle = col; ctx.setLineDash(dash); ctx.lineWidth = 2.5; ctx.beginPath(); ctx.moveTo(12, y); ctx.lineTo(46, y); ctx.stroke(); ctx.setLineDash([]); ctx.lineWidth = 3; ctx.strokeStyle = 'rgba(0,0,0,0.5)'; ctx.strokeText(text, 54, y); ctx.fillStyle = '#fff'; ctx.fillText(text, 54, y); };
    key(canvas.height - 34, '#ffd54a', [10, 5], 'Ranh giới khu đất của trường (khoảng 34.600 m², sai số vài mét)');
    key(canvas.height - 16, 'rgba(255,255,255,0.7)', [2, 5], 'Ô quy hoạch');
    // labels
    ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    for (const sh of shapes) {
      if (!sh.label) continue;
      const cx = sh.pts.reduce((t, p) => t + p[0], 0) / sh.pts.length, cz = sh.pts.reduce((t, p) => t + p[1], 0) / sh.pts.length;
      const [x, y] = this.toScreen(cx, cz);
      ctx.font = 'bold 15px "Segoe UI", Arial'; ctx.fillStyle = sh.kind === 'building' ? '#1d2a44' : '#fff';
      ctx.fillText(sh.label, x, y - (sh.sub ? 8 : 0));
      if (sh.sub) { ctx.font = '12px "Segoe UI", Arial'; ctx.fillText(sh.sub, x, y + 9); }
    }
    for (const p of this.world.places) { const [x, y] = this.toScreen(p.x, p.z); ctx.fillStyle = 'rgba(255,255,255,0.85)'; ctx.beginPath(); ctx.arc(x, y, 3, 0, Math.PI * 2); ctx.fill(); }
    this.dots(players, me);
    ctx.fillStyle = '#fff'; ctx.font = 'bold 13px "Segoe UI", Arial'; ctx.textAlign = 'right'; ctx.fillText('Bắc thật lệch 38,7° so với cạnh trên', canvas.width - 12, 18);
  }

  line(pts) { const { ctx } = this; ctx.beginPath(); pts.forEach(([x, z], k) => { const [a, b] = this.toScreen(x, z); k ? ctx.lineTo(a, b) : ctx.moveTo(a, b); }); ctx.stroke(); }
  north() {      // true north (the school's axes are turned 38.7°)
    const { ctx, canvas } = this, rot = this.region?.index?.rot ?? 0.675, x = canvas.width - 34, y = 36;
    ctx.save(); ctx.translate(x, y); ctx.rotate(-rot); ctx.fillStyle = '#c62828'; ctx.beginPath(); ctx.moveTo(0, -20); ctx.lineTo(7, 4); ctx.lineTo(-7, 4); ctx.closePath(); ctx.fill();
    ctx.fillStyle = '#333'; ctx.font = 'bold 13px "Segoe UI", Arial'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText('B', 0, 14); ctx.restore();
  }
  campusBlock() {      // the school's own ground, drawn small on the wider maps
    const { ctx } = this;
    ctx.fillStyle = '#8fbf73'; this.poly([[-300, -300], [300, -300], [300, 300], [-300, 300]]); ctx.fill();
    for (const sh of this.world.mapShapes) { if (sh.kind === 'fence') continue; this.poly(sh.pts); ctx.fillStyle = sh.kind === 'water' ? '#4f8f99' : sh.kind === 'building' ? '#f3f1ea' : COLORS[sh.kind] || '#ccc'; ctx.fill(); }
    ctx.strokeStyle = '#fff'; ctx.lineCap = 'butt'; ctx.lineWidth = Math.max(1.5, 12 * this.scale); this.line(EAST); this.line([[-300, -78], [300, -78]]);
    ctx.strokeStyle = '#e9782b'; ctx.lineWidth = 2; this.poly(PLOT); ctx.stroke();
  }

  /** The streets around the player, from the map cells that are built right now. */
  drawNear(players, me, mine) {
    const rg = this.region, { ctx, canvas } = this, R = 430, asp = canvas.width / canvas.height, cx = mine?.x ?? 0, cz = mine?.z ?? 0;
    this.view = { x0: cx - R * asp, x1: cx + R * asp, z0: cz - R, z1: cz + R };
    const s = this.scale, cells = [...rg.cells.values()];
    ctx.fillStyle = '#e4dccb'; ctx.fillRect(0, 0, canvas.width, canvas.height);
    ctx.fillStyle = '#d9d0bd'; for (const c of cells) { const r = c.cfg.rect; this.poly([[r[0], r[2]], [r[1], r[2]], [r[1], r[3]], [r[0], r[3]]]); ctx.fill(); }
    for (const c of cells) for (const g of c.green) { if (g.r.length < 3) continue; this.poly(g.r); ctx.fillStyle = g.k === 'p' ? '#69b85f' : g.k === 'w' ? '#7fae6a' : g.k === 'f' ? '#d3d08c' : '#9ccc80'; ctx.fill(); }
    ctx.fillStyle = '#4f8f99'; for (const c of cells) for (const w of c.water) { this.poly(w); ctx.fill(); }
    ctx.strokeStyle = '#4f8f99'; ctx.lineCap = ctx.lineJoin = 'round';
    for (const c of cells) for (const r of c.rivers) { ctx.lineWidth = Math.max(1, r.w * s); this.line(r.p); }
    const st = rg.site, cit = st?.citadel;
    if (cit) {
      const L = (pts) => pts.map(p => st.T(p));
      this.poly(L(cit.moatOuter)); ctx.fillStyle = '#4f8f99'; ctx.fill();
      this.poly(L(cit.bank)); ctx.fillStyle = '#9ccc80'; ctx.fill(); ctx.strokeStyle = '#8a5433'; ctx.lineWidth = Math.max(2, 3.2 * s); ctx.stroke();
      ctx.fillStyle = '#4f8f99'; for (const w of cit.water) if (!w.holes) { this.poly(L(w.pts)); ctx.fill(); }
      ctx.fillStyle = '#d8c9a8'; for (const p of cit.paved) { this.poly(L(p)); ctx.fill(); }
    }
    if (this.view.x0 < 300 && this.view.x1 > -300 && this.view.z0 < 300 && this.view.z1 > -300) this.campusBlock();
    ctx.lineCap = ctx.lineJoin = 'round';
    for (const pass of [0, 1]) for (const c of cells) for (const r of c.roads) {
      if ((r.k === 'r') !== (pass === 1)) continue;
      ctx.strokeStyle = r.k === 'r' ? '#ffffff' : '#efe6d2'; ctx.lineWidth = Math.max(1.2, r.w * s); this.line(r.p);
    }
    ctx.fillStyle = '#c9b79a'; ctx.strokeStyle = '#a8957a'; ctx.lineWidth = 0.6;
    for (const c of cells) for (const h of c.houses) { this.poly(h.r); ctx.fill(); ctx.stroke(); }
    ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.font = '600 11px "Segoe UI", Arial';
    const seen = new Set();
    for (const c of cells) for (const r of c.roads) {
      if (!r.n || r.k !== 'r' || seen.has(r.n) || /^Ngõ|^Nhánh|^Ngách/.test(r.n) || r.p.length < 2) continue;
      const k = Math.floor((r.p.length - 1) / 2), a = this.toScreen(...r.p[k]), b = this.toScreen(...r.p[k + 1]);
      if (a[0] < 40 || a[0] > canvas.width - 40 || a[1] < 20 || a[1] > canvas.height - 20) continue; seen.add(r.n);
      let ang = Math.atan2(b[1] - a[1], b[0] - a[0]); if (ang > Math.PI / 2 || ang < -Math.PI / 2) ang += Math.PI;
      ctx.save(); ctx.translate((a[0] + b[0]) / 2, (a[1] + b[1]) / 2); ctx.rotate(ang); ctx.lineWidth = 3; ctx.strokeStyle = 'rgba(255,255,255,0.85)'; ctx.strokeText(r.n, 0, 0); ctx.fillStyle = '#4a4f57'; ctx.fillText(r.n, 0, 0); ctx.restore();
    }
    ctx.font = '700 12px "Segoe UI", Arial';
    for (const c of cells) for (const l of c.labels) { const [x, y] = this.toScreen(l.p[0], l.p[1]); ctx.lineWidth = 3; ctx.strokeStyle = 'rgba(255,255,255,0.9)'; ctx.strokeText(l.n, x, y); ctx.fillStyle = l.k === 'castle' ? '#7a2e12' : '#1d3a5f'; ctx.fillText(l.n, x, y); }
    for (const p of rg.places) { const [x, y] = this.toScreen(p.x, p.z); ctx.fillStyle = '#d7261e'; ctx.strokeStyle = '#fff'; ctx.lineWidth = 1.5; ctx.beginPath(); ctx.arc(x, y, 5, 0, Math.PI * 2); ctx.fill(); ctx.stroke(); }
    this.dots(players, me, false); this.north();
  }

  /** The whole area: main roads, rivers and lakes, villages, and every place you can jump to. */
  drawAll(players, me) {
    const rg = this.region, ix = rg.index, { ctx, canvas } = this, C = ix.cell, [a0, a1, b0, b1] = ix.range;
    const w = (a1 + 1 - a0) * C, h = (b1 + 1 - b0) * C, asp = canvas.width / canvas.height, mx = (a0 + a1 + 1) * C / 2, mz = (b0 + b1 + 1) * C / 2, H = Math.max(h, w / asp) / 2 * 1.02;
    this.view = { x0: mx - H * asp, x1: mx + H * asp, z0: mz - H, z1: mz + H };
    const s = this.scale;
    ctx.fillStyle = '#e6dfcf'; ctx.fillRect(0, 0, canvas.width, canvas.height);
    ctx.fillStyle = '#5b9aa5'; for (const p of ix.water) { this.poly(p); ctx.fill(); }
    ctx.strokeStyle = '#5b9aa5'; ctx.lineCap = ctx.lineJoin = 'round'; for (const r of ix.rivers) { ctx.lineWidth = Math.max(1.5, r.w * s); this.line(r.p); }
    for (const m of [4, 3, 2, 1]) for (const r of ix.roads) { if (r.m !== m) continue; ctx.strokeStyle = m === 1 ? '#e8963a' : m === 2 ? '#f1c35a' : '#ffffff'; ctx.lineWidth = m === 1 ? 3.2 : m === 2 ? 2.4 : m === 3 ? 1.8 : 1; this.line(r.p); }
    ctx.fillStyle = '#3f8f4a'; this.poly([[-300, -300], [300, -300], [300, 300], [-300, 300]]); ctx.fill();
    const c = ix.citadel, [kx, ky] = this.toScreen(c.x, c.z); ctx.fillStyle = '#8a3d2b'; ctx.fillRect(kx - 9, ky - 9, 18, 18);
    ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.font = '600 11px "Segoe UI", Arial';
    const used = [];
    const text = (n, x, y, col) => { const wd = ctx.measureText(n).width / 2 + 4; if (x < wd || x > canvas.width - wd || y < 10 || y > canvas.height - 10) return; for (const u of used) if (Math.abs(u[0] - x) < u[2] + wd && Math.abs(u[1] - y) < 13) return; used.push([x, y, wd]); ctx.lineWidth = 3; ctx.strokeStyle = 'rgba(255,255,255,0.9)'; ctx.strokeText(n, x, y); ctx.fillStyle = col; ctx.fillText(n, x, y); };
    ctx.font = '800 13px "Segoe UI", Arial';
    { const [x, y] = this.toScreen(0, 0); text('Trường THPT Tùng Thiện', x, y - 16, '#14532d'); text('Thành cổ Sơn Tây', kx, ky - 18, '#7a2e12'); }
    for (const p of rg.places) { const [x, y] = this.toScreen(p.x, p.z); ctx.fillStyle = '#d7261e'; ctx.strokeStyle = '#fff'; ctx.lineWidth = 1.5; ctx.beginPath(); ctx.arc(x, y, 5, 0, Math.PI * 2); ctx.fill(); ctx.stroke(); }
    ctx.font = '700 11px "Segoe UI", Arial';
    for (const p of rg.places) { if (/Thành cổ/.test(p.group)) continue; const [x, y] = this.toScreen(p.x, p.z); text(p.name.split(' – ')[0], x, y - 12, '#b01c15'); }
    ctx.font = '600 11px "Segoe UI", Arial';
    for (const k of ['town', 'suburb', 'village', 'quarter', 'neighbourhood', 'hamlet']) for (const l of ix.labels) if (l.k === k) { const [x, y] = this.toScreen(l.p[0], l.p[1]); text(l.n, x, y, '#1d3a5f'); }
    const seen = new Set();
    for (const r of ix.roads) { if (r.m > 2 || !r.n || seen.has(r.n) || r.p.length < 2) continue; const k = Math.floor((r.p.length - 1) / 2), [x, y] = this.toScreen((r.p[k][0] + r.p[k + 1][0]) / 2, (r.p[k][1] + r.p[k + 1][1]) / 2); const n = used.length; text(r.n, x, y, '#7a4a12'); if (used.length > n) seen.add(r.n); }
    this.dots(players, me, false); this.north();
    ctx.textAlign = 'left'; ctx.font = '600 12px "Segoe UI", Arial'; ctx.fillStyle = '#333'; ctx.fillText(`Thước: ${Math.round(100 / s)} m = 100 điểm ảnh · chấm đỏ: bấm để dịch chuyển`, 12, canvas.height - 14);
  }
}
