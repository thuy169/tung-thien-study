// The building kit of the places modelled by hand (landmarks.js, heritage/*.js): boxes, boards, roofs, floors and colliders in a
// frame of its own (u along the front, v into the plot, metres), small patterns, boards with words.
import * as THREE from 'three';
import { Frame } from './kit.js';
import { lin, tileUV, SIGNS } from './townkit.js';
import { BAY } from './housetiles.js';
import { OPEN_SHOPS } from './streetshops.js';

export const IRON = '#3a3d42', CREAM = '#eadfb8', WHITE = '#f1efe8', TILE = '#a4472f';
export const canvas = (w, h, draw) => { const c = document.createElement('canvas'); c.width = w; c.height = h; draw(c.getContext('2d'), w, h); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return t; };

// ------------------------------------------------------------------ small patterns: louvres, shelves, coloured balls, fences, rubble stone, glass wall
export const PAT = { louvre: 0, shelf: 1, balls: 2, spikes: 3, scroll: 4, stone: 5, curtain: 6, bars: 7 };
export const patUV = (i, n = 1) => { const c = i % 4, r = i >> 2, e = 0.004; return [c / 4 + e, 1 - (r + 1) / 2 + e, c / 4 + 0.25 * n - e, 1 - r / 2 - e]; };
let patMat = null;
export function patterns() {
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

/** A part of the clipped-leaves tile in the picture of the house fronts; wave: a pattern that runs on and on without a seam. */
const leafUV = (s, t) => { const T = tileUV(BAY.leaf); return [T[0] + (T[2] - T[0]) * s, T[1] + (T[3] - T[1]) * t]; }, wave = (x) => 1 - Math.abs(1 - x % 2);

// ------------------------------------------------------------------ building kit in a local frame
export class Kit {
  constructor(ctx, f, S) { this.ctx = ctx; this.f = f; this.S = S; this.y = 0; }
  p(u, v) { return this.f.p(u, v); }
  dir(du, dv) { const f = this.f; return [du * f.dx + dv * f.nx, du * f.dz + dv * f.nz]; }
  /** A frame of its own: a along (du,dv), b along (-dv,du) or, with flip, the other way. */
  sub(u, v, du, dv, flip = false) { const [x, z] = this.p(u, v), d = this.dir(du, dv), n = this.dir(-dv, du), k = -d[1] * n[0] + d[0] * n[1] > 0 ? 1 : -1; const c = new this.constructor(this.ctx, new Frame(x, z, d[0], d[1], flip ? -k : k), this.S); c.draw = this.draw; return c; }
  /** Box; solid: a wall you bump into, floor: you can stand on it. */
  box(u0, u1, v0, v1, y0, y1, col, { solid = 0, floor = 0, top, under } = {}) {
    const c = this.p((u0 + u1) / 2, (v0 + v1) / 2), hu = Math.abs(u1 - u0) / 2, hv = Math.abs(v1 - v0) / 2, k = lin(col);
    this.ctx.plain.box(c[0], c[1], this.f.dx, this.f.dz, hu, hv, y0, y1, k, top ? lin(top) : k);
    if (y0 > 1.7 || under) this.flat(u0, u1, v0, v1, y0, col, -1);
    if (solid) this.wall(u0, u1, v0, v1, y0, y1);
    if (floor) this.floor([[u0, v0], [u1, v0], [u1, v1], [u0, v1]], y1);
  }
  wall(u0, u1, v0, v1, y0, y1) { const c = this.p((u0 + u1) / 2, (v0 + v1) / 2); this.ctx.coll.box(c[0], c[1], Math.max(0.06, Math.abs(u1 - u0) / 2), Math.max(0.06, Math.abs(v1 - v0) / 2), this.f.dx, this.f.dz, y0, y1); }
  /** Like wall(), but only for whoever rides something (player.js): people on foot walk through, bicycles, motorbikes and cars do not. */
  bar(u0, u1, v0, v1, y0, y1) { const c = this.p((u0 + u1) / 2, (v0 + v1) / 2), q = this.ctx.coll.box(c[0], c[1], Math.max(0.06, Math.abs(u1 - u0) / 2), Math.max(0.06, Math.abs(v1 - v0) / 2), this.f.dx, this.f.dz, y0, y1); if (q) q.veh = true; }
  /** Ground on which nobody can call a vehicle (main.js). */
  noRide(pts) { (this.ctx.town.noRide ||= []).push(pts.map(q => this.p(...q))); }
  /** A lamp that shines in the evening (night.js): halo = size of the glow round it, pool 0 = no light on the ground of its own, flood = [strength, reach] of a light that is only there for a building. */
  glow(u, v, y, o) { const [x, z] = this.p(u, v); (this.ctx.glow ||= []).push([x, y, z, o]); }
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
  /** Royal palm (nature.js); H = height of its trunk, at most 8.3 m (then it would grow too stout). */
  palm(u, v, H = 6.4, foot = 0) { const w = this.p(u, v); this.ctx.trees.push([w[0], w[1], Math.min(1.4, H / 5.9), 1, 'cauvua', foot]); }
  /** Clipped hedge: leaves instead of bare faces, darker at the foot and a little narrower at the top. */
  hedge(u0, u1, v0, v1, y0, y1, col = '#5f8f3c') {
    const c = lin(col), lo = c.map(x => x * 0.36), hi = c.map(x => x * 0.86), a = Math.min(0.12, (u1 - u0) * 0.12), b = Math.min(0.12, (v1 - v0) * 0.12), k0 = Math.abs(Math.sin(u0 * 7.3 + v0 * 3.1)) * 0.5, m = this.S.front, P = (q, y) => { const w = this.p(...q); return [w[0], y, w[1]]; }, mix = (p, q, t) => [p[0] + (q[0] - p[0]) * t, p[1] + (q[1] - p[1]) * t];
    const A = [[u0, v0], [u1, v0], [u1, v1], [u0, v1]], C = [[u0 + a, v0 + b], [u1 - a, v0 + b], [u1 - a, v1 - b], [u0 + a, v1 - b]], at = (l, n) => (s) => l < 2.4 ? s * l / 2.4 : wave(s * n);
    for (const [i, N] of [[0, -1], [1, 0], [0, 1], [-1, 0]].entries()) { const j = (i + 1) % 4, l = i % 2 ? v1 - v0 : u1 - u0, n = Math.max(1, Math.round(l / 2.4)), x = at(l, n), d = this.dir(...N); m.grid((s, t) => P(mix(mix(A[i], A[j], s), mix(C[i], C[j], s), t), y0 + (y1 - y0) * t), n, 1, { face: [d[0], 0.2, d[1]], col: (s, t) => t > 0.5 ? hi : lo, uv: (s, t) => leafUV(x(s), k0 + t * (y1 - y0) / 3.3) }); }
    const n = Math.max(1, Math.round((u1 - u0) / 2.4)), x = at(u1 - u0, n); m.grid((s, t) => P(mix(mix(C[0], C[1], s), mix(C[3], C[2], s), t), y1), n, 1, { face: [0, 1, 0], col: hi, uv: (s, t) => leafUV(x(s), k0 + t * (v1 - v0) / 3.3) });
  }
  /** A round body with smooth light: a lamp globe or, with leaves, a clipped bush. y = height of its middle, r = half its width, h = half its height. */
  ball(u, v, y, r, h, col, leaves = false) {
    const [x, z] = this.p(u, v), c = lin(col), fn = (s, t) => { const a = s * Math.PI * 2, b = Math.PI * (t - 0.5), q = Math.cos(b) * r * (leaves ? 1 + 0.06 * Math.sin(a * 3 + u * 5) + 0.04 * Math.sin(b * 5 + v) : 1); return [x + Math.cos(a) * q, y + Math.sin(b) * h, z + Math.sin(a) * q]; };
    (leaves ? this.S.front : this.ctx.plain).grid(fn, 12, leaves ? 6 : 7, { from: [x, y, z], col: leaves ? (s, t) => c.map(q => q * (0.32 + 0.56 * t)) : c, uv: leaves ? (s, t) => leafUV(wave(s * 4), 0.1 + t * 0.5) : () => [0, 0] });
  }
  /** A shop you can use: places to press E. */
  shop(trade, spots, y = 0, label, must = null) {
    const T = this.ctx.town, W = spots.map(s => this.p(...s)), shop = { trade, x: W[0][0], z: W[0][1], must }; OPEN_SHOPS.add(shop);      // must: names of goods its boards promise, always there
    for (const w of W) { const it = { type: 'street', shop, pos: new THREE.Vector3(w[0], y, w[1]), label: label || 'Vào cửa hàng: ' + SIGNS[trade][0] }; this.ctx.world.addInteract(it); T.acts.push(it); }
  }
  flag(u, v, y0, H, col = '#d8261c', star = 1) { this.box(u - 0.04, u + 0.04, v - 0.04, v + 0.04, y0, y0 + H, '#c9ccce'); this.box(u + 0.04, u + 1.34, v - 0.015, v + 0.015, y0 + H - 0.95, y0 + H - 0.05, col); if (star) this.box(u + 0.54, u + 0.84, v - 0.03, v + 0.03, y0 + H - 0.65, y0 + H - 0.35, '#ffd21f'); }
}

/** Boards with words: one picture per place, one strip per board. */
export function words(list) {
  const H = 128, W = 1024, map = canvas(W, H * list.length, (g) => list.forEach(([t, bg, fg, small], i) => {
    g.save(); g.translate(0, i * H); g.beginPath(); g.rect(0, 0, W, H); g.clip(); if (bg) { g.fillStyle = bg; g.fillRect(0, 0, W, H); }
    g.fillStyle = fg; g.textAlign = 'center'; g.textBaseline = 'middle'; const put = (s, y, px) => { g.font = `bold ${px}px Arial, sans-serif`; g.fillText(s, W / 2, y, W - 40); };
    if (small) { put(t, 57, 70); put(small, 108, 27); } else put(t, H / 2 + 6, 90); g.restore();
  }));
  return { mat: new THREE.MeshStandardMaterial({ map, vertexColors: true, roughness: 0.6, alphaTest: 0.4, side: THREE.DoubleSide, name: 'landmarkText' }), uv: (i) => [0.002, 1 - (i + 1) / list.length + 3 / (H * list.length), 0.998, 1 - i / list.length - 3 / (H * list.length)] };      // (a border of three pixels: with a share of the whole picture the marks above À, Ố … were cut off on long lists)
}
