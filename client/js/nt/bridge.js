// The humped bridge of Phố Chùa Thông over the river: 96 m long with its ramps, both carriageways, the planted strip and two footways on one body, three low arches over the water.
// Own frame (tools/survey/zz-cau.mjs): a = metres along the street towards the north-east, b = metres to the right of its middle, a = 0 over the river. Everything on the deck is
// built as if it were flat and then bent over the hump (bend). Nobody gets off at the sides: the railings are solid from the first houses on one bank to the first houses on the other.
import { hash, lin } from '../townkit.js';
import { PAT, patUV } from '../landkit.js';
import { pylons } from './pylons.js';

export const WORDS = [['MÁY VI TÍNH', null, '#ffe45c'], ['MÁY VĂN PHÒNG', null, '#ffe45c'], ['NHÀ THÔNG MINH', null, '#ffe45c'], ['CAMERA GIÁM SÁT', null, '#ffe45c'], ['GIẤY DÁN TƯỜNG', null, '#ffffff']];

// ------------------------------------------------------------------ measurements
const E = 48, RISE = 2.9;      // half its length; height of the crest over the street
const MED = 1.1, ROAD = 10.4, WALK = 15.2, RAIL = 15.4, FACE = 15.68, STEP = 0.16;      // half widths: planted strip, carriageways, footways, line of the railing, side of the body; height of the footways
const ARCHES = [[-7.1, 3.2], [0, 3.2], [7.1, 3.2]], SPRING = 0.8, BANK = 10.3;      // [middle, half width] of the openings, where the arches begin, the abutments
/** Height of the deck: flat at both ends and on top. */
const h = (a) => (Math.abs(a) >= E ? 0 : RISE * Math.cos(Math.PI * a / (2 * E)) ** 2), slope = (a) => (Math.abs(a) >= E ? 0 : -RISE * Math.PI / (2 * E) * Math.sin(Math.PI * a / E));
/** The footways grow out of the pavement within two metres. */
const step = (a) => Math.max(0, Math.min(1, (E - Math.abs(a)) / 2));
const onRoad = (a, y) => h(a) + 0.034 + y, onWalk = (a, y) => h(a) + 0.031 + Math.min(y, STEP) * step(a) + Math.max(0, y - STEP);
/** The planted strip of the street is narrower south of the river: how wide it is here (1 = MED). Middle of a carriageway (s = 1 right, −1 left), as the streets run (zz-cau.mjs). */
const strip = (a) => 0.58 + 0.42 * Math.max(0, Math.min(1, (a + 50) / 14)), lane = (s, a) => s * (s > 0 ? 5.85 + 0.001 * a : 5.4 + 0.004 * a);
/** Underside of the arch over the place a, or null beside the openings. */
const soffit = (a) => { for (const [c, r] of ARCHES) if (Math.abs(a - c) <= r + 1e-6) return SPRING + (h(c) - 0.62 - SPRING) * Math.sqrt(Math.max(0, 1 - ((a - c) / r) ** 2)); return null; };
const RED = '#bf3a30', WHITE = '#e9e6dc', STEEL = '#a3a9ab', POST = '#8f9698', CONCRETE = '#bdb9ac', GREY = '#a9a598', LINE = [0.95, 0.95, 0.92];

/** Lifts everything fn draws over the hump: lift(a, y) → height; the light on it turns with the slope. wide(a): makes it narrower on the way. */
function bend(k, lift, fn, wide = null) {
  const S = k.S, all = () => [k.ctx.plain, k.ctx.tiled, S.front, S.pat, S.text, S.pave, S.paint, ...Object.values(S.skin), ...Object.values(S.near)], was = new Map(all().map(m => [m, m.p.length])), { dx, dz } = k.f; fn();
  for (const m of all()) for (let i = was.get(m) || 0; i < m.p.length; i += 3) {
    const [a, b] = k.uv(m.p[i], m.p[i + 2]), s = slope(a), ny = m.n[i + 1], nx = m.n[i] - s * dx * ny, nz = m.n[i + 2] - s * dz * ny, l = Math.hypot(nx, ny, nz) || 1;
    m.p[i + 1] = lift(a, m.p[i + 1]); if (wide) { const w = k.p(a, b * wide(a)); m.p[i] = w[0]; m.p[i + 2] = w[1]; } m.n[i] = nx / l; m.n[i + 1] = ny / l; m.n[i + 2] = nz / l;
  }
}

export default function bridge(k) {
  pylons(k);
  const every = (d, fn, from = -E, to = E) => { const n = Math.round((to - from) / d); for (let i = 0; i < n; i++) fn(from + (to - from) * i / n, from + (to - from) * (i + 1) / n, i); }, both = (fn) => { fn(1); fn(-1); };
  /** Surface of the deck between b0 and b1, laid like the streets around (their pattern runs on). */
  const lay = (skin, b0, b1, y, col, tile, a0 = -E, a1 = E) => every(2, (p, q) => k.m(skin).poly([[p, b0], [q, b0], [q, b1], [p, b1]].map(c => k.p(...c)), y, typeof col === 'function' ? col((p + q) / 2) : col, tile), a0, a1);
  /** Long bar in pieces of 2 m, so that it can bend. */
  const bar = (skin, b0, b1, y0, y1, col, sides = 'fbt', a0 = -E, a1 = E) => every(2, (p, q, i) => k.block(skin, p, q, b0, b1, y0, y1, { col: typeof col === 'function' ? col(i, p) : col, sides }), a0, a1);
  /** Painted line, w wide; its place may be a function of a. */
  const paint = (at, w, a0, a1, col = LINE, y = 0.008) => { const n = Math.max(1, Math.ceil(a1 - a0)), b = typeof at === 'function' ? at : () => at, X = (a, o) => k.X(a, b(a) + o, y); for (let i = 0; i < n; i++) { const p = a0 + (a1 - a0) * i / n, q = a0 + (a1 - a0) * (i + 1) / n; k.S.paint.quad(X(p, -w / 2), X(q, -w / 2), X(q, w / 2), X(p, w / 2), null, col, [0, 1, 0]); } };

  // ---------------------------------------------------------------- the carriageways: asphalt with worn tracks and dusty gutters, lines, joints, drains
  bend(k, onRoad, () => {
    const TONE = [[0.4, 0.84], [1.7, 0.97], [2.4, 0.92], [3.2, 1], [4.3, 0.93], [5.2, 1.02], [6.3, 0.92], [7.2, 1], [8.4, 0.93], [9.2, 0.98], [9.9, 0.83], [ROAD + 0.04, 0]];
    both(s => { for (let i = 0; i + 1 < TONE.length; i++) lay('asphalt', Math.min(s * TONE[i][0], s * TONE[i + 1][0]), Math.max(s * TONE[i][0], s * TONE[i + 1][0]), 0, (a) => { const t = 1 + (TONE[i][1] - 1) * Math.min(1, (E - Math.abs(a)) / 14); return [t, t, t * 0.995]; }, 6); });
    both(s => { paint((a) => lane(s, a) - s * 4.1, 0.13, -E, E); paint(s * (ROAD - 0.38), 0.13, -E, E); for (let a = -46.5; a < 45; a += 9) paint((a) => lane(s, a), 0.15, a, a + 3); });
    for (const a of [-BANK - 0.2, BANK + 0.2]) both(s => { const b0 = Math.min(s * MED, s * ROAD), b1 = Math.max(s * MED, s * ROAD); for (const [w, c, y] of [[0.24, [0.36, 0.36, 0.35], 0.006], [0.07, [0.03, 0.03, 0.03], 0.009]]) k.flat(a - w / 2, a + w / 2, b0, b1, y, c, 1, k.S.paint); });
    k.near(() => { for (const a of [-39, -27, -17, 17, 27, 39]) both(s => { const g = s * (ROAD - 0.15); k.flat(a - 0.4, a + 0.4, g - 0.13, g + 0.13, 0.01, [0.05, 0.05, 0.05], 1, k.S.paint); for (let i = 0; i < 7; i++) k.flat(a - 0.36 + i * 0.112, a - 0.3 + i * 0.112, g - 0.11, g + 0.11, 0.013, [0.24, 0.237, 0.23], 1, k.S.paint); }); });
  });

  // ---------------------------------------------------------------- the strip in the middle: two kerbs painted red and white, a hand higher than elsewhere, wild grass between them; nothing is planted here
  bend(k, onRoad, () => {
    both(s => every(1, (p, q, i) => k.block('stone', p, q, Math.min(s * (MED - 0.3), s * MED), Math.max(s * (MED - 0.3), s * MED), -0.03, 0.34, { col: i % 2 ? '#e6e2d8' : '#c63a30', sides: 'fbt' }), -E - 2.5, E + 2.5)); bar('cement', -MED + 0.3, MED - 0.3, 0.1, 0.17, '#85805a', 't', -E - 2.3, E + 2.3);
  }, strip);
  // the same two kerbs run on behind the ramp up to the gap of the strip (s 819.5; the ground under them: med in pho-chua-thong-2.mjs)
  { const A = E + 2.5, Z = 66.3; both(s => { const lo = Math.min(s * (MED - 0.3), s * (MED + 0.03)), hi = Math.max(s * (MED - 0.3), s * (MED + 0.03)); for (let a = A, i = 0; a < Z - 0.3; a++, i++) k.block('stone', a, Math.min(Z, a + 1), lo, hi, 0, 0.37, { col: i % 2 ? '#c63a30' : '#e6e2d8', sides: 'fbt' }); }); k.block('cement', A, Z, 0.3 - MED, MED - 0.3, 0, 0.3, { col: '#85805a', sides: 't' }); k.block('stone', Z - 0.3, Z + 0.02, -MED - 0.03, MED + 0.03, 0, 0.375, { col: '#e6e2d8', sides: 'lrfbt' }); k.wall(E + 2.6, Z, -MED + 0.02, MED - 0.02, 0, 1.6); }

  // ---------------------------------------------------------------- footways, parapets, railings, lamps
  const LAMPS = [-38, -19, 0, 19, 38];
  bend(k, onWalk, () => both(s => {
    const o = (x) => s * x, lo = (p, q) => [Math.min(o(p), o(q)), Math.max(o(p), o(q))];
    bar('stone', ...lo(ROAD, ROAD + 0.22), -0.03, STEP, (i) => (hash(i, s, 5) < 0.3 ? '#cbc6b8' : '#d9d5c8'), 'fbt'); lay('pave', ...lo(ROAD + 0.22, WALK), STEP - 0.004, [1, 0.98, 0.95], 3);
    // edge of the deck under the parapet, then its foot in red and white fields with a slightly smaller coping
    bar('cement', ...lo(WALK, FACE + 0.16), -0.3, STEP, CONCRETE, 'fbtu'); bar('cement', ...lo(FACE - 0.1, FACE + 0.08), -0.4, -0.29, GREY, 'fbu');
    bar('plaster', ...lo(RAIL - 0.18, RAIL + 0.18), STEP, 0.52, (i) => { const c = lin(i % 2 ? WHITE : RED), t = 0.9 + hash(i, s, 6) * 0.14; return c.map(x => x * t); }, 'fb'); bar('plaster', ...lo(RAIL - 0.15, RAIL + 0.15), 0.52, 0.56, (i) => (i % 2 ? '#d6d2c6' : '#a8332b'), 'fbt');
    every(2, (p, q) => { k.box(p, q, ...lo(RAIL - 0.18, RAIL - 0.15), 0.505, 0.522, '#b9b4a6'); k.box(p, q, ...lo(RAIL + 0.15, RAIL + 0.18), 0.505, 0.522, '#b9b4a6'); });
    // steel railing: posts of two flanges and a web, three pipes
    every(2, (p, q) => {
      const a = (p + q) / 2, b = o(RAIL); if (LAMPS.some(l => Math.abs(l - a) < 0.7)) return;
      k.box(a - 0.05, a + 0.05, b - 0.075, b - 0.055, 0.56, 1.3, POST); k.box(a - 0.05, a + 0.05, b + 0.055, b + 0.075, 0.56, 1.3, POST); k.box(a - 0.012, a + 0.012, b - 0.06, b + 0.06, 0.56, 1.28, POST); k.box(a - 0.06, a + 0.06, b - 0.085, b + 0.085, 1.3, 1.32, STEEL);
      k.near(() => { k.box(a - 0.11, a + 0.11, b - 0.12, b + 0.12, 0.56, 0.578, POST); for (const [i, j] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) k.box(a + i * 0.08 - 0.014, a + i * 0.08 + 0.014, b + j * 0.095 - 0.014, b + j * 0.095 + 0.014, 0.578, 0.605, '#6f7678'); });
    });
    const line = Array.from({ length: 49 }, (_, i) => -E + i * 2); for (const [y, r] of [[1.23, 0.05], [0.99, 0.034], [0.77, 0.034]]) k.tube('plain', line.map(a => [a, o(RAIL), y]), r, { col: STEEL, n: y > 1.1 ? 10 : 7, size: () => 1 });
    // heads of the parapets: concrete posts with bands and a cat's eye
    for (const a of [-E, E]) { const b = o(RAIL); k.block('plaster', a - 0.26, a + 0.26, b - 0.26, b + 0.26, 0, 1.34, { col: WHITE }); for (const y of [0.28, 0.84]) k.block('plaster', a - 0.268, a + 0.268, b - 0.268, b + 0.268, y, y + 0.28, { col: RED, sides: 'lrfb' }); k.block('cement', a - 0.31, a + 0.31, b - 0.31, b + 0.31, 1.34, 1.42, { col: GREY, sides: 'lrfbtu' }); k.lathe('plaster', a, b, 1.42, [[0.2, 0], [0.13, 0.1], [0, 0.14]], { col: WHITE, n: 12 }); k.box(a + Math.sign(a) * 0.268 - 0.012, a + Math.sign(a) * 0.268 + 0.012, b - 0.07, b + 0.07, 1.16, 1.3, '#f0b428'); }
    // lamps on pedestals in the line of the railing: tapered pole, bent arm over the carriageway, flat head
    for (const a of LAMPS) {
      const b = o(RAIL), c = '#98a0a3'; k.block('cement', a - 0.27, a + 0.27, b - 0.25, b + 0.25, STEP, 1.3, { col: CONCRETE }); k.block('cement', a - 0.31, a + 0.31, b - 0.29, b + 0.29, 1.3, 1.38, { col: GREY, sides: 'lrfbtu' });
      k.lathe('plain', a, b, 1.38, [[0.16, 0], [0.16, 0.03], [0.1, 0.05], [0.1, 0.7], [0.075, 0.74], [0.05, 5.6]], { col: c, n: 10 }); k.box(a - 0.05, a + 0.05, b - s * 0.1 - 0.012, b - s * 0.1 + 0.012, 1.62, 1.92, '#7d8588');
      k.tube('plain', [[a, b, 6.9], [a, b - s * 0.12, 7.35], [a, b - s * 0.5, 7.68], [a, b - s * 1.1, 7.84], [a, b - s * 1.9, 7.9]], 0.05, { col: c, n: 8, size: (t) => 1 - 0.25 * t });
      k.box(a - 0.15, a + 0.15, b - s * 2.55, b - s * 1.8, 7.86, 7.95, '#c9ced0'); k.block('lamp', a - 0.11, a + 0.11, b - s * 2.48, b - s * 1.95, 7.84, 7.862, { col: '#f4f1e2', sides: 'lrfbu' });
    }
  }));
  for (const a of LAMPS) both(s => k.glow(a, s * (RAIL - 2.2), h(a) + 7.8, { halo: 1.4 }));

  // ---------------------------------------------------------------- the body: side walls with arches, piers, abutments
  const X = (a, b, y) => k.X(a, b, y), wall = (a0, a1, b, s, y0, y1, z0, z1, c0, c1) => {      // piece of a side wall between a0 and a1: foot y0 … y1, top z0 … z1, colours at the foot and at the top
    const m = k.m('cement'), N = k.dir(0, s), n = [N[0], 0, N[1]], P = [X(a0, b, y0), X(a1, b, y1), X(a1, b, z1), X(a0, b, z0)], U = [[a0, y0], [a1, y1], [a1, z1], [a0, z0]].map(q => [q[0] / 4, q[1] / 4]), C = [c0, c0, c1, c1], up = s * (k.f.dx * k.f.nz - k.f.dz * k.f.nx) > 0 ? [0, 2, 1, 0, 3, 2] : [0, 1, 2, 0, 2, 3];
    const e = P[up[1]].map((x, i) => x - P[up[0]][i]), f = P[up[2]].map((x, i) => x - P[up[0]][i]), out = (e[1] * f[2] - e[2] * f[1]) * n[0] + (e[0] * f[1] - e[1] * f[0]) * n[2] > 0; for (const i of out ? up : [up[0], up[2], up[1], up[3], up[5], up[4]]) m.vert(P[i], n, U[i], C[i]);
  };
  const cuts = []; every(2, (p, q) => { if (Math.abs(p) >= 12 || Math.abs(q) > 12) cuts.push([p, q]); }); for (const s of [-1, 1]) cuts.push(s < 0 ? [-12, -BANK] : [BANK, 12]); for (const s of [-1, 1]) cuts.push(s < 0 ? [-3.9, -3.2] : [3.2, 3.9]); for (const [c, r] of ARCHES) for (let i = 0; i < 16; i++) cuts.push([c - r * Math.cos(Math.PI * i / 16), c - r * Math.cos(Math.PI * (i + 1) / 16)]);
  const base = lin(CONCRETE), shade = (t, g = 1) => [base[0] * t, base[1] * t * g, base[2] * t];
  both(s => {
    for (const [p, q] of cuts) {
      const m = (p + q) / 2, open = soffit(m) !== null, foot = (a) => (open ? soffit(a) : -0.3), top = (a) => h(a) - 0.26, t = 0.9 + hash(Math.round(p * 3), s, 8) * 0.12; if (top(p) < 0 && top(q) < 0) continue;
      if (open) wall(p, q, s * FACE, s, foot(p), foot(q), top(p), top(q), shade(t * 0.86), shade(t * 0.98));
      else { const k0 = (a) => Math.min(0.42, top(a)); wall(p, q, s * FACE, s, -0.3, -0.3, k0(p), k0(q), shade(0.4, 1.06), shade(t * 0.72, 1.03)); if (top(p) > 0.42 || top(q) > 0.42) wall(p, q, s * FACE, s, k0(p), k0(q), Math.max(k0(p), top(p)), Math.max(k0(q), top(q)), shade(t * 0.72, 1.03), shade(t)); }
    }
    // buttresses beside the openings, joints between the panels, pipes that drain the ramps with the stains under them
    for (const a of [-BANK - 0.5, BANK + 0.5]) { k.block('cement', a - 0.32, a + 0.32, s * FACE, s * (FACE + 0.14), -0.3, h(a) - 0.42, { col: GREY, sides: 'lrfb' }); k.block('cement', a - 0.38, a + 0.38, s * FACE, s * (FACE + 0.2), h(a) - 0.52, h(a) - 0.4, { col: CONCRETE, sides: 'lrfbtu' }); }
    k.near(() => { for (const a of [16, 20, 24, 28, 32]) for (const g of [-1, 1]) { const A = g * a, y = h(A) - 0.34, b = s * (FACE + 0.008); if (y > 0.2) k.box(A - 0.012, A + 0.012, Math.min(b, s * FACE), Math.max(b, s * FACE), 0, y, '#6f6b60'); }
      for (const a of [14, 18, 22, 26]) for (const g of [-1, 1]) { const A = g * a, y = Math.min(0.62, h(A) - 0.55); k.tube('plain', [[A, s * (FACE - 0.05), y], [A, s * (FACE + 0.12), y - 0.02]], 0.05, { col: '#6e7678', n: 8, size: () => 1 }); k.sheet(k.m('plain'), [A - 0.035, s * (FACE + 0.006)], [A + 0.035, s * (FACE + 0.006)], 0.02, y - 0.04, [0, s], null, '#5f5c50'); } });
    // a ring of concrete round each opening
    for (const [c, r] of ARCHES) k.sweep('cement', Array.from({ length: 17 }, (_, i) => { const a = c - r * Math.cos(Math.PI * i / 16); return [a, s * FACE, soffit(a)]; }), 0.14, 0.2, { col: '#c9c5b8' });
  });
  for (const [c, r] of ARCHES) k.m('cement').grid((s, t) => { const a = c - r * Math.cos(Math.PI * s); return X(a, FACE * (2 * t - 1), soffit(a)); }, 16, 6, { face: [0, -1, 0], col: (s, t) => shade(0.42 + 0.3 * Math.abs(2 * t - 1) ** 3), uv: (s, t) => [s * 1.7, t * 5.4] });
  both(g => {
    const a = g * 3.55; k.block('cement', a - 0.35, a + 0.35, -FACE, FACE, -0.4, SPRING, { col: '#8f8b7e', sides: 'lr' }); k.block('cement', a - 0.47, a + 0.47, -FACE - 0.1, FACE + 0.1, SPRING - 0.2, SPRING + 0.02, { col: '#b3afa2', sides: 'lrfbtu' });      // pier with its cross beam
    k.block('cement', a - 0.36, a + 0.36, -FACE - 0.01, FACE + 0.01, -0.1, 0.24, { col: '#5d5b4c', sides: 'lrfb' }); both(s => { k.lathe('cement', a, s * FACE, -0.4, [[0.42, 0], [0.42, 1], [0.12, 1.2], [0, 1.22]], { col: GREY, n: 16 }); k.lathe('cement', a, s * FACE, -0.1, [[0.43, 0], [0.43, 0.33]], { col: '#5d5b4c', n: 16 }); });      // rounded noses, wet up to a hand's breadth over the water
    k.block('cement', g * BANK, g * (BANK + 0.3), -FACE, FACE, -0.4, SPRING, { col: '#8f8b7e', sides: g > 0 ? 'l' : 'r' }); k.block('cement', g * (BANK - 0.015), g * BANK, -FACE, FACE, -0.4, 0.3, { col: '#5d5b4c', sides: g > 0 ? 'lt' : 'rt' });
  });
  // walls of rubble that hold the banks beside the abutments, with a coping, boulders at their foot
  for (const [g, s, e] of [[1, 1, 13.4], [1, -1, 13.4], [-1, 1, 8.5], [-1, -1, 8.7]]) {
    const A = [g * (BANK + 0.55), s * (FACE + 0.1)], B = [g * e, s * (FACE + 5.6)], l = Math.hypot(B[0] - A[0], B[1] - A[1]), d = [(B[0] - A[0]) / l, (B[1] - A[1]) / l], K = k.sub(...A, ...d), w = K.dir(0, 1), m = k.dir(-g, 0), n = w[0] * m[0] + w[1] * m[1] > 0 ? 1 : -1, y = (t) => 1.25 - 0.95 * t;
    K.panel('cement', [0, n * 0.2], [l, n * 0.2], [0, n], [[0, -0.3], [l, -0.3], [l, y(1)], [0, y(0)]], { t: 0.4, col: '#8d897c' }); for (const q of [1, -1]) for (let i = 0; i < 3; i++) K.sheet(K.S.pat, [l * i / 3, q * 0.206], [l * (i + 1) / 3, q * 0.206], -0.1, y(i / 3) - 0.02, [0, q], patUV(PAT.stone), '#d4cfc0', -0.1, y((i + 1) / 3) - 0.02); K.sweep('cement', [[-0.05, 0, y(0) - 0.01], [l + 0.06, 0, y(1) - 0.01]], 0.5, 0.09, { col: CONCRETE }); K.wall(0, l, -0.27, 0.27, -1, 1.6);
    k.near(() => { for (let i = 0; i < 11; i++) { const t = (i + 0.4) / 11, r = 0.13 + hash(i, g * 3 + s, 12) * 0.17; K.blob('plain', t * l, n * (0.45 + hash(i, g + s * 5, 13) * 0.5), 0.05 + r * 0.2, [r * 1.25, r * 0.7, r], { col: hash(i, g, s) < 0.5 ? '#6c675a' : '#7d7768', n: 9, k: 6 }); } });
  }

  // ---------------------------------------------------------------- where the ramps meet the street: asphalt, kerb, pavement
  for (const g of [-1, 1]) {
    const R = (a0, a1, b0, b1) => [[g * a0, b0], [g * a1, b0], [g * a1, b1], [g * a0, b1]]; k.ground('asphalt', R(E - 0.1, 50.6, -ROAD - 0.2, ROAD + 0.2), 0.0332); both(s => { k.block('stone', g * E, g * 50.4, s * ROAD, s * (ROAD + 0.22), 0, 0.05, { col: '#d9d5c8' }); paint((a) => lane(s, a) - s * 4.1, 0.13, Math.min(g * E, g * 50.1), Math.max(g * E, g * 50.1), LINE, 0.042); });
  }
  for (const r of [[-50.4, -E, -WALK - 0.4, -ROAD - 0.2], [-50.4, -E, ROAD + 0.2, WALK + 0.4], [E, 50.4, -WALK - 0.4, -ROAD - 0.2], [E, 50.4, ROAD + 0.2, WALK + 0.4]]) k.ground('pave', [[r[0], r[2]], [r[1], r[2]], [r[1], r[3]], [r[0], r[3]]], 0.0332, [1, 0.98, 0.95]);

  // ---------------------------------------------------------------- the railing goes on along the edge of the pavement up to the first houses
  const rail = (path) => path.slice(1).forEach((B, i) => {
    const A = path[i], L = Math.hypot(B[0] - A[0], B[1] - A[1]), K = k.sub(...A, (B[0] - A[0]) / L, (B[1] - A[1]) / L), n = Math.max(1, Math.round(L / 2)), w = L / n; K.wall(-0.3, L + 0.3, -0.42, 0.42, -1, 2);
    for (let j = 0; j < n; j++) {
      const a = (j + 0.5) * w, c = lin((i + j) % 2 ? WHITE : RED).map(x => x * (0.9 + hash(j, L, 6) * 0.14)); K.block('plaster', j * w, (j + 1) * w, -0.16, 0.16, 0, 0.38, { col: c, sides: 'lrfb' }); K.block('plaster', j * w, (j + 1) * w, -0.18, 0.18, 0.38, 0.43, { col: '#b9b4a6', sides: 'lrfbt' });
      for (const b of [-0.065, 0.065]) K.box(a - 0.05, a + 0.05, b - 0.01, b + 0.01, 0.43, 1.17, POST); K.box(a - 0.012, a + 0.012, -0.06, 0.06, 0.43, 1.15, POST); K.box(a - 0.06, a + 0.06, -0.085, 0.085, 1.17, 1.19, STEEL);
    }
    for (const [y, r] of [[1.1, 0.05], [0.86, 0.034], [0.64, 0.034]]) K.tube('plain', [[0, 0, y], [L, 0, y]], r, { col: STEEL, n: 8, size: () => 1 }); for (const a of [0, L]) K.lathe('plain', a, 0, 0.4, [[0.06, 0], [0.06, 0.78], [0, 0.8]], { col: POST, n: 8 });
  });
  rail([[-E, -RAIL], [-49.9, -RAIL]]); rail([[-43.2, RAIL + 0.6], [-43.2, 25.2]]); rail([[E, -RAIL], [64.9, -RAIL]]); rail([[E, RAIL], [58.6, 17.6]]);

  // ---------------------------------------------------------------- the wall of the first shop on the north bank looks at the bridge: a red upright board, a very big blue one with a yellow oval and lines of words (pho-chua-thong-2.mjs: house at s 812.4, e −18)
  { const a = 59.12, K = k.sub(a, 0, 0, 1), N = K.dir(0, 1)[0] * k.dir(-1, 0)[0] + K.dir(0, 1)[1] * k.dir(-1, 0)[1] > 0 ? 1 : -1, q = (b0, b1, y0, y1, c, o) => K.sheet(K.m('plain'), [b0, N * o], [b1, N * o], y0, y1, [0, N], null, c), F = K.m('plain');
    k.box(59.16, 59.95, 17.5, 17.9, 2.9, 7.3, '#c8262a'); K.box(18.25, 25.75, Math.min(0, N * 0.06), Math.max(0, N * 0.06), 1.2, 6.4, '#1f6fae'); q(18.35, 25.65, 1.3, 1.65, '#b9c23a', 0.07);
    const n = K.dir(0, N); for (let i = 0; i < 20; i++) { const t = (j) => [20.1 + Math.cos(j * Math.PI / 10) * 1.6, 4.2 + Math.sin(j * Math.PI / 10) * 1.6], A = t(i), B = t(i + 1); F.tri(K.X(20.1, N * 0.08, 4.2), K.X(A[0], N * 0.08, A[1]), K.X(B[0], N * 0.08, B[1]), [0, 0], [1, 0], [0, 1], lin(i % 20 < 10 ? '#f0c22c' : '#f6efe0'), [n[0], 0, n[1]]); } q(18.9, 21.3, 3.7, 4.3, '#c8262a', 0.09);
    for (let i = 0; i < 4; i++) K.text([21.9, N * 0.075], [25.5, N * 0.075], 5.45 - i * 0.95, 6.1 - i * 0.95, [0, N], i);
    K.box(26.4, 29.9, Math.min(0, N * 0.06), Math.max(0, N * 0.06), 0.8, 3.1, '#c9bc90'); }

  // ---------------------------------------------------------------- where one stands, what one bumps into
  { const R = k.sub(0, 0, 0, 1, true); every(2, (p, q) => { R.ramp(-ROAD - 0.1, ROAD + 0.1, p, q, h(p), h(q)); both(s => R.ramp(s * (ROAD + 0.1), s * (WALK + 0.9), p, q, h(p) + STEP * step(p), h(q) + STEP * step(q))); }); }
  every(4, (p, q) => {
    const lo = Math.min(h(p), h(q)), hi = Math.max(h(p), h(q)); both(s => k.wall(p, q, s * (RAIL - 0.44), s * (RAIL + 0.5), -1, hi + STEP + 1.95)); const m = MED * strip((p + q) / 2) - 0.02; k.wall(p, q, -m, m, 0, hi + 1.6);      // railings (thicker than they look: a car must not lean out over them) and planted strip
    if (lo > 0.55) k.wall(p, q, -FACE, FACE, -1, lo - 0.15);      // the body: closed from below, always lower than the feet of whoever is on top
  });
  both(g => { const m = MED * strip(g * 49) - 0.02; k.wall(g * E, g * 50.6, -m, m, 0, 1.6); });
}
