// What lies on the open land of a map cell where no map and no survey says anything: the ground between the houses, gardens with their trees, vegetable beds, scrub, the paved yard before a village house and
// the path to its gate. The letters in c.us (landuse.js) say what a square of land is used for; everything here is a GUESS (Ä‘oÃ¡n) worked out from the place alone, the same for all players, and the same in the full
// (town.js) and in the light cells (far.js). Nothing of it touches streets, houses, water, squares, pitches, surveyed strips or the school: plan() paints all of them on a grid of 2 m first.
import { hash, centroid } from './townkit.js';
import { unpackRow } from './rows.js';
import { urban, hills, SIDE, ROWS } from './landuse.js';
import { month } from './season.js';
import { atGate, onPlot } from './schoollake.js';
import { poleSpots, looks } from './streetbits.js';

const S = 2, HARD = 1, YARD = 2, SEEN = 4, WALL = 8, FAR = 99, m = (p) => [p[0] / 10, p[1] / 10], GRID = 13;
/** Gates of the garden walls: two pieces of tools/real-houses.mjs that follow each other in one line with an opening of about 3 m between them. [x, z, dx, dz along the wall, width] */
export const gatesOf = (data) => { const out = [], W = (data.wall || []).map(unpackRow); for (let i = 0; i + 1 < W.length; i++) { const a = W[i].at(-1), b = W[i + 1][0], p = W[i][0], q = W[i + 1].at(-1), g = Math.hypot(b[0] - a[0], b[1] - a[1]), l = Math.hypot(q[0] - p[0], q[1] - p[1]) || 1, dx = (q[0] - p[0]) / l, dz = (q[1] - p[1]) / l; if (g > 2.3 && g < 4.4 && Math.abs((b[0] - a[0]) * dx + (b[1] - a[1]) * dz) > g * 0.985 && Math.abs((a[0] - p[0]) * dz - (a[1] - p[1]) * dx) < 0.3) out.push([(a[0] + b[0]) / 2, (a[1] + b[1]) / 2, dx, dz, g]); } return out; };

/** Everything known about the ground of a cell: { free(x, z): nothing is there, open(x, z): nothing but yards, walls and surveyed strips, yard(x, z): a yard, a gate or the path to it, house(x, z), road(x, z) distances in metres, use(x, z) its letter, yards, beds }; null for the old citadel and where the map holds nothing. */
export function plan(town) {
  if (town.land0 !== undefined) return town.land0; const rc = town.cfg.rect, d = town.data, us = d.us; if (!rc || !us) return town.land0 = null;
  const X = rc[0], Z = rc[2], N = Math.round((rc[1] - X) / S), hard = new Uint8Array(N * N), dh = new Float32Array(N * N).fill(FAR), dr = new Float32Array(N * N).fill(FAR);
  /** Every square whose middle lies in the outline. */
  const fill = (r, fn) => { let z0 = 1e9, z1 = -1e9; for (const p of r) { if (p[1] < z0) z0 = p[1]; if (p[1] > z1) z1 = p[1]; } for (let j = Math.max(0, Math.ceil((z0 - Z) / S - 0.5)), J = Math.min(N - 1, Math.floor((z1 - Z) / S - 0.5)); j <= J; j++) { const z = Z + (j + 0.5) * S, c = []; for (let i = 0, k = r.length - 1; i < r.length; k = i++) { const a = r[i], b = r[k]; if ((a[1] > z) !== (b[1] > z)) c.push((b[0] - a[0]) * (z - a[1]) / (b[1] - a[1]) + a[0]); } c.sort((p, q) => p - q); for (let k = 0; k + 1 < c.length; k += 2) for (let i = Math.max(0, Math.ceil((c[k] - X) / S - 0.5)), I = Math.min(N - 1, Math.floor((c[k + 1] - X) / S - 0.5)); i <= I; i++) fn(j * N + i); } };
  /** fn(index, metres from the line a â†’ b) for the squares within w metres of it. */
  const line = (a, b, w, fn) => { const dx = b[0] - a[0], dz = b[1] - a[1], L = dx * dx + dz * dz || 1; if (L > 900 && Math.abs(dx) > 8 && Math.abs(dz) > 8) { const c = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2]; line(a, c, w, fn); line(c, b, w, fn); return; } for (let j = Math.max(0, Math.floor((Math.min(a[1], b[1]) - w - Z) / S)), J = Math.min(N - 1, Math.floor((Math.max(a[1], b[1]) + w - Z) / S)); j <= J; j++) for (let i = Math.max(0, Math.floor((Math.min(a[0], b[0]) - w - X) / S)), I = Math.min(N - 1, Math.floor((Math.max(a[0], b[0]) + w - X) / S)); i <= I; i++) { const x = X + (i + 0.5) * S - a[0], z = Z + (j + 0.5) * S - a[1], t = Math.max(0, Math.min(1, (x * dx + z * dz) / L)), e = Math.sqrt((x - dx * t) ** 2 + (z - dz * t) ** 2); if (e < w) fn(j * N + i, e); } };
  const block = (k) => { hard[k] |= HARD; }, ring = (r, w) => r.forEach((a, i) => line(a, r[(i + 1) % r.length], w, block));
  for (const r of town.streets) for (let i = 0; i + 1 < r.p.length; i++) line(r.p[i], r.p[i + 1], r.w / 2 + 3.4, (k, e) => { if (e - r.w / 2 < dr[k]) dr[k] = Math.max(0, e - r.w / 2); });
  for (const h of town.houses) { const zero = (k) => { dh[k] = 0; }; fill(h.r, zero); h.r.forEach((a, i) => line(a, h.r[(i + 1) % h.r.length], 1.1, zero)); }
  { const q = S * Math.SQRT2, M = N - 1; let v, w; for (let j = 1; j < N; j++) for (let i = 1, o = j * N + 1; i < M; i++, o++) { v = dh[o]; if (v === 0) continue; if ((w = dh[o - 1] + S) < v) v = w; if ((w = dh[o - N] + S) < v) v = w; if ((w = dh[o - N - 1] + q) < v) v = w; if ((w = dh[o - N + 1] + q) < v) v = w; dh[o] = v; }
    for (let j = N - 2; j >= 0; j--) for (let i = M - 1, o = j * N + i; i > 0; i--, o--) { v = dh[o]; if (v === 0) continue; if ((w = dh[o + 1] + S) < v) v = w; if ((w = dh[o + N] + S) < v) v = w; if ((w = dh[o + N + 1] + q) < v) v = w; if ((w = dh[o + N - 1] + q) < v) v = w; dh[o] = v; } for (let j = 0; j < N; j++) for (const [o, p] of [[j * N, j * N + 1], [j * N + M, j * N + M - 1]]) dh[o] = Math.min(dh[o], dh[p] + S); }
  for (const r of d.zone || []) fill(r.map(m), (k) => { hard[k] |= SEEN; });      // surveyed strips: nothing is planted there, fields may lie in them
  for (const l of [d.clear, d.nc, d.plaza, d.bare, d.pave, d.slab, d.yard, ...(d.lm || []).map(e => e[7]), (d.lr || []).map(e => e.slice(1)), (d.ld || []).map(e => e.slice(1))]) for (const r of l || []) fill(r.map(m), block);
  for (const g of town.green) if (g.k !== 'f' && g.r.length > 2) fill(g.r, block); for (const r of town.water) { fill(r, block); ring(r, 2.2); } for (const r of town.rivers) for (let i = 0; i + 1 < r.p.length; i++) line(r.p[i], r.p[i + 1], r.w / 2 + 1.8, block); for (const b of d.box || []) { const x = b[0] / 10, z = b[1] / 10; line([x - b[2] * b[4], z - b[3] * b[4]], [x + b[2] * b[4], z + b[3] * b[4]], b[5] + 1.2, block); }
  for (const r of d.med || []) for (let i = 0; i + 1 < r.p.length; i++) line(m(r.p[i]), m(r.p[i + 1]), r.w / 2 + 1.5, block); for (const r of town.streets) if (r.o) for (let i = 0; i + 1 < r.p.length; i++) { const a = r.p[i], b = r.p[i + 1], l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1, w = r.w / 2 + 7, nx = (b[1] - a[1]) / l * w, nz = -(b[0] - a[0]) / l * w; fill([a, b, [b[0] + nx, b[1] + nz], [a[0] + nx, a[1] + nz]], block); }      // the strip between the two halves of a divided road
  // the land of a street about which something was said (looks: ld) is drawn by streetbits.js; where the looks say grass, it stays grass
  for (const r of town.roads) if (r.sf?.ld) { const of = (v, j) => (Array.isArray(v) ? v[j] : v); for (const j of r.o ? [1] : [0, 1]) if (of(r.sf.ld, j)) { const w = r.w / 2 + (of(r.sf.lw, j) || 14) + 4, g = j ? 1 : -1; for (let i = 0; i + 1 < r.p.length; i++) { const a = r.p[i], b = r.p[i + 1], l = Math.hypot(b[0] - a[0], b[1] - a[1]); if (l < 0.1) continue; const nx = -(b[1] - a[1]) / l * w * g, nz = (b[0] - a[0]) / l * w * g; fill([a, b, [b[0] + nx, b[1] + nz], [a[0] + nx, a[1] + nz]], block); } } }
  const at = (x, z) => { const i = Math.floor((x - X) / S), j = Math.floor((z - Z) / S); return i < 0 || j < 0 || i >= N || j >= N ? -1 : j * N + i; };
  const letter = (x, z) => { const i = Math.floor((x - X) / SIDE), j = Math.floor((z - Z) / SIDE); return us[Math.max(0, Math.min(ROWS - 1, j)) * ROWS + Math.max(0, Math.min(ROWS - 1, i))]; };
  const P = town.land0 = { free: (x, z) => { const k = at(x, z); return k >= 0 && !hard[k]; }, open: (x, z) => { const k = at(x, z); return k >= 0 && !(hard[k] & HARD); }, yard: (x, z) => { const k = at(x, z); return k >= 0 && !!(hard[k] & YARD); }, house: (x, z) => { const k = at(x, z); return k < 0 ? FAR : dh[k]; }, road: (x, z) => { const k = at(x, z); return k < 0 ? 0 : dr[k]; },
    /** The letter of a spot; the borders between the squares wander. */
    use: (x, z) => { if (P.fill) { const k = at(x, z); if (k >= 0 && P.fill.out[k] === 2) return 'g'; } const u = letter(x - 8, z - 8); return u === letter(x + 8, z - 8) && u === letter(x - 8, z + 8) && u === letter(x + 8, z + 8) ? u : letter(x + (hills(x / 11, z / 11, 71) - 0.5) * 16, z + (hills(x / 11, z / 11, 72) - 0.5) * 16); }, square: letter, yards: [], beds: [], corners: [] };
  P.gates = gatesOf(d);
  const mark = (k) => { hard[k] |= YARD; }, wall = (q) => { for (let i = 0; i + 1 < q.length; i++) line(q[i], q[i + 1], 1.1, (k) => { hard[k] |= WALL; }); }; for (const w of d.wall || []) wall(unpackRow(w)); for (const [, , ...p] of d.tw || []) wall(p.map(m)); for (const [, , , ...q] of d.fn || []) wall(Array.from({ length: q.length >> 1 }, (_, i) => [q[i * 2] / 10, q[i * 2 + 1] / 10]));
  for (const r of town.roads) if (r.k === 'r' && r.sf?.fc) { const l = looks(town, r); for (const j of r.o ? [1] : [0, 1]) if (l.fc[j]) { const o = (r.w / 2 + (l.fo[j] || l.vw[j] + 0.4)) * (j ? 1 : -1); for (let i = 0; i + 1 < r.p.length; i++) { const a = r.p[i], b = r.p[i + 1], n = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1, x = -(b[1] - a[1]) / n * o, z = (b[0] - a[0]) / n * o; wall([[a[0] + x, a[1] + z], [b[0] + x, b[1] + z]]); } } }      // walls and fences: no tree stands in them, no bed runs through
  const inB = (x, z) => x > X && x < rc[1] && z > Z && z < rc[3];
  // ---- the yard before a village house of which only the outline is known, and the path to the street
  const town0 = [[X, Z], [rc[1], Z], [X, rc[3]], [rc[1], rc[3]], [(X + rc[1]) / 2, (Z + rc[3]) / 2]].some(p => urban(...p));      // any of the town in this cell at all?
  for (const h of town.houses) {
    if (!(h.o || h.g) || h.a || h.sv || h.row || h.vil || h.v) continue; const c = centroid(h.r); if (!inB(...c) || (town0 && urban(...c))) continue; let i = h.f.indexOf('2'); const street = i >= 0; if (!street) i = h.f.indexOf('3'); if (i < 0) continue;
    const p = h.r[i], q = h.r[(i + 1) % h.r.length], L = Math.hypot(q[0] - p[0], q[1] - p[1]); if (L < 2.6) continue; const dx = (q[0] - p[0]) / L, dz = (q[1] - p[1]) / L, nx = dz, nz = -dx, V = (s, o) => [p[0] + dx * s + nx * o, p[1] + dz * s + nz * o], far = Math.min(8, 4 + hash(p[0], p[1], 41) * 4); let deep = far;
    for (const s of [0.15, 0.5, 0.85]) for (let o = 1.2; o < deep; o += 0.8) { const [x, z] = V(L * s, o), k = at(x, z); if (k < 0 || hard[k] || dr[k] < 0.7 || (o > 2.4 && dh[k] < 0.5)) { deep = Math.max(0, o - 0.9); break; } }
    const kind = hash(q[0], p[1], 42); if (deep > 1.4 && kind < 0.86) { const y = [V(-0.3, 0), V(L + 0.3, 0), V(L + 0.3, deep), V(-0.3, deep)]; P.yards.push([kind < 0.6 ? 'court' : kind < 0.78 ? 'pav' : 'earth', y]); fill(y, mark); ring(y, 1); if (deep > 2.6 && L > 4) P.corners.push([V(-1.3, deep - 0.6), V(L + 1.3, deep - 0.6), V(L + 1.3, 1.4), [dx, dz], hash(p[1], q[0], 43)]); }
    if (!street) continue; const mid = V(L / 2, deep), gate = P.gates.reduce((b, g) => { const e = Math.hypot(g[0] - mid[0], g[1] - mid[1]); return e < b[0] ? [e, g] : b; }, [11, null])[1], to = gate ? [gate[0], gate[1]] : mid; let end = null; for (let o = 0; o < 20; o += 0.5) { const x = to[0] + nx * o, z = to[1] + nz * o, k = at(x, z); if (k < 0 || (o > 1 && dh[k] === 0)) break; if (dr[k] < 0.4) { end = [x, z]; break; } } if (!end) continue;
    const way = gate ? [mid, to, end] : [mid, end], w = gate ? Math.min(2.4, gate[4] - 0.5) : 1.5 + hash(p[0], q[1], 44) * 0.8; if (Math.hypot(end[0] - mid[0], end[1] - mid[1]) < 0.5) continue; P.yards.push(['way', way, w]); for (let i = 0; i + 1 < way.length; i++) line(way[i], way[i + 1], w / 2 + 0.9, mark);
  }
  for (const g of P.gates) line([g[0] - g[3] * 1.5, g[1] + g[2] * 1.5], [g[0] + g[3] * 1.5, g[1] - g[2] * 1.5], g[4] / 2 + 0.6, mark);
  // ---- vegetable beds, one here and there, turned like the streets of the cell
  let sx = 0, sz = 0; for (const r of town.roads) if (r.k === 'r') for (let i = 0; i + 1 < r.p.length; i++) { const x = r.p[i + 1][0] - r.p[i][0], z = r.p[i + 1][1] - r.p[i][1], a = Math.atan2(z, x) * 4, l = Math.hypot(x, z); sx += Math.cos(a) * l; sz += Math.sin(a) * l; } const turn = Math.atan2(sz, sx) / 4, cs = Math.cos(turn), sn = Math.sin(turn);
  if (!urban((X + rc[1]) / 2, (Z + rc[3]) / 2)) for (let i = Math.floor(X / GRID); i * GRID < rc[1]; i++) for (let j = Math.floor(Z / GRID); j * GRID < rc[3]; j++) {
    const e = hash(i, j, 45); if (e > 0.2) continue; const x = (i + 0.3 + hash(j, i, 46) * 0.4) * GRID, z = (j + 0.3 + hash(i, j, 47) * 0.4) * GRID, u = P.square(x, z); if (e > ({ g: 0.12, h: 0.2, l: 0.13, s: 0.03 }[u] || 0)) continue; const a = 2.6 + hash(i, j, 48) * 2.6, b = 2 + hash(i, j, 49) * 2, C = (u, v) => [x + cs * u - sn * v, z + sn * u + cs * v]; let ok = true; for (const s of [-1, -0.5, 0, 0.5, 1]) for (const t of [-1, 0, 1]) { const k = at(...C(a * s, b * t)); if (k < 0 || hard[k] || dh[k] < 1.6 || dr[k] < 0.8) { ok = false; break; } } if (!ok) continue;
    const q = [C(-a, -b), C(a, -b), C(a, b), C(-a, b)]; P.beds.push(['veg', q, cs, sn]); fill(q, mark); ring(q, 1);
  }
  P.fill = courts(town, N, X, Z, dh, fill, hard); return P;
}
/** Where houses stand close together the ground between them is no lawn: cement up to 6 m from a wall, and in the middle of the larger blocks a garden here and there. 1: cement, 2: thick garden. A guess like the rest. */
function courts(town, N, X, Z, dh, fill, hard) {
  const d = town.data, sum = new Int32Array((N + 1) * (N + 1)); for (let j = 0; j < N; j++) for (let i = 0; i < N; i++) sum[(j + 1) * (N + 1) + i + 1] = sum[j * (N + 1) + i + 1] + sum[(j + 1) * (N + 1) + i] - sum[j * (N + 1) + i] + (dh[j * N + i] === 0 ? 1 : 0);
  if (sum[(N + 1) * (N + 1) - 1] < 150) return null; const no = new Uint8Array(N * N), stop = (k) => { no[k] = 1; }, out = new Uint8Array(N * N), W = 9; let any = 0;
  for (const g of town.green) if (g.r.length > 2) fill(g.r, stop); for (const r of town.water) fill(r, stop); for (const l of [d.bare, ...(d.lm || []).map(e => e[7]), (d.lr || []).map(e => e.slice(1)), (d.ld || []).map(e => e.slice(1))]) for (const r of l || []) fill(r.map(m), stop); for (const b of town.land0.beds) fill(b[1], stop); for (const y of town.land0.yards) if (y[0] === 'earth') fill(y[1], stop);
  for (let j = 0; j < N; j++) for (let i = 0; i < N; i++) {
    const k = j * N + i, e = dh[k]; if (no[k] || e > 26) continue; const of = (w) => { const a = Math.max(0, i - w), b = Math.min(N, i + w + 1), c = Math.max(0, j - w), f = Math.min(N, j + w + 1); return (sum[f * (N + 1) + b] - sum[c * (N + 1) + b] - sum[f * (N + 1) + a] + sum[c * (N + 1) + a]) / ((b - a) * (f - c)); }, share = e > 11 ? 0 : of(W); if (share < 0.24) { if (!hard[k] && e > 2.5 && of(19) > 0.13 && hills((X + i * S) / 14, (Z + j * S) / 14, 92) > 0.3) out[k] = 2; continue; }
    const x = X + (i + 0.5) * S, z = Z + (j + 0.5) * S; if (onPlot(x, z)) continue; const w = hills(x / 9, z / 9, 91); if (e > 3.4 && w > 0.56) { if (!hard[k]) out[k] = 2; continue; } if (e > 4 + share * 8) continue; out[k] = 1; any++; hard[k] |= YARD;
  }
  return any ? { out, N, X, Z } : null;
}
/** The cement of a cell as outlines: full squares in long rows, the edge cut at the corners. */
export function* courtShapes(P) {
  if (!P?.fill) return; const { out, N, X, Z } = P.fill, v = (i, j) => { let n = 0; for (const [a, b] of [[0, 0], [-1, 0], [0, -1], [-1, -1]]) { const p = Math.max(0, Math.min(N - 1, i + a)), q = Math.max(0, Math.min(N - 1, j + b)); if (out[q * N + p] === 1) n++; } return n / 4 - 0.49; }; let up = new Float32Array(N + 1).map((_, i) => v(i, 0));
  for (let j = 0; j < N; j++) { const dn = new Float32Array(N + 1).map((_, i) => v(i, j + 1)), z = Z + j * S; let from = -1;
    for (let i = 0; i <= N; i++) { const c = i < N ? [[X + i * S, z, up[i]], [X + i * S, z + S, dn[i]], [X + (i + 1) * S, z + S, dn[i + 1]], [X + (i + 1) * S, z, up[i + 1]]] : null, full = c && c.every(q => q[2] > 0); if (full) { if (from < 0) from = i; continue; } if (from >= 0) { const a = X + from * S, b = X + i * S; yield [[a, z], [a, z + S], [b, z + S], [b, z]]; from = -1; }
      if (!c || c.every(q => q[2] <= 0)) continue; const r = []; for (let k = 0; k < 4; k++) { const a = c[k], b = c[(k + 1) % 4]; if (a[2] > 0) r.push([a[0], a[1]]); if ((a[2] > 0) !== (b[2] > 0)) { const t = a[2] / (a[2] - b[2]); r.push([a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t]); } } if (r.length > 2) yield r; }
    up = dn; }
}
// ---------------------------------------------------------------- plants
const STEP = 5.6, pick = (k, l) => { let s = 0; for (const [n, p] of l) { s += p; if (k < s) return n; } return l.at(-1)[0]; };
/** What grows by the letter of the land: how much of the lattice of 5.6 m carries something, and the shares of the kinds. Village gardens of the region: longan, jackfruit, mango, lychee, areca, banana, papaya. */
const MIX = {
  g: [0.78, [['nhan', 0.21], ['mit', 0.2], ['xoai', 0.19], ['vai', 0.07], ['chuoi', 0.14], ['cau', 0.035], ['dudu', 0.045], ['bui', 0.11]]], h: [0.46, [['nhan', 0.22], ['mit', 0.16], ['xoai', 0.17], ['chuoi', 0.21], ['dudu', 0.08], ['cau', 0.04], ['bui', 0.12]]],
  t: [0.13, [['nhan', 0.6], ['cau', 0.4]]], l: [0.13, [['bui', 0.55], ['chuoi', 0.3], ['xacu', 0.15]]],      // few kinds in the town: every kind more is two or three draw calls more
  s: [0.2, [['bui', 0.6], ['keo', 0.18], ['chuoi', 0.1], ['tre', 0.04], ['xacu', 0.08]]], w: [0.4, [['keo', 0.62], ['bui', 0.28], ['xacu', 0.1]]], y: [0.15, [['xacu', 0.4], ['sau', 0.3], ['lim', 0.15], ['keo', 0.15]]], f: [0, []], '.': [0, []],
};
/** Size [from, more], metres from a house and from the edge of a street. */
const ROOM = { nhan: [0.72, 0.38, 2.6, 0.9], mit: [0.75, 0.4, 2.3, 0.9], xoai: [0.72, 0.42, 2.7, 0.9], vai: [0.72, 0.3, 2.6, 0.9], chuoi: [0.85, 0.45, 1.5, 0.8], cau: [0.62, 0.3, 1.1, 0.6], dudu: [0.8, 0.4, 1.1, 0.6], bui: [0.55, 0.6, 1.4, 0.9], xacu: [0.8, 0.5, 3.6, 1.6], sau: [0.8, 0.5, 3.2, 1.6], lim: [0.7, 0.3, 3.2, 1.6], keo: [0.75, 0.45, 2.2, 1.2], tre: [0.8, 0.3, 2.6, 1.4], buitron: [0.8, 0.4, 0.7, 0.5], hoagiay: [0.7, 0.2, 0.6, 0.5] };
/** All of them, [x, z, size, 1, kind, height of the foot]; blocked(x, z): the ground of a hand-made place. */
export function* openTrees(town, blocked = () => false) {
  const P = plan(town), rc = town.cfg.rect; if (!P) return; const near = new Map(), key = (x, z) => Math.floor(x / 4) * 8191 + Math.floor(z / 4), put = (x, z) => { const k = key(x, z), l = near.get(k); if (l) l.push([x, z]); else near.set(k, [[x, z]]); }, close = (x, z, w) => { for (let a = -1; a < 2; a++) for (let b = -1; b < 2; b++) for (const p of near.get(key(x + a * 4, z + b * 4)) || []) if (Math.hypot(p[0] - x, p[1] - z) < w) return true; return false; };
  const ok = (x, z, k, w) => { const r = ROOM[k]; if (!P.free(x, z)) return false; const h = P.house(x, z), s = P.road(x, z); return h >= r[2] && s >= r[3] && !close(x, z, w) && !atGate(x, z) && !(h < 2.2 && town.insideHouse(x, z)) && !(s < 2.4 && town.onRoad(x, z, 0.5, true)) && !blocked(x, z); };      // (the grid is 2 m wide: near an edge it is asked again exactly)
  // beside the yard: an areca or three in a row, a shady tree at the corner, a clipped bush
  for (const [a, b, c, [dx, dz], e] of P.corners) { const L = e < 0.26 ? [[b, 'cau'], [[b[0] + dx * 1.7, b[1] + dz * 1.7], 'cau'], [c, 'cau']] : e < 0.52 ? [[[a[0] - dx * 1.6, a[1] - dz * 1.6], ['xoai', 'nhan', 'mit'][Math.floor(e * 97) % 3]]] : e < 0.68 ? [[a, 'buitron'], [b, 'buitron']] : e < 0.78 ? [[b, 'dudu'], [a, 'chuoi']] : []; for (const [q, k] of L) if (ok(q[0], q[1], k, 1.4)) { put(...q); yield [q[0], q[1], ROOM[k][0] + hash(q[0], q[1], 3) * ROOM[k][1], 1, k]; } }
  // shrubs, bananas, papayas along the edges of the village lanes
  for (const p of poleSpots(town)) put(p[0], p[1]);
  for (const r of town.roads) if (r.k === 'r' && r.w <= 6.5 && !r.x && !r.o) for (let i = 0; i + 1 < r.p.length; i++) { const a = r.p[i], b = r.p[i + 1], L = Math.hypot(b[0] - a[0], b[1] - a[1]), dx = (b[0] - a[0]) / L, dz = (b[1] - a[1]) / L; for (let s = 2; s < L; s += 3.7) for (const g of [-1, 1]) {
    const x0 = a[0] + dx * s, z0 = a[1] + dz * s, e = hash(x0, z0, 58 + g); if (e > 0.5) continue; const o = (r.w / 2 + 1 + e * 2.6) * g, x = x0 - dz * o, z = z0 + dx * o, u = P.free(x, z) ? P.use(x, z) : ''; if (e > (u === 'g' ? 0.46 : u === 'h' ? 0.3 : u === 's' || u === 'w' ? 0.4 : 0) * (0.35 + hills(x0 / 19, z0 / 19, 59) * 1.3)) continue; const k = hash(z, x, 60) < 0.74 ? 'bui' : hash(x, z, 60) < 0.6 ? 'chuoi' : 'dudu'; if (!ok(x, z, k, 1.5)) continue; put(x, z); yield [x, z, k === 'bui' ? 0.42 + hash(x, z, 3) * 0.5 : ROOM[k][0], 1, k];
  } }
  for (let i = Math.floor(rc[0] / STEP); i * STEP < rc[1]; i++) for (let j = Math.floor(rc[2] / STEP); j * STEP < rc[3]; j++) {
    const e = hash(i, j, 51); if (e > 0.75) continue; const x = (i + 0.08 + hash(i, j, 52) * 0.84) * STEP, z = (j + 0.08 + hash(j, i, 53) * 0.84) * STEP; if (!P.free(x, z)) continue; const v = P.use(x, z) === 'g' ? 'g' : P.square(x, z); if (v === 'f' || v === '.' || e > MIX[v][0] * 1.9 + 0.02) continue; const u = P.use(x, z), [much, list] = MIX[u]; if (!much) continue; const d = P.house(x, z), r = P.road(x, z), stand = 0.55 + hills(x / 26, z / 26, 54) * 0.9;      // thick here, open there
    if (e > much * stand * (u === 'h' ? (d < 11 ? 1.2 : 0) : u === 'g' ? (d < 32 ? 1 : 0.55) * (r < 4 ? 1.25 : 1) : 1)) continue; const own = hash(Math.floor(x / 17), Math.floor(z / 17), 55), k = pick(hash(j, i, 56) < 0.45 ? own : hash(i, j, 57), list), low = k === 'cau' || k === 'dudu' || k === 'chuoi' || k === 'bui'; if (!ok(x, z, k, low ? 1.8 : 3.5)) continue;      // often the neighbours are of one kind: a banana corner, a row of areca
    put(x, z); yield [x, z, ROOM[k][0] + hash(x, z, 3) * ROOM[k][1], 1, k];
  }
}
// ---------------------------------------------------------------- the colour of the ground
const FRESH = [0.74, 1.0, 0.7], DRY = [1.16, 1.1, 0.98], EARTH = [1.42, 1.2, 1.28], SHADE = [0.92, 0.8, 0.78], RANK = [0.62, 0.86, 0.6], mix = (a, b, t) => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t], clamp = (v) => (v < 0 ? 0 : v > 1 ? 1 : v);
/** The tint of the ground picture (nature.js groundMap) at a spot: green and yellowish grass in patches, trodden earth round the houses and beside unpaved lanes, darker earth and leaves under garden trees. Greener in the wet months. */
export function tone(town, x, z) {
  const P = plan(town), wet = month() > 4 && month() < 11 ? 0.25 : 0, a = hills(x / 31, z / 31, 81), b = hills(x / 12.7, z / 12.7, 82), c = mix(FRESH, DRY, clamp((a * 0.6 + b * 0.4 - 0.28) * 2 - wet)), k = 0.95 + hash(x, z, 83) * 0.1; let t = c;
  if (P) { const u = P.square(x + (a - 0.5) * 22, z + (b - 0.5) * 22), d = P.house(x, z), r = P.road(x, z); if (u === 'g' || u === 'h') t = mix(mix(c, SHADE, u === 'g' ? 0.35 + b * 0.35 : 0.2), EARTH, clamp(0.75 - d / 11) * 0.8 + clamp(b * 2.6 - 1.75) * 0.5); else if (u === 't') t = mix(mix(c, SHADE, 0.3), EARTH, 0.2 + b * 0.4); else if (u === 'l') t = mix(mix(c, RANK, 0.35), EARTH, clamp(b * 2.4 - 1.3) * 0.7); else if (u === 's' || u === 'w') t = mix(mix(c, RANK, 0.4), EARTH, clamp(a * 2.6 - 1.7) * 0.5); if (r < 3 && u !== 'y') t = mix(t, EARTH, (1 - r / 3) * 0.35); }
  return [t[0] * k, t[1] * k, t[2] * k];
}
/** Its tint in mapped woods, orchards, lawns and meadows. */
export const ROUGH = { w: [0.76, 0.74, 0.66], o: [0.95, 0.92, 0.8], g: [0.76, 1.0, 0.7], m: [0.84, 1.03, 0.74], d: [0.84, 1.03, 0.74] };
/** Its colour where no letters are known. */
export const PLAINLAND = [0.98, 1.03, 0.84];
