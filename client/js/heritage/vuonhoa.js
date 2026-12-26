// Vườn hoa Sơn Tây (vườn hoa Lê Lợi) với tượng đài Ngô Quyền: a round basin with the white statue in the middle, a star of coloured paving round it,
// two paths of stone slabs to Phố Lê Lợi and to the junction, lawns with clipped hedges between them, big trees over stone paving behind.
// (0, 0) = middle of the basin; −v: the junction Lê Lợi / Phó Đức Chính, towards which the statue looks; +u: Phố Lê Lợi and the lane.
import * as THREE from 'three';
import { C, circle } from './kit.js';
import { canvas } from '../landkit.js';
import { hash, lin, Mesher } from '../townkit.js';
import { treeMaterial } from '../nature.js';
import { steelGate, eatingHouse, netting } from './phodibo.js';

export const WORDS = [['NGÔ QUYỀN', '#d9a93c', '#5c1a10'], ['PHỐ ĐI BỘ', null, '#c4222c']];

const lerp = (a, b, t) => a + (b - a) * t, clamp = (x) => Math.max(0, Math.min(1, x)), smooth = (x) => { const t = clamp(x); return t * t * (3 - 2 * t); }, bump = (x, w) => Math.exp(-(x * x) / (w * w)), TAU = Math.PI * 2;
/** Soft noise between 0 and 1, the same for all players. */
export const noise = (x, y, k = 0) => { const i = Math.floor(x), j = Math.floor(y), f = smooth(x - i), g = smooth(y - j); return lerp(lerp(hash(i, j, k), hash(i + 1, j, k), f), lerp(hash(i, j + 1, k), hash(i + 1, j + 1, k), f), g); };

// ------------------------------------------------------------------ three skins of this place, painted by code: stone slabs (4 m), polished granite (1 m), clipped leaves (0.8 m)
const tiling = (t, k) => { t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(k, k); return t; };
const PAINT = {
  slab: () => new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.82, polygonOffset: true, polygonOffsetFactor: -1.4, polygonOffsetUnits: -1.4, name: 'gardenSlabs', map: tiling(canvas(512, 512, (g, w) => {
    g.fillStyle = '#8f8e88'; g.fillRect(0, 0, w, w); const H = 64, L = 128;
    for (let r = 0; r < 8; r++) for (let c = 0; c < 4; c++) for (const o of [0, -w]) {      // slabs of 1 × 0.5 m, every one a little different, with pale veins
      const x = (c * L + (r % 2) * L / 2) % w + o, y = r * H, k = hash(r, c, 1), b = 186 + k * 34, t = hash(r, c, 2) * 9; g.fillStyle = `rgb(${b + t - 3 | 0},${b | 0},${b - t + 3 | 0})`; g.fillRect(x + 1, y + 1, L - 2, H - 2); g.save(); g.beginPath(); g.rect(x + 1, y + 1, L - 2, H - 2); g.clip();
      for (let i = 0; i < 5; i++) { const q = hash(r * 9 + c, i, 3), a = hash(r, c * 7 + i, 4); g.strokeStyle = q < 0.5 ? 'rgba(255,255,255,0.28)' : 'rgba(96,100,106,0.16)'; g.lineWidth = 1 + q * 5; g.beginPath(); g.moveTo(x + a * L * 1.4 - 30, y); g.quadraticCurveTo(x + a * L * 1.4, y + H * 0.5, x + a * L * 1.4 + 26, y + H); g.stroke(); }
      g.restore(); }
    for (let i = 0; i < 500; i++) { g.fillStyle = `rgba(70,68,60,${0.03 + hash(i, 5) * 0.07})`; g.beginPath(); g.ellipse(hash(i, 6) * w, hash(i, 7) * w, 2 + hash(i, 8) * 12, 2 + hash(i, 9) * 7, 0, 0, 7); g.fill(); }
  }), 0.25) }),
  granit: () => new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.28, metalness: 0.02, name: 'gardenGranite', map: tiling(canvas(256, 256, (g, w) => {
    g.fillStyle = '#cfcdca'; g.fillRect(0, 0, w, w); for (let i = 0; i < 5200; i++) { const k = hash(i, 11); g.fillStyle = k < 0.45 ? 'rgba(60,56,56,0.30)' : k < 0.8 ? 'rgba(255,250,244,0.34)' : 'rgba(150,120,110,0.34)'; const r = 0.6 + hash(i, 12) * 1.5; g.fillRect(hash(i, 13) * w, hash(i, 14) * w, r, r); }
  }), 1) }),
  leaf: () => new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.9, name: 'gardenLeaves', map: tiling(canvas(256, 256, (g, w) => {
    g.fillStyle = '#6d7a4e'; g.fillRect(0, 0, w, w);
    for (let i = 0; i < 1500; i++) { const k = 0.45 + 0.55 * (i / 1500) + (hash(i, 21) - 0.5) * 0.2, x = hash(i, 22) * w, y = hash(i, 23) * w, h = hash(i, 24); g.fillStyle = `rgb(${(196 + h * 40) * k | 0},${(222 + h * 20) * k | 0},${(130 + h * 26) * k | 0})`; for (const ox of [0, w, -w]) for (const oy of [0, w, -w]) if (x + ox > -9 && x + ox < w + 9 && y + oy > -9 && y + oy < w + 9) { g.beginPath(); g.ellipse(x + ox, y + oy, 7, 3.4, hash(i, 25) * 3.14, 0, 7); g.fill(); } }
  }), 1.25) }),
};
const MADE = {}, own = (name) => MADE[name] ||= PAINT[name]();
/** Runs build(K) with the skins slab, granit and leaf (and any others given in `more`: name → material) beside those of the kit, then puts their meshes into the world. */
export function withSkins(K, more, fn) {
  const names = [...Object.keys(PAINT), ...Object.keys(more)], S = K.S, G = new THREE.Group(), mats = (n) => more[n] || own(n); for (const L of [S.skin, S.near]) for (const n of names) L[n] = new Mesher();
  fn(G); for (const [L, root] of [[S.skin, K.ctx.root], [S.near, G]]) for (const n of names) { const m = L[n]; delete L[n]; if (m.p.length) root.add(m.build(mats(n), { cast: n !== 'slab' })); }
  if (G.children.length) { const [x, z] = K.p(0, 0); K.ctx.root.add(G); (K.ctx.town.close ||= []).push({ g: G, x, z, r: 130 }); }
}
/** One shape in many places: at = [u, v, y, size, turn, colour, stretch in height]. */
export function many(K, root, geo, mat, at, { cast = true } = {}) {
  const im = new THREE.InstancedMesh(geo, mat, at.length), m = new THREE.Matrix4(), q = new THREE.Quaternion(), e = new THREE.Euler(), c = new THREE.Color(); at.forEach(([u, v, y, s = 1, a = 0, col = [1, 1, 1], h = 1], i) => { const [x, z] = K.p(u, v); m.compose(new THREE.Vector3(x, y, z), q.setFromEuler(e.set(0, a, 0)), new THREE.Vector3(s, s * h, s)); im.setMatrixAt(i, m); im.setColorAt(i, c.setRGB(...col)); });
  im.computeBoundingSphere(); im.castShadow = cast; im.receiveShadow = true; root.add(im); return im;
}
/** Paving whose slabs run in the direction dir = [du, dv]. */
export function paved(K, mat, pts, y, col = [1, 1, 1], { dir = [1, 0], holes = [], tile = 1 } = {}) {
  const m = K.m(mat), l = Math.hypot(...dir), a = dir[0] / l, b = dir[1] / l, all = [...pts, ...holes.flat()], V = (r) => r.map(p => new THREE.Vector2(p[0], p[1])), U = ([u, v]) => [(u * a + v * b) / tile, (v * a - u * b) / tile], c = lin(col);
  for (const t of THREE.ShapeUtils.triangulateShape(V(pts), holes.map(V))) m.tri(...t.map(i => K.X(...all[i], y)), ...t.map(i => U(all[i])), c, [0, 1, 0]);
}
/** A body with one and the same section all along: sec = [[across, height], …] going round clockwise seen from its end; it lies on 0…L of the kit's u. */
export function extrude(K, mat, sec, L, col) {
  const m = K.m(mat), c = lin(col); let area = 0; sec.forEach((p, i) => { const q = sec[(i + 1) % sec.length]; area += p[0] * q[1] - q[0] * p[1]; }); const s = area > 0 ? 1 : -1; let along = 0;
  sec.forEach((p, i) => { const q = sec[(i + 1) % sec.length], l = Math.hypot(q[0] - p[0], q[1] - p[1]), n = [(q[1] - p[1]) / l * s, -(q[0] - p[0]) / l * s], N = K.dir(0, n[0]); if (p[1] < 0.02 && q[1] < 0.02) return; m.quad(K.X(0, p[0], p[1]), K.X(L, p[0], p[1]), K.X(L, q[0], q[1]), K.X(0, q[0], q[1]), [0, along, L, along + l], c, [N[0], n[1], N[1]]); along += l; });
  for (const [u, n] of [[0, -1], [L, 1]]) { const N = K.dir(n, 0); for (const t of THREE.ShapeUtils.triangulateShape(sec.map(p => new THREE.Vector2(...p)), [])) m.tri(...t.map(i => K.X(u, ...sec[i])), ...t.map(i => sec[i]), c, [N[0], 0, N[1]]); }
}

// ------------------------------------------------------------------ outlines
/** Corners cut round: r = radius (a number or one for each corner). */
const round = (pts, r, n = 3) => pts.flatMap((p, i) => { const a = pts[(i + pts.length - 1) % pts.length], b = pts[(i + 1) % pts.length], k = Array.isArray(r) ? r[i] : r, da = Math.hypot(a[0] - p[0], a[1] - p[1]), db = Math.hypot(b[0] - p[0], b[1] - p[1]), A = [lerp(p[0], a[0], Math.min(0.48, k / da)), lerp(p[1], a[1], Math.min(0.48, k / da))], B = [lerp(p[0], b[0], Math.min(0.48, k / db)), lerp(p[1], b[1], Math.min(0.48, k / db))]; return Array.from({ length: n + 1 }, (_, j) => { const t = j / n, s = 1 - t; return [s * s * A[0] + 2 * s * t * p[0] + t * t * B[0], s * s * A[1] + 2 * s * t * p[1] + t * t * B[1]]; }); });
/** The same outline d metres further in. */
const inset = (pts, d) => { let a = 0; pts.forEach((p, i) => { const q = pts[(i + 1) % pts.length]; a += p[0] * q[1] - q[0] * p[1]; }); const s = a > 0 ? 1 : -1; return pts.map((p, i) => { const o = pts[(i + pts.length - 1) % pts.length], q = pts[(i + 1) % pts.length], n = [[o, p], [p, q]].map(([e, f]) => { const l = Math.hypot(f[0] - e[0], f[1] - e[1]) || 1; return [-(f[1] - e[1]) / l * s, (f[0] - e[0]) / l * s]; }), m = [n[0][0] + n[1][0], n[0][1] + n[1][1]], l = Math.hypot(...m) || 1, k = d / Math.max(0.5, l / 2); return [p[0] + m[0] / l * k, p[1] + m[1] / l * k]; }); };
const closed = (p) => [...p, p[0]];
/** Points every `step` metres along a path. */
const spaced = (path, step, off = 0) => { const o = []; let next = off, acc = 0; for (let i = 0; i < path.length - 1; i++) { const a = path[i], b = path[i + 1], L = Math.hypot(b[0] - a[0], b[1] - a[1]); for (; next <= acc + L; next += step) { const t = (next - acc) / L; o.push([lerp(a[0], b[0], t), lerp(a[1], b[1], t), (b[0] - a[0]) / L, (b[1] - a[1]) / L]); } acc += L; } return o; };
const part = (path, a, b) => { const n = path.length - 1; return path.slice(Math.round(a * n), Math.round(b * n) + 1); };

// ------------------------------------------------------------------ garden things
/** Clipped hedge along a path, w wide and h high, with a slightly uneven surface. */
function hedge(K, path, w, h, col, { y = 0, solid = true, step = 1.6 } = {}) {
  const P = spaced(path, step); if (P.length < 3) return; const c = lin(col), n = P.length - 1, sec = [[-0.5, 0], [-0.5, 0.62], [-0.34, 0.97], [0.34, 1], [0.5, 0.62], [0.5, 0]];
  K.m('leaf').grid((s, t) => { const i = Math.round(t * n), [u, v, a, b] = P[i], [q, z] = sec[Math.round(s * 5)], k = 1 + (noise(u * 1.1 + q * 3, v * 1.1 + z * 2, 5) - 0.5) * 0.3 * z, e = i === 0 || i === n ? 0.7 : 1; return K.X(u - b * q * w * k * e, v + a * q * w * k * e, y + z * h * (0.93 + 0.14 * noise(u * 0.9, v * 0.9, 6)) * e); }, 5, n, { face: [0, 1, 0], uv: (s, t) => [s * (w + 1.6 * h), t * n * step], col: (s, t) => { const z = sec[Math.round(s * 5)][1], k = (0.5 + 0.5 * z) * (0.86 + 0.28 * noise(t * n * 0.5, s * 2, 7)); return [c[0] * k, c[1] * k, c[2] * k]; } });
  if (solid) for (let i = 0; i < n; i += 2) { const a = P[i], b = P[Math.min(n, i + 2)], L = Math.hypot(b[0] - a[0], b[1] - a[1]); if (L > 0.1) K.sub(a[0], a[1], (b[0] - a[0]) / L, (b[1] - a[1]) / L).wall(0, L, -w * 0.42, w * 0.42, 0, 0.9); }
}
/** Low planting that covers the ground: a bumpy skin of leaves. */
function cover(K, at, nu, nv, h, y, col, seed) { const c = lin(col); K.m('leaf').grid((s, t) => { const [u, v] = at(s, t), e = smooth(Math.min(s, 1 - s, t, 1 - t) * 14); return K.X(u, v, y + h * e * (0.62 + 0.76 * noise(u * 1.7, v * 1.7, seed))); }, nu, nv, { face: [0, 1, 0], uv: (s, t) => at(s, t), col: (s, t) => { const [u, v] = at(s, t), k = 0.5 + 0.75 * noise(u * 1.7, v * 1.7, seed); return [c[0] * k, c[1] * k, c[2] * k * 0.95]; } }); }
const GREY = '#a3a7a9', PALE = '#d9d8d4';
/** Long low block of grey stone with a moulded top. */
function stoneBlock(K, L = 4) { const w = 0.25; extrude(K, 'granit', [[-w, 0], [-w, 0.42], [-w - 0.035, 0.43], [-w - 0.035, 0.52], [w + 0.035, 0.52], [w + 0.035, 0.43], [w, 0.42], [w, 0]], L, GREY); K.near(() => { for (let u = 1; u < L - 0.5; u++) for (const [v, n] of [[-w - 0.004, -1], [w + 0.004, 1]]) K.sheet(K.m('plain'), [u - 0.012, v], [u + 0.012, v], 0, 0.42, [0, n], null, '#4e5254'); }); K.wall(0, L, -w, w, 0, 0.52); }
/** Short bollard, turned like a spool: broad foot, waist, broad head. */
const bollard = (K, u, v) => { K.lathe('granit', u, v, 0, [[0.24, 0], [0.24, 0.07], [0.165, 0.15], [0.155, 0.32], [0.22, 0.42], [0.22, 0.53], [0, 0.55]], { col: '#8d9193', n: 7 }); K.wall(u - 0.19, u + 0.19, v - 0.19, v + 0.19, 0, 0.9); };
/** Stone bench: a slab on two legs. */
function bench(K, u, v, a) { const B = K.sub(u, v, Math.cos(a), Math.sin(a)); B.block('granit', -0.75, 0.75, -0.21, 0.21, 0.38, 0.47, { col: PALE, sides: 'lrfbtu' }); for (const s of [-1, 1]) B.block('granit', s * 0.5 - 0.06, s * 0.5 + 0.06, -0.17, 0.17, 0, 0.38, { col: '#c4c3bf', sides: 'lrfb' }); B.wall(-0.75, 0.75, -0.2, 0.2, 0, 0.47); }
/** A low dome of red and yellow flowers; at(s, t) gives its points. */
const flowers = (K, fn, nu, nv, seed) => K.m('leaf').grid(fn, nu, nv, { face: [0, 1, 0], uv: (s, t) => [s * 2.2, t * 1.4], col: (s, t) => { const h = hash(Math.round(s * nu), Math.round(t * nv), seed); return h < 0.2 ? [0.18, 0.34, 0.1] : h < 0.62 ? [2.1, 1.25, 0.05] : [1.9, 0.12, 0.06]; } });
/** White tub on a foot, full of flowers. */
function tub(K, u, v, s = 1) { K.lathe('plain', u, v, 0, [[0.36, 0], [0.34, 0.06], [0.2, 0.12], [0.17, 0.42], [0.3, 0.56], [0.62, 0.78], [0.7, 0.9], [0.66, 0.93], [0.5, 0.88]].map(p => p.map(x => x * s)), { col: '#eeeeea', n: 9 }); flowers(K, (a, b) => { const q = b * 0.68 * s, w = a * TAU; return K.X(u + Math.cos(w) * q, v + Math.sin(w) * q, (0.86 + 0.24 * Math.sqrt(1 - b * b * 0.96)) * s + 0.05 * (hash(a * 14, b * 5, 3) - 0.5)); }, 12, 4, u); K.wall(u - 0.5 * s, u + 0.5 * s, v - 0.5 * s, v + 0.5 * s, 0, 1.1); }
/** White arch lying low over the ground with flowers on its back. */
function flowerArch(K, u, v, a) { const B = K.sub(u, v, Math.cos(a), Math.sin(a)), H = (t) => 0.62 * Math.sin(Math.PI * t) ** 0.8, n = 9; B.sweep('plain', Array.from({ length: n + 1 }, (_, i) => [lerp(-1.7, 1.7, i / n), -0.34, H(i / n)]), 0.1, 0.17, { col: '#f1f0ec' }); flowers(B, (s, t) => B.X(lerp(-1.5, 1.5, s), lerp(-0.28, 0.42, t), Math.max(0.03, H(lerp(0.06, 0.94, s)) * (1 - t * t * 0.7) + 0.13 + 0.07 * hash(s * 16, t * 4, 2))), 14, 3, u + 3); B.wall(-1.6, 1.6, -0.35, 0.35, 0, 0.8); }
/** Lamp post with four white globes (they shine at night like the street lamps); globes go into the mesher `glow`. */
function globeLamp(K, glow, u, v, y = 0) {
  K.glow(u, v, y + 3.6, { halo: 1.8 });
  K.lathe('plain', u, v, y, [[0.17, 0], [0.16, 0.14], [0.07, 0.42], [0.045, 3.3], [0.08, 3.36], [0.03, 3.72]], { col: '#4b5a55', n: 6 }); K.wall(u - 0.1, u + 0.1, v - 0.1, v + 0.1, 0, 3);
  for (let i = 0; i < 4; i++) { const a = i * TAU / 3 + 0.4, r = i < 3 ? 0.42 : 0, U = u + Math.cos(a) * r, V = v + Math.sin(a) * r, Y = y + (i < 3 ? 3.44 : 3.9), c = K.X(U, V, Y); if (i < 3) K.tube('plain', [[u, v, y + 3.1], [u + Math.cos(a) * 0.26, v + Math.sin(a) * 0.26, y + 3.08], [U, V, y + 3.3]], 0.02, { col: '#4b5a55', n: 3 }); glow.grid((s, t) => { const p = s * TAU, q = Math.PI * (t - 0.5); return [c[0] + Math.cos(p) * Math.cos(q) * 0.16, c[1] + Math.sin(q) * 0.16, c[2] + Math.sin(p) * Math.cos(q) * 0.16]; }, 6, 4, { from: c }); }
}
/** The lamp in the shape of a weeping willow: a tall pole, three green drums, thin arching wires. */
function willowLamp(K, u, v, y, H) {
  K.glow(u, v, y + H - 0.4, { halo: 2.4 });
  K.lathe('plain', u, v, y, [[0.2, 0], [0.2, 0.3], [0.1, 0.36], [0.075, H]], { col: '#a9b0ae', n: 10 }); K.wall(u - 0.2, u + 0.2, v - 0.2, v + 0.2, 0, 4); const c = lin('#c9d2c8'), m = K.m('plain');
  [[0, 0.66], [1.1, 0.47], [2.15, 0.31]].forEach(([d, r], j) => K.lathe('plain', u, v, y + H - 1 + d, [[0.08, -0.08], [r, 0], [r * 1.06, 0.5 - j * 0.08], [0.06, 0.62 - j * 0.08]], { col: '#3f8f63', n: 11 }));
  for (let i = 0; i < 36; i++) {      // flat strips seen from both sides
    const j = i % 3, a = i * TAU / 36 + j * 0.05, R = [3.3, 2.7, 1.9][j] * (0.92 + hash(i, 31) * 0.16), y0 = y + H - 0.6 + j * 1.08, up = [0.95, 0.9, 0.8][j], dn = [2.1, 2.3, 2.1][j], at = (t) => [u + Math.cos(a) * R * t, v + Math.sin(a) * R * t, y0 + up * Math.sin(Math.min(1, t * 1.7) * Math.PI / 2) - dn * Math.max(0, t - 0.35) ** 2 / 0.42], w = 0.032, n = 4, du = -Math.sin(a) * w, dv = Math.cos(a) * w;
    for (let k = 0; k < n; k++) { const p = at(k / n), q = at((k + 1) / n), A = K.X(p[0] - du, p[1] - dv, p[2]), B = K.X(q[0] - du, q[1] - dv, q[2]), D = K.X(q[0] + du, q[1] + dv, q[2]), E = K.X(p[0] + du, p[1] + dv, p[2]); m.quad(A, B, D, E, null, c, [0, 1, 0]); m.quad(A, B, D, E, null, c, [0, -1, 0]); }
  }
}

// ------------------------------------------------------------------ fan palm (cọ): one shape for all of them
let PALM = null;
function palmGeometry() {
  if (PALM) return PALM; const m = new Mesher(), bark = [0.62, 0.12], skin = [0.86, 0.12], H = 4.6, tri = (a, b, c, uv, col, n) => { for (const p of [a, b, c]) m.vert(p, n, uv, col); };
  for (let i = 0; i < 7; i++) for (let j = 0; j < 4; j++) { const R = (q) => 0.17 - 0.05 * Math.min(1, q * 1.5) + (q > 0.7 ? (q - 0.7) * 0.25 : 0), P = (a, q) => [Math.cos(a) * R(q), q * H, Math.sin(a) * R(q)], a = i * TAU / 7, b = a + TAU / 7, q = j / 4, r = q + 0.25, k = 0.85 + 0.3 * hash(i, j, 41), N = [Math.cos(a), 0, Math.sin(a)], c = [0.2 * k, 0.165 * k, 0.13 * k]; tri(P(a, q), P(b, r), P(b, q), bark, c, N); tri(P(a, q), P(a, r), P(b, r), bark, c, N); }
  for (let i = 0; i < 24; i++) {
    const a = i * 2.39996, e = lerp(1.25, -0.8, (i + 0.5) / 24), l = 1.0 + 0.25 * hash(i, 42), o = [0, H - 0.05 - i * 0.012, 0], d = [Math.cos(a) * Math.cos(e), Math.sin(e), Math.sin(a) * Math.cos(e)], hub = o.map((x, k) => x + d[k] * l), side = [-Math.sin(a), 0, Math.cos(a)], up = [-Math.cos(a) * Math.sin(e), Math.cos(e), -Math.sin(a) * Math.sin(e)], g = 0.62 + 0.38 * clamp(e + 0.55) + 0.12 * hash(i, 43), dry = i > 22, col = dry ? [0.3, 0.2, 0.1] : [0.062 * g, 0.128 * g, 0.044 * g], dark = col.map(x => x * 0.62);
    for (const s of [-1, 1]) tri(o, [o[0] + side[0] * 0.03 * s, o[1] - 0.03, o[2] + side[2] * 0.03 * s], hub, skin, dark, up);      // stalk
    const n = 11, R = 1.17 + 0.2 * hash(i, 44), F = (k) => { const w = (k / n - 0.5) * 4.5, f = Math.cos(w), h = Math.sin(w), sag = -0.62 * (0.5 - 0.3 * f); return hub.map((x, j) => x + (d[j] * f + side[j] * h) * R * (0.8 + 0.2 * f) + (j === 1 ? sag * R : 0)); }, M = (k) => { const w = (k / n - 0.5) * 4.5, f = Math.cos(w) * 0.62 * R, h = Math.sin(w) * 0.62 * R; return hub.map((x, j) => x + d[j] * f + side[j] * h + up[j] * (k % 2 ? 0.035 : -0.035) - (j === 1 ? 0.04 : 0)); };
    for (let k = 0; k < n; k++) { const c = k % 2 ? col : dark.map((x, j) => lerp(x, col[j], 0.5)); tri(hub, M(k), M(k + 1), skin, c, up); tri(M(k), F(k + 0.5), M(k + 1), skin, c, up); }      // blades with free tips that hang a little
  }
  PALM = new THREE.BufferGeometry(); for (const [n, l, k] of [['position', m.p, 3], ['normal', m.n, 3], ['uv', m.u, 2], ['color', m.c, 3]]) PALM.setAttribute(n, new THREE.Float32BufferAttribute(l, k)); PALM.computeBoundingSphere(); return PALM;
}

// ------------------------------------------------------------------ the statue
/** Smooth curve through rows [y, a, b, …], sorted by y. */
const curve = (T) => (y) => { let i = 0; while (i < T.length - 2 && T[i + 1][0] < y) i++; const p = T[Math.max(0, i - 1)], a = T[i], b = T[i + 1], q = T[Math.min(T.length - 1, i + 2)], h = b[0] - a[0], t = clamp((y - a[0]) / h); return a.slice(1).map((v, k) => { const j = k + 1, m0 = (b[j] - p[j]) / (b[0] - p[0]) * h, m1 = (q[j] - a[j]) / (q[0] - a[0]) * h, t2 = t * t, t3 = t2 * t; return v * (2 * t3 - 3 * t2 + 1) + m0 * (t3 - 2 * t2 + t) + b[j] * (3 * t2 - 2 * t3) + m1 * (t3 - t2); }); };
/** Cloth: round ridges with sharp valleys between them, −1 … 1. */
const cloth = (x) => 2 * Math.abs(Math.sin(x / 2)) ** 0.75 - 1;

/** Ngô Quyền, white, about 3.65 m with the rock under his feet: X = to the right of who looks at him, Z = towards that person (−v), Y = up. Only shapes of cloth, a hinted face. */
function statue(K, y0) {
  const m = K.m('plain'), W = [0.93, 0.94, 0.95], X = (x, y, z) => K.X(x, -z, y0 + y), tint = (k) => W.map(v => v * k), mid = K.X(0, 0, y0 + 1.87);
  // rock under his feet, shaped like a wave
  m.grid((s, t) => { const a = s * TAU + Math.PI, r = [0.76, 0.74, 0.62, 0.6, 0.5, 0][Math.round(t * 5)], y = [0, 0.24, 0.36, 0.6, 0.71, 0.73][Math.round(t * 5)], n = (noise(Math.cos(a) * 2.2 + 5, Math.sin(a) * 2.2 + y * 5 + 5, 3) - 0.5) * 0.42 + 0.06 * cloth(a * 5 + y * 8), q = r * (1 + n * (t < 0.95 ? 1 : 0)); return X(Math.sin(a) * q, y + (t > 0.05 && t < 0.9 ? 0.05 * Math.sin(a * 5) : 0), Math.cos(a) * q * 0.9); }, 34, 5, { from: X(0, 0.1, 0), col: (s, t) => tint(0.72 + 0.22 * hash(Math.round(s * 34) % 34, Math.round(t * 5), 6)) });
  y0 += 0.17;      // he stands on the rock
  // robe: half axes to the left and right, to the front and back, shift of the middle
  const R = curve([[0.42, 0.37, 0.43, 0.42, 0.36, 0.04], [0.85, 0.33, 0.38, 0.38, 0.33, 0.04], [1.35, 0.33, 0.35, 0.35, 0.32, 0.02], [1.75, 0.35, 0.35, 0.32, 0.31, 0.01], [1.98, 0.32, 0.33, 0.28, 0.27, 0], [2.22, 0.36, 0.37, 0.31, 0.27, 0], [2.46, 0.41, 0.42, 0.31, 0.26, 0], [2.62, 0.42, 0.42, 0.26, 0.24, 0], [2.74, 0.28, 0.28, 0.2, 0.2, 0], [2.83, 0.15, 0.15, 0.145, 0.15, 0.01], [3.0, 0.112, 0.112, 0.115, 0.12, 0.02]]);
  const fold = (a, y) => { const low = smooth((2.0 - y) / 1.3), up = smooth((y - 2.0) / 0.12) * smooth((2.74 - y) / 0.12); return low * (0.7 * cloth(8 * a + 0.9 * Math.sin(2 * a) + y * 0.5) + 0.3 * cloth(17 * a + 1.3 - y * 0.8)) * 0.078 + up * 0.03 * cloth(Math.abs(a - 0.1) * 5 + y * 15); };
  const body = (a, y, d = 0) => { const [l, r, f, b, c] = R(y), sn = Math.sin(a), cs = Math.cos(a), k = 1 + (fold(a, y) + d) / 0.42; return [c + sn * (sn < 0 ? l : r) * k, y, cs * (cs > 0 ? f : b) * k]; };
  const ao = (a, y) => 0.7 + 0.3 * smooth(0.5 + fold(a, y) / 0.1) - 0.1 * smooth((0.75 - y) / 0.4);
  m.grid((s, t) => X(...body(s * TAU + Math.PI, lerp(0.42, 3.0, t))), 50, 22, { from: mid, col: (s, t) => tint(ao(s * TAU + Math.PI, lerp(0.42, 3.0, t))) });
  // front panel that hangs from the belt, belt, two ribbons
  m.grid((s, t) => { const a = lerp(-0.5, 0.42, s) * (1 + 0.25 * (1 - t)), y = lerp(0.62 + 0.1 * Math.abs(s - 0.5), 1.97, t), e = Math.min(1, Math.min(s, 1 - s) * 9); return X(...body(a, y, 0.01 + 0.035 * e + 0.022 * cloth(s * 16 + t * 1.5) * (1 - t * 0.6))); }, 15, 9, { from: mid, col: (s) => tint(0.84 + 0.14 * smooth(0.5 + cloth(s * 16) / 2)) });
  m.grid((s, t) => X(...body(s * TAU + Math.PI, lerp(1.9, 2.07, t), 0.012 + 0.045 * Math.sin(Math.PI * t) ** 0.5)), 28, 3, { from: X(0, 1.98, 0), col: tint(0.92) });
  for (const [a, l] of [[-0.62, 0.85], [-0.48, 0.7]]) K.tube('plain', Array.from({ length: 6 }, (_, i) => { const p = body(a - i * 0.012, 1.95 - l * i / 5, 0.07); return [p[0], -p[2], y0 + p[1]]; }), 0.03, { col: tint(0.95), n: 5, size: (t) => 0.7 + 0.7 * t });
  // collar: two crossing borders of the robe
  for (const s of [-1, 1]) K.tube('plain', Array.from({ length: 9 }, (_, i) => { const t = i / 8, p = body(s * lerp(0.95, -0.38, t ** 0.8), lerp(2.82, 2.1, t), 0.022 + (s > 0 ? 0.014 : 0)); return [p[0], -p[2], y0 + p[1]]; }), 0.028, { col: tint(0.98), n: 6, size: () => 1 });
  // cloak: from the shoulders down the back; on his left (right in the picture) the wind lifts it like a sail
  const Lx = curve([[0.6, 0.4], [1.0, 0.41], [1.35, 0.46], [1.62, 0.58], [1.85, 0.57], [2.1, 0.54], [2.5, 0.52], [2.78, 0.34]]), Rx = curve([[0.6, 0.52], [0.8, 0.68], [1.1, 0.8], [1.35, 0.76], [1.6, 0.64], [1.82, 0.76], [2.12, 1.0], [2.28, 0.92], [2.52, 0.64], [2.78, 0.34]]), Bz = curve([[0.6, 0.46], [1.2, 0.43], [1.8, 0.4], [2.4, 0.36], [2.78, 0.24]]);
  const cloak = (s, t, d) => { const a = lerp(4.36, 1.02, s), sn = Math.sin(a), cs = Math.cos(a), top = 2.8 - 0.17 * Math.abs(sn), hem = 0.66 + 0.05 * Math.sin(s * 9) + 0.16 * smooth((s - 0.75) * 4), y = lerp(top, hem, t), q = d + (0.014 + 0.066 * t) * cloth(s * 46 + Math.sin(t * 3 + s * 4) * 0.8) * (0.55 + 0.45 * smooth(t * 3)), r = (sn < 0 ? Lx(y)[0] : Rx(y)[0]) + q; return [sn * r, y + 0.02 * Math.cos(s * 30) * t, cs < 0 ? cs * (Bz(y)[0] + q) : cs * (0.42 + 0.2 * Math.sin(Math.PI * t)) + 0.05]; };
  const shade = (s, t) => tint(0.7 + 0.28 * smooth(0.5 + cloth(s * 46 + Math.sin(t * 3 + s * 4) * 0.8) / 2));
  m.grid((s, t) => X(...cloak(s, t, 0)), 40, 12, { from: mid, col: shade }); { const back = (s, t) => X(...cloak(s, t, -0.03)); m.grid((s, t) => back(1 - s, t), 40, 12, { col: (s, t) => shade(1 - s, t).map(v => v * 0.86), face: null, from: null }); }
  const edge = (fn, n, r) => K.tube('plain', Array.from({ length: n + 1 }, (_, i) => { const p = fn(i / n); return [p[0], -p[2], y0 + p[1]]; }), r, { col: tint(0.97), n: 4, size: () => 1 }); edge((t) => cloak(1, t, -0.015), 14, 0.028); edge((t) => cloak(0, t, -0.015), 10, 0.024); edge((t) => cloak(t, 1, -0.015), 30, 0.024);
  { const at = (a, q, d) => { const f = smooth(Math.cos(a) * 1.4), r = (0.055 + 0.014 * cloth(a * 9 + q * 2)) * (1 - 0.93 * f); return [Math.sin(a) * (0.27 + Math.cos(q) * r * 1.5 + d), 2.8 - 0.06 * Math.abs(Math.sin(a)) - 0.12 * f + Math.sin(q) * r * 0.85, Math.cos(a) * (0.17 + 0.02 * f + Math.cos(q) * r * 1.3 + d)]; }; m.grid((s, t) => X(...at(s * TAU + Math.PI, t * TAU, 0)), 26, 5, { col: (s, t) => tint(0.8 + 0.16 * smooth(0.5 + cloth(s * TAU * 9 + t * 12) / 2)), face: null, from: null }); }      // the roll of cloth round the shoulders
  // arms: wide sleeves, both hands on the hilt
  const sleeve = (P, r, droop) => { const V = (p) => new THREE.Vector3(...p), path = new THREE.CatmullRomCurve3(P.map(V)), rad = curve(r), up = V([0, 1, 0]), wave = (s, t) => cloth(t * 27 + Math.sin(s * TAU + 0.6) * 2.4) * Math.sin(Math.PI * clamp(t * 0.9 + 0.08)); m.grid((s, t) => { const c = path.getPoint(t), T = path.getTangent(t), N = up.clone().addScaledVector(T, -up.dot(T)).normalize(), S = N.clone().cross(T), a = s * TAU, h = Math.cos(a), q = rad(t)[0] * (1 + 0.17 * wave(s, t)), p = c.addScaledVector(N, h * q).addScaledVector(S, Math.sin(a) * q); p.y -= Math.max(0, -h) ** 3 * droop * smooth((t - 0.42) / 0.4) * (1 - smooth((t - 0.9) / 0.1)) ; return X(p.x, p.y, p.z); }, 13, 17, { from: X(...path.getPoint(0.5).toArray()), col: (s, t) => tint(0.72 + 0.26 * smooth(0.5 + wave(s, t) / 2)) }); };
  sleeve([[-0.32, 2.62, 0], [-0.48, 2.5, 0.03], [-0.53, 2.28, 0.13], [-0.33, 2.12, 0.35], [-0.09, 2.09, 0.49]], [[0, 0.11], [0.2, 0.125], [0.5, 0.115], [0.8, 0.1], [0.95, 0.09], [1, 0.065]], 0.18);
  sleeve([[0.32, 2.62, 0], [0.44, 2.5, 0.1], [0.42, 2.32, 0.24], [0.27, 2.13, 0.39], [0.08, 1.99, 0.49]], [[0, 0.12], [0.2, 0.15], [0.42, 0.155], [0.5, 0.09], [0.8, 0.076], [0.95, 0.07], [1, 0.06]], 0.05);
  const lump = (x, y, z, r, k = 1) => K.blob('plain', x, -z, y0 + y, r, { col: tint(k), n: 8, k: 5 }); lump(-0.045, 2.09, 0.51, [0.085, 0.06, 0.075]); lump(0.045, 1.99, 0.51, [0.085, 0.06, 0.075]);
  for (const [y, s] of [[2.09, 1], [1.99, -1]]) for (let i = 0; i < 4; i++) K.tube('plain', [[s * -0.05, -0.575, y0 + y + 0.04 - i * 0.027], [0, -0.6, y0 + y + 0.04 - i * 0.027], [s * 0.05, -0.575, y0 + y + 0.035 - i * 0.027]], 0.016, { col: tint(0.98), n: 4, size: () => 1 });
  // sword, upright, its point on the rock
  K.lathe('plain', 0, -0.54, y0, [[0.02, 1.9], [0.028, 1.92], [0.028, 2.17], [0.05, 2.19], [0.05, 2.23], [0, 2.27]], { col: tint(0.95), n: 8 }); lump(0, 1.905, 0.54, [0.15, 0.028, 0.045], 0.95);
  m.grid((s, t) => { const a = s * TAU + Math.PI, y = lerp(0.5, 1.89, t), k = t < 0.06 ? 0.45 : lerp(0.82, 1, t); return X(Math.sin(a) * 0.055 * k, y, lerp(0.6, 0.54, t) + Math.cos(a) * 0.032 * k); }, 8, 8, { from: X(0, 1.2, 0.57), col: tint(0.95) }); for (const y of [0.62, 1.2, 1.78]) lump(0, y, lerp(0.6, 0.54, (y - 0.5) / 1.39), [0.066, 0.028, 0.044], 0.97);
  // head: turned very slightly to his left; brow, eye hollows, nose, cheeks and beard are only hinted
  const H = K.sub(0, 0, Math.cos(0.08), Math.sin(0.08)), hx = (x, y, z) => H.X(x, -z, y0 + y), cy = 3.11;
  m.grid((s, t) => { const a = s * TAU + Math.PI, q = Math.PI * (t - 0.5), nx = Math.sin(a) * Math.cos(q), nz = Math.cos(a) * Math.cos(q), ny = Math.sin(q), f = nz > 0 ? nz : 0, jaw = ny < 0 ? 1 - 0.3 * ny * ny : 1; const d = f * (0.05 * bump(nx, 0.13) * bump(ny + 0.12, 0.2) + 0.016 * bump(ny - 0.2, 0.09) * bump(nx, 0.6) - 0.02 * (bump(nx - 0.33, 0.16) + bump(nx + 0.33, 0.16)) * bump(ny - 0.05, 0.11) + 0.012 * bump(nx, 0.2) * bump(ny + 0.42, 0.06) - 0.012 * bump(nx, 0.25) * bump(ny + 0.5, 0.05)) + 0.01 * (bump(nx - 0.5, 0.2) + bump(nx + 0.5, 0.2)) * bump(ny + 0.2, 0.2) * f; return hx(nx * 0.168 * jaw, cy + ny * 0.225, 0.03 + nz * 0.182 + d * 1.1); }, 26, 18, { from: hx(0, cy, 0.03), col: (s, t) => { const a = s * TAU + Math.PI, nx = Math.sin(a), ny = Math.sin(Math.PI * (t - 0.5)); return tint(0.95 - (Math.cos(a) > 0 ? 0.16 * (bump(nx - 0.33, 0.17) + bump(nx + 0.33, 0.17)) * bump(ny - 0.05, 0.1) + 0.1 * bump(nx, 0.24) * bump(ny + 0.47, 0.04) : 0)); } });
  for (const s of [-1, 1]) { H.blob('plain', s * 0.168, -0.02, y0 + 3.09, [0.022, 0.06, 0.036], { col: tint(0.9), n: 6, k: 5 }); H.tube('plain', [[s * 0.008, -0.232, y0 + 3.032], [s * 0.05, -0.22, y0 + 3.02], [s * 0.088, -0.185, y0 + 2.965], [s * 0.1, -0.165, y0 + 2.9]], 0.013, { col: tint(0.92), n: 5, size: (t) => 1.2 - 0.85 * t }); }
  m.grid((s, t) => { const a = s * TAU + Math.PI, y = lerp(2.98, 2.78, t), w = lerp(0.085, 0.012, t ** 1.5) * (0.45 + 0.55 * smooth(t * 5)) * (1 + 0.16 * cloth(a * 5 + t * 2)); return hx(Math.sin(a) * w + 0.02 * Math.sin(t * 3), y, 0.13 + 0.09 * Math.sin(t * 1.35 + 0.1) + Math.cos(a) * w * 0.62); }, 14, 6, { from: hx(0, 2.9, 0.17), col: (s, t) => tint(0.76 + 0.18 * smooth(0.5 + cloth((s * TAU + Math.PI) * 5 + t * 2) / 2)) });
  // round helmet with a small bud on top
  { const cap = [[0.17, 3.13], [0.188, 3.15], [0.19, 3.2], [0.18, 3.225], [0.177, 3.27], [0.169, 3.33], [0.15, 3.39], [0.118, 3.44], [0.082, 3.475], [0.058, 3.495], [0.054, 3.525], [0.036, 3.555], [0, 3.565]], N = cap.length - 1; m.grid((s, t) => { const a = s * TAU + Math.PI, [r, y] = cap[Math.round(t * N)], k = y > 3.25 && y < 3.42 ? 1 + 0.025 * cloth(a * 6) : 1; return hx(Math.sin(a) * r * k * 0.94, y + 0.02 * Math.cos(a) * (y < 3.3 ? 1 : 0), 0.02 + Math.cos(a) * r * k); }, 20, N, { from: hx(0, 3.35, 0.02), col: (s, t) => tint(0.82 + 0.12 * smooth(t * 1.6)) }); H.blob('plain', 0, -0.21, y0 + 3.215, [0.03, 0.045, 0.022], { col: tint(0.98), n: 8, k: 6 }); }
  for (const q of [0, 1]) m.grid((s, t) => { const a = lerp(Math.PI * 0.55, Math.PI * 1.45, q ? 1 - s : s), y = lerp(3.17, 2.79, t), r = 0.186 + 0.05 * t * t + 0.012 * cloth(a * 9) * t - q * 0.012; return hx(Math.sin(a) * r, y, 0.02 + Math.cos(a) * r); }, 16, 5, { col: tint(q ? 0.7 : 0.88) });      // hair falling on the neck
  for (const s of [-1, 1]) { lump(s * 0.17 + 0.03, 0.55, 0.42, [0.085, 0.06, 0.2], 0.94); }
}

// ------------------------------------------------------------------ basin and plinth
const BROWN = '#8d5146', WATER = 0.25;
function monument(K) {
  const sq = (half, prof, col) => K.lathe('granit', 0, 0, 0, prof.map(([d, y]) => [(half + d) * Math.SQRT2, y]), { n: 4, flat: true, turn: Math.PI / 4, col });
  K.lathe('granit', 0, 0, 0, [[6.68, 0], [6.68, 0.05], [6.5, 0.06], [6.5, 0.3], [6.55, 0.33], [6.55, 0.4], [6.52, 0.43], [6.04, 0.43], [6.0, 0.4], [6.0, 0.36]], { col: '#c9c6c1', n: 52 }); K.lathe('plain', 0, 0, 0, [[6.0, 0.36], [6.0, WATER - 0.03]], { col: '#5cb8e0', n: 52 }); K.lathe('plain', 0, 0, 0, [[6.95, 0.024], [6.68, 0.026]], { col: '#54585c', n: 48 });
  { const c = lin('#4fbfa9'), d = lin('#79d6c0'); K.m('water').grid((s, t) => K.X(Math.cos(s * TAU) * t * 6.02, Math.sin(s * TAU) * t * 6.02, WATER), 32, 4, { face: [0, 1, 0], col: (s, t) => { const k = smooth((t - 0.55) * 2.2) * 0.8 + 0.2 * noise(t * 7, Math.sin(s * TAU) * 4 + 4, 2); return c.map((x, i) => lerp(x, d[i], k)); } }); }
  for (let i = 0; i < 20; i++) { const a = (i + 0.5) * TAU / 20, r = 6.25; K.sub(Math.cos(a) * r, Math.sin(a) * r, -Math.sin(a), Math.cos(a)).wall(-1.04, 1.04, -0.27, 0.27, 0, 2); }      // nobody bathes
  sq(2.22, [[0, 0], [0, 0.42]], '#8cc7e6'); sq(2.35, [[-0.12, 0.4], [-0.02, 0.4], [0, 0.42], [0, 0.57], [-0.03, 0.6], [-0.6, 0.6]], BROWN); sq(1.86, [[0, 0.59], [0, 0.72], [-0.025, 0.745], [-0.5, 0.745]], BROWN); sq(1.52, [[0, 0.74], [0, 0.895], [-0.025, 0.92], [-0.62, 0.92]], BROWN); sq(0.975, [[0.02, 0.91], [0.02, 0.97], [0, 0.99], [0, 2.8], [-0.02, 2.84], [-0.99, 2.84]], '#875046');
  for (const y of [1.6, 2.22]) for (const [a, b, n] of [[[-0.976, -0.977], [0.976, -0.977], [0, -1]], [[0.977, -0.976], [0.977, 0.976], [1, 0]], [[0.976, 0.977], [-0.976, 0.977], [0, 1]], [[-0.977, 0.976], [-0.977, -0.976], [-1, 0]]]) K.sheet(K.m('plain'), a, b, y, y + 0.008, n, null, '#3f1a15');      // joints between the slabs
  K.box(-0.3, 0.3, -1.0, -0.97, 2.18, 2.52, '#b98a2c'); K.text([-0.27, -1.004], [0.27, -1.004], 2.31, 2.4, [0, -1], 0); for (const y of [2.24, 2.27, 2.44, 2.47]) K.box(-0.2, 0.2, -1.004, -0.99, y, y + 0.008, '#8a5f22');
  statue(K, 2.84);
  // pipes, nozzles, fountain heads, a few quiet jets, a small yellow sign
  K.near(() => {
    for (const r of [5.22, 4.86]) K.m('plain').grid((s, t) => { const a = s * TAU, q = t * TAU; return K.X(Math.cos(a) * (r + Math.cos(q) * 0.022), Math.sin(a) * (r + Math.cos(q) * 0.022), WATER + 0.09 + Math.sin(q) * 0.022); }, 36, 3, { col: lin('#5f8f86'), uv: () => [0, 0], from: K.X(0, 0, -30) });
    for (let i = 0; i < 28; i++) { const a = i * TAU / 28, r = i % 2 ? 5.22 : 4.86, u = Math.cos(a) * r, v = Math.sin(a) * r; K.lathe('plain', u, v, WATER + 0.09, [[0.034, 0], [0.03, 0.07], [0.012, 0.16]], { col: '#2e4a44', n: 4 }); if (i % 4 === 1) K.box(u - 0.02, u + 0.02, v - 0.02, v + 0.02, WATER - 0.06, WATER + 0.09, '#4a6d66'); }
    for (let i = 0; i < 8; i++) { const a = (i + 0.5) * TAU / 8, u = Math.cos(a) * 3.75, v = Math.sin(a) * 3.75; K.lathe('plain', u, v, WATER - 0.02, [[0.17, 0], [0.165, 0.08], [0.13, 0.22], [0.085, 0.3], [0, 0.33]], { col: '#22302a', n: 10 }); const c = lin('#e6f5f6'); for (let k = 0; k < 3; k++) { const b = k * Math.PI / 3, w = 0.018, du = Math.cos(b) * w, dv = Math.sin(b) * w; K.m('water').quad(K.X(u - du, v - dv, WATER + 0.3), K.X(u + du, v + dv, WATER + 0.3), K.X(u + du * 0.4, v + dv * 0.4, WATER + 0.82), K.X(u - du * 0.4, v - dv * 0.4, WATER + 0.82), null, c); K.m('water').quad(K.X(u + du, v + dv, WATER + 0.3), K.X(u - du, v - dv, WATER + 0.3), K.X(u - du * 0.4, v - dv * 0.4, WATER + 0.82), K.X(u + du * 0.4, v + dv * 0.4, WATER + 0.82), null, c); } }
    K.box(1.18, 1.62, -4.31, -4.28, WATER + 0.12, WATER + 0.42, '#e2b22e'); for (const u of [1.24, 1.56]) K.box(u - 0.012, u + 0.012, -4.3, -4.28, WATER - 0.05, WATER + 0.14, '#6a6f70'); for (const y of [0.2, 0.27, 0.34]) K.box(1.23, 1.57, -4.316, -4.3, WATER + y, WATER + y + 0.018, '#9a2a1a');
  });
  K.info(0, -7.0, 1.2, 'Đọc về tượng đài', 'Tượng đài Ngô Quyền', 'vuonhoa');
}

export default function build(K) { withSkins(K, { glow: K.ctx.M.lamp, net: netting() }, (near) => { garden(K, near); steelGate(K.sub(-30.2, -20.8, 0.936, 0.351), 1); eatingHouse(K.sub(-43.9, -7.4, -0.225, 0.974)); }); }

function garden(K, near) {
  monument(K); const { ctx } = K;
  // ---- outlines, measured on the satellite picture: lawns between the paths, planted strip along the lane
  const A = [9, -5.5], B = [23.6, -33.7], P = [-5.2, -9.6], Q = [-14.6, -34.2];      // axes of the two paths
  const lawnE = round([[8.4, -11.2], [18.9, -31.1], [10.3, -36.4], [0.5, -37.9], [-10.3, -32.6], [-2.7, -12.2]], [1.6, 1.6, 4, 4, 1.6, 1.6]), lawnW = round([[-9.4, -10.1], [-15.5, -28.4], [-22.4, -9.8], [-25.5, 2.4], [-12.6, 3.2]], [1.8, 2, 3, 2.4, 2.4]);
  const strip = [[12.4, -4.6], [23.8, -26.6], [25.4, -27.4], [32.6, -22.9], [33.4, -20.6], [30, -14.3], [20.2, 4.8], [15.7, 13.8], [10.6, 24.4], [8.4, 23.6], [13.4, 11.5], [14.2, 4.2]];
  // ---- paving
  const V0 = 8, R0 = 11.5, rim = Array.from({ length: 13 }, (_, i) => { const a = lerp(Math.PI - Math.asin(V0 / R0), Math.asin(V0 / R0), i / 12); return [Math.cos(a) * R0, Math.sin(a) * R0]; });      // the light stone ends where the star ends
  const front = [[-39.4, V0], [-39.2, 3.9], [-33.8, -12.8], [-22.4, -40.2], [-18.6, -50.3], [13.4, -44.4], [39.4, -28.6], [31.4, -13.7], [20.3, V0], ...rim.slice().reverse()], back = [[-39.4, V0], [-40.4, 15.8], [-41, 33.4], [8.9, 33.4], [10.8, 27.9], [17, 14.4], [20.3, V0], ...rim.slice().reverse()];
  paved(K, 'slab', front, 0.0145, [0.53, 0.535, 0.54], { dir: [-0.354, 0.935] }); paved(K, 'slab', back, 0.0145, [0.42, 0.425, 0.405], { dir: [-0.246, 0.969] });
  const band = (a, b, w, col) => { const L = Math.hypot(b[0] - a[0], b[1] - a[1]), d = [(b[0] - a[0]) / L, (b[1] - a[1]) / L], n = [-d[1] * w / 2, d[0] * w / 2]; paved(K, 'slab', [[a[0] - n[0], a[1] - n[1]], [b[0] - n[0], b[1] - n[1]], [b[0] + n[0], b[1] + n[1]], [a[0] + n[0], a[1] + n[1]]], 0.0175, col, { dir: d }); };
  band(A, B, 6, [0.7, 0.7, 0.68]); band(P, Q, 6.2, [0.68, 0.68, 0.66]);
  // the star: 16 ochre rays with their foot at the basin, 16 light grey ones between them
  { const at = (r, a) => [Math.cos(a) * r, Math.sin(a) * r], O = [1.12, 0.62, 0.3], G = [0.66, 0.68, 0.72], n = 16, w = TAU / n; paved(K, 'slab', circle(0, 0, 8.5, 64), 0.0205, G, { holes: [circle(0, 0, 6.6, 48)] });
    for (let i = 0; i < n; i++) { const a = (i + 0.5) * w; paved(K, 'slab', [at(8.4, a - w * 0.46), at(11.4, a), at(8.4, a + w * 0.46)], 0.0205, G, { dir: at(1, a) }); const b = i * w, k = 0.92 + 0.16 * hash(i, 51); paved(K, 'slab', [at(6.62, b - w * 0.49), at(6.62, b - w * 0.16), at(6.62, b + w * 0.16), at(6.62, b + w * 0.49), at(11.1, b)], 0.0245, O.map(x => x * k), { dir: at(1, b) }); } }
  // ---- lawns
  const grass = (pts, col) => { paved(K, 'lawn', pts, 0.1, col, { tile: 3 }); K.sweep('granit', closed(pts).map(p => [...p, 0]), 0.16, 0.14, { col: '#b9bab8', caps: false }); K.floor(pts, 0.1); }, FRESH = [1.35, 1.3, 0.62], LIME = '#b9cf3e', GREEN = '#6f9a34', DARK = '#4c7a34';
  grass(lawnE, FRESH); grass(lawnW, FRESH); grass(round(strip, 0.8, 3), [0.8, 0.86, 0.6]);
  const balls = [], ball = (u, v, s, col = [0.30, 0.44, 0.16]) => { const k = 0.85 + 0.3 * hash(u, v, 61); balls.push([u, v, 0.1 + s * 0.62, s, hash(u, v) * 6, col.map(x => x * k), 0.86]); };
  const open = (pts, w) => { const p = pts.at(-1), q = pts[0], L = Math.hypot(q[0] - p[0], q[1] - p[1]), k = 0.5 - w / 2 / L, a = [lerp(p[0], q[0], k), lerp(p[1], q[1], k)], b = [lerp(q[0], p[0], k), lerp(q[1], p[1], k)]; return [b, ...pts, a]; };      // a gap towards the basin: one can walk onto the lawn there, and out again
  hedge(K, open(inset(lawnE, 0.55), 1.7), 0.55, 0.3, LIME, { y: 0.1 });
  // broad bands along the front edges and one towards the middle; round bushes in rows along the second path, the basin and the main path
  hedge(K, [[16.4, -29.3], [12.6, -32], [7.8, -34.2]], 1.7, 0.4, LIME, { y: 0.1, solid: false }); hedge(K, [[3.6, -35.3], [-1.2, -34.4], [-6.6, -31.4], [-7.6, -29.8]], 1.7, 0.4, '#93b83c', { y: 0.1, solid: false }); hedge(K, [[5.6, -33], [4.9, -30.4], [3, -27.6], [2.2, -24.2]], 1.4, 0.34, LIME, { y: 0.1, solid: false });
  { const side = (u, v) => u > 8.4 - (v + 11.2) * 0.53 - 3.4; for (const [u, v] of spaced(closed(inset(lawnE, 1.75)), 2.05, 0.6)) if (v > -28.5) ball(u, v, side(u, v) ? 0.36 + 0.06 * hash(u, 3) : 0.58 + 0.08 * hash(u, 3)); for (const [u, v] of spaced(closed(inset(lawnE, 3.7)), 2.1, 1.4)) if (v > -28 && !side(u + 2.8, v)) ball(u, v, 0.58 + 0.1 * hash(u, 4)); }
  { const [u, v] = [3.6, -20.4]; cover(K, (s, t) => [u + Math.cos(s * TAU) * t * 2.2, v + Math.sin(s * TAU) * t * 2.2], 14, 3, 0.3, 0.1, '#c2d24a', 3); for (const [a, b, s] of [[0, 0, 0.62], [1.2, 0.7, 0.42], [-1.1, 0.8, 0.45]]) ball(u + a, v + b, s, [0.26, 0.4, 0.13]); }
  cover(K, (s, t) => [-17.2 + Math.cos(s * TAU) * t * 2.1, -11.2 + Math.sin(s * TAU) * t * 3.4], 14, 3, 0.26, 0.1, '#7d7a44', 9);      // reddish low plants round the foot of the tall lamp
  hedge(K, open(inset(lawnW, 0.55), 1.7), 0.55, 0.32, LIME, { y: 0.1 }); hedge(K, [[-16.3, -19.5], [-17.6, -15.6], [-20.2, -9.2], [-21.6, -4.4], [-22.6, -0.8]], 0.95, 0.3, GREEN, { y: 0.1, solid: false }); hedge(K, [[-13.9, -16.6], [-12.2, -9.8], [-12, -4.2], [-12.9, 0.2]], 0.95, 0.28, LIME, { y: 0.1, solid: false }); for (const [u, v] of spaced(closed(inset(lawnW, 1.6)), 2.4, 0.5)) if (v > -24) ball(u, v, 0.32 + 0.1 * hash(u, 3)); for (const [u, v, s] of [[-15.6, -13, 0.55], [-19.5, -9.2, 0.6], [-20.6, -3, 0.62], [-16.4, -17.8, 0.5], [-12.6, -6, 0.5]]) ball(u, v, s, [0.22, 0.36, 0.12]);
  // strip along the lane: ground cover under trees and fan palms, a hedge towards the path and towards the lane
  { hedge(K, [[12.9, -4.9], [24.1, -26.4]], 0.4, 0.26, GREEN, { y: 0.1 }); cover(K, (s, t) => { const a = lerp(-5, -25.6, s), l = lerp(12.7, 23.4, s) + 0.9, r = lerp(24.9, 34.6, s) - 0.9; return [lerp(l, r, t), a + t * lerp(0.6, 3.4, s)]; }, 20, 7, 0.38, 0.1, '#5f8f36', 8); hedge(K, [[33, -20.6], [29.8, -14.2], [20, 4.8], [15.6, 13.6], [11, 23.6]], 0.8, 0.75, DARK, { y: 0.1 }); hedge(K, [[14.8, 4.4], [13.9, 11.4], [9.2, 22.8]], 0.45, 0.28, GREEN, { y: 0.1 }); }
  many(K, ctx.root, (() => { const g = new THREE.SphereGeometry(1, 6, 4, 0, TAU, 0, 2.2), p = g.attributes.position, c = new Float32Array(p.count * 3), u = g.attributes.uv; for (let i = 0; i < p.count; i++) { const k = 0.55 + 0.45 * smooth(p.getY(i) * 0.6 + 0.6); c.set([k, k, k], i * 3); u.setXY(i, u.getX(i) * 5, u.getY(i) * 2); } g.setAttribute('color', new THREE.BufferAttribute(c, 3)); return g; })(), own('leaf'), balls);

  // ---- stone blocks and bollards between the garden and the pavements
  const row = (a, b, list, len = 4) => { const L = Math.hypot(b[0] - a[0], b[1] - a[1]), k = K.sub(...a, (b[0] - a[0]) / L, (b[1] - a[1]) / L); for (const s of list) if (s < 0) K.near(() => bollard(k, -s, 0)); else stoneBlock(k.sub(s, 0, 1, 0), len); };
  { const a = [9.63, -40.57], b = [35.25, -24.97]; row(a, b, [0.2, -3.3, 4.3, -7.5, -8.4, 9.1, -12.3, -18.9, -19.7, 20.4, -24.2], 2.8); row([8.6, -41.1], [-10.6, -42.2], [-0.3, 1.1, -4.7, 5.6, -9.2, 10.1, -13.7, 14.6, -18.2], 2.8); }
  row([-15.9, -31.3], [-22.9, -12.8], [-0.4, 1.4, -6.3, 7.3, -12.2, 13.2, -18.1]); row([-23.6, -10.4], [-32.2, 23.5], [0.4, -5.3, 6.2, -11.2, 12.1, -17, 18.8, 24.6, -29.5, 30.4]);
  K.near(() => { for (let i = 0; i < 6; i++) { const f = 0.16 + i * 0.145, u = lerp(A[0], B[0], f), v = lerp(A[1], B[1], f); for (const o of [-2.75, 2.75]) bollard(K, u + 0.888 * o, v + 0.46 * o); } });
  hedge(K, [[-27.2, 7.2], [-28.3, 11.3]], 0.9, 0.55, GREEN); hedge(K, [[-29, 14.2], [-31.5, 24]], 0.9, 0.55, GREEN);

  // ---- trees: rows along the main path, tall fan palms towards the lane, big old trees over the paving behind
  const roots = [], tree = (u, v, s, kind, y = 0) => { K.tree(u, v, s, kind, y); if (y) ctx.coll.post(...K.p(u, v), 0.26, 3); roots.push([u, v, s, kind, y]); }, d = [0.46, -0.888], n = [0.888, 0.46], S = (t, o) => [12.4 + d[0] * t + n[0] * o, -4.6 + d[1] * t + n[1] * o];
  for (const [t, o, s, k] of [[1.6, 2.3, 0.95, 'sau'], [6.3, 1.9, 0.9, 'xacu'], [10.6, 2.4, 1.0, 'sau'], [15, 2, 0.95, 'sau'], [19.4, 2.3, 0.9, 'xacu'], [4, 6.4, 1.15, 'xacu'], [8.4, 4.8, 1.1, 'sau'], [12.6, 6.6, 1.2, 'sau'], [17.4, 5.2, 1.1, 'xacu'], [21.6, 6.4, 1.1, 'sau'], [17, 9.8, 1.0, 'bang'], [8.4, 10.4, 1.05, 'sau'], [21.4, 10.4, 1.05, 'xacu']]) tree(...S(t, o), s, k, 0.1);
  const palms = []; for (const [u, v, s] of [[17.2, 1, 1.2], [15.6, 7.6, 1.35], [18.2, 5.4, 1.1], [13.6, 13.4, 1.15], [11.8, 18.2, 1.25], [22.4, -4.4, 1.3], [24.7, -9.2, 1.2], [27.6, -13.6, 1.3], [29.6, -18.4, 1.2], [20.2, -1.6, 1.25], [15.8, 3.6, 1.1]]) { palms.push([u, v, 0.1, s, hash(u, v) * 6, [1, 1, 1], 0.95 + hash(v, u) * 0.2]); ctx.coll.post(...K.p(u, v), 0.24, 3); roots.push([u, v, s * 0.8, 'co', 0.1]); } many(K, ctx.root, palmGeometry(), treeMaterial(), palms).userData.sharedGeo = true;
  for (const [u, v, s, k] of [[-14.2, 9.6, 1.15, 'xacu'], [-7.2, 14.6, 1.15, 'sau'], [1.4, 15.2, 1.25, 'xacu'], [-20.8, 12.4, 1.1, 'sau'], [-25.6, 9.6, 1.05, 'xacu'], [-13.6, 18.8, 1.45, 'xacu'], [-3.4, 21.6, 1.35, 'xacu'], [5.2, 21.2, 1.1, 'sau'], [-21, 20.6, 1.4, 'xacu'], [-28.6, 20.4, 1.15, 'sau'], [-9.6, 26.4, 1.3, 'xacu'], [0.4, 28.2, 1.2, 'sau'], [-17.4, 27.6, 1.25, 'sau'], [-25.4, 28, 1.3, 'xacu'], [-33.2, 28.6, 1.05, 'sau']]) tree(u, v, s, k);
  tree(-21.8, -1.4, 0.8, 'sau', 0.1); tree(-17, 1, 0.75, 'phuong', 0.1); tree(-13.6, -13.8, 0.44, 'xacu', 0.1); for (const [u, v, s] of [[-14.6, 1.3, 0.42], [-14.9, -1.6, 0.42], [-22.6, -1.8, 0.34], [-20.7, -3.9, 0.36], [-19.2, -1.2, 0.34], [-17.6, -4.4, 0.36]]) tree(u, v, s, 'tung', 0.1);
  K.near(() => { for (const [u, v, s, k, y] of roots) { if (y && k !== 'co') continue; const r = { xacu: 0.27, sau: 0.22, bang: 0.2, phuong: 0.24, co: 0.2 }[k] * s * 1.07; K.lathe('plain', u, v, y, [[r + 0.05, 0], [r + 0.022, 0.95]], { col: '#dedcd2', n: 7 }); } });
  // rings of stone round the big trees: some high enough to sit on, some only a kerb with grass
  roots.slice(-24, -9).forEach(([u, v], i) => { if (i % 3 !== 2) { K.lathe('granit', u, v, 0, [[1.14, 0], [1.14, 0.34], [1.2, 0.36], [1.2, 0.43], [0.95, 0.43], [0.95, 0.34]], { col: i % 2 ? '#a9aaa7' : '#b7b3aa', n: 12 }); K.lathe('lawn', u, v, 0, [[0.96, 0.35], [0.24, 0.4]], { col: [0.8, 0.72, 0.5], n: 12 }); for (const a of [0, 0.785]) K.sub(u, v, Math.cos(a), Math.sin(a)).wall(-1.0, 1.0, -1.0, 1.0, 0, 0.43); } else { K.lathe('granit', u, v, 0, [[1.25, 0], [1.25, 0.1], [1.1, 0.1]], { col: '#a9aaa7', n: 13 }); K.lathe('lawn', u, v, 0, [[1.12, 0.06], [0.2, 0.12]], { col: [0.8, 0.86, 0.5], n: 12 }); } });

  // ---- lamps, benches, flowers
  const glow = K.S.skin.glow; K.near(() => { for (const [u, v, y] of [[8.9, -13.2, 0.1], [13, -20.6, 0.1], [17.6, -29.6, 0.1], [-3.6, -14.6, 0.1], [-8.6, -28.6, 0.1], [-10.4, -12.4, 0.1], [-13.9, -23.4, 0.1], [12.9, 0.4, 0], [-10.6, 6.2, 0], [4.2, 11.8, 0], [-24.4, 16.6, 0], [-6.4, 19.6, 0]]) globeLamp(K, glow, u, v, y); });
  K.S.skin.glow = new Mesher(); K.S.near.glow = glow; willowLamp(K, -17.2, -11.6, 0.1, 7.4);
  K.near(() => {
    for (const [u, v, a] of [[12.2, 2.4, 1.45], [12.4, 6.6, 1.6], [10.2, 12.6, 1.95], [6.8, 11.2, 2.6], [-3.4, 12.2, 3.1], [-10.4, 9.4, 3.9], [-17, 14.8, 0.3], [-24, 17.2, 1.4], [-1.2, 25, 0.4], [-14.6, 23.4, 0], [5.6, 26.4, 2]]) bench(K, u, v, a);
    tub(K, 9.8, 9.8); tub(K, -12.6, 6.6); tub(K, -18.4, 6.6, 0.9); tub(K, -21.6, 6.8, 0.9); flowerArch(K, -15.5, 5.6, 0.05); flowerArch(K, 1.5, 12.6, 0.1);
  });
  void near; void C;
}
