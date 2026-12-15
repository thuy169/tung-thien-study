// Top-down campus map (Tổng mặt bằng) drawn from the world's map shapes, with live player dots and quick travel.
const COLORS = {
  water: '#2f6f78', building: '#f3f1ea', paving: '#cfd3d8', pitch: '#4bab4a', court: '#3aa65a', garden: '#8cc66f', shed: '#3f7fd0', gate: '#e9782b',
};
const VIEW = { x0: -125, x1: 95, z0: -88, z1: 75 };

export class CampusMap {
  constructor(canvas, placesEl, world, onTravel) {
    this.canvas = canvas; this.ctx = canvas.getContext('2d'); this.world = world; this.onTravel = onTravel;
    placesEl.innerHTML = '';
    for (const p of world.places) {
      const b = document.createElement('button');
      b.className = 'btn small'; b.textContent = '📍 ' + p.name;
      b.onclick = () => onTravel(p);
      placesEl.appendChild(b);
    }
    const rooms = (world.roomPlaces || []).slice().sort((a, b) => a.name.localeCompare(b.name, 'vi'));
    if (rooms.length) {
      const h = document.createElement('div'); h.className = 'map-group'; h.textContent = 'Phòng chức năng (dịch chuyển tới cửa phòng)';
      placesEl.appendChild(h);
      for (const p of rooms) {
        const b = document.createElement('button');
        b.className = 'btn small'; b.textContent = '🚪 ' + p.name;
        b.onclick = () => onTravel(p);
        placesEl.appendChild(b);
      }
    }
    canvas.addEventListener('click', (e) => {
      const r = canvas.getBoundingClientRect();
      const [x, z] = this.toWorld((e.clientX - r.left) * canvas.width / r.width, (e.clientY - r.top) * canvas.height / r.height);
      let best = null, bd = 12;
      for (const p of world.places) { const d = Math.hypot(p.x - x, p.z - z); if (d < bd) { bd = d; best = p; } }
      if (best) onTravel(best);
    });
  }
  get scale() { return Math.min(this.canvas.width / (VIEW.x1 - VIEW.x0), this.canvas.height / (VIEW.z1 - VIEW.z0)); }
  toScreen(x, z) { const s = this.scale; return [(x - VIEW.x0) * s, (z - VIEW.z0) * s]; }
  toWorld(px, py) { const s = this.scale; return [px / s + VIEW.x0, py / s + VIEW.z0]; }

  draw(players, me) {
    const { ctx, canvas } = this, s = this.scale;
    ctx.fillStyle = '#7fae5e'; ctx.fillRect(0, 0, canvas.width, canvas.height);
    const poly = (pts) => { ctx.beginPath(); pts.forEach(([x, z], i) => { const [a, b] = this.toScreen(x, z); i ? ctx.lineTo(a, b) : ctx.moveTo(a, b); }); ctx.closePath(); };
    // roads
    ctx.fillStyle = '#5b5e63';
    let [a, b] = this.toScreen(80, -300); ctx.fillRect(a, 0, 12 * s, canvas.height);
    [a, b] = this.toScreen(-300, -84); ctx.fillRect(0, b, canvas.width, 12 * s);
    const order = ['water', 'paving', 'garden', 'pitch', 'court', 'shed', 'building', 'gate'];
    const shapes = [...this.world.mapShapes].sort((p, q) => order.indexOf(p.kind) - order.indexOf(q.kind));
    for (const sh of shapes) {
      poly(sh.pts);
      ctx.fillStyle = sh.color && sh.kind === 'building' ? sh.color : COLORS[sh.kind] || '#ccc';
      ctx.globalAlpha = sh.kind === 'building' && !sh.color ? 0.96 : 0.9;
      ctx.fill(); ctx.globalAlpha = 1;
      if (sh.kind === 'building') { ctx.strokeStyle = '#e9782b'; ctx.lineWidth = 2; ctx.stroke(); }
    }
    // fence
    ctx.strokeStyle = 'rgba(40,40,40,0.6)'; ctx.setLineDash([6, 4]); ctx.lineWidth = 1.5;
    poly([[-114, -68], [76, -68], [76, 64], [-114, 64]]); ctx.stroke(); ctx.setLineDash([]);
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
    // places
    for (const p of this.world.places) {
      const [x, y] = this.toScreen(p.x, p.z);
      ctx.fillStyle = 'rgba(255,255,255,0.85)'; ctx.beginPath(); ctx.arc(x, y, 3, 0, Math.PI * 2); ctx.fill();
    }
    // players
    for (const p of players) {
      const [x, y] = this.toScreen(p.x, p.z);
      ctx.fillStyle = p.color; ctx.strokeStyle = '#fff'; ctx.lineWidth = 2;
      ctx.beginPath(); ctx.arc(x, y, p.id === me ? 8 : 6, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      if (p.id === me) {
        ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x - Math.sin(p.yaw) * 18, y - Math.cos(p.yaw) * 18); ctx.stroke();
      }
      ctx.font = '600 12px "Segoe UI", Arial'; ctx.fillStyle = '#fff'; ctx.fillText(p.name + (p.floor ? ` (T${p.floor + 1})` : ''), x, y - 14);
    }
    // compass
    ctx.fillStyle = '#fff'; ctx.font = 'bold 16px "Segoe UI", Arial'; ctx.fillText('B ↑', canvas.width - 30, 22);
  }
}
