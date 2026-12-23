// Procedural multi-storey school buildings following the "Tổng mặt bằng":
// a wing is a centreline polyline; corridor (open balcony) on one side, rooms on the other.
// Every bay on every floor gets a slab, walls with doors/windows, a function (room type) and furniture.
import { FH, floorY, Frame } from './kit.js';
import { dressBay, weather, footCap, wallFrame, course, wellBand, edgeBeam, bentParapet } from './campusclass.js';
import { without, quads } from './campuskit.js';
import * as THREE from 'three';

const SLAB = 0.3, FOOT = [0.7, 0.14];      // paving round the houses: width, height

export function buildWing(W, spec) {
  const { path, D, cw, s, floors: F } = spec;
  const n = path.length;
  const segs = [], lobby = (t) => t === 'joint' || t === 'gallery';      // joint: open to the corridor (bends, landings); gallery: open all round, the end of a corridor that turns the corner
  for (let i = 0; i < n - 1; i++) {
    const A = path[i], B = path[i + 1];
    const dx = B[0] - A[0], dz = B[1] - A[1], L = Math.hypot(dx, dz);
    const f0 = new Frame(A[0], A[1], dx, dz, s);
    const fv = new Frame(A[0] - (D / 2) * f0.nx, A[1] - (D / 2) * f0.nz, dx, dz, s); // v measured from corridor edge
    segs.push({ A, B, L, fv });
  }
  const off = (i, v) => {
    const o = v - D / 2, P = path[i];
    if (i === 0) { const f = segs[0].fv; return [P[0] + o * f.nx, P[1] + o * f.nz]; }
    if (i === n - 1) { const f = segs[n - 2].fv; return [P[0] + o * f.nx, P[1] + o * f.nz]; }
    const a = segs[i - 1].fv, b = segs[i].fv;
    const k = o / (1 + a.nx * b.nx + a.nz * b.nz);
    return [P[0] + (a.nx + b.nx) * k, P[1] + (a.nz + b.nz) * k];
  };
  // bays
  const bays = [];
  segs.forEach((sg, i) => {
    let u = 0;
    for (const b of spec.bays(i, sg.L)) { bays.push({ ...b, seg: i, u0: u, u1: u + b.len }); u += b.len; }
  });
  let ri = 0;
  bays.forEach((b, i) => { b.prev = bays[i - 1]; b.next = bays[i + 1]; b.index = i; if (b.type === 'room') b.roomIndex = ri++; });
  const corner = (b, u, v) => {
    const sg = segs[b.seg];
    if (u <= 1e-6) return off(b.seg, v);
    if (u >= sg.L - 1e-6) return off(b.seg + 1, v);
    return sg.fv.p(u, v);
  };
  const outline = { corr: [], back: [] };

  for (let k = 0; k <= F; k++) {
    const y = floorY(k);
    const roof = k === F;
    for (const b of bays) {
      const sg = segs[b.seg];
      const C0 = corner(b, b.u0, 0), C1 = corner(b, b.u1, 0), W0 = corner(b, b.u0, cw), W1 = corner(b, b.u1, cw);
      const B0 = corner(b, b.u0, D), B1 = corner(b, b.u1, D);
      if (k === 0) { outline.corr.push(C0, C1); outline.back.push(B0, B1); }
      const room = roof ? { type: 'roof' } : spec.room(k, b);
      const skip = !roof && spec.skipSlab && spec.skipSlab(k, b, room);
      const nextSkip = !roof && spec.skipSlab && k + 1 < F && spec.skipSlab(k + 1, b, spec.room(k + 1, b));
      const wallTop = floorY(k + 1) - (nextSkip ? 0 : SLAB);
      // ---- slabs + walkable floors
      if (!skip) {
        W.slab([C0, C1, W1, W0], k, { roof, corridor: true });
        if (b.type === 'stair' && k > 0 && !roof) {
          const S0 = corner(b, b.u0, cw + 1.6), S1 = corner(b, b.u1, cw + 1.6);
          W.slab([W0, W1, S1, S0], k, {}); wellBand(W, [S0, B0, B1, S1], [b.prev ? W.M.wall : W.M.ext, W.M.ext, b.next ? W.M.wall : W.M.ext], y);
        } else W.slab([W0, W1, B1, B0], k, { roof, mat: room.floorMat });
      }
      if (k > 0) {      // outer walls: a string course hides the joint at the slab
        const { dx, dz, nx, nz } = sg.fv, first = !b.prev && spec.capStart !== 'round', last = !b.next && spec.capEnd !== 'round', bend = (o) => (o && o.seg !== b.seg ? 0.016 : 0);
        if (b.type !== 'gallery' || roof) course(W, B0, B1, [nx, nz], y, first ? 0.135 : bend(b.prev), last && !spec.openEnd ? 0.135 : bend(b.next)); if (first && b.type !== 'gallery') course(W, W0, B0, [-dx, -dz], y); if (last && !spec.openEnd) course(W, W1, B1, [dx, dz], y);
      }
      if (roof) {
        for (const [P, Q] of [...(!b.prev && spec.capStart !== 'round' ? [[C0, B0]] : []), ...(!b.next && spec.capEnd !== 'round' && !spec.openEnd ? [[C1, B1]] : [])]) W.parapet(P, Q, y, 0.9);
        if (spec.vault && (b.type === 'room' || b.type === 'wc')) { const plain = (o) => !o || o.seg !== b.seg || (o.type !== 'room' && o.type !== 'wc'); blueVault(W, W0, W1, B1, B0, y, plain(b.prev), plain(b.next)); }
        if (b.tower) stairTower(W, [W0, W1, B1, B0], y);
        W.parapet(C0, C1, y, 0.9); edgeBeam(W, C0, C1, [-sg.fv.nx, -sg.fv.nz], y); W.parapet(B0, B1, y, 0.9); weather(W, C0, C1, [-sg.fv.nx, -sg.fv.nz], y, y + 0.9, b.index * 2.7); weather(W, B0, B1, [sg.fv.nx, sg.fv.nz], y, y + 0.9, b.index * 4.3);
        continue;
      }
      // ---- corridor edge: columns, parapet balcony upstairs (open where another building joins)
      const open = spec.openEdge && spec.openEdge(k, b), t0 = room.type, hole = k > 0 ? gapIn(spec.holes, C0, C1) : null;      // hole: where a bridge comes in
      if (!open) {
        const back = spec.bands ? 0.3 : 0, post = (u) => { if (!spec.bands || t0 !== 'joint' || u === b.u0) W.column(corner(b, u, back), y, wallTop, spec.bands ? (k === 0 ? 0.4 : 0.3) : k === 0 ? 0.45 : 0.32, sg.fv.ry); };      // bands: the pillars stand behind the parapets, which run through in one line
        post(b.u0); if (!b.next) post(b.u1);
        if (k > 0 && !skip) for (const [P, Q] of hole ? [[C0, along(C0, C1, hole[0])], [along(C0, C1, hole[1]), C1]] : [[C0, C1]]) W.parapet(P, Q, y, 1.05, true);
      }
      if (spec.louvers && k > 0 && spec.louvers(b, k)) W.louvers(C0, C1, y + 1.05, floorY(k + 1) - SLAB, sg.fv);
      // ---- walls
      const t = room.type, loose = lobby(t), doors = loose ? [] : corridorOpenings(t, dist(W0, W1), y), back = backOpenings(t, dist(B0, B1), y, wallTop, spec.tallBack);
      if (!loose) W.wall(W.M.wall, W0, W1, y, wallTop, doors, { between: true });
      if (t !== 'gallery') W.wall(W.M.ext, B0, B1, y, wallTop, back, { between: true, out: [sg.fv.nx, sg.fv.nz], depth: D - cw });
      if (t !== 'gallery' && !(t === 'joint' && b.prev?.type === 'joint')) W.wall(b.prev && b.prev.type !== 'gallery' ? W.M.wall : W.M.ext, W0, B0, y, wallTop, [], { between: true });
      if (!b.next && !spec.openEnd) W.wall(W.M.ext, W1, B1, y, wallTop, [], { between: true });
      if (t === 'gallery') { if (k > 0) W.parapet(C0, B0, y, 1.05, true); for (const q of [0.34, 0.67]) W.column(along(C0, B0, dist(C0, B0) * q), y, wallTop, k === 0 ? 0.45 : 0.32, sg.fv.ry); W.column(B0, y, wallTop, k === 0 ? 0.45 : 0.32, sg.fv.ry); }
      else if (!b.prev && spec.capStart !== 'round' && !spec.openStart && k > 0) W.parapet(C0, W0, y, 1.05, true);
      if (!b.next && spec.capEnd !== 'round' && !spec.openEnd && !spec.openLast && k > 0) W.parapet(C1, W1, y, 1.05, true);
      dressBay(W, { k, F, y, top: wallTop, t: loose ? 'joint' : t, hole, bands: spec.bands, C0, C1, W0, W1, B0, B1, E0: corner(b, b.u0, -FOOT[0]), E1: corner(b, b.u1, -FOOT[0]), G0: corner(b, b.u0, D + FOOT[0]), G1: corner(b, b.u1, D + FOOT[0]), f: sg.fv, bay: b, open: open || (skip && k > 0), foot: FOOT[1], doors, back });
      // ---- interior
      const rf = sg.fv.sub(b.u0, cw);
      const uLen = b.u1 - b.u0, vLen = D - cw;
      if (b.type === 'stair') stairs(W, rf, uLen, vLen, k, F);
      else if (t === 'gallery') continue;
      else if (!skip || room.double) { W.lod.room(spec.name, k, spec.view); W.furnish(room, rf, uLen, vLen, y, wallTop, { k, wing: spec.name, corridorPoint: sg.fv.p((b.u0 + b.u1) / 2, cw), w0: wallFrame(rf, W0, B0, 0), w1: wallFrame(rf, W1, B1, uLen), doors, back, B0, B1 }); W.lod.all(); }      // (w0, w1: the party walls, which stand askew at the bends)
      if (room.label && !loose) {
        const [lx, lz] = sg.fv.p(b.u0 + Math.min(2.2, uLen / 2), cw - 0.115);
        W.addLabel(room.label, room.sub || '', lx, y + 2.6, lz, sg.fv.planeRy(0, -1));
      }
    }
    // rounded balcony caps at the ends
    for (const [end, which] of [[0, spec.capStart], [n - 1, spec.capEnd]]) {
      if (which !== 'round') continue;
      const sg = end === 0 ? segs[0] : segs[n - 2];
      const dir = end === 0 ? -1 : 1;
      const P = path[end];
      const pts = [];
      for (let i = 0; i <= 16; i++) {
        const a = -Math.PI / 2 + (Math.PI * i) / 16;
        const ca = Math.cos(a), sa = Math.sin(a);
        pts.push([P[0] + (dir * ca * sg.fv.dx + sa * sg.fv.nx) * (D / 2), P[1] + (dir * ca * sg.fv.dz + sa * sg.fv.nz) * (D / 2)]);
      }
      W.slab(pts, k, { roof });
      if (k > 0) bentParapet(W, pts, y, roof ? 0.9 : 1.05, !roof);
      if (k > 0) for (let i = 0; i < pts.length - 1; i++) { const m = [(pts[i][0] + pts[i + 1][0]) / 2 - P[0], (pts[i][1] + pts[i + 1][1]) / 2 - P[1]], l = Math.hypot(...m); weather(W, pts[i], pts[i + 1], [m[0] / l, m[1] / l], y, y + (roof ? 0.9 : 1.05), i * 0.98 + k * 1.7); }
      else { for (let i = 0; i < pts.length; i += 4) W.column(pts[i], y, floorY(1) - SLAB, 0.35, 0, true); footCap(W, pts, P, ...FOOT); }
    }
  }
  if (spec.backFins) {
    for (const b of bays) {
      if (b.type === 'joint') continue;
      const B0 = corner(b, b.u0, D + 0.12), B1 = corner(b, b.u1, D + 0.12), L = dist(B0, B1);
      for (let a = 0.3; a < L; a += 0.55) {
        const x = B0[0] + ((B1[0] - B0[0]) * a) / L, z = B0[1] + ((B1[1] - B0[1]) * a) / L;
        W.b.box(W.M.brown, 0.08, floorY(F) - floorY(1) - 0.2, 0.35, x, (floorY(1) + floorY(F)) / 2, z, { ry: segs[b.seg].fv.ry, tile: 1 });
      }
    }
  }
  return { outline: [...outline.corr, ...outline.back.reverse()], bays, segs };
}

/** The point a metres from P towards Q. */
const along = (P, Q, a) => { const l = Math.hypot(Q[0] - P[0], Q[1] - P[1]); return [P[0] + (Q[0] - P[0]) / l * a, P[1] + (Q[1] - P[1]) / l * a]; };
/** The part [from, to] of the edge P–Q that one of the holes { at: [x, z], hw } takes out. */
function gapIn(holes, P, Q) {
  const l = Math.hypot(Q[0] - P[0], Q[1] - P[1]);
  for (const { at, hw } of holes || []) { const a = ((at[0] - P[0]) * (Q[0] - P[0]) + (at[1] - P[1]) * (Q[1] - P[1])) / l, d = Math.abs((at[0] - P[0]) * (Q[1] - P[1]) - (at[1] - P[1]) * (Q[0] - P[0])) / l; if (d < 0.6 && a > hw && a < l - hw) return [a - hw, a + hw]; }
  return null;
}
/** Low vaulted roof of blue sheet over rooms (A–B = corridor wall, D–C = back wall) on two low kerbs; g0, g1: closed at that end. */
export function blueVault(W, A, B, C, D, y, g0, g1, rise = 1.15) {
  const L = dist(A, B), w = dist(A, D), N = 8, pos = [], uv = [], idx = [], at = (t, s) => { const q = 0.03 + s * 0.94, x0 = A[0] + (B[0] - A[0]) * t, z0 = A[1] + (B[1] - A[1]) * t, x1 = D[0] + (C[0] - D[0]) * t, z1 = D[1] + (C[1] - D[1]) * t; return [x0 + (x1 - x0) * q, y + 0.34 + rise * (1 - (2 * s - 1) ** 2), z0 + (z1 - z0) * q]; };
  for (let i = 0; i <= N; i++) for (const t of [0, 1]) { pos.push(...at(t, i / N)); uv.push(t * L, i / N * w); }
  for (let i = 0; i < N; i++) { const a = i * 2; idx.push(a, a + 1, a + 2, a + 1, a + 3, a + 2); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); g.setIndex(idx); g.computeVertexNormals(); W.b.add(W.M.blueRoof, g);
  for (const s of [0, 1]) { const P = at(0, s), Q = at(1, s); W.b.span(W.M.white, [P[0], P[2]], [Q[0], Q[2]], y, y + 0.36, 0.14, { tile: 2 }); }
  for (const [t, shut] of [[0, g0], [1, g1]]) if (shut) { const p = [], v = [], ix = [], foot = [at(t, 0), at(t, 1)]; for (let i = 0; i <= N; i++) p.push(...at(t, i / N)); for (const f of foot) p.push(f[0], y, f[2]); for (let i = 0; i <= N + 2; i++) v.push(p[i * 3], p[i * 3 + 1]); for (let i = 0; i < N; i++) ix.push(N + 1, i, i + 1); ix.push(N + 1, N, N + 2); const e = new THREE.BufferGeometry(); e.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); e.setAttribute('uv', new THREE.Float32BufferAttribute(v, 2)); e.setIndex(ix); e.computeVertexNormals(); W.b.add(W.M.white2, e); }
}
/** The brick-red head of a staircase over the roof, with a pale flat lid. */
export function stairTower(W, pts, y) {
  const top = y + 2.7; for (let i = 0; i < 4; i++) W.b.span(W.M.brickRed, pts[i], pts[(i + 1) % 4], y, top, 0.24, { tile: 1 });
  const c = [0, 1].map(k => pts.reduce((s, p) => s + p[k], 0) / 4), out = pts.map(p => { const l = Math.hypot(p[0] - c[0], p[1] - c[1]); return [p[0] + (p[0] - c[0]) / l * 0.5, p[1] + (p[1] - c[1]) / l * 0.5]; }); W.b.prism(W.M.white, out, top, top + 0.26, { tile: 2 });
}

const dist = (P, Q) => Math.hypot(Q[0] - P[0], Q[1] - P[1]);

function corridorOpenings(t, L, y) {
  if (t === 'stair') return [{ a0: 0.15, a1: L - 0.15, y0: y, y1: y + 2.6 }];
  if (t === 'wc') return [{ a0: L / 2 - 0.5, a1: L / 2 + 0.5, y0: y, y1: y + 2.2 }];
  if (['canteen', 'library', 'gym', 'hallway'].includes(t)) {
    const o = [];
    for (let a = 1.5; a < L - 2; a += 5) o.push({ a0: a, a1: a + 1.8, y0: y, y1: y + 2.4 });
    return o;
  }
  const o = [{ a0: 0.6, a1: 1.6, y0: y, y1: y + 2.25 }, { a0: L - 1.6, a1: L - 0.6, y0: y, y1: y + 2.25 }];
  for (let a = 2.3; a + 1.3 < L - 2; a += 2.2) o.push({ a0: a, a1: a + 1.3, y0: y + 1.35, y1: y + 2.45 });
  return o;
}

function backOpenings(t, L, y, top, tall) {
  if (t === 'stair') return [{ a0: 0.4, a1: L - 0.4, y0: y + 0.3, y1: top - 0.1, tall: true }];
  if (t === 'wc') return [{ a0: L / 2 - 0.5, a1: L / 2 + 0.5, y0: y + 1.6, y1: y + 2.4 }];
  if (t === 'joint') return L > 3 ? [{ a0: 0.5, a1: L - 0.5, y0: y + 0.9, y1: y + 2.5 }] : [];
  if (t === 'gallery') return [];
  if (t === 'hallway') return [{ a0: L / 2 - 1.6, a1: L / 2 + 1.6, y0: y, y1: y + 2.8 }];
  const o = [];
  const w = tall ? 0.9 : 1.6, step = tall ? 1.6 : 2.4;
  const n = Math.max(1, Math.floor((L - 0.8) / step));
  const start = (L - n * step) / 2 + (step - w) / 2;
  for (let i = 0; i < n; i++) o.push({ a0: start + i * step, a1: start + i * step + w, y0: y + (tall ? 0.5 : 0.9), y1: Math.min(top - 0.15, y + (tall ? 3.0 : 2.5)) });
  return o;
}

/** Switch-back stair inside a 3.6 m bay: landing at the corridor, flights running into the building. */
function stairs(W, rf, uLen, vLen, k, F) {
  const M = W.M, y = floorY(k);
  const rise = FH / 2, run = 3.0, v1 = 1.6, v2 = v1 + run, v3 = vLen - 0.1;
  const A = [0.15, uLen / 2 - 0.1], B = [uLen / 2 + 0.1, uLen - 0.15];
  if (k < F - 1) {
    W.fl.ramp(rf, A[0], A[1], v1, v2, y, y + rise);
    W.fl.ramp(rf, B[0], B[1], v2, v1, y + rise, y + FH);
    W.fl.poly([rf.p(0.15, v2), rf.p(uLen - 0.15, v2), rf.p(uLen - 0.15, v3), rf.p(0.15, v3)], y + rise);
    const steps = 10;
    for (let j = 0; j < steps; j++) {
      const ta = y + (rise * (j + 1)) / steps, va = v1 + (run * (j + 0.5)) / steps;
      const [ax, az] = rf.p((A[0] + A[1]) / 2, va);
      without(W.b.box(M.stair, A[1] - A[0], 0.32, run / steps, ax, ta - 0.16, az, { ry: rf.ry, tile: 1 }), 0, 1);      // (the ends of the steps are 2 and 5 cm away from walls)
      const tb = y + rise + (rise * (j + 1)) / steps, vb = v2 - (run * (j + 0.5)) / steps;
      const [bx, bz] = rf.p((B[0] + B[1]) / 2, vb);
      without(W.b.box(M.stair, B[1] - B[0], 0.32, run / steps, bx, tb - 0.16, bz, { ry: rf.ry, tile: 1 }), 0, 1);
      // each step is solid: you climb it along the ramp but cannot walk into it from below or the side
      const dv = run / steps / 2;
      W.coll.frameBox(rf, A[0], A[1], va - dv, va + dv, ta - 0.32, ta - 0.1);
      W.coll.frameBox(rf, B[0], B[1], vb - dv, vb + dv, tb - 0.32, tb - 0.1);
    }
    const [lx, lz] = rf.p(uLen / 2, (v2 + v3) / 2);
    W.b.box(M.stair, uLen - 0.3, 0.22, v3 - v2, lx, y + rise - 0.11, lz, { ry: rf.ry, tile: 1 });
    W.coll.frameBox(rf, 0.15, uLen - 0.15, v2, v3, y + rise - 0.22, y + rise - 0.1);
    // divider wall between the flights (also a collider)
    const [dx, dz] = rf.p(uLen / 2, (v1 + v2) / 2);
    W.b.box(M.wall, 0.16, FH + 1.0, run, dx, y + (FH + 1.0) / 2, dz, { ry: rf.ry, tile: 2 });
    W.coll.frameBox(rf, uLen / 2 - 0.1, uLen / 2 + 0.1, v1, v2, y, y + FH + 1);
    // handrail on top of the divider
    W.b.box(M.steel, 0.06, 0.06, run + 0.3, dx, y + FH + 1.0, dz, { ry: rf.ry, tile: 1 });
    if (k === 0) W.coll.frameBox(rf, B[0], B[1], v1 + 0.6, v2, y, y + rise);
  } else {
    // top floor: guard rail over the void
    const P = rf.p(0.15, v1), Q = rf.p(A[1], v1);
    W.parapet(P, Q, y, 1.05, true, M.steel);
  }
  // lights
  W.addTube(rf, uLen / 2, v1 / 2, floorY(k + 1) - SLAB - 0.05, 0);
}
