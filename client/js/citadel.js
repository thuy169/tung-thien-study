// Thành cổ Sơn Tây (1822): the laterite citadel in the middle of the town.
// Plan (banks of the moat, bridges, flag tower, the two ponds, Vọng Cung gate, Kính Thiên hall, the aircraft on
// show) follows the OpenStreetMap survey; the look follows photographs: laterite walls about 5 m high, a moat
// about 20–30 m wide, the 18 m brick flag tower on a two-step base, the hall with its double curved roof,
// and the curved bridges with a steel arch and stays at the Tiền and Hậu gates.
import * as THREE from 'three';
import { pointInPoly } from './kit.js';
import { hash, lerp2, polyArea, lateriteTexture, brickTexture, roofTileTexture, stoneTexture, templeRoof, uvScale } from './townkit.js';

const C = (e, n) => [e + 24, 92 - n];       // survey metres (east, north of the data origin) → town-local x, z
// inner bank of the moat (the citadel's own ground), clockwise from the south-east corner
const BANK = [[51, -135], [118, -17], [145, -5], [161, 28], [157, 57], [207, 163], [88, 235], [81, 256], [68, 263], [64, 265], [49, 272], [29, 265], [-96, 320], [-157, 219], [-183, 208], [-205, 166], [-198, 142], [-251, 20], [-148, -43], [-133, -73], [-122, -79], [-120, -80], [-114, -83], [-113, -84], [-102, -89], [-69, -84]].map(p => C(...p));
// outer bank: west half and east half, each from the Tiền bridge (south) to the Hậu bridge (north)
const OUT_W = [[-131, -102], [-132, -101], [-142, -93], [-150, -85], [-158, -78], [-273, -4], [-282, 5], [-284, 19], [-229, 136], [-227, 154], [-226, 174], [-220, 191], [-209, 207], [-192, 221], [-179, 234], [-113, 341], [-100, 346], [-89, 344], [21, 295], [34, 293], [64, 292], [75, 287]].map(p => C(...p));
const OUT_E = [[-126, -104], [-117, -107], [-106, -111], [-97, -114], [32, -167], [47, -167], [60, -160], [140, -39], [149, -27], [162, -15], [171, 0], [177, 15], [176, 35], [180, 50], [228, 162], [229, 175], [222, 184], [115, 249], [106, 257], [89, 278], [80, 285]].map(p => C(...p));
const BRIDGES = [[[-120, -80], [-131, -102], [-126, -104], [-114, -83]], [[68, 263], [80, 285], [75, 287], [64, 265]]].map(b => b.map(p => C(...p)));   // inner a, outer a, outer b, inner b
// the citadel's own axis: from the Tiền gate (south) to the Hậu gate (north)
const A0 = C(-117, -81.5), RT = [0.878, 0.479], FW = [0.479, -0.878];
const F = (u, v) => [A0[0] + u * RT[0] + v * FW[0], A0[1] + u * RT[1] + v * FW[1]];
const UV = (x, z) => [(x - A0[0]) * RT[0] + (z - A0[1]) * RT[1], (x - A0[0]) * FW[0] + (z - A0[1]) * FW[1]];
const RY = Math.atan2(-RT[1], RT[0]);        // turns a box so that its x runs along "right" and its z along the axis
const yawTo = (fx, fz) => Math.atan2(-fx, -fz);
const TOWER_V = 94, POND_V = 64, POND_U = 30.5, GATE_V = 121, HALL_V = 157, PLAZA_V = 313;
const GATES = [
  { id: 'tien', name: 'Cửa Tiền', e: A0, t: FW, tree: true },
  { id: 'hau', name: 'Cửa Hậu', e: C(66, 264), t: [-FW[0], -FW[1]], pavilion: true },
  { id: 'ta', name: 'Cửa Tả', e: C(153, 11.5), t: [-RT[0], -RT[1]], pavilion: true },
  { id: 'huu', name: 'Cửa Hữu', e: C(-194, 187), t: RT, tree: true },
];
const place = (name, u, v, fx, fz) => { const [x, z] = F(u, v); return { name, x, z, yaw: yawTo(fx, fz) }; };
export const CITADEL = {
  places: [
    place('Thành cổ Sơn Tây – cầu Cửa Tiền', 0, -36, ...FW),
    place('Cột cờ Sơn Tây (Kỳ đài)', 0, 62, ...FW),
    place('Điện Kính Thiên – cửa Vọng Cung', 0, 110, ...FW),
    place('Khu trưng bày máy bay (trong thành)', -32, 296, -RT[0] * 0.6 + FW[0], -RT[1] * 0.6 + FW[1]),
    place('Cửa Hữu – cổng thành cổ phía Tây', -160, 199, -RT[0], -RT[1]),
    place('Cửa Tả – cổng thành phía Đông', 160, 210, ...RT),
    place('Cầu Cửa Hậu – phố đi bộ', -5, 428, -FW[0], -FW[1]),
  ],
};

function inset(poly, d) {
  const s = Math.sign(polyArea(poly)) || 1, n = poly.length, out = [];
  for (let i = 0; i < n; i++) {
    const a = poly[(i + n - 1) % n], b = poly[i], c = poly[(i + 1) % n];
    const e1 = [b[0] - a[0], b[1] - a[1]], e2 = [c[0] - b[0], c[1] - b[1]], l1 = Math.hypot(...e1) || 1, l2 = Math.hypot(...e2) || 1;
    const n1 = [-e1[1] / l1 * s, e1[0] / l1 * s], n2 = [-e2[1] / l2 * s, e2[0] / l2 * s];
    let mx = n1[0] + n2[0], mz = n1[1] + n2[1]; const ml = Math.hypot(mx, mz) || 1; mx /= ml; mz /= ml;
    const k = Math.min(2.2, 1 / Math.max(0.3, mx * n1[0] + mz * n1[1]));
    out.push([b[0] + mx * d * k, b[1] + mz * d * k]);
  }
  return out;
}
const dist = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1]);

export function buildCitadel(ctx) {
  const { b, M, world, ox, oz } = ctx, std = (o) => new THREE.MeshStandardMaterial(o);
  const lat = lateriteTexture(), brk = brickTexture(), tile = roofTileTexture();
  const m = {
    laterite: std({ map: lat, roughness: 1, name: 'laterite' }),
    brick: std({ map: brk, roughness: 0.95, name: 'oldBrick' }),
    towerBrick: std({ map: brickTexture('#a8372b', '#c9a58f'), color: 0xffffff, roughness: 0.9, name: 'towerBrick' }),
    roof: std({ map: tile, color: 0x8a3d2b, roughness: 0.85, side: THREE.DoubleSide, name: 'templeRoof' }),
    stone: std({ map: stoneTexture(), roughness: 0.9, name: 'paleStone' }),
    cream: std({ color: 0xf1e4bf, roughness: 0.8, name: 'cream' }),
    gold: std({ color: 0xe0b23c, roughness: 0.45, metalness: 0.5, name: 'gold' }),
    wood: std({ color: 0x4a2f20, roughness: 0.8, name: 'templeWood' }),
    lattice: std({ color: 0x5a3522, roughness: 0.85, name: 'lattice' }),
    steel: std({ color: 0x9da7ab, roughness: 0.45, metalness: 0.55, name: 'bridgeSteel' }),
    cable: std({ color: 0xd7dadb, roughness: 0.4, metalness: 0.6, name: 'cable' }),
    iron: std({ color: 0x23262a, roughness: 0.55, metalness: 0.6, name: 'iron' }),
    leaf: std({ color: 0x2f5d2a, roughness: 1, flatShading: true, name: 'banyan' }),
    silver: std({ color: 0xc8ccd0, roughness: 0.35, metalness: 0.75, name: 'aircraft' }),
    olive: std({ color: 0x4f5b3a, roughness: 0.7, name: 'olive' }),
    board: std({ map: boardTexture(), roughness: 0.7, name: 'citadelBoard' }),
    plaster: std({ map: stoneTexture(), color: 0x97938a, roughness: 0.96, name: 'gatePlaster' }),
    flags: std({ map: festivalFlag(), roughness: 0.8, side: THREE.DoubleSide, name: 'festivalFlag' }),
  };
  const rod = (mat, A, B, r, seg = 6) => {
    const a = new THREE.Vector3(...A), c = new THREE.Vector3(...B), d = c.clone().sub(a), L = d.length(); if (L < 1e-3) return;
    const g = new THREE.CylinderGeometry(r, r, L, seg);
    g.applyMatrix4(new THREE.Matrix4().compose(a.add(c).multiplyScalar(0.5), new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), d.normalize()), new THREE.Vector3(1, 1, 1)));
    b.add(mat, g);
  };
  // box in the axis frame: sizes (right, up, forward), centre (u, y, v)
  const box = (mat, su, sy, sv, u, y, v, tile = 1) => { const [x, z] = F(u, v); return b.box(mat, su, sy, sv, x, y, z, { ry: RY, tile }); };
  const geo = (mat, g, u, y, v, ry = 0, rx = 0) => { const [x, z] = F(u, v); return b.geo(mat, g, [x, y, z], [rx, RY + ry, 0]); };
  const rect = (u0, u1, v0, v1) => [F(u0, v0), F(u1, v0), F(u1, v1), F(u0, v1)];
  const collBox = (u0, u1, v0, v1, y0, y1) => { const [cx, cz] = F((u0 + u1) / 2, (v0 + v1) / 2); ctx.coll.box(cx, cz, Math.abs(u1 - u0) / 2, Math.abs(v1 - v0) / 2, RT[0], RT[1], y0, y1); };
  /** Steps climbing along +dir from (u,v): n treads of `rise`, each `run` deep, `w` wide. axis 'u' or 'v'. */
  const stairs = (mat, u, v, axis, dir, w, n, y0, rise = 0.2, run = 0.4, tileK = 1.2) => {
    for (let i = 0; i < n; i++) {
      const a = (i + 0.5) * run * dir, y = y0 + (i + 1) * rise, len = run * (n - i);
      // each tread is a block reaching back to the platform, so the flight is solid
      const c = (i * run + len / 2) * dir;
      if (axis === 'u') { box(mat, len, rise, w, u + c, y - rise / 2, v, tileK); ctx.floor(rect(u + Math.min(i * run * dir, (i + 1) * run * dir), u + Math.max(i * run * dir, (i + 1) * run * dir), v - w / 2, v + w / 2), y); }
      else { box(mat, w, rise, len, u, y - rise / 2, v + c, tileK); ctx.floor(rect(u - w / 2, u + w / 2, v + Math.min(i * run * dir, (i + 1) * run * dir), v + Math.max(i * run * dir, (i + 1) * run * dir)), y); }
      void a;
    }
  };
  const res = { moatOuter: [...OUT_W, ...OUT_E.slice().reverse()], water: [], lawns: [], paved: [], bank: BANK };
  const blockers = [];      // [u0,u1,v0,v1] where no tree may stand
  const noTree = (u0, u1, v0, v1) => blockers.push([u0, u1, v0, v1]);

  const WALL = inset(BANK, 6.5), WH = 5, WT = 3.2;
  const gates = GATES.map(g => {
    let best = null, bd = 1e9;
    for (let i = 0; i < WALL.length; i++) { const P = WALL[i], Q = WALL[(i + 1) % WALL.length], dx = Q[0] - P[0], dz = Q[1] - P[1], L2 = dx * dx + dz * dz || 1, t = Math.max(0, Math.min(1, ((g.e[0] - P[0]) * dx + (g.e[1] - P[1]) * dz) / L2)), c = [P[0] + dx * t, P[1] + dz * t], d = dist(c, g.e); if (d < bd) { bd = d; best = c; } }
    return { ...g, c: best };
  });
  // the Tả and Hữu gates each get a causeway bridge straight out across the moat
  const hit = (o, d, line, closed) => {
    let best = null;
    for (let i = 0; i < line.length - (closed ? 0 : 1); i++) {
      const P = line[i], Q = line[(i + 1) % line.length], ex = Q[0] - P[0], ez = Q[1] - P[1], den = d[0] * ez - d[1] * ex; if (Math.abs(den) < 1e-9) continue;
      const k = ((P[0] - o[0]) * ez - (P[1] - o[1]) * ex) / den, t = ((P[0] - o[0]) * d[1] - (P[1] - o[1]) * d[0]) / den;
      if (k > 0.5 && t >= 0 && t <= 1 && (!best || k < best.k)) best = { k, p: [o[0] + d[0] * k, o[1] + d[1] * k] };
    }
    return best;
  };
  const CROSS = [], BHW = 2.6;
  for (const g of gates) {
    if (g.id !== 'ta' && g.id !== 'huu') continue;
    const d = [-g.t[0], -g.t[1]], I = hit(g.c, d, BANK, true); if (!I) continue;
    const O = [hit(g.c, d, OUT_W, false), hit(g.c, d, OUT_E, false)].filter(h => h && h.k > I.k).sort((p, q) => p.k - q.k)[0];
    if (O && O.k - I.k < 90) CROSS.push({ a: I.p, o: O.p, d });
  }
  /** The parts of a bank or railing segment that are not under a causeway. */
  const pieces = (P, Q) => {
    const L = dist(P, Q) || 1; let segs = [[0, 1]];
    for (const x of CROSS) for (const X of [x.a, x.o]) {
      const t = ((X[0] - P[0]) * (Q[0] - P[0]) + (X[1] - P[1]) * (Q[1] - P[1])) / (L * L); if (t < -0.02 || t > 1.02 || dist(lerp2(P, Q, t), X) > 0.4) continue;
      const gap = (BHW + 0.7) / L; segs = segs.flatMap(([u, v]) => [[u, Math.min(v, t - gap)], [Math.max(u, t + gap), v]]).filter(([u, v]) => v - u > 0.2 / L);
    }
    return segs.map(([u, v]) => [lerp2(P, Q, u), lerp2(P, Q, v)]);
  };
  // ---------------------------------------------------------------- moat
  res.water.push({ pts: res.moatOuter, y: -0.9, holes: [BANK] });
  const railing = (line) => {
    for (let i = 0; i < line.length - 1; i++) for (const [P, Q] of pieces(line[i], line[i + 1])) {
      const L = dist(P, Q); if (L < 0.2) continue;
      b.span(m.laterite, P, Q, -1.6, 0.06, 0.6, { tile: 1.6 });
      b.span(m.stone, P, Q, 0.06, 0.78, 0.2, { tile: 1 }); b.span(m.stone, P, Q, 0.78, 0.92, 0.34, { tile: 1 });
      for (let s = 0; s <= L; s += 2.6) { const [x, z] = lerp2(P, Q, s / L); b.box(m.stone, 0.3, 1.12, 0.3, x, 0.56, z, { ry: Math.atan2(-(Q[1] - P[1]), Q[0] - P[0]) }); }
      ctx.coll.seg(P, Q, 0.4, -2, 1.3);
    }
  };
  railing(OUT_W); railing(OUT_E);
  const atBridge = (p) => BRIDGES.some(br => dist(p, br[0]) < 1.5 || dist(p, br[3]) < 1.5);
  for (let i = 0; i < BANK.length; i++) {
    const P = BANK[i], Q = BANK[(i + 1) % BANK.length];
    if (atBridge(P) && atBridge(Q)) continue;
    for (const [A, B] of pieces(P, Q)) { b.span(m.laterite, A, B, -1.6, 0.32, 0.6, { tile: 1.6 }); ctx.coll.seg(A, B, 0.5, -2, 1.3); }
  }
  // ---------------------------------------------------------------- bridges (curved deck, stone balustrade, steel arch with stays)
  for (const br of BRIDGES) {
    const [ia, oa, ob, ib] = br, mi = lerp2(ia, ib, 0.5), mo = lerp2(oa, ob, 0.5), L = dist(mi, mo), dx = (mo[0] - mi[0]) / L, dz = (mo[1] - mi[1]) / L, w = dist(ia, ib);
    const ry = Math.atan2(-dz, dx), cx = (mi[0] + mo[0]) / 2, cz = (mi[1] + mo[1]) / 2;
    b.box(M.concrete, L + 3, 0.5, w, cx, -0.13, cz, { ry, tile: 2 });
    ctx.floor([ia, oa, ob, ib].map(p => p), 0.12);
    { const a = lerp2(mi, mo, -0.12), c = lerp2(mi, mo, 1.12), hx = -dz * w / 2, hz = dx * w / 2; ctx.floor([[a[0] + hx, a[1] + hz], [c[0] + hx, c[1] + hz], [c[0] - hx, c[1] - hz], [a[0] - hx, a[1] - hz]], 0.12); }
    for (const [P, Q] of [[ia, oa], [ib, ob]]) {
      b.span(m.stone, P, Q, 0.1, 0.85, 0.22, { tile: 1 }); b.span(m.stone, P, Q, 0.85, 1.0, 0.36, { tile: 1 });
      for (let s = 0; s <= 1.001; s += 1 / 8) { const [x, z] = lerp2(P, Q, s); b.box(m.stone, 0.34, 1.25, 0.34, x, 0.72, z, { ry }); }
      ctx.coll.seg(P, Q, 0.4, -2, 1.4);
    }
    {   // the body of the bridge: red brick with three low arches over the water
      const sh = new THREE.Shape(), h0 = -1.9, h1 = -0.36, n = 3, sp = L / n; sh.moveTo(-L / 2, h0);
      for (let k = 0; k < n; k++) { const c = -L / 2 + sp * (k + 0.5), rx = sp / 2 - 0.9; sh.lineTo(c - rx, h0); sh.absellipse(c, h0, rx, 1.4, Math.PI, 0, true); }
      sh.lineTo(L / 2, h0); sh.lineTo(L / 2, h1); sh.lineTo(-L / 2, h1); sh.closePath();
      const bg = new THREE.ExtrudeGeometry(sh, { depth: w - 0.1, bevelEnabled: false, curveSegments: 10 }); bg.translate(0, 0, -(w - 0.1) / 2); uvScale(bg, 1 / 1.2);
      b.geo(m.brick, bg, [cx, 0, cz], [0, ry, 0]);
    }
    // the steel arch at the town end
    const P0 = lerp2(mi, mo, 0.86), sx = -dz, sz = dx, hw = w / 2 + 0.25, top = 4.6;
    const leg = (s) => [P0[0] + sx * hw * s, P0[1] + sz * hw * s];
    for (const s of [-1, 1]) {
      const [x, z] = leg(s);
      b.box(m.steel, 0.75, top, 0.5, x, top / 2, z, { ry });
      rod(m.steel, [x, top - 0.4, z], [x + sx * 1.5 * s, top + 3.9, z + sz * 1.5 * s], 0.2, 8);       // the fork above each leg
      rod(m.steel, [x, top - 0.4, z], [x - sx * 0.2 * s, top + 3.9, z - sz * 0.2 * s], 0.17, 8);
      const tip = [x + sx * 1.5 * s, top + 3.9, z + sz * 1.5 * s];
      for (const k of [0.08, 0.3, 0.52]) { const q = lerp2(mi, mo, k); rod(m.cable, tip, [q[0] + sx * hw * s, 1.0, q[1] + sz * hw * s], 0.03, 5); }
      for (const k of [1.25, 1.5]) { const q = lerp2(mi, mo, k); rod(m.cable, tip, [q[0] + sx * (hw + 2.5) * s, 0.2, q[1] + sz * (hw + 2.5) * s], 0.03, 5); }
      ctx.coll.box(x, z, 0.4, 0.3, dx, dz, 0, top);
    }
    const arch = new THREE.TorusGeometry(hw, 0.3, 8, 20, Math.PI); arch.scale(1, 0.62, 1);
    b.geo(m.steel, arch, [P0[0], top - 0.35, P0[1]], [0, Math.atan2(-sz, sx), 0]);
    b.geo(m.steel, new THREE.SphereGeometry(0.55, 12, 8, 0, Math.PI * 2, Math.PI / 2, Math.PI / 2), [P0[0], top - 0.35 + hw * 0.62 - 0.25, P0[1]]);
    res.paved.push([lerp2(ia, oa, 1), lerp2(ib, ob, 1), lerp2(ib, ob, 1.5), lerp2(ia, oa, 1.5)]);
  }

  // the causeways of the Tả and Hữu gates: laterite body with arches' piers, paved deck, stone balustrade, lamp posts at both ends
  for (const x of CROSS) {
    const { d } = x, sx = -d[1], sz = d[0], A = [x.a[0] - d[0] * 1.5, x.a[1] - d[1] * 1.5], B = [x.o[0] + d[0] * 1.8, x.o[1] + d[1] * 1.8], L = dist(A, B), ry = Math.atan2(-d[1], d[0]), cx = (A[0] + B[0]) / 2, cz = (A[1] + B[1]) / 2;
    b.box(m.laterite, L, 0.75, BHW * 2 + 0.5, cx, -0.3, cz, { ry, tile: 1.6 });
    b.box(m.stone, L, 0.06, BHW * 2 - 0.7, cx, 0.1, cz, { ry, tile: 1.4 });
    const side = (P, k) => [P[0] + sx * BHW * k, P[1] + sz * BHW * k];
    ctx.floor([side(A, 1), side(B, 1), side(B, -1), side(A, -1)], 0.12);
    for (const k of [-1, 1]) {
      const P = side(x.a, k), Q = side(x.o, k);
      b.span(m.stone, P, Q, 0.1, 0.85, 0.22, { tile: 1 }); b.span(m.stone, P, Q, 0.85, 1.0, 0.36, { tile: 1 });
      const n = Math.max(2, Math.round(dist(P, Q) / 2.6)); for (let i = 0; i <= n; i++) { const [px, pz] = lerp2(P, Q, i / n); b.box(m.stone, 0.34, 1.25, 0.34, px, 0.72, pz, { ry }); }
      for (const E of [P, Q]) { b.box(m.stone, 0.5, 1.7, 0.5, E[0], 0.85, E[1], { ry }); b.geo(m.gold, new THREE.SphereGeometry(0.2, 10, 8), [E[0], 1.9, E[1]]); }
      ctx.coll.seg(P, Q, 0.4, -2, 1.4);
    }
    const np = Math.max(2, Math.round(dist(x.a, x.o) / 7)); for (let i = 1; i < np; i++) { const q = lerp2(x.a, x.o, i / np); b.box(m.laterite, 1.4, 1.9, BHW * 2 + 1.1, q[0], -1.1, q[1], { ry, tile: 1.6 }); }
    res.paved.push([side(x.o, 1), side(x.o, -1), side([x.o[0] + d[0] * 9, x.o[1] + d[1] * 9], -1), side([x.o[0] + d[0] * 9, x.o[1] + d[1] * 9], 1)]);
  }
  // ---------------------------------------------------------------- walls and the four gates
  for (let i = 0; i < WALL.length; i++) {
    const P = WALL[i], Q = WALL[(i + 1) % WALL.length], L = dist(P, Q), n = Math.max(1, Math.ceil(L / 3));
    for (let k = 0; k < n; k++) {
      const A = lerp2(P, Q, k / n), B = lerp2(P, Q, (k + 1) / n), mid = lerp2(A, B, 0.5);
      if (gates.some(g => dist(mid, g.c) < 6.2)) continue;
      b.span(m.laterite, A, B, 0, WH, WT, { tile: 1.6 });
      b.span(m.laterite, A, B, WH, WH + 0.55, 0.7, { tile: 1.6, off: (polyArea(BANK) > 0 ? -1 : 1) * (WT / 2 - 0.35) });   // parapet on the outer edge
      ctx.coll.seg(A, B, WT, 0, WH + 1.5);
    }
    if (!gates.some(g => dist(P, g.c) < 7)) b.geo(m.laterite, uvScale(new THREE.CylinderGeometry(WT / 2, WT / 2, WH, 10), 2), [P[0], WH / 2, P[1]]);
  }
  const GW = 12.4, GD = 7.4, GH = 6.6, PA = 1.75, PH = 2.7;       // gate block; passage half width and springing height
  for (const g of gates) {
    const [tx, tz] = g.t, ax = -tz, az = tx, ry = Math.atan2(tx, tz), [gx, gz] = g.c;
    const H = g.tree ? 5.5 : GH, body = g.pavilion ? m.plaster : m.laterite, ryA = Math.atan2(-az, ax);     // the old gates are lower, their top broken
    const sh = new THREE.Shape(); sh.moveTo(-GW / 2, 0); sh.lineTo(-PA, 0); sh.lineTo(-PA, PH); sh.absarc(0, PH, PA, Math.PI, 0, true); sh.lineTo(PA, 0); sh.lineTo(GW / 2, 0); sh.lineTo(GW / 2, H); sh.lineTo(-GW / 2, H); sh.closePath();
    const eg = new THREE.ExtrudeGeometry(sh, { depth: GD, bevelEnabled: false, curveSegments: 14 }); eg.translate(0, 0, -GD / 2); uvScale(eg, 1 / 1.6);
    b.geo(body, eg, [gx, 0, gz], [0, ry, 0]);
    // brick lining of the vault and a band over the arch on both faces
    const ring = new THREE.Shape(); ring.absarc(0, PH, PA + 0.45, 0, Math.PI, false); ring.absarc(0, PH, PA + 0.02, Math.PI, 0, true); ring.closePath();
    const rg = new THREE.ExtrudeGeometry(ring, { depth: GD + 0.3, bevelEnabled: false, curveSegments: 14 }); rg.translate(0, 0, -(GD + 0.3) / 2); uvScale(rg, 1 / 1.2);
    b.geo(m.brick, rg, [gx, 0, gz], [0, ry, 0]);
    for (const s of [-1, 1]) {
      if (!g.tree && !g.pavilion) b.box(m.laterite, GW + 0.5, 0.6, 0.6, gx + tx * s * (GD / 2 - 0.3), H + 0.3, gz + tz * s * (GD / 2 - 0.3), { ry: ryA, tile: 1.6 });
      const cx = gx + ax * s * (PA + (GW / 2 - PA) / 2), cz = gz + az * s * (PA + (GW / 2 - PA) / 2);
      ctx.coll.box(cx, cz, (GW / 2 - PA) / 2, GD / 2, ax, az, 0, H + 1.5);
      // the wooden leaves of the gate, swung open against the sides of the passage
      b.box(m.wood, 0.1, PH + 0.9, 1.7, gx + ax * s * (PA - 0.08) + tx * 0.6, (PH + 0.9) / 2, gz + az * s * (PA - 0.08) + tz * 0.6, { ry: ryA });
    }
    res.paved.push([[gx + ax * PA - tx * 12, gz + az * PA - tz * 12], [gx - ax * PA - tx * 12, gz - az * PA - tz * 12], [gx - ax * PA + tx * 16, gz - az * PA + tz * 16], [gx + ax * PA + tx * 16, gz + az * PA + tz * 16]]);
    if (g.pavilion) {                 // rebuilt gates, as they stand today: grey plaster, a cornice, a baluster rail round the terrace,
      // a small closed watch house (vọng lâu) under a curved roof, two old cannons in front
      b.box(m.plaster, GW + 0.7, 0.35, GD + 0.7, gx, H - 0.1, gz, { ry: ryA }); b.box(m.plaster, GW + 0.3, 0.25, GD + 0.3, gx, H - 0.75, gz, { ry: ryA });
      const K = [[-1, -1], [1, -1], [1, 1], [-1, 1]].map(([su, sv]) => [gx + ax * su * (GW / 2 - 0.1) + tx * sv * (GD / 2 - 0.1), gz + az * su * (GW / 2 - 0.1) + tz * sv * (GD / 2 - 0.1)]);
      for (let i = 0; i < 4; i++) {
        const P = K[i], Q = K[(i + 1) % 4], n = Math.round(dist(P, Q) / 0.55);
        b.span(m.stone, P, Q, H + 0.08, H + 0.22, 0.3, { tile: 1 }); b.span(m.stone, P, Q, H + 0.85, H + 1.0, 0.3, { tile: 1 });
        for (let k = 0; k <= n; k++) { const q = lerp2(P, Q, k / n), post = k === 0; b.box(m.stone, post ? 0.36 : 0.13, post ? 1.25 : 0.66, post ? 0.36 : 0.13, q[0], H + (post ? 0.62 : 0.53), q[1], { ry: ryA }); }
      }
      b.box(m.plaster, 4.0, 2.3, 2.9, gx, H + 1.15, gz, { ry: ryA }); b.box(m.wood, 1.15, 1.75, 2.98, gx, H + 0.88, gz, { ry: ryA });
      b.box(m.lattice, 4.4, 0.3, 3.3, gx, H + 2.4, gz, { ry: ryA });
      b.geo(m.roof, templeRoof(6.6, 5.2, 1.6, { lift: 0.7 }), [gx, H + 2.5, gz], [0, ryA, 0]);
      b.box(m.cream, 2.4, 0.28, 0.28, gx, H + 4.2, gz, { ry: ryA });
      for (const s of [-1, 1]) {
        const x = gx + ax * s * 4.3 - tx * (GD / 2 + 2.4), z = gz + az * s * 4.3 - tz * (GD / 2 + 2.4);
        b.box(M.woodDark, 0.9, 0.5, 1.5, x, 0.25, z, { ry: ryA }); rod(m.iron, [x + tx * 1.0, 0.62, z + tz * 1.0], [x - tx * 1.4, 0.92, z - tz * 1.4], 0.17, 10);
        for (const k of [-1, 1]) b.geo(M.woodDark, new THREE.CylinderGeometry(0.42, 0.42, 0.1, 12), [x + ax * k * 0.52, 0.42, z + az * k * 0.52], [0, ryA, Math.PI / 2]);
        ctx.coll.box(x, z, 0.6, 1.3, ax, az, 0, 1);
      }
    }    if (g.tree) {                     // the two old gates: a banyan grown over the masonry, roots down the outer face; the top is broken, block by block
      for (let k = 0; k < 8; k++) { const u = -GW / 2 + 0.9 + k * (GW - 1.8) / 7, hh = 0.25 + hash(k, gz, 3) * 0.95, ww = 1.3 + hash(k, gx, 5) * 0.6; b.box(m.laterite, ww, hh, GD * (0.7 + hash(k, 9) * 0.3), gx + ax * u, H + hh / 2, gz + az * u, { ry: ryA, tile: 1.6 }); }
      const o = [gx - tx * 1.2 + ax * 2.2, gz - tz * 1.2 + az * 2.2];
      rod(M.bark, [o[0], H - 0.5, o[1]], [o[0] + ax * 0.6, H + 5.5, o[1] + az * 0.6], 0.55, 9);
      rod(M.bark, [o[0] + ax * 0.6, H + 4.5, o[1] + az * 0.6], [o[0] - ax * 3.5, H + 8, o[1] - az * 3.5 + tz], 0.3, 7);
      for (const [du, dy, dv, r] of [[0.6, 8.2, 0, 4.2], [-3.4, 8.8, 1, 3.4], [3.2, 7.4, -1.5, 3.2], [-0.5, 10.6, -1, 3.0], [1.5, 7.2, 2.6, 2.8]]) b.geo(m.leaf, new THREE.IcosahedronGeometry(r, 1), [o[0] + ax * du + tx * dv, H + dy - 1.5, o[1] + az * du + tz * dv], [du, dv, 0], [1, 0.72, 1]);
      for (let k = 0; k < 7; k++) { const s = -0.8 + k * 0.75 + hash(k, gx) * 0.4, f = -GD / 2 - 0.12; rod(M.bark, [o[0] + ax * s + tx * (f + 1.2), H + 0.3, o[1] + az * s + tz * (f + 1.2)], [o[0] + ax * (s + hash(k, 3) * 0.8 - 0.4) + tx * (f + 1.2), hash(k, 5) * 2.2, o[1] + az * (s + hash(k, 3) * 0.8 - 0.4) + tz * (f + 1.2)], 0.07 + hash(k, 7) * 0.07, 5); }
    }
  }

  // ---------------------------------------------------------------- lawn, ponds, paths
  const pond = (u) => rect(u - 21.5, u + 21.5, POND_V - 15.5, POND_V + 15.5);
  const ponds = [pond(-POND_U), pond(POND_U)];
  res.lawns.push({ pts: BANK, holes: ponds });
  for (const p of ponds) {
    res.water.push({ pts: p, y: -0.45 });
    for (let i = 0; i < 4; i++) { const P = p[i], Q = p[(i + 1) % 4]; b.span(m.laterite, P, Q, -1, 0.62, 0.7, { tile: 1.6 }); b.span(m.stone, P, Q, 0.62, 0.72, 0.86, { tile: 1 }); ctx.coll.seg(P, Q, 0.7, -1, 1.4); }
  }
  for (const u of [-POND_U, POND_U]) noTree(u - 24, u + 24, POND_V - 18, POND_V + 18);
  const path = (u0, u1, v0, v1) => { res.paved.push(rect(u0, u1, v0, v1)); noTree(u0 - 1.5, u1 + 1.5, v0 - 1.5, v1 + 1.5); };
  path(-2.6, 2.6, 16, 80); path(-14, 14, 80, 108); path(-2.6, 2.6, 108, 128); path(-17, 17, 126, 147); path(-2.6, 2.6, 168, 297); path(-2.6, 2.6, 329, 380);
  path(-196, -2.6, 197, 201); path(2.6, 192, 207, 211);
  res.paved.push(Array.from({ length: 32 }, (_, i) => { const a = i / 32 * Math.PI * 2; return F(Math.cos(a) * 16, PLAZA_V + Math.sin(a) * 16); })); noTree(-18, 18, PLAZA_V - 18, PLAZA_V + 18);

  // ---------------------------------------------------------------- flag tower (Kỳ đài, 18 m)
  {
    const v = TOWER_V, T1 = 2.2, T2 = 4.0;
    box(m.laterite, 17, T1, 17, 0, T1 / 2, v, 1.6); ctx.floor(rect(-8.5, 8.5, v - 8.5, v + 8.5), T1); collBox(-8.5, 8.5, v - 8.5, v + 8.5, 0, T1 - 0.45);
    box(m.towerBrick, 10, T2 - T1, 10, 0, (T1 + T2) / 2, v, 0.7); ctx.floor(rect(-5, 5, v - 5, v + 5), T2); collBox(-5, 5, v - 5, v + 5, T1, T2 - 0.45);
    box(m.stone, 17.4, 0.14, 17.4, 0, T1 + 0.02, v, 1); box(m.stone, 10.3, 0.14, 10.3, 0, T2 + 0.02, v, 1);
    // stairs on the east and west sides, then up to the second step on the north and south
    for (const s of [-1, 1]) { stairs(m.laterite, s * (8.5 + 4.4), v, 'u', -s, 3.2, 11, 0, 0.2, 0.4, 1.6); stairs(m.towerBrick, 0, v + s * (5 + 3.6), 'v', -s, 2.6, 9, T1, 0.2, 0.4, 0.7); }
    // cream balustrades round both steps (open where the stairs arrive)
    const rail = (half, y, gapU, gapV) => {
      for (const s of [-1, 1]) {
        for (const [a0, a1] of gapV ? [[-half, -gapV], [gapV, half]] : [[-half, half]]) { box(m.cream, a1 - a0, 0.85, 0.22, (a0 + a1) / 2, y + 0.43, v + s * (half - 0.11)); collBox(a0, a1, v + s * (half - 0.11) - 0.12, v + s * (half - 0.11) + 0.12, y, y + 1.2); }
        for (const [a0, a1] of gapU ? [[-half, -gapU], [gapU, half]] : [[-half, half]]) { box(m.cream, 0.22, 0.85, a1 - a0, s * (half - 0.11), y + 0.43, v + (a0 + a1) / 2); collBox(s * (half - 0.11) - 0.12, s * (half - 0.11) + 0.12, v + a0, v + a1, y, y + 1.2); }
        for (const t of [-1, 1]) box(m.cream, 0.42, 1.15, 0.42, s * (half - 0.2), y + 0.57, v + t * (half - 0.2));
      }
    };
    rail(8.5, T1, 1.7, 0); rail(5, T2, 0, 1.4);
    // the hexagonal brick shaft with its rows of round openings, the lantern and the flag
    const SH = 11.2, R0 = 2.35, R1 = 1.85;
    geo(m.towerBrick, uvScale(new THREE.CylinderGeometry(R1, R0, SH, 6), 3), 0, T2 + SH / 2, v);
    geo(m.cream, new THREE.CylinderGeometry(R0 + 0.25, R0 + 0.35, 0.5, 6), 0, T2 + 0.25, v);
    for (let f = 0; f < 6; f++) for (let k = 0; k < 6; k++) {
      const y = 1.5 + k * 1.6, r = (R0 + (R1 - R0) * (y / SH)) * Math.cos(Math.PI / 6) + 0.03, a = f * Math.PI / 3 + Math.PI / 6;
      geo(m.cream, new THREE.CircleGeometry(0.3, 12), Math.sin(a) * r, T2 + y, v - Math.cos(a) * r, a);
      geo(m.iron, new THREE.CircleGeometry(0.13, 10), Math.sin(a) * (r + 0.012), T2 + y, v - Math.cos(a) * (r + 0.012), a);
    }
    const y1 = T2 + SH;
    geo(m.gold, new THREE.CylinderGeometry(R1 + 0.5, R1 + 0.1, 0.5, 6), 0, y1 + 0.25, v);
    geo(m.cream, new THREE.CylinderGeometry(R1 + 0.35, R1 + 0.5, 0.25, 6), 0, y1 + 0.62, v);
    geo(m.gold, new THREE.CylinderGeometry(1.15, 1.3, 1.5, 6), 0, y1 + 1.5, v);
    geo(m.towerBrick, new THREE.ConeGeometry(1.5, 0.9, 6), 0, y1 + 2.7, v);
    geo(M.steel, new THREE.CylinderGeometry(0.05, 0.06, 5.4, 8), 0, y1 + 5.4, v);
    geo(M.flag, new THREE.PlaneGeometry(2.7, 1.8), 1.4, y1 + 7.1, v);
    collBox(-2.2, 2.2, v - 2.2, v + 2.2, T2, y1);
    noTree(-16, 16, v - 16, v + 16);
    // old cannons at the corners of the terrace
    for (const [su, sv] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) {
      box(M.woodDark, 0.9, 0.5, 1.5, su * 11.5, 0.25, v + sv * 11.5); const [x, z] = F(su * 11.5, v + sv * 11.5);
      rod(m.iron, [x - FW[0] * 1.2 * sv, 0.62, z - FW[1] * 1.2 * sv], [x + FW[0] * 1.3 * sv, 0.9, z + FW[1] * 1.3 * sv], 0.17, 10);
      collBox(su * 11.5 - 0.5, su * 11.5 + 0.5, v + sv * 11.5 - 1.3, v + sv * 11.5 + 1.3, 0, 1);
    }
  }
  // ---------------------------------------------------------------- Vọng Cung gate (three bays, double roof)
  {
    const v = GATE_V, H = 4.3;
    for (const [u0, u1] of [[-5.6, -4.3], [-2.7, -1.35], [1.35, 2.7], [4.3, 5.6]]) { box(m.brick, u1 - u0, H, 4, (u0 + u1) / 2, H / 2, v, 0.7); collBox(u0, u1, v - 2, v + 2, 0, H); }
    box(m.brick, 11.2, 1.1, 4, 0, H - 0.55, v, 0.7); box(m.brick, 1.6, 0.9, 4, -3.5, 2.95, v, 0.7); box(m.brick, 1.6, 0.9, 4, 3.5, 2.95, v, 0.7);
    geo(m.roof, templeRoof(13.6, 7, 2, { lift: 0.9 }), 0, H, v);
    box(m.lattice, 4.6, 1.3, 2.4, 0, H + 2.2, v); geo(m.roof, templeRoof(7.4, 4.6, 1.5, { lift: 0.7 }), 0, H + 2.85, v);
    box(m.cream, 3.4, 0.3, 0.3, 0, H + 4.45, v);
    noTree(-9, 9, v - 6, v + 6);
  }
  // ---------------------------------------------------------------- Điện Kính Thiên
  {
    const v = HALL_V, PY = 1.0, W = 24, D = 12, EH = 4.1;        // platform top, hall plan, eaves above the platform
    box(m.stone, 29, PY, 19, 0, PY / 2, v, 1); ctx.floor(rect(-14.5, 14.5, v - 9.5, v + 9.5), PY); collBox(-14.5, 14.5, v - 9.5, v + 9.5, 0, PY - 0.45);
    for (const u of [-9, 0, 9]) stairs(m.stone, u, v - 9.5 - 2, 'v', 1, 4, 5, 0, 0.2, 0.4, 1);
    stairs(m.stone, 0, v + 9.5 + 2, 'v', -1, 4, 5, 0, 0.2, 0.4, 1);
    for (const [u0, u1] of [[-14.5, -11], [-7, -2], [2, 7], [11, 14.5]]) { box(m.stone, u1 - u0, 0.8, 0.24, (u0 + u1) / 2, PY + 0.4, v - 9.38); collBox(u0, u1, v - 9.5, v - 9.26, PY, PY + 1.1); }
    for (const s of [-1, 1]) { box(m.stone, 0.24, 0.8, 19, s * 14.38, PY + 0.4, v); collBox(s * 14.38 - 0.12, s * 14.38 + 0.12, v - 9.5, v + 9.5, PY, PY + 1.1); }
    // body: brick ends and back, brick wings with round windows in front, wooden doors between them
    const y0 = PY, yc = PY + EH / 2, f = v - D / 2;
    for (const s of [-1, 1]) { box(m.brick, 0.6, EH, D, s * (W / 2 - 0.3), yc, v, 0.7); box(m.brick, 4.2, EH, 0.6, s * (W / 2 - 2.1), yc, f + 0.3, 0.7); }
    box(m.brick, W, EH, 0.6, 0, yc, v + D / 2 - 0.3, 0.7);
    box(m.wood, W - 8.4, EH - 0.5, 0.18, 0, y0 + (EH - 0.5) / 2, f + 0.7); box(m.lattice, W - 8.4, 0.5, 0.3, 0, y0 + EH - 0.25, f + 0.6);
    for (let i = 0; i < 9; i++) box(m.lattice, 0.09, EH - 0.6, 0.24, -7.8 + i * 1.95, y0 + (EH - 0.6) / 2, f + 0.62);
    for (const s of [-1, 1]) {
      const [x, z] = F(s * (W / 2 - 2.1), f - 0.02);
      b.geo(m.cream, new THREE.RingGeometry(0.62, 0.9, 24), [x - FW[0] * 0.02, y0 + 2.1, z - FW[1] * 0.02], [0, RY, 0]);
      b.geo(m.lattice, new THREE.CircleGeometry(0.62, 24), [x - FW[0] * 0.01, y0 + 2.1, z - FW[1] * 0.01], [0, RY, 0]);
    }
    for (let i = 0; i < 6; i++) geo(m.wood, new THREE.CylinderGeometry(0.2, 0.23, EH, 10), -7.6 + i * 3.04, y0 + EH / 2, f - 1.5);   // veranda columns
    collBox(-W / 2, W / 2, f, v + D / 2, PY, PY + EH);
    // the double roof (chồng diêm): wide lower roof, a lattice band, the upper roof with its ridge
    geo(m.roof, templeRoof(W + 4.2, D + 5.4, 2.6, { ridge: 13, lift: 1.25 }), 0, y0 + EH, v - 0.6);
    box(m.lattice, 14.5, 1.5, 6.2, 0, y0 + EH + 2.3, v - 0.6);
    for (let i = 0; i < 13; i++) for (const s of [-1, 1]) box(m.wood, 0.1, 1.2, 0.08, -6.9 + i * 1.15, y0 + EH + 2.35, v - 0.6 + s * 3.13);
    geo(m.roof, templeRoof(19, 10.4, 2.3, { ridge: 10, lift: 1.1 }), 0, y0 + EH + 3.05, v - 0.6);
    box(m.cream, 10.4, 0.45, 0.4, 0, y0 + EH + 5.5, v - 0.6);
    for (const s of [-1, 1]) { const t = new THREE.TorusGeometry(0.55, 0.13, 6, 12, Math.PI * 1.4); geo(m.cream, t, s * 5.5, y0 + EH + 6.0, v - 0.6, s > 0 ? Math.PI : 0); }
    // festival flags in the brick courtyard, two classic lamp posts
    for (const u of [-13, -5, 5, 13]) { const [x, z] = F(u, v - 13.5); rod(m.iron, [x, 0, z], [x, 4.2, z], 0.035, 6); b.geo(m.flags, new THREE.PlaneGeometry(0.9, 1.7), [x + RT[0] * 0.48, 3.3, z + RT[1] * 0.48], [0, RY, 0]); }
    noTree(-19, 19, v - 14, v + 15);
  }
  // classic lamp posts with five globes (as in the photo by the pond)
  const lampPost = (u, v) => {
    const [x, z] = F(u, v);
    b.geo(m.iron, new THREE.CylinderGeometry(0.07, 0.13, 3.5, 10), [x, 1.75, z]); b.geo(m.iron, new THREE.CylinderGeometry(0.2, 0.26, 0.5, 10), [x, 0.25, z]);
    b.geo(M.lamp, new THREE.SphereGeometry(0.24, 12, 10), [x, 3.85, z]);
    for (let k = 0; k < 4; k++) { const a = k * Math.PI / 2 + 0.6, px = x + Math.cos(a) * 0.55, pz = z + Math.sin(a) * 0.55; rod(m.iron, [x, 2.95, z], [px, 3.15, pz], 0.03, 5); b.geo(M.lamp, new THREE.SphereGeometry(0.19, 10, 8), [px, 3.38, pz]); }
    ctx.coll.box(x, z, 0.15, 0.15, 1, 0, 0, 3);
  };
  for (const s of [-1, 1]) { for (const v of [22, 44, 84, 104, 132, 172, 200, 230, 260, 290]) lampPost(s * 4.2, v); lampPost(s * 17, PLAZA_V); }
  // ---------------------------------------------------------------- aircraft on show, the notice board
  const mig = (u, v, yaw) => {
    const [x, z] = F(u, v), ry = RY + yaw, cs = Math.cos(ry), sn = Math.sin(ry), P = (lx, y, lz) => [x + lx * cs + lz * sn, y, z - lx * sn + lz * cs];
    rod(m.silver, P(-6, 1.9, 0), P(4.6, 1.9, 0), 0.62, 14);
    b.geo(m.silver, new THREE.ConeGeometry(0.62, 2.0, 14), P(5.6, 1.9, 0), [0, ry, -Math.PI / 2]); b.geo(m.olive, new THREE.ConeGeometry(0.3, 1.3, 10), P(6.5, 1.9, 0), [0, ry, -Math.PI / 2]);
    b.geo(m.iron, new THREE.CylinderGeometry(0.5, 0.56, 0.5, 14), P(-6.2, 1.9, 0), [0, ry, Math.PI / 2]);
    const wing = new THREE.Shape(); wing.moveTo(2, 0); wing.lineTo(-2.6, 3.6); wing.lineTo(-3, 3.6); wing.lineTo(-3, 0); wing.closePath();
    for (const s of [1, -1]) { const g = new THREE.ExtrudeGeometry(wing, { depth: 0.12, bevelEnabled: false }); g.rotateX(s * Math.PI / 2); g.translate(0, s > 0 ? 0 : 0.12, 0); b.geo(m.silver, g, P(0, 1.75, 0), [0, ry, 0]); }
    const fin = new THREE.Shape(); fin.moveTo(-2.2, 0); fin.lineTo(-5.2, 2.6); fin.lineTo(-6, 2.6); fin.lineTo(-6, 0); fin.closePath();
    const fg = new THREE.ExtrudeGeometry(fin, { depth: 0.1, bevelEnabled: false }); fg.translate(0, 0, -0.05); b.geo(m.silver, fg, P(0, 2.4, 0), [0, ry, 0]);
    b.geo(M.glass, new THREE.SphereGeometry(0.5, 12, 8), P(2.6, 2.4, 0), [0, ry, 0], [1.9, 0.8, 0.8]);
    for (const [lx, lz] of [[3.2, 0], [-2, 1.2], [-2, -1.2]]) rod(m.iron, P(lx, 0, lz), P(lx, 1.4, lz * 0.5), 0.07, 6);
    box(m.stone, 15, 0.12, 9, u, 0.06, v); const [bx, bz] = F(u, v); ctx.coll.box(bx, bz, 6.6, 0.9, cs, -sn, 0, 3); noTree(u - 10, u + 10, v - 8, v + 8);
  };
  mig(-33.6, 320.6, 0.35); mig(-73.3, 316, 0.2);
  {   // Mi-8 helicopter
    const u = -53.2, v = 319, [x, z] = F(u, v), ry = RY + 0.3, cs = Math.cos(ry), sn = Math.sin(ry), P = (lx, y, lz) => [x + lx * cs + lz * sn, y, z - lx * sn + lz * cs];
    b.geo(m.olive, new THREE.SphereGeometry(1, 16, 12), P(1, 2.2, 0), [0, ry, 0], [4.2, 1.35, 1.3]);
    rod(m.olive, P(-2.5, 2.7, 0), P(-9.5, 3.3, 0), 0.32, 10); rod(m.olive, P(-9.3, 3.3, 0), P(-10.2, 5.2, 0), 0.2, 8);
    b.geo(M.glass, new THREE.SphereGeometry(1, 12, 10), P(4.3, 2.2, 0), [0, ry, 0], [1.2, 1.05, 1.15]);
    rod(m.iron, P(0.6, 3.4, 0), P(0.6, 4.2, 0), 0.16, 8);
    for (let k = 0; k < 5; k++) { const a = k * Math.PI * 2 / 5; rod(m.iron, P(0.6, 4.15, 0), P(0.6 + Math.cos(a) * 9, 4.0, Math.sin(a) * 9), 0.09, 4); }
    for (let k = 0; k < 3; k++) { const a = k * Math.PI * 2 / 3; rod(m.iron, P(-10.2, 5.2, 0.25), P(-10.2 + Math.cos(a) * 1.6, 5.2 + Math.sin(a) * 1.6, 0.25), 0.05, 4); }
    for (const [lx, lz] of [[3.6, 0], [-0.6, 1.5], [-0.6, -1.5]]) { rod(m.iron, P(lx, 0.3, lz), P(lx, 1.4, lz * 0.6), 0.08, 6); b.geo(m.iron, new THREE.CylinderGeometry(0.3, 0.3, 0.2, 10), P(lx, 0.3, lz), [0, ry, Math.PI / 2]); }
    box(m.stone, 17, 0.12, 9, u, 0.06, v); ctx.coll.box(x, z, 7, 1.4, cs, -sn, 0, 3.6); noTree(u - 11, u + 11, v - 9, v + 9);
  }
  { const [x, z] = F(7.5, -30.5); b.box(m.stone, 3.4, 0.5, 0.6, x, 0.25, z, { ry: RY }); b.box(m.stone, 3.0, 1.7, 0.28, x, 1.35, z, { ry: RY }); b.geo(m.board, new THREE.PlaneGeometry(2.8, 1.5), [x - FW[0] * 0.15, 1.35, z - FW[1] * 0.15], [0, RY, 0]); ctx.coll.box(x, z, 1.7, 0.35, RT[0], RT[1], 0, 2.3); }

  // ---------------------------------------------------------------- Ngô Quyền monument in the flower garden north of the citadel
  {
    const [x, z] = C(47, 347), bronze = std({ color: 0x6b4a2b, roughness: 0.45, metalness: 0.7, name: 'bronze' });
    b.box(m.stone, 9, 0.4, 9, x, 0.2, z); b.box(m.stone, 6.4, 0.4, 6.4, x, 0.6, z); b.box(m.stone, 3, 3.6, 3, x, 2.6, z); b.box(m.stone, 3.5, 0.3, 3.5, x, 4.55, z);
    ctx.floor([[x - 4.5, z - 4.5], [x + 4.5, z - 4.5], [x + 4.5, z + 4.5], [x - 4.5, z + 4.5]], 0.4); ctx.floor([[x - 3.2, z - 3.2], [x + 3.2, z - 3.2], [x + 3.2, z + 3.2], [x - 3.2, z + 3.2]], 0.8);
    ctx.coll.box(x, z, 1.5, 1.5, 1, 0, 0.8, 6);
    b.geo(bronze, new THREE.CylinderGeometry(0.42, 0.72, 2.3, 12), [x, 5.85, z]);                       // robe
    b.geo(bronze, new THREE.CylinderGeometry(0.5, 0.42, 1.1, 12), [x, 7.5, z]);                         // chest
    b.geo(bronze, new THREE.SphereGeometry(0.33, 14, 10), [x, 8.4, z]); b.geo(bronze, new THREE.ConeGeometry(0.36, 0.32, 10), [x, 8.78, z]);   // head, helmet
    b.box(bronze, 1.5, 2.6, 0.12, x, 6.6, z - 0.5);                                                        // cloak
    rod(bronze, [x - 0.5, 7.8, z], [x - 0.75, 6.7, z + 0.35], 0.14, 8); rod(bronze, [x + 0.5, 7.8, z], [x + 0.8, 6.9, z + 0.5], 0.14, 8);
    rod(bronze, [x + 0.8, 4.75, z + 0.55], [x + 0.8, 7.6, z + 0.55], 0.05, 6);                             // sword resting on the plinth
    const c = document.createElement('canvas'); c.width = 384; c.height = 192; const g = c.getContext('2d'); g.fillStyle = '#5a1f17'; g.fillRect(0, 0, 384, 192); g.fillStyle = '#f4dc8c'; g.textAlign = 'center'; g.font = '800 52px "Segoe UI", Arial'; g.fillText('NGÔ QUYỀN', 192, 88); g.font = '600 34px "Segoe UI", Arial'; g.fillText('898 – 944', 192, 146);
    const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace;
    b.geo(std({ map: t, roughness: 0.6, name: 'ngoQuyenPlate' }), new THREE.PlaneGeometry(2.2, 1.1), [x, 2.9, z + 1.52]);
  }
  // ---------------------------------------------------------------- the walk round the moat, as it is in the street today:
  // a wide walk paved in red brick between the street and the balustrade, a row of old trees, festival banners on
  // posts; and trees on the inner bank, so that from the street the wall is half hidden behind them
  {
    const cen = BANK.reduce((s, p) => [s[0] + p[0] / BANK.length, s[1] + p[1] / BANK.length], [0, 0]), ref = Math.sign(polyArea(rect(0, 1, 0, 1)));
    const nearGate = (p, r) => BRIDGES.some(br => br.some(q => dist(p, q) < r)) || CROSS.some(x => dist(p, x.a) < r || dist(p, x.o) < r);
    const onRoad = (x, z, pad) => !!ctx.town?.onRoad?.(x, z, pad);
    const WALK = 8; let k = 0;
    for (const line of [OUT_W, OUT_E]) for (let i = 0; i < line.length - 1; i++) {
      const P = line[i], Q = line[i + 1], L = dist(P, Q); if (L < 1) continue;
      let nx = -(Q[1] - P[1]) / L, nz = (Q[0] - P[0]) / L; const mid = lerp2(P, Q, 0.5); if ((mid[0] - cen[0]) * nx + (mid[1] - cen[1]) * nz < 0) { nx = -nx; nz = -nz; }
      const quad = [P, Q, [Q[0] + nx * WALK, Q[1] + nz * WALK], [P[0] + nx * WALK, P[1] + nz * WALK]]; if (Math.sign(polyArea(quad)) !== ref) quad.reverse();
      quad.col = [1, 0.7, 0.58]; res.paved.push(quad);
      for (let s = 3; s < L; s += 10, k++) {
        const [x, z] = lerp2(P, Q, s / L), tx = x + nx * 3.2, tz = z + nz * 3.2;
        if (!nearGate([tx, tz], 9) && !onRoad(tx, tz, 0.6)) ctx.trees.push([tx, tz, 1.5 + hash(k, 61) * 0.6, 2]);
        const fx = x + nx * 6.4 + (Q[0] - P[0]) / L * 5, fz = z + nz * 6.4 + (Q[1] - P[1]) / L * 5;
        if (k % 3 === 0 && !nearGate([fx, fz], 7) && !onRoad(fx, fz, 0.4)) {
          rod(m.iron, [fx, 0, fz], [fx, 4.4, fz], 0.04, 6); const ry = Math.atan2(-(Q[1] - P[1]), Q[0] - P[0]);
          b.geo(m.flags, new THREE.PlaneGeometry(0.8, 1.8), [fx + (Q[0] - P[0]) / L * 0.45, 3.4, fz + (Q[1] - P[1]) / L * 0.45], [0, ry, 0]);
        }
      }
    }
    const slope = inset(BANK, 2.8);
    for (let i = 0; i < slope.length; i++) {
      const P = slope[i], Q = slope[(i + 1) % slope.length], L = dist(P, Q);
      for (let s = 2; s < L; s += 8, k++) { const p = lerp2(P, Q, s / L); if (!nearGate(p, 13) && !gates.some(g => dist(p, g.c) < 14)) ctx.trees.push([p[0], p[1], 1.2 + hash(k, 67) * 0.5, 2]); }
    }
  }
  // ---------------------------------------------------------------- old trees inside the walls
  const inner = inset(BANK, 14);
  res.blocked = (x, z) => { if (!pointInPoly(x, z, res.moatOuter)) return false; if (!pointInPoly(x, z, inner)) return true; const [u, v] = UV(x, z); return blockers.some(r => u > r[0] && u < r[1] && v > r[2] && v < r[3]); };
  for (let i = 0; i < 900 && ctx.trees.length < 4000; i++) {
    const u = (hash(i, 41) - 0.5) * 420, v = hash(i, 43) * 400, [x, z] = F(u, v);
    if (hash(i, 47) < 0.72 && pointInPoly(x, z, inner) && !res.blocked(x, z)) ctx.trees.push([x, z, 1.1 + hash(i, 53) * 0.9, 2]);
  }
  void world; void ox; void oz;
  return res;
}

function boardTexture() {
  const c = document.createElement('canvas'); c.width = 560; c.height = 300; const g = c.getContext('2d');
  g.fillStyle = '#5a1f17'; g.fillRect(0, 0, 560, 300); g.strokeStyle = '#e8c66a'; g.lineWidth = 6; g.strokeRect(10, 10, 540, 280);
  g.fillStyle = '#f4dc8c'; g.textAlign = 'center'; g.font = '800 44px "Segoe UI", Arial'; g.fillText('THÀNH CỔ SƠN TÂY', 280, 84);
  g.font = '600 24px "Segoe UI", Arial'; g.fillStyle = '#fff3d0';
  ['Xây năm 1822, đời vua Minh Mạng', 'Tường thành bằng đá ong', 'Di tích lịch sử – kiến trúc quốc gia (1994)'].forEach((t, i) => g.fillText(t, 280, 140 + i * 42));
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return t;
}
function festivalFlag() {
  const c = document.createElement('canvas'); c.width = 128; c.height = 240; const g = c.getContext('2d');
  ['#1e88e5', '#e53935', '#fdd835', '#43a047', '#d81b60'].forEach((col, i) => { g.fillStyle = col; g.fillRect(i * 11, i * 20, 128 - i * 22, 240 - i * 40); });
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t;
}
