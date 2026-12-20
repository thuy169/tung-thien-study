// The town outside the school: the centre of Sơn Tây around the old citadel, built from real map data
// (streets, house plots, parks: © OpenStreetMap contributors, ODbL – see tools/bake-town.mjs).
// It stands at its true distance from the school (about 3.8 km to the north-east) and is only built when
// somebody travels there. Local axes: x = east, z = south, origin = the middle of the citadel.
import * as THREE from 'three';
import { Builder, pointInPoly } from './kit.js';
import { Mesher, hash, lerp2, polyArea, centroid, lin, tileUV, FRONT, frontAtlas, frontMaterial, signAtlas, signUV, SIGNS, streetAtlas, streetUV, roofTileTexture } from './townkit.js';
import { buildCitadel, CITADEL } from './citadel.js';

export const SONTAY = { id: 'sontay', name: 'Sơn Tây', ox: 1812, oz: -3322, radius: 470, file: 'data/sontay.json' };
const G0 = 3.6, FLOOR = 3.3;
const WALLS = ['#f3e6c4', '#f6efe0', '#ead9a2', '#f4cf63', '#fbe7a1', '#cfe3d4', '#d5e6f0', '#f4d3c4', '#e8b79a', '#fdfcf8', '#e3e0d8', '#c9d6c0', '#f0cfa0', '#b9d3e6', '#f7d9de', '#d8c7b0', '#9fc5b8', '#e6a57e'].map(lin);
const ROOFS = ['#a4472f', '#8f3b28', '#b5563a', '#7c4a3a', '#9c5a40'].map(lin), METAL = ['#3f6ea8', '#8a2f2a', '#5f7f6a', '#8c9197'].map(lin);
const CEMENT = lin('#b4b0a6'), DECK = lin('#a8a49b'), TRIM = lin('#f7f5ef');
/** Places to travel to (local coordinates; yaw = the way the player looks). */
export const TOWN_PLACES = [
  ...CITADEL.places,
  { name: 'Vườn hoa – Tượng đài Ngô Quyền', x: 71, z: -250, yaw: 0.4 },
  { name: 'Nhà thờ Sơn Tây', x: 166, z: -398, yaw: -0.3 },
  { name: 'Sân vận động Sơn Tây', x: -292, z: 148, yaw: 1.2 },
];

export class Town {
  constructor(world, cfg = SONTAY) {
    this.world = world; this.cfg = cfg; this.ready = false; this.loading = null; this.data = null;
    this.places = TOWN_PLACES.map(p => ({ ...p, x: p.x + cfg.ox, z: p.z + cfg.oz, town: cfg.id }));
  }
  /** Is this spot (world coordinates) in the town? */
  has(x, z) { return Math.hypot(x - this.cfg.ox, z - this.cfg.oz) < this.cfg.radius + 260; }
  /** Load the map data and build the town (once). */
  ensure() {
    return this.loading ||= (async () => {
      const r = await fetch(this.cfg.file); if (!r.ok) throw new Error('Không tải được bản đồ ' + this.cfg.name);
      this.data = await r.json();
      await new Promise(res => setTimeout(res, 30));
      this.build(); this.ready = true;
    })().catch((e) => { this.loading = null; throw e; });
  }

  build() {
    const d = this.data, W = this.world, M = W.M, { ox, oz } = this.cfg;
    const root = this.root = new THREE.Group(); root.name = 'town-' + this.cfg.id; root.position.set(ox, 0, oz); root.updateMatrix(); root.matrixAutoUpdate = false; W.root.add(root);
    const m = (p) => [p[0] / 10, p[1] / 10];
    this.roads = d.roads.map(r => ({ ...r, p: r.p.map(m) }));
    this.houses = d.buildings.map(b => ({ ...b, r: b.r.map(m) }));
    this.green = d.green.map(g => ({ k: g.k, r: g.r.map(m) })); this.water = d.water.map(r => r.map(m)); this.plaza = d.plaza.map(r => r.map(m));
    this.rivers = d.rivers.map(r => ({ w: r.w, p: r.p.map(m) })); this.labels = d.labels.map(l => ({ ...l, p: m(l.p) }));
    // helpers shared with citadel.js
    const b = this.b = new Builder();
    const ctx = this.ctx = {
      town: this, world: W, M, b, root, ox, oz,
      coll: { seg: (P, Q, t, y0, y1) => W.coll.seg([P[0] + ox, P[1] + oz], [Q[0] + ox, Q[1] + oz], t, y0, y1), box: (cx, cz, hx, hz, ax, az, y0, y1) => W.coll.add(cx + ox, cz + oz, hx, hz, ax, az, y0, y1) },
      floor: (pts, y) => W.fl.poly(pts.map(p => [p[0] + ox, p[1] + oz]), y),
      plain: new Mesher(), tiled: new Mesher(), trees: [], lamps: [],
    };
    this.bGrid = new Map();
    this.houses.forEach((h, i) => { const xs = h.r.map(p => p[0]), zs = h.r.map(p => p[1]); for (let x = Math.floor(Math.min(...xs) / 16); x <= Math.floor(Math.max(...xs) / 16); x++) for (let z = Math.floor(Math.min(...zs) / 16); z <= Math.floor(Math.max(...zs) / 16); z++) { const k = x + ',' + z; if (!this.bGrid.has(k)) this.bGrid.set(k, []); this.bGrid.get(k).push(i); } });

    const cit = buildCitadel(ctx);                 // walls, gates, moat, flag tower, Kính Thiên hall…
    this.citadel = cit;
    this.buildGround(ctx, cit);
    this.buildRoads(ctx);
    this.buildHouses(ctx);
    this.buildGreenery(ctx, cit);

    const std = (o) => new THREE.MeshStandardMaterial(o);
    root.add(ctx.plain.build(std({ vertexColors: true, roughness: 0.9, name: 'townPlain' })));
    root.add(ctx.tiled.build(std({ vertexColors: true, map: roofTileTexture(), roughness: 0.85, side: THREE.DoubleSide, name: 'townRoof' })));
    b.build(root);
    this.buildInstances(ctx);
    root.traverse(o => { o.matrixAutoUpdate = false; o.updateMatrix(); });
    root.updateMatrixWorld(true);
  }
  insideHouse(x, z) { for (const i of this.bGrid.get(Math.floor(x / 16) + ',' + Math.floor(z / 16)) || []) if (pointInPoly(x, z, this.houses[i].r)) return true; return false; }

  // ---------------------------------------------------------------- ground, water, parks
  buildGround(ctx, cit) {
    const { root, M } = ctx, R = this.cfg.radius + 230;
    const circle = Array.from({ length: 72 }, (_, i) => [Math.cos(i / 72 * Math.PI * 2) * R, Math.sin(i / 72 * Math.PI * 2) * R]);
    const earth = new Mesher(); earth.poly(circle, 0, [1, 1, 1], 5, [cit.moatOuter]);
    const groundMat = M.concrete.clone(); groundMat.color.set('#b9ad98'); groundMat.name = 'townGround';
    root.add(earth.build(groundMat, { cast: false }));
    const grass = new Mesher(), pav = new Mesher(), wat = new Mesher();
    const lawn = M.grass.clone(); lawn.polygonOffset = true; lawn.polygonOffsetFactor = -1; lawn.polygonOffsetUnits = -1; lawn.name = 'townGrass';
    for (const g of this.green) {
      if (g.r.length < 3) continue;
      grass.poly(g.r, 0.012, g.k === 'p' ? [0.75, 1.15, 0.7] : g.k === 'f' ? [1.15, 1.1, 0.6] : g.k === 'w' ? [0.7, 0.85, 0.7] : [1, 1, 1], 3);
    }
    for (const p of cit.lawns) grass.poly(p.pts, 0.012, [1, 1, 1], 3, p.holes || []);
    const lawnMat = lawn; lawnMat.vertexColors = true;
    root.add(grass.build(lawnMat, { cast: false }));
    const paver = M.pavers.clone(); paver.polygonOffset = true; paver.polygonOffsetFactor = -2; paver.polygonOffsetUnits = -2; paver.vertexColors = true;
    for (const p of this.plaza) pav.poly(p, 0.02, [1, 1, 1], 1.5);
    for (const p of cit.paved) pav.poly(p, 0.024, [1, 1, 1], 1.5);
    this.paverMat = paver; this.pav = pav;
    // water: ponds, the moat, the river
    for (const p of this.water) wat.poly(p, 0.05, [1, 1, 1], 8);
    for (const p of cit.water) wat.poly(p.pts, p.y, [1, 1, 1], 8, p.holes || []);
    for (const r of this.rivers) { wat.ribbon(r.p, r.w, 0.05, [1, 1, 1], 8); for (let i = 0; i < r.p.length - 1; i++) ctx.coll.seg(r.p[i], r.p[i + 1], r.w - 2, -1, 2.5); }
    const water = new THREE.MeshStandardMaterial({ color: 0x3d6b63, roughness: 0.1, metalness: 0.15, envMapIntensity: 1.3, name: 'townWater', polygonOffset: true, polygonOffsetFactor: -1, polygonOffsetUnits: -1 });
    root.add(wat.build(water, { cast: false }));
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
    for (const r of this.roads) {
      if (r.k !== 'r' || r.w < 8) continue;
      for (let i = 0; i < r.p.length - 1; i++) {
        const a = r.p[i], c = r.p[i + 1], L = Math.hypot(c[0] - a[0], c[1] - a[1]);
        for (let s = 2; s + 3 < L; s += 8) paint.ribbon([lerp2(a, c, s / L), lerp2(a, c, (s + 3) / L)], 0.16, 0.042, [1, 1, 1]);
      }
    }
    const off = (mat, f, name) => { const m = mat.clone(); m.polygonOffset = true; m.polygonOffsetFactor = f; m.polygonOffsetUnits = f; m.name = name; return m; };
    root.add(this.pav.build(this.paverMat, { cast: false }));
    root.add(asph.build(off(M.asphalt, -3, 'townAsphalt'), { cast: false }));
    const white = new THREE.MeshStandardMaterial({ color: 0xf2f2ee, roughness: 0.7, vertexColors: true, polygonOffset: true, polygonOffsetFactor: -4, polygonOffsetUnits: -4, name: 'townPaint' });
    root.add(paint.build(white, { cast: false }));
    // street-name plates on posts, trees and lamps along the wider streets
    const plates = new Mesher(), done = new Map();
    for (const r of this.roads) {
      if (r.k !== 'r') continue;
      const len = r.p.slice(1).reduce((s, p, i) => s + Math.hypot(p[0] - r.p[i][0], p[1] - r.p[i][1]), 0);
      let acc = 0, nextTree = 9, nextLamp = 4, side = 1, signAt = r.n && len > 40 && (done.get(r.n) || 0) < 3 ? Math.min(14, len / 3) : Infinity;
      for (let i = 0; i < r.p.length - 1; i++) {
        const a = r.p[i], c = r.p[i + 1], L = Math.hypot(c[0] - a[0], c[1] - a[1]); if (L < 0.5) { acc += L; continue; }
        const dx = (c[0] - a[0]) / L, dz = (c[1] - a[1]) / L, e = r.w / 2 + 1.15;
        const at = (s, sd) => [a[0] + dx * s - dz * e * sd, a[1] + dz * s + dx * e * sd];
        for (; signAt <= acc + L; signAt = Infinity) {
          const [x, z] = at(signAt - acc, 1); if (this.insideHouse(x, z) || Math.hypot(x, z) > this.cfg.radius) break;
          const ni = names.indexOf(r.n); done.set(r.n, (done.get(r.n) || 0) + 1);
          b.box(M.metal, 0.07, 2.9, 0.07, x, 1.45, z);
          for (const s of [1, -1]) plates.quad([x - dx * 0.62 * s - dz * 0.045 * s, 2.5, z - dz * 0.62 * s + dx * 0.045 * s], [x + dx * 0.62 * s - dz * 0.045 * s, 2.5, z + dz * 0.62 * s + dx * 0.045 * s], [x + dx * 0.62 * s - dz * 0.045 * s, 2.86, z + dz * 0.62 * s + dx * 0.045 * s], [x - dx * 0.62 * s - dz * 0.045 * s, 2.86, z - dz * 0.62 * s + dx * 0.045 * s], streetUV(ni), [1, 1, 1]);
        }
        if (r.w >= 8) {
          for (; nextTree <= acc + L; nextTree += 17, side = -side) { const [x, z] = at(nextTree - acc, side); if (!this.insideHouse(x, z) && Math.hypot(x, z) < this.cfg.radius + 40 && !this.onRoad(x, z, 0.4)) ctx.trees.push([x, z, 0.8 + hash(x, z) * 0.5, 1]); }
          for (; nextLamp <= acc + L; nextLamp += 34) { const sd = Math.round(nextLamp / 34) % 2 ? 1 : -1, [x, z] = at(nextLamp - acc, sd); if (!this.insideHouse(x, z) && Math.hypot(x, z) < this.cfg.radius + 20 && !this.onRoad(x, z, 0.3)) ctx.lamps.push([x, z, Math.atan2(-dx * sd, dz * sd)]); }
        }
        acc += L;
      }
    }
    root.add(plates.build(new THREE.MeshStandardMaterial({ map: streetAtlas(names), roughness: 0.5, vertexColors: true, name: 'townPlates' }), { cast: false }));
  }
  onRoad(x, z, pad = 0) {
    for (const r of this.roads) { if (r.k !== 'r') continue; for (let i = 0; i < r.p.length - 1; i++) { const a = r.p[i], c = r.p[i + 1], dx = c[0] - a[0], dz = c[1] - a[1], L = dx * dx + dz * dz || 1, t = Math.max(0, Math.min(1, ((x - a[0]) * dx + (z - a[1]) * dz) / L)); if (Math.hypot(x - a[0] - dx * t, z - a[1] - dz * t) < r.w / 2 + pad) return true; } }
    return false;
  }

  // ---------------------------------------------------------------- houses
  buildHouses(ctx) {
    const { root, M, b, plain, tiled } = ctx, front = new Mesher(), signs = new Mesher();
    this.houses.forEach((h, hi) => {
      const r = h.r, n = r.length, c = centroid(r), A = Math.abs(polyArea(r)), k1 = hash(c[0], c[1], 1), k2 = hash(c[0], c[1], 2), k3 = hash(c[0], c[1], 3), k4 = hash(c[0], c[1], 4);
      const pub = A > 300 || ['theatre', 'courthouse', 'sports_hall', 'community_centre', 'police', 'bank', 'marketplace', 'school', 'kindergarten'].includes(h.k);
      const church = h.k === 'church';
      let lv = h.lv || (h.h ? Math.max(1, Math.round(h.h / 3.4)) : A < 26 ? 1 : A > 500 ? 1 + Math.floor(k1 * 2.2) : A > 180 ? 2 + Math.floor(k1 * 2) : 2 + Math.floor(k1 * k1 * 3.3));
      if (church) lv = 3; if (h.k === 'marketplace' || h.k === 'grandstand') lv = 1;
      const g0 = pub ? 4.2 : G0, H = g0 + (lv - 1) * FLOOR;
      h.H = H; h.lv2 = lv;
      const wall = church ? lin('#efe3c8') : pub ? lin(['#f1e7c9', '#f5f0e2', '#e9dcae', '#dfe6ea'][Math.floor(k2 * 4)]) : WALLS[Math.floor(k2 * WALLS.length)];
      const side = k3 < 0.55 ? CEMENT : wall.map(v => v * 0.93);
      const shop = [FRONT.shopOpen, FRONT.shopGlass, FRONT.shopShut, FRONT.shopOpen, FRONT.shopGlass][Math.floor(k4 * 5)];
      const upper = [FRONT.balconyDoor, FRONT.balconyDoor, FRONT.shutter, FRONT.glass, FRONT.flowers][Math.floor(k1 * 5)];
      const balcony = !pub && lv > 1 && upper === FRONT.balconyDoor;
      const gable = !church && lv <= 2 && n === 4 && k3 > 0.25 && A < 260, PAR = gable || church ? 0 : 0.75;
      for (let i = 0; i < n; i++) {
        const p = r[i], q = r[(i + 1) % n], dx = q[0] - p[0], dz = q[1] - p[1], L = Math.hypot(dx, dz); if (L < 0.3) continue;
        const f = +h.f[i] || 0, nx = dz / L, nz = -dx / L, face = [nx, 0, nz];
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
        if (f === 2 && !pub && !church && L > 2.6) {      // shop sign over the door, sometimes a canvas awning
          const si = Math.floor(hash(hi, i, 9) * SIGNS.length), y0 = g0 - 0.62, y1 = g0 + 0.18, o = 0.16;
          if (hash(hi, i, 5) < 0.8) {
            signs.quad(V(0.04, y0, o), V(0.96, y0, o), V(0.96, y1, o), V(0.04, y1, o), signUV(si), [1, 1, 1], face);
            plain.quad(V(0.04, y1, 0), V(0.96, y1, 0), V(0.96, y1, o), V(0.04, y1, o), null, CEMENT, [0, 1, 0]);
          }
          if (hash(hi, i, 6) < 0.38) {
            const col = lin(SIGNS[si][1]).map(v => v * 0.9 + 0.05), a = [V(0.03, y0, 0.1), V(0.97, y0, 0.1), V(0.97, y0 - 0.42, 1.25), V(0.03, y0 - 0.42, 1.25)];
            plain.quad(a[0], a[1], a[2], a[3], null, col, [0, 1, 0]); plain.quad(a[0], a[1], a[2], a[3], null, col.map(v => v * 0.6), [0, -1, 0]);
          }
        }
      }
      // roof
      if (church) this.churchRoof(ctx, h, H, wall);
      else if (gable) {
        const e0 = Math.hypot(r[1][0] - r[0][0], r[1][1] - r[0][1]), e1 = Math.hypot(r[2][0] - r[1][0], r[2][1] - r[1][1]);
        const K = e0 >= e1 ? r : [r[1], r[2], r[3], r[0]], Wd = Math.min(e0, e1), rh = Math.min(2.6, Wd * 0.34);
        const m0 = lerp2(K[0], K[3], 0.5), m1 = lerp2(K[1], K[2], 0.5), metal = k4 < 0.3, col = metal ? METAL[Math.floor(k2 * METAL.length)] : ROOFS[Math.floor(k2 * ROOFS.length)];
        const out = (a, bq, mid, o) => { const vx = a[0] - mid[0], vz = a[1] - mid[1], l = Math.hypot(vx, vz) || 1; return [a[0] + vx / l * o, H - o * rh / (Wd / 2), a[1] + vz / l * o]; };
        const Lr = Math.max(e0, e1), ov = 0.4;
        tiled.quad(out(K[0], 0, m0, ov), out(K[1], 0, m1, ov), [m1[0], H + rh, m1[1]], [m0[0], H + rh, m0[1]], [0, 0, Lr / 1.2, Wd / 2.2], col, [0, 1, 0]);
        tiled.quad(out(K[2], 0, m1, ov), out(K[3], 0, m0, ov), [m0[0], H + rh, m0[1]], [m1[0], H + rh, m1[1]], [0, 0, Lr / 1.2, Wd / 2.2], col, [0, 1, 0]);
        plain.tri([K[0][0], H, K[0][1]], [K[3][0], H, K[3][1]], [m0[0], H + rh, m0[1]], [0, 0], [1, 0], [0.5, 1], wall, [m0[0] - c[0], 0, m0[1] - c[1]]);
        plain.tri([K[1][0], H, K[1][1]], [K[2][0], H, K[2][1]], [m1[0], H + rh, m1[1]], [0, 0], [1, 0], [0.5, 1], wall, [m1[0] - c[0], 0, m1[1] - c[1]]);
      } else {
        plain.poly(r, H, k4 < 0.25 ? lin('#9a5a48') : DECK);
        if (lv >= 2 && A > 34 && pointInPoly(c[0], c[1], r)) {
          const ex = r[1][0] - r[0][0], ez = r[1][1] - r[0][1], el = Math.hypot(ex, ez) || 1, ux = ex / el, uz = ez / el;
          if (k1 > 0.3) plain.box(c[0], c[1], ux, uz, 1.15, 1.3, H, H + 2.35, wall, CEMENT);      // stair-head room
          if (k2 > 0.35) {                                                                           // stainless water tank on a frame
            const tx = c[0] + ux * 2.1, tz = c[1] + uz * 2.1;
            if (pointInPoly(tx, tz, r)) { b.geo(M.steel, new THREE.CylinderGeometry(0.44, 0.44, 1.35, 10), [tx, H + 1.25, tz], [0, Math.atan2(-uz, ux), Math.PI / 2]); b.box(M.metal, 1.2, 0.8, 0.7, tx, H + 0.4, tz, { ry: Math.atan2(-uz, ux) }); }
          }
        }
      }
    });
    root.add(front.build(frontMaterial(frontAtlas())));
    const sm = new THREE.MeshStandardMaterial({ map: signAtlas(), roughness: 0.6, vertexColors: true, name: 'townSigns' });
    root.add(signs.build(sm, { cast: false }));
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
    this.world.coll.aabb(tx - 2.4 + this.cfg.ox, tx + 2.4 + this.cfg.ox, cz - 2.4 + this.cfg.oz, cz + 2.4 + this.cfg.oz, 0, TH);
  }

  // ---------------------------------------------------------------- trees in parks and woods
  buildGreenery(ctx, cit) {
    for (const g of this.green) {
      if (g.k !== 'w' && g.k !== 'g') continue;
      const xs = g.r.map(p => p[0]), zs = g.r.map(p => p[1]), x0 = Math.min(...xs), x1 = Math.max(...xs), z0 = Math.min(...zs), z1 = Math.max(...zs);
      const step = g.k === 'w' ? 8 : 15;
      for (let x = x0; x < x1; x += step) for (let z = z0; z < z1; z += step) {
        const px = x + hash(x, z) * step, pz = z + hash(z, x) * step;
        if (pointInPoly(px, pz, g.r) && !this.insideHouse(px, pz) && !this.onRoad(px, pz, 1.5) && !cit.blocked(px, pz)) ctx.trees.push([px, pz, 0.9 + hash(px, pz, 3) * 0.7, 1]);
      }
    }
  }
  /** Trees and street lamps: a few shapes drawn many times. */
  buildInstances(ctx) {
    const { root, M, ox, oz } = ctx, W = this.world;
    const inst = (g, mat, list, fn, cast = true) => { if (!list.length) return; const im = new THREE.InstancedMesh(g, mat, list.length), mx = new THREE.Matrix4(); list.forEach((t, i) => { fn(t, mx, i, im); im.setMatrixAt(i, mx); }); im.castShadow = cast; im.receiveShadow = true; im.frustumCulled = false; root.add(im); return im; };
    const T = ctx.trees, q = new THREE.Quaternion(), e = new THREE.Euler(), v = new THREE.Vector3(), s = new THREE.Vector3();
    inst(new THREE.CylinderGeometry(0.16, 0.26, 3.4, 7), M.bark, T, (t, mx) => mx.compose(v.set(t[0], 1.7 * t[2], t[1]), q.identity(), s.set(t[2], t[2], t[2])));
    const leaf = new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 1, flatShading: true, name: 'townLeaf' });
    const crown = (dy, r, k) => inst(new THREE.IcosahedronGeometry(r, 1), leaf, T, (t, mx, i, im) => {
      mx.compose(v.set(t[0] + (hash(i, k) - 0.5) * 1.2 * t[2], dy * t[2], t[1] + (hash(i, k, 2) - 0.5) * 1.2 * t[2]), q.setFromEuler(e.set(hash(i, k, 3) * 3, hash(i, k, 4) * 3, 0)), s.set(t[2], t[2] * 0.82, t[2]));
      const c = t[3] === 2 ? [0.16 + hash(i, 5) * 0.05, 0.30 + hash(i, 6) * 0.08, 0.13] : [0.20 + hash(i, 5) * 0.12, 0.42 + hash(i, 6) * 0.16, 0.16 + hash(i, 7) * 0.06];
      im.setColorAt(i, new THREE.Color().setRGB(c[0], c[1], c[2], THREE.SRGBColorSpace));
    });
    crown(4.3, 2.3, 1); crown(5.6, 1.7, 2); crown(3.9, 1.6, 3);
    for (const t of T) W.coll.aabb(t[0] + ox - 0.3, t[0] + ox + 0.3, t[1] + oz - 0.3, t[1] + oz + 0.3, 0, 3);
    // street lamps: pole, arm, lamp head (glows at night with the campus lamps)
    const L = ctx.lamps, rot = (t) => q.setFromEuler(e.set(0, -t[2], 0));
    inst(new THREE.CylinderGeometry(0.07, 0.11, 7.2, 8), M.metal, L, (t, mx) => mx.compose(v.set(t[0], 3.6, t[1]), q.identity(), s.set(1, 1, 1)));
    inst(new THREE.BoxGeometry(1.9, 0.09, 0.09), M.metal, L, (t, mx) => mx.compose(v.set(t[0] + Math.cos(t[2]) * 0.9, 7.15, t[1] + Math.sin(t[2]) * 0.9), rot(t), s.set(1, 1, 1)));
    inst(new THREE.BoxGeometry(0.6, 0.12, 0.28), M.lamp, L, (t, mx) => mx.compose(v.set(t[0] + Math.cos(t[2]) * 1.7, 7.05, t[1] + Math.sin(t[2]) * 1.7), rot(t), s.set(1, 1, 1)), false);
    for (const t of L) W.coll.aabb(t[0] + ox - 0.12, t[0] + ox + 0.12, t[1] + oz - 0.12, t[1] + oz + 0.12, 0, 3);
  }
}
