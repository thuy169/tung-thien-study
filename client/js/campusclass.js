// Details of the class blocks, called by buildings.js for every bay on every floor (dressBay) and by the rooms of world.js (dressClass …):
// tiled wall foot, folded-back door leaves, air louvres, lamps, slab bands, rainwater pipes, paving round the house; in the class the
// framed board, slogan, papers, curtains, cleaning corner. Only what can be seen gets faces (nothing towards the wall), and only the
// materials that a class block uses anyway plus one painted sheet (campussheets.js).
import * as THREE from 'three';
import { Frame, floorY } from './kit.js';
import { plate, streaked } from './campussheets.js';
import { softBox, ringMould, runMould, quads, wallRim, tubeLamp } from './campuskit.js';
import { rods } from './campusgate.js';

const SLAB = 0.3, dist = (P, Q) => Math.hypot(Q[0] - P[0], Q[1] - P[1]);

/** Bar lying on a wall between A and B (points on the wall's face, n = its outward normal): front and top, or front and underside. */
const bar = (A, B, n, y0, y1, d, tile = 1, under = false) => {
  const P = (Q, o, y) => [Q[0] + n[0] * o, y, Q[1] + n[1] * o], h = under ? y0 : y1; return [[[P(A, d, y0), P(B, d, y0), P(B, d, y1), P(A, d, y1)], [n[0], 0, n[1]], tile], [[P(A, d, h), P(B, d, h), P(B, 0, h), P(A, 0, h)], [0, under ? -1 : 1, 0], tile]];
};
/** Parapet along a curve as one mitred band (boxes gape at every joint); colliders as World.parapet makes them. */
export function bentParapet(W, pts, y, h, rail = false) {
  for (let i = 1; i < pts.length; i++) W.parapet(pts[i - 1], pts[i], y, h, false, null);
  for (const [mat, t, y0, y1, tile] of [[W.M.white, 0.08, y, y + h, 2], [W.M.steel, 0.04, y + h, y + h + 0.05, 1]]) if (rail || mat !== W.M.steel) W.b.add(mat, runMould(pts, [[-t, y0], [t, y0], [t, y1], [-t, y1], [-t, y0]], { tile, caps: true }));
}
/** Edge beam of a corridor slab (y = its top), 10 cm deeper than the ceiling: outside, underside and the side towards the corridor. */
export const edgeBeam = (W, A, B, n, y) => W.b.add(W.M.white, quads(beam(A, B, n, y)));
const beam = (A, B, n, y) => {
  const P = (Q, o, h) => [Q[0] + n[0] * o, h, Q[1] + n[1] * o], y0 = y - SLAB - 0.1, e = -0.1; return [bar(A, B, n, y0, y + 0.05, 0.125, 2)[0], [[P(A, 0.125, y0), P(B, 0.125, y0), P(B, e, y0), P(A, e, y0)], [0, -1, 0], 2], [[P(A, e, y0), P(B, e, y0), P(B, e, y - SLAB), P(A, e, y - SLAB)], [-n[0], 0, -n[1]], 2]];
};
/** The parts of 0…L that the gaps [from, to] leave over. */
const rest = (L, gaps) => { const out = []; let a = 0; for (const [p, q] of gaps.sort((x, y) => x[0] - y[0])) { if (p > a + 0.02) out.push([a, p]); a = Math.max(a, q); } if (L > a + 0.02) out.push([a, L]); return out; };

/** Outside of a parapet: rain streaks. P Q = its centre line, n = outward normal. */
export function weather(W, P, Q, n, y0, y1, from) { const o = 0.0835, L = dist(P, Q); if (L > 0.05) W.b.add(W.M.sheets, streaked([P[0] + n[0] * o, P[1] + n[1] * o], [Q[0] + n[0] * o, Q[1] + n[1] * o], n, y0, y1, from)); }
/** Paving round the rounded end of a block: pts = the edge of the building, P = its centre. */
export function footCap(W, pts, P, w, h) { const out = pts.map(([x, z]) => { const l = Math.hypot(x - P[0], z - P[1]); return [x + (x - P[0]) / l * w, z + (z - P[1]) / l * w]; }); for (let i = 0; i + 1 < pts.length; i++) paving(W, pts[i], pts[i + 1], out[i + 1], out[i], h); }
function paving(W, P0, P1, Q1, Q0, h, start, end) {      // only the top and the outer side are ever seen
  const l = dist(Q0, Q1) || 1, m = [Q0[0] + Q1[0] - P0[0] - P1[0], Q0[1] + Q1[1] - P0[1] - P1[1]], s = Math.sign(-(Q1[1] - Q0[1]) * m[0] + (Q1[0] - Q0[0]) * m[1]), up = ([x, z], y) => [x, y, z], side = (A, B, n) => [[up(A, 0), up(B, 0), up(B, h), up(A, h)], n, 1.5], d = [(Q1[0] - Q0[0]) / l, (Q1[1] - Q0[1]) / l];
  W.b.add(W.M.stair, quads([[[up(P0, h), up(P1, h), up(Q1, h), up(Q0, h)], [0, 1, 0], 1.5], side(Q0, Q1, [-d[1] * s, 0, d[0] * s]), ...(start ? [side(P0, Q0, [-d[0], 0, -d[1]])] : []), ...(end ? [side(P1, Q1, [d[0], 0, d[1]])] : [])])); W.fl.poly([P0, P1, Q1, Q0], h);
}

/** String course where a slab ends in an outer wall (y = top of the slab, n = outwards): the slab reaches only to the middle of the wall, this closes the joint in front
 *  of it. e0, e1 = how far it runs on beyond P and Q. */
export function course(W, P, Q, n, y, e0 = 0, e1 = 0) {
  const l = dist(P, Q); if (l < 0.05) return; const u = [(Q[0] - P[0]) / l, (Q[1] - P[1]) / l], d = 0.135, y0 = y - SLAB - 0.04, y1 = y + 0.04, p = (a, o, h) => [P[0] + u[0] * a + n[0] * o, h, P[1] + u[1] * a + n[1] * o], a = -e0, b = l + e1;
  W.b.add(W.M.white, quads([[[p(a, d, y0), p(b, d, y0), p(b, d, y1), p(a, d, y1)], [n[0], 0, n[1]], 2], [[p(a, d, y0), p(b, d, y0), p(b, 0, y0), p(a, 0, y0)], [0, -1, 0], 2], [[p(a, d, y1), p(b, d, y1), p(b, 0, y1), p(a, 0, y1)], [0, 1, 0], 2]]));
}
/** Inside of a stairwell: behind the first 1.6 m there is no slab, so a band closes the joint between the walls of two storeys. way = [S0, B0, B1, S1], y = top of the slab. */
export function wellBand(W, way, mats, y) {
  const c = [0, 1].map(i => way.reduce((s, p) => s + p[i], 0) / way.length);
  for (let i = 0; i + 1 < way.length; i++) { const P = way[i], Q = way[i + 1], l = dist(P, Q), n = [(Q[1] - P[1]) / l, (P[0] - Q[0]) / l], s = Math.sign((c[0] - P[0]) * n[0] + (c[1] - P[1]) * n[1]); W.b.add(mats[i], quads([bar(P, Q, [n[0] * s, n[1] * s], y - SLAB - 0.02, y + 0.02, 0.107, 2)[0]])); }
}
/** Steel railing at the open edge of a stairwell. */
export function railing(W, P, Q, y, h) {
  const M = W.M, b = W.b, n = Math.max(2, Math.round(dist(P, Q) / 0.12)); b.span(M.steel, P, Q, y + h - 0.02, y + h + 0.03, 0.06, { tile: 1 }); b.span(M.steel, P, Q, y + 0.1, y + 0.13, 0.03, { tile: 1 });
  b.add(M.steel, rods(Array.from({ length: n + 1 }, (_, i) => [P[0] + (Q[0] - P[0]) * i / n, P[1] + (Q[1] - P[1]) * i / n]), [[0.008, y], [0.008, y + h]]));
}

/** One bay on one floor. C0 C1 = corridor edge, W0 W1 = corridor wall, B0 B1 = back wall, E0 E1 / G0 G1 = 0.7 m outside of the two edges; doors = openings of the corridor wall. */
export function dressBay(W, { k, F, y, top, t, C0, C1, W0, W1, B0, B1, E0, E1, G0, G1, f, bay, open, foot, doors, back, hole = null, bands = false }) {
  const M = W.M, b = W.b, L = dist(W0, W1), ux = (W1[0] - W0[0]) / L, uz = (W1[1] - W0[1]) / L, n = [-f.nx, -f.nz], ry = f.planeRy(0, -1), P = (a, o = 0) => [W0[0] + ux * a + n[0] * (0.1 + o), W0[1] + uz * a + n[1] * (0.1 + o)], put = (g, a, h, o = 0) => { const [x, z] = P(a, o); b.geo(M.sheets, g, [x, h, z], [0, ry, 0]); };
  if (foot && k === 0) for (const [P0, P1, Q1, Q0] of [open ? [] : [C0, C1, E1, E0], [B0, B1, G1, G0]]) if (P0) paving(W, P0, P1, Q1, Q0, foot, !bay.prev, !bay.next);      // paving round the house
  { const bn = [f.nx, f.nz], l = dist(B0, B1), at = (a) => [B0[0] + (B1[0] - B0[0]) / l * a + bn[0] * 0.1, B0[1] + (B1[1] - B0[1]) / l * a + bn[1] * 0.1], s = back.filter(o => o.y0 > y + 0.05).flatMap(o => bar(at(o.a0 - 0.07), at(o.a1 + 0.07), bn, o.y0 - 0.06, o.y0 - 0.005, 0.07, 1, k > 0)); if (s.length) b.add(M.white, quads(s)); }      // window sills
  if (!open) {
    if (k > 0) { b.add(M.white, quads([...beam(C0, C1, n, y), ...bar(C0, C1, [f.nx, f.nz], y, y + 0.05, 0.125, 2)])); const l = dist(C0, C1), A = (a) => [C0[0] + (C1[0] - C0[0]) / l * a, C0[1] + (C1[1] - C0[1]) / l * a]; for (const [p, q] of hole ? [[0, hole[0]], [hole[1], l]] : [[0, l]]) weather(W, A(p), A(q), n, y + 0.05, y + 1.05, bay.index * 3.1 + k * 1.7); }      // (gives the parapets a shadow line)
    else if (!bands) b.box(M.stair, 0.54, 0.52, 0.54, C0[0], 0.26, C0[1], { ry: f.ry, tile: 1.5 });      // foot of the column
    if (k === 0 && bay.index % 2 === 0 && !bands) {      // rainwater pipe beside every second column, roof to ground
      const [x, z] = [C0[0] + f.dx * 0.3 + n[0] * 0.19, C0[1] + f.dz * 0.3 + n[1] * 0.19], h = floorY(F) + 0.2; b.geo(M.frame, new THREE.CylinderGeometry(0.052, 0.052, h, 8, 1, true), [x, h / 2 + 0.12, z]); b.box(M.frame, 0.15, 0.22, 0.17, x, h + 0.1, z, { ry: f.ry }); b.box(M.frame, 0.12, 0.07, 0.24, x + n[0] * 0.06, 0.14, z + n[1] * 0.06, { ry: f.ry }); for (let i = 0; i < 2; i++) b.box(M.steel, 0.13, 0.03, 0.12, x, floorY(i) + 1.9, z, { ry: f.ry });
    }
  }
  if (t !== 'joint') { const [x, z] = f.p((bay.u0 + bay.u1) / 2, 1.2); b.box(M.tube, 0.62, 0.05, 0.2, x, top - 0.025, z, { ry: f.ry, tile: 0 }); }
  if (t === 'stair' || t === 'joint') return;
  const cut = doors.filter(o => o.y0 < y + 0.05).map(o => [o.a0, o.a1]), band = rest(L, cut.map(([p, q]) => [p, q])).flatMap(([p, q]) => bar(P(p), P(q), n, y, y + 1.15, 0.014, 0.8)); b.add(M.floor, quads(band));      // tiled foot of the corridor wall
  for (const [p, q] of cut) {
    const w = Math.min(0.88, (q - p) / 2 - 0.015), wide = q - p > 1.4; for (const s of [-1, 1]) put(plate('door', w, 2.18, 0.036, s < 0), s < 0 ? p - w / 2 - 0.03 : q + w / 2 + 0.03, y + 1.11, 0.016);      // both leaves folded back against the wall
    if (!wide) for (const inside of [0, 1]) { const g = plate('louvre', 0.94, 0.38, 0.012), [x, z] = inside ? [P((p + q) / 2)[0] - n[0] * 0.2, P((p + q) / 2)[1] - n[1] * 0.2] : P((p + q) / 2); b.geo(M.sheets, g, [x, y + 2.52, z], [0, ry + inside * Math.PI, 0]); }
  }
  if (t === 'wc') { put(plate('electric', 0.4, 0.55, 0.14), 0.36, y + 1.65); put(plate('hose', 0.5, 0.7, 0.16), L - 0.36, y + 1.2); if (k === 0 && !open) waterPlace(W, C0, C1, f, y); }
  else if (cut.length === 2) { const last = Math.max(1.6, ...doors.filter(o => o.y0 > y + 0.05).map(o => o.a1)), a = (last + L - 2.15) / 2; if (L - 2.15 - last > 1.55 && last > 2) put(plate('notice', 1.4, 0.9, 0.035), a, y + 1.85); }
}

/** Stainless trough with four taps at the open edge of the corridor, or (canteen) against a wall whose inner face is C0–C1. */
export function waterPlace(W, C0, C1, f, y, { label = ['Nước uống', 'Mời các bạn học sinh'], foot = W.M.stair } = {}) {
  const M = W.M, b = W.b, x = (C0[0] + C1[0]) / 2 + f.nx * 0.25, z = (C0[1] + C1[1]) / 2 + f.nz * 0.25, ry = f.ry, at = (mat, g, u, h, v) => b.geo(mat, g, [x + f.dx * u + f.nx * v, h, z + f.dz * u + f.nz * v], [0, ry, 0]);
  at(M.steel, ringMould(0.85, 0.23, [[-0.03, 0.62], [0, 0.72], [0, 0.88], [-0.03, 0.89], [-0.05, 0.74]], 1), 0, y, 0); at(M.steel, new THREE.BoxGeometry(1.62, 0.02, 0.38), 0, y + 0.74, 0); for (const u of [-0.62, 0.62]) at(foot, new THREE.BoxGeometry(0.16, 0.64, 0.34), u, y + 0.32, 0);
  at(M.steel, softBox(1.7, 0.42, 0.04, 0.012), 0, y + 1.06, -0.23); for (const u of [-0.6, -0.2, 0.2, 0.6]) { at(M.steel, new THREE.BoxGeometry(0.03, 0.03, 0.13), u, y + 1.1, -0.15); at(M.steel, new THREE.BoxGeometry(0.03, 0.07, 0.03), u, y + 1.06, -0.1); }
  W.coll.add(x, z, 0.85, 0.25, f.dx, f.dz, y, y + 1.2); const [lx, lz] = [x - f.nx * 0.2, z - f.nz * 0.2]; if (label) W.addLabel(...label, lx, y + 1.42, lz, f.planeRy(0, 1), 0.8, 0.25);
}

/** The frame of a party wall that does not stand square to the corridor (at the bends): same directions as f, but its u = at line is the wall P–Q. */
export function wallFrame(f, P, Q, at) {
  const s = Math.sign(f.dx * f.nz - f.dz * f.nx) || 1, l = dist(P, Q), nx = (Q[0] - P[0]) / l, nz = (Q[1] - P[1]) / l, g = new Frame(P[0], P[1], s * nz, -s * nx, s); g.ox -= g.dx * at; g.oz -= g.dz * at; return g;
}

/** Curtains drawn aside at the windows of the back wall (B0 → B1), one gathered width per window, with its rod. */
export function curtains(W, B0, B1, f, y, windows) {
  const L = dist(B0, B1), d = [(B1[0] - B0[0]) / L, (B1[1] - B0[1]) / L], n = [-f.nx, -f.nz], P = (a, o, h) => [B0[0] + d[0] * a + n[0] * (0.1 + o), h, B0[1] + d[1] * a + n[1] * (0.1 + o)], cloth = [], rail = [];
  windows.forEach((o, i) => {
    const w = o.a1 - o.a0, s = i % 2 ? -1 : 1, e = i % 2 ? o.a1 + 0.1 : o.a0 - 0.1, y0 = Math.max(y + 0.1, o.y0 - 0.18), y1 = o.y1 + 0.1, st = Math.min(0.42, w * 0.34) / 3; rail.push(...bar([P(o.a0 - 0.14, 0, 0)[0], P(o.a0 - 0.14, 0, 0)[2]], [P(o.a1 + 0.14, 0, 0)[0], P(o.a1 + 0.14, 0, 0)[2]], n, y1 - 0.01, y1 + 0.02, 0.09, 1));
    for (let j = 0; j < 3; j++) { const A = e + s * st * j, B = A + s * st, p = j % 2 ? 0.1 : 0.04, q = j % 2 ? 0.04 : 0.1, c = [P(A, p, y0), P(B, q, y0), P(B, q, y1), P(A, p, y1)], m = [d[0] * (p - q) * s + n[0] * st, 0, d[1] * (p - q) * s + n[1] * st], l = Math.hypot(m[0], m[2]); cloth.push([c, m.map(v => v / l), 1]); }      // (lightBlue is drawn on both sides)
  });
  W.b.add(W.M.lightBlue, quads(cloth)); W.b.add(W.M.steel, quads(rail));
}

/** Class board wall in the frame of that wall: aluminium frame and lamp for the board, an empty picture frame over the slogan, papers. bv = middle of the board. */
export function dressBoard(W, f, bv, y, top, papers = true) {
  const M = W.M, b = W.b, A = (v) => f.p(0.1, v); { const [x, z] = A(bv); b.geo(M.frame, wallRim(3.4, 1.15, 0.05, 0.045), [x, y + 1.55, z], [0, f.planeRy(1, 0), 0]); }
  const ry = f.planeRy(1, 0), put = (g, v, h) => { const [x, z] = A(v); b.geo(M.sheets, g, [x, h, z], [0, ry, 0]); };
  put(plate('blank', 0.4, 0.52, 0.03), bv, y + 2.89); if (papers) { put(plate('five', 0.6, 0.84, 0.012), 0.74, y + 1.72); put(plate('plan', 0.52, 0.365, 0.012), 7.12, y + 1.6); }
  { const [x, z] = f.p(0.75, bv); const [a, t] = tubeLamp(2.4), r = [0, f.planeRy(1, 0), 0]; b.geo(M.white, a, [x, top - 0.06, z], r); b.geo(M.tube, t, [x, top - 0.06, z], r); }      // lamp for the board, close to the ceiling: it hides nothing
}
/** Back wall (frame of that wall, u = uL): rules and timetable, clock; broom, bin and dustpan in the corner by the door. */
export function dressBack(W, f, uL, vL, y, cork) {
  const M = W.M, b = W.b, ry = f.planeRy(-1, 0), put = (g, v, h) => { const [x, z] = f.p(uL - 0.1, v); b.geo(M.sheets, g, [x, h, z], [0, ry, 0]); };
  put(plate('rules', 0.6, 0.84, 0.012), cork - 1.62, y + 1.8); put(plate('timetable', 0.84, 0.59, 0.012), cork - 1.62, y + 1.02); put(plate('clock', 0.34, 0.34, 0.04), cork, y + 2.82);
  const at = (mat, g, u, h, v, rx = 0, rz = 0) => { const [x, z] = f.p(uL - u, v); b.geo(mat, g, [x, h, z], [rx, f.ry, rz]); };      // (local x = towards the wall)
  at(M.lightBlue, new THREE.CylinderGeometry(0.15, 0.11, 0.34, 9, 1, true), 0.34, y + 0.17, 0.42); at(M.black, new THREE.CircleGeometry(0.13, 9).rotateX(-Math.PI / 2), 0.34, y + 0.24, 0.42);
  for (const [v, a] of [[0.66, 0.09], [0.78, 0.13]]) { at(M.woodDark, rods([[0, 0]], [[0.011, 0.3], [0.011, 1.35]]), 0.24, y, v, 0, -a); at(M.corrFloor, rods([[0, 0]], [[0.075, 0.02], [0.03, 0.34]]), 0.24, y, v, 0, -a); }
}
/** Foot board along the four walls of a room (or tiles, h metres high); gaps = doors of the corridor wall. */
export function skirting(W, f, uL, vL, y, doors, h = 0.12, mat = W.M.stair, tile = 1) {
  const w0 = f.w0 || f, w1 = f.w1 || f, q = [], line = (A, B, n) => q.push(bar(A, B, n, y, y + h, 0.014, tile)[0]); for (const [p, r] of rest(uL - 0.2, doors.map(o => [o.a0 - 0.1, o.a1 - 0.1]))) line(f.p(p + 0.1, 0.1), f.p(r + 0.1, 0.1), [f.nx, f.nz]);
  line(f.p(0.1, vL - 0.1), f.p(uL - 0.1, vL - 0.1), [-f.nx, -f.nz]); line(w0.p(0.1, 0.1), w0.p(0.1, vL - 0.1), [w0.dx, w0.dz]); line(w1.p(uL - 0.1, 0.1), w1.p(uL - 0.1, vL - 0.1), [-w1.dx, -w1.dz]); W.b.add(mat, quads(q));
}

/** Where the map's jumps into the special rooms land: a free spot at the back of the room, in an aisle, from where the board is seen.
 *  In the sick room one stands inside the first door and looks across the room: beds, cupboard, eye chart. */
export function roomLandings(W) {
  for (const p of W.roomPlaces || []) {
    const { f, uL, vL, y, t } = p, C = W.coll, side = t === 'medical', free = (x, z) => !C.pointBlocked(x, y + 1.0, z, 0.36) && !C.pointBlocked(x, y + 0.4, z, 0.36) && Math.abs(W.heightAt(x, z, y + 0.3) - y) < 0.05;
    const [ax, az] = side ? f.p(uL - 1.5, vL - 2.9) : f.p(0.6, vL / 2 - 0.3), sees = (x, z) => { for (let i = 1; i < 18; i++) if (C.pointBlocked(x + (ax - x) * i / 18, y + 1.5, z + (az - z) * i / 18, 0.04)) return false; return true; };
    let best = null, score = 0;
    for (const [q0, q1] of [[0.9, 2.7], [2.7, 9]]) for (const d of [0, 0.25, 0.6, 1.15, 1.75, 2.1, 2.6]) for (const s of d ? [1, -1] : [1]) for (let q = q0; q < q1 && score < 2; q += 0.3) {
      if (!side && uL - q < 1.7) break; const [x, z] = side ? f.p(1.3 + d, q + 0.2) : f.p(uL - q, vL / 2 + s * d); if (!free(x, z)) continue; const m = sees(x, z) ? 2 : 1; if (m > score) { score = m; best = [x, z]; }
    }
    if (best) { p.x = best[0]; p.z = best[1]; p.yaw = side ? Math.atan2(best[0] - ax, best[1] - az) : f.yaw(-1, 0); } delete p.f; delete p.t;
  }
}
