import { EAST } from './roads.js';
// Bản đồ nhỏ ở góc màn hình: xoay theo hướng nhìn (phía trước luôn ở trên), tự thu nhỏ khi chạy nhanh,
// hiện đường phố, nhà, mặt nước, công an, bạn bè, xe đang đỗ và điểm đến của việc đang nhận.
// Dữ liệu đường ngoài trường: © OpenStreetMap contributors (ghi trong bảng bản đồ lớn, phím M).
const SIZE = 190, PX = 2;      // CSS size and pixel density of the canvas
const C_BG = '#262b33', C_ROAD = '#8d949e', C_MAIN = '#c9ced6', C_LANE = '#5a616b', C_WATER = '#3c7d8c', C_HOUSE = '#3d444e', C_GREEN = '#2f4a37';

export class MiniMap {
  /** c: { world, region(), player, police(), jobs(), bikes(), others() → [{x, z, color}] } */
  constructor(c) {
    this.c = c; this.t = 0; this.R = 90; this.street = ''; this.nameT = 0;
    const touch = !!document.querySelector('.touch'), size = touch ? 118 : SIZE;
    const box = this.box = document.createElement('div'); box.id = 'miniMap';
    box.style.cssText = `position:fixed;${touch ? 'top:64px;right:10px' : 'right:16px;bottom:118px'};width:${size}px;pointer-events:none;z-index:4;text-align:center;font:600 11px "Segoe UI",Arial;color:#fff;text-shadow:0 1px 3px #000`;
    const cv = this.cv = document.createElement('canvas'); cv.width = cv.height = SIZE * PX;
    cv.style.cssText = `width:${size}px;height:${size}px;border-radius:50%;border:3px solid rgba(255,255,255,.85);box-shadow:0 4px 14px rgba(0,0,0,.45);box-sizing:border-box;display:block`;
    const name = this.label = document.createElement('div'); name.style.cssText = 'margin-top:4px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis';
    box.append(cv, name); (document.getElementById('hud') || document.body).appendChild(box);
    this.g = cv.getContext('2d');
  }
  show(on) { this.box.style.display = on ? '' : 'none'; }
  update(dt) {
    this.t -= dt; if (this.t > 0) return; this.t = 0.09;
    const { g, c } = this, p = c.player, W = SIZE * PX, mid = W / 2, px = p.pos.x, pz = p.pos.z;
    const sp = Math.hypot(p.vel.x, p.vel.z), want = Math.min(330, 85 + sp * 4.5); this.R += (want - this.R) * 0.12;
    const R = this.R, s = mid / R, rg = c.region(), near = (x0, x1, z0, z1) => x1 > px - R && x0 < px + R && z1 > pz - R && z0 < pz + R;
    g.setTransform(1, 0, 0, 1, 0, 0); g.fillStyle = C_BG; g.fillRect(0, 0, W, W);
    g.save(); g.beginPath(); g.arc(mid, mid, mid, 0, Math.PI * 2); g.clip();
    g.translate(mid, mid); g.rotate(p.yaw); g.scale(s, s); g.translate(-px, -pz);
    const poly = (pts) => { g.beginPath(); for (let i = 0; i < pts.length; i++) i ? g.lineTo(pts[i][0], pts[i][1]) : g.moveTo(pts[i][0], pts[i][1]); g.closePath(); };
    const line = (pts) => { g.beginPath(); for (let i = 0; i < pts.length; i++) i ? g.lineTo(pts[i][0], pts[i][1]) : g.moveTo(pts[i][0], pts[i][1]); g.stroke(); };
    g.lineCap = g.lineJoin = 'round';
    // the big map: the cells that are built around the player
    const cells = rg?.ready ? [...rg.cells.values()].filter(k => { const r = k.cfg.rect; return near(r[0], r[1], r[2], r[3]); }) : [];
    for (const k of cells) for (const q of k.green) { if (q.r.length < 3 || q.k === 'f') continue; poly(q.r); g.fillStyle = C_GREEN; g.fill(); }
    g.fillStyle = C_WATER; for (const k of cells) for (const w of k.water) { poly(w); g.fill(); }
    g.strokeStyle = C_WATER; for (const k of cells) for (const r of k.rivers) { g.lineWidth = r.w; line(r.p); }
    const st = rg?.site, cit = st?.citadel;
    if (cit && st.ready && rg.nearCitadel(px, pz, R + 500)) {
      const L = (pts) => pts.map(q => st.T(q));
      poly(L(cit.moatOuter)); g.fillStyle = C_WATER; g.fill(); poly(L(cit.bank)); g.fillStyle = C_GREEN; g.fill(); g.strokeStyle = '#a0623c'; g.lineWidth = 3.2; g.stroke();
    }
    // the school's own ground
    if (near(-300, 300, -300, 300)) {
      g.fillStyle = '#2e3a33'; g.fillRect(-300, -300, 600, 600);
      for (const sh of c.world.mapShapes) {
        if (sh.kind === 'fence') { g.strokeStyle = 'rgba(255,255,255,.35)'; g.lineWidth = 0.5; poly(sh.pts); g.stroke(); continue; }
        poly(sh.pts); g.fillStyle = sh.kind === 'water' ? C_WATER : sh.kind === 'building' ? '#6b7380' : sh.kind === 'pitch' || sh.kind === 'court' || sh.kind === 'garden' ? '#3a6b47' : sh.kind === 'gate' ? '#e9782b' : '#4a515c'; g.fill();
      }
      g.strokeStyle = C_MAIN; g.lineCap = 'butt'; g.lineWidth = 11.8; line(EAST); line([[-300, -78], [300, -78]]); g.lineCap = 'round';
    }
    for (const pass of [0, 1, 2]) for (const k of cells) for (const r of k.roads) {
      const kind = r.k !== 'r' ? 0 : r.w >= 8 ? 2 : 1; if (kind !== pass) continue;
      g.strokeStyle = kind === 2 ? C_MAIN : kind === 1 ? C_ROAD : C_LANE; g.lineWidth = Math.max(r.w, 1.6 / s); line(r.p);
    }
    if (R < 200) { g.fillStyle = C_HOUSE; for (const k of cells) for (const h of k.houses) { const a = h.r[0]; if (Math.abs(a[0] - px) > R + 30 || Math.abs(a[1] - pz) > R + 30) continue; poly(h.r); g.fill(); } for (const k of cells) for (const r of k.marks || []) { poly(r); g.fill(); } }
    g.restore();
    // blips: drawn upright, kept on the rim when they are outside the circle
    const cos = Math.cos(p.yaw), sin = Math.sin(p.yaw), blink = Math.floor(performance.now() / 250) % 2;
    const at = (x, z, rim = false) => { let dx = (x - px) * s, dy = (z - pz) * s, a = dx * cos - dy * sin, b = dx * sin + dy * cos; const d = Math.hypot(a, b), lim = mid - 9 * PX; if (d > lim) { if (!rim) return null; a *= lim / d; b *= lim / d; } return [mid + a, mid + b]; };
    const dot = (q, r, fill, ring = '#fff') => { if (!q) return; g.beginPath(); g.arc(q[0], q[1], r * PX, 0, Math.PI * 2); g.fillStyle = fill; g.fill(); if (ring) { g.lineWidth = 1.2 * PX; g.strokeStyle = ring; g.stroke(); } };
    g.save(); g.beginPath(); g.arc(mid, mid, mid, 0, Math.PI * 2); g.clip();
    const pol = c.police();
    if (pol) {
      for (const q of pol.near || []) dot(at(q[0], q[1]), 2.6, '#3d8bff', '#0d2a66');
      if (pol.state === 'chase') dot(at(pol.x, pol.z, true), 4.2, blink ? '#ff3b30' : '#3d8bff');
    }
    for (const b of c.bikes()) dot(at(b.x, b.z, b.mine), b.mine ? 3.4 : 2, b.mine ? '#b06cff' : '#9aa3ad', b.mine ? '#fff' : null);
    if (rg?.ready) for (const q of rg.places) dot(at(q.x, q.z), 2.4, '#d7261e');
    for (const o of c.others()) dot(at(o.x, o.z, true), 3.4, o.color || '#4cd964');
    const j = c.jobs()?.job, to = j && (j.stage ? j.to : j.from);
    if (to) { const q = at(to.x, to.z, true); dot(q, 5, '#ffd21f', '#3b2f00'); if (q) { g.fillStyle = '#3b2f00'; g.font = `bold ${7 * PX}px Arial`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(j.type === 'ship' ? '▣' : '$', q[0], q[1] + PX * 0.5); } }
    // the player: an arrow that always points up
    g.translate(mid, mid); g.beginPath(); g.moveTo(0, -8 * PX); g.lineTo(6 * PX, 7 * PX); g.lineTo(0, 3.5 * PX); g.lineTo(-6 * PX, 7 * PX); g.closePath(); g.fillStyle = '#fff'; g.fill(); g.lineWidth = 1.2 * PX; g.strokeStyle = '#111'; g.stroke();
    g.restore();
    // true north on the rim (the school's axes are turned 38.7°)
    const a = p.yaw - (rg?.index?.rot ?? 0.675), nx = mid + Math.sin(a) * (mid - 10 * PX), ny = mid - Math.cos(a) * (mid - 10 * PX);
    g.beginPath(); g.arc(nx, ny, 7.5 * PX, 0, Math.PI * 2); g.fillStyle = '#111'; g.fill(); g.fillStyle = '#fff'; g.font = `bold ${10 * PX}px Arial`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('B', nx, ny + PX * 0.5);
    // the street you are on
    this.nameT -= 0.09;
    if (this.nameT <= 0) {
      this.nameT = 0.5; let best = '', bd = 14;
      if (Math.abs(px) < 300 && Math.abs(pz) < 300) best = 'Trường THPT Tùng Thiện';
      else for (const k of cells) for (const r of k.roads) {
        if (!r.n) continue;
        for (let i = 0; i < r.p.length - 1; i++) { const A = r.p[i], B = r.p[i + 1], dx = B[0] - A[0], dz = B[1] - A[1], L = dx * dx + dz * dz || 1, t = Math.max(0, Math.min(1, ((px - A[0]) * dx + (pz - A[1]) * dz) / L)), d = Math.hypot(px - A[0] - dx * t, pz - A[1] - dz * t) - r.w / 2; if (d < bd) { bd = d; best = r.n; } }
      }
      if (best !== this.street) this.label.textContent = this.street = best;
    }
  }
}
