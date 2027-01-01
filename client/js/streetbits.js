// The streets of Sơn Tây between the houses: pavements with kerb stones and gutters, concrete lanes with their drain covers, tree pits, manholes,
// traffic signs, concrete power poles with the bundles of cables. The map gives the line, the width and the name of a street, nothing else: which
// tiles lie on its pavement and where a cover or a sign is, is chosen from the name and the place (the same for all players), not surveyed. A street
// surveyed by eye tells more (tools/apply-survey.mjs): pv = its tiles, slab = pieces laid with grey stone, clear = no lamp, pole or tree of its own there.
// How a street looks as a whole (pavement or verge, lanes and lines, trees, lamps, median, fences, the land beside it) stands in r.sf of the map cells, written by
// tools/road-looks.mjs from tools/road-looks.json (fields: README); looks() fills in what is missing: tiles inside the town, earth or grass verges outside.
// Heights (metres): concrete beside the street 0.015 · tiles 0.018–0.023 · stone slabs 0.0245 · gutter 0.0248 · kerb stones 0.026 · tree pits 0.0378 · concrete lanes 0.0272–0.0292 (laneHeights) ·
// asphalt 0.032 (town.js). Lower layers may simply run on below a crossing street.
import * as THREE from 'three';
import { Mesher, hash, lin, canvasTex, tileUV } from './townkit.js';
import { STRIP, SMALL, BIT, BAY, stripUV } from './housetiles.js';
import { TAR, pavementMap, STREET_KINDS, LAND_KINDS, isKind } from './nature.js';
import { PLANT, TILE as CROPTILE, plantMaterial, fieldMaterial } from './crops.js';
import { pointInPoly } from './kit.js';
import { F, B, FLAT, wall, xyz } from './housebits.js';
import { urban } from './landuse.js';
import { plan, gatesOf } from './openland.js';
import { onPlot } from './schoollake.js';
export { urban };

const mul = (c, k) => [c[0] * k, c[1] * k, c[2] * k];
const tar = (r, g, b) => [r * 0.2155 / TAR[0], g * 0.2155 / TAR[1], b * 0.209 / TAR[2]];      // colours of things painted on the picture of the asphalt
const CONCRETE = tar(1.5, 1.47, 1.38), CLAYED = tar(1.46, 1.34, 1.12) /* village lanes: red dust in the concrete */, GUTTER = tar(0.74, 0.7, 0.62), KERB = tar(2.05, 2.02, 1.92), STEEL = lin('#8b9094'), POLE = lin('#a9a69c'), DARK = [0.03, 0.03, 0.032];

// ------------------------------------------------------------------ lines
/** The line moved o metres to its right, with mitred corners. */
const beside = (p, off) => p.map((q, i) => {
  const a = p[Math.max(0, i - 1)], c = p[Math.min(p.length - 1, i + 1)]; let ux = q[0] - a[0], uz = q[1] - a[1], vx = c[0] - q[0], vz = c[1] - q[1], l = Math.hypot(ux, uz), m = Math.hypot(vx, vz);
  if (l < 1e-6) { ux = vx; uz = vz; l = m || 1; } if (m < 1e-6) { vx = ux; vz = uz; m = l; } ux /= l; uz /= l; vx /= m; vz /= m; let x = ux + vx, z = uz + vz; const s = Math.hypot(x, z) || 1, o = Array.isArray(off) ? off[i] : off; x /= s; z /= s; const k = o / Math.max(0.5, x * ux + z * uz); return [q[0] - z * k, q[1] + x * k];
});
// A street that changes its width (r.te, tools/sua-ban-do.mjs: [[metres from its start, width] …]) is drawn as a taper; to everything else it keeps its full width, so nothing ever stands in the wedge.
/** Half the width of the drawn carriageway s metres from the start. */
export const halfAt = (r, s) => { const K = r.te; if (!K || !K.length) return r.w / 2; let a = null; for (const k of K) { if (s <= k[0]) return (a ? a[1] + (k[1] - a[1]) * (s - a[0]) / (k[0] - a[0] || 1) : k[0] - s > 0.3 ? r.w : k[1]) / 2; a = k; } return (s - a[0] > 0.3 ? r.w : a[1]) / 2; };
/** The line of such a street with a point at every knot, and the half width at each. */
const tapered = (r) => { if (r.tp) return r.tp; const P = [], H = []; let s = 0; r.p.forEach((p, i) => { P.push(p); H.push(halfAt(r, s)); const q = r.p[i + 1]; if (!q) return; const L = Math.hypot(q[0] - p[0], q[1] - p[1]); for (const [k] of r.te) if (k > s + 0.4 && k < s + L - 0.4) { const t = (k - s) / L; P.push([p[0] + (q[0] - p[0]) * t, p[1] + (q[1] - p[1]) * t]); H.push(halfAt(r, k)); } s += L; }); return r.tp = [P, H]; };
/** An offset from the middle, measured for the full width, moved in with the edge. */
const drawn = (r, o) => { const h = r.w / 2; return tapered(r)[1].map(e => Math.abs(o) < h * 0.6 ? o : Math.sign(o) * (e + Math.abs(o) - h)); };
/** The surface of a tapered street, o metres wider on each side. */
export function taperRoad(M, r, o, y, col, tile) { const [P, H] = tapered(r), h = r.w / 2 + o; strip(M, P, drawn(r, -h), drawn(r, h), y, col, tile, 0); for (const i of [0, P.length - 1]) { const e = H[i] + o; for (let k = 0; k < 8; k++) { const A = P[i], a = k * Math.PI / 4, b = a + Math.PI / 4, B = [A[0] + Math.cos(a) * e, A[1] + Math.sin(a) * e], C = [A[0] + Math.cos(b) * e, A[1] + Math.sin(b) * e]; for (const v of [A, C, B]) M.vert([v[0], y, v[1]], [0, 1, 0], [v[0] / tile, v[1] / tile], col); } } }
/** Flat four-cornered piece looking up; a, b = right-hand edge, c, d = left-hand edge (back to front). */
function flat(M, a, b, c, d, y, col, u0 = 0, v0 = 0, u1 = 0, v1 = 0) {
  M.p.push(a[0], y, a[1], b[0], y, b[1], c[0], y, c[1], a[0], y, a[1], c[0], y, c[1], d[0], y, d[1]); M.n.push(0, 1, 0, 0, 1, 0, 0, 1, 0, 0, 1, 0, 0, 1, 0, 0, 1, 0); M.u.push(u0, v1, u1, v1, u1, v0, u0, v1, u1, v0, u0, v0); for (let i = 0; i < 6; i++) M.c.push(col[0], col[1], col[2]);
}
/** Paving between o0 and o1 metres right of a line; its rows run along the street and start at the edge `from`. */
function strip(M, p, o0, o1, y, col, tile, from) { const A = beside(p, o0), C = beside(p, o1); let s = 0; for (let i = 0; i < p.length - 1; i++) { const e = s + Math.hypot(p[i + 1][0] - p[i][0], p[i + 1][1] - p[i][1]); const v = Array.isArray(o0) ? 0 : Math.abs(o0 - from) / tile, w = Array.isArray(o0) || Array.isArray(o1) ? v + Math.hypot(C[i][0] - A[i][0], C[i][1] - A[i][1]) / tile : Math.abs(o1 - from) / tile; flat(M, C[i], C[i + 1], A[i + 1], A[i], y, col, s / tile, v, e / tile, w); s = e; } }
/** Single stones laid one behind the other, `len` metres long, with an open joint between them. */
function stones(M, p, o0, o1, y, len, gap, col, vary) {
  for (let i = 0; i < p.length - 1; i++) { const a = p[i], b = p[i + 1], L = Math.hypot(b[0] - a[0], b[1] - a[1]); if (L < 0.3) continue; const dx = (b[0] - a[0]) / L, dz = (b[1] - a[1]) / L, n = Math.max(1, Math.round(L / len)), at = (s, o) => [a[0] + dx * s - dz * o, a[1] + dz * s + dx * o]; for (let j = 0; j < n; j++) { const s0 = L * j / n + gap / 2, s1 = L * (j + 1) / n - gap / 2, k = 1 - vary * hash(a[0] + j, a[1], 4); flat(M, at(s0, o1), at(s1, o1), at(s1, o0), at(s0, o0), y, mul(col, k), s0 / 6, o0 / 6, s1 / 6, o1 / 6); } }
}
/** fn(x, z, dx, dz, s) every `step` metres along a line, beginning at `first`. */
function along(p, first, step, fn) { let acc = 0, next = first; for (let i = 0; i < p.length - 1; i++) { const a = p[i], b = p[i + 1], L = Math.hypot(b[0] - a[0], b[1] - a[1]); if (L < 1e-3) continue; const dx = (b[0] - a[0]) / L, dz = (b[1] - a[1]) / L; for (; next <= acc + L; next += step) fn(a[0] + dx * (next - acc), a[1] + dz * (next - acc), dx, dz, next); acc += L; } }
const length = (p) => { let L = 0; for (let i = 0; i < p.length - 1; i++) L += Math.hypot(p[i + 1][0] - p[i][0], p[i + 1][1] - p[i][1]); return L; };

// ------------------------------------------------------------------ paving stones
const PAVE = {};
const blots = (g, S, n, seed, cols, r0, r1) => { for (let i = 0; i < n; i++) { const x = hash(i, seed) * S, y = hash(i, seed, 2) * S, r = r0 + hash(i, seed, 3) * (r1 - r0), c = cols[Math.floor(hash(i, seed, 4) * cols.length)]; for (const X of [x - S, x, x + S]) for (const Y of [y - S, y, y + S]) { if (X + r < 0 || X - r > S || Y + r < 0 || Y - r > S) continue; const q = g.createRadialGradient(X, Y, 0, X, Y, r); q.addColorStop(0, `rgba(${c})`); q.addColorStop(1, `rgba(${c.replace(/[\d.]+$/, '0')})`); g.fillStyle = q; g.fillRect(X - r, Y - r, 2 * r, 2 * r); } } };
/** Terrazzo tiles of 40 cm (1.6 m): grey, with a row of dull red ones and some pale ones, marble chips, a raised pattern of small squares. */
const terrazzo = (g, S) => {
  const T = S / 4, C = { r: '#94766b', g: '#a09c91', w: '#b0ab9d' }, P = ['rgrg', 'gwgg', 'grgr', 'gggw']; for (let j = 0; j < 4; j++) for (let i = 0; i < 4; i++) { const x = i * T, y = j * T; g.fillStyle = C[P[j][i]]; g.fillRect(x, y, T, T); g.fillStyle = `rgba(0,0,0,${0.07 * hash(i, j, 3)})`; g.fillRect(x, y, T, T); }
  for (let i = 0; i < 4200; i++) { const r = 0.8 + hash(i, 13) * 1.7; g.fillStyle = ['rgba(240,236,224,0.42)', 'rgba(52,48,44,0.34)', 'rgba(214,190,160,0.32)'][i % 3]; g.fillRect(hash(i, 11) * S, hash(i, 12) * S, r, r); }
  for (let i = 0; i < 16; i++) { const p = i * T / 4; g.fillStyle = i % 4 ? 'rgba(40,36,30,0.20)' : 'rgba(44,40,34,0.62)'; const w = i % 4 ? 2 : 3; g.fillRect(p, 0, w, S); g.fillRect(0, p, S, w); g.fillStyle = 'rgba(255,255,255,0.10)'; g.fillRect(p + w, 0, 1.5, S); g.fillRect(0, p + w, S, 1.5); }
  blots(g, S, 26, 14, ['40,36,28,0.16', '222,214,196,0.10', '52,60,36,0.13'], 30, 120);
};
/** Interlocking "worm" bricks, gạch con sâu (1.8 m): wavy blocks of 22 × 11 cm, dull red with a grey-yellow band. */
const worm = (g, S) => {
  const W = S / 8, H = S / 16, z = (t, P) => { const k = ((t / P) % 1 + 1) % 1; return (k < 0.25 ? k * 4 : k < 0.75 ? 2 - k * 4 : k * 4 - 4) * 4.2; }; g.fillStyle = '#6f665a'; g.fillRect(0, 0, S, S);
  for (let j = -1; j < 17; j++) for (let i = -1; i < 9; i++) {
    const x = i * W + (j & 1 ? W / 2 : 0), y = j * H, k = hash((i + 8) % 8, (j + 16) % 16, 21), band = ((j + 16) % 16) > 12; g.fillStyle = band ? ['#aca188', '#a39a84', '#b3a98f'][Math.floor(k * 3)] : ['#a07769', '#a67e6f', '#997163', '#ad8777'][Math.floor(k * 4)]; g.beginPath();
    const e = 1.1, pt = []; for (let s = 0; s <= 8; s++) pt.push([x + e + (W - 2 * e) * s / 8, y + e + z(x + W * s / 8, W / 2)]); for (let s = 1; s < 4; s++) pt.push([x + W - e + z(y + H * s / 4, H), y + H * s / 4 + (s === 4 ? 0 : z(x + W, W / 2))]); for (let s = 8; s >= 0; s--) pt.push([x + e + (W - 2 * e) * s / 8, y + H - e + z(x + W * s / 8, W / 2)]); for (let s = 3; s > 0; s--) pt.push([x + e + z(y + H * s / 4, H), y + H * s / 4]);
    pt.forEach((p, n) => (n ? g.lineTo(p[0], p[1]) : g.moveTo(p[0], p[1]))); g.closePath(); g.fill(); g.fillStyle = 'rgba(255,255,255,0.07)'; g.fillRect(x + 4, y + 5, W - 8, 3);
  }
  for (let i = 0; i < 2600; i++) { g.fillStyle = i % 2 ? 'rgba(30,24,18,0.22)' : 'rgba(236,226,206,0.16)'; g.fillRect(hash(i, 23) * S, hash(i, 24) * S, 1 + hash(i, 25) * 1.6, 1 + hash(i, 26) * 1.6); } blots(g, S, 30, 27, ['34,30,24,0.20', '216,206,186,0.12', '48,58,32,0.18'], 26, 110);
};
/** Slabs of light grey natural stone, 60 × 30 cm in broken bond (2.4 m), hammered or combed faces. */
const stone = (g, S) => {
  const W = S / 4, H = S / 8; for (let j = 0; j < 8; j++) for (let i = -1; i < 4; i++) { const k = hash((i + 4) % 4, j, 51), x = i * W + (j & 1 ? W / 2 : 0), y = j * H; g.fillStyle = ['#a9a9a3', '#a0a19d', '#b1b0a8', '#989996', '#aaa79b'][Math.floor(k * 5)]; g.fillRect(x, y, W, H); g.fillStyle = 'rgba(44,44,42,0.09)'; if (k * 7 % 1 > 0.5) for (let l = 4; l < W - 3; l += 5) g.fillRect(x + l, y + 4, 2, H - 7); g.fillStyle = 'rgba(48,46,40,0.55)'; g.fillRect(x, y, 2, H); g.fillRect(x, y, W, 2); g.fillStyle = 'rgba(255,255,255,0.13)'; g.fillRect(x + 2, y + 2, W - 2, 1.5); g.fillRect(x + 2, y + 2, 1.5, H - 2); }
  for (let i = 0; i < 5200; i++) { const r = 0.8 + hash(i, 53) * 1.1; g.fillStyle = i % 2 ? 'rgba(40,40,40,0.16)' : 'rgba(244,242,234,0.20)'; g.fillRect(hash(i, 54) * S, hash(i, 55) * S, r, r); } blots(g, S, 24, 56, ['40,38,32,0.13', '226,222,208,0.10', '60,66,44,0.10'], 34, 130);
};
/** Old red pavement blocks, 20 × 10 cm in broken bond (1.6 m): faded to pink-grey, dusty joints, worn faces. */
const brick = (g, S) => {
  const W = S / 8, H = S / 16; g.fillStyle = '#8f8172'; g.fillRect(0, 0, S, S); for (let j = 0; j < 16; j++) for (let i = -1; i < 8; i++) { const k = hash((i + 8) % 8, j, 61), x = i * W + (j & 1 ? W / 2 : 0), y = j * H; g.fillStyle = ['#ad8273', '#b38a7a', '#a67a6c', '#b99484', '#a98a7c', '#b0a090'][Math.floor(k * 5.4)]; g.fillRect(x + 1.2, y + 1.2, W - 2.4, H - 2.4); g.fillStyle = 'rgba(255,255,255,0.09)'; g.fillRect(x + 2, y + 2, W - 5, 2); }
  for (let i = 0; i < 3600; i++) { const r = 0.8 + hash(i, 63) * 1.3; g.fillStyle = i % 2 ? 'rgba(60,46,38,0.16)' : 'rgba(238,226,206,0.18)'; g.fillRect(hash(i, 64) * S, hash(i, 65) * S, r, r); } blots(g, S, 26, 66, ['58,48,38,0.15', '222,210,188,0.16', '74,78,50,0.10'], 30, 120);
};
const PAVES = { checker: [null, -2.05, 3], brick: [brick, -2.25, 1.6], terrazzo: [terrazzo, -2.1, 1.6], worm: [worm, -2.2, 1.8], stone: [stone, -2.3, 2.4] }, paving = (k) => PAVE[k] ||= { tile: PAVES[k][2], mat: new THREE.MeshStandardMaterial({ map: k === 'checker' ? pavementMap(true) : canvasTex(512, 512, (g, w) => PAVES[k][0](g, w), { repeat: true }), vertexColors: true, roughness: 0.93, polygonOffset: true, polygonOffsetFactor: PAVES[k][1], polygonOffsetUnits: PAVES[k][1], name: 'townPave-' + ({ brick: 'worm', checker: 'terrazzo' }[k] || k) }) };
// ------------------------------------------------------------------ what a street looks like
/** A value for both sides or [left, right], seen along the line of the street; right is where o > 0 (a one-way half has its median on the left). */
const two = (v, w) => Array.isArray(v) ? [v[0], v[1]] : [v, w ?? v], pair = (v, usual) => two(v).map(e => e ?? usual);
/** Which share of a street has houses beside it: [left, right]. */
const lined = (town, r) => { const n = [0, 0]; let all = 0; along(r.p, Math.min(4, length(r.p) / 2), 8, (x, z, dx, dz) => { all++; for (const j of [0, 1]) for (const d of [2, 5.5, 9.5]) { const o = (j ? 1 : -1) * (r.w / 2 + d); if (town.insideHouse(x - dz * o, z + dx * o)) { n[j]++; break; } } }); return n.map(v => v / (all || 1)); };
const nameHash = (r) => { let k = 7; for (const c of r.n || '') k = (k * 31 + c.codePointAt(0)) % 9973; return k; };
const PAVED = new Set(['paver', 'checker', 'brick', 'terrazzo', 'worm', 'stone', 'concrete']), OPEN = new Set(['earth', 'grass', 'asphalt', 'none', 0]);      // asphalt: the carriageway simply goes on as an apron
/** Does a street have power poles of its own? */
const hasPoles = (r) => (r.w0 || r.w) >= 5 && r.w <= 13 && length(r.p) > 60;      // w0: its width on the map, before somebody saw how narrow it is
/** The spot s metres along a line: [x, z, dx, dz]. */
const spotAt = (p, s) => { for (let i = 0; i + 1 < p.length; i++) { const a = p[i], b = p[i + 1], L = Math.hypot(b[0] - a[0], b[1] - a[1]); if (L < 1e-3) continue; if (s <= L || i + 2 === p.length) { const t = Math.min(s, L) / L; return [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, (b[0] - a[0]) / L, (b[1] - a[1]) / L]; } s -= L; } return null; };
/** Would wires between two poles run through a house of two storeys or more? */
const cutsHouse = (town, a, b) => {
  const ux = b[0] - a[0], uz = b[1] - a[1], n = Math.ceil(Math.hypot(ux, uz) / 5), ids = new Set(); for (let k = 0; k <= n; k++) for (const i of town.bGrid.get(Math.floor((a[0] + ux * k / n) / 16) + ',' + Math.floor((a[1] + uz * k / n) / 16)) || []) ids.add(i); const side = (p) => ux * (p[1] - a[1]) - uz * (p[0] - a[0]);
  for (const i of ids) { const h = town.houses[i], r = h.r; if ((h.a?.lv ?? h.lv ?? 2) < 2 || h.rt) continue; for (let j = 0, k = r.length - 1; j < r.length; k = j++) { const p = r[k], q = r[j], s0 = side(p), s1 = side(q); if ((s0 > 0) === (s1 > 0)) continue; const t = s0 / (s0 - s1), x = p[0] + (q[0] - p[0]) * t - a[0], z = p[1] + (q[1] - p[1]) * t - a[1], w = (x * ux + z * uz) / (ux * ux + uz * uz); if (w > 0 && w < 1) return true; } } return false;
};
/** Is this spot in front of the gate of a yard or on the path to a door? pad = how far from the middle of an ordinary gate. */
export const atYard = (town, x, z, pad = 2.1) => { const P = plan(town), G = town.gates ??= [...(P ? [] : gatesOf(town.data)), ...(town.data.fn || []).filter(f => f[0] === 'gate').map(f => [(f[3] + f[5]) / 20, (f[4] + f[6]) / 20, 1, 0, Math.hypot(f[5] - f[3], f[6] - f[4]) / 10]), ...(town.data.box || []).filter(b => b[9] === 19).map(b => [b[0] / 10, b[1] / 10, b[2], b[3], b[4] * 2])]; for (const g of G) if (Math.hypot(g[0] - x, g[1] - z) < pad + Math.max(0, g[4] - 3) / 2) return true; return !!P && P.yard(x, z); };
/** The poles of a street, [x, z, dx, dz, are the wires from the one before cut off?], and on which side they stand (1 right, 0 left): the left one, unless the wires would run through houses there and not on the right. */
function poleLine(town, r) {
  if (r.pole) return r.pole; const L = length(r.p), row = (j) => { const e = (r.w / 2 + 0.8) * (j ? 1 : -1), out = []; let bad = 0; const at = (s) => { const q = spotAt(r.p, s), x = q[0] - q[3] * e, z = q[1] + q[2] * e; return town.taken(x, z) || !town.inB(x, z, town.cfg.rect ? 4 : 20) || town.onRoad(x, z, 0.15) || atYard(town, x, z, 1.7) ? null : [x, z, q[2], q[3]]; }, find = (s) => { for (const o of [0, 2.4, -2.4, 4.6, -4.6]) if (s + o > 1 && s + o < L - 1) { const q = at(s + o); if (q) return q; } return null; };
    let prev = null; for (let s = 12; s <= L; s += 38) { const q = find(s); if (!q) continue; if (prev && Math.hypot(q[0] - prev[0], q[1] - prev[1]) < 70 && cutsHouse(town, prev, q)) { const m = find(s - 19), ok = m && !cutsHouse(town, prev, m) && !cutsHouse(town, m, q); if (ok) out.push([...m, false]); else { bad++; q[4] = true; } } out.push(q); prev = q; } return { side: j, list: out, bad }; };
  const one = row(r.o ? 1 : 0); if (r.o || !one.bad) return r.pole = one; const two = row(1); return r.pole = two.bad < one.bad ? two : one;
}
/** Everything about the looks of a street, the missing words filled in (r.sf: README, "Diện mạo đường phố"). pv, vw, tr, td, ts, fc, fo, fh, ld, lw: [left, right]. */
export function looks(town, r) {
  if (r.lk) return r.lk; const s = r.sf || {}, m = r.p[r.p.length >> 1], wide = r.w >= 7 || !!r.o, city = urban(...town.T(m)), share = lined(town, r), k = nameHash(r);
  const usual = r.nv ? [0, 0] : r.pv ? two(r.pv) : share.map(v => city && (wide || v > 0.1) ? wide ? ['paver', 'brick', 'paver'][k % 3] : 'concrete' : v > 0.3 ? wide ? 'earth' : 'concrete' : wide && v > 0.12 ? 'earth' : 'grass'), pv = two(s.pv, s.pr).map((v, j) => v ?? usual[j]);
  return r.lk = { city, wide, share, pv: pv.map(v => PAVED.has(v) || OPEN.has(v) ? v : 'paver'), vw: two(s.vw).map((v, j) => v || (PAVED.has(pv[j]) ? 2.35 : pv[j] === 'earth' || pv[j] === 'asphalt' ? wide ? 2.6 : 1 : wide ? 0.9 : 0.45)), 
    ln: (s.ln && !(r.o && r.w / s.ln < 2.6) ? s.ln : 0) || (r.o ? Math.max(1, Math.round(r.w / 3.5)) : r.w >= 14 ? 4 : 2), cl: s.cl ?? (r.o || r.w < 8 ? 0 : r.w >= 14 && !(s.ln < 4) ? 'yy' : 'y'), ed: s.ed ?? (wide && !city && !r.o && r.w >= 9 ? 1 : 0), za: s.za ?? 1, sp: s.sp || [], zb: s.zb || [],
    tr: s.tr === undefined ? null : pair(s.tr, 0), td: pair(s.td, 9), ts: pair(s.ts, 1.15), to: s.to || 0, lp: s.lp ?? (r.nv || (r.w < 8 && !r.o) ? 0 : r.o ? 'auto' : hasPoles(r) && (s.pw ?? 1) ? 'pole' : 'one'), ls: s.ls || 34, pw: s.pw ?? 1, md: s.md === undefined ? null : String(s.md || 'none').split(','), mo: s.mo ?? 5, fc: pair(s.fc, 0), fo: pair(s.fo, 0), fh: pair(s.fh, 0), fk: pair(s.fk, 0), ld: pair(s.ld, 0), lw: pair(s.lw, 14) };
}
/** What lies beside a street: its tiles, or 'earth', 'grass', 0 = nothing. */
export const paveKind = (r, town) => { if (r.lk || town) { const p = looks(town, r).pv, q = p.find(v => PAVED.has(v)); return q || p[1]; } return r.pv === 'paver' || PAVES[r.pv] ? r.pv : 'paver'; };
/** The kind of tree of a street about which nothing is said: inside the town one kind per street, along country roads the usual ones by stretches. */
const usual = (r, l, x, z) => l.city && r.n ? ['sau', 'xacu', 'sau', 'bang', 'xacu', 'muong', 'phuong', 'sau'][nameHash(r) % 8] : (l.city ? STREET_KINDS : LAND_KINDS)[Math.floor(hash(Math.floor(x / 70), Math.floor(z / 70), 8) * 6)];
/** The trees along a street, [x, z, size, 1, kind]: as said in its looks (tr, td: both sides, every td metres), or else one every 17 m on alternate sides. far.js asks the same question for its light cells. */
export function* streetTrees(town, r, own) {
  if (r.k !== 'r') return; const l = looks(town, r), said = l.tr && (l.tr[1] || (!r.o && l.tr[0])); if (l.tr ? !said : (r.w < 8 && !r.o) || own.has(r.n)) return; const L = length(r.p), open = (j) => OPEN.has(l.pv[j]);
  const seen = said ? [...(town.data.tree || []), ...(town.data.tr || []), ...(town.data.pp || [])] : [], spot = (x, z, pad) => !atYard(town, x, z) && !seen.some(e => Math.hypot(e[0] / 10 - x, e[1] / 10 - z) < 4) && !town.taken(x, z) && town.inB(x, z, town.cfg.rect ? 6 : 40) && !town.onRoad(x, z, pad), out = []; const at = (j) => (r.w / 2 + (l.to || (open(j) ? 1.7 : 1.15))) * (j ? 1 : -1), off = (s, j) => { if (!l.pw || !hasPoles(r) || j !== poleLine(town, r).side) return 0; const d = ((s - 12 + 1919) % 38) - 19; return Math.abs(d) < 1.5 ? (d < 0 ? -1.5 : 1.5) - d : 0; };      // off: a step aside where a power pole stands
  if (!l.tr) { let side = 1; along(r.p, 9, r.o ? 22 : 17, (x, z, dx, dz, q) => { const j = r.o || side > 0 ? 1 : 0, o = at(j), s = off(q, j), X = x - dz * o + dx * s, Z = z + dx * o + dz * s; side = -side; if (spot(X, Z, 0.4)) out.push([X, Z, (l.city ? 0.95 : 0.85) + hash(X, Z) * 0.45, 1, usual(r, l, X, Z), dx, dz, !open(j)]); }); yield* out; return; }
  for (const j of r.o ? [1] : [0, 1]) { const list = String(l.tr[j] || '').split(',').filter(isKind), step = l.td[j]; if (!list.length) continue; let i = 0; along(r.p, Math.min(L / 2, step * (j ? 0.35 : 0.8)), step, (x, z, dx, dz, q) => { const o = at(j) + (open(j) ? (hash(x, z, 4) - 0.5) * 0.9 : 0), e = (hash(z, x, 5) - 0.5) * Math.min(2, step * 0.2), s = e + off(q + e, j), X = x - dz * o + dx * s, Z = z + dx * o + dz * s, k = list[i++ % list.length]; if (spot(X, Z, 0.4)) out.push([X, Z, l.ts[j] * (0.86 + hash(X, Z) * 0.3), 1, k, dx, dz, !open(j)]); }); }
  yield* out;
}
/** The kind of a surveyed tree about which the survey only says that it is there: the one of its street (looks: tr), if that is known. */
export function kindHere(town, x, z) { if (!(town.said ??= town.roads.some(r => r.sf?.tr))) return undefined; let best = 14, out; for (const r of town.roads) if (r.sf?.tr && town.nearBox(r, x, z, 14)) for (let i = 0; i + 1 < r.p.length; i++) { const a = r.p[i], c = r.p[i + 1], dx = c[0] - a[0], dz = c[1] - a[1], l = Math.hypot(dx, dz) || 1, t = Math.max(0, Math.min(l, ((x - a[0]) * dx + (z - a[1]) * dz) / l)), e = Math.hypot(x - a[0] - dx / l * t, z - a[1] - dz / l * t) - r.w / 2; if (e < best) { best = e; const k = looks(town, r).tr[r.o || (z - a[1]) * dx > (x - a[0]) * dz ? 1 : 0]; out = k ? String(k).split(',')[0] : undefined; } } return isKind(out || '') ? out : undefined; }
/** Surveyed palms (data.palm, tenths of metres): one cluster each; two points right beside each other are one larger cluster. */
export const palmTrees = (list) => { const P = (list || []).map(([x, z]) => [x / 10, z / 10]), out = []; P.forEach((p, i) => { if (P.slice(0, i).some(q => Math.hypot(q[0] - p[0], q[1] - p[1]) < 2.2)) return; const pair = P.slice(i + 1).find(q => Math.hypot(q[0] - p[0], q[1] - p[1]) < 2.2); out.push([pair ? (p[0] + pair[0]) / 2 : p[0], pair ? (p[1] + pair[1]) / 2 : p[1], 0.95 + hash(p[0], p[1], 3) * 0.22, 1, pair || hash(p[1], p[0], 3) < 0.45 ? 'co' : 'co2']); }); return out; };
/** All poles of a cell (openland.js plants nothing beside them). */
export const poleSpots = (town) => town.roads.flatMap(r => r.k === 'r' && hasPoles(r) && looks(town, r).pw ? poleLine(town, r).list : []).concat((town.data.pp || []).map(p => [p[0] / 10, p[1] / 10, p[2], p[3]]));
/** Nameless lanes and "ngõ" are laid with concrete, the streets with asphalt, unless something else is said (looks: su). A track of beaten earth counts as concrete here: it lies as low as that and has another colour. */
export const isConcrete = (r) => r.sf?.su ? r.sf.su !== 'asphalt' : r.w <= 5.5 && !r.o && (!r.n || /^(Ngõ|Ngách|Hẻm)/i.test(r.n)), isEarth = (r) => r.s === 'e' || r.sf?.su === 'earth';

const DUST = [2.1, 2.25, 2.55];      // makes the brown yard earth the pale grey-beige dust of a road side
const UP = [0, 1, 0];
// Strips beside the asphalt (TREAD earth, VERGES grass) are painted with it: a mesh of their own would cost a draw call per cell.
const TREAD = tar(1.4, 1.2, 0.84), VERGES = tar(1.12, 0.94, 0.47), SOD = tar(0.72, 0.78, 0.33); let VERGE = null; const vergeMat = (SH) => VERGE ||= Object.assign(SH.earth.clone(), { polygonOffsetFactor: -3.4, polygonOffsetUnits: -3.4, name: 'townEarth' });
/** How far the pavement of a main street q reaches: the verge of a lane r stops at its back. */
const walk = (town, q, r) => { if (q.w <= r.w || (q.w < 7 && !q.o)) return 0; if (q.wk === undefined) { const l = q.lk || town.roads.includes(q) ? looks(town, q) : null; q.wk = l ? Math.max(...l.pv.map((v, j) => (PAVED.has(v) ? l.vw[j] : 0))) : 1.9; } return q.wk; };
/** Paved ground: pavements, slabs and squares of the surveys, and the grounds of hand-made places. No grass grows there. */
export function laid(town, x, z) {
  let G = town.laidG; if (!G) { G = town.laidG = new Map(); const d = town.data; for (const l of [d.pave, d.slab, d.plaza, d.np, ...(d.lm || []).map(e => e[7])]) for (const p of l || []) { const r = p.map(v => [v[0] / 10, v[1] / 10]), X = r.map(v => v[0]), Z = r.map(v => v[1]); for (let a = Math.floor(Math.min(...X) / 12); a <= Math.floor(Math.max(...X) / 12); a++) for (let b = Math.floor(Math.min(...Z) / 12); b <= Math.floor(Math.max(...Z) / 12); b++) { const k = a + ',' + b; (G.get(k) || G.set(k, []).get(k)).push(r); } } }
  if (onPlot(x, z) || town.blocks?.some(b => pointInPoly(x, z, b.r)) || town.green?.some(g => g.k === 'c' && pointInPoly(x, z, g.r))) return true; if (!G.size) return false; const l = G.get(Math.floor(x / 12) + ',' + Math.floor(z / 12)); return !!l && l.some(r => pointInPoly(x, z, r));
}
/** Does another street run over this spot beside r? */
const crossed = (town, r, x, z, pad) => town.streets.some(q => q !== r && q.k === 'r' && ((q.w0 || q.w) > 4 || q.n) && town.nearRoad(q, x, z, pad));
/** A strip of trodden earth beside a street (side s = 1 right, -1 left) from its edge to `wide` metres out: bare and dusty at the asphalt, more and more grass towards the land, in patches; both edges wander, dust lies over the edge of the asphalt. col: how it is at the asphalt. */
function ragged(town, M, r, s, wide, col) {
  const P = [], w = r.w / 2, L = length(r.p), n = Math.max(1, Math.round(L / 3.2)), sod = (k, g) => [col[0] + (SOD[0] - col[0]) * g, col[1] + (SOD[1] - col[1]) * g, col[2] + (SOD[2] - col[2]) * g].map(v => v * k); along(r.p, 0, L / n - 1e-6, (x, z, dx, dz, at0) => { const a = (r.te ? halfAt(r, at0) : w) - 0.05 - hash(x, z, 6) * Math.min(0.45, wide * 0.4), b = w + wide * (0.72 + hash(z, x, 7) * 0.5), k = 0.9 + hash(x, z, 8) * 0.2, g = hash(z, x, 9), at = (o) => [x - dz * o * s, z + dx * o * s]; P.push([[at(a), sod(k, 0)], [at(a + (b - a) * (0.35 + hash(x, z, 10) * 0.35)), sod(k, g * g * 0.9)], [at(b), sod(k * 0.96, 0.45 + g * 0.55)]]); });
  const y0 = 0.0347 + Math.max(0, town.roads.indexOf(r)) % 3 * 0.001;
  const V = ([p, c]) => M.vert([p[0], y0, p[1]], UP, [p[0] / 5, p[1] / 5], c), near = town.streets.filter(q => { if (q === r || q.k !== 'r' || ((q.w0 || q.w) <= 4 && !q.n)) return false; town.nearBox(r, 0, 0, 0); town.nearBox(q, 0, 0, 0); return q.bb[0] < r.bb[1] + 9 && q.bb[1] > r.bb[0] - 9 && q.bb[2] < r.bb[3] + 9 && q.bb[3] > r.bb[2] - 9; }), over = (x, z, pad) => near.some(q => town.nearRoad(q, x, z, pad + walk(town, q, r))) || laid(town, x, z), bad = ([p], pad) => over(p[0], p[1], pad);
  for (let i = 0; i + 1 < P.length; i++) { const [a, m, b] = P[i], [c, e, d] = P[i + 1]; if (near.length && (over((b[0][0] + d[0][0]) / 2, (b[0][1] + d[0][1]) / 2, 0.2) || over((a[0][0] + c[0][0]) / 2, (a[0][1] + c[0][1]) / 2, -0.1) || bad(b, -0.1) || bad(d, -0.1) || bad(a, -0.5) || bad(c, -0.5))) continue; for (const [p, q, x, y] of wide > 1 ? [[a, m, e, c], [m, b, d, e]] : [[a, b, d, c]]) for (const v of s > 0 ? [p, q, x, p, x, y] : [p, x, q, p, y, x]) V(v); }
}
/** Concrete lanes that cross or meet lie a millimetre above one another (r.cy, three heights below the asphalt): in one plane their different greys would flicker. */
export function laneHeights(roads) {
  const L = roads.filter(r => r.k === 'r').map(r => { const X = r.p.map(p => p[0]), Z = r.p.map(p => p[1]), h = r.w / 2 + 0.1; return { r, b: [Math.min(...X) - h, Math.max(...X) + h, Math.min(...Z) - h, Math.max(...Z) + h], n: -1 }; }).sort((a, b) => a.r.w - b.r.w);
  const near = (p, a, b) => { const dx = b[0] - a[0], dz = b[1] - a[1], t = Math.max(0, Math.min(1, ((p[0] - a[0]) * dx + (p[1] - a[1]) * dz) / (dx * dx + dz * dz || 1))); return Math.hypot(p[0] - a[0] - dx * t, p[1] - a[1] - dz * t); }, side = (p, a, b) => (b[0] - a[0]) * (p[1] - a[1]) - (b[1] - a[1]) * (p[0] - a[0]);
  const meet = (A, B) => { if (A.b[0] > B.b[1] || A.b[1] < B.b[0] || A.b[2] > B.b[3] || A.b[3] < B.b[2]) return false; const P = A.r.p, Q = B.r.p, d = (A.r.w + B.r.w) / 2; for (let i = 1; i < P.length; i++) for (let j = 1; j < Q.length; j++) { const a = P[i - 1], b = P[i], c = Q[j - 1], e = Q[j]; if (Math.min(near(a, c, e), near(b, c, e), near(c, a, b), near(e, a, b)) < d || (side(a, c, e) * side(b, c, e) < 0 && side(c, a, b) * side(e, a, b) < 0)) return true; } return false; };
  L.forEach((A, i) => { const used = [0, 0, 0]; for (let j = 0; j < i; j++) if (meet(A, L[j])) used[L[j].n]++; A.n = used.indexOf(Math.min(...used)); A.r.cy = 0.0272 + A.n * 0.001; });
}
/** Pavements, gutters, kerbs, verges, drain covers. asph: the mesh of the asphalt; paver tiles go into town.pav, concrete into the yards (town.court). only: just these streets (in the old village, where the others have none). */
export function pavements(town, ctx, asph, only = null) {
  const own = {}, bag = (k) => k === 'paver' ? [town.pav, 3] : k === 'concrete' ? [town.court, 4] : [own[k] ||= new Mesher(), paving(k).tile], all = (only || town.roads).filter(r => r.k === 'r'), wide = all.filter(r => (r.w >= 7 || r.o) && (!r.nv || r.sf?.pv !== undefined)).sort((a, b) => a.w - b.w), tufts = [], land = plan(town);
  for (const r of all) {
    const k = 0.8 + hash(r.p[0][0], r.p[0][1], 3) * 0.12, c = [k, k, k * 0.98]; if (isEarth(r)) continue; if (r.nv && r.sf?.pv === undefined) { town.court.ribbon(r.p, r.w + 1.7, 0.0142 + Math.max(0, town.roads.indexOf(r)) % 3 * 0.001, c, 4); continue; }      // nv: no pavement there, only the concrete slabs of the drain beside the asphalt
    const l = looks(town, r), hard = l.pv.map(v => PAVED.has(v)), out = r.w >= 5 ? 2.4 : 0.75; if (hard[0] && hard[1]) town.court.ribbon(r.p, r.w + out * 2, 0.015, c, 4); else for (const j of [0, 1]) if (hard[j]) strip(town.court, r.p, j ? 0 : -r.w / 2 - out, j ? r.w / 2 + out : 0, 0.015, c, 4, 0);
    for (const j of r.o ? [1] : [0, 1]) if (l.pv[j] === 'asphalt') strip(asph, r.p, j ? r.w / 2 - 0.2 : -r.w / 2 - l.vw[j], j ? r.w / 2 + l.vw[j] : 0.2 - r.w / 2, 0.0308, tar(1.04, 1.02, 0.96), 6, 0);
    for (const j of r.o ? [1] : [0, 1]) if (l.pv[j] === 'earth' || (l.pv[j] === 'grass' && ((r.w0 || r.w) >= 4.5 || r.n))) { ragged(town, asph, r, j ? 1 : -1, l.vw[j], l.pv[j] === 'earth' ? TREAD : VERGES); if (l.pv[j] === 'grass' && (r.w0 || r.w) >= 5 && l.share[j] < 0.4) along(r.p, 1, 0.8, (x, z, dx, dz) => { for (let i = 0; i < 2; i++) { const o = (j ? 1 : -1) * (r.w / 2 + l.vw[j] * 0.55 + hash(x, z, i + 21) ** 1.6 * 2.6), X = x - dz * o, Z = z + dx * o; if (land ? land.free(X, Z) && land.road(X, Z) > 0.25 && land.house(X, Z) > 0.3 : !town.taken(X, Z) && town.inB(X, Z)) { if (!town.onRoad(X, Z, 0.35) && !laid(town, X, Z) && !town.insideHouse(X, Z) && !town.streets.some(q => q !== r && walk(town, q, r) && town.nearRoad(q, X, Z, walk(town, q, r)))) tufts.push([X, Z]); } } }); }
  }
  wide.forEach((r, i) => {      // the wider the street, the higher its tiles: at a corner one pattern ends at the other
    const l = looks(town, r), y = 0.018 + (i % 10) * 0.0005, e = r.w / 2 + 0.36, t = 0.94 + hash(i, r.w, 5) * 0.1, sides = (r.o ? [1] : [1, 0]).filter(j => PAVED.has(l.pv[j])); if (!sides.length) return;
    for (const j of sides) { const [M, tile] = bag(l.pv[j]), far = r.w / 2 + l.vw[j]; if (far > e + 0.1) strip(M, r.te ? tapered(r)[0] : r.p, r.te ? (j ? drawn(r, e) : tapered(r)[0].map(() => -far)) : j ? e : -far, r.te ? (j ? tapered(r)[0].map(() => far) : drawn(r, -e)) : j ? far : -e, l.pv[j] === 'concrete' ? 0.0152 + Math.max(0, town.roads.indexOf(r)) % 3 * 0.001 : y, l.pv[j] === 'concrete' ? [t * 1.04, t * 1.03, t] : [t, t, t], tile, j ? e : -e); }
    if (r.te) taperRoad(asph, r, 0.38, 0.0248, GUTTER, 6); else if (sides.length > 1 || r.o) asph.ribbon(r.p, r.w + 0.76, 0.0248, GUTTER, 6); else strip(asph, r.p, sides[0] ? 0 : -r.w / 2 - 0.38, sides[0] ? r.w / 2 + 0.38 : 0, 0.0248, GUTTER, 6, 0);
    for (const j of sides) if (r.te) { const E = beside(tapered(r)[0], drawn(r, j ? r.w / 2 : -r.w / 2)); stones(asph, E, j ? 0.12 : -0.36, j ? 0.36 : -0.12, 0.0260, 1, 0.03, KERB, 0.24); } else stones(asph, r.p, j ? r.w / 2 + 0.12 : -e, j ? e : -r.w / 2 - 0.12, 0.0260, 1, 0.03, KERB, 0.24);
    for (const j of sides) { const s = j ? 1 : -1; let was = null; along(r.p, 0.01, 6, (x, z, dx, dz, s0) => { const at = (o) => [x - dz * o * s, z + dx * o * s], h = halfAt(r, s0), e = [at(h - 0.02), at(h - 0.35 - hash(x, z, 6) * 0.7)], m = was && [(was[0][0] + e[0][0]) / 2, (was[0][1] + e[0][1]) / 2]; if (was && !crossed(town, r, ...m, 0.3)) { const q = tar(1.17, 1.13, 1.04), V = (p) => [p[0], 0.0332, p[1]], U = (p) => [p[0] / 6, p[1] / 6]; asph.tri(V(was[0]), V(e[0]), V(e[1]), U(was[0]), U(e[0]), U(e[1]), q, [0, 1, 0]); asph.tri(V(was[0]), V(e[1]), V(was[1]), U(was[0]), U(e[1]), U(was[1]), q, [0, 1, 0]); } was = e; }); }      // dust along the kerb
  });
  /** A piece q (its first edge runs along the street) laid with tiles. */
  const lay = (q, y, kind) => {
    const [M, tile] = bag(kind); if (kind === 'paver') return M.poly(q, y, [1, 0.97, 0.95], 3);
    const L = Math.hypot(q[1][0] - q[0][0], q[1][1] - q[0][1]) || 1, dx = (q[1][0] - q[0][0]) / L, dz = (q[1][1] - q[0][1]) / L, from = M.u.length; M.poly(q, y, [1, 1, 1], 1); for (let i = from; i < M.u.length; i += 2) { const x = M.u[i], z = M.u[i + 1]; M.u[i] = (x * dx + z * dz) / tile; M.u[i + 1] = (z * dx - x * dz) / tile; }
  };
  if (!only) for (const p of town.data.slab || []) lay(p.map(v => [v[0] / 10, v[1] / 10]), 0.0245, 'stone');
  if (!only) for (const p of town.data.pave || []) {      // wide pavements of a surveyed street: pieces of 20 m, laid like the rest of that street
    const q = p.map(v => [v[0] / 10, v[1] / 10]), m = [(q[0][0] + q[2][0]) / 2, (q[0][1] + q[2][1]) / 2]; let best = null, bd = 1e9; for (const r of town.roads) if (r.nv || r.pv || wide.includes(r)) for (let i = 0; i < r.p.length - 1; i++) { const a = r.p[i], b = r.p[i + 1], dx = b[0] - a[0], dz = b[1] - a[1], t = Math.max(0, Math.min(1, ((m[0] - a[0]) * dx + (m[1] - a[1]) * dz) / (dx * dx + dz * dz || 1))), d = Math.hypot(m[0] - a[0] - dx * t, m[1] - a[1] - dz * t); if (d < bd) { bd = d; best = r; } }
    const kind = best && !best.nv ? paveKind(best, town) : 'paver'; if (best?.nv || kind === 'concrete') town.court.poly(q, 0.0165, [0.9, 0.9, 0.88], 4); else if (kind === 'earth' || !PAVED.has(kind)) asph.poly(q, 0.0165, TREAD, 6); else lay(q, 0.016, kind);      // nv: concrete aprons that join the asphalt
  }
  for (const r of all) if (r.w >= 4 && !r.te && isConcrete(r)) { const l = looks(town, r); if (l.share[0] + l.share[1] < 0.3) continue; const s = hash(r.p[0][0], r.p[0][1], 6) < 0.5 ? 1 : -1, a = s * (r.w / 2 - 0.62), b = s * (r.w / 2 - 0.16); strip(asph, r.p, Math.min(a, b), Math.max(a, b), 0.0303, tar(0.7, 0.68, 0.62), 6, a); stones(asph, r.p, Math.min(a, b) + 0.02, Math.max(a, b) - 0.02, 0.0313, 1.1, 0.05, tar(1.3, 1.28, 1.22), 0.3); }      // the covered drain along one side of a lane
  for (const k in own) if (own[k].p.length) { const m = own[k].build(paving(k).mat, { cast: false }); ctx.root.add(m); }
  blocks(town, ctx.root, tufts, 60, 34, (l) => [weeds(l)]);
}
export const laneColour = (r) => { const k = 0.92 + hash(r.p[0][0], r.p[0][1], 2) * 0.16; return isEarth(r) ? mul(tar(1.3, 1.02, 0.72), k) : mul(r.w0 && !r.n ? CLAYED : CONCRETE, k); };      // a track of beaten earth
/** Between the two ruts of an earth track the grass goes on, in pieces of uneven width. */
export function rutGrass(M, r) { if (r.w < 1.8) return; const C = tar(0.62, 0.66, 0.32), P = []; along(r.p, 0, 2.6, (x, z, dx, dz) => { const h = 0.16 + hash(x, z, 91) * 0.3, o = (hash(z, x, 92) - 0.5) * 0.3; P.push([[x - dz * (o - h), z + dx * (o - h)], [x - dz * (o + h), z + dx * (o + h)], hash(x, z, 93)]); }); for (let i = 0; i + 1 < P.length; i++) { const [a, b, k] = P[i], [c, d] = P[i + 1]; if (k < 0.12) continue; flat(M, b, d, c, a, 0.0325, mul(C, 0.85 + k * 0.4), a[0] / 6, a[1] / 6, d[0] / 6, d[1] / 6); } }

/** Square bed of soil with a stone frame round a street tree; dx, dz = along the street. */
export function treePit(asph, x, z, dx, dz) {
  const sq = (h, y, c) => flat(asph, [x + dx * -h - dz * h, z + dz * -h + dx * h], [x + dx * h - dz * h, z + dz * h + dx * h], [x + dx * h + dz * h, z + dz * h - dx * h], [x - dx * h + dz * h, z - dz * h - dx * h], y, c, 0, 0, h / 3, h / 3); const k = hash(x, z, 9) * 0.2; sq(0.6, 0.0378, mul(KERB, 1 - k)); sq(0.47, 0.039, tar(0.42 - k, 0.29 - k * 0.6, 0.18 - k * 0.3));
}
/** Manhole covers in the lanes, grates of the street drains at the kerb (into the mesh of the road paint, which lies on top). */
export function covers(town, paint) {
  const IRON = [0.1, 0.1, 0.1], EDGE = [0.3, 0.295, 0.28], disc = (x, z, r, y, c) => { for (let i = 0; i < 10; i++) { const a = i * 0.6283, b = a + 0.6283; paint.tri([x, y, z], [x + Math.cos(b) * r, y, z + Math.sin(b) * r], [x + Math.cos(a) * r, y, z + Math.sin(a) * r], [0, 0], [0, 0], [0, 0], c, [0, 1, 0]); } };
  for (const r of town.roads) {
    if (r.k !== 'r' || r.w < 5 || town.spans?.includes(r) || (!r.n && !looks(town, r).city)) continue; const h0 = hash(r.p[0][0], r.p[0][1], 11), P = (x, z, dx, dz, s, o) => [x + dx * s - dz * o, z + dz * s + dx * o], rect = (x, z, dx, dz, s0, s1, o0, o1, y, c) => flat(paint, P(x, z, dx, dz, s0, o1), P(x, z, dx, dz, s1, o1), P(x, z, dx, dz, s1, o0), P(x, z, dx, dz, s0, o0), y, c);
    along(r.p, 9 + h0 * 24, 47, (x, z, dx, dz, s) => { const o = (r.w >= 7 ? 0.24 : 0.12) * r.w * (hash(s, h0) < 0.5 ? -1 : 1), [X, Z] = P(x, z, dx, dz, 0, o); if (!town.inB(X, Z)) return; if (hash(s, h0, 3) < 0.35) { rect(X, Z, dx, dz, -0.46, 0.46, -0.46, 0.46, 0.0462, EDGE); rect(X, Z, dx, dz, -0.4, 0.4, -0.4, 0.4, 0.0473, IRON); } else disc(X, Z, 0.42, 0.0462, EDGE); disc(X, Z, 0.35, 0.0485, [0.17, 0.168, 0.16]); disc(X, Z, 0.31, 0.0496, IRON); for (let i = -2; i <= 2; i++) rect(X, Z, dx, dz, -0.24, 0.24, i * 0.1 - 0.02, i * 0.1 + 0.02, 0.0508, [0.19, 0.188, 0.18]); });
    if (r.w >= 7) along(r.p, 6 + h0 * 14, 27, (x, z, dx, dz) => { for (const sd of r.o ? [1] : [1, -1]) { const o = sd * (r.w / 2 - 0.2), [X, Z] = P(x, z, dx, dz, 0, o); if (!town.inB(X, Z) || town.streets.some(q => q !== r && q.k === 'r' && town.nearRoad(q, X, Z, 0.4))) continue; rect(X, Z, dx, dz, -0.45, 0.45, -0.17, 0.17, 0.0462, [0.05, 0.05, 0.05]); for (let i = 0; i < 8; i++) rect(X, Z, dx, dz, -0.42 + i * 0.112, -0.36 + i * 0.112, -0.15, 0.15, 0.044, [0.24, 0.237, 0.23]); } });
  }
}

// ------------------------------------------------------------------ garden walls, planted medians (into the meshes of the houses, like all that follows)
const CAP = lin('#a8a498'), PAINTS = ['#e0cf9e', '#d8d4c6', '#c3cdb4', '#d9b98c', '#b9c4c8'].map(lin), MORTAR = lin('#a09c92'), IRONS = ['#3a3d40', '#4f6a5c', '#d8d6cc', '#6a4a3a'].map(lin);
/** Does a guessed garden wall (or its gate) run beside or through a fence that was seen, along a street (looks: fc) or on its own? */
export function fenced(town, a, b) {
  const m = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2], S = town.seenFences ??= [...(town.data.fn || []).flatMap(([, , , ...q]) => Array.from({ length: (q.length >> 1) - 1 }, (_, i) => [q[i * 2] / 10, q[i * 2 + 1] / 10, q[i * 2 + 2] / 10, q[i * 2 + 3] / 10])), ...(town.data.box || []).filter(e => e[9] > 10 && e[9] !== 23).map(([x, z, dx, dz, hu]) => [x / 10 - dx * hu, z / 10 - dz * hu, x / 10 + dx * hu, z / 10 + dz * hu])], gap = (p, s) => { const dx = s[2] - s[0], dz = s[3] - s[1], t = Math.max(0, Math.min(1, ((p[0] - s[0]) * dx + (p[1] - s[1]) * dz) / (dx * dx + dz * dz || 1))); return Math.hypot(p[0] - s[0] - dx * t, p[1] - s[1] - dz * t); }, turn = (p, q, r) => (q[0] - p[0]) * (r[1] - p[1]) - (q[1] - p[1]) * (r[0] - p[0]);
  for (const s of S) { if ([a, m, b].some(p => gap(p, s) < 1.8)) return true; const c = [s[0], s[1]], d = [s[2], s[3]]; if (turn(a, b, c) * turn(a, b, d) < 0 && turn(c, d, a) * turn(c, d, b) < 0) return true; }
  for (const r of town.roads) { if (r.k !== 'r' || !r.sf?.fc || !town.nearBox(r, ...m, 14)) continue; const q = roadPoint(r, ...m); if (!q) continue; const j = (m[1] - q[1]) * q[2] - (m[0] - q[0]) * q[3] > 0 ? 1 : 0, l = looks(town, r); if (FENCES[l.fc[j]] && !(r.o && !j) && Math.hypot(m[0] - q[0], m[1] - q[1]) < r.w / 2 + (l.fo[j] || l.vw[j] + 0.4) + 3) return true; } return false;
}
/** The two posts of a yard gate and its iron leaf, standing open. */
function yardGate(ctx, [x, z, dx, dz, w]) {
  const e = hash(x, z, 34), c = e < 0.4 ? PAINTS[Math.floor(e * 12.4)] : e < 0.7 ? MORTAR : PAINTS[0], iron = IRONS[Math.floor(hash(z, x, 33) * IRONS.length)], W = { x: x - dx * w / 2, z: z - dz * w / 2, dx, dz, nx: -dz, nz: dx, L: w }, H = 1.75 + e * 0.35, foot = mul(c, 0.66); for (const s of [0, w]) { F.box(W, s - 0.17, s + 0.17, 0, H, -0.17, 0.17, FLAT, foot, c, 47); F.box(W, s - 0.23, s + 0.23, H, H + 0.09, -0.23, 0.23, FLAT, CAP, CAP, 63); ctx.coll.post(W.x + dx * s, W.z + dz * s, 0.2, 1.8); }
  for (const s of e < 0.75 ? [0.2, w - 0.2] : [0.2]) { const r = ctx.town.road?.(x, z) || 1, L = { x: W.x + dx * s, z: W.z + dz * s, dx: W.nx * r, dz: W.nz * r, nx: -W.nz * r, nz: W.nx * r }; F.face(L, 0.05, w / 2 - 0.1, 0.12, 0.8, 0.015, FLAT, mul(iron, 0.8), iron); F.back(L, 0.05, w / 2 - 0.1, 0.12, 0.8, -0.015, FLAT, mul(iron, 0.7), iron); B.face(L, 0.05, w / 2 - 0.1, 0.8, H - 0.12, 0, BIT.bars, iron); }
}
/** Low walls along a street where no house can stand: grey mortar, old paint, raw brick, or an iron railing between small pillars. */
export function gardenWalls(town, ctx) {
  for (const g of plan(town)?.gates || []) if (town.inB(g[0], g[1]) && !town.data.box?.some(b => Math.hypot(b[0] / 10 - g[0], b[1] / 10 - g[1]) < b[4] + 1.5) && !fenced(town, [g[0] - g[2] * g[4], g[1] - g[3] * g[4]], [g[0] + g[2] * g[4], g[1] + g[3] * g[4]])) yardGate({ ...ctx, town: { road: (x, z) => { const P = plan(town), n = [-g[3], g[2]]; return P.road(x + n[0] * 2.4, z + n[1] * 2.4) > P.road(x - n[0] * 2.4, z - n[1] * 2.4) ? 1 : -1; } } }, g);      // its leaf opens away from the street
  for (const w of town.walls) {
    const k = hash(w[0][0], w[0][1], 31) * (w.h ? 0.7 : 1), kind = w.c ? w.c === '#a5583f' ? 2 : 0 : k < 0.28 ? 0 : k < 0.52 ? 1 : k < 0.7 ? 2 : 3, c = w.c ? lin(w.c) : kind === 1 ? PAINTS[Math.floor(hash(w[0][1], w[0][0], 32) * PAINTS.length)] : MORTAR, H = w.h || (kind === 3 ? 0.62 : 0.95), S = kind === 2 ? STRIP.brick : STRIP.plaster, iron = IRONS[Math.floor(hash(w[0][0], w[0][1], 33) * IRONS.length)], foot = mul(c, 0.62);
    for (let i = 0; i < w.length - 1; i++) {
      const W = wall(w[i], w[i + 1]), L = W.L; if (L < 0.2) continue; ctx.coll.seg(w[i], w[i + 1], 0.24, 0, Math.max(1.6, H));
      for (let s = 0; s < L; s += 12) { const e = Math.min(L, s + 12), u = hash(W.x + s, W.z) * (14 - (e - s)), t = stripUV(S, u, u + e - s, kind === 2 ? 0.2 : 0, kind === 2 ? 0.2 + H : H * 1.4); F.face(W, s, e, 0, H, 0.09, t, foot, c); F.back(W, s, e, 0, H, -0.09, t, foot, c); }
      F.left(W, 0, -0.09, 0.09, 0, H, FLAT, foot, c); F.right(W, L, -0.09, 0.09, 0, H, FLAT, foot, c); F.box(W, -0.04, L + 0.04, H, H + 0.09, -0.14, 0.14, FLAT, CAP, CAP, 47); if (kind !== 3) continue;
      const n = Math.max(1, Math.round(L / 2.6)); for (let j = 0; j <= n; j++) { const s = L * j / n; F.box(W, s - 0.11, s + 0.11, H, 1.56, -0.11, 0.11, FLAT, c, CAP, 47); if (j < n) B.face(W, s + 0.11, L * (j + 1) / n - 0.11, H + 0.09, 1.46, 0, BIT.bars, iron); }
    }
  }
}
/** Part of the leaf picture. */
const leaf = (a, b, c, d) => { const T = tileUV(BAY.leaf); return [T[0] + (T[2] - T[0]) * a, T[1] + (T[3] - T[1]) * b, T[0] + (T[2] - T[0]) * c, T[1] + (T[3] - T[1]) * d]; };
/** A clipped bush or hedge of a surveyed street (tools/survey: a leaf-green box hu × hv from y0 to y): leaves instead of bare faces, a little narrower at the top. */
export function hedgeBox(x, z, dx, dz, hu, hv, y0, y, c) {
  const W = { x, z, dx, dz, nx: -dz, nz: dx }, lo = mul(c, 0.36), hi = mul(c, 0.86), a = Math.min(0.12, hu * 0.16), b = Math.min(0.12, hv * 0.16), v = hash(x, z, 42) * 0.7, t = (l) => leaf(0, v, Math.min(1, l / 2.4), Math.min(1, v + (y - y0) / 3.3)), P = (s, h, o) => xyz(W, s, h, o), A = [P(-hu, y0, hv), P(hu, y0, hv), P(hu, y0, -hv), P(-hu, y0, -hv)], C = [P(-hu + a, y, hv - b), P(hu - a, y, hv - b), P(hu - a, y, -hv + b), P(-hu + a, y, -hv + b)];
  for (let i = 0; i < 4; i++) { const j = (i + 1) % 4; F.quad(A[i], A[j], C[j], C[i], t(i % 2 ? 2 * hv : 2 * hu), lo, hi); } F.up(W, -hu + a, hu - a, -hv + b, hv - b, y, leaf(0, v, Math.min(1, hu / 1.2), Math.min(1, v + hv / 1.65)), hi);
}
/** The strip down the middle of a divided road: kerb, lawn, and what grows there, by the looks of the street (md, a list with commas): hedge = clipped rows along its edges, round · flower = bushes,
 *  cycad = vạn tuế, palm = clusters of short palms, grass · earth · stone = only that ground, rw = kerb painted red and white, block = red and white concrete blocks and nothing planted. Two-armed lamps stand in it.
 *  rows = two narrow low hedges with bare earth between them, h35 … h60 = how high the leaves reach above the asphalt (cm), rwe = the kerb is painted only in the last 7 m before an end, clip · red = clipped balls, green · dark red.
 *  A piece of a surveyed strip (town.med) may say: k = never open, x = only asphalt (a real opening), a · z = here it really begins · ends: 1 or the board that stands there ('no' = no entry over the blue arrow, 'right' = the arrow alone).
 *  closed(x, z, r, pad, minimum width of the lane): here is a junction, the strip is open. */
export function medians(town, closed, ctx) {
  const EDGE = [0.36, 0.355, 0.33], LAWN = [0.12, 0.18, 0.06], LOW = [0.03, 0.07, 0.02], TOP = [0.09, 0.15, 0.052], SOIL = [0.34, 0.25, 0.17], STONE = [0.42, 0.4, 0.36], RED = [0.5, 0.045, 0.03], PALE = [0.72, 0.7, 0.64], palms = (town.data.palm || []).map(p => [p[0] / 10, p[1] / 10]), halves = town.roads.filter(r => r.k === 'r' && r.o);
  /** Clipped hedge from s0 to s1, middle line at o, half as wide as hb at its foot; its leaves in pieces of two metres. */
  const hedge = (W, s0, s1, o, hb, y0, y1) => { const ht = hb * 0.82, P = xyz, n = Math.max(1, Math.round((s1 - s0) / 2)), h = (y1 - y0) / 3.3; for (let i = 0; i < n; i++) { const a = s0 + (s1 - s0) * i / n, b = s0 + (s1 - s0) * (i + 1) / n, v = hash(W.x + a, W.z, 41) * 0.8, u = Math.min(1, (b - a) / 2.4), t = leaf(0, v, u, v + h); F.quad(P(W, a, y0, o + hb), P(W, b, y0, o + hb), P(W, b, y1, o + ht), P(W, a, y1, o + ht), t, LOW, TOP); F.quad(P(W, b, y0, o - hb), P(W, a, y0, o - hb), P(W, a, y1, o - ht), P(W, b, y1, o - ht), t, LOW, TOP); F.up(W, a, b, o - ht, o + ht, y1, leaf(0, v, u, Math.min(1, v + ht * 2 / 3.3)), TOP); } };
  /** The end of the strip at s, looking along the line (d 1) or back (d -1). */
  const end = (W, s, d, hw, top, rows) => { for (const [o, b] of rows ? [[0.34 - hw, 0.16], [hw - 0.34, 0.16]] : hw < 1.2 ? [[0, Math.max(0.12, hw - 0.18)]] : [[0.5 - hw, 0.3], [hw - 0.5, 0.3]]) F.quad(xyz(W, s, 0.2, o + b * d), xyz(W, s, 0.2, o - b * d), xyz(W, s, top, o - b * d * 0.82), xyz(W, s, top, o + b * d * 0.82), leaf(0, 0.2, b / 1.2, 0.4), LOW, TOP); };
  for (const r of town.med) {
    if (r.x) continue; let n = 0, shut = null, lamp = 12, run = 0; const hw = Math.min(r.w, 6) / 2 - 0.12, q = r.p[r.p.length >> 1]; let near = null, best = 30; for (const o of halves) for (let i = 0; i + 1 < o.p.length; i++) { const a = o.p[i], c = o.p[i + 1], dx = c[0] - a[0], dz = c[1] - a[1], t = Math.max(0, Math.min(1, ((q[0] - a[0]) * dx + (q[1] - a[1]) * dz) / (dx * dx + dz * dz || 1))), d = Math.hypot(q[0] - a[0] - dx * t, q[1] - a[1] - dz * t) - o.w / 2; if (d < best) { best = d; near = o; } }
    const l = near && looks(town, near), md = new Set(l?.md || ['hedge', 'round', 'flower']), has = (k) => md.has(k), rows = has('rows') && hw > 0.62, low = has('hedge') || has('rows'), high = [...md].find(k => /^h\d\d$/.test(k)), top0 = high ? +high.slice(1) / 100 : hw > 0.5 ? 0.56 : 0.46, light = hw > 0.28 && (l?.lp === 'auto' || l?.lp === 'two' || l?.lp === 'foot'), G = has('earth') || (rows && !has('grass') && !has('stone')) ? SOIL : has('stone') ? STONE : LAWN, plain = rows || has('stone') || has('earth') || has('none') || has('grass'), all = has('rwe') ? length(r.p) : 0;
    const plants = [has('round') && 'buitron', has('flower') && 'buihoa', has('cycad') && 'vantue', has('clip') && 'buicat', has('red') && 'buido'].filter(Boolean), wantPalm = has('palm') && !palms.length;
    for (let i = 0; i < r.p.length - 1; i++) {
      const a = r.p[i], c = r.p[i + 1], L = Math.hypot(c[0] - a[0], c[1] - a[1]); if (L < 0.5) continue; const dx = (c[0] - a[0]) / L, dz = (c[1] - a[1]) / L, parts = Math.max(1, Math.round(L / 4)), len = L / parts;
      for (let j = 0; j < parts; j++, n++, run += len) {
        const s = (j + 0.5) * len, x = a[0] + dx * s, z = a[1] + dz * s, W = { x: x - dx * len / 2, z: z - dz * len / 2, dx, dz, nx: -dz, nz: dx, L: len }, was = shut; if (!town.inB(x, z)) continue; shut = r.k ? false : closed(x, z, r, 4, l?.mo);
        if (was !== null && was !== shut) { const d = shut ? 1 : -1; sign(ctx, W.x - dx * d * 0.6, W.z - dz * d * 0.6, -dx * d, -dz * d, 'right'); if (shut && low) end(W, 0.03, 1, hw, top0, rows); } if (shut) continue; if (was !== false && low) end(W, -0.03, -1, hw, top0, rows);
        if (has('block')) { barrier(W, 0, len, 0, true, n % 6 === 2 ? 1 : 0); if (light && (lamp += len) >= l.ls) { lamp = 0; lampPost(ctx, x, z, dx, dz, l.lp); } continue; }
        const e0 = -0.03, e1 = len + 0.03, top = top0 + hash(x, z) * (high ? 0.03 : 0.06), paint = has('rw') || (has('rwe') && ((r.a && run + len / 2 < 7) || (r.z && all - run - len / 2 < 7) || (!r.k && [7, -7].some(d => closed(x + dx * d, z + dz * d, r, 4, l?.mo))))), m = paint ? 4 : 1;
        for (let k = 0; k < m; k++) { const s0 = k ? len * k / m : e0, s1 = k < m - 1 ? len * (k + 1) / m : e1, col = paint ? k % 2 ? RED : PALE : EDGE; F.box(W, s0, s1, 0, 0.2, -hw, hw, FLAT, col, col, hw > 0.5 ? 39 : 47); if (hw > 0.5) { F.up(W, s0, s1, -hw, -hw + 0.18, 0.2, FLAT, col); F.up(W, s0, s1, hw - 0.18, hw, 0.2, FLAT, col); } }
        if (i === r.p.length - 2 && j === parts - 1 && low) end(W, e1, 1, hw, top, rows);
        if (hw > 0.5) F.up(W, e0, e1, -hw + 0.18, hw - 0.18, 0.21 + n % 2 * 0.0015, plain && !has('grass') ? FLAT : leaf(0, 0, 1, 1), G);
        if (rows) for (const o of [-1, 1]) hedge(W, e0, e1, o * (hw - 0.34), 0.15, 0.2, top); else if (low) { if (hw < 1.2) hedge(W, e0, e1, 0, Math.max(0.12, hw - 0.2), 0.2, top); else for (const o of [-1, 1]) hedge(W, e0, e1, o * (hw - 0.48), 0.26, 0.2, top); }
        if (light && (lamp += len) >= l.ls) { const away = palms.some(p => Math.hypot(p[0] - x, p[1] - z) < 2.6) ? 2.4 : 0; lamp = 0; lampPost(ctx, x + dx * away, z + dz * away, dx, dz, l.lp); }
        if (palms.some(p => Math.hypot(p[0] - x, p[1] - z) < 1.6)) continue;
        if (wantPalm && n % 4 === 1) { ctx.trees.push([x, z, 0.95 + hash(x, z, 3) * 0.2, 1, hash(z, x, 3) < 0.5 ? 'co' : 'co2']); continue; }
        if (!plants.length || hw < 0.35) continue; const k = plants[n % plants.length], two = hw > 1.9 ? [-0.42, 0.42] : [0]; for (const o of two) { const X = x - dz * o * hw + dx * (hash(x, o, 5) - 0.5), Z = z + dx * o * hw + dz * (hash(x, o, 5) - 0.5), g = (k === 'vantue' ? 0.92 : 1) * (0.85 + hash(X, Z, 2) * 0.4) * (hw < 0.8 ? 0.8 : 0.95); ctx.trees.push([X, Z, g, 1, k, low && !rows && hw < 1.2 ? 0.3 : 0.18]); }
      }
    }
    for (const [k, p, q] of [[r.a, r.p[0], r.p[1]], [r.z, r.p.at(-1), r.p.at(-2)]]) if (typeof k === 'string' && q) { const L = Math.hypot(q[0] - p[0], q[1] - p[1]) || 1, dx = (q[0] - p[0]) / L, dz = (q[1] - p[1]) / L; sign(ctx, p[0] + dx * 0.6, p[1] + dz * 0.6, dx, dz, k); }      // the board on the tip, for those who come towards it
  }
}
/** A lamp post with two arms in the middle of a road that runs along (dx, dz); kind 'foot': with a moulded foot. */
export function lampPost(ctx, x, z, dx, dz, kind) { const a = Math.atan2(dx, -dz); ctx.lamps.push([x, z, a, kind === 'foot' ? 'foot' : 'two'], [x, z, a + Math.PI, 'lens']); }

// ------------------------------------------------------------------ poles, cables, traffic signs
/** Cables between two poles, hanging through; lying: the three wires on the cross arms, seen from below. */
function hang(a, b, y0, y1, sag, h, t, n, lying) {
  const wx = b[0] - a[0], wz = b[1] - a[1], L = Math.hypot(wx, wz) || 1, nx = -wz / L, nz = wx / L, P = (i) => { const k = i / n; return [a[0] + wx * k, y0 + (y1 - y0) * k - 4 * sag * k * (1 - k), a[1] + wz * k, t[0] + (t[2] - t[0]) * k]; }, W = [1, 1, 1];
  for (let i = 0; i < n; i++) { const p = P(i), q = P(i + 1), uv = [p[3], t[1], q[3], t[3]]; if (lying) B.q(p[0] - nx * h, p[1], p[2] - nz * h, q[0] - nx * h, q[1], q[2] - nz * h, q[0] + nx * h, q[1], q[2] + nz * h, p[0] + nx * h, p[1], p[2] + nz * h, 0, 1, 0, uv, W, W); else B.q(p[0], p[1] - h, p[2], q[0], q[1] - h, q[2], q[0], q[1], q[2], p[0], p[1], p[2], 0, 1, 0, uv, W, W); }
}
/** The cross arms on the head of a pole with their three insulators; Y = how much higher than 8.4 m it is. */
function crossArms(W, Y) { for (const y of Y > 1 ? [0, 1.5] : [0]) { F.box(W, -0.05, 0.05, 7.52 + Y - y, 7.64 + Y - y, -0.85, 0.85, FLAT, STEEL, STEEL, 63); for (const o of [-0.7, 0, 0.7]) F.box(W, -0.035, 0.035, 7.64 + Y - y, 7.8 + Y - y, o - 0.035, o + 0.035, FLAT, [0.3, 0.13, 0.08], [0.3, 0.13, 0.08], 47); } }
/** A square concrete pole with holes, cross arm, meter boxes and a coil of spare cable. hx, hz = towards the houses. */
function pole(x, z, dx, dz, hx, hz, H = 8.4, big = 0) {
  const Y = H - 8.4, b0 = H > 9 ? 0.21 : 0.17, b1 = 0.1, u = hash(x, z, 2) * 9, t = stripUV(STRIP.deck, u, u + 0.6, 0.3, 3), foot = mul(POLE, 0.72);
  for (const [nx, nz] of [[dx, dz], [-dx, -dz], [hx, hz], [-hx, -hz]]) { const rx = nz, rz = -nx, P = (s, o, y) => [x + rx * s + nx * o, y, z + rz * s + nz * o]; F.quad(P(-b0, b0, 0), P(b0, b0, 0), P(b1, b1, H), P(-b1, b1, H), t, foot, POLE); if (nx * dx + nz * dz > 0.5 || nx * dx + nz * dz < -0.5) for (let y = 1.5; y < 7; y += 0.95) { const w = b0 + (b1 - b0) * (y + 0.25) / H + 0.016; F.quad(P(-0.045, w + 0.002, y), P(0.045, w + 0.002, y), P(0.045, w - 0.002, y + 0.48), P(-0.045, w - 0.002, y + 0.48), FLAT, DARK); } }
  const W = { x, z, dx, dz, nx: -dz, nz: dx }; crossArms(W, Y);
  const V = { x, z, dx: hz, dz: -hx, nx: hx, nz: hz }, k = hash(x, z, 4); F.box(V, -0.05, 0.05, 5.86, 5.94, -0.32, 0.32, FLAT, STEEL, STEEL, 63); if (k < 0.7) F.box(V, -0.27, 0.27, 2.55, 3.15, 0.15, 0.36, SMALL.meter, STEEL, STEEL, 31); if (k < 0.3) F.box(V, -0.27, 0.27, 3.25, 3.85, 0.14, 0.34, SMALL.meter, STEEL, STEEL, 31); if (k > 0.45) B.face(W, -0.42, 0.42, 4.7, 5.55, k > 0.7 ? 0.2 : -0.2, BIT.coil, [1, 1, 1]);
  if (big) { B.face(V, -0.5, 0.5, 5.0, 6.0, k > 0.5 ? 0.22 : -0.22, BIT.coil, [1, 1, 1]); B.face(W, -0.36, 0.36, 5.5, 6.2, k > 0.7 ? -0.22 : 0.22, BIT.coil, [1, 1, 1]); }      // the spare ends of a hundred lines
}
/** Power poles every 38 m along one side of the ordinary streets, with their wires; where the street has lamps on them (looks: lp 'pole') each carries one. Then those at places that were seen (V.poles in tools/survey). */
export function poles(town, ctx) {
  for (const r of town.roads) {
    if (r.k !== 'r' || !hasPoles(r)) continue; const l = looks(town, r), pw = l.pw, H = pw === 3 ? 11.5 : 8.4, Y = H - 8.4; if (!pw) continue; let prev = null; const { side, list } = poleLine(town, r), s = side ? -1 : 1;
    for (const [x, z, dx, dz, cut] of list) {
      pole(x, z, dx, dz, dz * s, -dx * s, H, pw === 2); ctx.coll.post(x, z, 0.17, 3); if (l.lp === 'pole') ctx.lamps.push([x, z, Math.atan2(dx * s, -dz * s), 'pole']);
      if (prev && !cut && Math.hypot(x - prev[0], z - prev[1]) < 70) { hang(prev, [x, z], 7.78 + Y, 7.78 + Y, 0.5, 0.74, BIT.lines, 5, true); if (Y) hang(prev, [x, z], 6.28 + Y, 6.28 + Y, 0.55, 0.74, BIT.lines, 5, true); hang(prev, [x, z], 6.02, 6.02, 0.62, 0.46, BIT.cables, 6, false); if (pw === 2) { hang(prev, [x, z], 5.6, 5.6, 0.85, 0.62, BIT.cables, 6, false); hang(prev, [x, z], 5.2, 5.2, 0.5, 0.34, BIT.cables, 5, false); } } prev = [x, z];
    }
  }
  // data.pp, tenths: [x, z, along the street dx, dz, side of the houses (1 left, -1 right), height, 1 post (without it only the cross arm) + 2 many bundles + 4 lamp + 8 only wires, the pole before it: x, z, height]; the wire belongs to the cell of its second pole
  for (const [a, b, dx, dz, s, h, f, a0, b0, h0] of town.data.pp || []) {
    const x = a / 10, z = b / 10, Y = h / 10 - 8.4; if (f & 1) { pole(x, z, dx, dz, dz * s, -dx * s, h / 10, f & 2); ctx.coll.post(x, z, 0.17, 3); } else if (!(f & 8)) crossArms({ x, z, dx, dz, nx: -dz, nz: dx }, Y); if (f & 4) ctx.lamps.push([x, z, Math.atan2(dx * s, -dz * s), 'pole']);
    if (a0 === undefined) continue; const p = [a0 / 10, b0 / 10], q = [x, z], Y0 = h0 / 10 - 8.4, l0 = Math.min(0, Y0), l1 = Math.min(0, Y); hang(p, q, 7.78 + Y0, 7.78 + Y, 0.5, 0.74, BIT.lines, 5, true); if (Y > 1 && Y0 > 1) hang(p, q, 6.28 + Y0, 6.28 + Y, 0.55, 0.74, BIT.lines, 5, true); hang(p, q, 6.02 + l0, 6.02 + l1, 0.62, 0.46, BIT.cables, 6, false); if (f & 2) { hang(p, q, 5.6 + l0, 5.6 + l1, 0.85, 0.62, BIT.cables, 6, false); hang(p, q, 5.2 + l0, 5.2 + l1, 0.5, 0.34, BIT.cables, 5, false); }
  }
}
/** A traffic sign for drivers coming along (dx, dz): round boards are cut out of their square picture; the one at the head of a median ('right') is lower and lies in the picture of the things with holes; 'no' = no entry, a red disc with a white bar over that same blue arrow. */
function sign(ctx, x, z, dx, dz, k) {
  const W = { x, z, dx: -dz, dz: dx, nx: -dx, nz: -dz }, t = SMALL[k], R = 0.35, no = k === 'no', low = no || k === 'right', y = no ? 1.62 : low ? 1.85 : 2.55, GREY = [0.36, 0.37, 0.38]; F.box(W, -0.035, 0.035, 0, no ? 2.68 : y + 0.31, -0.035, 0.035, FLAT, [0.55, 0.56, 0.56], [0.55, 0.56, 0.56], 39); ctx.coll.post(x, z, 0.08, 3);
  if (k === 'cross' || k === 'oneWay') { F.face(W, -R, R, y - R, y + R, 0.05, t, [1, 1, 1]); F.back(W, -R, R, y - R, y + R, 0.045, FLAT, GREY); return; }
  if (low) B.face(W, -R, R, y - R, y + R, 0.05, BIT.right, [1, 1, 1]);
  const P = (i, m) => { const a = -Math.PI / 2 + m * i * Math.PI / 6; return [Math.cos(a), Math.sin(a)]; }; for (let i = 0; i < 6; i++) { const q = [P(i, -1), P(i, 1), P(i + 1, 1), P(i + 1, -1)], at = (p, o) => [x + W.dx * p[0] * R + W.nx * o, y + p[1] * R, z + W.dz * p[0] * R + W.nz * o]; if (!low) { F.quad(at(q[0], 0.05), at(q[1], 0.05), at(q[2], 0.05), at(q[3], 0.05), t, [1, 1, 1]); F.corners(q.map(p => [(t[0] + t[2]) / 2 + (t[2] - t[0]) / 2 * p[0], (t[1] + t[3]) / 2 + (t[3] - t[1]) / 2 * p[1]])); } F.quad(at(q[1], 0.045), at(q[0], 0.045), at(q[3], 0.045), at(q[2], 0.045), FLAT, GREY); if (no) { const up = (p, o) => { const e = at(p, o); e[1] += 0.73; return e; }; F.quad(up(q[0], 0.05), up(q[1], 0.05), up(q[2], 0.05), up(q[3], 0.05), FLAT, REDP); F.quad(up(q[1], 0.045), up(q[0], 0.045), up(q[3], 0.045), up(q[2], 0.045), FLAT, GREY); } }
  if (no) F.face(W, -0.25, 0.25, y + 0.68, y + 0.78, 0.056, FLAT, WHITE);
}
/** Signs on the main streets only: before zebra crossings, a speed limit or "no parking" where a street begins, the arrow of a real one-way street or ramp (the halves of a divided road have a board at the head of its median, see medians). */
export function trafficSigns(town, ctx) {
  const free = (x, z) => town.inB(x, z, -0.5) && !town.taken(x, z) && !town.onRoad(x, z, 0.3), here = []; const put = (x, z, dx, dz, k) => { if (!free(x, z) || here.some(p => Math.hypot(p[0] - x, p[1] - z) < 14)) return; here.push([x, z]); sign(ctx, x, z, dx, dz, k); };
  (town.zebras || []).forEach(([x, z, dx, dz, w], i) => { if (w < 9 && i % 2) return; for (const s of town.roads.some(r => r.o && town.nearRoad(r, x, z)) ? [1] : [1, -1]) { const e = w / 2 + 0.62; put(x - dz * s * e - dx * s * 2.4, z + dx * s * e - dz * s * 2.4, dx * s, dz * s, 'cross'); } });
  for (const r of town.roads) {
    if (r.k !== 'r' || (r.w < 9 && !r.o)) continue; const L = length(r.p), e = r.w / 2 + 0.62, h = hash(r.p[0][0], r.p[0][1], 12), alone = r.o && !town.roads.some(q => q !== r && q.o && town.nearRoad(q, ...r.p[r.p.length >> 1], 26)); if (L < (alone ? 40 : 70)) continue;
    along(r.p, 24 + h * 12, 1e9, (x, z, dx, dz) => put(x - dz * e, z + dx * e, dx, dz, alone ? 'oneWay' : r.w >= 11 || h < 0.5 ? 'speed' : 'noPark')); if (L > 130) along(r.p, L * 0.55, 1e9, (x, z, dx, dz) => put(x - dz * e, z + dx * e, dx, dz, 'noPark'));
    if (!r.o) along(r.p, L - 30 - h * 10, 1e9, (x, z, dx, dz) => put(x + dz * e, z - dx * e, -dx, -dz, h < 0.5 ? 'noPark' : 'speed'));
  }
}

// ------------------------------------------------------------------ along the road
/** The spot of a street nearest to (x, z), not more than 12 m away: [x, z, dx, dz]. */
export function roadPoint(r, x, z) { let best = 12, out = null; for (let i = 0; i + 1 < r.p.length; i++) { const a = r.p[i], c = r.p[i + 1], dx = c[0] - a[0], dz = c[1] - a[1], L = Math.hypot(dx, dz); if (L < 0.3) continue; const t = Math.max(0, Math.min(1, ((x - a[0]) * dx + (z - a[1]) * dz) / (L * L))), d = Math.hypot(x - a[0] - dx * t, z - a[1] - dz * t); if (d < best) { best = d; out = [a[0] + dx * t, a[1] + dz * t, dx / L, dz / L]; } } return out; }
/** Trees and lamps beside one street. asph: mesh for the beds of the trees, null in the old village. Lamps of divided roads stand in the median (medians), those on power poles come with the poles. */
export function roadside(town, ctx, asph, r, own) {
  for (const t of streetTrees(town, r, own)) { ctx.trees.push(t.slice(0, 5)); if (asph && t[7]) treePit(asph, t[0], t[1], t[5], t[6]); }
  const l = looks(town, r), m = r.p[r.p.length >> 1], mid = r.o && l.lp !== 'one' && town.med.some(q => q.w > 0.8 && roadPoint(q, ...m)); if (!l.lp || l.lp === 'pole' || mid) return; const pad = PAVED.has(l.pv[1]) ? 1.15 : 1.5;
  along(r.p, 4, l.ls, (x, z, dx, dz, s) => { const sd = r.o || Math.round(s / l.ls) % 2 ? 1 : -1, o = (r.w / 2 + pad) * sd, X = x - dz * o, Z = z + dx * o; if (!town.taken(X, Z) && town.inB(X, Z, town.cfg.rect ? 6 : 20) && !town.onRoad(X, Z, 0.3) && !atYard(town, X, Z)) ctx.lamps.push([X, Z, Math.atan2(-dx * sd, dz * sd)]); });
}
// ------------------------------------------------------------------ fences
/** Colours when nothing else is said, and heights (m). The order gives the number a surveyed box uses: solid = 11 camp, 12 brick … (tools/survey-kit.mjs). bricks = brick in any colour, vine = no wall at all, only the creeper that hangs over one. */
export const FENCES = { camp: ['#dcbd78', 2.5], brick: ['#a5583f', 1.9], bougain: ['#a5583f', 1.8], site: ['#3f8088', 2.2], barrier: ['#d8d4c8', 0.85], arrows: ['#d8d4c8', 0.85], laterite: ['#9c6040', 0.9], rail: ['#d9cfae', 2], gate: ['#3f6b52', 2.3], blocks: ['#908d85', 1.6], bricks: ['#99573f', 1.9], net: ['#8f9490', 1.35], vine: ['#ffffff', 2] }, FENCE = Object.keys(FENCES);
const COPE = lin('#b9b2a0'), BLUE = lin('#1d5fc0'), WHITE = [0.9, 0.9, 0.88], REDP = [0.55, 0.05, 0.035], CREAM = [0.74, 0.72, 0.66];
/** Blocks of concrete one behind the other from s0 to s1 on the wall frame W, o beside its line: painted red and white by turns; signs = how many carry a blue board with a white arrow. */
function barrier(W, s0, s1, o, painted, signs = 0) {
  const n = Math.max(1, Math.round((s1 - s0) / 1.3)), l = (s1 - s0) / n; for (let i = 0; i < n; i++) {
    const a = s0 + i * l + 0.03, b = s0 + (i + 1) * l - 0.03, col = painted ? (Math.round((W.x + W.z) / 1.3) + i) % 2 ? REDP : CREAM : [0.5, 0.49, 0.45], P = (s, y, d) => xyz(W, s, y, o + d), foot = mul(col, 0.8);
    for (const d of [1, -1]) { const f = d > 0 ? [a, b] : [b, a]; F.quad(P(f[0], 0, d * 0.28), P(f[1], 0, d * 0.28), P(f[1], 0.3, d * 0.2), P(f[0], 0.3, d * 0.2), FLAT, foot, col); F.quad(P(f[0], 0.3, d * 0.2), P(f[1], 0.3, d * 0.2), P(f[1], 0.8, d * 0.1), P(f[0], 0.8, d * 0.1), FLAT, col, col); }
    F.up(W, a, b, o - 0.1, o + 0.1, 0.8, FLAT, col); F.quad(P(a, 0, -0.28), P(a, 0, 0.28), P(a, 0.8, 0.1), P(a, 0.8, -0.1), FLAT, col); F.quad(P(b, 0, 0.28), P(b, 0, -0.28), P(b, 0.8, -0.1), P(b, 0.8, 0.1), FLAT, col);
    if (i >= signs) continue; const m = (a + b) / 2, y = 1.14; F.box(W, m - 0.03, m + 0.03, 0.78, y, o - 0.03, o + 0.03, FLAT, STEEL, STEEL, 47); F.box(W, m - 0.55, m + 0.55, y - 0.16, y + 0.28, o - 0.03, o + 0.03, FLAT, BLUE, BLUE, 63);
    for (const d of [1, -1]) { const q = (s, h) => P(m + s, y + 0.06 + h, d * 0.036), A = d > 0 ? [[-0.4, -0.045], [0.08, -0.045], [0.08, 0.045], [-0.4, 0.045]] : [[0.08, -0.045], [-0.4, -0.045], [-0.4, 0.045], [0.08, 0.045]], T = d > 0 ? [[0.08, -0.15], [0.42, 0], [0.08, 0.15]] : [[0.42, 0], [0.08, -0.15], [0.08, 0.15]]; F.quad(...A.map(e => q(...e)), FLAT, WHITE); const t = T.map(e => q(...e)); F.quad(t[0], t[1], t[2], t[2], FLAT, WHITE); }
  }
}
/** One straight piece of fence from p to q (metres). kind: a key of FENCES; h, col: height and colour, 0 = the usual ones. Walls and boards go into the mesh of the houses, flowers into the trees. */
export function fence(ctx, kind, p, q, h = 0, col = 0) {
  const D = FENCES[kind]; if (!D) return; const W = wall(p, q), L = W.L, H = h || D[1], c = lin(col || D[0]), foot = mul(c, 0.66); if (L < 0.4) return; if (kind !== 'vine') ctx.coll.seg(p, q, kind === 'barrier' || kind === 'arrows' ? 0.5 : 0.24, 0, Math.max(1.4, H));
  /** Both faces of a wall, texture S over it, and its crown. */
  const face = (S, y0, y1, d, c0, c1, k = 1) => { for (let s = 0; s < L; s += 12) { const e = Math.min(L, s + 12), u = hash(W.x + s, W.z) * Math.max(0, 14 - (e - s) * k), t = stripUV(S, u, u + (e - s) * k, y0 % 3.3, Math.min(3.3, y0 % 3.3 + (y1 - y0) * k)); F.face(W, s, e, y0, y1, d, t, c0, c1); F.back(W, s, e, y0, y1, -d, t, c0, c1); } F.left(W, 0, -d, d, y0, y1, FLAT, c0, c1); F.right(W, L, -d, d, y0, y1, FLAT, c0, c1); }, cope = (y, d, t, k) => F.box(W, -0.02, L + 0.02, y, y + t, -d, d, FLAT, k, k, 63);
  const posts = (step, w, top, k, hat) => { const n = Math.max(1, Math.round(L / step)); for (let i = 0; i <= n; i++) { const s = L * i / n; F.box(W, s - w, s + w, 0, top, -w, w, FLAT, k, k, 47); if (hat) F.box(W, s - w - 0.05, s + w + 0.05, top, top + 0.1, -w - 0.05, w + 0.05, FLAT, hat, hat, 63); } return n; };
  /** The colour that makes a picture painted in `base` look like the wanted one. */
  const tint = (base) => lin(base).map((v, i) => c[i] / v);
  if (kind === 'camp') { face(STRIP.plaster, 0, H, 0.11, foot, c); for (const f of [1, -1]) if (f > 0) F.face(W, 0, L, 0, 0.45, 0.13, FLAT, mul(c, 0.42), mul(c, 0.55)); else F.back(W, 0, L, 0, 0.45, -0.13, FLAT, mul(c, 0.42), mul(c, 0.55)); cope(H, 0.2, 0.1, mul(c, 1.04)); posts(3.6, 0.19, H + 0.22, mul(c, 1.06), COPE); }
  else if (kind === 'brick') { face(STRIP.brick, 0, H, 0.11, mul([1, 1, 1], 0.72), [1, 1, 1]); posts(3.2, 0.15, H + 0.06, mul(c, 0.9)); cope(H, 0.13, 0.05, mul(COPE, 0.8)); }
  else if (kind === 'blocks') { const t = tint(D[0]); face(STRIP.block, 0, H, 0.1, mul(t, 0.8), t); F.up(W, 0, L, -0.1, 0.1, H, FLAT, mul(c, 0.9)); }      // bare blocks, no pillars, no crown
  else if (kind === 'bricks') { const t = tint(D[0]); face(STRIP.brick, 0, H, 0.11, mul(t, 0.72), t); posts(3.2, 0.15, H + 0.06, mul(c, 0.9)); cope(H, 0.13, 0.05, mul(COPE, 0.8)); }
  else if (kind === 'net') { posts(2.5, 0.03, H + 0.05, mul(c, 0.8)); F.box(W, 0, L, H - 0.05, H, -0.02, 0.02, FLAT, c, c, 63); const n = Math.max(1, Math.round(L / 1.2)), m = Math.max(1, Math.round(H / 0.6)); for (let i = 0; i < n; i++) for (let j = 0; j < m; j++) B.face(W, L * i / n, L * (i + 1) / n, 0.03 + (H - 0.08) * j / m, 0.03 + (H - 0.08) * (j + 1) / m, 0, BIT.grid, c); }
  else if (kind === 'vine') { const n = Math.max(1, Math.round(L / 2.4)), [u0, v0, u1, v1] = BIT.vine, lid = [u0, v1 - (v1 - v0) * 0.36, u1, v1 - (v1 - v0) * 0.04]; for (let i = 0; i < n; i++) { const a = L * i / n - 0.1, b = L * (i + 1) / n + 0.1, k = 0.82 + hash(W.x + i, W.z, 6) * 0.3, y = H + (hash(W.z, i, 7) - 0.5) * 0.12, d = 0.22 + hash(i, W.x, 8) * 0.05; B.face(W, a, b, y - 0.95, y, d, BIT.vine, mul(c, k * 0.8), mul(c, k)); B.back(W, a, b, y - 0.95, y, -d, BIT.vine, mul(c, k * 0.8), mul(c, k)); B.up(W, a, b, -d, d, y - 0.1, lid, mul(c, k)); } }      // hangs down on both sides of whatever stands there, a lid of leaves over it
  else if (kind === 'bougain') { face(STRIP.brick, 0, H, 0.11, mul([1, 1, 1], 0.6), mul([1, 1, 1], 0.9)); const n = Math.max(1, Math.round(L / 1.9)); for (let i = 0; i < n; i++) { const s = L * (i + 0.5) / n, o = (hash(W.x, i, 3) - 0.5) * 0.4; ctx.trees.push([W.x + W.dx * s + W.nx * o, W.z + W.dz * s + W.nz * o, 0.95 + hash(W.z, i, 4) * 0.4, 1, 'hoagiay', 0.01 + (H - 1.8) * 0.8]); } }
  else if (kind === 'site') { const n = Math.max(1, Math.ceil(L / 7)); for (let i = 0; i < n; i++) { const a = L * i / n, b = L * (i + 1) / n, u = hash(W.x + i, W.z, 2) * 4, t = stripUV(STRIP.sheet, u, u + 7, 0.2, 3), k = 0.86 + hash(i, W.x, 4) * 0.2; F.face(W, a, b, 0.05, H - hash(i, W.z, 5) * 0.08, 0.02, t, mul(c, k * 0.8), mul(c, k)); F.back(W, a, b, 0.05, H, -0.02, t, mul(c, k * 0.6), mul(c, k * 0.75)); } posts(3.4, 0.035, H + 0.05, mul(STEEL, 0.6)); for (const y of [0.6, H - 0.3]) F.box(W, 0, L, y, y + 0.05, -0.07, -0.02, FLAT, mul(STEEL, 0.6), mul(STEEL, 0.6), 47); }
  else if (kind === 'barrier' || kind === 'arrows') { const m = Math.max(1, Math.round(L / 5.2)); for (let i = 0; i < m; i++) barrier(W, L * i / m, L * (i + 1) / m, 0, kind === 'barrier' || !col || col === D[0], kind === 'arrows' ? col && col !== D[0] ? 99 : 1 : 0); }      // arrows in a colour of their own: bare concrete blocks, a board on every one
  else if (kind === 'laterite') {      // rough blocks one by one, dark joints between them
    const n = Math.max(1, Math.round(H / 0.29)), h = H / n; face(STRIP.plaster, 0, H, 0.17, mul(c, 0.3), mul(c, 0.42)); F.up(W, 0, L, -0.17, 0.17, H, FLAT, mul(c, 0.7)); for (let r = 0; r < n; r++) for (let s = r % 2 ? 0.3 : 0, j = 0; s < L - 0.1; j++) { const w = 0.46 + hash(W.x + j, r, W.z) * 0.24, e = Math.min(L, s + w), k = 0.75 + hash(j, W.z + r, 5) * 0.6, a = mul(c, k * 0.85), b = mul(c, k * 1.1), u = hash(j, r) * 12, t = stripUV(STRIP.plaster, u, u + w, 0.6, 0.9), d = 0.182 + hash(r, j, 6) * 0.03; F.face(W, s + 0.015, e - 0.015, r * h + 0.014, (r + 1) * h - 0.008, d, t, a, b); F.back(W, s + 0.015, e - 0.015, r * h + 0.014, (r + 1) * h - 0.008, -d, t, a, b); s = e; } }
  else if (kind === 'rail') { const b = 0.62, iron = IRONS[Math.floor(hash(W.x, W.z, 33) * IRONS.length)]; face(STRIP.plaster, 0, b, 0.11, foot, c); cope(b, 0.15, 0.07, COPE); const n = posts(2.6, 0.14, H, c, COPE); for (let j = 0; j < n; j++) B.face(W, L * j / n + 0.14, L * (j + 1) / n - 0.14, b + 0.07, H - 0.16, 0, BIT.bars, iron); }
  else if (kind === 'gate') { for (const s of [0, L]) { F.box(W, s - 0.26, s + 0.26, 0, H + 0.45, -0.26, 0.26, FLAT, lin('#dcc48a'), COPE, 47); F.box(W, s - 0.34, s + 0.34, H + 0.45, H + 0.58, -0.34, 0.34, FLAT, COPE, COPE, 63); } const n = Math.max(2, Math.round(L / 1.6) & ~1); for (let i = 0; i < n; i++) { const a = 0.28 + (L - 0.56) * i / n, b = 0.28 + (L - 0.56) * (i + 1) / n, t = stripUV(STRIP.sheet, i, i + 1.6, 0.2, 1.6); F.box(W, a, a + 0.05, 0.08, H, -0.04, 0.04, FLAT, mul(c, 0.9), c, 47); F.face(W, a, b, 0.1, 1.45, 0.02, t, mul(c, 0.8), c); F.back(W, a, b, 0.1, 1.45, -0.02, t, mul(c, 0.7), c); B.face(W, a, b, 1.45, H, 0, BIT.bars, c); } for (const y of [0.08, 1.42, H]) F.box(W, 0.26, L - 0.26, y, y + 0.07, -0.045, 0.045, FLAT, c, c, 63); }
}
/** Fences along the streets (looks: fc, fo, fh), fences drawn on the map by hand (data.fn: [kind, height, colour, x, z, x, z …] in tenths) and those of the surveys (data.box with solid 11 …). */
export function fences(town, ctx) {
  for (const r of town.roads) { if (r.k !== 'r' || !r.sf?.fc) continue; const l = looks(town, r); for (const j of r.o ? [1] : [0, 1]) if (FENCES[l.fc[j]]) { const o = (r.w / 2 + (l.fo[j] || l.vw[j] + 0.4)) * (j ? 1 : -1), P = beside(r.p, o); let run = null; const put = (e) => { if (run && Math.hypot(e[0] - run[0], e[1] - run[1]) > 1.5) fence(ctx, l.fc[j], ...(j ? [e, run] : [run, e]), l.fh[j], l.fk[j]); run = null; };
    for (let i = 0; i + 1 < P.length; i++) { const a = P[i], b = P[i + 1], L = Math.hypot(b[0] - a[0], b[1] - a[1]), n = Math.max(1, Math.round(L / 1.5)); for (let k = 0; k < n; k++) { const at = (t) => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t], m = at((k + 0.5) / n), free = !town.onRoad(...at(k / n), 0.05) && !town.onRoad(...at((k + 1) / n), 0.05) && !town.taken(...m) && !town.onRoad(m[0], m[1], Math.min(0.6, l.fo[j] ? l.fo[j] - 0.05 : 0.6)) && !town.taken(...at((k + 0.1) / n)); if (free) run ||= at(k / n); else put(at(k / n)); } put(b); } } }
  for (const [k, h, c, ...q] of town.data.fn || []) for (let i = 0; i + 3 < q.length; i += 2) fence(ctx, k, [q[i] / 10, q[i + 1] / 10], [q[i + 2] / 10, q[i + 3] / 10], h, c);
}
/** The fence that a box of a survey stands for (solid = 11 + number of its kind). */
export function fenceBox(ctx, x, z, dx, dz, hu, y1, col, solid) { fence(ctx, FENCE[solid - 11], [x - dx * hu, z - dz * hu], [x + dx * hu, z + dz * hu], y1, col); }

// ------------------------------------------------------------------ the land beside a road
/** Grows and lies there by kind: veg = vegetable beds, rice = flooded plots with seedlings, earth = bare yard; clumps of scrub, banana, papaya, garden (all of them round beds), wood (tall trees over scrub), trees by name. */
const LANDS = { scrub: [['bui', 3.1, 0.8, 1.35], ['chuoi', 17, 0.8, 1.1], ['dudu', 19, 0.8, 1.1]], banana: [['chuoi', 3.4, 0.85, 1.35], ['bui', 8, 0.6, 1]], papaya: [['dudu', 4, 0.85, 1.25], ['bui', 2.7, 0.7, 1.3], ['chuoi', 13, 0.7, 1]], wood: [['xacu', 8.5, 1, 1.5], ['keo', 7, 0.9, 1.2], ['bui', 4.2, 0.8, 1.4], ['tre', 16, 0.8, 1]], garden: [['bui', 10, 0.6, 0.9], ['chuoi', 11, 0.8, 1.1], ['dudu', 12, 0.8, 1.1], ['nhan', 16, 0.6, 0.9]], veg: [['chuoi', 26, 0.8, 1], ['bui', 24, 0.5, 0.8]], rice: [], grass: [], earth: [] };
/** Kinds with a ground of their own: [ground, colour]. */
const SOILS = { veg: ['greens', [0.95, 1, 0.9]], garden: ['greens', [0.95, 1, 0.9]], rice: ['wet', [0.74, 0.92, 0.72]], earth: ['earth', DUST] };
/** What grows on a piece of land, [x, z, size, 1, kind]: at the same spots in the full and in the light cells. */
export function* landTrees(town, kind, r) {
  const list = LANDS[kind] || (isKind(kind) ? [[kind, 5, 0.9, 1.3]] : []), xs = r.map(p => p[0]), zs = r.map(p => p[1]); for (const [k, step, a, b] of list) for (let i = Math.floor(Math.min(...xs) / step); i * step <= Math.max(...xs); i++) for (let j = Math.floor(Math.min(...zs) / step); j * step <= Math.max(...zs); j++) { const x = (i + 0.15 + hash(i, j, step) * 0.7) * step, z = (j + 0.15 + hash(j, i, step + 1) * 0.7) * step; if (pointInPoly(x, z, r) && town.inB(x, z) && !town.taken(x, z) && !town.onRoad(x, z, k === 'xacu' || k === 'keo' ? 1.5 : 0.9)) yield [x, z, a + hash(x, z, 3) * (b - a), 1, k]; }
}
/** All pieces of land of a cell: beside the streets (cut up by tools/road-looks.mjs: data.lr; or, in a cell without them, straight from the looks ld, lw), only where neither house nor street is, and those drawn on the map (data.ld); both are [kind, [x, z] …] in tenths. → [[kind, outline, along x, along z]] */
export function lands(town) {
  const out = []; for (const [kind, ...p] of town.data.lr || []) { const q = p.map(v => [v[0] / 10, v[1] / 10]), L = Math.hypot(q[1][0] - q[0][0], q[1][1] - q[0][1]) || 1, m = q.reduce((e, p) => [e[0] + p[0] / 4, e[1] + p[1] / 4], [0, 0]); if (![m, ...q].some(p => town.insideHouse(...p) || town.onRoad(p[0], p[1], 0.2))) out.push([kind, q, (q[1][0] - q[0][0]) / L, (q[1][1] - q[0][1]) / L]); }
  if (!town.data.lr) for (const r of town.roads) { if (r.k !== 'r' || !r.sf?.ld) continue; const l = looks(town, r); for (const j of r.o ? [1] : [0, 1]) { const kind = l.ld[j]; if (!kind) continue; const s = j ? 1 : -1, a = r.w / 2 + l.vw[j] * (kind === 'earth' ? 0.8 : 1) + (kind === 'earth' ? 0 : 0.5), b = a + l.lw[j], A = beside(r.p, a * s), C = beside(r.p, b * s);
    for (let i = 0; i + 1 < r.p.length; i++) { const L = Math.hypot(r.p[i + 1][0] - r.p[i][0], r.p[i + 1][1] - r.p[i][1]), n = Math.max(1, Math.round(L / 10)), at = (P, t) => [P[i][0] + (P[i + 1][0] - P[i][0]) * t, P[i][1] + (P[i + 1][1] - P[i][1]) * t]; for (let k = 0; k < n; k++) { const q = [at(A, k / n), at(A, (k + 1) / n), at(C, (k + 1) / n), at(C, k / n)], m = q.reduce((e, p) => [e[0] + p[0] / 4, e[1] + p[1] / 4], [0, 0]); if (!town.inB(...m) || [m, ...q].some(p => town.insideHouse(...p) || town.onRoad(p[0], p[1], 0.2))) continue; out.push([kind, q, (q[1][0] - q[0][0]) * n / L, (q[1][1] - q[0][1]) * n / L]); } } } }
  for (const b of plan(town)?.beds || []) out.push(b); for (const [kind, ...p] of town.data.ld || []) { const q = p.map(v => [v[0] / 10, v[1] / 10]); let e = 0, best = 0; q.forEach((a, i) => { const b = q[(i + 1) % q.length], L = Math.hypot(b[0] - a[0], b[1] - a[1]); if (L > best) { best = L; e = i; } }); const a = q[e], b = q[(e + 1) % q.length]; out.push([kind, q, (b[0] - a[0]) / best, (b[1] - a[1]) / best]); } return out;
}
/** Draws them; the fields of the map (fields.js) leave these pieces out, since town.green knows them now. */
export function landside(town, ctx) {
  const by = {}, beds = [], pools = new Mesher(); let nth = 0; for (const [kind, q, dx, dz] of lands(town)) { const y0 = 0.0165 + nth++ % 5 * 0.001;
    for (const t of landTrees(town, kind, q)) ctx.trees.push(t); const S = SOILS[kind]; if (!S) continue; town.green.push({ k: 'y', r: q }); if (kind === 'rice') { const m = q.reduce((e, p) => [e[0] + p[0] / q.length, e[1] + p[1] / q.length], [0, 0]); q.forEach((p, i) => { const l = Math.hypot(p[0] - m[0], p[1] - m[1]) || 1; q[i] = [p[0] - (p[0] - m[0]) / l * 0.5, p[1] - (p[1] - m[1]) / l * 0.5]; }); if (hash(Math.floor(m[0] / 24), Math.floor(m[1] / 24), 7) < 0.4) { pools.poly(q, y0 + 0.0055, [0.13, 0.15, 0.1], 8); continue; } }      // plots with bunds between them, some of them only water so far
    const M = by[S[0]] ||= new Mesher(), T = S[0] === 'earth' ? 5 : CROPTILE[S[0]], from = M.u.length, k = 0.92 + hash(q[0][0], q[0][1], 9) * 0.16; M.poly(q, y0, mul(S[1], k), 1); for (let i = from; i < M.u.length; i += 2) { const x = M.u[i], z = M.u[i + 1]; M.u[i] = (x * dx + z * dz) / T; M.u[i + 1] = (z * dx - x * dz) / T; }
    if (S[0] === 'greens') beds.push([(q[0][0] + q[2][0]) / 2, (q[0][1] + q[2][1]) / 2, q, dx, dz]);
  }
  if (pools.p.length) ctx.root.add(pools.build(ctx.SH.water, { cast: false })); for (const k in by) { const m = by[k].build(k === 'earth' ? vergeMat(ctx.SH) : fieldMaterial(k), { cast: false }); m.name = 'land-' + k; ctx.root.add(m); } blocks(town, ctx.root, beds, 60, 30, (l) => [cabbages(town, l)]);
}

// ------------------------------------------------------------------ small things only near the player
/** A group that is built when region.js switches it on by distance and thrown away when it is switched off (as Near in housebits.js). */
class Near extends THREE.Group {
  constructor(make) { super(); this.make = make; this.on = null; }
  get visible() { return !!this.on; }
  set visible(v) { if (!this.make || v === this.on) return; const was = this.on; this.on = !!v; if (v) { for (const m of this.make()) if (m) this.add(m); this.updateMatrixWorld(true); } else if (was) for (const m of [...this.children]) { m.geometry.dispose(); this.remove(m); } }
}
/** Spots [x, z, …] in squares of `size` metres; each square becomes one group make(list) that is there within r metres of it. */
/** Weeds and tufts of grass on the open ground, in squares of 60 m that are worked out when somebody comes near. */
export function openGrass(town, root) {
  const P = plan(town), rc = town.cfg.rect; if (!P || urban((rc[0] + rc[1]) / 2, (rc[2] + rc[3]) / 2)) return; for (let i = 0; i < 5; i++) for (let j = 0; j < 5; j++) { const x0 = rc[0] + i * 60, z0 = rc[2] + j * 60; let some = 0; for (let a = 0; a < 6; a++) for (let b = 0; b < 6; b++) some += P.free(x0 + a * 10 + 5, z0 + b * 10 + 5) && P.house(x0 + a * 10 + 5, z0 + b * 10 + 5) > 2 && P.square(x0 + a * 10 + 5, z0 + b * 10 + 5) !== 't'; if (some < 5) continue;
    const g = new Near(() => { const l = []; for (let a = 0; a < 27; a++) for (let b = 0; b < 27; b++) { const x = x0 + (a + hash(x0 + a, z0 + b, 35)) * 2.22, z = z0 + (b + hash(z0 + b, x0 + a, 36)) * 2.22; if (!P.free(x, z)) continue; const u = P.use(x, z), d = P.house(x, z), r = P.road(x, z); if (d < 1.5 || r < 0.5 || hash(x, z, 37) > ({ s: 0.95, w: 0.7, l: 0.8, y: 0.45, g: 0.3 + Math.min(0.35, d / 60), h: 0.6, t: 0.35, f: 0.5 }[u] ?? 0.45) * (0.6 + hash(Math.floor(x / 9), Math.floor(z / 9), 38) * 0.7) || town.onRoad(x, z, 0.35, true) || laid(town, x, z) || town.insideHouse(x, z)) continue; l.push([x, z]); if ((u === 's' || u === 'l') && !town.onRoad(x + 0.7, z + 0.5, 0.35, true) && !laid(town, x + 0.7, z + 0.5) && !town.insideHouse(x + 0.7, z + 0.5)) l.push([x + 0.7, z + 0.5]); } return l.length ? [weeds(l)] : []; }), [x, z] = town.T([x0 + 30, z0 + 30]); g.name = 'verge'; root.add(g); (town.close ||= []).push({ g, x, z, r: 26 + 42 }); }
}
function blocks(town, root, list, size, r, make) {
  const M = new Map(); for (const e of list) { const k = Math.floor(e[0] / size) * 4099 + Math.floor(e[1] / size); if (!M.has(k)) M.set(k, []); M.get(k).push(e); } for (const l of M.values()) { let a = 1e9, b = -1e9, c = 1e9, d = -1e9; for (const e of l) { a = Math.min(a, e[0]); b = Math.max(b, e[0]); c = Math.min(c, e[1]); d = Math.max(d, e[1]); } const g = new Near(() => make(l)), [x, z] = town.T([(a + b) / 2, (c + d) / 2]); g.name = 'verge'; root.add(g); (town.close ||= []).push({ g, x, z, r: r + Math.hypot(b - a, d - c) / 2 }); }
}
const tuftCard = (M, x, z, a, w, h, [u, v, U, V], foot, top) => { const X = Math.cos(a) * w / 2, Z = Math.sin(a) * w / 2, c = [[[x - X, 0, z - Z], UP, [u + 0.002, v + 0.003], foot], [[x + X, 0, z + Z], UP, [u + U - 0.002, v + 0.003], foot], [[x + X, h, z + Z], UP, [u + U - 0.002, v + V - 0.002], top], [[x - X, h, z - Z], UP, [u + 0.002, v + V - 0.002], top]]; for (const e of [0, 1, 2, 0, 2, 3]) M.vert(...c[e]); };
/** Grass and weeds along the edge of a country road. */
const weeds = (l) => { const M = new Mesher(); for (const [x, z] of l) { const q = hash(x, z, 31), h = 0.16 + q * q * 0.5, k = 0.75 + hash(z, x, 32) * 0.4, top = q < 0.2 ? [0.95 * k, 0.86 * k, 0.5 * k] : [0.62 * k, 0.84 * k, 0.4 * k], foot = [0.3 * k, 0.38 * k, 0.2 * k]; tuftCard(M, x, z, q * 6.3, 0.55 + q * 0.4, h, PLANT.grass, foot, top); if (q > 0.5) tuftCard(M, x, z, q * 6.3 + 1.5, 0.45, h * 0.8, PLANT.tuft, foot, top); } return M.build(plantMaterial(), { cast: false }); };
/** Cabbages, onions, bushes of beans in rows on the beds: every bed carries one of them. */
const cabbages = (town, l) => { const M = new Mesher(); for (const [, , q, dx, dz] of l) { const o = q[0], A = q.map(p => [(p[0] - o[0]) * dx + (p[1] - o[1]) * dz, (p[1] - o[1]) * dx - (p[0] - o[0]) * dz]), u0 = Math.min(...A.map(p => p[0])), u1 = Math.max(...A.map(p => p[0])), v0 = Math.min(...A.map(p => p[1])), v1 = Math.min(Math.max(...A.map(p => p[1])), v0 + 40); for (let v = v0 + 0.3, j = 0; v < v1; v += 0.6, j++) { const bed = Math.floor((v + 999) / 1.2), e = hash(bed, Math.round(o[0] / 40), 33), step = e < 0.3 ? 0.45 : 0.6; if (e > 0.88 || j % 3 === 2 && e < 0.12) continue; for (let u = u0 + 0.2; u < u1; u += step) { const x = o[0] + dx * u - dz * v, z = o[1] + dz * u + dx * v; if (!pointInPoly(x, z, q) || town.onRoad(x, z, 0.3) || town.insideHouse(x, z) || laid(town, x, z)) continue; const k = 0.7 + hash(x, z, 34) * 0.4, top = e < 0.3 ? [0.6 * k, 0.86 * k, 0.4 * k] : [0.8 * k, 0.95 * k, 0.72 * k], foot = mul(top, 0.45); for (const a of [0.4, 1.97]) tuftCard(M, x, z, a + k, e < 0.3 ? 0.3 : 0.44, e < 0.3 ? 0.42 : e < 0.6 ? 0.36 : 0.52, e < 0.3 ? PLANT.tuft : e < 0.6 ? PLANT.cabbage : PLANT.bush, foot, top); } } } return M.p.length ? M.build(plantMaterial(), { cast: false }) : null; };

// ------------------------------------------------------------------ street lamps
let LAMPS = null;
/** Shapes of the lamps: 'one' post with one arm, 'two' post with two arms for medians, 'foot' the same on a moulded foot (Phố Chùa Thông), 'pole' only the arm on a power pole, 'lens' the pane that shines (1.7 m out, 7 m up, where night.js puts the light). Pale green-grey steel. */
export function lampShapes() {
  if (LAMPS) return LAMPS; const C = lin('#a9b7ae'), D = lin('#8d9a93'), tube = (M, a, b, r0, r1, c, n = 6) => { const d = [b[0] - a[0], b[1] - a[1], b[2] - a[2]], l = Math.hypot(...d), t = d.map(v => v / l), u = Math.abs(t[1]) > 0.9 ? [1, 0, 0] : [-t[1], t[0], 0], k = Math.hypot(...u), e = u.map(v => v / k), f = [t[1] * e[2] - t[2] * e[1], t[2] * e[0] - t[0] * e[2], t[0] * e[1] - t[1] * e[0]], P = (o, r, i) => { const w = i / n * Math.PI * 2, x = Math.cos(w), y = Math.sin(w), N = [0, 1, 2].map(j => e[j] * x + f[j] * y); return [N.map((v, j) => o[j] + v * r), N]; }; for (let i = 0; i < n; i++) { const A = P(a, r0, i), B1 = P(a, r0, i + 1), C1 = P(b, r1, i + 1), D1 = P(b, r1, i), g = (q) => M.vert(q[0], q[1], [0, 0], c); const nrm = [0, 1, 2].map(j => A[1][j] + B1[1][j]), x1 = B1[0].map((v, j) => v - A[0][j]), x2 = C1[0].map((v, j) => v - A[0][j]), cr = [x1[1] * x2[2] - x1[2] * x2[1], x1[2] * x2[0] - x1[0] * x2[2], x1[0] * x2[1] - x1[1] * x2[0]], ok = cr[0] * nrm[0] + cr[1] * nrm[1] + cr[2] * nrm[2] > 0; for (const q of ok ? [A, B1, C1, A, C1, D1] : [A, C1, B1, A, D1, C1]) g(q); } };
  /** Arm from (x0, y0) up and out to its head at 1.7 m; s = 1 or -1: to which side. */
  const arm = (M, s, x0, y0) => { const p = [[x0, y0], [x0 + (1.15 - x0) * 0.45, y0 + (7.13 - y0) * 0.72], [1.2, 7.13]]; tube(M, [p[0][0] * s, p[0][1], 0], [p[1][0] * s, p[1][1], 0], 0.05, 0.042, C, 5); tube(M, [p[1][0] * s, p[1][1], 0], [p[2][0] * s, p[2][1], 0], 0.042, 0.035, C, 5); const h = [[1.12, 7.1, 0.07], [1.35, 7.09, 0.15], [1.95, 7.08, 0.14], [2.08, 7.09, 0.06]]; for (let i = 0; i < 3; i++) { const [a, y, w] = h[i], [b, Y, v] = h[i + 1], q = [[a * s, y, -w], [b * s, Y, -v], [b * s, Y, v], [a * s, y, w]], t = [[a * s, y + 0.1, -w * 0.55], [b * s, Y + 0.09, -v * 0.55], [b * s, Y + 0.09, v * 0.55], [a * s, y + 0.1, w * 0.55]]; M.quad(t[0], t[1], t[2], t[3], null, D, UP); M.quad(q[0], q[1], t[1], t[0], null, D, [0, 0.2, -1]); M.quad(q[3], q[2], t[2], t[3], null, D, [0, 0.2, 1]); M.quad(q[0], q[1], q[2], q[3], null, mul(D, 0.6), [0, -1, 0]); } };
  const post = (M, top) => { tube(M, [0, 0, 0], [0, 0.9, 0], 0.1, 0.095, D, 8); tube(M, [0, 0.9, 0], [0, top, 0], 0.08, 0.05, C, 8); }, make = (f) => { const M = new Mesher(); f(M); const g = new THREE.BufferGeometry(); for (const [k, a, n] of [['position', M.p, 3], ['normal', M.n, 3], ['uv', M.u, 2], ['color', M.c, 3]]) g.setAttribute(k, new THREE.Float32BufferAttribute(a, n)); g.computeBoundingSphere(); g.computeBoundingBox(); return g; };
  const lens = new THREE.BoxGeometry(0.52, 0.045, 0.2); lens.translate(1.66, 7.06, 0); return LAMPS = { one: make(M => { post(M, 6.35); arm(M, 1, 0, 6.3); }), two: make(M => { post(M, 6.45); arm(M, 1, 0, 6.4); arm(M, -1, 0, 6.4); }), foot: make(M => { post(M, 6.45); arm(M, 1, 0, 6.4); arm(M, -1, 0, 6.4); const c = lin('#8a7458'); for (const [y0, y1, r0, r1, k] of [[0.2, 0.4, 0.25, 0.25, 0.85], [0.4, 0.5, 0.25, 0.15, 1], [0.5, 0.78, 0.15, 0.2, 0.95], [0.78, 0.98, 0.2, 0.125, 1.05], [0.98, 1.14, 0.15, 0.1, 0.9]]) tube(M, [0, y0, 0], [0, y1, 0], r0, r1, mul(c, k), 8); }), pole: make(M => arm(M, 1, 0.1, 6.55)), lens };
}
