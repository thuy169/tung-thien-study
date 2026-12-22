// Rivers, lakes, ponds and ditches. What kind of water a piece is comes from the map itself: the plan of the whole region (data/region/index.json) says how
// large the whole body is and which river runs through it. The Red River carries silt: red-brown, hardly mirroring, streaks drifting with the current, a muddy
// edge, and sandbars where the inside of a bend lies (no map shows them: their place is worked out from the bend, their form is invented). The other rivers
// and the ponds are green-brown and still, with duckweed or lotus near the villages, the large lakes grey-green.
import * as THREE from 'three';
import { pointInPoly } from './kit.js';
import { Mesher, hash, lin } from './townkit.js';
import { area, turned, boxOf, meet, clip, without, along, noise, triangles } from './cuts.js';
import { hills, maizeRows, plantMaterial, PLANT } from './crops.js';
import { treeMaterial } from './nature.js';
import { SHEET } from './leaves.js';
import { month } from './season.js';

const LEVEL = 0.05, inside = (b, x, z) => x >= b[0] && x <= b[2] && z >= b[1] && z <= b[3], len = (a, b) => Math.hypot(b[0] - a[0], b[1] - a[1]), bell = (t) => t * t * (3 - 2 * t);
/** Colours of the water itself (what light from above brings back out of it). */
export const HUE = { red: [0.44, 0.176, 0.05], lake: lin('#4a6154'), mere: lin('#4f5f40'), pond: lin('#56612f'), river: lin('#55523a'), ditch: lin('#4c5236'), moat: lin('#4e5a35') };

// ------------------------------------------------------------------ the whole map
let MAP = null; export const waterMap = () => MAP;
/** The plan of the whole region: fetched here, or handed over by whoever has loaded it already. Without it a piece of water is judged by its own size. */
export const useIndex = (d) => { try { MAP ||= study(d); } catch (e) { console.warn('water.js', e); } };
const ask = (n) => globalThis.fetch?.('data/region/index.json').then(r => r.ok ? r.json() : Promise.reject()).then(useIndex).catch(() => { if (n && !MAP) setTimeout(ask, 4000, n - 1); }); ask(5);
function study(d) {
  const lines = d.rivers.map(r => ({ w: r.w, p: r.p, box: boxOf(r.p) })), bodies = d.water.map((r, i) => {
    const b = { r, i, box: boxOf(r), A: Math.abs(area(r)), L: 0 }; for (const l of lines) if (meet(b.box, l.box)) for (let k = 0; k + 1 < l.p.length; k++) { const a = l.p[k], c = l.p[k + 1], n = Math.ceil(len(a, c) / 40); for (let j = 0; j < n; j++) { const t = (j + 0.5) / n, x = a[0] + (c[0] - a[0]) * t, z = a[1] + (c[1] - a[1]) * t; if (inside(b.box, x, z) && pointInPoly(x, z, r)) b.L += len(a, c) / n; } }
    const wide = b.L > 300 ? b.A / b.L : 0; b.kind = b.A > 1e6 && wide > 200 ? 'red' : wide && wide < 200 ? 'river' : b.A > 3e5 ? 'lake' : b.A > 25000 ? 'mere' : 'pond'; return b; });
  const m = { bodies, course: null, bars: [] }; m.course = course(bodies.filter(b => b.kind === 'red'), lines); if (m.course) m.bars = bars(m.course); return m;
}
/** The middle line of the great river, smoothed, a point every 25 m: { p, d (direction), L and R (width to the left and right bank) }. */
function course(red, lines) {
  if (!red.length) return null; const wet = (x, z) => red.some(b => inside(b.box, x, z) && pointInPoly(x, z, b.r)); let line = null, most = 800;
  for (const l of lines) { if (!red.some(b => meet(b.box, l.box))) continue; const P = [[...l.p[0]]]; let n = 0, first = -1, last = -1; for (let i = 0; i + 1 < l.p.length; i++) { const a = l.p[i], b = l.p[i + 1], m = Math.ceil(len(a, b) / 120); for (let j = 1; j <= m; j++) { const x = a[0] + (b[0] - a[0]) * j / m, z = a[1] + (b[1] - a[1]) * j / m; if (wet(x, z)) { n++; if (first < 0) first = P.length; last = P.length; } P.push([x, z, j === m]); } } if (n * 120 > most) { most = n * 120 + 500; line = P.filter((p, i) => i >= first && i <= last && (p[2] || i === first || i === last)).map(p => [p[0], p[1]]); } }      // the part of the longest line that lies in it
  if (!line || line.length < 2) return null;
  for (let k = 0; k < 4; k++) line = line.flatMap((p, i) => i + 1 < line.length ? [[p[0] * 0.75 + line[i + 1][0] * 0.25, p[1] * 0.75 + line[i + 1][1] * 0.25], [p[0] * 0.25 + line[i + 1][0] * 0.75, p[1] * 0.25 + line[i + 1][1] * 0.75]] : []);
  const P = [line[0]]; let rest = 25; for (let i = 0; i + 1 < line.length; i++) { const a = line[i], b = line[i + 1], l = len(a, b); let t = rest; for (; t <= l; t += 25) P.push([a[0] + (b[0] - a[0]) * t / l, a[1] + (b[1] - a[1]) * t / l]); rest = t - l; }
  const D = P.map((_, i) => { const a = P[Math.max(0, i - 2)], b = P[Math.min(P.length - 1, i + 2)], l = len(a, b) || 1; return [(b[0] - a[0]) / l, (b[1] - a[1]) / l]; });
  // how far it is to the bank on both sides: the stretch of a line across the river that lies in water
  const reach = P.map((p, i) => { const n = [-D[i][1], D[i][0]], spans = []; for (const b of red) { const X = []; for (let j = 0, k = b.r.length - 1; j < b.r.length; k = j++) { const a = b.r[k], c = b.r[j], sa = (a[0] - p[0]) * D[i][0] + (a[1] - p[1]) * D[i][1], sc = (c[0] - p[0]) * D[i][0] + (c[1] - p[1]) * D[i][1]; if ((sa > 0) !== (sc > 0)) { const t = sa / (sa - sc); X.push((a[0] + (c[0] - a[0]) * t - p[0]) * n[0] + (a[1] + (c[1] - a[1]) * t - p[1]) * n[1]); } } X.sort((x, y) => x - y); for (let j = 0; j + 1 < X.length; j += 2) spans.push([X[j], X[j + 1]]); } let lo = 0, hi = 0; for (let k = 0; k < 4; k++) for (const [a, b] of spans) if (a < hi + 4 && b > lo - 4) { lo = Math.min(lo, a); hi = Math.max(hi, b); } return [hi, -lo]; });
  const calm = (k) => reach.map((_, i) => { let m = Infinity; for (let j = Math.max(0, i - 3); j <= Math.min(P.length - 1, i + 3); j++) m = Math.min(m, reach[j][k]); return m; }).map((_, i, a) => { let s = 0, n = 0; for (let j = Math.max(0, i - 5); j <= Math.min(a.length - 1, i + 5); j++) { s += a[j]; n++; } return Math.min(a[i], s / n); });
  return { p: P, d: D, L: calm(0), R: calm(1) };      // L = the bank on the side of (-dz, dx)
}
/** Metres across (from the middle line) and along the river. */
function flow(x, z) { const C = MAP.course, P = C.p; let b = 0, m = Infinity; for (let i = 0; i < P.length; i += 8) { const q = (P[i][0] - x) ** 2 + (P[i][1] - z) ** 2; if (q < m) { m = q; b = i; } } for (let i = Math.max(0, b - 8), e = Math.min(P.length - 1, b + 8); i <= e; i++) { const q = (P[i][0] - x) ** 2 + (P[i][1] - z) ** 2; if (q < m) { m = q; b = i; } } const d = C.d[b], dx = x - P[b][0], dz = z - P[b][1]; return [dz * d[0] - dx * d[1], b * 25 + dx * d[0] + dz * d[1], b]; }
/** Is this the open land behind the river bank, which the summer floods reach? */
export function floodLand(x, z) { if (!MAP?.course) return false; const [v, , i] = flow(x, z), w = v > 0 ? MAP.course.L[i] : MAP.course.R[i], o = Math.abs(v) - w; return o > -20 && o < 380; }
/** Sandbars: long low islands off the inner bank wherever the river bends enough. */
function bars(C) {
  const out = [], n = C.p.length, bend = C.p.map((_, i) => { const a = C.d[Math.max(0, i - 24)], b = C.d[Math.min(n - 1, i + 24)]; return Math.atan2(a[0] * b[1] - a[1] * b[0], a[0] * b[0] + a[1] * b[1]) / 48; });
  for (let i = 30; i < n - 30;) { if (Math.abs(bend[i]) < 0.0011) { i += 4; continue; } const s = bend[i] > 0 ? 1 : -1, l = Math.round(22 + hash(i, 1, 61) * 16), wide = 46 + hash(i, 2, 61) * 62; if (i + l > n - 20) break; out.push({ i, l, s, wide, off: 15 + hash(i, 3, 61) * 9, id: out.length }); i += l + Math.round(8 + hash(i, 4, 61) * 14); }
  return out;
}
const barAt = (C, b, q, t) => {      // q along (0..1), t across (0 = side of the bank .. 1 = side of the river) → [x, z, height]
  const f = b.i + q * b.l, i = Math.min(C.p.length - 2, Math.floor(f)), k = f - i, bank = b.s > 0 ? C.L : C.R, w = bank[i] + (bank[i + 1] - bank[i]) * k, end = Math.sin(Math.PI * Math.min(1, Math.max(0, q))) ** 0.55, dx = C.d[i][0] + (C.d[i + 1][0] - C.d[i][0]) * k, dz = C.d[i][1] + (C.d[i + 1][1] - C.d[i][1]) * k, x0 = C.p[i][0] + (C.p[i + 1][0] - C.p[i][0]) * k, z0 = C.p[i][1] + (C.p[i + 1][1] - C.p[i][1]) * k;
  const W = b.wide * end * (0.86 + 0.28 * noise(q * 9, b.id, 7)), o = w - b.off - (1 - end) * b.wide * 0.4 - W * t + (noise(q * b.l * 1.6, t * 2 + b.id * 7, 8) - 0.5) * 5 * end, x = x0 - dz * o * b.s, z = z0 + dx * o * b.s; return [x, z, end];
};

// ------------------------------------------------------------------ pictures and materials
let SKIN = null; const FLOW = [];
function picture(n, fill, srgb = true, w = n) { const d = new Uint8Array(w * n * 4); for (let y = 0; y < n; y++) for (let x = 0; x < w; x++) { const c = fill(x / w, y / n), o = (y * w + x) * 4; d[o] = Math.min(255, c[0]); d[o + 1] = Math.min(255, c[1]); d[o + 2] = Math.min(255, c[2]); d[o + 3] = c[3] ?? 255; } const t = new THREE.DataTexture(d, w, n); if (srgb) t.colorSpace = THREE.SRGBColorSpace; t.wrapS = t.wrapT = THREE.RepeatWrapping; t.magFilter = THREE.LinearFilter; t.minFilter = THREE.LinearMipmapLinearFilter; t.generateMipmaps = true; t.anisotropy = 8; t.needsUpdate = true; return t; }
/** Small waves as a normal map: sines that fit the edges, mostly running along v. */
function ripples(k) {
  const W = Array.from({ length: 34 }, (_, i) => { const n = 4 + Math.floor(hash(i, 1, 62) ** 1.3 * 20), a = (hash(i, 2, 62) - 0.5) * 3; return [Math.round(Math.sin(a) * n), Math.round(Math.cos(a) * n) || 1, hash(i, 3, 62) * 6.28, 1 / n ** 0.55]; });
  return picture(128, (u, v) => { let x = 0, z = 0; for (const [a, b, p, m] of W) { const c = Math.cos((a * u + b * v) * Math.PI * 2 + p) * m; x += a * c; z += b * c; } x *= k; z *= k; const l = Math.hypot(x, z, 1); return [127.5 - x / l * 127.5, 127.5 - z / l * 127.5, 127.5 + 127.5 / l]; }, false);
}
function skins() {
  if (SKIN) return SKIN; const a = hills(5, 71), b = hills(3, 72), c = hills(26, 73), e = hills(70, 74), g = hills(12, 75), T = Math.PI * 2;
  // silt: lighter and darker streaks drawn out along the current (v), a little curled
  const silt = picture(256, (u, v) => { const x = u + 0.05 * Math.sin(T * (v * 2 + 0.1)) + 0.025 * Math.sin(T * (v * 5 + u)), s = a(x * 1 % 1, v * 0.6 % 1) * 0.5 + hillsLong(x, v) * 0.5, foam = Math.max(0, hillsLong(x * 2 % 1 + 0.31, v) - 0.63) * 1.7, k = 0.84 + s * 0.26 + (b(u, v) - 0.5) * 0.08 + (e(u, v) - 0.5) * 0.05; return [218 * k + foam * 70, 214 * k + foam * 82, 208 * k + foam * 92].map(q => Math.min(255, q)); });
  // the edge of water: v = 0 on the land (torn, grass between the mud) … 1 in the water (thin tongues of mud); 0.5 is the water line
  const edge = picture(128, (u, v) => { const n = g(u, v * 0.5) * 0.6 + c(u, v) * 0.4, f = e(u, v), land = v - 0.04 - n * 0.46, sea = 0.98 - v - n * 0.5, solid = land > 0 && sea > 0, wet = bell(Math.min(1, Math.max(0, (v - 0.22) / 0.26))), k = 0.86 + f * 0.24 + (c(v, u) - 0.5) * 0.2; let col = [178 - wet * 74, 152 - wet * 70, 118 - wet * 60]; if (v < 0.4 && f > 0.6 && n > 0.4) col = [112, 122, 66]; const line = Math.max(0, 1 - Math.abs(sea) / 0.05) * (solid ? 0.55 : 0); return [col[0] * k + line * 60, col[1] * k + line * 56, col[2] * k + line * 50, solid ? 255 : 0]; }, true, 512);
  const weed = picture(256, (u, v) => { const n = c(u, v) * 0.55 + e(u, v) * 0.45, k = 0.74 + e(v, u) * 0.4, dark = a(u, v) > 0.6 ? 0.9 : 1; return [112 * k * dark, 140 * k, 62 * k * dark, n > 0.4 ? 255 : 0]; });
  const sand = picture(256, (u, v) => { const k = 0.82 + a(u, v) * 0.14 + (e(u, v) - 0.5) * 0.16 + (c(u, v) - 0.5) * 0.12 + 0.03 * Math.sin(T * (v * 18 + 2 * a(v, u))); return [k * 246, k * 240, k * 230]; });
  const rip = ripples(0.11), fine = ripples(0.05), std = (o) => new THREE.MeshStandardMaterial({ vertexColors: true, polygonOffset: true, polygonOffsetFactor: -1, polygonOffsetUnits: -1, ...o }); silt.repeat.set(1 / 74, 1 / 190); rip.repeat.set(1 / 9, 1 / 9);
  FLOW.push([silt, -0.42 / 190, 0], [rip, -0.7 / 9, 0.05 / 9], [fine, 0.012, 0.017]);
  return SKIN = { fine, red: std({ map: silt, normalMap: rip, normalScale: new THREE.Vector2(0.06, 0.06), roughness: 0.52, metalness: 0, name: 'townRiver' }), edge: std({ map: edge, alphaTest: 0.5, roughness: 0.75, polygonOffsetFactor: -2, polygonOffsetUnits: -2, name: 'townBank' }), weed: std({ map: weed, alphaTest: 0.5, roughness: 0.9, polygonOffsetFactor: -2, polygonOffsetUnits: -2, name: 'townWeed' }), sand: std({ map: sand, roughness: 0.95, polygonOffsetFactor: -1, name: 'townSand' }) };
  function hillsLong(x, v) { return g(x, v * 0.17 + 0.02 * Math.sin(T * v)) * (1 - Math.abs(v * 2 - 1)) + g(x, (v + 0.5) % 1 * 0.17 + 0.41) * Math.abs(v * 2 - 1); }
}
/** Round still water stand trees, banks and houses, and low over it one sees them mirrored rather than the bare sky, which is all that the surroundings of the light know. */
const shade = (s) => { s.fragmentShader = s.fragmentShader.replace('#include <lights_fragment_end>', '#include <lights_fragment_end>\n\treflectedLight.indirectSpecular *= vec3( 0.6, 0.65, 0.5 );'); };
/** The current: the pictures drift. Set just before water is drawn, from the clock, so that nobody has to call anything. */
const drift = () => { const t = performance.now() / 1000; for (const [map, v, u] of FLOW) { map.offset.y = (t * v) % 1; map.offset.x = (t * u) % 1; } };

// ------------------------------------------------------------------ one piece of the map
const flat = (M, p, y, uv, col) => { const V = (q) => M.vert([q[0], y, q[1]], [0, 1, 0], uv(q), typeof col === 'function' ? col(q) : col); for (let i = 1; i + 1 < p.length; i++) { V(p[0]); V(p[i + 1]); V(p[i]); } }, plan = (q) => [q[0] / 8, q[1] / 8];
/** All water of a piece of the map, its banks and the walls that keep people out of it. */
export function buildWater(town, ctx, cit) {
  const { root, SH } = ctx, rc = town.cfg.rect, K = skins(), still = new Mesher(), red = new Mesher(), bank = new Mesher(), weed = new Mesher(), W = SH.water;
  if (!W.normalMap) { W.normalMap = K.fine; W.normalScale.set(0.13, 0.13); W.roughness = 0.4; W.metalness = 0; W.onBeforeCompile = shade; W.needsUpdate = true; }
  for (const p of cit.water) still.poly(p.pts, p.y, HUE.moat, 8, p.holes || []);
  const list = town.water.map(r => ({ r: turned(r), box: boxOf(r) })), lines = town.rivers;
  if (list.length || lines.length) {
    // streets that cross stay free of water: on a bridge as wide as its railings, elsewhere with the pavement
    const rim = (a) => rc ? Math.min(a[0] - rc[0], rc[1] - a[0], a[1] - rc[2], rc[3] - a[1]) : 99, on = (a, b) => { const L = len(a, b) || 1, d = rim(b); return d > -0.5 && d < 13 ? [[b[0] + (b[0] - a[0]) / L * (d + 3), b[1] + (b[1] - a[1]) / L * (d + 3)]] : []; };      // a street that goes on in the next cell: its last metres here belong to that one
    const streets = town.roads.map(r => ({ r, w: r.k !== 'r' ? r.w + 0.3 : town.spans?.includes(r) ? r.w + 0.9 : r.w >= 5 ? r.w + 3.4 : r.w + 0.4 })).map(s => ({ ...s, q: along([...on(s.r.p[1], s.r.p[0]), ...s.r.p, ...on(s.r.p.at(-2), s.r.p.at(-1))], s.w) })), decks = streets.flatMap(s => s.q), near = (b, pad = 0) => decks.filter(o => meet(o.box, b, pad)), wetAt = (x, z) => list.some(l => inside(l.box, x, z) && pointInPoly(x, z, l.r)) || lines.some(r => r.p.some((a, i) => { const c = r.p[i + 1]; if (!c) return false; const dx = c[0] - a[0], dz = c[1] - a[1], t = Math.max(0, Math.min(1, ((x - a[0]) * dx + (z - a[1]) * dz) / (dx * dx + dz * dz || 1))); return Math.hypot(x - a[0] - dx * t, z - a[1] - dz * t) < r.w / 2 - 0.3; }));
    const wall = (a, c) => ctx.coll.seg(a, c, 0.4, -1, 1.6), onEdge = (a, c) => rc && ((Math.abs(a[0] - c[0]) < 0.06 && (Math.abs(a[0] - rc[0]) < 0.06 || Math.abs(a[0] - rc[1]) < 0.06)) || (Math.abs(a[1] - c[1]) < 0.06 && (Math.abs(a[1] - rc[2]) < 0.06 || Math.abs(a[1] - rc[3]) < 0.06)));
    /** The parts of a → c that no street crosses: there the water's edge stops the player. */
    const shut = (a, c, fn) => { const cuts = []; for (const o of near(boxOf([a, c]), 1)) { let s = 0, e = 1; for (let i = 0; i < o.p.length && s < e; i++) { const q = o.p[i], r = o.p[(i + 1) % o.p.length], ex = r[0] - q[0], ez = r[1] - q[1], f = ex * (a[1] - q[1]) - ez * (a[0] - q[0]), g = ex * (c[1] - q[1]) - ez * (c[0] - q[0]); if (f < 0 && g < 0) e = -1; else if (f < 0) s = Math.max(s, f / (f - g)); else if (g < 0) e = Math.min(e, f / (f - g)); } if (s < e) cuts.push([s, e]); } cuts.sort((x, y) => x[0] - y[0]); let t = 0; const at = (k) => [a[0] + (c[0] - a[0]) * k, a[1] + (c[1] - a[1]) * k], L = len(a, c); for (const [s, e] of [...cuts, [1, 1]]) { if ((s - t) * L > 0.3) fn(at(t), at(s)); t = Math.max(t, e); } };
    /** Along the border of the map cell the water goes on, but its outline over there may differ by a few metres: a wall in the water closes such gaps (not where the outline only runs along the border without water). */
    const rimWall = (r, a, c, n, L) => { const m = Math.max(1, Math.round(L / 2)), at = (t) => [a[0] + (c[0] - a[0]) * t, a[1] + (c[1] - a[1]) * t]; for (let k = 0, from = -1; k <= m; k++) { const p = at((k + 0.5) / m), w = k < m && pointInPoly(p[0] - n[0] * 0.4, p[1] - n[1] * 0.4, r); if (w && from < 0) from = k; if (!w && from >= 0) { shut(at(from / m), at(k / m), wall); from = -1; } } };
    /** A strip of mud along a line of points with the land on its outer side; `out` = how far it reaches up the land, `in_` = into the water. */
    const shore = (pts, normals, out, in_, col, from = 0) => {
      let run = from; for (let i = 0; i + 1 < pts.length; i++) {
        const a = pts[i], b = pts[i + 1], L = len(a, b); if (L < 0.05) continue; const O = (p, n) => { const k = out * (0.62 + 0.76 * noise(p[0] / 6, p[1] / 6, 3)); return [p[0] + n[0] * k, p[1] + n[1] * k]; }, I = (p, n) => { const k = in_ * (0.62 + 0.76 * noise(p[0] / 8, p[1] / 8, 4)); return [p[0] - n[0] * k, p[1] - n[1] * k]; }, q = [O(a, normals[i]), O(b, normals[i + 1]), I(b, normals[i + 1]), I(a, normals[i])], dx = (b[0] - a[0]) / L, dz = (b[1] - a[1]) / L, r0 = run; run += L; if (rc && !town.inB((a[0] + b[0]) / 2, (a[1] + b[1]) / 2, 0.5)) continue;
        const uv = (p) => { const s = (p[0] - a[0]) * dx + (p[1] - a[1]) * dz, k = Math.max(0, Math.min(1, s / L)), oo = O(a, normals[i]), ob = O(b, normals[i + 1]), ia = I(a, normals[i]), ib = I(b, normals[i + 1]), l0 = [oo[0] + (ob[0] - oo[0]) * k, oo[1] + (ob[1] - oo[1]) * k], l1 = [ia[0] + (ib[0] - ia[0]) * k, ia[1] + (ib[1] - ia[1]) * k], w = len(l0, l1) || 1; return [(r0 + s) / (4 * (out + in_)), Math.max(0.01, Math.min(0.99, ((p[0] - l0[0]) * (l1[0] - l0[0]) + (p[1] - l0[1]) * (l1[1] - l0[1])) / (w * w)))]; };
        const p = turned(q); if (area(p) < 0.05) continue; for (const s of without([p], near(boxOf(p)), 0.05)) flat(bank, s, 0.0535, uv, col);
      }
    };
    for (const l of list) {
      const tr = triangles(l.r); if (!tr.length) continue; const big = tr.slice().sort((a, b) => area(b) - area(a)).slice(0, 3).map(t => [(t[0][0] + t[1][0] + t[2][0]) / 3, (t[0][1] + t[1][1] + t[2][1]) / 3]), body = MAP?.bodies.find(b => big.filter(c => inside(b.box, c[0], c[1]) && pointInPoly(c[0], c[1], b.r)).length * 2 > big.length), A = body ? body.A : Math.abs(area(l.r)); l.kind = body ? body.kind : A > 3e5 ? 'lake' : A > 25000 ? 'mere' : 'pond'; l.body = body;
      if (!MAP?.course && l.kind === 'red') l.kind = 'lake'; const silty = l.kind === 'red', holes = near(l.box), uv = silty ? (q) => { const f = flow(q[0], q[1]); return [f[0], f[1]]; } : plan, col = HUE[l.kind];
      for (const t of tr) for (const p of holes.length ? without([t], holes) : [t]) flat(silty ? red : still, p, LEVEL, uv, col);
      // its edge: every few metres a point with the direction to the land
      const [o, i_] = silty ? [4.6, 3.4] : l.kind === 'pond' ? [0.9, 0.8] : [1.8, 1.4], tone = silty ? [0.95, 0.84, 0.74] : [0.5, 0.52, 0.4], n = l.r.length, nor = l.r.map((a, i) => { const c = l.r[(i + 1) % n], L = len(a, c) || 1; return [(c[1] - a[1]) / L, -(c[0] - a[0]) / L]; });
      for (let i = 0; i < n; i++) {
        const a = l.r[i], c = l.r[(i + 1) % n], L = len(a, c); if (L < 0.05) continue; if (onEdge(a, c)) { rimWall(l.r, a, c, nor[i], L); continue; } const pn = (j, k) => { const e0 = l.r[(j - 1 + n) % n], e1 = l.r[j % n], e2 = l.r[(j + 1) % n], A0 = onEdge(e0, e1) ? null : nor[(j - 1 + n) % n], A1 = onEdge(e1, e2) ? null : nor[j % n], s = A0 && A1 ? [A0[0] + A1[0], A0[1] + A1[1]] : A0 || A1 || k, m = Math.hypot(s[0], s[1]); if (m < 0.35) return k; const q = Math.min(1.5, 2 / m) / m; return A0 && A1 ? [s[0] * q, s[1] * q] : s; }, m = Math.max(1, Math.round(L / (silty ? 7 : 4))), P = [], N = [], n0 = pn(i, nor[i]), n1 = pn(i + 1, nor[i]);
        for (let k = 0; k <= m; k++) { const t = k / m; P.push([a[0] + (c[0] - a[0]) * t, a[1] + (c[1] - a[1]) * t]); N.push(k === 0 ? n0 : k === m ? n1 : nor[i]); }
        const open = (k) => { const x = (P[k][0] + P[k + 1][0]) / 2 + nor[i][0] * 1.5, z = (P[k][1] + P[k + 1][1]) / 2 + nor[i][1] * 1.5; return list.some(w => w !== l && inside(w.box, x, z) && pointInPoly(x, z, w.r)); }; for (let k = 0, from = 0; k <= m; k++) if (k === m || open(k)) { if (k > from) { shut(P[from], P[k], wall); shore(P.slice(from, k + 1), N.slice(from, k + 1), o, i_, tone, hash(a[0], a[1], 9) * 40 + from * L / m); } from = k + 1; }      // where two bodies of water touch there is no bank
      }
      if (!silty) plants(town, ctx, l, A, weed, near);
    }
    // rivers drawn as lines, where they are not part of a wider water
    for (const r of lines) {
      const col = r.w > 10 ? HUE.river : HUE.ditch, P = [], N = [], h = r.w / 2; for (let i = 0; i + 1 < r.p.length; i++) { const a = r.p[i], c = r.p[i + 1], m = Math.max(1, Math.round(len(a, c) / 6)); for (let k = i ? 1 : 0; k <= m; k++) P.push([a[0] + (c[0] - a[0]) * k / m, a[1] + (c[1] - a[1]) * k / m]); }
      P.forEach((p, i) => { const a = P[Math.max(0, i - 1)], c = P[Math.min(P.length - 1, i + 1)], L = len(a, c) || 1; N.push([(c[1] - a[1]) / L, -(c[0] - a[0]) / L]); }); const wide = P.map(p => [h * (0.9 + 0.2 * noise(p[0] / 11, p[1] / 11, 5)), h * (0.9 + 0.2 * noise(p[0] / 11, p[1] / 11, 6))]), left = P.map((p, i) => [p[0] + N[i][0] * wide[i][0], p[1] + N[i][1] * wide[i][0]]), right = P.map((p, i) => [p[0] - N[i][0] * wide[i][1], p[1] - N[i][1] * wide[i][1]]), dry = P.map(p => ![[0, 0], [1, 0.4], [-1, -0.4], [0.4, -1], [-0.4, 1]].some(o => { const x = p[0] + o[0], z = p[1] + o[1]; return list.some(l => inside(l.box, x, z) && pointInPoly(x, z, l.r)); }));      // also wet: a point on the seam of two waters
      const o = r.w > 10 ? 1.7 : r.w > 4 ? 0.9 : 0.55; let s = 0;
      for (let i = 0; i + 1 < P.length; i++) { if (!dry[i] && !dry[i + 1]) continue; const q = turned([left[i], left[i + 1], right[i + 1], right[i]]); if (area(q) < 0.05) continue; const holes = near(boxOf(q)); for (const p of without([q], holes)) flat(still, p, LEVEL, plan, col); shore([left[i], left[i + 1]], [N[i], N[i + 1]], o, o * 0.7, [0.52, 0.53, 0.4], s); const M = [[-N[i][0], -N[i][1]], [-N[i + 1][0], -N[i + 1][1]]]; shore([right[i], right[i + 1]], M, o, o * 0.7, [0.52, 0.53, 0.4], s + 13); s += len(P[i], P[i + 1]); }
      // solid where no street is near, else a wall along each bank with the street left open
      if (r.w >= 6) { let from = -1; const solid = (i, j) => { for (let k = i; k < j; k++) ctx.coll.seg(P[k], P[k + 1], r.w - 2, -1, 2.5); }; for (let i = 0; i + 1 < P.length; i++) { const b = boxOf([left[i], left[i + 1], right[i], right[i + 1]]); if (near(b, 1).length) { if (from >= 0) { solid(from, i); from = -1; } const e = (h - 1) / h, L = (k, p, w) => [P[k][0] + (p[k][0] - P[k][0]) * e, P[k][1] + (p[k][1] - P[k][1]) * e]; shut(L(i, left), L(i + 1, left), wall); shut(L(i, right), L(i + 1, right), wall); } else if (from < 0) from = i; } if (from >= 0) solid(from, P.length - 1); }
    }
    // a street through the water is a bridge: low walls on both sides, so that nobody steps off it (the long bridge has its own railings)
    for (const s of streets) {
      if (s.r.k !== 'r' || town.spans?.includes(s.r)) continue; const o = s.w / 2 + 0.05; for (let i = 0; i + 1 < s.r.p.length; i++) {
        const a = s.r.p[i], c = s.r.p[i + 1], L = len(a, c); if (L < 0.5) continue; const dx = (c[0] - a[0]) / L, dz = (c[1] - a[1]) / L, n = Math.max(1, Math.round(L / 1.5)), run = [-1, -1]; for (let k = 0; k <= n; k++) { const t = (k + 0.5) / n * L, x = a[0] + dx * t, z = a[1] + dz * t, wet = k < n && town.inB(x, z) && wetAt(x, z); [-1, 1].forEach((sd, e) => { const X = x - dz * (o + 0.9) * sd, Z = z + dx * (o + 0.9) * sd, on = wet && wetAt(X, Z) && !town.onRoad(X, Z, 0.3, true); if (on && run[e] < 0) run[e] = k; if (!on && run[e] >= 0) { const t0 = Math.max(0, run[e] / n * L - 1.2), t1 = Math.min(L, k / n * L + 1.2), m = (t0 + t1) / 2, hx = (t1 - t0) / 2, px = a[0] + dx * m - dz * o * sd, pz = a[1] + dz * m + dx * o * sd; run[e] = -1; ctx.plain.box(px, pz, dx, dz, hx, 0.13, 0, 0.72, [0.5, 0.49, 0.45], [0.6, 0.59, 0.54]); ctx.plain.box(px, pz, dx, dz, hx + 0.04, 0.17, 0.72, 0.82, [0.62, 0.61, 0.57]); ctx.plain.box(px + dz * 0.17 * sd, pz - dx * 0.17 * sd, dx, dz, hx, 0.2, 0, 0.07, [0.45, 0.44, 0.41]); ctx.coll.box(px, pz, hx, 0.15, dx, dz, 0, 1.3); } }); }
      }
    }
    if (rc && list.some(l => l.kind === 'red')) sandbars(town, ctx, K, near);
  }
  const put = (M, mat, name) => { if (!M.p.length) return; const m = M.build(mat, { cast: false }); m.name = name; m.onBeforeRender = drift; root.add(m); };
  put(red, K.red, 'river'); put(still, W, 'water'); put(bank, K.edge, 'bank'); put(weed, K.weed, 'duckweed');
}

/** The part of the sandbars that lies in this cell: a low island with a wet rim, pale sand, grass, rows of maize and beds along the current. */
function sandbars(town, ctx, K, near) {
  const C = MAP.course, S = new Mesher(), P = new Mesher(), rc = town.cfg.rect, B = [rc[0], rc[2], rc[1], rc[3]], m = month(), T = [0, 0.05, 0.13, 0.26, 0.42, 0.58, 0.74, 0.87, 0.95, 1], WET = [0.23, 0.15, 0.095], SAND = [0.53, 0.375, 0.225], GRASS = [0.15, 0.2, 0.06], SOIL = [0.27, 0.19, 0.12];
  for (const b of MAP.bars) {
    if (!meet(boxOf([0, 0.25, 0.5, 0.75, 1].flatMap(q => [barAt(C, b, q, 0), barAt(C, b, q, 1)])), B, 30)) continue; const n = b.l * 2, G = Array.from({ length: n + 1 }, (_, i) => T.map(t => barAt(C, b, i / n, t)));
    const col = (i, j) => { const t = T[j], q = i / n, rim = Math.min(t, 1 - t) * b.wide * Math.sin(Math.PI * q) ** 0.55 / 5, g = noise(i * 0.55, j * 1.3 + b.id * 9, 9), k = Math.min(1, rim), base = WET.map((v, z) => v + (SAND[z] - v) * bell(k)), green = Math.max(0, Math.min(1, (Math.min(t, 1 - t) - 0.17) * 9)) * Math.max(0, Math.min(1, (g - 0.18) * 3)) * Math.min(1, Math.sin(Math.PI * q) * 1.6); return base.map((v, z) => v + ((g > 0.62 ? SOIL : GRASS)[z] - v) * green * 0.9); }, up = (i, j) => { const t = Math.min(T[j], 1 - T[j]); return LEVEL - 0.03 + 0.62 * Math.min(1, t * 6) ** 0.8 * G[i][j][2] * (0.8 + noise(i * 0.4, j, 11) * 0.4); };
    for (let i = 0; i < n; i++) for (let j = 0; j + 1 < T.length; j++) {
      const q = [G[i][j], G[i + 1][j], G[i + 1][j + 1], G[i][j + 1]], cx = (q[0][0] + q[2][0]) / 2, cz = (q[0][1] + q[2][1]) / 2; if (!town.inB(cx, cz)) continue; const p = [[i, j], [i + 1, j], [i + 1, j + 1], [i, j + 1]], holes = near(boxOf(q), 1.5); if (holes.length && holes.some(h => clip(turned(q.map(v => [v[0], v[1]])), h.p).length)) continue;      // the bridge passes over it
      const V = p.map(([a, c]) => [[G[a][c][0], up(a, c), G[a][c][1]], [G[a][c][0] / 5, G[a][c][1] / 5], col(a, c)]), order = area(q) > 0 ? [0, 2, 1, 0, 3, 2] : [0, 1, 2, 0, 2, 3]; for (const k of order) S.vert(V[k][0], [0, 1, 0], V[k][1], V[k][2]);
      // crops on its back: long narrow strips along the current
      const strip = j > 2 && j < 6, w = i / n; if (!strip || w < 0.16 || w > 0.84 || holes.length || near(boxOf(q), 9).length) continue; const kind = hash(Math.floor(i / 6), j, b.id + 63), y = (up(i, j) + up(i + 1, j + 1)) / 2 - 0.05, at = (u, v) => { const x = u / 12.5, t = v / 10; return [q[0][0] + (q[1][0] - q[0][0]) * x + (q[3][0] - q[0][0]) * t, q[0][1] + (q[1][1] - q[0][1]) * x + (q[3][1] - q[0][1]) * t]; }, flood = m >= 7 && m <= 9;
      if (kind < 0.5 && !flood) { const M = new Mesher(); maizeRows(M, at, 12.5, 10, 1.7 + hash(j, b.id, 64) * 0.4, 1, i * 13 + j, null, 1.1); for (let k = 1; k < M.p.length; k += 3) M.p[k] += y; for (const f of ['p', 'n', 'u', 'c']) for (const v of M[f]) P[f].push(v); }
      else for (let k = 0; k < 10; k++) { const [x, z] = at(hash(i, k, 65) * 12.5, hash(k, i + j, 66) * 10), a = hash(k, j, 67) * 3.1, s = kind < 0.72 ? 0.7 : 1, box = kind < 0.72 ? PLANT.bush : PLANT.grass, dx = Math.cos(a) * s * 0.7, dz = Math.sin(a) * s * 0.7, hi = kind < 0.72 ? 0.62 : 0.5 + hash(k, i, 68) * 0.6, c1 = [0.95, 0.95, 0.82], c0 = [0.5, 0.5, 0.42], N = [0, 1, 0], c = [[[x - dx, y, z - dz], N, [box[0], box[1] + 0.003], c0], [[x + dx, y, z + dz], N, [box[0] + box[2], box[1] + 0.003], c0], [[x + dx, y + hi, z + dz], N, [box[0] + box[2], box[1] + box[3]], c1], [[x - dx, y + hi, z - dz], N, [box[0], box[1] + box[3]], c1]]; for (const e of [0, 1, 2, 0, 2, 3]) P.vert(...c[e]); }
    }
  }
  if (S.p.length) { const g = S.build(K.sand, { cast: false }); g.geometry.computeVertexNormals(); g.name = 'sandbar'; ctx.root.add(g); } if (P.p.length) { const g = P.build(plantMaterial(), { cast: false }); g.name = 'sandbar-plants'; ctx.root.add(g); }
}

/** Duckweed along the edge of ponds near houses, lotus in some of them (green in summer, withered in winter). */
function plants(town, ctx, l, A, weed, near) {
  if (A < 90 || A > 60000) return; const key = l.body ? l.body.i : Math.round(l.box[0] + l.box[1]), k = hash(key, 5, 69), cx = (l.box[0] + l.box[2]) / 2, cz = (l.box[1] + l.box[3]) / 2, reach = Math.hypot(l.box[2] - l.box[0], l.box[3] - l.box[1]) / 2 + 45, homes = town.houses.filter(h => Math.hypot(h.r[0][0] - cx, h.r[0][1] - cz) < reach).length; if (homes < 3 || k > 0.82) return;
  const wet = (x, z) => pointInPoly(x, z, l.r) && !near([x, z, x, z], 1).length, m = month(), cold = m >= 11 || m <= 2, blob = (x, z, r, seed) => { const pts = [], n = Math.max(7, Math.min(44, Math.round(r * 11))); for (let i = 0; i < n; i++) { const a = i / n * Math.PI * 2; let d = r * (0.62 + 0.6 * noise(Math.cos(a) * 1.4 + seed, Math.sin(a) * 1.4, 12) + 0.34 * hash(i, seed, 78) * (i % 2 ? 1 : 0.35)); for (let j = 0; j < 9 && !wet(x + Math.cos(a) * d, z + Math.sin(a) * d); j++) d *= 0.84; pts.push([x + Math.cos(a) * d, z + Math.sin(a) * d]); } return pts; };
  const n = l.r.length; let per = 0; for (let i = 0; i < n; i++) per += len(l.r[i], l.r[(i + 1) % n]); const many = Math.min(16, Math.ceil(per / 26 * (k < 0.5 ? 1 : 0.45)));
  for (let i = 0; i < many; i++) { let t = (i + hash(key, i, 70) * 0.8) / many * per, j = 0; for (; j < n - 1 && t > len(l.r[j], l.r[(j + 1) % n]); j++) t -= len(l.r[j], l.r[(j + 1) % n]); const a = l.r[j], c = l.r[(j + 1) % n], L = len(a, c) || 1, d = 0.8 + hash(i, key, 71) * 2.2, x = a[0] + (c[0] - a[0]) * t / L - (c[1] - a[1]) / L * d, z = a[1] + (c[1] - a[1]) * t / L + (c[0] - a[0]) / L * d; if (!wet(x, z)) continue; const R0 = 1.4 + hash(i, key, 72) * (k < 0.5 ? 4.6 : 2.2), f = 0.8 + hash(key, i, 73) * 0.3, b = [f * (cold ? 0.92 : 0.7), f * 0.86, f * 0.6], lay = (X, Z, r, s) => { for (const q of triangles(turned(blob(X, Z, r, s)))) flat(weed, q, 0.0545, (v) => [v[0] / 2.4, v[1] / 2.4], b); }; lay(x, z, R0, i * 3 + key); for (let e = 0; e < 7; e++) { const w = hash(e, i + key, 79) * 6.283, D = R0 * (1.02 + hash(i, e + key, 80) * 0.75), X = x + Math.cos(w) * D, Z = z + Math.sin(w) * D; if (wet(X, Z)) lay(X, Z, 0.22 + hash(e, i, 81) * 0.5, e * 5 + i); } }
  if (k > 0.2 && k < 0.66) return; const R = Math.min(10, Math.sqrt(A) * 0.25), a0 = hash(key, 7, 74) * 6.28; let x0 = cx, z0 = cz; for (let j = 0; j < 14; j++) { const a = a0 + j * 2.4, d = reach * 0.5 * hash(key, j, 75), x = cx + Math.cos(a) * d, z = cz + Math.sin(a) * d; if (wet(x, z)) { x0 = x; z0 = z; break; } } if (!town.inB(x0, z0)) return;
  // lotus: round leaves on the water and above it, seen only from close by
  const p = [], nor = [], uv = [], c = [], s = SHEET.skin, tri = (A, B, D, n, ca, cb) => { for (const [q, e] of [[A, ca], [B, cb], [D, cb]]) { p.push(q[0], q[1], q[2]); nor.push(...n); uv.push(s[0] + 0.05, s[1] + 0.05); c.push(...e); } }, G = new THREE.Group(); let count = 0;
  for (let i = 0; i < 520 && count < 210; i++) {
    const r = Math.sqrt(hash(i, key, 76)) * R, a = i * 2.39996, x = x0 + Math.cos(a) * r, z = z0 + Math.sin(a) * r; if (!wet(x, z) || !town.inB(x, z)) continue; if (cold && hash(i, 1, 77) < 0.45) continue; count++; const high = hash(i, 2, 77) < 0.5, y = high ? 0.32 + hash(i, 3, 77) * 0.55 : 0.062, q = (high ? 0.26 : 0.2) + hash(i, 4, 77) * 0.16, tilt = high ? (hash(i, 5, 77) - 0.5) * (cold && hash(i, 6, 77) < 0.75 ? 1.6 : 0.6) : 0, tx = Math.cos(a * 3) * tilt, tz = Math.sin(a * 3) * tilt, dry = cold && hash(i, 6, 77) < 0.75, e = 0.8 + hash(i, 7, 77) * 0.35, in_ = dry ? [0.34 * e, 0.25 * e, 0.13 * e] : [0.3 * e, 0.44 * e, 0.17 * e], rim = dry ? [0.24 * e, 0.17 * e, 0.09 * e] : [0.16 * e, 0.33 * e, 0.12 * e], cup = high ? 0.07 : 0, N = [-tx * 0.5, 1, -tz * 0.5], cut = high ? 8 : 7;
    const pt = (j) => { const w = j / 8 * 6.283 + a, k = q * (dry && j % 2 ? 0.72 : 1); return [x + Math.cos(w) * k, y + cup + (Math.cos(w) * tx + Math.sin(w) * tz) * k, z + Math.sin(w) * k]; }; for (let j = 0; j < cut; j++) tri([x, y, z], pt(j + 1), pt(j), N, in_, rim); if (high) { const t = 0.012; tri([x, y, z], [x - t, 0.04, z], [x + t, 0.04, z], [0, 1, 0], [0.24, 0.3, 0.12], [0.14, 0.17, 0.08]); }
    if (!cold && m >= 5 && m <= 9 && hash(i, 8, 77) < 0.14) { const Y = y + 0.24; for (let j = 0; j < 8; j++) { const w = j * 0.785, o = j % 2 ? 0.075 : 0.13, b = [x + Math.cos(w) * o, Y + 0.13, z + Math.sin(w) * o], l0 = [x + Math.cos(w - 0.4) * 0.05, Y, z + Math.sin(w - 0.4) * 0.05], l1 = [x + Math.cos(w + 0.4) * 0.05, Y, z + Math.sin(w + 0.4) * 0.05]; tri(b, l0, l1, [0, 1, 0], [0.95, 0.42, 0.58], [0.98, 0.78, 0.82]); } tri([x, Y, z], [x - 0.01, 0.04, z], [x + 0.01, 0.04, z], [0, 1, 0], [0.3, 0.38, 0.16], [0.14, 0.18, 0.08]); }
  }
  if (!p.length) return; const g = new THREE.BufferGeometry(); for (const [k, a, z] of [['position', p, 3], ['normal', nor, 3], ['uv', uv, 2], ['color', c, 3]]) g.setAttribute(k, new THREE.Float32BufferAttribute(a, z)); g.computeBoundingSphere(); const M = new THREE.Mesh(g, treeMaterial()); M.name = 'lotus'; M.castShadow = false; M.receiveShadow = true; G.name = 'lotus'; G.add(M); ctx.root.add(G); (town.close ||= []).push({ g: G, x: x0, z: z0, r: 75 + R });
}
