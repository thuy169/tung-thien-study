// One piece of the town outside the school, built from real map data (streets, house plots, parks:
// © OpenStreetMap contributors, ODbL – see tools/bake-region.mjs). region.js builds the 300 m cells around the
// player with it (cfg.rect, data already in the school's coordinates) and, once, the old citadel of Sơn Tây
// (cfg.citadel: local axes x = east, z = south from the middle of the citadel, turned by cfg.rot into the world).
import { rowRings, unpackRow } from './rows.js';
import * as THREE from 'three';
import { Builder, pointInPoly } from './kit.js';
import { Mesher, hash, lerp2, polyArea, centroid, lin, tileUV, FRONT, frontAtlas, frontMaterial, signAtlas, signUV, SIGNS, COMMON_SIGNS, INSIDE, streetAtlas, streetUV, roofTileTexture } from './townkit.js';
import { buildCitadel, CITADEL } from './citadel.js';
import { OPEN_SHOPS } from './streetshops.js';
import { buildLandmark } from './landmarks.js';

export const SONTAY = { id: 'sontay', name: 'Sơn Tây', ox: 1812, oz: -3322, radius: 470, file: 'data/sontay.json' };
const G0 = 3.6, FLOOR = 3.3;
const WALLS = ['#f3e6c4', '#f6efe0', '#ead9a2', '#f4cf63', '#fbe7a1', '#cfe3d4', '#d5e6f0', '#f4d3c4', '#e8b79a', '#fdfcf8', '#e3e0d8', '#c9d6c0', '#f0cfa0', '#b9d3e6', '#f7d9de', '#d8c7b0', '#9fc5b8', '#e6a57e'].map(lin);
const ROOFS = ['#a4472f', '#8f3b28', '#b5563a', '#7c4a3a', '#9c5a40'].map(lin), METAL = ['#3f6ea8', '#8a2f2a', '#5f7f6a', '#8c9197'].map(lin);
const LATERITE = ['#a8683f', '#b47848', '#9c5f3c', '#c08a58', '#8f5a3a'].map(lin);
const CEMENT = lin('#b4b0a6'), DECK = lin('#a8a49b'), TRIM = lin('#f7f5ef');
/** Places to travel to (local coordinates; yaw = the way the player looks). */
export const TOWN_PLACES = [
  ...CITADEL.places,
  { name: 'Vườn hoa – Tượng đài Ngô Quyền', x: 71, z: -250, yaw: 0.4 },
  { name: 'Nhà thờ Sơn Tây', x: 166, z: -398, yaw: -0.3 },
  { name: 'Sân vận động Sơn Tây', x: -292, z: 148, yaw: 1.2 },
];

const EMPTY = { roads: [], buildings: [], green: [], water: [], plaza: [], rivers: [], labels: [] };
let SHARED = null;
/** Materials and repeated shapes shared by every piece of the town. */
function shared(M) {
  if (SHARED) return SHARED;
  const std = (o) => new THREE.MeshStandardMaterial(o), off = (mat, f, name, extra = {}) => { const m = mat.clone(); m.polygonOffset = true; m.polygonOffsetFactor = f; m.polygonOffsetUnits = f; m.name = name; Object.assign(m, extra); return m; };
  const ground = M.concrete.clone(); ground.color.set('#b9ad98'); ground.name = 'townGround';
  const field = M.grass.clone(); field.color.multiplyScalar(0.9); field.name = 'townField';
  return SHARED = {
    ground, field, lawn: off(M.grass, -1, 'townGrass', { vertexColors: true }), paver: off(M.pavers, -2, 'townPavers', { vertexColors: true }), asphalt: off(M.asphalt, -3, 'townAsphalt', { color: new THREE.Color(1.75, 1.75, 1.72) }),      // sun-bleached grey, as the streets of Sơn Tây look
    water: std({ color: 0x3d6b63, roughness: 0.1, metalness: 0.15, envMapIntensity: 1.3, name: 'townWater', polygonOffset: true, polygonOffsetFactor: -1, polygonOffsetUnits: -1 }),
    paint: std({ color: 0xf2f2ee, roughness: 0.7, vertexColors: true, polygonOffset: true, polygonOffsetFactor: -4, polygonOffsetUnits: -4, name: 'townPaint' }),
    plain: std({ vertexColors: true, roughness: 0.9, name: 'townPlain' }), tiled: std({ vertexColors: true, map: roofTileTexture(), roughness: 0.85, side: THREE.DoubleSide, name: 'townRoof' }),
    front: frontMaterial(frontAtlas()), signs: std({ map: signAtlas(), roughness: 0.6, vertexColors: true, name: 'townSigns' }), leaf: std({ color: 0xffffff, roughness: 1, flatShading: true, name: 'townLeaf' }),
    geo: { trunk: new THREE.CylinderGeometry(0.16, 0.26, 3.4, 7), crown: [new THREE.IcosahedronGeometry(2.3, 1), new THREE.IcosahedronGeometry(1.7, 1), new THREE.IcosahedronGeometry(1.6, 1)], pole: new THREE.CylinderGeometry(0.07, 0.11, 7.2, 8), arm: new THREE.BoxGeometry(1.9, 0.09, 0.09), head: new THREE.BoxGeometry(0.6, 0.12, 0.28) },
  };
}
const put = (root, mesher, mat, opt) => { if (mesher.p.length) root.add(mesher.build(mat, opt)); };

export class Town {
  constructor(world, cfg = SONTAY) {
    this.world = world; this.cfg = cfg; this.ready = false; this.loading = null; this.data = cfg.data || (cfg.file ? null : EMPTY); this.colls = []; this.own = []; this.acts = [];
    const rot = cfg.rot || 0, cs = Math.cos(rot), sn = Math.sin(rot);
    this.T = (p) => [cfg.ox + p[0] * cs + p[1] * sn, cfg.oz - p[0] * sn + p[1] * cs];
    this.Tinv = (x, z) => { const dx = x - cfg.ox, dz = z - cfg.oz; return [dx * cs - dz * sn, dx * sn + dz * cs]; };
    const r = cfg.rect;
    this.inB = r ? (x, z, pad = 0) => x >= r[0] - pad && x <= r[1] + pad && z >= r[2] - pad && z <= r[3] + pad : (x, z, pad = 0) => Math.hypot(x, z) < cfg.radius + pad;
    this.places = cfg.citadel ? TOWN_PLACES.map(p => { const [x, z] = this.T([p.x, p.z]); return { ...p, x, z, yaw: p.yaw + rot, town: cfg.id, region: true }; }) : [];
  }
  /** Take this piece out of the world again. */
  dispose() {
    this.world.coll.removeAll(this.colls); this.colls = [];
    this.world.removeInteracts(this.acts); for (const it of this.acts) OPEN_SHOPS.delete(it.shop); this.acts = [];
    if (!this.root) return;
    this.root.traverse(o => { if (o.geometry && !o.userData.sharedGeo) o.geometry.dispose(); });
    for (const m of this.own) { m.map?.dispose(); m.dispose(); }
    this.root.removeFromParent(); this.root = null; this.ready = false;
  }
  /** Is this spot (world coordinates) in the town? */
  has(x, z) { return Math.hypot(x - this.cfg.ox, z - this.cfg.oz) < this.cfg.radius + 260; }
  /** Load the map data and build the town (once). */
  ensure() {
    return this.loading ||= (async () => {
      if (!this.data) { const r = await fetch(this.cfg.file); if (!r.ok) throw new Error('Không tải được bản đồ ' + this.cfg.name); this.data = await r.json(); await new Promise(res => setTimeout(res, 30)); }
      this.build(); this.ready = true;
    })().catch((e) => { this.loading = null; throw e; });
  }

  build() {
    const d = this.data, W = this.world, M = W.M, { ox, oz } = this.cfg, T = this.T, rot = this.cfg.rot || 0, cs = Math.cos(rot), sn = Math.sin(rot);
    const keep = (c) => { if (c) this.colls.push(c); return c; };
    const root = this.root = new THREE.Group(); root.name = 'town-' + this.cfg.id; root.position.set(ox, 0, oz); root.rotation.y = rot; root.updateMatrix(); root.matrixAutoUpdate = false; W.root.add(root);
    const m = (p) => [p[0] / 10, p[1] / 10];
    this.roads = d.roads.map(r => ({ ...r, p: r.p.map(m) }));
    this.med = (d.med || []).map(r => ({ w: r.w, p: r.p.map(m) }));
    this.houses = d.buildings.map(b => ({ ...b, r: b.r.map(m) }));
    // rows of houses put along the streets where the map data has none (tools/fill-houses.mjs), and low walls where no house can stand
    for (const w of d.fill || []) for (const q of rowRings(unpackRow(w.p), w.d)) this.houses.push({ r: q, f: (w.s || hash(q[0][0], q[0][1], 7) < 0.22 ? '2' : '3') + '000', row: 1, ...(w.v ? { v: 1 } : {}) });
    this.walls = (d.wall || []).map(unpackRow);
    this.green = d.green.map(g => ({ k: g.k, r: g.r.map(m) })); this.water = d.water.map(r => r.map(m)); this.plaza = d.plaza.map(r => r.map(m));
    this.rivers = d.rivers.map(r => ({ w: r.w, p: r.p.map(m) })); this.labels = d.labels.map(l => ({ ...l, p: m(l.p) }));
    // helpers shared with citadel.js
    const b = this.b = new Builder();
    const ctx = this.ctx = {
      town: this, world: W, M, b, root, ox, oz, SH: shared(M),
      coll: {
        seg: (P, Q, t, y0, y1) => keep(W.coll.seg(T(P), T(Q), t, y0, y1)),
        box: (cx, cz, hx, hz, ax, az, y0, y1) => { const c = T([cx, cz]); return keep(W.coll.add(c[0], c[1], hx, hz, ax * cs + az * sn, -ax * sn + az * cs, y0, y1)); },
        post: (x, z, r, h) => { const c = T([x, z]); return keep(W.coll.aabb(c[0] - r, c[0] + r, c[1] - r, c[1] + r, 0, h)); },
      },
      floor: (pts, y) => W.fl.poly(pts.map(T), y),
      plain: new Mesher(), tiled: new Mesher(), trees: [], lamps: [],
    };
    this.bGrid = new Map();
    this.houses.forEach((h, i) => { const xs = h.r.map(p => p[0]), zs = h.r.map(p => p[1]); for (let x = Math.floor(Math.min(...xs) / 16); x <= Math.floor(Math.max(...xs) / 16); x++) for (let z = Math.floor(Math.min(...zs) / 16); z <= Math.floor(Math.max(...zs) / 16); z++) { const k = x + ',' + z; if (!this.bGrid.has(k)) this.bGrid.set(k, []); this.bGrid.get(k).push(i); } });

    // the citadel: walls, gates, moat, flag tower, Kính Thiên hall… (only in the piece that holds it)
    const cit = this.cfg.citadel ? buildCitadel(ctx) : { moatOuter: null, lawns: [], paved: [], water: [], blocked: this.cfg.blocked || (() => false) };
    if (this.cfg.citadel) this.citadel = cit;
    this.buildGround(ctx, cit);
    this.buildRoads(ctx);
    this.buildHouses(ctx);
    this.marks = (d.lm || []).flatMap(l => l[7].map(r => r.map(m)));      // footprints of the hand-made places, for the small map
    for (const l of d.lm || []) buildLandmark(ctx, l);
    this.buildGreenery(ctx, cit);

    put(root, ctx.plain, ctx.SH.plain); put(root, ctx.tiled, ctx.SH.tiled);
    b.build(root);
    this.buildInstances(ctx);
    root.traverse(o => { o.matrixAutoUpdate = false; o.updateMatrix(); });
    root.updateMatrixWorld(true);
  }
  insideHouse(x, z) { for (const i of this.bGrid.get(Math.floor(x / 16) + ',' + Math.floor(z / 16)) || []) if (pointInPoly(x, z, this.houses[i].r)) return true; return false; }

  // ---------------------------------------------------------------- ground, water, parks
  buildGround(ctx, cit) {
    const { root, SH } = ctx, cfg = this.cfg, rc = cfg.rect;
    if (!cfg.noGround) {
      let outline;
      if (rc) outline = [[rc[0], rc[2]], [rc[1], rc[2]], [rc[1], rc[3]], [rc[0], rc[3]]];
      else if (cfg.patch) outline = cfg.patch(cit.moatOuter);
      else { const R = cfg.radius + 230; outline = Array.from({ length: 72 }, (_, i) => [Math.cos(i / 72 * Math.PI * 2) * R, Math.sin(i / 72 * Math.PI * 2) * R]); }
      const earth = new Mesher(); earth.poly(outline, 0, [1, 1, 1], 5, cit.moatOuter ? [cit.moatOuter] : []);
      put(root, earth, rc && this.houses.length < 12 ? SH.field : SH.ground, { cast: false });
    }
    const grass = new Mesher(), pav = new Mesher(), wat = new Mesher();
    for (const g of this.green) {
      if (g.r.length < 3) continue;
      grass.poly(g.r, 0.012, g.k === 'p' ? [0.75, 1.15, 0.7] : g.k === 'f' ? [1.15, 1.1, 0.6] : g.k === 'w' ? [0.7, 0.85, 0.7] : [1, 1, 1], 3);
    }
    for (const p of cit.lawns) grass.poly(p.pts, 0.012, [1, 1, 1], 3, p.holes || []);
    put(root, grass, SH.lawn, { cast: false });
    for (const p of this.plaza) pav.poly(p, 0.02, [1, 1, 1], 1.5);
    for (const p of this.data.pave || []) pav.poly(p.map(q => [q[0] / 10, q[1] / 10]), 0.016, [0.92, 0.86, 0.82], 1.5);      // wide pavements of a surveyed street
    for (const p of cit.paved) pav.poly(p, 0.024, p.col || [1, 1, 1], 1.5);
    this.pav = pav;
    // water: ponds, the moat, the river
    for (const p of this.water) wat.poly(p, 0.05, [1, 1, 1], 8);
    for (const p of cit.water) wat.poly(p.pts, p.y, [1, 1, 1], 8, p.holes || []);
    // water is not for walking on: its edge stops the player, except where a street crosses (a bridge)
    const bridge = (a, c, pad) => { for (let s = 0; s <= 4; s++) if (this.onRoad(a[0] + (c[0] - a[0]) * s / 4, a[1] + (c[1] - a[1]) * s / 4, pad, true)) return true; return false; };
    const onEdge = (a, c) => rc && ((Math.abs(a[0] - c[0]) < 0.06 && (Math.abs(a[0] - rc[0]) < 0.06 || Math.abs(a[0] - rc[1]) < 0.06)) || (Math.abs(a[1] - c[1]) < 0.06 && (Math.abs(a[1] - rc[2]) < 0.06 || Math.abs(a[1] - rc[3]) < 0.06)));
    if (rc) for (const p of this.water) for (let i = 0; i < p.length; i++) { const a = p[i], c = p[(i + 1) % p.length]; if (!onEdge(a, c) && !bridge(a, c, 2.5)) ctx.coll.seg(a, c, 0.4, -1, 1.6); }
    for (const r of this.rivers) { wat.ribbon(r.p, r.w, 0.05, [1, 1, 1], 8); if (r.w >= 6) for (let i = 0; i < r.p.length - 1; i++) if (!bridge(r.p[i], r.p[i + 1], r.w / 2 + 1)) ctx.coll.seg(r.p[i], r.p[i + 1], r.w - 2, -1, 2.5); }
    put(root, wat, SH.water, { cast: false });
  }

  // ---------------------------------------------------------------- streets
  buildRoads(ctx) {
    const { root, M, b } = ctx;
    const kerb = this.pav, asph = new Mesher(), paint = new Mesher();
    const names = [...new Set(this.roads.filter(r => r.n && r.k === 'r').map(r => r.n))]; this.streetNames = names;
    for (const r of this.roads) {
      if (r.k === 'r') { if (r.w >= 5) kerb.ribbon(r.p, r.w + 3.4, 0.018, [0.86, 0.86, 0.86], 3); }
      else kerb.ribbon(r.p, r.w, 0.026, [1, 0.96, 0.9], 3);
    }
    for (const r of this.roads) if (r.k === 'r') asph.ribbon(r.p, r.w, 0.032, [1, 1, 1], 6);
    for (const r of this.med) if (r.w <= 7) asph.ribbon(r.p, r.w + 0.3, 0.031, [1, 1, 1], 6);      // where the median is open at a junction you drive across asphalt
    // Is this spot (on a street running along ux, uz) inside a junction? Another street counts when it comes in at an angle, or when it
    // is the opposite carriageway closing in; one that simply carries straight on under another name does not.
    const junction = (x, z, ux, uz, self, minW = 8, pad = 0) => {
      for (const o of this.roads) {
        if (o === self || o.k !== 'r' || (o.w < minW && !o.o)) continue;
        for (let i = 0; i < o.p.length - 1; i++) {
          const a = o.p[i], c = o.p[i + 1], dx = c[0] - a[0], dz = c[1] - a[1], L = dx * dx + dz * dz; if (L < 0.01) continue;
          const t = Math.max(0, Math.min(1, ((x - a[0]) * dx + (z - a[1]) * dz) / L)); if (Math.hypot(x - a[0] - dx * t, z - a[1] - dz * t) >= o.w / 2 + pad) continue;
          const dot = (dx * ux + dz * uz) / Math.sqrt(L); if (Math.abs(dot) < 0.9 || (self.o && o.o && dot < 0)) return true;
        }
      }
      return false;
    };
    const WHITE = [0.95, 0.95, 0.92], YELLOW = [0.93, 0.8, 0.42];
    for (const r of this.roads) {
      if (r.k !== 'r' || (r.w < 8 && !r.o)) continue;
      for (let i = 0; i < r.p.length - 1; i++) {
        const a = r.p[i], c = r.p[i + 1], L = Math.hypot(c[0] - a[0], c[1] - a[1]); if (L < 0.1) continue;
        const ux = (c[0] - a[0]) / L, uz = (c[1] - a[1]) / L, at = (s, d) => [a[0] + ux * s - uz * d, a[1] + uz * s + ux * d];
        // a painted line d metres off the centre; nothing is painted inside a junction
        const line = (s0, s1, d, w, col) => { const m = at((s0 + s1) / 2, d); if (!junction(m[0], m[1], ux, uz, r, 8, 0.5)) paint.ribbon([at(s0, d), at(s1, d)], w, 0.042, col); };
        const solid = (d, w, col) => { const n = Math.max(1, Math.ceil(L / 4)); for (let j = 0; j < n; j++) line(L * j / n, L * (j + 1) / n, d, w, col); };
        const broken = (d, col) => { for (let s = 2; s + 3 < L; s += 9) line(s, s + 3, d, 0.15, col); };
        if (r.o || r.w >= 14) {      // one half of a divided road: white broken lines between its lanes; an undivided four-lane road: a double yellow line and one broken line each side
          const n = r.o ? Math.max(1, Math.round(r.w / 3.5)) : 4;
          for (let j = 1; j < n; j++) { if (!r.o && j === 2) { solid(-0.14, 0.12, YELLOW); solid(0.14, 0.12, YELLOW); } else broken(-r.w / 2 + r.w * j / n, WHITE); }
          if (r.o) solid(-r.w / 2 + 0.25, 0.13, WHITE);      // along the median
        } else broken(0, YELLOW);     // town street: faded yellow centre line
      }
    }
    // zebra crossings: where a street of 8 m or more meets another one, a crossing is painted across it just before the junction;
    // never on short pieces between junctions, never on top of another street and never right beside another crossing
    const zebras = [];
    for (const r of this.roads) {
      if (r.k !== 'r' || (r.w < 8 && !r.o)) continue;
      const pts = [];                                   // the street sampled every metre: [x, z, dx, dz, inside a junction]
      for (let i = 0; i < r.p.length - 1; i++) {
        const a = r.p[i], c = r.p[i + 1], L = Math.hypot(c[0] - a[0], c[1] - a[1]); if (L < 0.5) continue;
        const dx = (c[0] - a[0]) / L, dz = (c[1] - a[1]) / L;
        for (let s = 0; s < L; s += 1) { const x = a[0] + dx * s, z = a[1] + dz * s; pts.push([x, z, dx, dz, junction(x, z, dx, dz, r)]); }
      }
      const zebra = (k, dir) => {
        const q = pts[k]; if (!q || !this.inB(q[0], q[1])) return;
        for (let j = 0; j < 16; j++) { const e = pts[k + dir * j]; if (!e || e[4]) return; }
        for (const s of [-1.6, 1.6]) for (const o of [-r.w / 2 + 0.6, 0, r.w / 2 - 0.6]) if (junction(q[0] + q[2] * s - q[3] * o, q[1] + q[3] * s + q[2] * o, q[2], q[3], r, 5)) return;
        for (const e of zebras) {
          const x = q[0] - e[0], z = q[1] - e[1], par = Math.abs(q[2] * e[2] + q[3] * e[3]) > 0.8, along = Math.abs(x * q[2] + z * q[3]), across = Math.abs(x * q[3] - z * q[2]);
          if (par ? along < 14 && across < (r.w + e[4]) / 2 - 0.5 || along >= 4 && along < 14 && across < 14 : Math.hypot(x, z) < 8.5) return;
        }
        zebras.push([q[0], q[1], q[2], q[3], r.w]);
        for (let o = -r.w / 2 + 0.7; o <= r.w / 2 - 0.7; o += 0.9) { const x = q[0] - q[3] * o, z = q[1] + q[2] * o; paint.ribbon([[x - q[2] * 1.5, z - q[3] * 1.5], [x + q[2] * 1.5, z + q[3] * 1.5]], 0.45, 0.043, [0.96, 0.96, 0.93]); }
      };
      for (let k = 1; k < pts.length; k++) { if (pts[k][4] && !pts[k - 1][4]) zebra(k - 4, -1); else if (!pts[k][4] && pts[k - 1][4]) zebra(k + 3, 1); }
    }
    this.zebras = zebras;
    put(root, this.pav, ctx.SH.paver, { cast: false }); put(root, asph, ctx.SH.asphalt, { cast: false }); put(root, paint, ctx.SH.paint, { cast: false });
    // street-name plates on posts, trees and lamps along the wider streets
    const plates = new Mesher(), done = new Map(), own = new Set(this.data.nt || []);
    for (const r of this.roads) {
      if (r.k !== 'r') continue;
      const len = r.p.slice(1).reduce((s, p, i) => s + Math.hypot(p[0] - r.p[i][0], p[1] - r.p[i][1]), 0);
      let acc = 0, nextTree = 9, nextLamp = 4, side = 1, signAt = r.n && len > 40 && (done.get(r.n) || 0) < 3 ? Math.min(14, len / 3) : Infinity;
      for (let i = 0; i < r.p.length - 1; i++) {
        const a = r.p[i], c = r.p[i + 1], L = Math.hypot(c[0] - a[0], c[1] - a[1]); if (L < 0.5) { acc += L; continue; }
        const dx = (c[0] - a[0]) / L, dz = (c[1] - a[1]) / L, e = r.w / 2 + 1.15;
        const at = (s, sd) => [a[0] + dx * s - dz * e * sd, a[1] + dz * s + dx * e * sd];
        for (; signAt <= acc + L; signAt = Infinity) {
          const [x, z] = at(signAt - acc, 1); if (this.insideHouse(x, z) || !this.inB(x, z)) break;
          const ni = names.indexOf(r.n); done.set(r.n, (done.get(r.n) || 0) + 1);
          b.box(M.metal, 0.07, 2.9, 0.07, x, 1.45, z);
          for (const s of [1, -1]) plates.quad([x - dx * 0.62 * s - dz * 0.045 * s, 2.5, z - dz * 0.62 * s + dx * 0.045 * s], [x + dx * 0.62 * s - dz * 0.045 * s, 2.5, z + dz * 0.62 * s + dx * 0.045 * s], [x + dx * 0.62 * s - dz * 0.045 * s, 2.86, z + dz * 0.62 * s + dx * 0.045 * s], [x - dx * 0.62 * s - dz * 0.045 * s, 2.86, z - dz * 0.62 * s + dx * 0.045 * s], streetUV(ni), [1, 1, 1]);
        }
        if (r.w >= 8 || r.o) {
          if (own.has(r.n)) nextTree = Infinity;
          for (; nextTree <= acc + L; nextTree += r.o ? 22 : 17, side = r.o ? 1 : -side) { const [x, z] = at(nextTree - acc, side); if (!this.insideHouse(x, z) && this.inB(x, z, this.cfg.rect ? 6 : 40) && !this.onRoad(x, z, 0.4)) ctx.trees.push([x, z, 0.8 + hash(x, z) * 0.5, 1]); }
          for (; nextLamp <= acc + L; nextLamp += 34) { const sd = r.o || Math.round(nextLamp / 34) % 2 ? 1 : -1, [x, z] = at(nextLamp - acc, sd); if (!this.insideHouse(x, z) && this.inB(x, z, this.cfg.rect ? 6 : 20) && !this.onRoad(x, z, 0.3)) ctx.lamps.push([x, z, Math.atan2(-dx * sd, dz * sd)]); }
        }
        acc += L;
      }
    }
    // as on the spot: a planted strip (kerb, clipped hedge, a small palm now and then) down the middle of the trunk roads,
    // open at every junction (this.med: the strips between two one-way carriageways); concrete power poles with their wires along one side of the ordinary streets
    const extra = new Mesher();
    const crossing = (x, z, self, pad) => {
      for (const o of this.roads) {
        if (o === self || o.k !== 'r' || o.o || o.w < 5 || (o.n && o.n === self.n)) continue;
        for (let i = 0; i < o.p.length - 1; i++) { const a = o.p[i], c = o.p[i + 1], dx = c[0] - a[0], dz = c[1] - a[1], L = dx * dx + dz * dz || 1, t = Math.max(0, Math.min(1, ((x - a[0]) * dx + (z - a[1]) * dz) / L)); if (Math.hypot(x - a[0] - dx * t, z - a[1] - dz * t) < o.w / 2 + pad) return true; }
      }
      return false;
    };
    for (const r of this.med) {
      let n = 0; const hw = Math.min(r.w, 6) / 2 - 0.12;
      for (let i = 0; i < r.p.length - 1; i++) {
        const a = r.p[i], c = r.p[i + 1], L = Math.hypot(c[0] - a[0], c[1] - a[1]); if (L < 0.5) continue;
        const dx = (c[0] - a[0]) / L, dz = (c[1] - a[1]) / L, parts = Math.max(1, Math.round(L / 4)), h = L / parts / 2;
        for (let j = 0; j < parts; j++, n++) {
          const s = (j * 2 + 1) * h, x = a[0] + dx * s, z = a[1] + dz * s; if (!this.inB(x, z) || crossing(x, z, r, 4)) continue;
          extra.box(x, z, dx, dz, h + 0.03, hw, 0.03, 0.2, [0.5, 0.5, 0.47]); extra.box(x, z, dx, dz, h + 0.03, Math.max(0.12, hw - 0.18), 0.2, hw > 0.5 ? 0.62 + hash(x, z) * 0.05 : 0.45, [0.05, 0.15, 0.04], [0.08, 0.22, 0.06]);
          if (n % 6 === 3 && hw > 0.5 && !(this.data.palm || []).length) { extra.box(x, z, dx, dz, 0.1, 0.1, 0.6, 1.9, [0.16, 0.11, 0.07]); extra.box(x, z, dx, dz, 0.75, 0.75, 1.9, 2.15, [0.06, 0.2, 0.05]); extra.box(x, z, dx, dz, 0.4, 0.4, 2.15, 2.5, [0.09, 0.26, 0.07]); }
        }
      }
    }
    for (const r of this.roads) {
      if (r.k !== 'r') continue;
      const len = r.p.slice(1).reduce((s, p, i) => s + Math.hypot(p[0] - r.p[i][0], p[1] - r.p[i][1]), 0);
      let acc = 0, nextPole = 12, prev = null, n = 0;
      for (let i = 0; i < r.p.length - 1; i++) {
        const a = r.p[i], c = r.p[i + 1], L = Math.hypot(c[0] - a[0], c[1] - a[1]); if (L < 0.5) { acc += L; continue; }
        const dx = (c[0] - a[0]) / L, dz = (c[1] - a[1]) / L;
        if (r.w >= 5 && r.w <= 13 && len > 60) {
          const e = (r.w / 2 + 0.8) * (r.o ? -1 : 1);      // a one-way half has its outer side on the right
          for (; nextPole <= acc + L; nextPole += 38) {
            const s = nextPole - acc, x = a[0] + dx * s + dz * e, z = a[1] + dz * s - dx * e;
            if (this.insideHouse(x, z) || !this.inB(x, z, this.cfg.rect ? 4 : 20) || this.onRoad(x, z, 0.15)) continue;
            extra.box(x, z, dx, dz, 0.13, 0.13, 0, 8.3, [0.4, 0.39, 0.36]); extra.box(x, z, dx, dz, 0.07, 0.85, 7.5, 7.62, [0.5, 0.5, 0.48]); extra.box(x, z, dx, dz, 0.2, 0.28, 5.6, 6.05, [0.72, 0.72, 0.7]);
            ctx.coll.post(x, z, 0.16, 3);
            if (prev && Math.hypot(x - prev[0], z - prev[1]) < 70) {
              const wx = x - prev[0], wz = z - prev[1], WL = Math.hypot(wx, wz), ux = wx / WL, uz = wz / WL, mx = (x + prev[0]) / 2, mz = (z + prev[1]) / 2;
              for (const o of [-0.7, 0, 0.7]) extra.box(mx - uz * o, mz + ux * o, ux, uz, WL / 2, 0.018, 7.62, 7.655, [0.08, 0.08, 0.08]);
              extra.box(mx, mz, ux, uz, WL / 2, 0.05, 5.95, 6.04, [0.06, 0.06, 0.06]);      // the thick bundle of telephone and internet cables
            }
            prev = [x, z];
          }
        }
        acc += L;
      }
    }
    for (const w of this.walls) for (let i = 0; i < w.length - 1; i++) {
      const a = w[i], c = w[i + 1], L = Math.hypot(c[0] - a[0], c[1] - a[1]); if (L < 0.2) continue; const dx = (c[0] - a[0]) / L, dz = (c[1] - a[1]) / L, x = (a[0] + c[0]) / 2, z = (a[1] + c[1]) / 2;
      extra.box(x, z, dx, dz, L / 2 + 0.05, 0.09, 0, 0.95, [0.72, 0.69, 0.6]); extra.box(x, z, dx, dz, L / 2 + 0.09, 0.14, 0.95, 1.05, [0.5, 0.48, 0.43]); ctx.coll.seg(a, c, 0.24, 0, 1.6);
    }
    // streets surveyed by eye (tools/survey): walls, gates, canopies as boxes; their own trees
    for (const [x, z, dx, dz, hu, hv, y0, y1, col, solid] of this.data.box || []) { const c = lin(col); extra.box(x / 10, z / 10, dx, dz, hu, hv, y0, y1, c); if (y0 > 2) extra.quad(...[[-hu, -hv], [hu, -hv], [hu, hv], [-hu, hv]].map(([u, v]) => [x / 10 + dx * u - dz * v, y0, z / 10 + dz * u + dx * v]), null, c.map(v => v * 0.6), [0, -1, 0]); if (solid) ctx.coll.box(x / 10, z / 10, hu, Math.max(hv, 0.12), dx, dz, y0, y1); }
    for (const [x, z, k] of this.data.tree || []) if (!this.onRoad(x / 10, z / 10, 0.4) && !this.insideHouse(x / 10, z / 10)) ctx.trees.push([x / 10, z / 10, k, 1]);
    for (const [X, Z] of this.data.palm || []) { const x = X / 10, z = Z / 10; extra.box(x, z, 1, 0, 0.2, 0.2, 0, 6.4, [0.42, 0.38, 0.32]); for (let i = 0; i < 9; i++) { const a = i * 0.698, u = Math.cos(a), v = Math.sin(a); extra.quad([x - v * 0.3, 6.5, z + u * 0.3], [x + v * 0.3, 6.5, z - u * 0.3], [x + u * 1.5 + v * 0.4, 7.3, z + v * 1.5 - u * 0.4], [x + u * 1.5 - v * 0.4, 7.3, z + v * 1.5 + u * 0.4], null, [0.09, 0.24, 0.07], [0, 1, 0]); extra.quad([x + u * 1.5 - v * 0.4, 7.3, z + v * 1.5 + u * 0.4], [x + u * 1.5 + v * 0.4, 7.3, z + v * 1.5 - u * 0.4], [x + u * 2.8, 6.2, z + v * 2.8], [x + u * 2.8, 6.2, z + v * 2.8], null, [0.08, 0.21, 0.06], [0, 1, 0]); } ctx.coll.post(x, z, 0.22, 3); }
    put(root, extra, ctx.SH.plain);
    if (plates.p.length) { const pm = new THREE.MeshStandardMaterial({ map: streetAtlas(names), roughness: 0.5, vertexColors: true, name: 'townPlates' }); this.own.push(pm); root.add(plates.build(pm, { cast: false })); }
  }
  /** A house with a sign is a shop you can use: a place to press E every few metres along its front. */
  shopDoor(h, trade, L, V) {
    const n = Math.max(1, Math.round(L / 3.5)), name = SIGNS[trade][0];
    if (!h.shop) { const m = this.T([V(0.5, 0)[0], V(0.5, 0)[2]]); h.shop = { trade, x: m[0], z: m[1] }; OPEN_SHOPS.add(h.shop); }
    for (let k = 0; k < n; k++) { const v = V((k + 0.5) / n, 0, 0.7), w = this.T([v[0], v[2]]), it = { type: 'street', shop: h.shop, pos: new THREE.Vector3(w[0], 0, w[1]), label: 'Vào cửa hàng: ' + name }; this.world.addInteract(it); this.acts.push(it); }
  }
  onRoad(x, z, pad = 0, paths = false) {
    for (const r of this.roads) { if (r.k !== 'r' && !paths) continue; for (let i = 0; i < r.p.length - 1; i++) { const a = r.p[i], c = r.p[i + 1], dx = c[0] - a[0], dz = c[1] - a[1], L = dx * dx + dz * dz || 1, t = Math.max(0, Math.min(1, ((x - a[0]) * dx + (z - a[1]) * dz) / L)); if (Math.hypot(x - a[0] - dx * t, z - a[1] - dz * t) < r.w / 2 + pad) return true; } }
    return false;
  }

  // ---------------------------------------------------------------- houses
  buildHouses(ctx) {
    const { root, M, b, plain, tiled } = ctx, front = new Mesher(), signs = new Mesher();
    this.houses.forEach((h, hi) => {
      const r = h.r, n = r.length, c = centroid(r), A = Math.abs(polyArea(r)), k1 = hash(c[0], c[1], 1), k2 = hash(c[0], c[1], 2), k3 = hash(c[0], c[1], 3), k4 = hash(c[0], c[1], 4);
      const pub = h.a?.g === undefined && A > 300 || h.a?.g === undefined && ['theatre', 'courthouse', 'sports_hall', 'community_centre', 'police', 'bank', 'marketplace', 'school', 'kindergarten'].includes(h.k);
      const church = h.k === 'church', a = h.a;      // a: how the house really looks (surveyed street)
      let lv = h.lv || (h.h ? Math.max(1, Math.round(h.h / 3.4)) : A < 26 ? 1 : A > 500 ? 1 + Math.floor(k1 * 2.2) : A > 180 ? 2 + Math.floor(k1 * 2) : 2 + Math.floor(k1 * k1 * 3.3));
      const old = !!h.v && !pub && !church;      // a house of the old village: laterite, one low storey (sometimes two), tiled roof
      if (old) lv = k1 > 0.86 && A > 40 ? 2 : 1;
      if (church) lv = 3; if (h.k === 'marketplace' || h.k === 'grandstand') lv = 1;
      if (a) lv = a.lv;
      const g0 = pub ? 4.2 : old ? 3.0 : G0, H = g0 + (lv - 1) * FLOOR;
      h.H = H; h.lv2 = lv;
      const wall = a ? lin(a.c) : old ? LATERITE[Math.floor(k2 * LATERITE.length)] : church ? lin('#efe3c8') : pub ? lin(['#f1e7c9', '#f5f0e2', '#e9dcae', '#dfe6ea'][Math.floor(k2 * 4)]) : WALLS[Math.floor(k2 * WALLS.length)];
      const side = k3 < 0.55 ? CEMENT : wall.map(v => v * 0.93);
      const shop = a?.g !== undefined ? (a.g === FRONT.shopOpen || a.g === FRONT.shopGlass) && INSIDE[a.s] || a.g : [FRONT.shopOpen, FRONT.shopGlass, FRONT.shopShut, FRONT.shopOpen, FRONT.shopGlass][Math.floor(k4 * 5)];
      const upper = a?.u !== undefined ? a.u : [FRONT.balconyDoor, FRONT.balconyDoor, FRONT.shutter, FRONT.glass, FRONT.flowers][Math.floor(k1 * 5)];
      const balcony = !pub && lv > 1 && upper === FRONT.balconyDoor;
      const gable = a ? n === 4 && (a.t === 't' || a.t === 'm') : !church && lv <= 2 && n === 4 && (old || k3 > 0.25) && A < 260, PAR = gable || church ? 0 : 0.75;
      for (let i = 0; i < n; i++) {
        const p = r[i], q = r[(i + 1) % n], dx = q[0] - p[0], dz = q[1] - p[1], L = Math.hypot(dx, dz); if (L < 0.3) continue;
        const f = old && +h.f[i] === 2 ? 3 : +h.f[i] || 0, nx = dz / L, nz = -dx / L, face = [nx, 0, nz];
        ctx.coll.seg(p, q, 0.3, 0, H + 1);
        const V = (t, y, o = 0) => { const s = lerp2(q, p, t); return [s[0] + nx * o, y, s[1] + nz * o]; };
        if (f === 0) { front.quad(V(0, 0), V(1, 0), V(1, H + PAR), V(0, H + PAR), tileUV(FRONT.stained), side, face); continue; }
        const bays = Math.max(1, Math.round(L / (f === 1 ? 3.1 : pub ? 3 : 2.4))), door = Math.floor(hash(hi, i) * bays);
        for (let k = 0; k < lv; k++) {
          const y0 = k ? g0 + (k - 1) * FLOOR : 0, y1 = k ? y0 + FLOOR : g0;
          for (let j = 0; j < bays; j++) {
            const kk = hash(hi * 7 + i, k, j);
            let t = FRONT.blank;
            if (church) t = k === 0 && j === door && f >= 2 ? FRONT.door : k < 2 && j % 2 === 0 ? FRONT.shutter : FRONT.blank;
            else if (pub) t = f === 1 ? (kk < 0.6 ? FRONT.office : FRONT.blank) : k === 0 && j === Math.floor(bays / 2) && f === 2 ? FRONT.entrance : FRONT.office;
            else if (f === 2) t = k === 0 ? shop : upper;
            else if (f === 3) t = k === 0 ? (j === door ? FRONT.door : kk < 0.5 ? FRONT.shutter : FRONT.glass) : upper;
            else t = kk < 0.22 ? FRONT.small : kk < 0.3 ? FRONT.aircon : kk < 0.62 ? FRONT.stained : FRONT.blank;
            front.quad(V(j / bays, y0), V((j + 1) / bays, y0), V((j + 1) / bays, y1), V(j / bays, y1), tileUV(t), wall, face);
          }
          if (balcony && k > 0 && f >= 2 && L > 2.2) {      // balcony: slab, slotted balustrade, underside
            const o = 0.95, e0 = 0.08, e1 = 1 - 0.08, yb = y0 - 0.12, yt = y0 + 0.92;
            for (let j = 0; j < bays; j++) { const t0 = e0 + (e1 - e0) * j / bays, t1 = e0 + (e1 - e0) * (j + 1) / bays; front.quad(V(t0, yb, o), V(t1, yb, o), V(t1, yt, o), V(t0, yt, o), tileUV(FRONT.rail), TRIM, face); }
            front.quad(V(e1, yb, 0), V(e1, yb, o), V(e1, yt, o), V(e1, yt, 0), tileUV(FRONT.rail), TRIM, [dx / L, 0, dz / L].map(v => -v));
            front.quad(V(e0, yb, o), V(e0, yb, 0), V(e0, yt, 0), V(e0, yt, o), tileUV(FRONT.rail), TRIM, [dx / L, 0, dz / L]);
            plain.quad(V(e0, y0, 0), V(e1, y0, 0), V(e1, y0, o), V(e0, y0, o), null, DECK, [0, 1, 0]);
            plain.quad(V(e0, yb, 0), V(e1, yb, 0), V(e1, yb, o), V(e0, yb, o), null, wall.map(v => v * 0.8), [0, -1, 0]);
          }
        }
        if (PAR) {   // parapet round the flat roof: outside, inside, top
          front.quad(V(0, H), V(1, H), V(1, H + PAR), V(0, H + PAR), tileUV(FRONT.blank), wall, face);
          plain.quad(V(0, H, -0.2), V(1, H, -0.2), V(1, H + PAR, -0.2), V(0, H + PAR, -0.2), null, wall.map(v => v * 0.85), [-nx, 0, -nz]);
          plain.quad(V(0, H + PAR, -0.2), V(1, H + PAR, -0.2), V(1, H + PAR, 0), V(0, H + PAR, 0), null, TRIM, [0, 1, 0]);
        }
        if (f === 2 && !pub && !church && L > (a ? 1.8 : 2.6)) {      // shop sign over the door, sometimes a canvas awning
          const si = a ? Math.max(0, a.s) : Math.floor(hash(hi, i, 9) * COMMON_SIGNS), y0 = g0 - 0.62, y1 = g0 + 0.18, o = 0.16;
          if (a ? a.s >= 0 : hash(hi, i, 5) < 0.8) this.shopDoor(h, si, L, V);
          if (a?.b && a.s >= 0) {      // a big board covering part of the storey above
            const top = Math.min(H + PAR + 0.6, y0 + a.b), col = lin(a.bc || SIGNS[si][1]), sh = Math.min((top - y0) * 0.62, L * 0.17), ym = (y0 + top) / 2, o2 = 1.02;
            plain.quad(V(0.02, y0, o2), V(0.98, y0, o2), V(0.98, top, o2), V(0.02, top, o2), null, col, face); plain.quad(V(0.02, top, 0), V(0.98, top, 0), V(0.98, top, o2), V(0.02, top, o2), null, CEMENT, [0, 1, 0]); plain.quad(V(0.02, y0, 0), V(0.98, y0, 0), V(0.98, y0, o2), V(0.02, y0, o2), null, CEMENT, [0, -1, 0]);
            for (const [t, sg] of [[0.02, -1], [0.98, 1]]) plain.quad(V(t, y0, 0), V(t, y0, o2), V(t, top, o2), V(t, top, 0), null, col, [-dx / L * sg, 0, -dz / L * sg]);
            signs.quad(V(0.05, ym - sh / 2, o2 + 0.03), V(0.95, ym - sh / 2, o2 + 0.03), V(0.95, ym + sh / 2, o2 + 0.03), V(0.05, ym + sh / 2, o2 + 0.03), signUV(si), [1, 1, 1], face);
          } else if (a ? a.s >= 0 : hash(hi, i, 5) < 0.8) {
            signs.quad(V(0.04, y0, o), V(0.96, y0, o), V(0.96, y1, o), V(0.04, y1, o), signUV(si), [1, 1, 1], face);
            plain.quad(V(0.04, y1, 0), V(0.96, y1, 0), V(0.96, y1, o), V(0.04, y1, o), null, CEMENT, [0, 1, 0]);
          }
          if (a ? a.w : hash(hi, i, 6) < 0.38) {
            const col = a ? lin(a.w) : lin(SIGNS[si][1]).map(v => v * 0.9 + 0.05), q4 = [V(0.03, y0, 0.1), V(0.97, y0, 0.1), V(0.97, y0 - 0.42, 1.25), V(0.03, y0 - 0.42, 1.25)];
            plain.quad(q4[0], q4[1], q4[2], q4[3], null, col, [0, 1, 0]); plain.quad(q4[0], q4[1], q4[2], q4[3], null, col.map(v => v * 0.6), [0, -1, 0]);
          }
        }
      }
      // roof
      if (church) this.churchRoof(ctx, h, H, wall);
      else if (gable) {
        const e0 = Math.hypot(r[1][0] - r[0][0], r[1][1] - r[0][1]), e1 = Math.hypot(r[2][0] - r[1][0], r[2][1] - r[1][1]);
        const K = e0 >= e1 ? r : [r[1], r[2], r[3], r[0]], Wd = Math.min(e0, e1), rh = Math.min(a?.t === 'm' ? 1.1 : 2.6, Wd * 0.34);
        const m0 = lerp2(K[0], K[3], 0.5), m1 = lerp2(K[1], K[2], 0.5), metal = a ? a.t === 'm' : !old && k4 < 0.3, col = metal ? METAL[Math.floor(k2 * METAL.length)] : ROOFS[Math.floor(k2 * ROOFS.length)];
        const out = (a, bq, mid, o) => { const vx = a[0] - mid[0], vz = a[1] - mid[1], l = Math.hypot(vx, vz) || 1; return [a[0] + vx / l * o, H - o * rh / (Wd / 2), a[1] + vz / l * o]; };
        const Lr = Math.max(e0, e1), ov = 0.4;
        tiled.quad(out(K[0], 0, m0, ov), out(K[1], 0, m1, ov), [m1[0], H + rh, m1[1]], [m0[0], H + rh, m0[1]], [0, 0, Lr / 1.2, Wd / 2.2], col, [0, 1, 0]);
        tiled.quad(out(K[2], 0, m1, ov), out(K[3], 0, m0, ov), [m0[0], H + rh, m0[1]], [m1[0], H + rh, m1[1]], [0, 0, Lr / 1.2, Wd / 2.2], col, [0, 1, 0]);
        plain.tri([K[0][0], H, K[0][1]], [K[3][0], H, K[3][1]], [m0[0], H + rh, m0[1]], [0, 0], [1, 0], [0.5, 1], wall, [m0[0] - c[0], 0, m0[1] - c[1]]);
        plain.tri([K[1][0], H, K[1][1]], [K[2][0], H, K[2][1]], [m1[0], H + rh, m1[1]], [0, 0], [1, 0], [0.5, 1], wall, [m1[0] - c[0], 0, m1[1] - c[1]]);
      } else {
        plain.poly(r, H, old || k4 < 0.25 ? lin('#9a5a48') : DECK);
        if (a?.t === 'r') {      // red sheet-metal roof on posts over the top terrace
          const i0 = Math.max(0, [...h.f].indexOf('2')), p = r[i0], q = r[(i0 + 1) % n], el = Math.hypot(q[0] - p[0], q[1] - p[1]) || 1, ux = (q[0] - p[0]) / el, uz = (q[1] - p[1]) / el, vx = -uz, vz = ux, D = Math.min(9, A / el), S = (c[0] - p[0]) * vx + (c[1] - p[1]) * vz < 0 ? -1 : 1, mx = (p[0] + q[0]) / 2 + vx * S * (D / 2 - 0.5), mz = (p[1] + q[1]) / 2 + vz * S * (D / 2 - 0.5);
          plain.box(mx, mz, ux, uz, el / 2 + 0.2, D / 2 + 0.5, H + 2.5, H + 2.72, lin('#8e2f2a'), lin('#a33a32'));
          for (const u of [-1, 1]) for (const v of [-1, 1]) plain.box(mx + ux * u * (el / 2 - 0.3) + vx * v * (D / 2 - 0.6), mz + uz * u * (el / 2 - 0.3) + vz * v * (D / 2 - 0.6), ux, uz, 0.06, 0.06, H, H + 2.5, lin('#77716a'));
        } else if (!old && lv >= 2 && A > 34 && pointInPoly(c[0], c[1], r)) {
          const ex = r[1][0] - r[0][0], ez = r[1][1] - r[0][1], el = Math.hypot(ex, ez) || 1, ux = ex / el, uz = ez / el;
          if (k1 > 0.3) plain.box(c[0], c[1], ux, uz, 1.15, 1.3, H, H + 2.35, wall, CEMENT);      // stair-head room
          if (k2 > 0.35) {                                                                           // stainless water tank on a frame
            const tx = c[0] + ux * 2.1, tz = c[1] + uz * 2.1;
            if (pointInPoly(tx, tz, r)) { b.geo(M.steel, new THREE.CylinderGeometry(0.44, 0.44, 1.35, 10), [tx, H + 1.25, tz], [0, Math.atan2(-uz, ux), Math.PI / 2]); b.box(M.metal, 1.2, 0.8, 0.7, tx, H + 0.4, tz, { ry: Math.atan2(-uz, ux) }); }
          }
        }
      }
    });
    put(root, front, ctx.SH.front); put(root, signs, ctx.SH.signs, { cast: false });
  }
  /** The parish church: steep tiled roof over the nave and a bell tower with a cross at the west door. */
  churchRoof(ctx, h, H, wall) {
    const { plain, tiled, b, M } = ctx, r = h.r, xs = r.map(p => p[0]), zs = r.map(p => p[1]);
    const x0 = Math.min(...xs), x1 = Math.max(...xs), z0 = Math.min(...zs), z1 = Math.max(...zs), cz = (z0 + z1) / 2, col = lin('#8f3b28'), rh = 4.2;
    plain.poly(r, H, DECK);
    tiled.quad([x0, H - 0.2, z0 - 0.4], [x1, H - 0.2, z0 - 0.4], [x1, H + rh, cz], [x0, H + rh, cz], [0, 0, (x1 - x0) / 1.2, 6], col, [0, 1, 0]);
    tiled.quad([x1, H - 0.2, z1 + 0.4], [x0, H - 0.2, z1 + 0.4], [x0, H + rh, cz], [x1, H + rh, cz], [0, 0, (x1 - x0) / 1.2, 6], col, [0, 1, 0]);
    for (const x of [x0, x1]) plain.tri([x, H, z0], [x, H, z1], [x, H + rh, cz], [0, 0], [1, 0], [0.5, 1], wall, [x - (x0 + x1) / 2, 0, 0]);
    const tx = x0 + 2.4, TH = 21;
    plain.box(tx, cz, 1, 0, 2.4, 2.4, 0, TH, wall, DECK);
    for (const y of [9, 14.5]) for (const [ax, az, w] of [[1, 0, 2.45], [0, 1, 2.45]]) plain.box(tx, cz, ax, az, w, 0.7, y, y + 2.6, lin('#3b2f2a'));
    b.geo(M.red, new THREE.ConeGeometry(3.3, 5.5, 4), [tx, TH + 2.75, cz], [0, Math.PI / 4, 0]);
    b.box(M.white, 0.16, 2.2, 0.16, tx, TH + 6.4, cz); b.box(M.white, 0.16, 0.16, 1.1, tx, TH + 6.8, cz);
    ctx.coll.box(tx, cz, 2.4, 2.4, 1, 0, 0, TH);
  }

  // ---------------------------------------------------------------- trees in parks and woods
  buildGreenery(ctx, cit) {
    for (const g of this.green) {
      if (g.k !== 'w' && g.k !== 'g') continue;
      const xs = g.r.map(p => p[0]), zs = g.r.map(p => p[1]), x0 = Math.min(...xs), x1 = Math.max(...xs), z0 = Math.min(...zs), z1 = Math.max(...zs);
      const step = this.cfg.rect ? (g.k === 'w' ? 15 : 20) : g.k === 'w' ? 8 : 15;
      for (let x = x0; x < x1; x += step) for (let z = z0; z < z1; z += step) {
        const px = x + hash(x, z) * step, pz = z + hash(z, x) * step;
        if (pointInPoly(px, pz, g.r) && !this.insideHouse(px, pz) && !this.onRoad(px, pz, 1.5) && !cit.blocked(px, pz)) ctx.trees.push([px, pz, 0.9 + hash(px, pz, 3) * 0.7, 1]);
      }
    }
  }
  /** Trees and street lamps: a few shapes drawn many times. */
  buildInstances(ctx) {
    const { root, M, SH } = ctx, G = SH.geo;
    const inst = (g, mat, list, fn, cast = true) => { if (!list.length) return; const im = new THREE.InstancedMesh(g, mat, list.length), mx = new THREE.Matrix4(); im.userData.sharedGeo = true; list.forEach((t, i) => { fn(t, mx, i, im); im.setMatrixAt(i, mx); }); im.castShadow = cast; im.receiveShadow = true; im.frustumCulled = false; root.add(im); return im; };
    const T = ctx.trees, q = new THREE.Quaternion(), e = new THREE.Euler(), v = new THREE.Vector3(), s = new THREE.Vector3();
    inst(G.trunk, M.bark, T, (t, mx) => mx.compose(v.set(t[0], 1.7 * t[2], t[1]), q.identity(), s.set(t[2], t[2], t[2])));
    const leaf = SH.leaf;
    const crown = (dy, r, k) => inst(G.crown[k - 1], leaf, T, (t, mx, i, im) => {
      mx.compose(v.set(t[0] + (hash(i, k) - 0.5) * 1.2 * t[2], dy * t[2], t[1] + (hash(i, k, 2) - 0.5) * 1.2 * t[2]), q.setFromEuler(e.set(hash(i, k, 3) * 3, hash(i, k, 4) * 3, 0)), s.set(t[2], t[2] * 0.82, t[2]));
      const c = t[3] === 2 ? [0.16 + hash(i, 5) * 0.05, 0.30 + hash(i, 6) * 0.08, 0.13] : [0.20 + hash(i, 5) * 0.12, 0.42 + hash(i, 6) * 0.16, 0.16 + hash(i, 7) * 0.06];
      im.setColorAt(i, new THREE.Color().setRGB(c[0], c[1], c[2], THREE.SRGBColorSpace));
    });
    crown(4.3, 2.3, 1); crown(5.6, 1.7, 2); crown(3.9, 1.6, 3);
    for (const t of T) ctx.coll.post(t[0], t[1], 0.3, 3);
    // street lamps: pole, arm, lamp head (glows at night with the campus lamps)
    const L = ctx.lamps, rot = (t) => q.setFromEuler(e.set(0, -t[2], 0));
    inst(G.pole, M.metal, L, (t, mx) => mx.compose(v.set(t[0], 3.6, t[1]), q.identity(), s.set(1, 1, 1)));
    inst(G.arm, M.metal, L, (t, mx) => mx.compose(v.set(t[0] + Math.cos(t[2]) * 0.9, 7.15, t[1] + Math.sin(t[2]) * 0.9), rot(t), s.set(1, 1, 1)));
    inst(G.head, M.lamp, L, (t, mx) => mx.compose(v.set(t[0] + Math.cos(t[2]) * 1.7, 7.05, t[1] + Math.sin(t[2]) * 1.7), rot(t), s.set(1, 1, 1)), false);
    for (const t of L) ctx.coll.post(t[0], t[1], 0.12, 3);
  }
}
