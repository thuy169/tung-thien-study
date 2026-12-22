// Places with a building of their own, modelled by hand from Street View and satellite pictures (May 2026; only looked at, nothing copied):
//   oldschool – the old campus of THPT Tùng Thiện on Phố Tùng Thiện (QL21A)     market – Chợ Nghệ     coach – Bến xe Sơn Tây
//   xkbus     – the bus terminus in front of the field at Xuân Khanh
// Each works in its own frame: u along the street front, v into the plot, metres (see `land` in tools/survey/*.mjs).
import * as THREE from 'three';
import { Frame } from './kit.js';
import { Mesher, lin, tileUV, FRONT, SIGNS } from './townkit.js';
import { OPEN_SHOPS } from './streetshops.js';

const IRON = '#3a3d42', CREAM = '#eadfb8', WHITE = '#f1efe8', TILE = '#a4472f';
const canvas = (w, h, draw) => { const c = document.createElement('canvas'); c.width = w; c.height = h; draw(c.getContext('2d'), w, h); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return t; };

// ------------------------------------------------------------------ small patterns: louvres, shelves, coloured balls, fences, rubble stone, glass wall
const PAT = { louvre: 0, shelf: 1, balls: 2, spikes: 3, scroll: 4, stone: 5, curtain: 6, bars: 7 };
const patUV = (i, n = 1) => { const c = i % 4, r = i >> 2, e = 0.004; return [c / 4 + e, 1 - (r + 1) / 2 + e, c / 4 + 0.25 * n - e, 1 - r / 2 - e]; };
let patMat = null;
function patterns() {
  if (patMat) return patMat;
  const S = 256, map = canvas(S * 4, S * 2, (g) => {
    const R = (c, x, y, w, h) => { g.fillStyle = c; g.fillRect(x, y, w, h); }, rnd = (i) => { const s = Math.sin(i * 91.7) * 43758.5; return s - Math.floor(s); };
    const draw = [
      () => { R('#1d3a34', 0, 0, S, S); for (let y = 4; y < S; y += 13) { R('#48635b', 0, y, S, 3); R('#0f211d', 0, y + 7, S, 4); } R('#2a4a42', 126, 0, 4, S); },
      () => { R('#d9dcde', 0, 0, S, S); const C = ['#e53935', '#fdd835', '#43a047', '#1e88e5', '#fb8c00', '#8e24aa', '#ffffff', '#00acc1', '#6d4c41', '#ec407a']; for (let r = 0; r < 5; r++) { R('#9aa0a4', 0, 48 + r * 51, S, 5); R('#ffeb3b', 0, 53 + r * 51, S, 3); for (let i = 0; i < 22; i++) { const h = 26 + rnd(i + r * 31) * 16; R(C[Math.floor(rnd(Math.floor(i / 3) + r * 17) * 10)], 2 + i * 11.6, 48 + r * 51 - h, 10, h); R('rgba(255,255,255,.55)', 4 + i * 11.6, 48 + r * 51 - h * 0.6, 6, 5); } } },
      () => { R('#e8e0d0', 0, 0, S, S); const C = ['#e53935', '#fdd835', '#43a047', '#1e88e5', '#ff80ab', '#ff9800']; for (let i = 0; i < 520; i++) { g.fillStyle = C[i % 6]; g.beginPath(); g.arc(rnd(i) * S, rnd(i + 900) * S, 9, 0, 7); g.fill(); g.fillStyle = 'rgba(255,255,255,.4)'; g.beginPath(); g.arc(rnd(i) * S - 3, rnd(i + 900) * S - 3, 3, 0, 7); g.fill(); } },
      () => { for (let x = 8; x < S; x += 20) { R('#33363a', x, 14, 5, S - 14); g.fillStyle = '#33363a'; g.beginPath(); g.moveTo(x - 4, 20); g.lineTo(x + 2.5, 0); g.lineTo(x + 9, 20); g.fill(); } R('#33363a', 0, 50, S, 6); R('#33363a', 0, 226, S, 6); },
      () => { for (let x = 6; x < S; x += 18) R('#6b6f70', x, 0, 4, 160); R('#6b6f70', 0, 0, S, 5); R('#6b6f70', 0, 158, S, 5); R('#6b6f70', 0, 250, S, 6); g.strokeStyle = '#6b6f70'; g.lineWidth = 5; for (let x = 32; x < S; x += 64) for (let k = 0; k < 3; k++) { g.beginPath(); g.arc(x, 206, 28 - k * 10, 0, 6.3); g.stroke(); } },
      () => { R('#5d564c', 0, 0, S, S); for (let r = 0; r < 7; r++) for (let i = -1; i < 8; i++) { const x = i * 36 + (r % 2) * 18 + rnd(i + r * 9) * 8, y = r * 37 + rnd(i * 3 + r) * 6, c = 120 + rnd(i * 7 + r * 5) * 60; g.fillStyle = `rgb(${c + 14},${c + 4},${c - 12})`; g.beginPath(); g.ellipse(x + 17, y + 17, 17, 15, rnd(i + r) * 2, 0, 7); g.fill(); } },
      () => { const gr = g.createLinearGradient(0, 0, S, S); gr.addColorStop(0, '#7f9aa8'); gr.addColorStop(0.5, '#b8cdd6'); gr.addColorStop(1, '#5f7c8c'); g.fillStyle = gr; g.fillRect(0, 0, S, S); for (let k = 0; k <= 4; k++) { R('#d8dcdc', k * 63, 0, 5, S); R('#d8dcdc', 0, k * 63, S, 5); } },
      () => { for (let x = 6; x < S; x += 24) R('#3a4a44', x, 0, 6, S); R('#3a4a44', 0, 0, S, 14); R('#3a4a44', 0, 240, S, 12); },
    ];
    draw.forEach((f, i) => { g.save(); g.translate((i % 4) * S, (i >> 2) * S); g.beginPath(); g.rect(0, 0, S, S); g.clip(); f(); g.restore(); });
  });
  return patMat = new THREE.MeshStandardMaterial({ map, vertexColors: true, roughness: 0.8, alphaTest: 0.4, side: THREE.DoubleSide, name: 'landmarkPattern' });
}

// ------------------------------------------------------------------ building kit in a local frame
class Kit {
  constructor(ctx, f, S) { this.ctx = ctx; this.f = f; this.S = S; this.y = 0; }
  p(u, v) { return this.f.p(u, v); }
  dir(du, dv) { const f = this.f; return [du * f.dx + dv * f.nx, du * f.dz + dv * f.nz]; }
  /** A frame of its own: a along (du,dv), b along (-dv,du) or, with flip, the other way. */
  sub(u, v, du, dv, flip = false) { const [x, z] = this.p(u, v), d = this.dir(du, dv), n = this.dir(-dv, du), k = -d[1] * n[0] + d[0] * n[1] > 0 ? 1 : -1; return new Kit(this.ctx, new Frame(x, z, d[0], d[1], flip ? -k : k), this.S); }
  /** Box; solid: a wall you bump into, floor: you can stand on it. */
  box(u0, u1, v0, v1, y0, y1, col, { solid = 0, floor = 0, top, under } = {}) {
    const c = this.p((u0 + u1) / 2, (v0 + v1) / 2), hu = Math.abs(u1 - u0) / 2, hv = Math.abs(v1 - v0) / 2, k = lin(col);
    this.ctx.plain.box(c[0], c[1], this.f.dx, this.f.dz, hu, hv, y0, y1, k, top ? lin(top) : k);
    if (y0 > 1.7 || under) this.flat(u0, u1, v0, v1, y0, col, -1);
    if (solid) this.wall(u0, u1, v0, v1, y0, y1);
    if (floor) this.floor([[u0, v0], [u1, v0], [u1, v1], [u0, v1]], y1);
  }
  wall(u0, u1, v0, v1, y0, y1) { const c = this.p((u0 + u1) / 2, (v0 + v1) / 2); this.ctx.coll.box(c[0], c[1], Math.max(0.06, Math.abs(u1 - u0) / 2), Math.max(0.06, Math.abs(v1 - v0) / 2), this.f.dx, this.f.dz, y0, y1); }
  floor(pts, y) { if (this.S.first) this.ctx.floor(pts.map(q => this.p(...q)), y); }
  /** Slope rising along v. */
  ramp(u0, u1, v0, v1, y0, y1) { if (this.S.first) this.ctx.world.fl.ramp(this.f, u0, u1, v0, v1, y0, y1); }
  flat(u0, u1, v0, v1, y, col, up = 1, mesh = this.ctx.plain, uv = null) { const P = [[u0, v0], [u1, v0], [u1, v1], [u0, v1]].map(q => { const w = this.p(...q); return [w[0], y, w[1]]; }); mesh.quad(P[0], P[1], P[2], P[3], uv, lin(col), [0, up, 0]); }
  poly(pts, y, col, mesh = this.ctx.plain) { mesh.poly(pts.map(q => this.p(...q)), y, lin(col), 1.5); }
  /** Upright rectangle from A to B looking along n = [nu, nv]; pictures come out the right way round. y may differ at the two ends. */
  sheet(mesh, A, B, y0, y1, n, uv, col = '#ffffff', y0b = y0, y1b = y1) {
    const N = this.dir(...n); let a = this.p(...A), b = this.p(...B); if ((b[0] - a[0]) * N[1] - (b[1] - a[1]) * N[0] < 0) { [a, b] = [b, a]; [y0, y0b] = [y0b, y0]; [y1, y1b] = [y1b, y1]; }
    mesh.quad([a[0], y0, a[1]], [b[0], y0b, b[1]], [b[0], y1b, b[1]], [a[0], y1, a[1]], uv, lin(col), [N[0], 0, N[1]]);
  }
  /** A wall made of house-front tiles (see FRONT), evenly divided. */
  tiles(A, B, y0, y1, n, list, col) { const m = list.length, at = (t) => [A[0] + (B[0] - A[0]) * t, A[1] + (B[1] - A[1]) * t]; list.forEach((t, i) => this.sheet(this.S.front, at(i / m), at((i + 1) / m), y0, y1, n, tileUV(t), col)); }
  pat(A, B, y0, y1, n, id, step = 2.4, col = '#ffffff') { const L = Math.hypot(B[0] - A[0], B[1] - A[1]), m = Math.max(1, Math.round(L / step)), at = (t) => [A[0] + (B[0] - A[0]) * t, A[1] + (B[1] - A[1]) * t]; for (let i = 0; i < m; i++) this.sheet(this.S.pat, at(i / m), at((i + 1) / m), y0, y1, n, patUV(id), col); }
  text(A, B, y0, y1, n, id) { this.sheet(this.S.text, A, B, y0, y1, n, this.S.textUV(id)); }
  /** Tiled roof, ridge along u; hip: sloping ends as well. */
  roof(u0, u1, v0, v1, y, h, { ov = 0.5, hip = 0, col = TILE, wall = CREAM } = {}) {
    const m = (v0 + v1) / 2, W = Math.abs(v1 - v0) / 2, d = ov * h / W, c = lin(col), t = this.ctx.tiled, e = hip ? Math.min(W + ov, (u1 - u0) / 2 + ov) : 0, X = (u, v, yy) => { const w = this.p(u, v); return [w[0], yy, w[1]]; };
    const a = u0 - ov, b = u1 + ov, r0 = X(a + e, m, y + h), r1 = X(b - e, m, y + h), L = b - a;
    for (const v of [v0 - ov, v1 + ov]) t.quad(X(a, v, y - d), X(b, v, y - d), r1, r0, [0, 0, L / 1.2, W / 1.1], c, [0, 1, 0]);
    for (const [u, r, s] of [[a, r0, u0], [b, r1, u1]]) { if (hip) t.tri(X(u, v0 - ov, y - d), X(u, v1 + ov, y - d), r, [0, 0], [W / 0.6, 0], [W / 1.2, W / 1.1], c, [0, 1, 0]); else { const n = this.dir(u === a ? -1 : 1, 0); this.ctx.plain.tri(X(s, v0, y), X(s, v1, y), X(s, m, y + h), [0, 0], [1, 0], [0.5, 1], lin(wall), [n[0], 0, n[1]]); } }
  }
  /** Straight steps climbing along +v. */
  steps(u0, u1, v, n, y0, rise, run, col) { for (let i = 0; i < n; i++) { this.box(u0, u1, v + i * run, v + n * run, y0 + i * rise, y0 + (i + 1) * rise, col); this.floor([[u0, v + i * run], [u1, v + i * run], [u1, v + (i + 1) * run], [u0, v + (i + 1) * run]], y0 + (i + 1) * rise); } }
  tree(u, v, size) { const w = this.p(u, v); this.ctx.trees.push([w[0], w[1], size, 1]); }
  palm(u, v, H = 6.4) {
    const [x, z] = this.p(u, v), m = this.ctx.plain, g = [[0.09, 0.24, 0.07], [0.08, 0.21, 0.06]]; m.box(x, z, 1, 0, 0.2, 0.2, 0, H, [0.42, 0.38, 0.32]); this.ctx.coll.post(x, z, 0.22, 3);
    const big = H > 8.5 ? 1.7 : 1, n = H > 8.5 ? 12 : 9;      // tall royal palms carry a wider crown
    for (let i = 0; i < n; i++) { const a = i * 6.2832 / n, c = Math.cos(a) * big, s = Math.sin(a) * big;
      const p0 = [x - s * 0.3, H + 0.1, z + c * 0.3], p1 = [x + s * 0.3, H + 0.1, z - c * 0.3], p2 = [x + c * 1.5 + s * 0.4, H + 0.9, z + s * 1.5 - c * 0.4], p3 = [x + c * 1.5 - s * 0.4, H + 0.9, z + s * 1.5 + c * 0.4], tip = [x + c * 2.8, H - 0.2 - (i % 2) * 0.5, z + s * 2.8];
      m.quad(p0, p1, p2, p3, null, g[0], [0, 1, 0]); m.quad(p3, p2, p1, p0, null, g[1], [0, -1, 0]);      // both faces: a crown is mostly seen from below
      m.quad(p3, p2, tip, tip, null, g[1], [0, 1, 0]); m.quad(p3, p2, tip, tip, null, g[1], [0, -1, 0]); }
  }
  /** A shop you can use: places to press E. */
  shop(trade, spots, y = 0, label) {
    const T = this.ctx.town, W = spots.map(s => this.p(...s)), shop = { trade, x: W[0][0], z: W[0][1] }; OPEN_SHOPS.add(shop);
    for (const w of W) { const it = { type: 'street', shop, pos: new THREE.Vector3(w[0], y, w[1]), label: label || 'Vào cửa hàng: ' + SIGNS[trade][0] }; this.ctx.world.addInteract(it); T.acts.push(it); }
  }
  flag(u, v, y0, H, col = '#d8261c', star = 1) { this.box(u - 0.04, u + 0.04, v - 0.04, v + 0.04, y0, y0 + H, '#c9ccce'); this.box(u + 0.04, u + 1.34, v - 0.015, v + 0.015, y0 + H - 0.95, y0 + H - 0.05, col); if (star) this.box(u + 0.54, u + 0.84, v - 0.03, v + 0.03, y0 + H - 0.65, y0 + H - 0.35, '#ffd21f'); }
}

/** Boards with words: one picture per place, one strip per board. */
function words(list) {
  const H = 128, W = 1024, map = canvas(W, H * list.length, (g) => list.forEach(([t, bg, fg, small], i) => {
    g.save(); g.translate(0, i * H); g.beginPath(); g.rect(0, 0, W, H); g.clip(); if (bg) { g.fillStyle = bg; g.fillRect(0, 0, W, H); }
    g.fillStyle = fg; g.textAlign = 'center'; g.textBaseline = 'middle'; const put = (s, y, px) => { g.font = `bold ${px}px Arial, sans-serif`; g.fillText(s, W / 2, y, W - 40); };
    if (small) { put(t, 52, 74); put(small, 106, 28); } else put(t, H / 2 + 4, 92); g.restore();
  }));
  return { mat: new THREE.MeshStandardMaterial({ map, vertexColors: true, roughness: 0.6, alphaTest: 0.4, side: THREE.DoubleSide, name: 'landmarkText' }), uv: (i) => [0.002, 1 - (i + 1) / list.length + 0.002, 0.998, 1 - i / list.length - 0.002] };
}

// ------------------------------------------------------------------ school wing: classrooms behind an open gallery on every storey, stairs you can climb
/** Frame: a along the front, b = depth (0 = edge of the gallery). stairs: where each 3.6 m wide stair bay starts. */
function wing(k, L, D, n, { col, trim, rail = 'iron', railCol = '#8fb4d6', stairs = [], hole = null, base = 0.45 }) {
  const FH = 3.6, g = 2.3, H = base + n * FH, open = stairs.map(a => [a, a + 3.6]);
  const solid = []; let c0 = 0; for (const [a0, a1] of [...open].sort((p, q) => p[0] - q[0])) { if (a0 > c0 + 0.1) solid.push([c0, a0]); c0 = a1; } if (c0 < L - 0.1) solid.push([c0, L]);
  k.box(0, L, 0, D, 0, base, '#a5543f', { floor: 1 }); k.box(0, L, -0.35, 0, 0, base / 2, '#a5543f', { floor: 1 });
  for (const [a0, a1] of solid) {
    k.wall(a0, a1, g, D, 0, H);
    for (let s = 0; s < n; s++) {
      const y = base + s * FH, rooms = Math.max(1, Math.round((a1 - a0) / 9)), front = []; for (let r = 0; r < rooms; r++) front.push(FRONT.door, FRONT.glass, FRONT.glass, r === rooms - 1 ? FRONT.door : FRONT.blank);
      k.tiles([a0, g], [a1, g], y, y + FH, [0, -1], front, col); k.tiles([a0, D], [a1, D], y, y + FH, [0, 1], Array(Math.max(1, Math.round((a1 - a0) / 3))).fill(FRONT.glass), col);
    }
    for (const a of [a0, a1]) k.sheet(k.S.front, [a, g], [a, D], base, H, [a === a0 ? -1 : 1, 0], tileUV(FRONT.blank), col);
  }
  for (const a of [0.02, L - 0.02]) for (let s = 0; s < n; s++) k.tiles([a, g], [a, D], base + s * FH, base + (s + 1) * FH, [a < 1 ? -1 : 1, 0], [FRONT.blank, FRONT.small, FRONT.blank], col);
  for (let s = 1; s <= n; s++) k.box(-0.05, L + 0.05, -0.1, g, base + s * FH - 0.18, base + s * FH, s === n ? trim : col, { floor: s < n, under: 1 });
  const m = Math.round(L / 4.5); for (let i = 0; i <= m; i++) { const a = Math.min(L - 0.2, Math.max(0.2, L * i / m)); if (hole && a > hole[0] + 0.5 && a < hole[1] - 0.5) continue; k.box(a - 0.18, a + 0.18, 0, 0.36, base, H, trim, { solid: 1 }); }
  for (let s = 1; s < n; s++) {
    const y = base + s * FH; k.wall(0, L, -0.05, 0.12, y, y + 1.1);
    if (rail === 'iron') { k.pat([0, 0.1], [L, 0.1], y, y + 1.05, [0, -1], PAT.bars, 2.2); k.box(0, L, 0.05, 0.15, y + 1.02, y + 1.08, IRON); } else k.box(0, L, 0, 0.12, y, y + 1.02, railCol, { top: '#e7eef4' });
    for (const a of [0, L]) k.box(a - 0.06, a + 0.06, 0, g, y, y + 1.05, col, { solid: 1 });
  }
  for (const [a0, a1] of open) {
    const mid = (a0 + a1) / 2, d1 = g + 3.9; k.wall(a0 - 0.05, a1 + 0.05, D - 0.2, D, 0, H); k.box(a0, a1, D - 0.15, D, base, H, col); k.wall(mid - 0.05, mid + 0.05, g + 0.5, d1, base, H);
    for (let s = 0; s < n - 1; s++) {
      const y = base + s * FH; k.ramp(a0, mid, g, d1, y, y + FH / 2); k.ramp(mid, a1, g, d1, y + FH, y + FH / 2);
      for (let i = 0; i < 11; i++) { const v = g + 3.9 * i / 11, w = 3.9 / 11, r = FH / 22; k.box(a0, mid - 0.06, v, v + w, y + i * r, y + (i + 1) * r, '#b9b2a4', { under: 1 }); k.box(mid + 0.06, a1, v, v + w, y + FH - (i + 1) * r, y + FH - i * r, '#b9b2a4', { under: 1 }); }
      k.box(a0, a1, d1, D - 0.15, y + FH / 2 - 0.18, y + FH / 2, '#b9b2a4', { floor: 1, under: 1 });
    }
    k.box(a0, a1, g, D, H - 0.18, H, trim, { under: 1 });
  }
  k.box(-0.5, L + 0.5, -0.6, D + 0.4, H, H + 0.22, trim, { under: 1 }); k.box(-0.3, L + 0.3, -0.4, -0.2, H + 0.22, H + 0.95, col); k.roof(0, L, 0, D, H + 0.25, 2.1, { ov: 0.2, wall: col });
  return H;
}

// ------------------------------------------------------------------ the old Tùng Thiện school (u = metres south along Phố Tùng Thiện, v = metres west of its middle)
function oldSchool(K) {
  const S = K.S, Y = '#ecd28c', P = '#f3ead0', STONE = '#b9b5ab';
  // paving of the yard and the open apron before the gate
  K.poly([[234, 34], [285, 34], [285, 109.6], [234, 109.6]], 0.036, '#b3aba0', S.pave); K.poly([[285, 34], [297, 34], [297, 80], [285, 80]], 0.036, '#b3aba0', S.pave); K.poly([[287.4, 11], [296.3, 11], [296.3, 34], [281, 34], [281, 19], [287.4, 19]], 0.036, '#a99a90', S.pave);
  // gate: two thick stone posts under a tiled canopy with the blue board, folding steel gate half open, small side gate
  for (const u of [291.35, 295.95]) K.box(u - 0.38, u + 0.38, 18.2, 19, 0, 4.15, STONE, { solid: 1 });
  K.box(290.9, 296.4, 18.15, 19.05, 3.25, 4.2, '#8f2f28'); K.text([291.1, 18.12], [296.2, 18.12], 3.28, 4.16, [0, -1], 0); K.text([291.1, 19.08], [296.2, 19.08], 3.28, 4.16, [0, 1], 1);
  K.roof(290.8, 296.5, 17.95, 19.25, 4.2, 0.75, { hip: 1, ov: 0.35 });
  for (let i = 0; i < 5; i++) K.flag(291.4 + i * 1.1, 18.6, 4.6, 1.5, ['#2b63c9', '#d8261c', '#e8b923', '#2f9e57', '#d8261c'][i], 0);
  for (let i = 0; i < 6; i++) K.box(291.8 + i * 0.16, 291.86 + i * 0.16, 18.35, 18.85, 0.05, 1.6, '#c9ccce', { solid: i === 0 });
  K.box(288.35, 288.75, 18.3, 18.8, 0, 2.7, STONE, { solid: 1 }); K.box(288.3, 291, 18.2, 18.9, 2.55, 2.75, STONE); K.roof(288.4, 290.9, 18.15, 18.95, 2.75, 0.5, { hip: 1, ov: 0.25 }); K.pat([288.75, 18.55], [290.95, 18.55], 0.05, 1.9, [0, -1], PAT.bars, 2.2); K.wall(288.7, 291, 18.5, 18.6, 0, 2);
  K.box(287.45, 288.4, 17.2, 17.4, 0, 0.55, CREAM, { solid: 1 }); K.box(287.45, 287.65, 17, 18.5, 0, 1.9, CREAM, { solid: 1 });
  // guard house: cream, pyramid roof, blue windows
  K.box(282.2, 286.4, 21.6, 25.4, 0, 0.3, '#b9b2a4'); K.wall(282.3, 286.3, 21.7, 25.3, 0, 3.2);
  for (const [A, B, n, t] of [[[282.3, 21.7], [286.3, 21.7], [0, -1], [FRONT.glass, FRONT.glass]], [[286.3, 21.7], [286.3, 25.3], [1, 0], [FRONT.door, FRONT.glass]], [[282.3, 25.3], [286.3, 25.3], [0, 1], [FRONT.glass]], [[282.3, 21.7], [282.3, 25.3], [-1, 0], [FRONT.blank]]]) K.tiles(A, B, 0.3, 3.2, n, t, CREAM);
  K.box(282, 286.6, 21.4, 25.6, 3.1, 3.28, P); K.roof(282.1, 286.5, 21.5, 25.5, 3.28, 1.35, { hip: 1, ov: 0.35, col: '#9c3f2c' });
  // house beside the street: two storeys, pilasters, white and blue windows below, a dark band of louvres under a wide flat eave
  const eu0 = 245.5, eu1 = 280, ev0 = 21.8, ev1 = 33.4, EH = 8.4, nb = 9; K.wall(eu0, eu1, ev0, ev1, 0, EH);
  for (let i = 0; i < nb; i++) { const a = eu0 + (eu1 - eu0) * i / nb, b = eu0 + (eu1 - eu0) * (i + 1) / nb; K.tiles([a, ev0], [b, ev0], 0.4, 4.2, [0, -1], [i % 3 === 1 ? FRONT.entrance : FRONT.glass], CREAM); K.tiles([a, ev0], [b, ev0], 4.2, EH, [0, -1], [FRONT.blank], CREAM); K.pat([a + 0.5, ev0 - 0.02], [b - 0.5, ev0 - 0.02], 6, 7.7, [0, -1], PAT.louvre, 3, '#8a8f8c'); }
  for (let i = 0; i <= nb; i++) { const a = eu0 + (eu1 - eu0) * i / nb; K.box(a - 0.22, a + 0.22, ev0 - 0.45, ev0, 0, EH, P); }
  K.box(eu0, eu1, ev0 - 0.12, ev0, 4.05, 4.35, P); K.box(eu0 - 0.1, eu1 + 0.1, ev0 - 0.3, ev1, 0, 0.4, '#9b9488');
  for (const y of [0.4, 4.2]) { K.tiles([eu0, ev1], [eu1, ev1], y, y + (y < 1 ? 3.8 : 4.2), [0, 1], Array(10).fill(0).map((_, i) => y < 1 && i % 5 === 2 ? FRONT.door : FRONT.glass), CREAM); K.tiles([eu0, ev0], [eu0, ev1], y, y + (y < 1 ? 3.8 : 4.2), [-1, 0], [FRONT.small, FRONT.blank, FRONT.small], CREAM); K.tiles([eu1, ev0], [eu1, ev1], y, y + (y < 1 ? 3.8 : 4.2), [1, 0], [FRONT.small, FRONT.aircon, FRONT.small], CREAM); }
  K.box(eu0 - 1.1, eu1 + 1.1, ev0 - 1.5, ev1 + 0.6, EH, EH + 0.32, '#d8cfb2'); K.roof(eu0 + 0.5, eu1 - 0.5, ev0 + 0.5, ev1 - 0.4, EH + 0.32, 1.2, { ov: 0, col: '#b5614c' });
  for (const u of [247.5, 251, 256, 261.5, 266, 271.5, 277]) { K.box(u - 0.55, u + 0.55, 18.9, 20, 0.05, 1 + (u % 3) * 0.28, '#3f6a34', { top: '#5a8a45' }); K.box(u - 0.3, u + 0.3, 19.1, 19.8, 1, 1.5 + (u % 2) * 0.3, '#4a7a3c'); }
  K.text([268, 16.86], [271.4, 16.86], 1.1, 1.75, [0, -1], 2);
  // main building at the far end of the yard, looking back at the gate: three storeys, pale blue parapets, porch in the middle
  const M = K.sub(227.6, 110.2, 1, 0, false), H = wing(M, 57.8, 10.4, 3, { col: Y, trim: '#f0dfa4', rail: 'solid', stairs: [6, 48.2], hole: [23.5, 34.3], base: 0.6 });
  M.box(23.2, 34.6, -3.4, 0, 0, 0.6, '#b3aca0', { floor: 1 }); for (let i = 0; i < 3; i++) M.box(24.5 - i * 0.1, 33.3 + i * 0.1, -3.4 - (3 - i) * 0.35, -3.4, 0, 0.15 * (i + 1), '#b3aca0', { floor: 1 });
  for (const a of [23.8, 26.9, 30.9, 34]) M.box(a - 0.25, a + 0.25, -3.2, -2.7, 0.6, 4.05, '#f0dfa4', { solid: 1 });
  M.box(23.2, 34.6, -3.5, 0, 4.02, 4.32, '#f0dfa4', { floor: 1, under: 1 }); M.box(23.2, 34.6, -3.5, -3.35, 4.32, 5.3, '#8fb4d6', { solid: 1 }); for (const a of [23.2, 34.5]) M.box(a, a + 0.12, -3.5, 0, 4.32, 5.3, '#8fb4d6', { solid: 1 });
  M.box(26.2, 31.6, -0.35, -0.15, 7.9, H + 1.9, '#bcd3e8'); M.box(23.4, 34.4, -0.42, -0.2, H + 0.2, H + 1.2, Y); M.tiles([26.9, 2.28], [30.9, 2.28], 0.6, 4, [0, -1], [FRONT.entrance, FRONT.entrance], Y);
  for (const a of [21.5, 36.3]) M.palm(a, -1.6, 5.2);
  // the long wing on the north side, its red platform, the flagpole on a stepped red base
  const N = K.sub(232.9, 37.6, 0, 1, false); wing(N, 71.8, 11.6, 3, { col: Y, trim: '#efe6cc', rail: 'iron', stairs: [16, 54] });
  for (let i = 0; i < 3; i++) N.box(24 - i * 0.35, 48 + i * 0.35, -5.4 - i * 0.35, 0, 0, 0.45 - i * 0.15, '#a8493a', { floor: 1 });
  for (let i = 0; i < 3; i++) K.box(242.2 - 1.6 + i * 0.5, 242.2 + 1.6 - i * 0.5, 74 - 1.6 + i * 0.5, 74 + 1.6 - i * 0.5, i * 0.4, (i + 1) * 0.4, '#8e2f2a', { solid: 1 }); K.flag(242.2, 74, 1.2, 9);
  N.palm(50.5, -2.2, 6.2); N.roof(52.4, 59, -3.2, 0, 3.4, 0.9, { ov: 0.3 }); for (const a of [52.7, 58.7]) N.box(a - 0.15, a + 0.15, -3, -2.7, 0, 3.4, Y, { solid: 1 });
  K.box(220, 227.3, 110.2, 120.4, 0, 11.4, Y, { solid: 1 }); K.tiles([220, 120.42], [227.3, 120.42], 0.4, 4, [0, 1], [FRONT.glass, FRONT.glass], Y); K.roof(220, 227.3, 110.2, 120.4, 11.4, 1.8);
  // low tiled buildings along the south side (seen from above only)
  const low = (u0, u1, v0, v1, n) => { K.wall(u0, u1, v0, v1, 0, 3.4); const m = Math.round((v1 - v0) / 3.2); K.tiles([u0, v0], [u0, v1], 0, 3.4, [-1, 0], Array(m).fill(0).map((_, i) => i % n === 0 ? FRONT.door : FRONT.glass), CREAM); K.tiles([u1, v0], [u1, v1], 0, 3.4, [1, 0], Array(m).fill(FRONT.stained), CREAM); K.tiles([u0, v0], [u1, v0], 0, 3.4, [0, -1], [FRONT.blank, FRONT.small, FRONT.blank], CREAM); K.tiles([u0, v1], [u1, v1], 0, 3.4, [0, 1], [FRONT.blank], CREAM); K.roof(u0, u1, v0, v1, 3.4, 0, {}); };
  const lowRoof = (u0, u1, v0, v1) => K.sub(u0, v0, 0, 1, true).roof(0, v1 - v0, 0, u1 - u0, 3.4, 1.9, { ov: 0.6 });
  low(297.6, 306.4, 56.3, 80.8, 4); lowRoof(297.6, 306.4, 56.3, 80.8); low(286.2, 295.8, 81, 109.8, 5); lowRoof(286.2, 295.8, 81, 109.8);
  // the yard: rows of old shade trees in round brick rings, white court lines, lamp post, stone benches
  const court = (u0, u1, v0, v1) => { const R = (a, b) => S.paint.ribbon([K.p(...a), K.p(...b)], 0.07, 0.046, lin('#f2f2ec')); R([u0, v0], [u1, v0]); R([u1, v0], [u1, v1]); R([u1, v1], [u0, v1]); R([u0, v1], [u0, v0]); R([u0, (v0 + v1) / 2], [u1, (v0 + v1) / 2]); };
  court(252, 261, 52, 70); court(265, 271.1, 74, 87.4); court(265, 271.1, 55, 68.4);
  for (const [u, v, z] of [[247, 44, 2], [247.5, 56, 1.8], [248, 67, 2], [248.5, 84, 1.9], [247, 95, 1.8], [256.5, 45, 1.9], [263, 49, 2], [263, 72, 1.8], [256, 79, 2], [257, 92, 1.9], [266, 95, 2], [272.5, 45, 2], [274, 56, 1.9], [274.5, 70, 2], [274, 83, 1.9], [276, 96, 1.8], [283, 42, 1.9], [284, 60, 2], [284, 74, 1.9], [291, 48, 1.8], [292, 66, 1.8], [240, 48, 1.7], [240.5, 100, 1.7]]) {
    K.tree(u, v, z); for (let i = 0; i < 10; i++) { const a = i * 0.628, c = Math.cos(a), s = Math.sin(a), w = K.p(u + c * 1.15, v + s * 1.15), d = K.dir(-s, c); K.ctx.plain.box(w[0], w[1], d[0], d[1], 0.38, 0.12, 0, 0.36, lin('#a05a45')); } K.wall(u - 0.9, u + 0.9, v - 0.9, v + 0.9, 0, 0.36);
  }
  K.box(252.95, 253.05, 47.5, 47.6, 0, 6, '#8fa9b8', { solid: 1 }); K.box(252.9, 253.1, 47.4, 48.8, 5.9, 6.05, '#8fb4d6');
  for (const v of [24, 27.4, 30.8]) { K.box(295.2, 295.7, v, v + 1.8, 0.38, 0.5, '#b9b5ab', { solid: 1 }); for (const t of [0.2, 1.5]) K.box(295.25, 295.65, v + t, v + t + 0.15, 0, 0.38, '#9b978d'); }
  K.tree(289, 27.5, 2.1); K.tree(283.6, 29.6, 1.9);
}

// ------------------------------------------------------------------ Chợ Nghệ (u along Phùng Khắc Khoan towards the east, v away from it)
function market(K) {
  const S = K.S, N = [0, 0], E = [60.4, 0], SS = [84, 140], W = [-6, 135.4], WH = '#eceae2', BRK = '#c06a50', F = 2.3;
  const lu = (v) => -6 * v / 135.4, ru = (v) => 60.4 + 23.6 * v / 140;
  /** One side of the building: open parking level, gallery with a rail, folded louvres between slanting white fins, saw-tooth parapet. */
  const side = (A, B, n, glass = []) => {
    const dx = B[0] - A[0], dy = B[1] - A[1], L = Math.hypot(dx, dy), t = [dx / L, dy / L], o = [t[1], -t[0]], at = (s, e) => [A[0] + t[0] * s + o[0] * e, A[1] + t[1] * s + o[1] * e], w = L / n, k = K.sub(...A, ...t, true);      // b of this frame points outwards
    const T = (i) => i % 2 ? [0.95, 12] : [0.1, 11.1];
    for (let i = 0; i <= n; i++) k.box(i * w - 0.16, i * w + 0.16, T(i)[0] - 0.45, T(i)[0] + 0.12, 0, T(i)[1] + 1, WH, { solid: 0 });
    for (let i = 0; i <= n; i++) k.wall(i * w - 0.16, i * w + 0.16, T(i)[0] - 0.45, T(i)[0] + 0.12, 0, F);
    for (let i = 0; i < n; i++) {
      const [e0, y0] = T(i), [e1, y1] = T(i + 1), a = at(i * w, e0), b = at((i + 1) * w, e1), g = glass.includes(i);
      K.sheet(S.pat, a, b, 4.75, y0, o, patUV(g ? PAT.curtain : PAT.louvre), '#ffffff', 4.75, y1); K.sheet(K.ctx.plain, a, b, y0, y0 + 1, o, null, WH, y1, y1 + 1);
      K.sheet(K.ctx.plain, at(i * w, e0 - 0.4), at((i + 1) * w, e1 - 0.4), y0 - 0.5, y0 + 1, [-o[0], -o[1]], null, WH, y1 - 0.5, y1 + 1);
    }
    k.box(0, L, -5, 1, 2, F, WH, { floor: 1, under: 1 }); k.box(0, L, -2.5, 1, 4.5, 4.78, WH, { under: 1 });
    k.pat([0, 0.8], [L, 0.8], F, F + 1.05, [0, 1], PAT.bars, 2.4, '#e8e8e4'); k.box(0, L, 0.76, 0.84, F + 1.02, F + 1.09, WH); k.wall(0, L, 0.7, 0.95, F, F + 1.2);
    const m = Math.max(1, Math.round(L / 3.4)); k.tiles([0, -2.5], [L, -2.5], F, 4.5, [0, 1], Array(m).fill(0).map((_, i) => i % 4 === 3 ? FRONT.shopShut : FRONT.office), '#d8d2c2'); k.wall(0, L, -2.75, -2.5, F, 11);
    k.tiles([0, -5], [L, -5], 0, 2, [0, 1], Array(m).fill(FRONT.stained), '#6a665e'); k.wall(0, L, -5.3, -5, 0, 2);
  };
  side(N, [18.6, 0], 4); side([41.8, 0], E, 4); side(E, SS, 26); side(SS, W, 16); side(W, N, 25, [12, 13]);
  // way in to the parking on the Phạm Ngũ Lão side, under the glass bay
  K.text([lu(63) - 1.1, 66], [lu(63) - 1.1, 60], 1.35, 1.95, [-1, 0], 4);
  // roof deck, two long brown roofs with a round window in each gable wall, blue glass roofs over the middle
  K.poly([[lu(0) + 0.3, 0.3], [ru(0) - 0.3, 0.3], [83.2, 139.4], [-5.6, 135]], 11.2, '#827d74');
  const hall = (v0, v1, h, col) => { const q = [[lu(v0) + 3, v0], [ru(v0) - 3, v0], [ru(v1) - 3, v1], [lu(v1) + 3, v1]], ns = [[0, -1], [1, -0.17], [0, 1], [-1, -0.04]]; for (let i = 0; i < 4; i++) K.sheet(K.ctx.plain, q[i], q[(i + 1) % 4], 11.2, h, ns[i], null, '#efece2'); K.poly(q, h, col); for (const [a, b, n] of [[q[0], q[3], -1], [q[1], q[2], 1]]) { const c = [(a[0] + b[0]) / 2 + n * 0.06, (a[1] + b[1]) / 2], r = 1.05; for (let i = 0; i < 12; i++) { const X = (j, R) => { const A = j * Math.PI / 6, w = K.p(c[0] + Math.sin(A) * R * (b[0] - a[0]) / (b[1] - a[1]), c[1] + Math.sin(A) * R); return [w[0], 13.4 + Math.cos(A) * R, w[1]]; }, d = K.dir(n, 0); K.ctx.plain.tri(X(0, 0), X(i, r), X(i + 1, r), [0, 0], [1, 0], [1, 1], lin('#43525c'), [d[0], 0, d[1]]); } } };
  hall(6, 46, 15.2, '#9b8068'); hall(93, 131, 15.2, '#9b8068');
  for (let i = 0; i < 5; i++) { const v = 52 + i * 7; K.box(16, 56, v, v + 6.6, 11.2, 11.9, WH); K.roof(16, 56, v, v + 6.6, 11.9, 1.5, { ov: 0.1, col: '#3f7f92', wall: '#7fb0bd' }); }
  // entrance: four brick-red columns, wide steps, red sign, letters on the roof
  for (const u of [20, 27, 34, 41]) K.box(u - 0.42, u + 0.42, -4.2, -3.4, 0, 12.6, BRK, { solid: 1 });
  K.steps(19, 41.6, -4.4, 13, 0, F / 13, 0.34, '#8f8b84'); K.box(18.6, 41.8, 0.02, 2.6, 0, F, '#8f8b84', { floor: 1 }); for (const u of [18.7, 41.7]) K.box(u - 0.15, u + 0.15, -4.4, 2.5, 0, F + 1, WH, { solid: 1 });
  K.box(18.6, 41.8, -4.3, 2.5, 4.1, 4.45, WH); K.box(19.2, 41.2, -4.75, -4.3, 4.45, 7.7, '#c3202c'); K.text([22, -4.79], [38.5, -4.79], 4.9, 7.2, [0, -1], 1);
  K.box(18.6, 41.8, -3.9, 2.5, 7.7, 8.1, WH); K.pat([19, -2.6], [41.4, -2.6], 8.1, 10.4, [0, -1], PAT.curtain, 3.2); K.box(18.6, 41.8, -4.6, 6, 10.4, 11.1, '#f0ede4'); K.box(20, 40.4, -2.4, 6, 11.1, 12.6, BRK); K.box(17.2, 43.2, -6.2, 7, 12.6, 13.2, '#f0ede4');
  K.text([23, -4.2], [37.4, -4.2], 13.25, 15.2, [0, -1], 0); K.box(23, 37.4, -4.14, -4.08, 13.2, 13.3, '#8f9599'); K.flag(30.2, -4, 13.2, 3.6);
  K.text([20.5, -4.35], [26.4, -4.35], 3.25, 4.1, [0, -1], 2); K.box(26.2, 34, -3.3, -3.2, 4.1, 4.2, '#2a2a2c');
  K.text([7, -1.02], [15.5, -1.02], 5, 7, [0, -1], 3); K.text([45, -1.02], [53.5, -1.02], 5, 7, [0, -1], 3);
  // inside, up the steps: the self-service hall
  const V0 = 2.6, V1 = 56, a0 = (v) => lu(v) + 2.8, a1 = (v) => ru(v) - 2.8, IN = '#eef0ee', q = [[a0(V0), V0], [a1(V0), V0], [a1(V1), V1], [a0(V1), V1]], D0 = 26.6, D1 = 34.4, C = 6.4;
  K.floor(q, F); { const P = q.map(p => K.p(...p)); K.ctx.plain.quad(...P.map(p => [p[0], F + 0.01, p[1]]), null, lin('#d9d3c6'), [0, 1, 0]); K.ctx.plain.quad(...P.map(p => [p[0], C, p[1]]), null, lin('#c9cdd0'), [0, -1, 0]); }
  K.sheet(K.ctx.plain, q[1], q[2], F, C, [-1, 0], null, IN); K.sheet(K.ctx.plain, q[3], q[0], F, C, [1, 0], null, IN); K.sheet(K.ctx.plain, q[2], q[3], F, C, [0, -1], null, IN); K.wall(q[3][0], q[2][0], V1, V1 + 0.3, F, C);
  for (const [a, b] of [[q[0][0], D0], [D1, q[1][0]]]) { K.sheet(K.ctx.plain, [a, V0], [b, V0], F, C, [0, 1], null, IN); K.wall(a, b, V0 - 0.15, V0 + 0.05, F, C); }
  for (const [a, b] of [[18.7, D0], [D1, 41.7]]) K.tiles([a, V0 - 0.16], [b, V0 - 0.16], F, 4.1, [0, -1], [FRONT.shopGlass, FRONT.shopGlass, FRONT.shopGlass], WH); K.box(D0, D1, V0 - 0.15, V0 + 0.05, 4.9, C, IN);
  for (let v = 8; v < 54; v += 7) for (const u of [10, 24, 38, 52]) K.ctx.b.geo(K.ctx.M.lamp, new THREE.BoxGeometry(5, 0.06, 0.22), (([x, z]) => [x, C - 0.12, z])(K.p(u, v)), [0, K.f.ry, 0]);
  const spots = []; for (let v = 15; v <= 39; v += 3.4) for (const [a, b] of [[7, 24], [36, 55]]) { K.box(a, b, v - 0.45, v + 0.45, F, F + 1.95, '#c62828', { solid: 1 }); for (const s of [-1, 1]) K.pat([a, v + s * 0.47], [b, v + s * 0.47], F + 0.1, F + 1.85, [0, s], PAT.shelf, 2.6); K.pat([a - 0.02, v - 0.45], [a - 0.02, v + 0.45], F + 0.1, F + 1.85, [-1, 0], PAT.shelf); K.pat([b + 0.02, v - 0.45], [b + 0.02, v + 0.45], F + 0.1, F + 1.85, [1, 0], PAT.shelf); spots.push([(a + b) / 2, v + 1.7]); }
  K.shop(52, spots, F, 'Mua hàng trong siêu thị'); K.shop(59, [[12, 43.6], [20, 43.6]], F, 'Quầy đồ gia dụng'); K.pat([8, 45.4], [23, 45.4], F, F + 2, [0, -1], PAT.shelf, 2.6); K.box(8, 23, 45.42, 46, F, F + 2.05, '#1565c0', { solid: 1 });
  for (let i = 0; i < 5; i++) { const u = 37.5 + i * 3.6; K.box(u, u + 0.9, 8, 10.6, F, F + 0.95, '#c62828', { solid: 1, top: '#e9e9e6' }); K.box(u + 0.2, u + 0.65, 8.4, 8.7, F + 0.95, F + 1.4, '#22262a'); }
  for (let i = 0; i < 3; i++) for (let j = 0; j < 2; j++) { const u = 6 + i * 5.2, v = 6.4 + j * 3.4, c = ['#e53935', '#fbc02d', '#1e88e5', '#43a047'][(i + j) % 4]; K.box(u, u + 1.6, v, v + 0.8, F + 0.68, F + 0.74, '#f1e4c8', { solid: 1, under: 1 }); K.box(u + 0.7, u + 0.9, v + 0.3, v + 0.5, F, F + 0.68, '#8f979c'); for (const [x, y] of [[0.1, -0.6], [1, -0.6], [0.1, 0.95], [1, 0.95]]) { K.box(u + x, u + x + 0.45, v + y, v + y + 0.45, F + 0.4, F + 0.46, c, { under: 1 }); K.box(u + x, u + x + 0.45, v + y + (y < 0 ? 0 : 0.4), v + y + (y < 0 ? 0.05 : 0.45), F + 0.46, F + 0.95, c); } }
  K.box(4.2, 5, 5, 12, F, F + 1, '#fb8c00', { solid: 1 }); K.text([4, 12.3], [4, 5], F + 2.2, F + 3.2, [1, 0], 5); K.shop(41, [[5.8, 7], [5.8, 10]], F, 'Quầy ăn uống trong siêu thị');
  K.flat(30, 42, 47, 54, F + 0.42, '#ffffff', 1, S.pat, patUV(PAT.balls)); for (const [a, b, c, d] of [[29.8, 42.2, 46.8, 47], [29.8, 42.2, 54, 54.2], [29.8, 30, 47, 54], [42, 42.2, 47, 54]]) K.box(a, b, c, d, F, F + 0.8, '#fbc02d', { solid: 1 }); for (const [u, v] of [[30, 47], [42, 47], [30, 54], [42, 54]]) K.box(u - 0.1, u + 0.1, v - 0.1, v + 0.1, F, F + 2.8, '#1e88e5'); K.text([31, 54.4], [41, 54.4], F + 2.4, F + 3.4, [0, -1], 6);
  // forecourt: paving, palms and trees along the kerb
  K.poly([[-3, -15.5], [57.5, -15.5], [60, -1.2], [-3, -1.2]], 0.034, '#b9b3aa', S.pave);
  for (const u of [16.6, 24, 30.6, 37.4, 44.6]) K.palm(u, -7.4, 8.2); for (const [u, z] of [[2, 1.5], [9.5, 1.7], [21, 1.5], [28, 1.6], [35, 1.5], [48.5, 1.7], [56, 1.6]]) K.tree(u, -13.2, z);
  for (const v of [10, 30, 52, 74, 96, 118]) { K.palm(lu(v) - 6.4, v, 8.4); K.tree(lu(v + 10) - 6.6, v + 10, 1.6); }
}

// ------------------------------------------------------------------ Bến xe Sơn Tây (u along Phố Chùa Thông towards the junction, v away from it)
function bus(K, u, v, du, dv, y, c1, c2, c3 = c2, L = 10.2) {
  const k = K.sub(u, v, du, dv), h = L / 2, W = 1.22, D = '#1d272e'; k.y = y;
  k.box(-h, h, -W, W, y + 0.42, y + 1.45, c1); k.box(-h, h * 0.1, -W - 0.01, W + 0.01, y + 0.42, y + 1.2, c3); k.box(-h + 0.05, h - 0.05, -W + 0.03, W - 0.03, y + 1.45, y + 2.6, D); k.box(-h, h, -W, W, y + 2.6, y + 2.95, c2); k.box(-h * 0.5, h * 0.35, -0.8, 0.8, y + 2.95, y + 3.18, c2);
  for (let i = 0; i <= 6; i++) { const a = -h + 0.05 + (L - 0.2) * i / 6; for (const s of [-1, 1]) k.box(a - 0.05, a + 0.05, s * W - 0.02, s * W + 0.02, y + 1.45, y + 2.6, c1); }
  for (const a of [-h * 0.58, h * 0.55]) for (const s of [-1, 1]) for (let i = 0; i < 3; i++) { const r = [0.5, 0.42, 0.24][i], w = [0.2, 0.42, 0.5][i]; k.box(a - r, a + r, s * W - 0.22 + (s > 0 ? 0.06 : 0), s * W + 0.22 - (s > 0 ? 0 : 0.06), y + 0.5 - w, y + 0.5 + w, '#141516'); }
  for (const a of [h * 0.86, -h * 0.05]) k.box(a - 0.42, a + 0.42, W - 0.01, W + 0.03, y + 0.45, y + 2.5, '#2c3a43');
  k.box(h - 0.02, h + 0.05, -0.75, 0.75, y + 2.62, y + 2.9, '#101214'); k.box(h + 0.05, h + 0.06, -0.5, 0.5, y + 2.68, y + 2.84, '#ffb300'); for (const s of [-1, 1]) { k.box(h - 0.02, h + 0.05, s * 0.85 - 0.18, s * 0.85 + 0.18, y + 0.62, y + 0.84, '#f6f3e2'); k.box(-h - 0.05, -h + 0.02, s * 0.95 - 0.12, s * 0.95 + 0.12, y + 0.7, y + 1, '#c62828'); }
  k.wall(-h, h, -W, W, y, y + 2.9);
}
function coach(K) {
  const S = K.S, Y = 1.5, U0 = -84, U1 = -6.4, F = 12.6, B = 45.4, ST = '#8e2a2a', PO = '#d8cfb6';
  // the yard lies higher than the street behind a wall of rubble stone with a red coping and a railing between cream posts
  const yard = [[U0, F + 0.5], [U1 - 0.4, F + 0.5], [U1 - 0.4, 27.5], [-14, 27.5], [-14, 39.5], [U1 - 0.4, 39.5], [U1 - 0.4, B], [U0, B]];
  K.floor([[U0, F + 0.5], [-14, F + 0.5], [-14, B], [U0, B]], Y); K.floor([[-14, F + 0.5], [U1, F + 0.5], [U1, 27.5], [-14, 27.5]], Y); K.floor([[-14, 39.5], [U1, 39.5], [U1, B], [-14, B]], Y); K.poly(yard, Y, '#b5b0a6');
  { const R = K.sub(-3.6, 27.5, 0, 1, false); R.ramp(0, 12, 0, 10.4, 0, Y); const a = K.p(-3.6, 27.5), b = K.p(-14, 27.5), c = K.p(-14, 39.5), d = K.p(-3.6, 39.5); K.ctx.plain.quad([a[0], 0.04, a[1]], [d[0], 0.04, d[1]], [c[0], Y, c[1]], [b[0], Y, b[1]], null, lin('#a9a49a'), [0, 1, 0]); }
  const wall = (A, B2, n, base = 0) => { const L = Math.hypot(B2[0] - A[0], B2[1] - A[1]), t = [(B2[0] - A[0]) / L, (B2[1] - A[1]) / L], k = K.sub(...A, ...t, false); k.box(0, L, -0.25, 0.25, 0, 1.55, '#857b6d'); K.pat([A[0] + n[0] * 0.27, A[1] + n[1] * 0.27], [B2[0] + n[0] * 0.27, B2[1] + n[1] * 0.27], 0, 1.55, n, PAT.stone, 2.2); k.box(0, L, -0.3, 0.3, 1.55, 1.92, ST); K.pat(A, B2, 1.92, 3.6, n, PAT.scroll, 3); const m = Math.round(L / 3.2); for (let i = 0; i <= m; i++) { const a = L * i / m; k.box(a - 0.17, a + 0.17, -0.17, 0.17, 1.92, 3.75, PO); k.box(a - 0.24, a + 0.24, -0.24, 0.24, 3.75, 3.88, PO); k.box(a - 0.13, a + 0.13, -0.13, 0.13, 3.88, 4.1, '#a5452f'); } k.wall(0, L, -0.3, 0.3, base, 4); };
  wall([U0, F], [U1, F], [0, -1]); wall([U1, F], [U1, 27.3], [1, 0]); wall([U1, 39.7], [U1, B], [1, 0]); wall([U0, B], [U0, F], [-1, 0]);
  for (const [v] of [[27.4], [39.6]]) { K.box(-14, U1 + 0.4, v - 0.12, v + 0.12, 0, Y + 0.9, '#a39a8a', { solid: 1 }); } for (const v of [27.4, 39.6]) K.box(U1 - 0.35, U1 + 0.35, v - 0.35, v + 0.35, 0, 4.4, PO, { solid: 1 });
  // corner post with a tiled cap and a round red sign, a striped barrier pole beside the lane
  K.box(U1 + 0.1, U1 + 0.9, F - 0.4, F + 0.4, 0, 3.7, '#a9a498', { solid: 1 }); K.box(U1, U1 + 1, F - 0.5, F + 0.5, 3.7, 3.95, '#a5452f'); K.box(U1 + 0.2, U1 + 0.8, F - 0.46, F - 0.4, 2.2, 2.8, '#c62828');
  for (let i = 0; i < 8; i++) K.box(U1 + 0.3, U1 + 0.42, 27.4 + i * 1.45, 27.4 + (i + 1) * 1.45, 3.5, 3.62, i % 2 ? '#f1f1ee' : '#c62828');
  // back of the yard: planted bank, white-railed steps up to the yellow office with its blue board
  K.box(-84, -46.5, B, B + 0.25, 0, Y + 2, '#d9cfae', { solid: 1 }); K.box(-9, U1, B, B + 0.25, 0, Y + 2, '#d9cfae', { solid: 1 });
  const T = 3.4; K.box(-46.5, -22, 48.9, 66, 0, T, '#8f8878', { floor: 1, solid: 0, top: '#a9a296' }); K.wall(-46.5, -36.8, 48.9, 49.2, 0, T - 0.45); K.wall(-31.2, -22, 48.9, 49.2, 0, T - 0.45); K.wall(-46.6, -46.4, 45.4, 66, 0, T + 1); K.wall(-22.1, -21.9, 48.9, 66, 0, T + 1); K.wall(-46.5, -22, 65.8, 66, 0, T + 2);
  for (const [a, b] of [[-46.5, -36.8], [-31.2, -22]]) for (let i = 0; i < 4; i++) K.box(a, b, B + i * 0.88, 48.9, Y + i * 0.45, Y + (i + 1) * 0.45, '#5b7a45', { top: '#6f9152' });
  K.wall(-46.5, -36.8, B, 48.9, Y, T); K.wall(-31.2, -22, B, 48.9, Y, T);
  K.steps(-36.6, -31.4, B, 11, Y, (T - Y) / 11, 0.32, '#c4beb2'); for (const u of [-36.7, -31.3]) { for (let i = 0; i <= 6; i++) { const t = i / 6; K.box(u - 0.05, u + 0.05, B + t * 3.5 - 0.05, B + t * 3.5 + 0.05, Y + t * (T - Y), Y + t * (T - Y) + 1.05, '#f0f0ec'); } K.wall(u - 0.06, u + 0.06, B, 48.9, Y, T + 1); }
  for (const [a, b] of [[-46.4, -36.7], [-31.3, -22.1]]) { K.pat([a, 49], [b, 49], T, T + 1, [0, -1], PAT.bars, 2.4, '#ffffff'); K.wall(a, b, 48.95, 49.1, T, T + 1); }
  for (const [u, z] of [[-45, 1.5], [-24, 1.5], [-42.3, 1.1]]) { const w = K.p(u, 50.4); K.ctx.trees.push([w[0], w[1], z * 1.3, 1]); }
  const o0 = -40.6, o1 = -27.6, ov = 53, OY = '#e9c063'; K.wall(o0, o1, ov, ov + 9, T, T + 5); K.tiles([o0, ov], [o1, ov], T, T + 3.6, [0, -1], [FRONT.glass, FRONT.desk, FRONT.entrance, FRONT.desk, FRONT.glass], OY); K.tiles([o0, ov + 9], [o1, ov + 9], T, T + 3.6, [0, 1], [FRONT.glass, FRONT.glass, FRONT.glass, FRONT.glass], OY); for (const u of [o0, o1]) K.tiles([u, ov], [u, ov + 9], T, T + 3.6, [u === o0 ? -1 : 1, 0], [FRONT.small, FRONT.blank, FRONT.small], OY);
  K.box(o0 - 0.5, o1 + 0.5, ov - 1.4, ov + 9.3, T + 3.6, T + 3.85, '#f0e2b8'); K.roof(o0, o1, ov + 0.3, ov + 9, T + 3.85, 2, { ov: 0.3, col: '#a4472f', wall: OY });
  K.box(o0 + 2.2, o1 - 2.2, ov - 1.5, ov - 1.35, T + 3.1, T + 3.75, '#c8322c'); K.box(o0 + 2.2, o1 - 2.2, ov - 1.5, ov - 1.3, T + 3.75, T + 5.2, '#2a62b8'); K.text([o0 + 2.3, ov - 1.53], [o1 - 2.3, ov - 1.53], T + 3.8, T + 5.15, [0, -1], 0); K.flag(-34, ov + 1, T + 5.4, 3);
  K.shop(55, [[-38, ov - 0.9], [-34.1, ov - 0.9], [-30.2, ov - 0.9]], T, 'Quầy bán vé – Bến xe Sơn Tây');
  // motorbike shelter to the left of the office
  K.box(-21, -8.6, 45.8, 52.4, 0, Y, '#b5b0a6', { floor: 1 }); K.wall(-21, -8.6, 52.3, 52.5, 0, Y + 2.2); K.wall(-8.7, -8.5, 45.4, 52.4, 0, Y + 2.2); K.wall(-21.2, -21, 46, 52.4, 0, Y + 2); K.box(-21.2, -8.4, 45.4, 52.6, Y + 2.7, Y + 2.86, '#5c5f62'); K.box(-21, -8.6, 52.4, 52.55, Y, Y + 2.7, '#b8ae98'); for (const u of [-21, -14.8, -8.6]) K.box(u - 0.08, u + 0.08, 45.6, 45.76, Y, Y + 2.7, '#6b7074', { solid: 1 });
  for (let i = 0; i < 12; i++) { const u = -20.2 + i * 0.95, c = ['#c62828', '#1b1d20', '#1565c0', '#dfe3e6', '#5d4037'][i % 5]; for (const v of [48.6, 49.9]) K.box(u - 0.06, u + 0.06, v - 0.3, v + 0.3, Y + 0.02, Y + 0.6, '#17191b'); K.box(u - 0.14, u + 0.14, 48.7, 49.9, Y + 0.4, Y + 0.75, c); K.box(u - 0.13, u + 0.13, 49.1, 50.1, Y + 0.75, Y + 0.85, '#111'); K.box(u - 0.33, u + 0.33, 48.62, 48.7, Y + 0.98, Y + 1.04, '#2a2d30'); } K.wall(-20.6, -9.4, 48.2, 50.3, Y, Y + 1);
  // coaches and buses standing in the yard
  const G = '#3fae49', BL = '#2f8fd0', W = '#f1f1ec';
  for (const [u, v, a, b, c] of [[-19.5, 20.5, BL, W, BL], [-24, 20.5, W, W, '#f0a020'], [-31, 20.8, W, BL, W], [-39, 21, W, W, '#d7352c']]) bus(K, u, v, 0, 1, Y, a, b, c);
  for (const [u, v, a, b, c] of [[-26, 38.4, G, G, '#d8e8d0'], [-52, 38, BL, BL, G], [-56.6, 38, G, G, W], [-61.2, 38, '#e9e2c8', '#e9e2c8', '#c9bd94'], [-66, 38, '#e07ab0', W, '#e07ab0'], [-71, 38, G, W, G]]) bus(K, u, v, 0, -1, Y, a, b, c);
  bus(K, -78.4, 24, 0, 1, Y, '#c0432f', '#c0432f', '#a53627', 11.4);
  // on the pavement: inspection-centre signpost, bus stop with two boards, information board, switch boxes
  const post = (u, v, h) => { for (let i = 0; i < Math.round(h / 0.4); i++) K.box(u - 0.045, u + 0.045, v - 0.045, v + 0.045, i * 0.4, (i + 1) * 0.4, i % 2 ? '#f1f1ee' : '#c62828'); };
  post(-23.6, 10, 2.4); post(-22.6, 10, 2.4); K.box(-24, -22.2, 9.96, 10.04, 1.7, 2.8, '#1f55a8'); K.text([-24, 9.94], [-22.2, 9.94], 1.9, 2.6, [0, -1], 1);
  for (const u of [-30.6, -29.9]) { post(u, 9.8, 2.8); K.box(u - 0.25, u + 0.25, 9.76, 9.84, 2, 3, '#8b9094'); K.text([u - 0.25, 9.74], [u + 0.25, 9.74], 2.5, 2.75, [0, -1], 2); }
  for (const u of [-12.4, -11.4]) K.box(u - 0.04, u + 0.04, 9.9, 9.98, 0, 2.1, '#9aa0a4'); K.box(-12.8, -11, 9.88, 9.98, 1.4, 2.6, '#1f55a8'); K.box(-78.6, -77.2, 9.8, 10.9, 0, 0.4, '#a9a498'); K.box(-78.5, -77.3, 10, 10.8, 0.4, 2, '#c4c6c0', { solid: 1 }); K.box(-76.4, -75, 10, 10.8, 0.4, 1.7, '#c9cbc5', { solid: 1 }); K.box(-76.5, -74.9, 9.8, 10.9, 0, 0.4, '#a9a498');
  for (const [u, z] of [[-82, 1.5], [-72, 1.7], [-64, 1.6], [-55, 1.8], [-46, 1.7], [-37, 1.9], [-27.5, 1.7], [-19, 2.1], [-9.6, 1.7]]) K.tree(u, 10.4, z);
}

// ------------------------------------------------------------------ bus terminus at Xuân Khanh: buses waiting along the kerb in front of the open field (u along Phố Hữu Nghị, v towards the field)
function xkbus(K) {
  const R = '#d0342c', Y = '#f2b61c';
  for (const u of [22, 34.5, 47]) bus(K, u, 3.1, 1, 0, 0, R, Y, Y);
  K.box(-6, 66, 9.4, 9.65, 0, 0.75, '#8c8577', { solid: 1, top: '#a39c8c' });
  for (const u of [16, 53]) { K.box(u - 0.05, u + 0.05, 5.95, 6.05, 0, 2.9, '#9aa0a4'); K.box(u - 0.45, u + 0.45, 5.94, 6.06, 1.9, 2.95, '#1f55a8'); K.text([u - 0.45, 5.92], [u + 0.45, 5.92], 2.25, 2.7, [0, -1], 0); K.text([u - 0.45, 6.08], [u + 0.45, 6.08], 2.25, 2.7, [0, 1], 0); }
  for (const [u, z] of [[-3, 1.6], [6, 1.9], [13, 1.6], [26, 1.8], [40, 1.7], [58, 1.7]]) K.tree(u, 7.4, z);
}

// ------------------------------------------------------------------ triangle park where Phố Chùa Thông meets Quốc lộ 32 (u = metres east, v = metres north of its middle point)
function park(K) {
  const S = K.S, T = [[-31, -10.5], [-22, 0], [14, 28.5], [24, 35], [31, 33], [89, -19], [86, -23.5], [62, -17.6], [35, -12.8], [10, -12.6], [-14, -14.4], [-27, -13.4]], C = [25.7, 13], G = '#5f8f3c';
  const cx = 22, cy = 3, shrink = (d) => T.map(([u, v]) => { const L = Math.hypot(u - cx, v - cy); return [u - (u - cx) / L * d, v - (v - cy) / L * d]; }), edge = shrink(3.6), lawn = shrink(4.1);
  const ring = (pts, w, y0, y1, col, solid) => pts.forEach((a, i) => { const b = pts[(i + 1) % pts.length], L = Math.hypot(b[0] - a[0], b[1] - a[1]); K.sub(...a, (b[0] - a[0]) / L, (b[1] - a[1]) / L).box(0, L, -w, w, y0, y1, col, { solid }); });
  K.poly(T, 0.06, '#b8afa2', S.pave); ring(T, 0.14, 0, 0.2, '#c9c6bc'); K.poly(lawn, 0.1, G); ring(edge, 0.28, 0, 0.42, '#7fa53a');
  // round planter: brown path, red and green borders, black plinth and the crossing arches of white metal lace
  const disc = (r, y, col) => K.poly(Array.from({ length: 28 }, (_, i) => [C[0] + Math.cos(i * 0.2244) * r, C[1] + Math.sin(i * 0.2244) * r]), y, col);
  disc(15, 0.13, '#a89a86'); disc(12.6, 0.3, '#7a4a3a'); disc(11.4, 0.5, '#4f8a34'); for (const [r, h, c] of [[12.6, 0.3, '#7a4a3a'], [11.4, 0.5, '#4f8a34']]) for (let i = 0; i < 28; i++) { const a = i * 0.2244, b = a + 0.2244; K.sheet(K.ctx.plain, [C[0] + Math.cos(a) * r, C[1] + Math.sin(a) * r], [C[0] + Math.cos(b) * r, C[1] + Math.sin(b) * r], 0, h, [Math.cos(a + 0.11), Math.sin(a + 0.11)], null, c); }
  K.box(C[0] - 4.2, C[0] + 4.2, C[1] - 3.4, C[1] + 3.4, 0.4, 1.7, '#1d1e20', { solid: 1, top: '#2a2b2e' });
  const arch = (u, v, ang, R, w, y) => {
    const d = [Math.cos(ang), Math.sin(ang)], n = [-d[1], d[0]], X = (a, r, s) => { const q = K.p(u + d[0] * Math.cos(a) * r + n[0] * s, v + d[1] * Math.cos(a) * r + n[1] * s); return [q[0], y + Math.sin(a) * r, q[1]]; }, N = K.dir(...n), c = lin('#ece8d8'), c2 = lin('#cfcab6'), m = K.ctx.plain;
    for (let i = 0; i < 16; i++) { const a = Math.PI * i / 16, b = Math.PI * (i + 1) / 16, k = Math.PI * (i + 0.5) / 16, o = K.dir(d[0] * Math.cos(k), d[1] * Math.cos(k)), r = R - w, h = 0.3, cc = i % 2 ? c : c2;
      m.quad(X(a, r, h), X(b, r, h), X(b, R, h), X(a, R, h), null, cc, [N[0], 0, N[1]]); m.quad(X(a, r, -h), X(b, r, -h), X(b, R, -h), X(a, R, -h), null, cc, [-N[0], 0, -N[1]]);
      m.quad(X(a, R, -h), X(b, R, -h), X(b, R, h), X(a, R, h), null, c, [o[0], Math.sin(k), o[1]]); m.quad(X(a, r, -h), X(b, r, -h), X(b, r, h), X(a, r, h), null, c2, [-o[0], -Math.sin(k), -o[1]]); }
  };
  arch(C[0], C[1], 0.72, 3.7, 0.62, 1.7); arch(C[0] + 0.3, C[1] - 0.3, 2.3, 3.2, 0.5, 1.7); arch(C[0] + 0.8, C[1] + 0.5, 0.2, 2.5, 0.42, 1.7); arch(C[0] - 0.4, C[1] + 0.6, 1.4, 2.9, 0.42, 1.7);
  // royal palms in rows along the three sides, flagpoles, globe lamps, round bushes, small date palms
  const along = (a, b, step, f) => { const L = Math.hypot(b[0] - a[0], b[1] - a[1]), n = Math.floor(L / step); for (let i = 0; i <= n; i++) f(a[0] + (b[0] - a[0]) * i / n, a[1] + (b[1] - a[1]) * i / n, i); };
  const clear = (u, v) => Math.hypot(u - C[0], v - C[1]) > 13.4, SIDES = [[[-18, -4.4], [20, 26.6]], [[31, 27], [80, -16.4]], [[72, -15.4], [-14, -9.8]]], IN = [[[0, -1.6], [14, 9.6]], [[42, 7.6], [68, -11.4]], [[58, -8.6], [4, -5.4]]];
  SIDES.forEach(([a, b]) => { along(a, b, 7.4, (u, v, i) => K.palm(u, v, 9.6 + (i * 7 % 5) * 0.35)); along([a[0] * 0.97 + b[0] * 0.03, a[1] * 0.97 + b[1] * 0.03], b, 14.8, (u, v, i) => { if (i) K.flag(u + 2.6, v + (b[1] - a[1]) / Math.abs(b[0] - a[0]) * 2.6 * Math.sign(b[0] - a[0]), 0, 6.4, '#d8261c', 0); }); });
  IN.forEach(([a, b]) => along(a, b, 8.4, (u, v, i) => { if (clear(u, v)) K.palm(u, v, 9 + (i % 3) * 0.5); }));
  for (const [u, v] of [[-10, -6.5], [6, 8], [44, 16], [58, 0], [40, -8], [12, -8]]) { K.box(u - 0.07, u + 0.07, v - 0.07, v + 0.07, 0, 3.6, '#22483a', { solid: 1 }); for (const [a, b, y] of [[-0.45, 0, 3.4], [0.45, 0, 3.4], [0, 0, 3.7]]) K.box(u + a - 0.19, u + a + 0.19, v + b - 0.19, v + b + 0.19, y, y + 0.38, '#f4f4ee'); K.box(u - 0.45, u + 0.45, v - 0.03, v + 0.03, 3.3, 3.38, '#22483a'); }
  for (const [u, v] of [[-4, -8], [2, 3], [48, 9], [63, -5], [50, -11], [24, -7], [70, -11]]) { K.box(u - 0.65, u + 0.65, v - 0.65, v + 0.65, 0.1, 1.1, '#3f6f2e', { solid: 1, top: '#4f8a38' }); K.box(u + 1.1, u + 3.1, v - 0.4, v + 0.4, 0.1, 0.7, '#4f8a38'); }
  for (const [u, v] of [[8, 0], [43, 1], [45, 4], [33, -5], [6, 3]]) K.palm(u, v, 1.7);
  // double-sided board on a pale stone foot near the western point
  K.sub(-18, -8.4, 0.62, -0.78).box(-1.4, 1.4, -0.5, 0.5, 0, 0.9, '#c9ccc8', { solid: 1 }); K.sub(-18, -8.4, 0.62, -0.78).box(-0.9, 0.9, -0.16, 0.16, 0.9, 5.4, '#dfe2e2');
}

const BUILD = {
  park: [park, [['', '#d0342c', '#ffffff']]],
  oldschool: [oldSchool, [['TRƯỜNG TRUNG HỌC PHỔ THÔNG TÙNG THIỆN', '#2456a6', '#ffffff', 'SỞ GIÁO DỤC VÀ ĐÀO TẠO HÀ NỘI'], ['TRƯỜNG THPT TÙNG THIỆN', '#8f2f28', '#f4e3c0'], ['', '#d0342c', '#ffffff']]],
  market: [market, [['CHỢ NGHỆ', null, '#8f9599'], ['SIÊU THỊ', '#c3202c', '#ffffff'], ['BAN QUẢN LÝ CHỢ NGHỆ', '#c8202a', '#ffe14a'], ['PHÒNG MÁY GAMING', '#143a5c', '#8fe0ff'], ['LỐI VÀO GỬI XE', '#a8262a', '#ffffff'], ['QUẦY ĂN UỐNG', '#c62828', '#ffffff'], ['KHU VUI CHƠI TRẺ EM', '#1e88e5', '#ffffff']]],
  coach: [coach, [['BẾN XE SƠN TÂY', '#2a62b8', '#ffe9a0'], ['TRUNG TÂM ĐĂNG KIỂM XE CƠ GIỚI', '#1f55a8', '#ffffff', 'đi lối này'], ['XE BUÝT', '#1f55a8', '#ffffff']]],
  xkbus: [xkbus, [['XE BUÝT', '#1f55a8', '#ffffff', 'Xuân Khanh']]],
};
const floors = new Set();      // floors stay in the world when a cell is taken out, so they are laid once only
/** Called for every piece of the map that holds one of these places: lm = [kind, x, z, ux, uz, vx, vz]. */
export function buildLandmark(ctx, [kind, x, z, ux, uz, vx, vz]) {
  const def = BUILD[kind]; if (!def) return; const [fn, list] = def, T = words(list), SH = ctx.SH;
  const S = { front: new Mesher(), pat: new Mesher(), text: new Mesher(), pave: new Mesher(), paint: new Mesher(), textUV: T.uv, first: !floors.has(kind) }; floors.add(kind);
  const f = new Frame(x, z, ux, uz, -uz * vx + ux * vz > 0 ? 1 : -1); fn(new Kit(ctx, f, S));
  ctx.town.own.push(T.mat);
  for (const [m, mat, opt] of [[S.front, SH.front], [S.pat, patterns()], [S.text, T.mat, { cast: false }], [S.pave, SH.paver, { cast: false }], [S.paint, SH.paint, { cast: false }]]) if (m.p.length) ctx.root.add(m.build(mat, opt));
}
