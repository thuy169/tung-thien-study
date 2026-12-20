// Top-down map with live player dots and quick travel: the campus (Tổng mặt bằng) drawn from the world's map
// shapes, and – when you are there – the centre of Sơn Tây around the old citadel.
const COLORS = {
  water: '#2f6f78', building: '#f3f1ea', paving: '#cfd3d8', pitch: '#4bab4a', court: '#3aa65a', garden: '#8cc66f', shed: '#3f7fd0', gate: '#e9782b',
};
const CAMPUS = { x0: -132, x1: 112, z0: -88, z1: 82 };
/** The school's plot as surveyed (digitised from the Thanh Bình plan, a few metres of error), world x/z in metres. */
export const PLOT = [[-42.8, -68.6], [102.2, -68.0], [105.4, -62.2], [76.0, 60.2], [73.8, 68.1], [70.0, 77.5], [55.5, 98.2], [17.3, 94.2], [11.0, 129.8], [3.3, 129.7], [-2.9, 138.9], [-26.3, 131.4], [-46.4, 136.1], [-62.7, 142.1], [-74.5, 133.2], [-79.7, 120.6], [-74.8, 105.5], [-83.6, 94.4], [-92.5, 90.2], [-111.9, 95.8], [-120.2, 93.2], [-122.4, 86.1], [-123.9, 52.3], [-125.9, 23.2], [-119.7, 7.9], [-103.3, -6.7], [-60.4, -41.2], [-43.2, -56.8]];
const PLAN_CELL = [[-42.8, -68.6], [102.2, -68.0], [106.5, -67.2], [109.5, -63.4], [79.9, 63.3], [76.8, 73.6], [70.2, 77.7], [-28.3, 70.2], [-62.3, 66.4], [-87.1, 58.1], [-106.3, 45.4], [-120.0, 31.0], [-139.3, 4.5], [-139.1, -2.4], [-65.0, -57.7], [-51.3, -65.2]];

export class CampusMap {
  constructor(canvas, placesEl, world, onTravel, town = null) {
    this.canvas = canvas; this.ctx = canvas.getContext('2d'); this.world = world; this.onTravel = onTravel; this.town = town; this.view = CAMPUS; this.inTown = false;
    placesEl.innerHTML = '';
    const group = (text) => { const h = document.createElement('div'); h.className = 'map-group'; h.textContent = text; placesEl.appendChild(h); };
    const button = (icon, p) => { const b = document.createElement('button'); b.className = 'btn small'; b.textContent = icon + ' ' + p.name; b.onclick = () => onTravel(p); placesEl.appendChild(b); };
    for (const p of world.places) button('📍', p);
    if (town) { group(`${town.cfg.name}: thành cổ và phố xá (cách trường 3,8 km)`); for (const p of town.places) button('🏯', p); }
    const rooms = (world.roomPlaces || []).slice().sort((a, b) => a.name.localeCompare(b.name, 'vi'));
    if (rooms.length) { group('Phòng chức năng (dịch chuyển tới cửa phòng)'); for (const p of rooms) button('🚪', p); }
    canvas.addEventListener('click', (e) => {
      const r = canvas.getBoundingClientRect();
      const [x, z] = this.toWorld((e.clientX - r.left) * canvas.width / r.width, (e.clientY - r.top) * canvas.height / r.height);
      let best = null, bd = this.inTown ? 30 : 12;
      for (const p of this.inTown ? town.places : world.places) { const d = Math.hypot(p.x - x, p.z - z); if (d < bd) { bd = d; best = p; } }
      if (best) onTravel(best);
    });
  }
  get scale() { const v = this.view; return Math.min(this.canvas.width / (v.x1 - v.x0), this.canvas.height / (v.z1 - v.z0)); }
  toScreen(x, z) { const s = this.scale; return [(x - this.view.x0) * s, (z - this.view.z0) * s]; }
  toWorld(px, py) { const s = this.scale; return [px / s + this.view.x0, py / s + this.view.z0]; }

  draw(players, me) {
    const mine = players.find(p => p.id === me), t = this.town;
    this.inTown = !!(t && t.ready && mine && t.has(mine.x, mine.z));
    const title = this.canvas.closest('.modal-card')?.querySelector('h2'), eyebrow = this.canvas.closest('.modal-card')?.querySelector('.eyebrow');
    if (title) title.textContent = this.inTown ? 'Bản đồ trung tâm Sơn Tây – Thành cổ' : 'Bản đồ Trường THPT Tùng Thiện';
    if (eyebrow) eyebrow.textContent = this.inTown ? 'DỮ LIỆU © OPENSTREETMAP CONTRIBUTORS' : 'TỔNG MẶT BẰNG';
    if (this.inTown) this.drawTown(players, me); else this.drawCampus(players, me);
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
    let [a, b] = this.toScreen(80, -300); ctx.fillRect(a, 0, 12 * s, canvas.height);
    [a, b] = this.toScreen(-300, -84); ctx.fillRect(0, b, canvas.width, 12 * s);
    const order = ['water', 'paving', 'garden', 'pitch', 'court', 'shed', 'building', 'gate'];
    const shapes = [...this.world.mapShapes].sort((p, q) => order.indexOf(p.kind) - order.indexOf(q.kind));
    for (const sh of shapes) {
      this.poly(sh.pts);
      ctx.fillStyle = sh.color && sh.kind === 'building' ? sh.color : COLORS[sh.kind] || '#ccc';
      ctx.globalAlpha = sh.kind === 'building' && !sh.color ? 0.96 : 0.9;
      ctx.fill(); ctx.globalAlpha = 1;
      if (sh.kind === 'building') { ctx.strokeStyle = '#e9782b'; ctx.lineWidth = 2; ctx.stroke(); }
    }
    // fence
    ctx.strokeStyle = 'rgba(40,40,40,0.6)'; ctx.setLineDash([6, 4]); ctx.lineWidth = 1.5;
    this.poly([[-114, -68], [76, -68], [76, 64], [-114, 64]]); ctx.stroke();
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

  drawTown(players, me) {
    const t = this.town, { ox, oz, radius } = t.cfg, { ctx, canvas } = this, R = radius + 40, asp = canvas.width / canvas.height;
    this.view = { x0: ox - R * asp, x1: ox + R * asp, z0: oz - R, z1: oz + R };
    const s = this.scale, L = (pts) => pts.map(p => [p[0] + ox, p[1] + oz]);
    ctx.fillStyle = '#d9d0bd'; ctx.fillRect(0, 0, canvas.width, canvas.height);
    for (const g of t.green) { this.poly(L(g.r)); ctx.fillStyle = g.k === 'p' ? '#69b85f' : g.k === 'w' ? '#7fae6a' : g.k === 'f' ? '#c9c77a' : '#9ccc80'; ctx.fill(); }
    ctx.fillStyle = '#4f8f99'; for (const w of t.water) { this.poly(L(w)); ctx.fill(); }
    ctx.strokeStyle = '#4f8f99'; ctx.lineCap = ctx.lineJoin = 'round';
    for (const r of t.rivers) { ctx.lineWidth = r.w * s; ctx.beginPath(); L(r.p).forEach(([x, z], i) => { const [a, b] = this.toScreen(x, z); i ? ctx.lineTo(a, b) : ctx.moveTo(a, b); }); ctx.stroke(); }
    const c = t.citadel;
    if (c) {
      this.poly(L(c.moatOuter)); ctx.fillStyle = '#4f8f99'; ctx.fill();
      this.poly(L(c.bank)); ctx.fillStyle = '#9ccc80'; ctx.fill(); ctx.strokeStyle = '#8a5433'; ctx.lineWidth = Math.max(2, 3.2 * s); ctx.stroke();
      ctx.fillStyle = '#4f8f99'; for (const w of c.water) if (!w.holes) { this.poly(L(w.pts)); ctx.fill(); }
      ctx.fillStyle = '#d8c9a8'; for (const p of c.paved) { this.poly(L(p)); ctx.fill(); }
    }
    for (const pass of [0, 1]) for (const r of t.roads) {
      if ((r.k === 'r') !== (pass === 1)) continue;
      ctx.strokeStyle = r.k === 'r' ? '#ffffff' : '#efe6d2'; ctx.lineWidth = Math.max(1.2, r.w * s);
      ctx.beginPath(); L(r.p).forEach(([x, z], i) => { const [a, b] = this.toScreen(x, z); i ? ctx.lineTo(a, b) : ctx.moveTo(a, b); }); ctx.stroke();
    }
    ctx.fillStyle = '#c9b79a'; ctx.strokeStyle = '#a8957a'; ctx.lineWidth = 0.6;
    for (const h of t.houses) { this.poly(L(h.r)); ctx.fill(); ctx.stroke(); }
    // street names along the longest stretch of each street, then the named places
    ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.font = '600 11px "Segoe UI", Arial';
    const seen = new Set();
    for (const r of [...t.roads].sort((a, b) => b.p.length - a.p.length)) {
      if (!r.n || r.k !== 'r' || seen.has(r.n) || /^Ngõ|^Nhánh/.test(r.n)) continue; seen.add(r.n);
      const i = Math.floor((r.p.length - 1) / 2), a = this.toScreen(r.p[i][0] + ox, r.p[i][1] + oz), b = this.toScreen(r.p[i + 1][0] + ox, r.p[i + 1][1] + oz);
      let ang = Math.atan2(b[1] - a[1], b[0] - a[0]); if (ang > Math.PI / 2 || ang < -Math.PI / 2) ang += Math.PI;
      ctx.save(); ctx.translate((a[0] + b[0]) / 2, (a[1] + b[1]) / 2); ctx.rotate(ang); ctx.lineWidth = 3; ctx.strokeStyle = 'rgba(255,255,255,0.85)'; ctx.strokeText(r.n, 0, 0); ctx.fillStyle = '#4a4f57'; ctx.fillText(r.n, 0, 0); ctx.restore();
    }
    ctx.font = '700 12px "Segoe UI", Arial';
    for (const l of t.labels) { const [x, y] = this.toScreen(l.p[0] + ox, l.p[1] + oz); ctx.lineWidth = 3; ctx.strokeStyle = 'rgba(255,255,255,0.9)'; ctx.strokeText(l.n, x, y); ctx.fillStyle = l.k === 'castle' ? '#7a2e12' : '#1d3a5f'; ctx.fillText(l.n, x, y); }
    for (const p of t.places) { const [x, y] = this.toScreen(p.x, p.z); ctx.fillStyle = '#d7261e'; ctx.strokeStyle = '#fff'; ctx.lineWidth = 1.5; ctx.beginPath(); ctx.arc(x, y, 5, 0, Math.PI * 2); ctx.fill(); ctx.stroke(); }
    this.dots(players, me, false);
    ctx.fillStyle = '#333'; ctx.font = 'bold 16px "Segoe UI", Arial'; ctx.textAlign = 'right'; ctx.fillText('B ↑', canvas.width - 14, 22);
  }
}
