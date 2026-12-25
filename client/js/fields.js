// The rice fields. The map only says "farmland": here it is divided into plots of 20 to 40 m with grass bunds, a wider path or a ditch now and then, laid
// out along the streets of each map cell and cut out where streets, yards, woods and water are. What grows depends on the month (season.js): flooded and
// planted, green, ripe, stubble with winter vegetables and maize. Which plot really carries what is not known: only the calendar of the region is.
import * as THREE from 'three';
import { pointInPoly } from './kit.js';
import { Mesher, hash } from './townkit.js';
import { area, turned, boxOf, meet, clip, without, along, wrap, triangles } from './cuts.js';
import { PLANT, TILE, EARTH, plantMaterial, fieldMaterial, maizeRows, across } from './crops.js';
import { floodLand, HUE } from './water.js';
import { month } from './season.js';
import { plan } from './openland.js';

/** The state of the fields: main crop with its height; the share of plots with vegetables and with maize; of flooded ones how many still wait for the seedlings (0.5 = half of them, 0.25 = every seventh). */
export function harvest(d = new Date()) {
  const m = month(d), late = m === 6 && d.getMonth() === 5 && d.getDate() > 15, S = (main, h, greens, maize, tint = [1, 1, 1], bare = 0) => ({ main, h, greens, maize, tint, bare }), W = (greens, maize, bare) => S('wet', 0, greens, maize, [1, 1, 1], bare);
  if (late || m === 7) return W(0.05, 0, late ? 0.42 : 0.25); if (m <= 2) return m === 1 ? W(0.2, 0.06, 0.5) : W(0.1, 0, 0.25); if (m === 3) return S('green', 0.32, 0.08, 0.04, [1.12, 1.06, 0.9]); if (m === 4) return S('green', 0.55, 0.06, 0.05);
  if (m <= 6) return S('gold', 0.78, 0.05, 0.05); if (m === 8) return S('green', 0.5, 0.06, 0); if (m === 9) return S('gold', 0.8, 0.05, 0, [0.86, 1.02, 0.86]); if (m === 10) return S('gold', 0.78, 0.08, 0.04); return S('stubble', 0, 0.2, 0.13);
}
const MUD = [0.15, 0.108, 0.058];      // flooded and ploughed, no seedlings yet
let SHALLOW = null;
/** Water of a flooded field: the ripples of the ditches, but smooth: it mirrors the sky (a clone leaves behind what dims the mirror of ponds). */
const shallow = (water) => { if (!SHALLOW) { SHALLOW = water.clone(); SHALLOW.name = 'field-water'; SHALLOW.userData = {}; SHALLOW.roughness = 0.2; SHALLOW.normalScale = new THREE.Vector2(0.06, 0.06); } return SHALLOW; };
const flat = (M, p, y, uv, col) => { const V = (q) => M.vert([q[0], y, q[1]], [0, 1, 0], uv(q), col); for (let i = 1; i + 1 < p.length; i++) { V(p[0]); V(p[i + 1]); V(p[i]); } };
/** Everything a field must not lie on, sorted into squares of 40 m: streets with a verge, houses with their yards, woods, parks, water, squares. */
function taken(town, box) {
  const list = [], add = (o, house = 0) => { if (o) { o.house = house; list.push(o); } }, any = (r) => { for (const p of triangles(r)) add({ p, box: boxOf(p) }); }, m = (r) => r.map(p => [p[0] / 10, p[1] / 10]);
  for (const r of town.streets || town.roads) for (const q of along(r.p, r.w + (r.k !== 'r' ? 1 : r.w >= 5 ? 6 : r.w0 >= 5 ? 4.4 : 2))) add(q); for (const r of town.streets || town.roads) for (let i = 1; i + 1 < r.p.length; i++) { const [a, b, c] = [r.p[i - 1], r.p[i], r.p[i + 1]], ux = b[0] - a[0], uz = b[1] - a[1], vx = c[0] - b[0], vz = c[1] - b[1]; if (Math.abs(ux * vz - uz * vx) < 0.45 * Math.hypot(ux, uz) * Math.hypot(vx, vz)) continue; const h = r.w / 2 + 1, p = turned([[b[0] - h, b[1] - h], [b[0] + h, b[1] - h], [b[0] + h, b[1] + h], [b[0] - h, b[1] + h]]); add({ p, box: boxOf(p) }); }      // (the outer corner of a sharp bend)
  for (const h of town.houses) add(wrap(h.r, h.vil ? 2 : h.v ? 3 : 4.4), 1);
  for (const g of town.green) if (g.k !== 'f' && g.r.length > 2) any(g.r); for (const r of [...town.plaza, ...(town.data.pave || []).map(m), ...(town.data.bare || []).map(m), ...(town.data.lm || []).flatMap(l => l[7].map(m))]) if (r.length > 2) any(r);
  for (const r of town.water) { any(r); for (const q of along([...r, r[0], r[1]], 7)) add(q); }
  for (const r of town.rivers) for (const q of along(r.p, r.w + 4)) add(q);
  for (const s of SITES.values()) if (meet(s.box, box)) for (const o of s.rects) if (meet(o.box, box)) list.push(o);
  const G = new Map(); for (const o of list) for (let x = Math.floor(o.box[0] / 40); x <= Math.floor(o.box[2] / 40); x++) for (let z = Math.floor(o.box[1] / 40); z <= Math.floor(o.box[3] / 40); z++) { const k = x + ',' + z; if (!G.has(k)) G.set(k, []); G.get(k).push(o); }
  return (b) => { const S = new Set(); for (let x = Math.floor(b[0] / 40); x <= Math.floor(b[2] / 40); x++) for (let z = Math.floor(b[1] / 40); z <= Math.floor(b[3] / 40); z++) for (const o of G.get(x + ',' + z) || []) if (meet(o.box, b)) S.add(o); return [...S]; };
}
/** Around a hand-made place: rectangles over everything that has been laid or stands there (paving, walls, posts, roofs), two metres to a square. */
function* built(town, ctx) {
  const far = 130, c = town.cfg.rect, rc = [c[0] - far, c[1] + far, c[2] - far, c[3] + far], n = Math.round((rc[1] - rc[0]) / 2), B = new Uint8Array(n * n), skip = /Ground|Field|Grass|Water|River|Bank|Weed|Earth|Tree|Lotus/i, mark = function* (P, I, count) {
    /* as pointInPoly for the three corners */ const inside = (x, z, ax, az, bx, bz, cx, cz) => { let q = false; if ((az > z) !== (cz > z) && x < (cx - ax) * (z - az) / (cz - az) + ax) q = !q; if ((bz > z) !== (az > z) && x < (ax - bx) * (z - bz) / (az - bz) + bx) q = !q; if ((cz > z) !== (bz > z) && x < (bx - cx) * (z - cz) / (bz - cz) + cx) q = !q; return q; };
    for (let i = 0; i < count; i += 3) { if (i % 12000 === 0) yield; const a = (I ? I[i] : i) * 3, b = (I ? I[i + 1] : i + 1) * 3, c = (I ? I[i + 2] : i + 2) * 3; if (Math.min(P[a + 1], P[b + 1], P[c + 1]) > 5) continue; const x0 = Math.min(P[a], P[b], P[c]), x1 = Math.max(P[a], P[b], P[c]), z0 = Math.min(P[a + 2], P[b + 2], P[c + 2]), z1 = Math.max(P[a + 2], P[b + 2], P[c + 2]), thin = x1 - x0 < 4 || z1 - z0 < 4;
      for (let x = Math.max(0, Math.floor((x0 - 1 - rc[0]) / 2)); x <= Math.min(n - 1, (x1 + 1 - rc[0]) / 2); x++) for (let z = Math.max(0, Math.floor((z0 - 1 - rc[2]) / 2)); z <= Math.min(n - 1, (z1 + 1 - rc[2]) / 2); z++) if (!B[z * n + x] && (thin || inside(rc[0] + x * 2 + 1, rc[2] + z * 2 + 1, P[a], P[a + 2], P[b], P[b + 2], P[c], P[c + 2]))) B[z * n + x] = 1; } };
  const list = []; ctx.root.traverse(o => { if (o.isMesh && !o.isInstancedMesh && !skip.test([].concat(o.material)[0].name)) list.push(o.geometry); }); for (const g of list) yield* mark(g.attributes.position.array, g.index?.array, g.index ? g.index.count : g.attributes.position.count); for (const m of [ctx.plain, ctx.tiled]) yield* mark(m.p, null, m.p.length / 3);
  const out = [], open = new Map(); for (let z = 0; z <= n; z++) { const now = new Map(); if (z < n) for (let x = 0; x < n; x++) if (B[z * n + x]) { let e = x; while (e < n && B[z * n + e]) e++; now.set(x + ',' + e, z); x = e; } for (const [k, z0] of open) { if (now.has(k)) now.set(k, z0); else { const [a, b] = k.split(',').map(v => rc[0] + v * 2); const p = [[a, rc[2] + z0 * 2], [b, rc[2] + z0 * 2], [b, rc[2] + z * 2], [a, rc[2] + z * 2]]; out.push({ p, box: boxOf(p), site: true }); } } open.clear(); for (const [k, v] of now) open.set(k, v); } return out;
}
const SITES = new Map();
/** The outer edges of a plot that was cut into pieces: where two pieces touch there is no edge. */
function rims(pieces) {
  const out = []; for (const p of pieces) for (let e = 0; e < p.length; e++) { const a = p[e], b = p[(e + 1) % p.length], L = Math.hypot(b[0] - a[0], b[1] - a[1]); if (L < 0.5) continue; if (pieces.length < 2) { out.push([a, b, e]); continue; } const n = Math.ceil(L / 2.5), nx = (b[1] - a[1]) / L * 0.12, nz = -(b[0] - a[0]) / L * 0.12, at = (t) => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t]; let from = -1; for (let k = 0; k <= n; k++) { const m = at((k + 0.5) / n), free = k < n && !pieces.some(q => q !== p && pointInPoly(m[0] + nx, m[1] + nz, q)); if (free && from < 0) from = k; if (!free && from >= 0) { out.push([at(from / n), at(k / n), e]); from = -1; } } }
  return out;
}
/** Fields of one map cell; called when houses, streets, water and the hand-made places are there. */
export function* fieldSteps(town, ctx) {
  const rc = town.cfg.rect, G = ctx.world.carpet; if (!rc) return;
  if (town.data.lm && !SITES.has(town.cfg.id)) { const rects = yield* built(town, ctx), box = boxOf(rects.flatMap(o => o.p)); if (rects.length) { SITES.set(town.cfg.id, { rects, box }); if (G) for (const l of [...G.lots]) if (l.root.parent && meet(l.box, box)) { G.lots.delete(l); for (const m of l.meshes) { m.removeFromParent(); m.geometry.dispose(); } yield* lay(l.town, l.ctx); } } }      // the place reaches into neighbours that were there first: their fields are laid again
  yield; yield* lay(town, ctx);
}
function* lay(town, ctx) {
  const rc = town.cfg.rect, F = town.green.filter(g => g.k === 'f' && g.r.length > 2).map(g => ({ r: turned(g.r), box: boxOf(g.r) })), land = plan(town), us = town.data.us || ''; if (!F.length && !us.includes('f')) return;
  const K0 = [[rc[0], rc[2]], [rc[1], rc[2]], [rc[1], rc[3]], [rc[0], rc[3]]], S = harvest(), near = taken(town, [rc[0], rc[2], rc[1], rc[3]]), meshes = [], main = new Mesher(), greens = new Mesher(), P = new Mesher(), wat = new Mesher(), lots = [], id = hash(rc[0], rc[2], 3) * 997, H = (i, j, k) => hash(i, j + id, k);
  // the plots run along the streets of the cell
  let sx = 0, sz = 0; for (const r of town.roads) if (r.k === 'r' && r.w >= 3.5) for (let i = 0; i + 1 < r.p.length; i++) { const dx = r.p[i + 1][0] - r.p[i][0], dz = r.p[i + 1][1] - r.p[i][1], L = Math.hypot(dx, dz), a = Math.atan2(dz, dx) * 4; sx += Math.cos(a) * L; sz += Math.sin(a) * L; }
  const turn = Math.hypot(sx, sz) > 60 ? Math.atan2(sz, sx) / 4 : (hash(Math.floor(rc[0] / 900), Math.floor(rc[2] / 900), 4) - 0.5) * 0.9, c = Math.cos(turn), s = Math.sin(turn), at = (u, v) => [u * c - v * s, u * s + v * c], K = [[rc[0], rc[2]], [rc[1], rc[2]], [rc[1], rc[3]], [rc[0], rc[3]]].map(([x, z]) => [x * c + z * s, z * c - x * s]), kb = boxOf(K);
  /** What is left of a convex outline when it is cut down to the fields and everything else is taken out. */
  const cut = (q) => {
    const b = boxOf(q); if (!meet(b, [rc[0], rc[2], rc[1], rc[3]])) return null; let pieces = [], whole = false;
    for (const f of F) { if (!meet(b, f.box)) continue; let edge = false; for (let i = 0, j = f.r.length - 1; i < f.r.length && !edge; j = i++) { const A = f.r[j], B = f.r[i]; edge = Math.min(A[0], B[0]) < b[2] && Math.max(A[0], B[0]) > b[0] && Math.min(A[1], B[1]) < b[3] && Math.max(A[1], B[1]) > b[1]; } if (!edge) { if (pointInPoly(q[0][0], q[0][1], f.r)) { pieces = [q]; whole = true; break; } } else { const r = clip(f.r, q); if (r.length > 2) pieces.push(...(Math.abs(area(r)) > area(q) * 0.999 ? [q] : triangles(r))); } }
    const m = [(q[0][0] + q[2][0]) / 2, (q[0][1] + q[2][1]) / 2]; if (pieces.length && land?.square(...m) === 'g') return null; if (!pieces.length) { if (!land || !land.open(...(town.inB(...m) ? m : q.find(p => town.inB(p[0], p[1])) || m)) || [m, ...q].filter(p => town.inB(p[0], p[1]) ? land.square(p[0], p[1]) === 'f' : land.square(...m) === 'f').length < 4) return null; const r = clip(K0, q); if (r.length < 3) return null; whole = area(r) > area(q) * 0.999; pieces = [whole ? q : turned(r)]; }      // gardens of a village on mapped farmland; land without a word on the map that is taken for fields (landuse.js)
    const holes = near(b), houses = holes.filter(o => o.house && o.box[0] + o.box[2] > b[0] * 2 && o.box[0] + o.box[2] < b[2] * 2 && o.box[1] + o.box[3] > b[1] * 2 && o.box[1] + o.box[3] < b[3] * 2).length; if (houses > 3 || holes.filter(o => o.site).length > 9) return null;
    const left = without(pieces, holes, 0.6), A = left.reduce((k, p) => k + area(p), 0), rim = b[0] < rc[0] || b[1] < rc[2] || b[2] > rc[1] || b[3] > rc[3]; return A < (rim ? 2 : 14) ? null : { pieces: left, A, whole: whole && left.length === 1 && left[0] === q, holes: holes.length };
  };
  const U = (i) => i * 31 + (H(i, 0, 1) - 0.5) * 9, V = (i, j) => j * 23 + (H(Math.floor(i / 2), j, 2) - 0.5) * 8, wide = (i) => (((i % 4) + 4) % 4 ? 0.4 : 1.7), i0 = Math.floor(kb[0] / 31) - 1, i1 = Math.ceil(kb[2] / 31) + 1, j0 = Math.floor(kb[1] / 23) - 1, j1 = Math.ceil(kb[3] / 23) + 1, first = S.h ? S.h : 0.013;
  for (let i = i0; i <= i1; i++) {
    yield; const u0 = U(i) + wide(i), u1 = U(i + 1) - wide(i + 1);
    for (let j = j0; j <= j1; j++) {
      const v0 = V(i, j) + (j % 3 ? 0.4 : 0.75), v1 = V(i, j + 1) - ((j + 1) % 3 ? 0.4 : 0.75), Q = turned([at(u0, v0), at(u1, v0), at(u1, v1), at(u0, v1)]), left = cut(Q); if (!left) continue;
      const mid = at((u0 + u1) / 2, (v0 + v1) / 2), low = floodLand(mid[0], mid[1]), k = H(Math.floor(i / 2), Math.floor(j / 2), 5) * 0.6 + H(i, j, 6) * 0.4, veg = S.greens * (left.holes > 1 ? 1.5 : 1), warm = month() < 7 || month() > 10; let kind = low ? (warm ? (k < 0.45 ? 'maize' : k < 0.72 ? 'greens' : null) : k < 0.3 ? 'greens' : null) : k < 0.2 + veg * 0.55 && k > 0.2 - veg * 0.55 ? 'greens' : k > 0.62 - S.maize * 0.6 && k < 0.62 + S.maize * 0.6 ? 'maize' : S.main; if (!kind) continue; if (kind === 'wet' && H(Math.floor(i / 2), Math.floor(j / 2), 15) * 0.7 + H(i, j, 16) * 0.3 < S.bare) kind = 'bare';
      const long = u1 - u0 > (v1 - v0) * 0.9 !== H(i, j, 7) < 0.2, W = long ? u1 - u0 : v1 - v0, D = long ? v1 - v0 : u1 - u0, to = long ? (a, b) => at(u0 + a, v0 + b) : (a, b) => at(u0 + b, v0 + a), d = long ? [c, s] : [-s, c], o = to(0, 0), sgn = long ? 1 : -1;      // rows run along d
      const dry = kind === 'maize' && S.main !== 'stubble', g = kind === 'greens' || dry ? 'greens' : S.main, T = TILE[g], ou = Math.floor(H(i, j, 8) * 7), uv = (p) => { const x = p[0] - o[0], z = p[1] - o[1]; return [(x * d[0] + z * d[1]) / T + ou, dry ? EARTH : (z * d[0] - x * d[1]) * sgn / T]; };
      const f = 0.88 + H(i, j, 9) * 0.24, w = (H(i, j, 10) - 0.5) * 0.14, tone = (dry ? [0.92, 0.92, 0.92] : kind === 'maize' ? [0.72, 0.78, 0.66] : g === S.main ? S.tint : [1, 1, 1]).map((q, z) => q * f * (1 + w * (1 - z))), tall = kind === S.main ? S.h : 0, y = tall ? (first - 0.1) * (0.92 + H(i, j, 11) * 0.16) : 0.013;
      for (const p of left.pieces) if (kind === 'bare') flat(wat, p, 0.02, (q) => [q[0] / 8, q[1] / 8], MUD.map(q => q * f)); else flat(g === 'greens' ? greens : main, p, y, uv, tone);
      if (tall) {      // the sides of standing rice: a row of stalks and, behind it, a dark one
        const R = PLANT.rice, up = y + 0.2, col = S.main === 'gold' ? [1.02, 0.86, 0.56] : [0.27, 0.55, 0.25] /* its pale ears must not show yet */, base = col.map((q, z) => q * tone[z]);
        for (const [a, b, e] of rims(left.pieces)) { const L = Math.hypot(b[0] - a[0], b[1] - a[1]), nx = (b[1] - a[1]) / L, nz = -(b[0] - a[0]) / L; for (const [back, dim, h] of [[0, 1, up], [0.3, 0.5, y - 0.02]]) { const A = [a[0] - nx * back, a[1] - nz * back], B = [b[0] - nx * back, b[1] - nz * back], N = [nx * 0.7, 0.7, nz * 0.7], u = H(e, i + j, 12), lo = base.map(q => q * 0.42 * dim), hi = base.map(q => q * dim), C = [[[A[0], 0, A[1]], N, [u, R[1] + 0.003], lo], [[B[0], 0, B[1]], N, [u + L / 4, R[1] + 0.003], lo], [[B[0], h, B[1]], N, [u + L / 4, R[1] + R[3] * 0.94], hi], [[A[0], h, A[1]], N, [u, R[1] + R[3] * 0.94], hi]]; for (const q of [0, 1, 2, 0, 2, 3]) P.vert(...C[q]); } }
      }
      if (kind === 'maize') maizeRows(P, to, W, D, 1.35 + H(i, j, 13) * 0.4, 0.92 + H(i, j, 14) * 0.2, i * 31 + j, left.whole ? null : across(left.pieces));
      lots.push({ kind, o, d, sgn, W, D, y: tall ? y : 0, tone, ou, box: boxOf(Q), pieces: left.whole ? null : left.pieces, Q });
    }
    // every fourth line is a ditch
    if (wide(i) > 1) { const l = U(i), v0 = V(i, j0), v1 = V(i, j1 + 1); for (let v = v0; v < v1; v += 40) { const left = cut(turned([at(l - 0.55, v), at(l + 0.55, v), at(l + 0.55, Math.min(v1, v + 40)), at(l - 0.55, Math.min(v1, v + 40))])); if (left) for (const p of left.pieces) flat(wat, p, 0.02, (q) => [q[0] / 8, q[1] / 8], HUE.ditch); } }
  }
  const put = (M, mat, cast) => { if (!M.p.length) return; const m = M.build(mat, { cast }); m.name = mat.name; ctx.root.add(m); m.updateMatrixWorld(true); meshes.push(m); };
  yield; put(main, fieldMaterial(S.main), false); yield; put(greens, fieldMaterial('greens'), false); put(P, plantMaterial(), true); put(wat, S.bare ? shallow(ctx.SH.water) : ctx.SH.water, false);
  if (lots.length) { const W = ctx.world; if (!W.carpet) { W.carpet = new Carpet(); W.root.add(W.carpet); } W.carpet.lots.add({ town, ctx, meshes, root: ctx.root, lots, box: [rc[0], rc[2], rc[1], rc[3]] }); W.carpet.stale = true; }
}

// ------------------------------------------------------------------ close by
const REACH = { stubble: 15, wet: 15, green: 18, gold: 19, greens: 15, grass: 22 }, MOST = 5200;
/** Standing plants round the camera: cards on the painted rows, set again whenever it has moved two metres (riding: about three times a second). One instanced mesh per kind; drawn only where fields are near. */
class Carpet extends THREE.Object3D {
  constructor() { super(); this.name = 'crops'; this.isLOD = true; this.autoUpdate = true; this.lots = new Set(); this.pool = new Map(); this.at = null; this.t = 0; this.stale = false; }
  update(camera) {
    if (!camera.isPerspectiveCamera) return; const e = camera.matrixWorld.elements, x = e[12], z = e[14]; for (const l of this.lots) if (!l.root.parent) { this.lots.delete(l); this.stale = true; }
    const way = this.at ? (x - this.at[0]) ** 2 + (z - this.at[1]) ** 2 : 1e9, now = performance.now(); if (!this.stale && (way < 4 || (way < 25 && now - this.t < 300))) return; this.at = [x, z]; this.t = now; this.stale = false; for (const p of this.pool.values()) p.n = 0;
    const here = [x, z, x, z]; for (const l of this.lots) if (meet(l.box, here, 26)) for (const f of l.lots) if (meet(f.box, here, 26)) { if (f.kind === 'bare') this.straw(f, x, z); else if (f.kind !== 'maize') this.sow(f, x, z); this.edge(f, x, z); }
    for (const p of this.pool.values()) { p.m.count = p.n; p.m.visible = p.n > 0; if (p.n) send(p.m, p.n); }
  }
  one(kind, x, y, z, d, w, h, r, g, b) {
    let p = this.pool.get(kind); if (!p) { const m = new THREE.InstancedMesh(SHAPE[kind](), plantMaterial(), MOST); m.name = 'crop-' + kind; m.frustumCulled = false; m.castShadow = false; m.receiveShadow = true; m.matrixAutoUpdate = false; m.instanceColor = new THREE.InstancedBufferAttribute(new Float32Array(MOST * 3), 3); m.instanceMatrix.setUsage(THREE.DynamicDrawUsage); m.instanceColor.setUsage(THREE.DynamicDrawUsage); this.add(m); this.pool.set(kind, p = { m, n: 0 }); }
    if (p.n >= MOST) return; const M = p.m.instanceMatrix.array, C = p.m.instanceColor.array, i = p.n++ * 16; M[i] = d[0] * w; M[i + 1] = 0; M[i + 2] = d[1] * w; M[i + 3] = 0; M[i + 4] = 0; M[i + 5] = h; M[i + 6] = 0; M[i + 7] = 0; M[i + 8] = -d[1] * w; M[i + 9] = 0; M[i + 10] = d[0] * w; M[i + 11] = 0; M[i + 12] = x; M[i + 13] = y; M[i + 14] = z; M[i + 15] = 1; const k = i / 16 * 3; C[k] = r; C[k + 1] = g; C[k + 2] = b;
  }
  sow(f, x, z) {
    const R = REACH[f.kind], T = TILE[f.kind], dx = x - f.o[0], dz = z - f.o[1], cu = dx * f.d[0] + dz * f.d[1], cv = (dz * f.d[0] - dx * f.d[1]) * f.sgn, rows = f.kind === 'greens' ? 6 : f.kind === 'stubble' ? 20 : f.kind === 'wet' ? 16 : 15, step = f.kind === 'greens' ? T / 9 : f.kind === 'wet' ? 1.09 : f.y ? 0.42 : 1, [r, g, b] = f.tone;
    for (let j = Math.max(0, Math.floor((cv - R) / T * rows)), J = Math.min(f.D, cv + R) / T * rows; j < J; j++) {
      const lane = j % rows, v = (f.kind === 'greens' ? Math.floor(j / 6) * T + (Math.floor(lane / 2) + (lane % 2 ? 0.71 : 0.29)) / 3 * T : (j + 0.5) * T / rows); if (v > f.D - 0.12 || v < 0.1) continue; const off = Math.abs(v - cv); if (off > R) continue; const thin = f.kind === 'greens' || f.y ? 1 : off < 6 ? 1 : 2; if (j % thin) continue; const half = Math.sqrt(R * R - off * off);
      for (let i = Math.max(0, Math.floor((cu - half) / step)), I = Math.min(f.W, cu + half) / step; i < I; i++) {
        const q = hash(i, j, 21), u = (i + 0.5 + (f.kind === 'greens' ? (lane % 2) * 0.5 : f.y ? (lane % 2) * 0.5 + (q - 0.5) * 0.3 : 0)) * step; if (u > f.W - 0.2) continue; const px = f.o[0] + f.d[0] * u - f.d[1] * v * f.sgn, pz = f.o[1] + f.d[1] * u + f.d[0] * v * f.sgn; const way = off * off + (u - cu) ** 2; if (f.y && q > 0.3 && way > 42) continue; if (f.pieces && !f.pieces.some(p => pointInPoly(px, pz, p))) continue;
        const k = 0.84 + q * 0.32; if (f.kind === 'greens') { if (hash(((i + f.ou * 9) % 9) + lane * 9, 82, 91) >= 0.06) this.one('greens', px, 0.013, pz, [Math.cos(q * 6), Math.sin(q * 6)], 0.4 + q * 0.12, 0.34 + q * 0.1, r * k * 0.8, g * k * 0.84, b * k * 0.74); }
        else if (f.y) { const a = q * 97, up = Math.min(1, (R * R - way) / (R * R * 0.5)), t = [f.d[0] * Math.cos(a) - f.d[1] * Math.sin(a), f.d[1] * Math.cos(a) + f.d[0] * Math.sin(a)]; if (f.kind === 'gold') this.one('ears', px, f.y - 0.05, pz, t, 0.56 + q * 0.2, (0.25 + q * 0.12) * (0.4 + 0.6 * up), r * k * 0.94, g * k * 0.86, b * k * 0.6); else this.one('tuft', px, f.y - 0.1, pz, t, 0.42 + hash(j, i, 22) * 0.14, 0.12 + (0.24 + hash(j, i, 22) * 0.14) * up, r * k, g * k, b * k); }
        else if (f.kind === 'wet') this.one('stubble', px, 0.005, pz, f.d, step, 0.25 + 0.25 * Math.min(1, (R * R - way) / (R * R * 0.6)), r * k * 0.5, g * k * 0.98, b * k * 0.36); else this.one('stubble', px, 0.005, pz, f.d, 1, 0.42 + q * 0.2, r * k, g * k, b * k * 0.95);
      }
    }
  }
  /** Old straw sticks out of a plot that is only flooded. */
  straw(f, x, z) { const R = REACH.wet; for (let i = Math.floor(x - R); i < x + R; i++) for (let j = Math.floor(z - R); j < z + R; j++) { const q = hash(i, j, 41), px = i + hash(i, j, 42), pz = j + hash(i, j, 43), way = (px - x) ** 2 + (pz - z) ** 2; if (q > 0.5 || way > R * R || !pointInPoly(px, pz, f.Q) || (f.pieces && !f.pieces.some(p => pointInPoly(px, pz, p)))) continue; const a = q * 97, k = 0.55 + q * 0.8; this.one('grass', px, 0.01, pz, [Math.cos(a), Math.sin(a)], 0.22 + q * 0.5, (0.16 + q * 0.4) * Math.min(1, (R * R - way) / (R * R * 0.4)), k * 1.5, k * 1.05, k * 0.8); } }
  /** Grass on the bunds round a plot. */
  edge(f, x, z) {
    const Q = f.Q, R = REACH.grass; for (let e = 0; e < 4; e++) { const a = Q[e], b = Q[(e + 1) % 4], L = Math.hypot(b[0] - a[0], b[1] - a[1]), dx = (b[0] - a[0]) / L, dz = (b[1] - a[1]) / L, t0 = (x - a[0]) * dx + (z - a[1]) * dz, off = Math.abs((z - a[1]) * dx - (x - a[0]) * dz); if (off > R) continue; const half = Math.sqrt(R * R - off * off);
      for (let i = Math.max(0, Math.floor((t0 - half) / 0.62)); i * 0.62 < Math.min(L, t0 + half); i++) { const q = hash(a[0] + i, a[1], 31), w = hash(i, a[0], 32), px = a[0] + dx * i * 0.62 + dz * (0.12 + q * 0.4), pz = a[1] + dz * i * 0.62 - dx * (0.12 + q * 0.4); if (f.pieces && !f.pieces.some(p => pointInPoly(px - dz * 0.9, pz + dx * 0.9, p))) continue; const m = (w - 0.5) * 1.4, d = [dx * Math.cos(m) - dz * Math.sin(m), dz * Math.cos(m) + dx * Math.sin(m)], k = 0.62 + q * 0.4; this.one('grass', px, 0, pz, d, 0.7 + w * 0.4, 0.3 + q * 0.34, k * 0.86, k * 0.92, k * 0.7); } }
  }
}
/** Only the part of the lists that is used goes to the graphics card. */
function send(m, n) { for (const a of [m.instanceMatrix, m.instanceColor]) { a.clearUpdateRanges(); a.addUpdateRange(0, n * a.itemSize); a.needsUpdate = true; } }
/** One card (or two crossed ones) one metre wide and high, its foot at 0; light from above. */
function cards(box, list, tall = 1) {
  const p = [], n = [], u = [], c = [], I = [], v1 = box[1] + box[3] * tall; for (const [a, w, h, y = 0] of list) { const b = p.length / 3, x = Math.cos(a) * w / 2, z = Math.sin(a) * w / 2; for (const [s, t] of [[-1, 0], [1, 0], [1, 1], [-1, 1]]) { p.push(x * s, y + h * t, z * s); n.push(-Math.sin(a) * 0.1, 0.99, Math.cos(a) * 0.1); u.push(box[0] + box[2] * (s * 0.5 + 0.5), box[1] + 0.002 + (v1 - box[1] - 0.002) * t); const k = 0.5 + 0.5 * t; c.push(k, k, k); } I.push(b, b + 1, b + 2, b, b + 2, b + 3); }
  const g = new THREE.BufferGeometry(); for (const [k, a, m] of [['position', p, 3], ['normal', n, 3], ['uv', u, 2], ['color', c, 3]]) g.setAttribute(k, new THREE.Float32BufferAttribute(a, m)); g.setIndex(I); return g;
}
const SHAPE = {
  stubble: () => cards(PLANT.stubble, [[0, 1, 1]]),      // 0.5 m high in the picture: the height of the instance says how high it is
  grass: () => cards(PLANT.grass, [[0, 1, 1]]),
  ears: () => cards(PLANT.ears, [[0, 1, 1]]),
  tuft: () => cards(PLANT.tuft, [[0, 1, 1]]),
  greens: () => { const g = cards(PLANT.cabbage, [[0.4, 1, 0.9], [1.97, 1, 0.9]]), R = PLANT.rosette, P = [...g.attributes.position.array], N = [...g.attributes.normal.array], U = [...g.attributes.uv.array], C = [...g.attributes.color.array], I = [...g.index.array], b = P.length / 3; for (const [x, z] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) { P.push(x * 0.52, 0.42, z * 0.52); N.push(x * 0.3, 0.9, z * 0.3); U.push(R[0] + R[2] * (x * 0.5 + 0.5), R[1] + R[3] * (z * 0.5 + 0.5)); C.push(0.95, 0.95, 0.95); } I.push(b, b + 2, b + 1, b, b + 3, b + 2); const o = new THREE.BufferGeometry(); for (const [k, a, m] of [['position', P, 3], ['normal', N, 3], ['uv', U, 2], ['color', C, 3]]) o.setAttribute(k, new THREE.Float32BufferAttribute(a, m)); o.setIndex(I); return o; },
};
