// The old village (Đường Lâm): what makes its lanes unlike the streets of the town. Houses of one storey under old brown tiles with bare walls of laterite,
// brick or limewash; towards the yard a porch on timber posts in front of a wall of grey planks, towards the lane blind walls; lanes between high walls with a
// coping of tiles; small roofed gates; yards of worn brick with rows of jars for soy sauce, areca palms and bananas.
// Outlines of houses and lanes: © OpenStreetMap contributors. Where walls, gates and trees stand is worked out by tools/fill-houses.mjs (d.lw, d.gt, d.vt):
// nobody has surveyed every wall; where no picture exists, the shares of limewash, brick and laterite follow a count in four lanes of Mông Phụ (12/2026). Looks: after photographs of the lanes and the old houses of Mông Phụ.
import * as THREE from 'three';
import { Mesher, shelvesOf, hash, lerp2, polyArea, centroid, lin } from './townkit.js';
import { skins, TILE_M, ART, artUV, artSub } from './heritage/art.js';
import { unpackRow } from './rows.js'; import { pointInPoly } from './kit.js';

const TILES = ['#705040', '#5f463b', '#805c4a', '#694b3d', '#8a6048', '#96644a', '#7a5444'].map(lin), WORN = [0.78, 0.86, 0.9], WASH = ['#d3c3a0', '#c9bfa8', '#cfa968', '#cfc6b4', '#c4b083', '#b9b2a0'].map(lin), OCHRE = ['#cba262', '#c29a5e', '#cdb585', '#b8ad98', '#c9a873'].map(lin), PALE = lin('#a9a191');
const WOOD = lin('#8b7a68'), PLANK = [0.62, 0.62, 0.6], DARK = lin('#15110d'), JAR = ['#6e4a36', '#5a3d30', '#7d5a42', '#4d3a32'].map(lin), SHEET = ['#7f8a88', '#5d7f86', '#8d8378'].map(lin), LEAF = ['#4f7a34', '#5d8a3c', '#3f6a30'].map(lin), BLOCK = 60;
const SOUTH = [0.625, 0.78];      // where the sun stands at noon, in the axes of the game
const BARS1 = artSub(ART.doors, 0.255, 0.012, 0.495, 0.312), BARS2 = artSub(ART.doors, 0.005, 0.012, 0.495, 0.312), FLAT = artSub(ART.scroll, 0.4, 0.45, 0.6, 0.55), GRAIN = artSub(ART.planks, 0.03, 0.2, 0.15, 0.42);
const laid = new Set();      // floors stay in the world when a cell is taken out: porches get theirs once only
let YARD = null; const yardMat = () => YARD ||= new THREE.MeshStandardMaterial({ map: skins().terra.map, vertexColors: true, roughness: 0.96, polygonOffset: true, polygonOffsetFactor: -1.5, polygonOffsetUnits: -1.5, name: 'villageYard' });

/** Is this house of the map data drawn here (true) or like any other house of the town (public buildings, big ones, a few houses of two storeys)? */
export function isOldHouse(h) {
  if (h.ov) return true;      // somebody has looked at it (tools/apply-survey.mjs, old)
  if (!h.v || h.a || h.n || h.k || (h.lv || 1) > 1) return false;
  const c = centroid(h.r), A = Math.abs(polyArea(h.r)); return A <= 300 && !(A > 40 && hash(c[0], c[1], 1) > 0.965);
}
/** Leaves out points that make no corner. */
function tidy(r) {
  let q = r.filter((p, i) => { const n = r[(i + 1) % r.length]; return Math.hypot(p[0] - n[0], p[1] - n[1]) > 0.35; });
  q = q.filter((p, i) => { const a = q[(i + q.length - 1) % q.length], b = q[(i + 1) % q.length], l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1; return Math.abs((b[0] - a[0]) * (p[1] - a[1]) - (b[1] - a[1]) * (p[0] - a[0])) / l > 0.3; });
  return q.length >= 3 ? q : r;
}
/** Cuts a plan with inner corners (L, T, U shapes) into wings without any. */
function wings(r, deep = 0) {
  const n = r.length, s = Math.sign(polyArea(r));
  if (n > 4 && deep < 6) for (let i = 0; i < n; i++) {
    const a = r[(i + n - 1) % n], b = r[i], c = r[(i + 1) % n], dx = b[0] - a[0], dz = b[1] - a[1], l = Math.hypot(dx, dz) || 1; if ((dx * (c[1] - b[1]) - dz * (c[0] - b[0])) * s > -0.15 * l) continue;
    let best = null;      // go straight on from a over the inner corner b until the wall opposite
    for (let j = 1; j < n - 1; j++) { const k = (i + j) % n, p = r[k], q = r[(k + 1) % n], ex = q[0] - p[0], ez = q[1] - p[1], D = dx * ez - dz * ex; if (Math.abs(D) < 1e-6) continue; const t = ((p[0] - b[0]) * ez - (p[1] - b[1]) * ex) / D, u = ((p[0] - b[0]) * dz - (p[1] - b[1]) * dx) / D; if (t > 0.02 && u > -0.001 && u < 1.001 && (!best || t < best.t)) best = { t, k, x: [b[0] + dx * t, b[1] + dz * t] }; }
    if (!best) continue;
    const one = [b], two = [best.x]; for (let k = (i + 1) % n; ; k = (k + 1) % n) { one.push(r[k]); if (k === best.k) break; } one.push(best.x); for (let k = (best.k + 1) % n; k !== i; k = (k + 1) % n) two.push(r[k]);
    const ok = [one, two].map(tidy).filter(q => q.length >= 3 && Math.abs(polyArea(q)) > 2); return ok.flatMap(q => wings(q, deep + 1));
  }
  return [r];
}
const inside = (x, z, r) => { let c = false; for (let i = 0, j = r.length - 1; i < r.length; j = i++) { const a = r[i], b = r[j]; if ((a[1] > z) !== (b[1] > z) && x < (b[0] - a[0]) * (z - a[1]) / (b[1] - a[1]) + a[0]) c = !c; } return c; };
const away = (x, z, r) => { if (inside(x, z, r)) return 0; let d = 99; for (let i = 0; i < r.length; i++) { const a = r[i], b = r[(i + 1) % r.length], dx = b[0] - a[0], dz = b[1] - a[1], t = Math.max(0, Math.min(1, ((x - a[0]) * dx + (z - a[1]) * dz) / (dx * dx + dz * dz || 1))); d = Math.min(d, Math.hypot(x - a[0] - dx * t, z - a[1] - dz * t)); } return d; };
/** Smooth chance, the same on both sides of a cell border. */
const soft = (x, z, g, s) => { const u = x / g, v = z / g, i = Math.floor(u), j = Math.floor(v), f = u - i, h = v - j, a = f * f * (3 - 2 * f), b = h * h * (3 - 2 * h); return (hash(i, j, s) * (1 - a) + hash(i + 1, j, s) * a) * (1 - b) + (hash(i, j + 1, s) * (1 - a) + hash(i + 1, j + 1, s) * a) * b; };

/** Trodden earth all round the old houses, with a winding edge towards the fields. */
function buildEarth(ctx, houses, rc) {
  const G = 5, nx = Math.ceil((rc[1] - rc[0]) / G), nz = Math.ceil((rc[3] - rc[2]) / G), W = nx + 1, F = new Float32Array(W * (nz + 1)).fill(99), m = new Mesher(), up = [0, 1, 0];
  for (const h of houses) { const xs = h.r.map(p => p[0]), zs = h.r.map(p => p[1]), i0 = Math.max(0, Math.floor((Math.min(...xs) - 14 - rc[0]) / G)), i1 = Math.min(nx, Math.ceil((Math.max(...xs) + 14 - rc[0]) / G)), j0 = Math.max(0, Math.floor((Math.min(...zs) - 14 - rc[2]) / G)), j1 = Math.min(nz, Math.ceil((Math.max(...zs) + 14 - rc[2]) / G)); for (let j = j0; j <= j1; j++) for (let i = i0; i <= i1; i++) { const k = j * W + i; if (F[k] > 0) F[k] = Math.min(F[k], away(rc[0] + i * G, rc[2] + j * G, h.r)); } }
  const P = (i, j) => [Math.min(rc[1], rc[0] + i * G), Math.min(rc[3], rc[2] + j * G)], V = (i, j) => { const p = P(i, j); return F[j * W + i] - 7 - soft(p[0], p[1], 17, 3) * 5; }, col = (p) => { const k = 0.82 + soft(p[0], p[1], 9, 5) * 0.34, g = soft(p[0], p[1], 21, 7); return [k * (1.08 - g * 0.34), k * (0.98 + g * 0.06), k * (0.98 - g * 0.3)]; };
  for (let j = 0; j < nz; j++) for (let i = 0; i < nx; i++) {
    const c = [[i, j], [i, j + 1], [i + 1, j + 1], [i + 1, j]].map(([a, b]) => ({ p: P(a, b), v: V(a, b) })), out = []; if (c.every(q => q.v >= 0)) continue;
    for (let k = 0; k < 4; k++) { const a = c[k], b = c[(k + 1) % 4]; if (a.v < 0) out.push(a.p); if ((a.v < 0) !== (b.v < 0)) out.push(lerp2(a.p, b.p, a.v / (a.v - b.v))); }
    for (let k = 1; k < out.length - 1; k++) for (const q of [out[0], out[k], out[k + 1]]) m.vert([q[0], 0.004, q[1]], up, [q[0] / 5, q[1] / 5], col(q));
  }
  if (m.p.length) ctx.root.add(m.build(ctx.SH.earth, { cast: false }));
}

export function buildVillage(ctx, houses, d) {
  const { town, root, SH } = ctx, M = skins(), wall = { ong: new Mesher(), gach: new Mesher(), wash: new Mesher(), wood: new Mesher(), terra: new Mesher() }, court = new Mesher(), cement = new Mesher(), brick = new Mesher(), { plain, tiled } = ctx, blocks = new Map(), rc = town.cfg.rect, once = !laid.has(town.cfg.id); laid.add(town.cfg.id);
  buildEarth(ctx, houses, rc);
  // doors, windows, posts, jars: a mesh for every 60 m, drawn only near the player
  const fine = (x, z) => { const k = Math.floor((x - rc[0]) / BLOCK) + ',' + Math.floor((z - rc[2]) / BLOCK); if (!blocks.has(k)) blocks.set(k, new Mesher()); return blocks.get(k); };
  const face = (skin, p, q, y0, y1, col, n) => { const t = TILE_M[skin], L = Math.hypot(q[0] - p[0], q[1] - p[1]), s = (p[0] + p[1]) / t; wall[skin].quad([p[0], y0, p[1]], [q[0], y0, q[1]], [q[0], y1, q[1]], [p[0], y1, p[1]], [s, y0 / t, s + L / t, y1 / t], col, [n[0], 0, n[1]]); };
  /** Something flat on the wall p → q (seen from outside, left to right), from s0 to s1 metres; uv: a part of the carved sheet. */
  const pic = (uv, p, q, s0, s1, y0, y1, n, col = [1, 1, 1], o = 0.03) => { const L = Math.hypot(q[0] - p[0], q[1] - p[1]) || 1, P = (s) => { const c = lerp2(p, q, s / L); return [c[0] + n[0] * o, c[1] + n[1] * o]; }, a = P(s0), b = P(s1); fine(...a).quad([a[0], y0, a[1]], [b[0], y0, b[1]], [b[0], y1, b[1]], [a[0], y1, a[1]], uv, col, [n[0], 0, n[1]]); };
  const bar = (p, q, w, y0, y1, col = WOOD) => { const L = Math.hypot(q[0] - p[0], q[1] - p[1]) || 1, dx = (q[0] - p[0]) / L, dz = (q[1] - p[1]) / L, m = fine(...p), K = [[p[0] + dz * w, p[1] - dx * w], [q[0] + dz * w, q[1] - dx * w], [q[0] - dz * w, q[1] + dx * w], [p[0] - dz * w, p[1] + dx * w]], N = [[dz, -dx], [dx, dz], [-dz, dx], [-dx, -dz]], C = col; for (let i = 0; i < 4; i++) { const a = K[i], b = K[(i + 1) % 4]; m.quad([a[0], y0, a[1]], [b[0], y0, b[1]], [b[0], y1, b[1]], [a[0], y1, a[1]], FLAT, i % 2 ? C : C.map(v => v * 0.86), [N[i][0], 0, N[i][1]]); } const y = y0 > 0.5 ? y0 : y1; m.quad([K[0][0], y, K[0][1]], [K[1][0], y, K[1][1]], [K[2][0], y, K[2][1]], [K[3][0], y, K[3][1]], FLAT, C, [0, y0 > 0.5 ? -1 : 1, 0]); };
  const post = (x, z, y0, y1, w = 0.09) => bar([x - w, z], [x + w, z], w, y0, y1);
  const free = (x, z, n) => { for (let e = 0.8; e < 8.5; e += 0.8) { const a = x + n[0] * e, b = z + n[1] * e; if (town.insideHouse(a, b) || town.onRoad(a, b, 0.2)) return e; } return 9; };
  /** Something round: T = outline [[radius, height], …] from the foot up, n sides. */
  const round = (x, z, T, n, col) => fine(x, z).grid((s, t) => { const i = Math.round(t * (T.length - 1)), a = s * Math.PI * 2; return [x + Math.cos(a) * T[i][0], T[i][1], z + Math.sin(a) * T[i][0]]; }, n, T.length - 1, { col, uv: () => [FLAT[0], FLAT[1]], from: [x, T[T.length >> 1][1] * 0.6, z] });
  /** Brown glazed jar with a lid like a hat. */
  const jar = (x, z, h, r, col) => round(x, z, [[0.62, 0], [0.98, 0.5], [0.9, 0.74], [0.6, 0.86], [0.74, 0.88], [0, 1.03]].map(p => [p[0] * r, p[1] * h]), 7, (s, t) => col.map(v => v * (t > 0.7 ? 1.6 : 0.8 + t * 0.6)));
  const potted = (x, z, k) => { const c = JAR[Math.floor(k * 4) % 4], g = LEAF[Math.floor(k * 7) % 3], h = 0.32 + (k * 13 % 1) * 0.3; round(x, z, [[0.15, 0], [0.25, 0.3], [0.21, 0.3], [0, 0.27]], 7, c.map(v => v * 1.5)); for (const [a, b, e, r] of [[0, 0, h + 0.18, 0.25], [0.15, 0.07, h + 0.44, 0.19], [-0.11, -0.1, h + 0.6, 0.15]]) round(x + a, z + b, [[0.45, 0], [1, 0.55], [0.7, 1.2], [0, 1.45]].map(p => [p[0] * r, e + (p[1] - 0.7) * r]), 5, (s, t) => g.map(v => v * (0.5 + t * 0.7))); };

  /** One wing: four walls and two slopes. */
  const wing = (q, own, S) => {
    const e = (i) => Math.hypot(q[(i + 1) % 4][0] - q[i][0], q[(i + 1) % 4][1] - q[i][1]), K = e(0) + e(2) >= e(1) + e(3) ? q : [q[1], q[2], q[3], q[0]], W = (Math.hypot(K[2][0] - K[1][0], K[2][1] - K[1][1]) + Math.hypot(K[0][0] - K[3][0], K[0][1] - K[3][1])) / 2, L = Math.hypot(K[1][0] - K[0][0], K[1][1] - K[0][1]);
    const N = (i) => { const p = K[i], r = K[(i + 1) % 4], l = Math.hypot(r[0] - p[0], r[1] - p[1]) || 1; return [(r[1] - p[1]) / l, -(r[0] - p[0]) / l]; }, mid = (i) => lerp2(K[i], K[(i + 1) % 4], 0.5), inner = (i) => { const c = mid(i), n = N(i); return own(c[0] + n[0] * 0.25, c[1] + n[1] * 0.25); };
    const room = [0, 1, 2, 3].map(i => { const c = mid(i); return inner(i) ? 0 : free(c[0], c[1], N(i)); }), f = room[0] > room[2] + 0.5 || (Math.abs(room[0] - room[2]) <= 0.5 && N(0)[0] * SOUTH[0] + N(0)[1] * SOUTH[1] > 0) ? 0 : 2, porch = S.v?.porch !== 0 && L > 6.2 && W > 4.5 && room[f] > 2, H = porch ? S.H - 0.18 : S.H, rise = Math.min(3.1, W / 2 * S.slope), m0 = lerp2(K[0], K[3], 0.5), m1 = lerp2(K[1], K[2], 0.5);
    for (let i = 0; i < 4; i++) {
      if (inner(i)) continue; const r = K[i], p = K[(i + 1) % 4], n = N(i), l = Math.hypot(p[0] - r[0], p[1] - r[1]), gable = i % 2 === 1;      // seen from outside p is on the left, r on the right
      if (i === f && porch) {
        const g = 1.2, nb = Math.max(3, Math.round(l / 2.45)), Y = 0.24, o = 0.32, shut = nb > 3 && S.k(8) < 0.4 ? 1 : 0, at = (s, v) => { const c = lerp2(p, r, s / l); return [c[0] + n[0] * v, c[1] + n[1] * v]; }, bay = l / nb, s0 = shut * bay, s1 = l - s0, A = at(s0, o), B = at(s1, o), P = at(s0, -g), R = at(s1, -g), way = [(r[0] - p[0]) / l, (r[1] - p[1]) / l], panel = S.k(9) < 0.4;
        for (const [a, b, m] of shut ? [[0, s0, -1], [s1, l, 1]] : []) { face(S.skin, at(a, 0), at(b, 0), 0, H, S.col, n); ctx.coll.seg(at(a, 0), at(b, 0), 0.3, 0, H + 1); const e = m < 0 ? b : a; face(S.skin, at(e, m < 0 ? 0 : -g), at(e, m < 0 ? -g : 0), 0, H, S.col, [-way[0] * m, -way[1] * m]); ctx.coll.seg(at(e, 0), at(e, -g), 0.25, 0, H + 1); pic(BARS2, at(a, 0), at(b, 0), bay / 2 - 0.5, bay / 2 + 0.5, 1, 1.72, n); }      // the end bays are often rooms of their own
        face('wood', P, R, 0, H + 0.45, PLANK, n); ctx.coll.seg(P, R, 0.25, 0, H + 1);
        wall.terra.quad([A[0], Y, A[1]], [B[0], Y, B[1]], [R[0], Y, R[1]], [P[0], Y, P[1]], [0, 0, (s1 - s0) / 1.2, (g + o) / 1.2], [0.66, 0.84, 0.94], [0, 1, 0]); face('gach', A, B, 0, Y, WORN.map(v => v * 0.85), n); if (once) ctx.floor([A, B, R, P], Y);
        for (let k = shut; k <= nb - shut; k++) { const s = Math.min(l - 0.12, Math.max(0.12, k * bay)), [x, z] = at(s, -0.1); if (houses.some(o => o !== S.h && pointInPoly(x, z, o.r))) continue; post(x, z, Y, H - 0.02); ctx.coll.post(x, z, 0.1, H); }
        bar(at(s0, -0.1), at(s1, -0.1), 0.07, H - 0.16, H); bar(at(s0, 0.05 - g), at(s1, 0.05 - g), 0.06, Y, Y + 0.26);
        for (let k = shut; k < nb - shut; k++) { const a = (k - shut) * bay + 0.1, b = (k - shut + 1) * bay - 0.1, middle = k > 0 && k < nb - 1; if (panel) { if (middle || nb < 4) pic(artUV(ART.doors), P, R, a, b, Y + 0.02, Math.min(2.15, H - 0.05), n, [1.1, 1.15, 1.2], 0.12); else pic(BARS2, P, R, (a + b) / 2 - 0.55, (a + b) / 2 + 0.55, 1.05, 1.8, n); } else if (middle || S.k(50 + k) < 0.4) { const w = (b - a) * (middle ? 0.3 : 0.2), c = (a + b) / 2; pic(FLAT, P, R, c - w, c + w, Y + 0.26, 1.98, n, DARK, 0.035); if (k % 2) pic(GRAIN, P, R, c + w, c + w + 0.55, Y + 0.26, 1.98, n, [2, 2.4, 2.8], 0.05); } }
        // the yard in front of the porch: square bricks, worn; plants in pots, and with some houses rows of jars
        const w = Math.min(room[f] - 0.3, 7); if (w > 1.6) { const a = at(-0.4, w), b = at(l + 0.4, w), c = at(l + 0.4, 0), e = at(-0.4, 0), g = 0.5 + S.k(10) * 0.28; court.quad(...[a, b, c, e].map(p => [p[0], 0.0105 + S.lift, p[1]]), [0, 0, l / 1.2, w / 1.2], [g, g * 1.26, g * 1.42], [0, 1, 0]); }
        if (w > 4.6 && S.k(11) < 0.2) { const rows = S.k(13) < 0.5 ? 2 : 3, m = Math.min(8, Math.floor(l * 0.55 / 0.78)), s = l * (0.08 + S.k(14) * 0.34); let one = 0; for (let j = 0; j < rows; j++) for (let k = 0; k < m; k++) { const q = at(s + k * 0.78 + (j % 2) * 0.3, 2.9 + j * 0.76), a = hash(q[0], q[1]); if (a < 0.1 || town.insideHouse(...q) || town.onRoad(...q, 0.4)) continue; jar(q[0], q[1], 0.62 + a * 0.2, 0.31, JAR[Math.floor(a * 37) % JAR.length]); one++; } if (one > 2) { const a = at(s - 0.3, 2.9 + (rows - 1) * 0.38), b = at(s + (m - 1) * 0.78 + 0.6, 2.9 + (rows - 1) * 0.38); ctx.coll.seg(a, b, rows * 0.76, 0, 0.9); } }
        if (w > 1.6) for (let k = 0; k < 3; k++) if (S.k(60 + k) < 0.4) { const q = at(l * (0.12 + k * 0.38), 0.75); if (!town.onRoad(...q, 0.3)) potted(q[0], q[1], S.k(63 + k)); }
        continue;
      }
      face(S.skin, p, r, 0, H, S.col, n); ctx.coll.seg(r, p, 0.3, 0, H + 1);
      if (gable) { const T = i === 1 ? m1 : m0, t = TILE_M[S.skin], s = (p[0] + p[1]) / t; wall[S.skin].tri([p[0], H, p[1]], [r[0], H, r[1]], [T[0], H + rise, T[1]], [s, H / t], [s + l / t, H / t], [s + l / 2 / t, (H + rise) / t], S.col, [n[0], 0, n[1]]); if (S.k(20 + i) < 0.4 && rise > 1) pic(artUV(ART.vents), p, r, l / 2 - 0.24, l / 2 + 0.24, H + rise * 0.32, H + rise * 0.32 + 0.4, n, [0.8, 0.78, 0.72]); }
      if (S.v) {      // surveyed: door and windows towards the lane as they are
        const c = mid(i), front = S.edges.some(([a, b]) => { const dx = b[0] - a[0], dz = b[1] - a[1], t = Math.max(0, Math.min(1, ((c[0] - a[0]) * dx + (c[1] - a[1]) * dz) / (dx * dx + dz * dz || 1))); return Math.hypot(c[0] - a[0] - dx * t, c[1] - a[1] - dz * t) < 0.5; }); if (!front) { if (l > 3 && room[i] > 1.2 && S.k(30 + i) < 0.4) pic(BARS1, p, r, l * 0.5 - 0.27, l * 0.5 + 0.27, 1.25, 1.95, n); continue; }
        const nw = Math.min(6, S.v.win || 0), slots = nw + (S.v.door ? 1 : 0), d0 = S.v.door ? slots >> 1 : -1; for (let q = 0; q < slots; q++) { const m = l * (q + 0.5) / slots; if (q === d0) { if (S.v.door === 1) pic(artUV(ART.planks), p, r, Math.max(0.1, m - 0.5), Math.min(l - 0.1, m + 0.5), 0.02, 2, n, [1.2, 1.25, 1.3]); else pic(FLAT, p, r, Math.max(0.1, m - 0.6), Math.min(l - 0.1, m + 0.6), 0.02, 2.05, n, lin(S.v.door)); } else pic(BARS2, p, r, Math.max(0.1, m - 0.4), Math.min(l - 0.1, m + 0.4), 1.05, 1.75, n); } continue;
      }
      if (i === f) { const at = l * (0.3 + S.k(12) * 0.4); pic(artUV(ART.planks), p, r, Math.max(0.1, at - 0.46), Math.min(l - 0.1, at + 0.46), 0.02, 1.95, n, [1.2, 1.25, 1.3]); if (l > 4) { const w = at > l / 2 ? l * 0.2 : l * 0.8; pic(BARS2, p, r, w - 0.45, w + 0.45, 1, 1.65, n); } }
      else if (room[i] > 1.2 && l > 3 && S.k(30 + i) < 0.4) pic(BARS1, p, r, l * 0.5 - 0.27, l * 0.5 + 0.27, 1.25, 1.95, n);      // towards the lane only a small window, or none
    }
    // roof: two slopes, a pale ridge with a small block at either end, pale edges over the gables
    const ov = 0.45, side = 0.12, k = rise / (W / 2), ax = [(m1[0] - m0[0]) / (Math.hypot(m1[0] - m0[0], m1[1] - m0[1]) || 1), (m1[1] - m0[1]) / (Math.hypot(m1[0] - m0[0], m1[1] - m0[1]) || 1)], ends = [inner(3) ? 0 : side, inner(1) ? 0 : side];
    const E = (p, m, a) => { const vx = p[0] - m[0], vz = p[1] - m[1], w = Math.hypot(vx, vz) || 1; return [p[0] + vx / w * ov + ax[0] * a, H - ov * k + 0.06, p[1] + vz / w * ov + ax[1] * a]; }, R0 = [m0[0] - ax[0] * ends[0], H + rise + 0.06, m0[1] - ax[1] * ends[0]], R1 = [m1[0] + ax[0] * ends[1], H + rise + 0.06, m1[1] + ax[1] * ends[1]], sl = Math.hypot(W / 2 + ov, rise + ov * k) / 1.2;
    const a = E(K[0], m0, -ends[0]), b = E(K[1], m1, ends[1]), c = E(K[2], m1, ends[1]), g = E(K[3], m0, -ends[0]), skin = S.sheet ? plain : tiled, col = S.sheet || S.tile; skin.quad(a, b, R1, R0, [0, 0, L / 1.2, sl], col, [0, 1, 0]); skin.quad(c, g, R0, R1, [0, 0, L / 1.2, sl], col, [0, 1, 0]);
    if (S.sheet) for (const [p, q, r, s] of [[a, b, R1, R0], [c, g, R0, R1]]) { const o = (v) => [v[0], v[1] - 0.02, v[2]]; plain.quad(o(p), o(q), o(r), o(s), null, S.sheet.map(v => v * 0.4), [0, -1, 0]); }
    const z = [-ax[1] * 0.12, ax[0] * 0.12], T = (p, s, y) => [p[0] + z[0] * s, p[1] + y, p[2] + z[1] * s], cap = S.sheet || PALE; for (const s of [-1, 1]) plain.quad(T(R0, s, -0.04), T(R1, s, -0.04), T(R1, s * 0.7, 0.14), T(R0, s * 0.7, 0.14), null, cap, [z[0] * s, 0, z[1] * s]); plain.quad(T(R0, -0.7, 0.14), T(R1, -0.7, 0.14), T(R1, 0.7, 0.14), T(R0, 0.7, 0.14), null, cap, [0, 1, 0]);
    if (!S.sheet) for (const [on, p0, p1, r0, s] of [[ends[0], a, g, R0, -1], [ends[1], b, c, R1, 1]]) if (on) { for (const p of [p0, p1]) plain.quad([p[0], p[1] - 0.13, p[2]], [r0[0], r0[1] - 0.13, r0[2]], [r0[0], r0[1] + 0.05, r0[2]], [p[0], p[1] + 0.03, p[2]], null, PALE, [ax[0] * s, 0, ax[1] * s]); if (porch) plain.box(r0[0] - ax[0] * s * 0.14, r0[2] - ax[1] * s * 0.14, ax[0], ax[1], 0.13, 0.13, r0[1], r0[1] + 0.36, PALE); }
  };
  /** A wing with any other number of corners: walls and one slope from every side up to the middle. */
  const odd = (q, own, S) => {
    const c = centroid(q), rise = Math.min(2.2, Math.sqrt(Math.abs(polyArea(q))) * 0.3);
    q.forEach((r, i) => { const p = q[(i + 1) % q.length], l = Math.hypot(p[0] - r[0], p[1] - r[1]) || 1, n = [(p[1] - r[1]) / l, -(p[0] - r[0]) / l], m = lerp2(p, r, 0.5), out = (v) => { const w = Math.hypot(v[0] - c[0], v[1] - c[1]) || 1; return [v[0] + (v[0] - c[0]) / w * 0.5, S.H - 0.12, v[1] + (v[1] - c[1]) / w * 0.5]; }; tiled.tri(out(p), out(r), [c[0], S.H + rise, c[1]], [0, 0], [l / 1.2, 0], [l / 2.4, 2], S.tile, [0, 1, 0]); if (own(m[0] + n[0] * 0.25, m[1] + n[1] * 0.25)) return; face(S.skin, p, r, 0, S.H, S.col, n); ctx.coll.seg(r, p, 0.3, 0, S.H + 1); if (l > 2.4 && S.k(40 + i) < 0.5) { if (S.k(41 + i) < 0.5) pic(artUV(ART.planks), p, r, l / 2 - 0.46, l / 2 + 0.46, 0.02, 1.95, n, [1.2, 1.25, 1.3]); else pic(BARS2, p, r, l / 2 - 0.5, l / 2 + 0.5, 1, 1.7, n); } });
  };
  const shelf = shelvesOf(houses.map(h => h.r), 5, 2.4); for (const [no, h] of houses.entries()) {
    const r = tidy(h.r), c = centroid(h.r), lift = shelf[no] * 0.001, k = (i) => hash(c[0], c[1], i), skin = k(2) < 0.22 ? 'ong' : k(2) < 0.41 ? 'gach' : 'wash', g = 0.86 + k(3) * 0.22, small = Math.abs(polyArea(r)) < 28;
    const v = h.ov; const S = v ? { h, k, v, lift, edges: h.r.map((p, i) => [p, h.r[(i + 1) % h.r.length], h.f?.[i]]).filter(e => e[2] === '2'), skin: v.s, col: v.s === 'wash' ? lin(v.c || '#cfc6b4') : v.s === 'gach' ? WORN.map(x => x * g) : [g, g, g], H: v.h || (small ? 2.1 : 2.5) + k(5) * 0.3, slope: v.slope || 0.62 + k(6) * 0.12, tile: v.t ? lin(v.t) : TILES[Math.floor(k(7) ** 1.3 * TILES.length)], sheet: v.m ? lin(v.t || '#7f8a88') : null } : { h, k, lift, skin, col: skin === 'wash' ? WASH[Math.floor(k(4) * WASH.length)] : skin === 'gach' ? WORN.map(v => v * g) : [g, g, g], H: (small ? 2.1 : 2.5) + k(5) * 0.3, slope: 0.62 + k(6) * 0.12, tile: TILES[Math.floor(k(7) ** 1.3 * TILES.length)], sheet: small && k(15) < 0.25 ? SHEET[Math.floor(k(16) * SHEET.length)] : null }, parts = wings(r), own = parts.length > 1 ? (x, z) => inside(x, z, r) : () => false;
    for (const q of parts) (q.length === 4 ? wing : odd)(q, own, S);
    // a dry rim of brick or cement round the house
    const o = 1.1 + k(17) * 0.9, tone = 0.8 + k(18) * 0.25, rim = h.r.map(p => { const dx = p[0] - c[0], dz = p[1] - c[1], l = Math.hypot(dx, dz) || 1; return [p[0] + dx / l * o * 1.35, p[1] + dz / l * o * 1.35]; }); if (k(19) < 0.5) cement.poly(rim, 0.0052 + lift, [tone * 0.95, tone * 0.86, tone * 0.74], 4); else brick.poly(rim, 0.0052 + lift, [tone * 0.6, tone * 0.92, tone * 1.2], 2);
  }
  // ---- the walls of the lanes
  for (const w of [...(d.lw || []), ...(d.sw || [])]) {      // sw: surveyed walls
    const own = !Array.isArray(w), pts = own ? w.p.reduce((o, v, i) => { if (i % 2) o.at(-1).push(v / 10); else o.push([v / 10]); return o; }, []) : unpackRow(w), k = hash(pts[0][0], pts[0][1], 3), skin = own ? w.s : k < 0.24 ? 'ong' : k < 0.6 ? 'gach' : 'wash', H = own ? w.h / 10 : 1.8 + hash(pts[0][0], pts[0][1], 4) * 0.7, g = 0.88 + hash(pts[0][1], 5) * 0.2, col = skin === 'wash' ? own && w.c ? lin(w.c) : OCHRE[Math.floor(k * 97) % OCHRE.length] : skin === 'gach' ? WORN.map(v => v * g) : [g, g, g], tile = own && typeof w.k === 'string' ? lin(w.k) : TILES[Math.floor(hash(pts[0][0], 9) * TILES.length)], tiles = own ? w.k !== 0 && w.k !== -1 : hash(pts[0][1], pts[0][0], 6) < 0.35, bare = own && w.k === -1;
    for (let i = 0; i < pts.length - 1; i++) {
      const a = pts[i], b = pts[i + 1], L = Math.hypot(b[0] - a[0], b[1] - a[1]); if (L < 0.05) continue; const n = [(b[1] - a[1]) / L, -(b[0] - a[0]) / L], P = (p, s, y) => [p[0] + n[0] * s, y, p[1] + n[1] * s], at = (p, s) => [p[0] + n[0] * s, p[1] + n[1] * s];
      face(skin, at(b, 0.17), at(a, 0.17), 0, H, col, n); face(skin, at(a, -0.17), at(b, -0.17), 0, H, col, [-n[0], -n[1]]); ctx.coll.seg(a, b, 0.36, 0, 2.6);
      if (tiles) { for (const s of [-1, 1]) tiled.quad(P(a, s * 0.31, H - 0.03), P(b, s * 0.31, H - 0.03), P(b, 0, H + 0.21), P(a, 0, H + 0.21), [0, 0, L / 1.2, 0.33], tile, [0, 1, 0]); } else if (bare) plain.quad(P(a, -0.17, H), P(b, -0.17, H), P(b, 0.17, H), P(a, 0.17, H), null, PALE, [0, 1, 0]); else { for (const s of [-1, 1]) plain.quad(P(a, s * 0.22, H - 0.02), P(b, s * 0.22, H - 0.02), P(b, s * 0.22, H + 0.09), P(a, s * 0.22, H + 0.09), null, PALE, [n[0] * s, 0, n[1] * s]); plain.quad(P(a, -0.22, H + 0.09), P(b, -0.22, H + 0.09), P(b, 0.22, H + 0.09), P(a, 0.22, H + 0.09), null, PALE, [0, 1, 0]); }
    }
    for (const [a, b] of [[pts[0], pts[1]], [pts.at(-1), pts.at(-2)]]) { const L = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1, u = [(a[0] - b[0]) / L, (a[1] - b[1]) / L], E = (s, y) => [a[0] + u[1] * s + u[0] * 0.01, y, a[1] - u[0] * s + u[1] * 0.01]; face(skin, [a[0] + u[1] * 0.17, a[1] - u[0] * 0.17], [a[0] - u[1] * 0.17, a[1] + u[0] * 0.17], 0, H, col, u); if (bare) continue; if (tiles) plain.tri(E(0.3, H - 0.03), E(-0.3, H - 0.03), E(0, H + 0.2), [0, 0], [1, 0], [0.5, 1], PALE, [u[0], 0, u[1]]); else plain.quad(E(0.22, H - 0.02), E(-0.22, H - 0.02), E(-0.22, H + 0.09), E(0.22, H + 0.09), null, PALE, [u[0], 0, u[1]]); }
  }
  // ---- gates in them: two pillars under a little roof, or a wall with an arch; leaves of planks standing open
  for (const [X, Z, a, b, q] of [...(d.gt || []), ...(d.sg || []).map(q => [q.x, q.z, q.a, q.b, q])]) {      // sg: surveyed gates
    const x = X / 10, z = Z / 10, l = Math.hypot(a, b) || 1, n = [a / l, b / l], t = [-n[1], n[0]], P = (u, v) => [x + t[0] * u + n[0] * v, z + t[1] * u + n[1] * v], P3 = (u, v, y) => { const q = P(u, v); return [q[0], y, q[1]]; }, k = hash(x, z), arch = q ? !!q.arch : hash(z, x, 2) < 0.4, skin = q ? q.skin || 'wash' : k < 0.79 ? 'wash' : k < 0.92 ? 'gach' : 'ong', col = skin === 'wash' ? q?.col ? lin(q.col) : OCHRE[Math.floor(k * 89) % OCHRE.length] : skin === 'gach' ? WORN : [1, 1, 1], tile = typeof q?.tile === 'string' ? lin(q.tile) : TILES[Math.floor(hash(z, x) * TILES.length)], T = TILE_M[skin], w = arch ? 0.24 : 0.26, H = q?.h || (arch ? 2.62 : 2.3), ui = q?.w ? q.w / 2 : arch ? 0.62 : 0.66, uo = q?.w ? ui + 0.4 : 1.06, leaf = typeof q?.leaf === 'string' ? lin(q.leaf) : [1.2, 1.25, 1.3], luv = typeof q?.leaf === 'string' ? FLAT : artUV(ART.planks), roof = q?.tile !== 0, spring = arch ? Math.max(1.2, Math.min(1.5, H - ui - 0.25)) : 1.5, up = arch ? 0.3 : 0.5, out = arch ? 0.4 : 0.62, end = uo + (arch ? 0.14 : 0.24);
    for (const s of [-1, 1]) {
      const u0 = s * ui, u1 = s * uo, N = [n[0] * s, 0, n[1] * s];
      face(skin, P(s > 0 ? u0 : u1, -w), P(s > 0 ? u1 : u0, -w), 0, H, col, [-n[0], -n[1]]); face(skin, P(s > 0 ? u1 : u0, w), P(s > 0 ? u0 : u1, w), 0, H, col, n); face(skin, P(u0, -w), P(u0, w), 0, arch ? spring : H, col, [-t[0] * s, -t[1] * s]); face(skin, P(u1, -w), P(u1, w), 0, H, col, [t[0] * s, t[1] * s]);
      const c = P(s * (ui + uo) / 2, 0); ctx.coll.box(c[0], c[1], 0.2, 0.26, t[0], t[1], 0, 3);
      if (roof) tiled.quad(P3(-end, s * out, H - 0.05), P3(end, s * out, H - 0.05), P3(end, 0, H + up), P3(-end, 0, H + up), [0, 0, end * 2 / 1.2, Math.hypot(out, up) / 1.2], tile, [0, 1, 0]); if (roof) plain.tri(P3(s * (end - 0.08), 0.07 - out, H - 0.02), P3(s * (end - 0.08), out - 0.07, H - 0.02), P3(s * (end - 0.08), 0, H + up - 0.04), [0, 0], [1, 0], [0.5, 1], PALE, [t[0] * s, 0, t[1] * s]);
      if (roof) plain.quad(P3(-end - 0.02, s * 0.1, H + up - 0.06), P3(end + 0.02, s * 0.1, H + up - 0.06), P3(end + 0.02, s * 0.07, H + up + 0.1), P3(-end - 0.02, s * 0.07, H + up + 0.1), null, PALE, N);
      if (!roof) plain.quad(P3(Math.min(u0, u1), -w, H), P3(Math.max(u0, u1), -w, H), P3(Math.max(u0, u1), w, H), P3(Math.min(u0, u1), w, H), null, PALE, [0, 1, 0]); const h0 = q?.shut ? P(s * ui, 0.02) : P(s * (ui - 0.02), 0.1), h1 = q?.shut ? P(s * 0.01, 0.02) : P(s * (ui - 0.14), ui > 0.7 ? 0.1 + ui * 0.9 : 0.7); if (q?.shut) { ctx.coll.seg(P(-ui, 0), P(ui, 0), 0.2, 0, 2.5); if (s > 0) for (const f of [-1, 1]) pic(luv, P(-ui * f, 0), P(ui * f, 0), 0, ui * 2, 0.04, Math.min(2, H - 0.1), [n[0] * -f, n[1] * -f], leaf, 0.03); } else pic(luv, h0, h1, 0, Math.hypot(h1[0] - h0[0], h1[1] - h0[1]), 0.04, 2, [-t[0] * s, -t[1] * s], leaf, 0);
      if (arch) for (let i = 0; i < 8; i++) { const A = (j) => { const g = j * Math.PI / 8; return [-Math.cos(g) * ui, spring + Math.sin(g) * Math.min(ui, H - spring - 0.12)]; }, [ua, ya] = A(i), [ub, yb] = A(i + 1), V = s * w, uv = (u, y) => [u / T, y / T]; wall[skin].tri(P3(ua, V, ya), P3(ub, V, yb), P3(ub, V, H), uv(ua, ya), uv(ub, yb), uv(ub, H), col, N); wall[skin].tri(P3(ua, V, ya), P3(ub, V, H), P3(ua, V, H), uv(ua, ya), uv(ub, H), uv(ua, H), col, N); if (s > 0) wall[skin].quad(P3(ua, -w, ya), P3(ub, -w, yb), P3(ub, w, yb), P3(ua, w, ya), [0, 0, 0.24 / T, 0.48 / T], col, [0, -1, 0]); }
    }
    if (roof) plain.quad(P3(-end - 0.02, -0.07, H + up + 0.1), P3(end + 0.02, -0.07, H + up + 0.1), P3(end + 0.02, 0.07, H + up + 0.1), P3(-end - 0.02, 0.07, H + up + 0.1), null, PALE, [0, 1, 0]); if (!arch && roof) bar(P(-ui, 0), P(ui, 0), 0.12, H - 0.26, H);
  }
  for (const [x, z, s, kind] of d.vt || []) ctx.trees.push([x / 10, z / 10, s, 1, kind]);
  for (const [k, m] of Object.entries(wall)) if (m.p.length) root.add(m.build(M[k], { cast: k !== 'terra' && k !== 'wood' }));
  for (const [m, mat] of [[cement, SH.yard], [brick, SH.brick], [court, yardMat()]]) if (m.p.length) root.add(m.build(mat, { cast: false }));
  for (const [k, m] of blocks) if (m.p.length) { const g = m.build(M.art, { cast: false }), [i, j] = k.split(',').map(Number); root.add(g); (town.close ||= []).push({ g, x: rc[0] + (i + 0.5) * BLOCK, z: rc[2] + (j + 0.5) * BLOCK, r: 115 }); }
}
