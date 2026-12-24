// The streets of Sơn Tây between the houses: pavements with kerb stones and gutters, concrete lanes with their drain covers, tree pits, manholes,
// traffic signs, concrete power poles with the bundles of cables. The map gives the line, the width and the name of a street, nothing else: which
// tiles lie on its pavement and where a cover or a sign is, is chosen from the name and the place (the same for all players), not surveyed. A street
// surveyed by eye tells more (tools/apply-survey.mjs): pv = its tiles, slab = pieces laid with grey stone, clear = no lamp, pole or tree of its own there.
// Heights (metres): concrete beside the street 0.015 · tiles 0.018–0.023 · stone slabs 0.0245 · gutter 0.026 · kerb stones 0.0275 · tree pits 0.0285 · concrete lanes 0.030 ·
// asphalt 0.032 (town.js). Lower layers may simply run on below a crossing street.
import * as THREE from 'three';
import { Mesher, hash, lin, canvasTex, tileUV } from './townkit.js';
import { STRIP, SMALL, BIT, BAY, stripUV } from './housetiles.js';
import { F, B, FLAT, wall, xyz } from './housebits.js';

const mul = (c, k) => [c[0] * k, c[1] * k, c[2] * k];
const CONCRETE = [1.5, 1.47, 1.38], GUTTER = [0.62, 0.6, 0.55], STEEL = lin('#8b9094'), POLE = lin('#a9a69c'), DARK = [0.03, 0.03, 0.032];

// ------------------------------------------------------------------ lines
/** The line moved o metres to its right, with mitred corners. */
const beside = (p, o) => p.map((q, i) => {
  const a = p[Math.max(0, i - 1)], c = p[Math.min(p.length - 1, i + 1)]; let ux = q[0] - a[0], uz = q[1] - a[1], vx = c[0] - q[0], vz = c[1] - q[1], l = Math.hypot(ux, uz), m = Math.hypot(vx, vz);
  if (l < 1e-6) { ux = vx; uz = vz; l = m || 1; } if (m < 1e-6) { vx = ux; vz = uz; m = l; } ux /= l; uz /= l; vx /= m; vz /= m; let x = ux + vx, z = uz + vz; const s = Math.hypot(x, z) || 1; x /= s; z /= s; const k = o / Math.max(0.5, x * ux + z * uz); return [q[0] - z * k, q[1] + x * k];
});
/** Flat four-cornered piece looking up; a, b = right-hand edge, c, d = left-hand edge (back to front). */
function flat(M, a, b, c, d, y, col, u0 = 0, v0 = 0, u1 = 0, v1 = 0) {
  M.p.push(a[0], y, a[1], b[0], y, b[1], c[0], y, c[1], a[0], y, a[1], c[0], y, c[1], d[0], y, d[1]); M.n.push(0, 1, 0, 0, 1, 0, 0, 1, 0, 0, 1, 0, 0, 1, 0, 0, 1, 0); M.u.push(u0, v1, u1, v1, u1, v0, u0, v1, u1, v0, u0, v0); for (let i = 0; i < 6; i++) M.c.push(col[0], col[1], col[2]);
}
/** Paving between o0 and o1 metres right of a line; its rows run along the street and start at the edge `from`. */
function strip(M, p, o0, o1, y, col, tile, from) { const A = beside(p, o0), C = beside(p, o1); let s = 0; for (let i = 0; i < p.length - 1; i++) { const e = s + Math.hypot(p[i + 1][0] - p[i][0], p[i + 1][1] - p[i][1]); flat(M, C[i], C[i + 1], A[i + 1], A[i], y, col, s / tile, Math.abs(o0 - from) / tile, e / tile, Math.abs(o1 - from) / tile); s = e; } }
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
  const T = S / 4, C = { r: '#97594c', g: '#a3a097', w: '#bcb8ab' }, P = ['rgrg', 'gwgg', 'grgr', 'gggw']; for (let j = 0; j < 4; j++) for (let i = 0; i < 4; i++) { const x = i * T, y = j * T; g.fillStyle = C[P[j][i]]; g.fillRect(x, y, T, T); g.fillStyle = `rgba(0,0,0,${0.07 * hash(i, j, 3)})`; g.fillRect(x, y, T, T); }
  for (let i = 0; i < 4200; i++) { const r = 0.8 + hash(i, 13) * 1.7; g.fillStyle = ['rgba(240,236,224,0.42)', 'rgba(52,48,44,0.34)', 'rgba(214,190,160,0.32)'][i % 3]; g.fillRect(hash(i, 11) * S, hash(i, 12) * S, r, r); }
  for (let i = 0; i < 16; i++) { const p = i * T / 4; g.fillStyle = i % 4 ? 'rgba(40,36,30,0.20)' : 'rgba(44,40,34,0.62)'; const w = i % 4 ? 2 : 3; g.fillRect(p, 0, w, S); g.fillRect(0, p, S, w); g.fillStyle = 'rgba(255,255,255,0.10)'; g.fillRect(p + w, 0, 1.5, S); g.fillRect(0, p + w, S, 1.5); }
  blots(g, S, 26, 14, ['40,36,28,0.16', '222,214,196,0.10', '52,60,36,0.13'], 30, 120);
};
/** Interlocking "worm" bricks, gạch con sâu (1.8 m): wavy blocks of 22 × 11 cm, dull red with a grey-yellow band. */
const worm = (g, S) => {
  const W = S / 8, H = S / 16, z = (t, P) => { const k = ((t / P) % 1 + 1) % 1; return (k < 0.25 ? k * 4 : k < 0.75 ? 2 - k * 4 : k * 4 - 4) * 4.2; }; g.fillStyle = '#4e463c'; g.fillRect(0, 0, S, S);
  for (let j = -1; j < 17; j++) for (let i = -1; i < 9; i++) {
    const x = i * W + (j & 1 ? W / 2 : 0), y = j * H, k = hash((i + 8) % 8, (j + 16) % 16, 21), band = ((j + 16) % 16) > 12; g.fillStyle = band ? ['#a59a7e', '#9c937c', '#aea384'][Math.floor(k * 3)] : ['#84564a', '#8c5e50', '#7c5045', '#936657'][Math.floor(k * 4)]; g.beginPath();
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
const PAVES = { terrazzo: [terrazzo, -2.1, 1.6], worm: [worm, -2.2, 1.8], stone: [stone, -2.3, 2.4] }, paving = (k) => PAVE[k] ||= { tile: PAVES[k][2], mat: new THREE.MeshStandardMaterial({ map: canvasTex(512, 512, (g, w) => PAVES[k][0](g, w), { repeat: true }), vertexColors: true, roughness: 0.93, polygonOffset: true, polygonOffsetFactor: PAVES[k][1], polygonOffsetUnits: PAVES[k][1], name: 'townPave-' + k }) };
/** The tiles of a street: as surveyed, or else by its name. */
const KINDS = ['paver', 'worm', 'terrazzo', 'worm', 'terrazzo'];
export const paveKind = (r) => { if (r.pv === 'paver' || PAVES[r.pv]) return r.pv; let k = 7; for (const c of r.n || '') k = (k * 31 + c.codePointAt(0)) % 9973; return r.n ? KINDS[k % 5] : 'paver'; };
/** Nameless lanes and "ngõ" are laid with concrete, the streets with asphalt. */
export const isConcrete = (r) => r.w <= 5.5 && !r.o && (!r.n || /^(Ngõ|Ngách|Hẻm)/i.test(r.n));

/** Pavements, gutters, kerbs, drain covers. asph: the mesh of the asphalt; paver tiles go into town.pav, concrete into the yards (town.court). */
export function pavements(town, ctx, asph) {
  const own = {}, bag = (k) => k === 'paver' ? [town.pav, 3] : [own[k] ||= new Mesher(), paving(k).tile], wide = town.roads.filter(r => r.k === 'r' && (r.w >= 7 || r.o) && !r.nv).sort((a, b) => a.w - b.w);
  for (const r of town.roads) if (r.k === 'r') { const k = 0.8 + hash(r.p[0][0], r.p[0][1], 3) * 0.12; if (r.s !== 'e') town.court.ribbon(r.p, r.w + (r.nv ? 1.7 : r.w >= 5 ? 4.8 : 1.5), 0.015, [k, k, k * 0.98], 4); }      // nv: no pavement there, only the concrete slabs of the drain beside the asphalt
  wide.forEach((r, i) => {      // the wider the street, the higher its tiles: at a corner one pattern ends at the other
    const [M, tile] = bag(paveKind(r)), y = 0.018 + (i % 10) * 0.0005, e = r.w / 2 + 0.36, t = 0.94 + hash(i, r.w, 5) * 0.1; strip(M, r.p, e, r.w / 2 + 2.35, y, [t, t, t], tile, e); if (!r.o) strip(M, r.p, -r.w / 2 - 2.35, -e, y, [t, t, t], tile, -e);
    asph.ribbon(r.p, r.w + 0.76, 0.026, GUTTER, 6); for (const s of r.o ? [1] : [1, -1]) stones(asph, r.p, s > 0 ? r.w / 2 + 0.12 : -e, s > 0 ? e : -r.w / 2 - 0.12, 0.0275, 1, 0.03, [2.05, 2.02, 1.92], 0.24);
  });
  /** A piece q (its first edge runs along the street) laid with tiles. */
  const lay = (q, y, kind) => {
    const [M, tile] = bag(kind); if (kind === 'paver') return M.poly(q, y, [1, 0.97, 0.95], 3);
    const L = Math.hypot(q[1][0] - q[0][0], q[1][1] - q[0][1]) || 1, dx = (q[1][0] - q[0][0]) / L, dz = (q[1][1] - q[0][1]) / L, from = M.u.length; M.poly(q, y, [1, 1, 1], 1); for (let i = from; i < M.u.length; i += 2) { const x = M.u[i], z = M.u[i + 1]; M.u[i] = (x * dx + z * dz) / tile; M.u[i + 1] = (z * dx - x * dz) / tile; }
  };
  for (const p of town.data.slab || []) lay(p.map(v => [v[0] / 10, v[1] / 10]), 0.0245, 'stone');
  for (const p of town.data.pave || []) {      // wide pavements of a surveyed street: pieces of 20 m, laid like the rest of that street
    const q = p.map(v => [v[0] / 10, v[1] / 10]), m = [(q[0][0] + q[2][0]) / 2, (q[0][1] + q[2][1]) / 2]; let best = null, bd = 1e9; for (const r of town.roads) if (r.nv || r.pv || wide.includes(r)) for (let i = 0; i < r.p.length - 1; i++) { const a = r.p[i], b = r.p[i + 1], dx = b[0] - a[0], dz = b[1] - a[1], t = Math.max(0, Math.min(1, ((m[0] - a[0]) * dx + (m[1] - a[1]) * dz) / (dx * dx + dz * dz || 1))), d = Math.hypot(m[0] - a[0] - dx * t, m[1] - a[1] - dz * t); if (d < bd) { bd = d; best = r; } }
    if (best?.nv) town.court.poly(q, 0.0165, [0.9, 0.9, 0.88], 4); else lay(q, 0.016, best ? paveKind(best) : 'paver');      // nv: concrete aprons that join the asphalt
  }
  for (const r of town.roads) if (r.k === 'r' && r.w >= 4 && isConcrete(r)) { const s = hash(r.p[0][0], r.p[0][1], 6) < 0.5 ? 1 : -1, a = s * (r.w / 2 - 0.62), b = s * (r.w / 2 - 0.16); strip(asph, r.p, Math.min(a, b), Math.max(a, b), 0.0305, [0.7, 0.68, 0.62], 6, a); stones(asph, r.p, Math.min(a, b) + 0.02, Math.max(a, b) - 0.02, 0.031, 1.1, 0.05, [1.3, 1.28, 1.22], 0.3); }      // the covered drain along one side of a lane
  for (const k in own) { const m = own[k].build(paving(k).mat, { cast: false }); ctx.root.add(m); }
}
export const laneColour = (r) => { const k = 0.92 + hash(r.p[0][0], r.p[0][1], 2) * 0.16; return r.s === 'e' ? [1.5 * k, 1.12 * k, 0.76 * k] : mul(CONCRETE, k); };      // s 'e': a track of beaten earth

/** Square bed of soil with a stone frame round a street tree; dx, dz = along the street. */
export function treePit(asph, x, z, dx, dz) {
  const sq = (h, y, c) => flat(asph, [x + dx * -h - dz * h, z + dz * -h + dx * h], [x + dx * h - dz * h, z + dz * h + dx * h], [x + dx * h + dz * h, z + dz * h - dx * h], [x - dx * h + dz * h, z - dz * h - dx * h], y, c, 0, 0, h / 3, h / 3); const k = hash(x, z, 9) * 0.2; sq(0.6, 0.0285, mul([2.1, 2.05, 1.92], 1 - k)); sq(0.47, 0.0293, [0.42 - k, 0.29 - k * 0.6, 0.18 - k * 0.3]);
}
/** Manhole covers in the lanes, grates of the street drains at the kerb (into the mesh of the road paint, which lies on top). */
export function covers(town, paint) {
  const IRON = [0.1, 0.1, 0.1], EDGE = [0.3, 0.295, 0.28], disc = (x, z, r, y, c) => { for (let i = 0; i < 10; i++) { const a = i * 0.6283, b = a + 0.6283; paint.tri([x, y, z], [x + Math.cos(b) * r, y, z + Math.sin(b) * r], [x + Math.cos(a) * r, y, z + Math.sin(a) * r], [0, 0], [0, 0], [0, 0], c, [0, 1, 0]); } };
  for (const r of town.roads) {
    if (r.k !== 'r' || r.w < 5 || town.spans?.includes(r)) continue; const h0 = hash(r.p[0][0], r.p[0][1], 11), P = (x, z, dx, dz, s, o) => [x + dx * s - dz * o, z + dz * s + dx * o], rect = (x, z, dx, dz, s0, s1, o0, o1, y, c) => flat(paint, P(x, z, dx, dz, s0, o1), P(x, z, dx, dz, s1, o1), P(x, z, dx, dz, s1, o0), P(x, z, dx, dz, s0, o0), y, c);
    along(r.p, 9 + h0 * 24, 47, (x, z, dx, dz, s) => { const o = (r.w >= 7 ? 0.24 : 0.12) * r.w * (hash(s, h0) < 0.5 ? -1 : 1), [X, Z] = P(x, z, dx, dz, 0, o); if (!town.inB(X, Z)) return; if (hash(s, h0, 3) < 0.35) { rect(X, Z, dx, dz, -0.46, 0.46, -0.46, 0.46, 0.0432, EDGE); rect(X, Z, dx, dz, -0.4, 0.4, -0.4, 0.4, 0.0438, IRON); } else disc(X, Z, 0.42, 0.0432, EDGE); disc(X, Z, 0.35, 0.0444, [0.17, 0.168, 0.16]); disc(X, Z, 0.31, 0.045, IRON); for (let i = -2; i <= 2; i++) rect(X, Z, dx, dz, -0.24, 0.24, i * 0.1 - 0.02, i * 0.1 + 0.02, 0.0456, [0.19, 0.188, 0.18]); });
    if (r.w >= 7) along(r.p, 6 + h0 * 14, 27, (x, z, dx, dz) => { for (const sd of r.o ? [1] : [1, -1]) { const o = sd * (r.w / 2 - 0.2), [X, Z] = P(x, z, dx, dz, 0, o); if (!town.inB(X, Z) || town.streets.some(q => q !== r && q.k === 'r' && town.nearRoad(q, X, Z, 0.4))) continue; rect(X, Z, dx, dz, -0.45, 0.45, -0.17, 0.17, 0.0432, [0.05, 0.05, 0.05]); for (let i = 0; i < 8; i++) rect(X, Z, dx, dz, -0.42 + i * 0.112, -0.36 + i * 0.112, -0.15, 0.15, 0.044, [0.24, 0.237, 0.23]); } });
  }
}

// ------------------------------------------------------------------ garden walls, planted medians (into the meshes of the houses, like all that follows)
const CAP = lin('#a8a498'), PAINTS = ['#e0cf9e', '#d8d4c6', '#c3cdb4', '#d9b98c', '#b9c4c8'].map(lin), MORTAR = lin('#a09c92'), IRONS = ['#3a3d40', '#4f6a5c', '#d8d6cc', '#6a4a3a'].map(lin);
/** Low walls along a street where no house can stand: grey mortar, old paint, raw brick, or an iron railing between small pillars. */
export function gardenWalls(town, ctx) {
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
/** The planted strip down the middle of a divided road: stone edge, lawn, clipped hedges, round bushes. closed(x, z, r, pad): here is a junction, the strip is open. */
export function medians(town, closed, ctx) {
  const EDGE = [0.36, 0.355, 0.33], LAWN = [0.1, 0.2, 0.05], LOW = [0.03, 0.07, 0.02], TOP = [0.08, 0.17, 0.05], palms = (town.data.palm || []).length;
  /** Clipped hedge from s0 to s1, middle line at o, half as wide as hb at its foot. */
  const hedge = (W, s0, s1, o, hb, y0, y1) => { const ht = hb * 0.82, v = hash(W.x, W.z, 41) * 0.7, P = xyz; F.quad(P(W, s0, y0, o + hb), P(W, s1, y0, o + hb), P(W, s1, y1, o + ht), P(W, s0, y1, o + ht), leaf(0, v, 1, v + 0.2), LOW, TOP); F.quad(P(W, s1, y0, o - hb), P(W, s0, y0, o - hb), P(W, s0, y1, o - ht), P(W, s1, y1, o - ht), leaf(0, v, 1, v + 0.2), LOW, TOP); F.up(W, s0, s1, o - ht, o + ht, y1, leaf(0, v, 1, v + 0.24), TOP); };
  const bush = (x, z, r, y) => { for (let i = 0; i < 6; i++) { const a = i * 1.0472, b = a + 1.0472, R = [[r * 0.72, y], [r, y + r * 0.7], [r * 0.5, y + r * 1.35]], P = (q, e) => [x + Math.cos(q) * R[e][0], R[e][1], z + Math.sin(q) * R[e][0]]; for (const e of [0, 1]) F.quad(P(b, e), P(a, e), P(a, e + 1), P(b, e + 1), leaf(i / 6, 0.3 + e * 0.12, (i + 1) / 6, 0.42 + e * 0.12), e ? TOP : LOW, TOP); F.quad(P(b, 2), P(a, 2), [x, y + r * 1.5, z], [x, y + r * 1.5, z], leaf(0, 0, 0.1, 0.1), TOP); } };
  /** The end of the strip at s, looking along the line (d 1) or back (d -1). */
  const end = (W, s, d, hw) => { for (const [o, b] of hw < 1.2 ? [[0, Math.max(0.12, hw - 0.18)]] : [[0.5 - hw, 0.3], [hw - 0.5, 0.3]]) F.quad(xyz(W, s, 0.2, o + b * d), xyz(W, s, 0.2, o - b * d), xyz(W, s, hw > 0.5 ? 0.64 : 0.46, o - b * d * 0.82), xyz(W, s, hw > 0.5 ? 0.64 : 0.46, o + b * d * 0.82), leaf(0, 0.2, b / 1.2, 0.4), LOW, TOP); };
  for (const r of town.med) {
    let n = 0, shut = null; const hw = Math.min(r.w, 6) / 2 - 0.12;
    for (let i = 0; i < r.p.length - 1; i++) {
      const a = r.p[i], c = r.p[i + 1], L = Math.hypot(c[0] - a[0], c[1] - a[1]); if (L < 0.5) continue; const dx = (c[0] - a[0]) / L, dz = (c[1] - a[1]) / L, parts = Math.max(1, Math.round(L / 4)), l = L / parts;
      for (let j = 0; j < parts; j++, n++) {
        const s = (j + 0.5) * l, x = a[0] + dx * s, z = a[1] + dz * s, W = { x: x - dx * l / 2, z: z - dz * l / 2, dx, dz, nx: -dz, nz: dx, L: l }, was = shut; if (!town.inB(x, z)) continue; shut = closed(x, z, r, 4);
        if (was !== null && was !== shut) { const d = shut ? 1 : -1; sign(ctx, W.x - dx * d * 0.6, W.z - dz * d * 0.6, -dx * d, -dz * d, 'right'); if (shut) end(W, 0.03, 1, hw); } if (shut) continue; if (was !== false) end(W, -0.03, -1, hw);
        const e0 = -0.03, e1 = l + 0.03, top = (hw > 0.5 ? 0.64 : 0.46) + hash(x, z) * 0.06;
        F.box(W, e0, e1, 0, 0.2, -hw, hw, FLAT, EDGE, EDGE, hw > 0.5 ? 39 : 47); if (hw > 0.5) { F.up(W, e0, e1, -hw, -hw + 0.18, 0.2, FLAT, EDGE); F.up(W, e0, e1, hw - 0.18, hw, 0.2, FLAT, EDGE); } if (i === r.p.length - 2 && j === parts - 1) end(W, e1, 1, hw);
        if (hw < 1.2) { hedge(W, e0, e1, 0, Math.max(0.12, hw - 0.18), 0.2, top); continue; }
        F.up(W, e0, e1, -hw + 0.18, hw - 0.18, 0.21, leaf(0, 0, 1, 1), LAWN); for (const o of [-1, 1]) hedge(W, e0, e1, o * (hw - 0.5), 0.3, 0.2, top); if (n % 2 === 0) bush(x, z, 0.42 + hash(x, z, 2) * 0.14, 0.2); else if (!palms && n % 6 === 3) { const p = BIT.palm, t = [p[0], p[1] + (p[3] - p[1]) * 0.27, p[2], p[3]], V = { ...W, x, z }; B.face(V, -0.8, 0.8, 0.2, 2.3, 0, t, [1, 1, 1]); B.left(V, 0, -0.8, 0.8, 0.2, 2.3, t, [1, 1, 1]); }
      }
    }
  }
}

// ------------------------------------------------------------------ poles, cables, traffic signs
/** Cables between two poles, hanging through; lying: the three wires on the cross arms, seen from below. */
function hang(a, b, y0, y1, sag, h, t, n, lying) {
  const wx = b[0] - a[0], wz = b[1] - a[1], L = Math.hypot(wx, wz) || 1, nx = -wz / L, nz = wx / L, P = (i) => { const k = i / n; return [a[0] + wx * k, y0 + (y1 - y0) * k - 4 * sag * k * (1 - k), a[1] + wz * k, t[0] + (t[2] - t[0]) * k]; }, W = [1, 1, 1];
  for (let i = 0; i < n; i++) { const p = P(i), q = P(i + 1), uv = [p[3], t[1], q[3], t[3]]; if (lying) B.q(p[0] - nx * h, p[1], p[2] - nz * h, q[0] - nx * h, q[1], q[2] - nz * h, q[0] + nx * h, q[1], q[2] + nz * h, p[0] + nx * h, p[1], p[2] + nz * h, 0, 1, 0, uv, W, W); else B.q(p[0], p[1] - h, p[2], q[0], q[1] - h, q[2], q[0], q[1], q[2], p[0], p[1], p[2], 0, 1, 0, uv, W, W); }
}
/** A square concrete pole with holes, cross arm, meter boxes and a coil of spare cable. hx, hz = towards the houses. */
function pole(x, z, dx, dz, hx, hz) {
  const H = 8.4, b0 = 0.17, b1 = 0.1, u = hash(x, z, 2) * 9, t = stripUV(STRIP.deck, u, u + 0.6, 0.3, 3), foot = mul(POLE, 0.72);
  for (const [nx, nz] of [[dx, dz], [-dx, -dz], [hx, hz], [-hx, -hz]]) { const rx = nz, rz = -nx, P = (s, o, y) => [x + rx * s + nx * o, y, z + rz * s + nz * o]; F.quad(P(-b0, b0, 0), P(b0, b0, 0), P(b1, b1, H), P(-b1, b1, H), t, foot, POLE); if (nx * dx + nz * dz > 0.5 || nx * dx + nz * dz < -0.5) for (let y = 1.5; y < 7; y += 0.95) { const w = b0 + (b1 - b0) * (y + 0.25) / H + 0.016; F.quad(P(-0.045, w + 0.002, y), P(0.045, w + 0.002, y), P(0.045, w - 0.002, y + 0.48), P(-0.045, w - 0.002, y + 0.48), FLAT, DARK); } }
  const W = { x, z, dx, dz, nx: -dz, nz: dx }; F.box(W, -0.05, 0.05, 7.52, 7.64, -0.85, 0.85, FLAT, STEEL, STEEL, 63); for (const o of [-0.7, 0, 0.7]) F.box(W, -0.035, 0.035, 7.64, 7.8, o - 0.035, o + 0.035, FLAT, [0.3, 0.13, 0.08], [0.3, 0.13, 0.08], 47);
  const V = { x, z, dx: hz, dz: -hx, nx: hx, nz: hz }, k = hash(x, z, 4); F.box(V, -0.05, 0.05, 5.86, 5.94, -0.32, 0.32, FLAT, STEEL, STEEL, 63); if (k < 0.7) F.box(V, -0.27, 0.27, 2.55, 3.15, 0.15, 0.36, SMALL.meter, STEEL, STEEL, 31); if (k < 0.3) F.box(V, -0.27, 0.27, 3.25, 3.85, 0.14, 0.34, SMALL.meter, STEEL, STEEL, 31); if (k > 0.45) B.face(W, -0.42, 0.42, 4.7, 5.55, k > 0.7 ? 0.2 : -0.2, BIT.coil, [1, 1, 1]);
}
/** Power poles every 38 m along one side of the ordinary streets, with their wires. */
export function poles(town, ctx) {
  for (const r of town.roads) {
    if (r.k !== 'r' || r.w < 5 || r.w > 13 || length(r.p) <= 60) continue; const e = (r.w / 2 + 0.8) * (r.o ? -1 : 1); let prev = null;      // a one-way half has its outer side on the right
    along(r.p, 12, 38, (X, Z, dx, dz) => {
      const x = X + dz * e, z = Z - dx * e; if (town.taken(x, z) || !town.inB(x, z, town.cfg.rect ? 4 : 20) || town.onRoad(x, z, 0.15)) return; const s = Math.sign(e); pole(x, z, dx, dz, dz * s, -dx * s); ctx.coll.post(x, z, 0.17, 3);
      if (prev && Math.hypot(x - prev[0], z - prev[1]) < 70) { hang(prev, [x, z], 7.78, 7.78, 0.5, 0.74, BIT.lines, 5, true); hang(prev, [x, z], 6.02, 6.02, 0.62, 0.46, BIT.cables, 6, false); } prev = [x, z];
    });
  }
}
/** A traffic sign for drivers coming along (dx, dz): round boards are cut out of their square picture; the one at the head of a median ('right') is lower and lies in the picture of the things with holes. */
function sign(ctx, x, z, dx, dz, k) {
  const W = { x, z, dx: -dz, dz: dx, nx: -dx, nz: -dz }, t = SMALL[k], R = 0.35, low = k === 'right', y = low ? 1.85 : 2.55, GREY = [0.36, 0.37, 0.38]; F.box(W, -0.035, 0.035, 0, y + 0.31, -0.035, 0.035, FLAT, [0.55, 0.56, 0.56], [0.55, 0.56, 0.56], 39); ctx.coll.post(x, z, 0.08, 3);
  if (k === 'cross' || k === 'oneWay') { F.face(W, -R, R, y - R, y + R, 0.05, t, [1, 1, 1]); F.back(W, -R, R, y - R, y + R, 0.045, FLAT, GREY); return; }
  if (low) B.face(W, -R, R, y - R, y + R, 0.05, BIT.right, [1, 1, 1]);
  const P = (i, m) => { const a = -Math.PI / 2 + m * i * Math.PI / 6; return [Math.cos(a), Math.sin(a)]; }; for (let i = 0; i < 6; i++) { const q = [P(i, -1), P(i, 1), P(i + 1, 1), P(i + 1, -1)], at = (p, o) => [x + W.dx * p[0] * R + W.nx * o, y + p[1] * R, z + W.dz * p[0] * R + W.nz * o]; if (!low) { F.quad(at(q[0], 0.05), at(q[1], 0.05), at(q[2], 0.05), at(q[3], 0.05), t, [1, 1, 1]); F.corners(q.map(p => [(t[0] + t[2]) / 2 + (t[2] - t[0]) / 2 * p[0], (t[1] + t[3]) / 2 + (t[3] - t[1]) / 2 * p[1]])); } F.quad(at(q[1], 0.045), at(q[0], 0.045), at(q[3], 0.045), at(q[2], 0.045), FLAT, GREY); }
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
