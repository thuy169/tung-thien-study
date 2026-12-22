// Building kit for the historic places (đình, chùa, đền, cổng làng, nhà thờ …). Everything is given in the frame of the site:
//   u = metres to the right when you look at the main front,  v = metres into the plot (the front is at small v, it looks towards −v),  y = height.
// `mat` is the name of a skin: laterite, brick, plaster, stone, wood, terra (square floor tiles), tiled (roof tiles), lane (bricks laid on edge),
// pave (pavement tiles), cement (worn slabs), asphalt, lawn, plain (paint only), art (carved pictures, see ART). `n` = [nu, nv] is always the direction a surface looks to.
import * as THREE from 'three';
import { Kit } from '../landkit.js';
import { hash, lin, Mesher } from '../townkit.js';
import { ART, artUV, TILE_M } from './art.js';
export { ART, artUV } from './art.js';

/** Usual colours of the region: timber, lime plaster, roof tiles, stone … */
export const C = {
  lim: '#6d4a33', limDark: '#4a3122', limRed: '#8a4630', lacquer: '#8f2c1c', gold: '#c9a24a',
  lime: '#e6dfcb', limeGrey: '#c4bda9', limeDark: '#948d7c', white: '#f4f2ea', yellow: '#e6c77f', ochre: '#cf9f55',
  tile: '#8a4d38', tileOld: '#6e4536', tileDark: '#54392f', tileNew: '#a9543a', tileOrange: '#c4643c',
  stone: '#d6d1c4', stoneDark: '#97917f', earth: '#8a735a', moss: '#5b6a43', green: '#5f8f3c',
  honey: [1.62, 1.46, 1.16], honeyDark: [1.3, 1.16, 0.92],      // laterite of Đường Lâm: lighter and yellower than that of the citadel (give it as col of the skin 'laterite')
};
/** Opening from s0 to s1, foot y0, springing line ys, closed by an arch: 'round', 'low' (a flat curve), 'pointed', 'square'. For panel(). */
export function arch(s0, s1, y0, ys, kind = 'round', n = 10, rise = null) {
  if (kind === 'square') return [[s0, y0], [s1, y0], [s1, ys], [s0, ys]];
  const c = (s0 + s1) / 2, r = (s1 - s0) / 2, h = rise ?? (kind === 'round' ? r : kind === 'low' ? r * 0.35 : r * 1.732), o = [[s0, y0], [s1, y0]];
  for (let i = 0; i <= n; i++) {
    if (kind !== 'pointed') { const a = Math.PI * i / n; o.push([c + Math.cos(a) * r, ys + Math.sin(a) * h]); continue; }
    const s = s1 + (s0 - s1) * i / n, q = s > c ? s - s0 : s1 - s; o.push([s, ys + h * Math.sqrt(Math.max(0, 4 * r * r - q * q)) / (r * 1.732)]);
  }
  return o;
}
/** Points on a circle, for round holes, discs, ponds. */
export const circle = (s, y, r, n = 16, ry = r) => Array.from({ length: n }, (_, i) => [s + Math.cos(i * 2 * Math.PI / n) * r, y + Math.sin(i * 2 * Math.PI / n) * ry]);
/** Skins that lie on the ground. */
export const FLAT = new Set(['terra', 'lane', 'pave', 'lawn', 'water', 'cement', 'asphalt']);
const areaOf = (r) => { let a = 0; for (let i = 0; i < r.length; i++) { const p = r[i], q = r[(i + 1) % r.length]; a += p[0] * q[1] - q[0] * p[1]; } return a / 2; };
const norm = (v) => { const l = Math.hypot(...v) || 1; return v.map(x => x / l); };

export class Old extends Kit {
  /** The mesh that collects one skin. Inside near(…) it is the one that is only drawn when the player is close by. */
  m(name) { const S = this.S; if (name === 'text') return S.text; if (!S.close) { if (name === 'plain') return this.ctx.plain; if (name === 'tiled') return this.ctx.tiled; } const L = S.close ? S.near : S.skin; return L[name] ||= new Mesher(); }
  /** Small things (pots, carving, furniture, people-sized detail) that are drawn only within about 120 m. */
  near(fn) { const S = this.S, was = S.close; S.close = true; fn(); S.close = was; }
  X(u, v, y) { const w = this.f.p(u, v); return [w[0], y, w[1]]; }
  /** A spot of the world map (x, z) in the coordinates of the site. */
  uv(x, z) { const f = this.f, a = x - f.ox, b = z - f.oz; return [a * f.dx + b * f.dz, a * f.nx + b * f.nz]; }
  /** The same kit turned round the point (u, v): what you build then looks to 0: −v (as here), 1: +u, 2: +v, 3: −u. */
  turn(u, v, k) { const [a, b] = [[1, 0], [0, 1], [-1, 0], [0, -1]][k & 3]; return this.sub(u, v, a, b); }

  // ---------------------------------------------------------------- flat and boxy things
  box(u0, u1, v0, v1, y0, y1, col, o = {}) { this.block('plain', u0, u1, v0, v1, y0, y1, { ...o, col, topCol: o.top }); }
  flat(u0, u1, v0, v1, y, col, up = 1, mesh = this.m('plain'), uv = null) { super.flat(u0, u1, v0, v1, y, col, up, mesh, uv); }
  /** Box with a skin (pattern in metres). solid: you bump into it, floor: you can stand on it. sides: which faces are drawn, out of l r f b t u (left right front back top underside). */
  block(mat, u0, u1, v0, v1, y0, y1, { col = '#ffffff', topCol = null, topMat = mat, solid = 0, floor = 0, sides = null } = {}) {
    if (u1 < u0) [u0, u1] = [u1, u0]; if (v1 < v0) [v0, v1] = [v1, v0];
    const m = this.m(mat), t = TILE_M[mat] || 1, c = lin(col), F = sides || 'lrfbt' + (y0 > 1.2 ? 'u' : ''), a = y0 / t, b = y1 / t, X = (u, v, y) => this.X(u, v, y);
    const q = (A, B, s0, s1, n) => { const N = this.dir(...n); m.quad(X(...A, y0), X(...B, y0), X(...B, y1), X(...A, y1), [s0 / t, a, s1 / t, b], c, [N[0], 0, N[1]]); };
    if (F.includes('f')) q([u0, v0], [u1, v0], u0, u1, [0, -1]); if (F.includes('b')) q([u1, v1], [u0, v1], -u1, -u0, [0, 1]);
    if (F.includes('l')) q([u0, v1], [u0, v0], -v1, -v0, [-1, 0]); if (F.includes('r')) q([u1, v0], [u1, v1], v0, v1, [1, 0]);
    const lid = (mm, y, up, cc) => { const k = TILE_M[mm] || 1; this.m(mm).quad(X(u0, v0, y), X(u1, v0, y), X(u1, v1, y), X(u0, v1, y), [u0 / k, v0 / k, u1 / k, v1 / k], cc, [0, up, 0]); };
    if (F.includes('t')) lid(topMat, y1, 1, topCol ? lin(topCol) : topMat === mat ? c : [1, 1, 1]); if (F.includes('u')) lid(mat, y0, -1, c);
    if (solid) this.wall(u0, u1, v0, v1, y0, floor ? y1 - 0.12 : y1); if (floor) this.floor([[u0, v0], [u1, v0], [u1, v1], [u0, v1]], y1);
  }
  /** Ground laid with a skin; pts = outline. y: 0.034 lies over lanes, 0.028 under them. */
  ground(mat, pts, y = 0.034, col = '#ffffff', holes = []) { this.m(FLAT.has(mat) && y > 0.0329 && y < 0.06 ? mat + (y < 0.0351 ? '+' : '++') : mat).poly(pts.map(q => this.p(...q)), y, lin(col), TILE_M[mat] || 1, holes.map(h => h.map(q => this.p(...q)))); }
  /** Prism on any outline: a platform, a kerb, a base. floor: you can stand on it. */
  prism(mat, pts, y0, y1, { col = '#ffffff', topMat = mat, topCol = topMat === mat ? col : '#ffffff', floor = 0 } = {}) {
    const m = this.m(mat), t = TILE_M[mat] || 1, s = areaOf(pts) > 0 ? 1 : -1, c = lin(col); let along = 0;
    pts.forEach((p, i) => { const q = pts[(i + 1) % pts.length], L = Math.hypot(q[0] - p[0], q[1] - p[1]); if (L < 1e-4) return; const N = this.dir((q[1] - p[1]) / L * s, -(q[0] - p[0]) / L * s); m.quad(this.X(...p, y0), this.X(...q, y0), this.X(...q, y1), this.X(...p, y1), [along / t, y0 / t, (along + L) / t, y1 / t], c, [N[0], 0, N[1]]); along += L; });
    this.ground(topMat, pts, y1, topCol); if (floor) this.floor(pts, y1);
  }
  /** A wall cut to shape. It stands on the line A → B and looks to n; `out` (outline) and `holes` are lists of [s, y], s = metres from A towards B. It is t thick, away from n.
   *  back: colour of the far side (null = same). Colliders are yours to add (wall()). */
  panel(mat, A, B, n, out, { holes = [], t = 0.3, col = '#ffffff', back = null, rimCol = null, rim = true, both = true } = {}) {
    const L = Math.hypot(B[0] - A[0], B[1] - A[1]), d = [(B[0] - A[0]) / L, (B[1] - A[1]) / L], N = this.dir(...n), E = this.dir(...d), m = this.m(mat), k = TILE_M[mat] || 1, c = lin(col), cb = back ? lin(back) : c, cr = rimCol ? lin(rimCol) : c;
    const P = ([s, y], q) => this.X(A[0] + d[0] * s - n[0] * q, A[1] + d[1] * s - n[1] * q, y), V = (r) => r.map(p => new THREE.Vector2(p[0], p[1])), all = [...out, ...holes.flat()], uv = (p) => [p[0] / k, p[1] / k];
    for (const [i, j, l] of THREE.ShapeUtils.triangulateShape(V(out), holes.map(V))) { const a = all[i], b = all[j], e = all[l]; m.tri(P(a, 0), P(b, 0), P(e, 0), uv(a), uv(b), uv(e), c, [N[0], 0, N[1]]); if (both) m.tri(P(a, t), P(b, t), P(e, t), uv(a), uv(b), uv(e), cb, [-N[0], 0, -N[1]]); }
    if (rim) for (const [ring, w] of [[out, 1], ...holes.map(h => [h, -1])]) { const s = (areaOf(ring) > 0 ? 1 : -1) * w; let q = 0;
      ring.forEach((a, i) => { const b = ring[(i + 1) % ring.length], ds = b[0] - a[0], dy = b[1] - a[1], l = Math.hypot(ds, dy); if (l < 1e-4 || (a[1] < 0.03 && b[1] < 0.03)) return; const o = [dy / l * s, -ds / l * s]; m.quad(P(a, 0), P(b, 0), P(b, t), P(a, t), [q / k, 0, (q + l) / k, t / k], cr, [E[0] * o[0], o[1], E[1] * o[0]]); q += l; }); }
  }
  /** One picture of the carved sheet (ART.…) between A and B, on a surface looking to n. count: how many times side by side. */
  art(id, A, B, y0, y1, n, { col = '#ffffff', count = 1, both = false } = {}) { const at = (t) => [A[0] + (B[0] - A[0]) * t, A[1] + (B[1] - A[1]) * t]; for (let i = 0; i < count; i++) this.sheet(this.m('art'), at(i / count), at((i + 1) / count), y0, y1, n, artUV(id), col); if (both) this.art(id, [A[0] - n[0] * 0.02, A[1] - n[1] * 0.02], [B[0] - n[0] * 0.02, B[1] - n[1] * 0.02], y0, y1, [-n[0], -n[1]], { col, count }); }
  /** The same picture lying in a slanted or upright plane given by its four corners [u, v, y]: lower left, lower right, upper right, upper left. */
  art4(id, a, b, c, d, n, col = '#ffffff') { const N = this.dir(n[0], n[1]); this.m('art').quad(this.X(...a), this.X(...b), this.X(...c), this.X(...d), artUV(id), lin(col), [N[0], n[2] || 0, N[1]]); }

  // ---------------------------------------------------------------- round things
  /** Turned body: prof = [[radius, height], …] from bottom to top, heights above y. n sides; flat: with edges (n = 4 … 8). */
  lathe(mat, u, v, y, prof, { col = '#ffffff', n = 14, flat = false, turn = 0 } = {}) {
    const m = this.m(mat), k = TILE_M[mat] || 1, c = lin(col), [x, z] = this.p(u, v), a0 = Math.atan2(this.f.dz, this.f.dx) + turn;
    for (let j = 0; j < prof.length - 1; j++) {
      const [r0, h0] = prof[j], [r1, h1] = prof[j + 1], l = Math.hypot(r1 - r0, h1 - h0); if (l < 1e-5) continue; const nr = (h1 - h0) / l, ny = (r0 - r1) / l;
      for (let i = 0; i < n; i++) {
        const a = a0 + i * 2 * Math.PI / n, b = a0 + (i + 1) * 2 * Math.PI / n, w = (a + b) / 2, P = (r, h, q) => [x + Math.cos(q) * r, y + h, z + Math.sin(q) * r], N = (q) => [Math.cos(flat ? w : q) * nr, ny, Math.sin(flat ? w : q) * nr], R = Math.max(r0, r1), U = (q) => (q - a0) * R / k;
        const A = [P(r0, h0, a), N(a), [U(a), (y + h0) / k]], B = [P(r0, h0, b), N(b), [U(b), (y + h0) / k]], D = [P(r1, h1, a), N(a), [U(a), (y + h0 + l) / k]], E = [P(r1, h1, b), N(b), [U(b), (y + h0 + l) / k]];
        if (r0 > 1e-4) for (const q of [A, E, B]) m.vert(...q, c); if (r1 > 1e-4) for (const q of [A, D, E]) m.vert(...q, c);
      }
    }
  }
  /** Rounded lump (ellipsoid), half sizes [ru, ry, rv]. */
  blob(mat, u, v, y, [a, b, d], { col = '#ffffff', n = 10, k = 6 } = {}) { const c = this.X(u, v, y); this.m(mat).grid((s, t) => { const p = s * 2 * Math.PI, q = Math.PI * (t - 0.5); return this.X(u + Math.cos(p) * Math.cos(q) * a, v + Math.sin(p) * Math.cos(q) * d, y + Math.sin(q) * b); }, n, k, { col: lin(col), from: c }); }
  /** Bar along a path of [u, v, y] points (middle of its foot), w wide and h high; size(t) makes it thinner or thicker on the way. */
  sweep(mat, path, w, h, { col = '#ffffff', size = null, caps = true } = {}) {
    const m = this.m(mat), k = TILE_M[mat] || 1, c = lin(col), P = path.map(p => this.X(...p)), n = P.length; let e = null, along = 0, last = null;
    for (let i = 0; i < n && !e; i++) for (let j = i + 1; j < n; j++) { const x = P[j][0] - P[i][0], z = P[j][2] - P[i][2], l = Math.hypot(x, z); if (l > 1e-3) { e = [x / l, z / l]; break; } } e ||= [1, 0];
    const R = P.map((p, i) => {
      const a = P[Math.max(0, i - 1)], b = P[Math.min(n - 1, i + 1)], T = norm([b[0] - a[0], b[1] - a[1], b[2] - a[2]]), l = Math.hypot(T[0], T[2]); if (l > 0.25 && T[0] * e[0] + T[2] * e[1] > 0) e = [T[0] / l, T[2] / l];
      const f = T[0] * e[0] + T[2] * e[1], up = norm([-T[1] * e[0], f, -T[1] * e[1]]), s = [-e[1], 0, e[0]], q = size ? size(i / (n - 1)) : 1, W = w * q / 2, H = h * q, O = (g, j) => p.map((x, d) => x + s[d] * g + up[d] * j);
      return { c: [O(-W, 0), O(W, 0), O(W, H), O(-W, H)], s, up, T };
    });
    for (let i = 0; i < n - 1; i++) {
      const A = R[i].c, B = R[i + 1].c, L = Math.hypot(...P[i + 1].map((x, d) => x - P[i][d])), u0 = along / k, u1 = (along + L) / k, neg = (v) => v.map(x => -x), sd = R[i].s, up = R[i].up;
      m.quad(A[1], B[1], B[2], A[2], [u0, 0, u1, h / k], c, sd); m.quad(A[0], B[0], B[3], A[3], [u0, 0, u1, h / k], c, neg(sd)); m.quad(A[3], B[3], B[2], A[2], [u0, 0, u1, w / k], c, up); m.quad(A[0], B[0], B[1], A[1], [u0, 0, u1, w / k], c, neg(up)); along += L;
    }
    if (caps) for (const [r, g] of [[R[0], -1], [R[n - 1], 1]]) m.quad(r.c[0], r.c[1], r.c[2], r.c[3], [0, 0, w / k, h / k], c, r.T.map(x => x * g));
  }
  /** Round limb along a path of [u, v, y] points: trunks, roots, crooked branches. r: radius at the start; size(t) makes it thinner on the way. */
  tube(mat, path, r, { col = '#ffffff', n = 8, size = (t) => 1 - 0.5 * t } = {}) {
    const m = this.m(mat), k = TILE_M[mat] || 1, c = lin(col), V = (a) => new THREE.Vector3(...a), P = path.map(p => V(this.X(...p))), last = P.length - 1; let N = null, along = 0;
    const R = P.map((p, i) => { const T = P[Math.min(last, i + 1)].clone().sub(P[Math.max(0, i - 1)]).normalize(); N ||= Math.abs(T.y) > 0.8 ? V([1, 0, 0]) : V([0, 1, 0]); N = N.clone().addScaledVector(T, -N.dot(T)).normalize(); const S = N.clone().cross(T), q = r * size(i / last); if (i) along += p.distanceTo(P[i - 1]); const w = along; return Array.from({ length: n + 1 }, (_, j) => { const a = j * 2 * Math.PI / n, d = N.clone().multiplyScalar(Math.cos(a)).addScaledVector(S, Math.sin(a)); return [p.clone().addScaledVector(d, q).toArray(), d.toArray(), [j / n * r * 6.28 / k, w / k]]; }); });
    for (let i = 0; i < last; i++) for (let j = 0; j < n; j++) for (const q of [R[i][j], R[i + 1][j + 1], R[i][j + 1], R[i][j], R[i + 1][j], R[i + 1][j + 1]]) m.vert(...q, c);
  }
  /** An upward curl, like the corners and ridge ends of old roofs: starts at [u, v, y], runs in the direction [du, dv], first at angle a0 (degrees above level), bending to a1. */
  curl(mat, [u, v, y], [du, dv], len, a0, a1, w, h, { col = '#ffffff', n = 9, tip = 0.25, bend = 1.4 } = {}) {
    const l = Math.hypot(du, dv) || 1, p = [[u, v, y]]; let s = 0, q = y; for (let i = 1; i <= n; i++) { const a = (a0 + (a1 - a0) * ((i - 0.5) / n) ** bend) * Math.PI / 180, d = len / n * (1.25 - 0.5 * i / n); s += Math.cos(a) * d; q += Math.sin(a) * d; p.push([u + du / l * s, v + dv / l * s, q]); }
    this.sweep(mat, p, w, h, { col, size: (t) => 1 + (tip - 1) * t ** 1.2 });
  }
  /** Column with a stone foot. */
  post(u, v, y0, y1, r = 0.17, { mat = 'wood', col = C.lim, base = C.stone, solid = 1, n = 10 } = {}) {
    if (base) this.lathe('stone', u, v, y0, [[r * 1.75, 0], [r * 1.75, 0.07], [r * 1.35, 0.17], [r * 0.9, 0.17]], { col: base, n });
    this.lathe(mat, u, v, y0, [[r * 0.94, base ? 0.12 : 0], [r * 1.04, (y1 - y0) * 0.36], [r * 0.84, y1 - y0]], { col, n }); if (solid) { const [x, z] = this.p(u, v); this.ctx.coll.box(x, z, r, r, 1, 0, y0, y1); }
  }

  // ---------------------------------------------------------------- roofs
  /**
   * Tiled roof over the rectangle of the eaves u0…u1 × v0…v1; eaves at height y, ridge h higher. Returns at(u, v) = height of the tiles there.
   *   type 'dao': four slopes with small gables below the ridge ends and corners curling up (đình, chùa); 'hip': four slopes; 'gable': two slopes
   *   along 'u' | 'v': direction of the ridge; ridge: its length (0 with 'hip' gives a pointed roof); tg: how high the gables start (0…1); cut: stop there (lower roof of two)
   *   lift, out: how far the corners rise / stick out; curve > 1: hollow slopes; ends: ornaments at the ridge ends; curls: at the corners; gable: art id, a skin name or null; edges: plaster borders down the gable edges of a 'gable' roof
   */
  roof4(u0, u1, v0, v1, y, h, { type = 'dao', along = 'u', ridge = null, tg = 0.55, cut = 1, lift = 0.8, out = 0.25, curve = 1.12, col = C.tile, ridgeCol = C.limeGrey, ridgeMat = 'plaster', under = C.limDark, soffit = true, rw = 0.26, rh = 0.36, ends = 1, curls = 1, gable = ART.gable, sag = 0.12, seg = 22, edges = true } = {}) {
    const cu = (u0 + u1) / 2, cv = (v0 + v1) / 2, A = along === 'u', W = A ? u1 - u0 : v1 - v0, D = A ? v1 - v0 : u1 - u0, two = type === 'gable', R = two ? W : ridge ?? Math.max(0, type === 'hip' ? W - D : W - D * 0.62), tG = type === 'dao' ? tg : 1;
    if (two) { lift = 0; out = 0; }
    const M = (a, b, yy) => A ? [cu + a, cv + b, yy] : [cu - b, cv + a, yy], G = (a, b, yy) => this.X(...M(a, b, yy)), dirOf = (a, b) => A ? [a, b] : [-b, a];
    const U0 = (t) => two ? W / 2 : t < tG ? W / 2 + (R / 2 - W / 2) * t / tG : R / 2, V0 = (t) => D / 2 * (1 - t), F = (t) => (1 - Math.min(1, t / tG)) ** 2, e = (s) => Math.abs(s) ** 6, bow = (a) => R > 1 ? sag * (a / (R / 2)) ** 2 : 0;
    const main = (s, t, g) => { const k = out * e(s) * F(t), a = s * U0(t) + Math.sign(s) * k; return [a, g * (V0(t) + k), y + h * t ** curve + lift * e(s) * F(t) + bow(Math.min(R / 2, Math.abs(a))) * t]; };
    const side = (s, q, g) => { const t = q * tG, k = out * e(s) * F(t); return [g * (U0(t) + k), s * V0(t) + Math.sign(s) * k, y + h * t ** curve + lift * e(s) * F(t) + bow(R / 2) * t]; };
    const S1 = (x) => { const a = 2 * x - 1; return Math.sign(a) * (1 - (1 - Math.abs(a)) ** (two ? 1 : 1.7)); }, T = this.m('tiled'), c = lin(col), sl = Math.hypot(D / 2, h), slS = Math.hypot((W - R) / 2 || 1, h * tG), top = Math.min(cut, 1), nv = Math.max(2, Math.round(7 * top)), down = (p, d) => [p[0], p[1], p[2] - d], th = 0.13;
    const shade = (v) => (x, t) => { const k = 0.9 + 0.12 * hash(Math.round(x * 30), Math.round(t * 9), v) + (t < 0.05 ? -0.12 : 0); return [c[0] * k, c[1] * k, c[2] * k]; };
    for (const g of [-1, 1]) {
      T.grid((x, t) => G(...main(S1(x), t * top, g)), seg, nv, { col: shade(g + 3), face: [0, 1, 0], uv: (x, t) => [main(S1(x), t * top, g)[0] / 1.2, t * top * sl / 1.2] });
      if (soffit) this.m('wood').grid((x, t) => G(...down(main(S1(x), t * top, g), th)), Math.round(seg * 0.6), Math.max(2, nv >> 1), { col: lin(under), face: [0, -1, 0], uv: (x, t) => [t * top * sl, main(S1(x), t * top, g)[0]] });
      const lip = (fn, N, m2) => { const n = m2, mm = this.m('plain'), cc = lin(ridgeCol).map(v => v * 0.8); for (let i = 0; i < n; i++) { const a = fn(S1(i / n)), b = fn(S1((i + 1) / n)); mm.quad(G(...down(a, th)), G(...down(b, th)), G(...b), G(...a), null, cc, [N[0], 0, N[1]]); } };
      lip((s) => main(s, 0, g), this.dir(...dirOf(0, g)), seg);
      if (!two) {
        const q1 = Math.min(1, top / tG), nq = Math.max(2, Math.round(5 * q1)), ns = Math.max(8, Math.round(seg * D / W * 0.9));
        T.grid((x, q) => G(...side(S1(x), q * q1, g)), ns, nq, { col: shade(g + 7), face: [0, 1, 0], uv: (x, q) => [side(S1(x), q * q1, g)[1] / 1.2, q * q1 * slS / 1.2] });
        if (soffit) this.m('wood').grid((x, q) => G(...down(side(S1(x), q * q1, g), th)), Math.round(ns * 0.7), Math.max(2, nq >> 1), { col: lin(under), face: [0, -1, 0], uv: (x, q) => [q * q1 * slS, side(S1(x), q * q1, g)[1]] });
        lip((s) => side(s, 0, g), this.dir(...dirOf(g, 0)), ns);
      }
    }
    // gables high up: a board set back a little, with carving in the middle
    if (type === 'dao' && top > tG && gable !== null) for (const g of [-1, 1]) {
      const a = g * (R / 2 - Math.min(0.3, R * 0.1)), Z = (t) => y + h * t ** curve + bow(R / 2) * t - 0.02, mat = typeof gable === 'number' ? 'wood' : gable, m = this.m(mat), N = this.dir(...dirOf(g, 0)), gc = lin(typeof gable === 'number' ? C.limDark : '#ffffff'), n = 5, k = TILE_M[mat] || 1, gw = V0(tG), gh = Z(1) - Z(tG);
      for (let i = 0; i < n; i++) { const t0 = tG + (1 - tG) * i / n, t1 = tG + (1 - tG) * (i + 1) / n; m.quad(G(a, -V0(t0), Z(t0)), G(a, V0(t0), Z(t0)), G(a, V0(t1), Z(t1)), G(a, -V0(t1), Z(t1)), [-V0(t0) / k, Z(t0) / k, V0(t0) / k, Z(t1) / k], gc, [N[0], 0, N[1]]); if (soffit) m.quad(G(a - g * 0.02, -V0(t0), Z(t0) - 0.1), G(a - g * 0.02, V0(t0), Z(t0) - 0.1), G(a - g * 0.02, V0(t1), Z(t1)), G(a - g * 0.02, -V0(t1), Z(t1)), [-V0(t0) / k, Z(t0) / k, V0(t0) / k, Z(t1) / k], lin(under), [-N[0], 0, -N[1]]); }
      T.quad(G(g * R / 2, -gw, Z(tG) + 0.02), G(g * R / 2, gw, Z(tG) + 0.02), G(a, gw, Z(tG) + 0.16), G(a, -gw, Z(tG) + 0.16), [0, 0, gw * 1.6, 0.3], c, [0, 1, 0]);
      if (typeof gable === 'number') { const w = Math.min(gw * 0.55, gh * 0.55), y0 = Z(tG) + gh * 0.08; this.sheet(this.m('art'), M(a + g * 0.03, -w, 0).slice(0, 2), M(a + g * 0.03, w, 0).slice(0, 2), y0, y0 + w * 1.15, dirOf(g, 0), artUV(gable)); }
    }
    // ridges: along the top, down the gables, down the four corners
    const line = (fn, n) => Array.from({ length: n + 1 }, (_, i) => M(...fn(i / n))), rc = { col: ridgeCol };
    if (top >= 1 && R > 0.6) {
      const e0 = R / 2 + (two ? 0 : 0.12); this.sweep(ridgeMat, line((t) => { const a = (2 * t - 1) * e0; return [a, 0, y + h - 0.06 + bow(a)]; }, R > 6 ? 12 : 6), rw, rh, rc);
      if (ends) for (const g of [-1, 1]) { const k = Math.min(1.25, 0.45 + R * 0.05) * ends, p = M(g * (e0 - 0.3), 0, y + h + sag + rh * 0.4), o = dirOf(g, 0); this.curl(ridgeMat, p, o, 1.5 * k, 52, 196, rw * 0.8, 0.34 * k, { col: ridgeCol, n: 10, tip: 0.3 }); this.curl(ridgeMat, M(g * (e0 - 0.75 * k), 0, y + h + sag * 0.8 + rh * 0.5), o, 0.62 * k, 70, 215, rw * 0.6, 0.2 * k, { col: ridgeCol, n: 6 }); }
    }
    if (two && edges) for (const g of [-1, 1]) for (const b of [-1, 1]) this.sweep(ridgeMat, line((t) => [g * (R / 2 - rw * 0.35), b * V0(t), y + h * t ** curve + bow(R / 2) * t - 0.04], 4), rw * 0.75, rh * 0.62, rc);
    if (type === 'dao' && top > tG) for (const g of [-1, 1]) for (const b of [-1, 1]) this.sweep(ridgeMat, line((t) => { const q = 1 - (1 - tG) * t; return [g * (R / 2 - 0.04), b * V0(q), y + h * q ** curve + bow(R / 2) * q - 0.05]; }, 5), rw * 0.8, rh * 0.72, rc);
    if (!two) for (const g of [-1, 1]) for (const b of [-1, 1]) {
      const q1 = Math.min(1, top / tG), P = (q) => { const p = side(b, q, g); return [p[0], p[1], p[2] - 0.05]; }; this.sweep(ridgeMat, line((t) => P(q1 * (1 - t)), 7), rw * 0.76, rh * 0.66, rc);
      if (curls) { const p0 = P(0), p1 = P(0.12), l = Math.hypot(p0[0] - p1[0], p0[1] - p1[1]) || 1, d = dirOf((p0[0] - p1[0]) / l, (p0[1] - p1[1]) / l), a = Math.atan2(p0[2] - p1[2], l) * 57.3, k = curls * Math.min(1.2, 0.55 + D * 0.05); this.curl(ridgeMat, M(...p0), d, 1.35 * k, Math.max(8, a), 168, rw * 0.72, rh * 0.72, { col: ridgeCol, n: 9, tip: 0.22, bend: 1.7 }); const p2 = P(0.16); this.curl(ridgeMat, M(p2[0], p2[1], p2[2] + rh * 0.5), d, 0.55 * k, 60, 200, rw * 0.5, 0.17 * k, { col: ridgeCol, n: 6 }); }
    }
    return { y, h, at: (u, v) => { const a = A ? u - cu : v - cv, b = A ? v - cv : u - cu, t = Math.max(0, 1 - Math.abs(b) / (D / 2)), q = two || R >= W ? 1 : Math.max(0, (W / 2 - Math.abs(a)) / ((W - R) / 2) * tG), z = Math.min(t, q >= tG && type === 'dao' ? 1 : q); return y + h * z ** curve; } };
  }
  /** End wall of a gabled house from the ground to the roof: stands at u, spans v0…v1, looks to side (−1 left, 1 right). y, h: eaves and rise of the roof over v0…v1.
   *  up: how far it rises above the tiles (put it at the very end of the roof then); −0.15 and cap: null when the roof sticks out over it. step: shoulders at both ends (bít đốc tay ngai). */
  gableWall(u, v0, v1, y0, y, h, side, { mat = 'brick', t = 0.35, col = '#ffffff', up = 0.3, step = 0.8, holes = [], cap = C.limeGrey, back = null, solid = 1 } = {}) {
    const m = (v1 - v0) / 2, L = v1 - v0, r = (s) => y + h * (1 - Math.abs(s - m) / m) + up, o = [[0, y0], [L, y0]], top = step ? [[L, y + up + 0.25], [L - step, y + up + 0.25], [L - step, r(L - step)], [m, r(m)], [step, r(step)], [step, y + up + 0.25], [0, y + up + 0.25]] : [[L, y + up], [m, r(m)], [0, y + up]];
    this.panel(mat, [u, v0], [u, v1], [side, 0], [...o, ...top], { t, col, holes, back }); if (solid) this.wall(u, u - side * t, v0, v1, y0, y + 1);
    if (cap) { const k = u - side * t / 2; for (let i = 0; i < top.length - 1; i++) { const a = top[i], b = top[i + 1]; if (Math.abs(a[0] - b[0]) < 0.01) continue; this.sweep('plaster', [[k, v0 + a[0], a[1] - 0.02], [k, v0 + b[0], b[1] - 0.02]], t + 0.16, 0.12, { col: cap }); } }
  }

  // ---------------------------------------------------------------- walls, steps, rails, pillars
  /** Low wall along a path of [u, v] points, with a coping of roof tiles ('tile'), a slab ('slab') or nothing. */
  fence(path, H = 1.6, { mat = 'laterite', t = 0.36, col = '#ffffff', cap = 'tile', capCol = C.tileOld, solid = 1, y0 = 0 } = {}) {
    for (let i = 0; i < path.length - 1; i++) {
      const [a, b] = [path[i], path[i + 1]], L = Math.hypot(b[0] - a[0], b[1] - a[1]); if (L < 0.05) continue; const K = this.sub(...a, (b[0] - a[0]) / L, (b[1] - a[1]) / L), e = i < path.length - 2 ? t / 2 : 0, w = t / 2 + 0.16, T = this.m('tiled'), c = lin(capCol), X = (p, q, y) => K.X(p, q, y);
      K.block(mat, 0, L + e, -t / 2, t / 2, y0, H, { col }); if (solid) K.wall(0, L, -t / 2, t / 2, y0, Math.max(H, y0 + 1.2));
      if (cap === 'slab') K.block('stone', -0.04, L + e + 0.04, -t / 2 - 0.05, t / 2 + 0.05, H, H + 0.09, { col: C.limeGrey });
      if (cap === 'tile') { for (const s of [-1, 1]) T.quad(X(-0.03, s * w, H - 0.03), X(L + e + 0.03, s * w, H - 0.03), X(L + e + 0.03, 0, H + 0.24), X(-0.03, 0, H + 0.24), [0, 0, L / 1.2, 0.34], c, [0, 1, 0]); K.sweep('plaster', [[-0.04, 0, H + 0.19], [L + e + 0.04, 0, H + 0.19]], 0.16, 0.13, { col: C.limeGrey }); for (const [q, n] of [[-0.03, -1], [L + e + 0.03, 1]]) { const N = K.dir(n, 0); this.m('plain').tri(X(q, -w, H - 0.03), X(q, w, H - 0.03), X(q, 0, H + 0.24), [0, 0], [1, 0], [0.5, 1], lin(C.limeGrey), [N[0], 0, N[1]]); } }
    }
  }
  /** Balustrade from A to B: posts, rail and one of the pictures ART.baluster (stone) or ART.turned (wood). */
  rail(A, B, y0, h = 0.8, { id = ART.baluster, col = '#ffffff', postCol = C.stone, mat = 'stone', every = 2.4, posts = true, solid = 1, t = 0.12 } = {}) {
    const L = Math.hypot(B[0] - A[0], B[1] - A[1]), n = Math.max(1, Math.round(L / every)), K = this.sub(...A, (B[0] - A[0]) / L, (B[1] - A[1]) / L), w = L / n;
    K.art(id, [0, 0.01], [L, 0.01], y0 + 0.04, y0 + h, [0, 1], { count: n, col }); K.art(id, [0, -0.01], [L, -0.01], y0 + 0.04, y0 + h, [0, -1], { count: n, col }); K.block(mat, 0, L, -t / 2, t / 2, y0 + h - 0.02, y0 + h + 0.08, { col: postCol, sides: 'fbtu' });
    if (posts) for (let i = 0; i <= n; i++) { K.block(mat, i * w - t * 0.8, i * w + t * 0.8, -t * 0.8, t * 0.8, y0, y0 + h + 0.12, { col: postCol }); K.lathe(mat, i * w, 0, y0 + h + 0.12, [[t * 0.8, 0], [t * 0.95, 0.05], [t * 0.4, 0.12], [t * 0.62, 0.2], [0, 0.31]], { col: postCol, n: 8 }); }
    if (solid) K.wall(0, L, -t / 2, t / 2, y0 - 0.2, y0 + Math.max(h, 1));
  }
  /** Steps in front of a platform: the platform's edge is at v, its top at y1; they come down towards −v. Side walls (cheeks) keep you on them. */
  stairs(u0, u1, v, y1, { y0 = 0, rise = 0.16, run = 0.32, mat = 'stone', col = '#ffffff', cheek = 0.28, cheekCol = col, scroll = false } = {}) {
    const n = Math.max(1, Math.round((y1 - y0) / rise) - 1), r = (y1 - y0) / (n + 1); for (let i = 0; i < n; i++) { const a = v - (n - i) * run; this.block(mat, u0, u1, a, v, y0 + i * r, y0 + (i + 1) * r, { col, sides: 'ft' }); this.floor([[u0, a], [u1, a], [u1, a + run], [u0, a + run]], y0 + (i + 1) * r); }
    if (cheek) for (const [a, b] of [[u0 - cheek, u0], [u1, u1 + cheek]]) { const f = v - n * run - 0.1; this.panel(mat, [b, f], [b, v], [1, 0], [[0, y0], [v - f, y0], [v - f, y1 + 0.02], [v - f - 0.2, y1 + 0.02], [0.18, y0 + r + 0.06], [0, y0 + r + 0.06]], { t: b - a, col: cheekCol }); this.wall(a, b, f, v, y0 - 0.2, y1 + 0.25); if (scroll) this.sweep(mat, Array.from({ length: 9 }, (_, i) => { const t = i / 8; return [(a + b) / 2, f + 0.05 + (v - f - 0.1) * t, y0 + r + 0.05 + (y1 - y0 - r) * t + Math.sin(t * 12) * 0.05]; }), cheek * 0.7, 0.24, { col: cheekCol, size: (t) => 1.25 - 0.45 * t }); }
  }
  /** Free-standing pillar with a lantern top (trụ biểu, cột đồng trụ). w: side of the shaft, H: height without the ornament. top: 'nghe' | 'lotus' | 'phoenix' | 'gourd' | null; lantern: the picture on the four sides of the lantern box, null = a plain sunken field. */
  pillar(u, v, H, { w = 0.62, y0 = 0, mat = 'plaster', col = C.lime, trim = C.limeGrey, top = 'nghe', panel = '#7c2b1d', face = -1, solid = 1, lantern = ART.dragon } = {}) {
    const q = (a, y, b, c = col) => this.block(mat, u - a, u + a, v - a, v + a, y, b, { col: c, sides: 'lrfbtu' }), h = w / 2, L = y0 + H - w * 1.55; q(h * 1.42, y0, y0 + 0.3, trim); q(h * 1.24, y0 + 0.3, y0 + 0.52, trim); q(h, y0 + 0.52, L);
    for (const [du, dv] of [[0, -1], [0, 1], [1, 0], [-1, 0]]) { const e = h + 0.012, A = [u + du * e - dv * -h * 0.62, v + dv * e - du * h * 0.62], B = [u + du * e + dv * -h * 0.62, v + dv * e + du * h * 0.62]; if (panel) this.sheet(this.m('plain'), A, B, y0 + 0.85, L - 0.25, [du, dv], null, panel); const f = h * 1.08 + 0.012, A2 = [u + du * f + dv * h * 0.8, v + dv * f + du * h * 0.8], B2 = [u + du * f - dv * h * 0.8, v + dv * f - du * h * 0.8]; if (lantern === null) this.sheet(this.m('plain'), A2, B2, L + w * 0.3, L + w * 1.12, [du, dv], null, C.limeDark); else this.art(lantern, A2, B2, L + w * 0.3, L + w * 1.12, [du, dv]); }
    q(h * 1.35, L, L + w * 0.13, trim); q(h * 1.08, L + w * 0.13, L + w * 1.28); q(h * 1.4, L + w * 1.28, L + w * 1.42, trim); q(h * 1.12, L + w * 1.42, L + w * 1.55, trim); if (solid) this.wall(u - h * 1.2, u + h * 1.2, v - h * 1.2, v + h * 1.2, y0, y0 + H);
    const Y = y0 + H; if (top === 'nghe') this.nghe(u, v, Y, w * 0.95, { col: trim, face }); if (top === 'gourd') this.lathe(mat, u, v, Y, [[w * 0.42, 0], [w * 0.5, w * 0.3], [w * 0.2, w * 0.62], [w * 0.3, w * 0.85], [w * 0.08, w * 1.1], [0, w * 1.5]], { col: trim, n: 12 });
    if (top === 'lotus' || top === 'phoenix') { this.lathe(mat, u, v, Y, [[w * 0.3, 0], [w * 0.52, w * 0.35], [w * 0.44, w * 0.75], [w * 0.12, w * 1.12], [0, w * 1.3]], { col: trim, n: 12 }); for (let i = 0; i < 4; i++) { const a = i * Math.PI / 2 + Math.PI / 4, d = [Math.cos(a), Math.sin(a)]; this.curl(mat, [u + d[0] * w * 0.2, v + d[1] * w * 0.2, Y], d, w * (top === 'phoenix' ? 1.75 : 0.9), top === 'phoenix' ? 74 : 40, top === 'phoenix' ? -28 : 150, w * 0.16, w * 0.3, { col: trim, n: 7, tip: 0.3 }); } }
  }
  /** Small guardian lion (nghê), sitting; s = height, face: −1 looks to −v, 1 to +v. */
  nghe(u, v, y, s, { mat = 'stone', col = C.limeGrey, face = -1 } = {}) {
    const f = face, o = { col, n: 8, k: 5 }; this.blob(mat, u, v + f * -0.12 * s, y + 0.24 * s, [0.2 * s, 0.24 * s, 0.3 * s], o); this.blob(mat, u, v + f * 0.1 * s, y + 0.46 * s, [0.17 * s, 0.26 * s, 0.17 * s], o); this.blob(mat, u, v + f * 0.2 * s, y + 0.78 * s, [0.2 * s, 0.2 * s, 0.2 * s], o); this.blob(mat, u, v + f * 0.38 * s, y + 0.72 * s, [0.12 * s, 0.09 * s, 0.1 * s], o);
    for (const k of [-1, 1]) { this.lathe(mat, u + k * 0.1 * s, v + f * 0.24 * s, y, [[0.06 * s, 0], [0.05 * s, 0.42 * s]], { col, n: 6 }); this.blob(mat, u + k * 0.15 * s, v + f * 0.14 * s, y + 0.95 * s, [0.05 * s, 0.09 * s, 0.05 * s], { col, n: 6, k: 4 }); } this.curl(mat, [u, v - f * 0.36 * s, y + 0.2 * s], [0, -f], 0.7 * s, 60, 190, 0.09 * s, 0.13 * s, { col, n: 6 });
  }

  // ---------------------------------------------------------------- a timber hall
  /**
   * Timber hall on a platform, open inside: you can walk in. u0…u1 × v0…v1 = line of the outer columns; it looks to −v (use turn() for other directions).
   *   base: height of the platform, lip: how far it sticks out; H: height of the outer columns; bays: widths along u (or how many); rows: lines of columns across, 0…1
   *   front, back, left, right: 'doors', 'open', 'rail', 'lattice', a skin name for a wall (brick, laterite, plaster), null = nothing. front may be a list, one entry per bay.
   *   roof: options of roof4 + over (overhang; overU: at the two ends), h (ridge above the outer columns), or null; steps: bays with steps in front; altar: a table with offerings at the back
   *   The eaves hang lower than the top of the outer columns: about over × slope. Returns { Y: floor, top: top of the outer columns, us, vs: lines of the columns, roof }.
   */
  hall({ u0, u1, v0, v1, base = 0.45, lip = 0.8, baseMat = 'brick', baseCol = '#ffffff', kerb = C.stone, floorMat = 'terra', H = 2.9, bays = 3, rows = [0, 0.27, 0.73, 1], r = 0.16, wood = C.lim, front = 'doors', back = 'brick', left = 'brick', right = 'brick', wallT = 0.28, wallCol = '#ffffff', inside = C.lime, roof = {}, steps = null, stepMat = 'stone', stepCol = '#ffffff', altar = true, beams = true, y0 = 0 }) {
    const W = u1 - u0, D = v1 - v0, Y = y0 + base, w = Array.isArray(bays) ? bays : Array(bays).fill(1), sum = w.reduce((a, b) => a + b, 0), us = [u0]; for (const x of w) us.push(us.at(-1) + x / sum * W); const vs = rows.map(t => v0 + t * D), nb = w.length, mid = nb >> 1;
    this.block(baseMat, u0 - lip, u1 + lip, v0 - lip, v1 + lip, y0 - 0.05, Y - 0.1, { col: baseCol, sides: 'lrfb' }); this.block('stone', u0 - lip - 0.04, u1 + lip + 0.04, v0 - lip - 0.04, v1 + lip + 0.04, Y - 0.12, Y, { col: kerb, topMat: floorMat }); this.floor([[u0 - lip, v0 - lip], [u1 + lip, v0 - lip], [u1 + lip, v1 + lip], [u0 - lip, v1 + lip]], Y); if (base > 0.46) this.wall(u0 - lip, u1 + lip, v0 - lip, v1 + lip, y0 - 0.2, Y - 0.35);
    for (const b of steps ?? [mid]) if (base > 0.2) this.stairs(us[b] + 0.15, us[b + 1] - 0.15, v0 - lip, Y, { y0, mat: stepMat, col: stepCol });
    const o = roof ? { over: 1.3, h: D * 0.42, ...roof } : null, top = Y + H, two = o?.type === 'gable', ou = o ? o.overU ?? (two ? 0.3 : o.over) : 0, k0 = o ? (o.over / (D / 2 + o.over)) ** (o.curve ?? 1.12) : 0, ye = o ? top + (0.2 - k0 * o.h) / (1 - k0) : top;      // the tiles pass 20 cm over the outer columns
    const shape = o ? this.roof4(u0 - ou, u1 + ou, v0 - o.over, v1 + o.over, ye, top + o.h - ye, o) : null, roofAt = (u, v) => (shape ? shape.at(u, v) - 0.2 : top);
    this.floor([[u0, v0], [u1, v0], [u1, v1], [u0, v1]], top + 0.4);      // a ceiling nobody reaches: keeps snow, rain and the camera out of the roof
    // columns up to the roof, beams along and across
    vs.forEach((v, j) => us.forEach((u, i) => { const edge = i === 0 || i === nb || j === 0 || j === vs.length - 1; this.post(u, v, Y, Math.max(top, roofAt(u, v)), edge ? r : r * 1.2, { col: wood }); }));
    if (beams) { for (const v of vs) this.block('wood', u0, u1, v - 0.08, v + 0.08, top - 0.26, top - 0.02, { col: wood, sides: 'fbtu' }); for (const u of us) { this.block('wood', u - 0.08, u + 0.08, v0, v1, top - 0.24, top, { col: wood, sides: 'lrtu' }); if (vs.length > 3) { const a = vs[1], b = vs.at(-2), yy = Math.min(roofAt(u, a), roofAt(u, b)) - 0.35; if (yy > top + 0.4) { this.block('wood', u - 0.09, u + 0.09, a - 0.4, b + 0.4, yy - 0.28, yy, { col: wood, sides: 'lrtu' }); this.lathe('wood', u, (a + b) / 2, yy, [[0.13, 0], [0.1, Math.max(0.1, roofAt(u, (a + b) / 2) - yy)]], { col: wood, n: 8 }); } } } }
    // what closes the four sides
    const fill = (A, B, n, what, bay) => {
      if (!what || what === 'open') return; const L = Math.hypot(B[0] - A[0], B[1] - A[1]), d = [(B[0] - A[0]) / L, (B[1] - A[1]) / L], g = r * 0.8, P = (s) => [A[0] + d[0] * s, A[1] + d[1] * s], solid = () => { const p = P(g), q = P(L - g); this.wall(Math.min(p[0], q[0]) - Math.abs(n[0]) * 0.07, Math.max(p[0], q[0]) + Math.abs(n[0]) * 0.07, Math.min(p[1], q[1]) - Math.abs(n[1]) * 0.07, Math.max(p[1], q[1]) + Math.abs(n[1]) * 0.07, Y, top); };
      if (what === 'rail') { this.rail(P(g), P(L - g), Y, 0.75, { id: ART.turned, mat: 'wood', postCol: wood, posts: false, every: 1.3 }); return; }
      if (what === 'doors' || what === 'lattice') { const h = Math.min(2.35, H - 0.6); this.art(what === 'doors' ? ART.doors : ART.lattice, P(g), P(L - g), Y + 0.12, Y + h, n, { both: true, count: Math.max(1, Math.round((L - 2 * g) / (what === 'doors' ? 2.6 : 1.4))) }); this.block('wood', ...minmax(P(0), P(L), n, 0.07), Y, Y + 0.14, { col: wood }); this.block('wood', ...minmax(P(0), P(L), n, 0.07), Y + h, Y + h + 0.13, { col: wood }); if (top - 0.26 - Y - h - 0.13 > 0.15) this.art(ART.lattice, P(g), P(L - g), Y + h + 0.13, top - 0.26, n, { both: true, count: Math.max(1, Math.round(L / 0.8)) }); solid(); return; }
      this.panel(what, A, B, n, [[0, Y - 0.02], [L, Y - 0.02], [L, top], [0, top]], { t: wallT, col: wallCol, back: inside }); this.wall(...minmax(A, B, n, wallT / 2), Y, top);
    };
    for (let i = 0; i < nb; i++) { fill([us[i], v0], [us[i + 1], v0], [0, -1], Array.isArray(front) ? front[i] : front, i); fill([us[i], v1], [us[i + 1], v1], [0, 1], Array.isArray(back) ? back[i] : back, i); }
    const end = (u, s, what) => { if (two && TILE_M[what]) this.gableWall(u + s * wallT / 2, v0 - 0.05, v1 + 0.05, Y - 0.02, top + 0.2, o.h - 0.2, s, { mat: what, t: wallT, col: wallCol, back: inside, up: ou > 0.05 ? -0.16 : 0.3, step: ou > 0.05 ? 0 : 0.7, cap: ou > 0.05 ? null : C.limeGrey }); else if (what) fill([u, v0], [u, v1], [s, 0], what); }; end(u0, -1, left); end(u1, 1, right);
    if (altar) this.near(() => this.altar((us[mid] + us[mid + 1]) / 2, v1 - 1.1, Y, Math.min(2.4, us[mid + 1] - us[mid] - 0.6)));
    return { Y, top, us, vs, roof: shape };
  }

  // ---------------------------------------------------------------- furniture of temples and yards
  /** Red and gilt altar table with bowl, candles, flowers; it looks to −v. */
  altar(u, v, y, w = 2, { d = 0.8, h = 1.05 } = {}) {
    this.block('plain', u - w / 2, u + w / 2, v - d / 2, v + d / 2, y + 0.06, y + h, { col: '#6f1c13', topCol: '#8f2a1b', solid: 1 }); this.art(ART.altar, [u - w / 2, v - d / 2 - 0.012], [u + w / 2, v - d / 2 - 0.012], y + 0.06, y + h, [0, -1]); this.block('plain', u - w / 2 - 0.08, u + w / 2 + 0.08, v - d / 2 - 0.06, v + d / 2 + 0.06, y + h, y + h + 0.06, { col: '#a8742c' });
    this.lathe('plain', u, v, y + h + 0.06, [[0.11, 0], [0.17, 0.1], [0.15, 0.2], [0.17, 0.23], [0, 0.23]], { col: '#c9a24a', n: 12 }); for (let i = 0; i < 5; i++) this.block('plain', u - 0.05 + i * 0.025, u - 0.044 + i * 0.025, v - 0.003, v + 0.003, y + h + 0.26, y + h + 0.52, { col: '#9a3324' });
    for (const s of [-1, 1]) { this.lathe('plain', u + s * w * 0.3, v, y + h + 0.06, [[0.08, 0], [0.03, 0.05], [0.03, 0.22], [0.07, 0.25], [0.025, 0.25], [0.025, 0.42], [0, 0.45]], { col: '#c79a45', n: 8 }); this.lathe('plain', u + s * w * 0.42, v, y + h + 0.06, [[0.06, 0], [0.11, 0.16], [0.05, 0.3], [0.07, 0.34]], { col: '#e8edf2', n: 10 }); this.blob('plain', u + s * w * 0.42, v, y + h + 0.5, [0.14, 0.14, 0.14], { col: s > 0 ? '#e0a83a' : '#d86a8a', n: 7, k: 5 }); }
  }
  /** Stone or bronze incense burner on three legs. */
  burner(u, v, y = 0, s = 1, col = C.stoneDark) { for (let i = 0; i < 3; i++) { const a = i * 2.094 + 0.5; this.lathe('stone', u + Math.cos(a) * 0.26 * s, v + Math.sin(a) * 0.26 * s, y, [[0.07 * s, 0], [0.05 * s, 0.2 * s], [0.09 * s, 0.4 * s]], { col, n: 6 }); } this.lathe('stone', u, v, y, [[0, 0.32 * s], [0.34 * s, 0.4 * s], [0.42 * s, 0.62 * s], [0.34 * s, 0.82 * s], [0.4 * s, 0.9 * s], [0.34 * s, 0.9 * s], [0.3 * s, 0.84 * s], [0, 0.84 * s]], { col, n: 14 }); this.wall(u - 0.4 * s, u + 0.4 * s, v - 0.4 * s, v + 0.4 * s, y, y + 1.2 * s); }
  /** Stone tablet with a rounded head on a plinth, looking to −v; text = index of the words, or null. */
  stele(u, v, y = 0, { w = 0.9, h = 1.7, t = 0.2, col = C.stone, text = null } = {}) { this.block('stone', u - w * 0.75, u + w * 0.75, v - t * 1.8, v + t * 1.8, y, y + 0.32, { col: C.stoneDark }); this.panel('stone', [u - w / 2, v - t / 2], [u + w / 2, v - t / 2], [0, -1], arch(0, w, y + 0.32, y + 0.32 + h * 0.84, 'low', 8), { t, col }); if (text !== null) this.text([u - w * 0.42, v - t / 2 - 0.01], [u + w * 0.42, v - t / 2 - 0.01], y + 0.32 + h * 0.5, y + 0.32 + h * 0.5 + w * 0.105 * 1.6, [0, -1], text); this.wall(u - w * 0.6, u + w * 0.6, v - t, v + t, y, y + h); }
  /** Round well with a curb of laterite blocks. */
  well(u, v, r = 1.1, h = 0.8, { mat = 'laterite', col = '#ffffff' } = {}) { this.lathe(mat, u, v, 0, [[r * 1.12, 0], [r * 1.12, 0.12], [r, 0.12], [r, h], [r * 0.78, h], [r * 0.78, 0.2]], { col, n: 20 }); const b = circle(u, v, r * 0.79, 16); this.ground('plain', b, 0.24, '#1d2a26'); this.wall(u - r * 0.9, u + r * 0.9, v - r * 0.9, v + r * 0.9, 0, 1.2); }
  /** Flower pot or bonsai basin; plant: kind of tree (see tree()) or null. */
  pot(u, v, y = 0, s = 1, { col = '#b4ab98', plant = 'sau', size = 0.16 } = {}) { this.lathe('stone', u, v, y, [[0.2 * s, 0], [0.24 * s, 0.05 * s], [0.36 * s, 0.42 * s], [0.4 * s, 0.46 * s], [0.4 * s, 0.52 * s], [0.33 * s, 0.52 * s], [0.31 * s, 0.46 * s], [0, 0.46 * s]], { col, n: 12 }); this.wall(u - 0.3 * s, u + 0.3 * s, v - 0.3 * s, v + 0.3 * s, y, y + 0.9); if (plant) this.tree(u, v, size * s, plant, y + 0.44 * s); }
  /** Tree. kind: xacu, sau, bang, phuong, da (banyan), lim, tre (bamboo), chuoi (banana), tung (conifer). size 1 is 7 to 9 m high. foot: height of its foot (no collision when given). */
  tree(u, v, size = 1, kind = 'sau', foot = 0) { const w = this.p(u, v); this.ctx.trees.push([w[0], w[1], size, 1, kind, foot]); }
  /** A signboard hanging on or standing before something: gilt frame + words (index into the words of this place). */
  board(A, B, y0, y1, n, id, frame = true) { const e = (p, d) => [p[0] + n[0] * d, p[1] + n[1] * d]; if (frame) this.art(ART.board, e(A, 0.02), e(B, 0.02), y0, y1, n); const i = 0.06, L = Math.hypot(B[0] - A[0], B[1] - A[1]), a = [A[0] + (B[0] - A[0]) * i, A[1] + (B[1] - A[1]) * i], b = [B[0] - (B[0] - A[0]) * i, B[1] - (B[1] - A[1]) * i], h = Math.min((y1 - y0) * 0.72, L * 0.88 / 8 * 1.6), m = (y0 + y1) / 2; this.text(e(a, 0.03), e(b, 0.03), m - h / 2, m + h / 2, n, id); }
  /** Simple cross. */
  cross(u, v, y, s = 1, col = '#e9e6dc', along = 'u') { const w = 0.07 * s, a = 0.36 * s; this.box(u - w, u + w, v - w, v + w, y, y + 1.3 * s, col); if (along === 'u') this.box(u - a, u + a, v - w, v + w, y + 0.78 * s, y + 0.78 * s + 2 * w, col); else this.box(u - w, u + w, v - a, v + a, y + 0.78 * s, y + 0.78 * s + 2 * w, col); }
  /** Something to read with the E key; text = the key of the lines in facts.js. */
  info(u, v, y, label, title, text) { const w = this.p(u, v), it = { type: 'info', pos: new THREE.Vector3(w[0], y, w[1]), label, title, text }; this.ctx.world.addInteract(it); this.ctx.town.acts.push(it); }
}
const minmax = (A, B, n, t) => [Math.min(A[0], B[0]) - Math.abs(n[0]) * t, Math.max(A[0], B[0]) + Math.abs(n[0]) * t, Math.min(A[1], B[1]) - Math.abs(n[1]) * t, Math.max(A[1], B[1]) + Math.abs(n[1]) * t];
