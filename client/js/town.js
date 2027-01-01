// One piece of the town outside the school, built from real map data (streets, house plots, parks:
// © OpenStreetMap contributors, ODbL – see tools/bake-region.mjs). region.js builds the 300 m cells around the
// player with it (cfg.rect, data already in the school's coordinates) and, once, the old citadel of Sơn Tây
// (cfg.citadel: local axes x = east, z = south from the middle of the citadel, turned by cfg.rot into the world).
import { unpackRow } from './rows.js';
import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { Builder, pointInPoly } from './kit.js';
import { boards, roofs, bars } from './nt/dungtay.js';
import { Mesher, shelvesOf, tiles, many, MANYSHADE, hash, polyArea, centroid, lin, frontAtlas, frontMaterial, signAtlas, SIGNS, streetAtlas, streetUV, roofTileTexture } from './townkit.js';
import { buildCitadel, CITADEL } from './citadel.js';
import { OPEN_SHOPS } from './streetshops.js';
import { worldToLonLat } from './geo.js';
import { landmarkSteps } from './landmarks.js';
import { buildVillage, isOldHouse } from './village.js';
import { townHouses, rowHouses, blockOutlines, parkBikes, clean } from './housebits.js';
import { pavements, laneHeights, laneColour, isConcrete, treePit, covers, poles, trafficSigns, medians, gardenWalls, hedgeBox, urban, looks, paveKind, roadside, roadPoint, palmTrees, kindHere, fences, fenceBox, landside, lampShapes, isEarth, rutGrass, fenced, openGrass, halfAt, taperRoad } from './streetbits.js';
import { asphaltMap, pavementMap, cementMap, brickLaneMap, oldLaneMap, earthMap, treeMaterial, treeGeometry, bikeGeometry, STREET_KINDS, groundMaterial } from './nature.js';
import { nosvOf, nosvDeep } from './nt/nosv.js';
import { plan, courtShapes, openTrees, tone, PLAINLAND, ROUGH } from './openland.js';
import { gardens, growTrees, readyTrees, woodKind, crownTree, gardenKind } from './trees.js';
import { WALKIN, plotOf } from './schoolshops.js';
import { atGate } from './schoollake.js';
import { heap, planks, globe } from './heaps.js';
import { buildWater } from './water.js';
import { fieldSteps } from './fields.js';

export const SONTAY = { id: 'sontay', name: 'Sơn Tây', ox: 1812, oz: -3322, radius: 470, file: 'data/sontay.json' };
const ID = new THREE.Matrix4(), SMALL = 18000;      // SMALL: corners of a mesh (a third of it: triangles)
const DECK = lin('#a8a49b'), WALKS = WALKIN.map(plotOf);      // WALKS: outlines of the shops and homes near the school, which are not in the cells
/** Places to travel to (local coordinates; yaw = the way the player looks). */
export const TOWN_PLACES = [
  ...CITADEL.places,
];

const EMPTY = { roads: [], buildings: [], green: [], water: [], plaza: [], rivers: [], labels: [] };
let SHARED = null;
/** Materials and repeated shapes shared by every piece of the town. */
export function shared(M) {
  if (SHARED) return SHARED;
  const std = (o) => new THREE.MeshStandardMaterial(o), off = (mat, f, name, extra = {}) => { const m = mat.clone(); m.polygonOffset = true; m.polygonOffsetFactor = f; m.polygonOffsetUnits = f; m.name = name; Object.assign(m, extra); return m; };
  // rough ground everywhere, its tint from openland.js; the grass of parks and slopes is that of the school, less green
  const ground = groundMaterial(), dull = M.grass.color.clone(); dull.r *= 1.5; dull.g *= 0.96; dull.b *= 1.5;
  const flat = (map, f, name) => std({ map, vertexColors: true, roughness: 0.95, polygonOffset: true, polygonOffsetFactor: f, polygonOffsetUnits: f, name });
  return SHARED = {
    ground, rough: off(ground, -1, 'townGrass'), lawn: off(M.grass, -1, 'townGrass', { vertexColors: true, color: dull }), yard: flat(cementMap(), -0.5, 'townYard'), earth: flat(earthMap(), -0.3, 'townEarth'), paver: flat(pavementMap(), -2, 'townPavers'), brick: flat(brickLaneMap(), -2.5, 'townBrick'), oldBrick: flat(oldLaneMap(), -2.5, 'villageLane'), asphalt: flat(asphaltMap(), -3, 'townAsphalt'),      // sun-bleached grey-brown, as the streets of Sơn Tây look
    water: std({ vertexColors: true, roughness: 0.1, metalness: 0.15, envMapIntensity: 1.3, name: 'townWater', polygonOffset: true, polygonOffsetFactor: -1, polygonOffsetUnits: -1 }),
    paint: std({ color: 0xf2f2ee, roughness: 0.7, vertexColors: true, polygonOffset: true, polygonOffsetFactor: -4, polygonOffsetUnits: -4, name: 'townPaint' }),
    plain: std({ vertexColors: true, roughness: 0.9, name: 'townPlain' }), tiled: std({ vertexColors: true, map: roofTileTexture(), roughness: 0.85, side: THREE.DoubleSide, name: 'townRoof' }),
    front: frontMaterial(frontAtlas()), signs: std({ map: signAtlas(), roughness: 0.6, vertexColors: true, name: 'townSigns' }), tree: treeMaterial(), bike: std({ vertexColors: true, roughness: 0.45, metalness: 0.2, name: 'townBike' }),
    geo: lampShapes(),
  };
}
const put = (root, mesher, mat, opt) => { if (mesher.p.length) for (const m of tiles(mesher)) { const o = m.build(mat, opt); if (m !== mesher) o.userData.tile = true; root.add(o); } };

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
    this.root.traverse(o => { if (o.geometry && !o.userData.sharedGeo) o.geometry.dispose(); if (o.isInstancedMesh) o.dispose(); });
    for (const m of this.own) { m.map?.dispose(); m.dispose(); }
    this.root.removeFromParent(); this.root = null; this.ready = false; this.close = null; this.staged = this.late = null; for (const p of this.people || []) p.gone = true; this.people = null;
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

  build() { for (const _ of this.steps()); }
  /** The same bit by bit: region.js gives it a few milliseconds of every picture, so that no new piece makes the game stand still. */
  *steps() {
    const d = this.data, W = this.world, M = W.M, { ox, oz } = this.cfg, T = this.T, rot = this.cfg.rot || 0, cs = Math.cos(rot), sn = Math.sin(rot);
    const keep = (c) => { if (c) this.colls.push(c); return c; }, idle = (x, z) => this.cfg.rect && nosvDeep(x, z);
    if (this.cfg.rect) for (const w of nosvOf(this.cfg.id.slice(1))) keep(W.coll.seg([w[0], w[1]], [w[2], w[3]], 0.4, -1, 8));      // lanes without pictures are closed (nt/nosv.js)
    const root = this.root = new THREE.Group(); root.name = 'town-' + this.cfg.id; root.position.set(ox, 0, oz); root.rotation.y = rot; root.updateMatrix(); root.matrixAutoUpdate = false; W.root.add(root);
    const m = (p) => [p[0] / 10, p[1] / 10];
    this.lines = d.roads.map(r => ({ ...r, p: r.p.map(m) })); this.roads = this.lines.filter(r => !r.x);      // x: the asphalt of such a street is drawn by a hand-made place (nt/ground.js), here it only counts as a street
    this.streets = this.lines.concat((d.nr || []).map(([w, o, ...q]) => ({ k: 'r', w: w / 10, w0: q[4] / 10 || undefined, o, p: [m(q), m(q.slice(2))] })));      // with the ends of the neighbours' streets that reach into this piece: no tree or pole may stand on them, and they make junctions too
    this.clear = [...(d.clear || []), ...(d.nc || [])].map(q => q.map(m));      // places with lamps and trees of their own (tools/apply-survey.mjs)
    this.med = (d.med || []).map(r => ({ ...r, p: r.p.map(m) }));
    this.houses = d.buildings.map(b => ({ ...b, r: b.r.map(m) }));
    yield; this.blocks = blockOutlines(this.houses); if (this.blocks.length) this.houses = this.houses.filter(h => !this.blocks.includes(h));      // only their yard is drawn
    this.blocks.push(...(d.yard || []).map(r => ({ r: r.map(m) })));
    // rows of houses put along the streets where the map data has none (tools/fill-houses.mjs), and low walls where no house can stand
    yield; for (const w of d.fill || []) rowHouses(w, this.houses);
    yield; for (const h of this.houses) h.vil = isOldHouse(h);
    this.walls = [...(d.wall || []).map(unpackRow), ...(d.tw || []).map(([h, c, ...p]) => Object.assign(p.map(m), { h, c }))];      // tw: walls that were seen, with their height and colour
    const span = this.roads.filter(r => r.k === 'r' && /^Cầu /.test(r.n || '') && !/Trì|Cầu Hang/.test(r.n));      // on the bridge and its ramps stands no row of houses
    if (span.length) { const near = (q) => span.some(r => r.p.some((a, i) => { const c = r.p[i + 1]; if (!c) return false; const dx = c[0] - a[0], dz = c[1] - a[1], t = Math.max(0, Math.min(1, ((q[0] - a[0]) * dx + (q[1] - a[1]) * dz) / (dx * dx + dz * dz || 1))); return Math.hypot(q[0] - a[0] - dx * t, q[1] - a[1] - dz * t) < r.w / 2 + 16; })); this.houses = this.houses.filter(h => !h.row || !near(h.r[0])); this.walls = this.walls.filter(w => !near(w[0])); this.spans = span; }
    this.green = d.green.map(g => ({ ...g, r: g.r.map(m) })); this.water = [...d.water, ...(d.pond || [])].map(r => r.map(m)); this.plaza = d.plaza.map(r => r.map(m));
    this.rivers = d.rivers.map(r => ({ w: r.w, p: r.p.map(m) })); this.labels = d.labels.map(l => ({ ...l, p: m(l.p) }));
    // helpers shared with citadel.js
    const b = this.b = new Builder();
    const ctx = this.ctx = {
      town: this, world: W, M, b, root, ox, oz, SH: shared(M),
      coll: {
        seg: (P, Q, t, y0, y1) => idle((P[0] + Q[0]) / 2, (P[1] + Q[1]) / 2) ? null : keep(W.coll.seg(T(P), T(Q), t, y0, y1)),
        box: (cx, cz, hx, hz, ax, az, y0, y1) => { const c = T([cx, cz]); return idle(cx, cz) ? null : keep(W.coll.add(c[0], c[1], hx, hz, ax * cs + az * sn, -ax * sn + az * cs, y0, y1)); },
        post: (x, z, r, h) => { const c = T([x, z]); return idle(x, z) ? null : keep(W.coll.aabb(c[0] - r, c[0] + r, c[1] - r, c[1] + r, 0, h)); },
      },
      floor: (pts, y) => W.fl.poly(pts.map(T), y),
      plain: new Mesher(), tiled: new Mesher(), trees: [], lamps: [], bikes: [],
    };
    this.bGrid = new Map();
    this.houses.forEach((h, i) => { const xs = h.r.map(p => p[0]), zs = h.r.map(p => p[1]); for (let x = Math.floor(Math.min(...xs) / 16); x <= Math.floor(Math.max(...xs) / 16); x++) for (let z = Math.floor(Math.min(...zs) / 16); z <= Math.floor(Math.max(...zs) / 16); z++) { const k = x + ',' + z; if (!this.bGrid.has(k)) this.bGrid.set(k, []); this.bGrid.get(k).push(i); } });
    yield; plan(this); yield; this.walls = this.walls.filter(w => w.h || !fenced(this, w[0], w.at(-1)));      // a guessed yard wall gives way to a fence that was seen

    // the citadel: walls, gates, moat, flag tower, Kính Thiên hall… (only in the piece that holds it)
    const cit = this.cfg.citadel ? buildCitadel(ctx) : { moatOuter: null, lawns: [], paved: [], water: [], blocked: this.cfg.blocked || (() => false) };
    if (this.cfg.citadel) this.citadel = cit;
    yield; this.buildGround(ctx, cit); yield;
    yield* this.buildRoads(ctx); yield;
    yield* townHouses(this, ctx);      // walls, roofs, signs of every house (housebits.js)
    if (this.houses.some(h => h.vil) || d.lw || d.sw || d.sg) { const n = ctx.trees.length; buildVillage(ctx, this.houses.filter(h => h.vil), d); ctx.trees = ctx.trees.filter((t, i) => i < n || t[5] || !this.insideHouse(t[0], t[1])); } yield;      // the trees of the old village were set out before all of its houses were known
    this.marks = (d.lm || []).flatMap(l => l[7].map(r => r.map(m)));      // footprints of the hand-made places, for the small map
    this.late = (d.lm || []).filter(l => /^nt/.test(l[0]) && this.cfg.lazy); for (const l of d.lm || []) if (!this.late.includes(l)) { yield* landmarkSteps(ctx, l); yield; }      // the big places round the crossroads follow one by one (buildLate), so that no picture has to wait for all of them
    yield* this.buildGreenery(ctx, cit); yield;

    put(root, ctx.plain, ctx.SH.plain); yield; put(root, ctx.tiled, ctx.SH.tiled); yield;
    b.build(root); yield;
    this.buildInstances(ctx);
    root.traverse(o => { o.matrixAutoUpdate = false; o.updateMatrix(); });
    root.updateMatrixWorld(true);
  }
  /** One of the places that are still missing: its meshes, trees and lamps are added to the piece as it stands. */
  buildLate() {
    if (!this.root) return false; if (!this.late?.length) return this.tidy(); for (const _ of this.place()); return true;
  }
  *place() {
    const c = this.ctx, root = this.root, l = this.late.shift();
    const from = root.children.length, ctx = { ...c, plain: new Mesher(), tiled: new Mesher(), b: new Builder(), trees: [], lamps: [], bikes: [], glow: [], panes: [] };
    yield* landmarkSteps(ctx, l); yield; growTrees(ctx); yield; put(root, ctx.plain, ctx.SH.plain); put(root, ctx.tiled, ctx.SH.tiled); yield; ctx.b.build(root); this.buildInstances(ctx);
    c.lamps.push(...ctx.lamps); (c.glow ||= []).push(...ctx.glow); (c.panes ||= []).push(...ctx.panes); this.parts = (this.parts || 0) + 1;      // parts: tells night.js to look at this piece again
    for (const o of root.children.slice(from)) o.traverse(q => { q.matrixAutoUpdate = false; q.updateMatrix(); }); for (const o of root.children.slice(from)) o.updateMatrixWorld(true);
  }
  /** Every hand-made place brings a mesh of its own for each skin. Small ones of the same skin are joined, one group at a time, so that the whole piece needs far fewer draw calls; big ones stay apart (what is behind the camera is then not drawn). */
  tidy() {
    if (this.tidied) return false; const by = new Map(), id = ID.elements, count = (o) => o.geometry.attributes.position.count, near = new Set((this.close || []).map(c => c.g));      // near: drawn from close by only (village.js), each switched on and off by itself
    for (const o of this.root.children) { if (!o.isMesh || near.has(o) || o.isInstancedMesh || o.children.length || !o.visible || o.geometry.index || o.userData.sharedGeo || o.userData.tile || o.onBeforeRender !== THREE.Object3D.prototype.onBeforeRender || Object.keys(o.geometry.attributes).join() !== 'position,normal,uv,color' || o.matrix.elements.some((v, i) => v !== id[i]) || count(o) > SMALL) continue; const k = [o.material.uuid, o.castShadow, o.receiveShadow, o.renderOrder].join(); if (!by.has(k)) by.set(k, []); by.get(k).push(o); }
    for (const l of by.values()) {
      l.sort((a, b) => count(a) - count(b)); let n = 0; const set = []; for (const o of l) { if (n + count(o) > SMALL * 2.5) break; n += count(o); set.push(o); } if (set.length < 2) continue;
      const g = mergeGeometries(set.map(o => o.geometry), false); if (!g) continue; g.computeBoundingSphere(); const a = set[0], m = new THREE.Mesh(g, a.material); m.name = a.name; m.castShadow = a.castShadow; m.receiveShadow = a.receiveShadow; m.renderOrder = a.renderOrder; m.matrixAutoUpdate = false; m.updateMatrix(); for (const o of set) { this.root.remove(o); o.geometry.dispose(); } this.root.add(m); m.updateMatrixWorld(true); return true;
    }
    this.tidied = true; this.parts = (this.parts || 0) + 1; return false;
  }
  insideHouse(x, z) { if (this.data.nh?.some(r => pointInPoly(x * 10, z * 10, r))) return true; if (this.data.vic && WALKS.some(q => pointInPoly(x, z, q))) return true; for (const i of this.bGrid.get(Math.floor(x / 16) + ',' + Math.floor(z / 16)) || []) if (pointInPoly(x, z, this.houses[i].r)) return true; return false; }
  /** Is something there already, a house or a surveyed place that the street puts nothing in front of? */
  taken(x, z) { return (this.cfg.rect && nosvDeep(x, z)) || atGate(x, z) || this.insideHouse(x, z) || this.clear.some(q => pointInPoly(x, z, q)); }

  // ---------------------------------------------------------------- ground, water, parks
  buildGround(ctx, cit) {
    const { root, SH } = ctx, cfg = this.cfg, rc = cfg.rect;
    if (!cfg.noGround) {
      let outline;
      if (rc) outline = [[rc[0], rc[2]], [rc[1], rc[2]], [rc[1], rc[3]], [rc[0], rc[3]]];
      else if (cfg.patch) outline = cfg.patch(cit.moatOuter);
      else { const R = cfg.radius + 230; outline = Array.from({ length: 72 }, (_, i) => [Math.cos(i / 72 * Math.PI * 2) * R, Math.sin(i / 72 * Math.PI * 2) * R]); }
      const earth = new Mesher(); if (rc) { const n = urban((rc[0] + rc[1]) / 2, (rc[2] + rc[3]) / 2) ? 12 : 20, s = (rc[1] - rc[0]) / n, C = []; for (let j = 0; j <= n; j++) for (let i = 0; i <= n; i++) C.push(tone(this, rc[0] + i * s, rc[2] + j * s)); const U = [0, 1, 0], V = (i, j) => { const x = rc[0] + i * s, z = rc[2] + j * s; earth.vert([x, 0, z], U, [x / 7, z / 7], C[j * (n + 1) + i]); }; for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) for (const [a, b] of [[0, 0], [0, 1], [1, 1], [0, 0], [1, 1], [1, 0]]) V(i + a, j + b); }      // every 15 m its own tint
      else earth.poly(outline, 0, PLAINLAND, 7, cit.moatOuter ? [cit.moatOuter] : []);
      put(root, earth, SH.ground, { cast: false });
    }
    const yard = new Mesher(), soil = new Mesher(), court = this.court = new Mesher();      // yards of the old village; of all other houses (buildRoads adds the edges of the streets to them)
    const lay = plan(this), guessed = (h) => lay && (h.o || h.g) && !h.a && !h.sv && !h.row && !urban(...centroid(h.r));      // round a village house of which only the outline is known: a narrow apron, the paved yard before it and the path to the gate
    const up = this.houses.filter(h => h.v).length > this.houses.length * 0.4 ? 0.0034 : 0;      // in the old village all cement is one material: the yards lie above the rims round the houses (village.js)
    const around = [...this.houses, ...this.blocks], shelf = this.houses.some(h => h.v) ? shelvesOf(around.map(h => h.r), 5, 3) : null; for (const [no, h] of around.entries()) { if (h.vil) continue; const c = centroid(h.r), vv = h.v && !h.a, o = vv ? 2.2 : h.rt ? 1.2 : guessed(h) ? 0.75 : 3.4, k = 0.93 + hash(c[0], c[1]) * 0.1; (vv ? yard : court).poly(h.r.map(p => { const dx = p[0] - c[0], dz = p[1] - c[1], l = Math.hypot(dx, dz) || 1; return [p[0] + dx / l * o * 1.3, p[1] + dz / l * o * 1.3]; }), vv && shelf ? 0.0052 + shelf[no] * 0.001 : 0.008 + up, vv ? [k * 1.02, k * 0.84, k * 0.72] : [k, k, k], 4); }
    for (const r of courtShapes(lay)) if (!cit.blocked(r[0][0], r[0][1])) for (let i = 1; i + 1 < r.length; i++) for (const q of [r[0], r[i], r[i + 1]]) court.vert([q[0], 0.0072 + up, q[1]], [0, 1, 0], [q[0] / 4, q[1] / 4], [0.965, 0.965, 0.955]);
    const grass = new Mesher(), rough = new Mesher(), pav = new Mesher(); for (const [kind, q, w] of lay?.yards || []) { const k = 0.9 + hash(q[0][0], q[0][1], 6) * 0.12, C = kind === 'pav' ? [k * 1.02, k * 0.86, k * 0.78] : [k, k, k * 0.97]; if (kind === 'way') court.ribbon(q, w, 0.0112 + up * 0.65, C, 4); else if (kind === 'earth') soil.poly(q, 0.0092, [k * 1.2, k * 1.1, k], 5); else (kind === 'pav' ? pav : court).poly(q, 0.0101 + up * 0.7, C, kind === 'pav' ? 3 : 4); }
    const lawns = this.green.filter(g => g.r.length > 2 && !'fce'.includes(g.k)), lawnAt = shelvesOf(lawns.map(g => g.r), 2, 0);      // lawns that lie over each other: a millimetre apart
    for (const g of this.green) {
      if (g.r.length < 3 || g.k === 'f') continue;      // fields: fields.js
      if (g.k === 'c' || g.k === 'e') { const k = 0.9 + hash(Math.round(g.r[0][0] / 30), Math.round(g.r[0][1] / 30), 6) * 0.1; if (g.k === 'c') court.poly(g.r, 0.0141, [k, k, k * 0.98], 4); else soil.poly(g.r, 0.0125, [k * 1.16, k * 1.08, k], 5); continue; }      // c: concrete yards, e: bare earth
      const gy = 0.0118 + lawnAt[lawns.indexOf(g)] * 0.0011; if (g.k === 'p') grass.poly(g.r, gy, [0.62, 1.12, 0.62], 3); else rough.poly(g.r, gy, ROUGH[g.k] || ROUGH.g, 7);      // o: gardens, m: grass without trees
    }
    put(root, yard, SH.yard, { cast: false }); if (soil.p.length) put(root, soil, SH.soil ||= Object.assign(SH.earth.clone(), { polygonOffsetFactor: -1.4, polygonOffsetUnits: -1.4, name: 'townSoil' }), { cast: false });
    for (const p of cit.lawns) grass.poly(p.pts, 0.012, [1, 1, 1], 3, p.holes || []);
    put(root, grass, SH.lawn, { cast: false }); put(root, rough, SH.rough, { cast: false });
    for (const p of this.plaza) pav.poly(p, 0.02, [1, 1, 1], 3);
    for (const p of cit.paved) pav.poly(p, 0.024, p.col || [1, 1, 1], 3);
    this.pav = pav;
    buildWater(this, ctx, cit);      // water.js: rivers, ponds and ditches with their banks and the walls along them
  }

  // ---------------------------------------------------------------- streets
  *buildRoads(ctx) {
    const { root, M, b, SH } = ctx; clean();
    const lane = new Mesher(), vlane = new Mesher(), kerb = this.pav, asph = new Mesher(), paint = new Mesher();
    const names = [...new Set(this.roads.filter(r => r.n && r.k === 'r').map(r => r.n))]; this.streetNames = names;
    const old = this.houses.filter(h => h.v).length > this.houses.length * 0.4;      // a cell of the old village: its lanes are laid with brick
    for (const r of this.roads) if (r.k !== 'r') kerb.ribbon(r.p, r.w, 0.026, [1, 0.98, 0.95], 3); else if (old && r.w >= 5 && !r.sf?.pv) kerb.ribbon(r.p, r.w + 3.4, 0.018, [1, 1, 1], 3);
    for (const r of this.roads) if (old && r.k === 'r' && r.w >= 7 && !r.sf?.pv) kerb.ribbon(r.p, r.w + 0.44, 0.0265, [1.35, 1.35, 1.4], 40);      // the kerb stone: a pale line between pavement and asphalt
    laneHeights(this.roads.filter(r => (!old || r.sf?.su) && isConcrete(r)));
    yield; if (!old) pavements(this, ctx, asph); else if (this.roads.some(r => r.sf?.pv)) pavements(this, ctx, asph, this.roads.filter(r => r.sf?.pv)); yield;
    SH.court ||= Object.assign(SH.yard.clone(), { polygonOffsetFactor: -1.5, polygonOffsetUnits: -1.5, name: 'townCourt' }); put(root, this.court, old ? SH.yard : SH.court, { cast: false });      // cement lies on top of the grass of the map
    for (const r of this.roads) if (r.k === 'r') { const mid = r.p[Math.floor(r.p.length / 2)], su = r.sf?.su, alley = su ? su === 'brick' : old && (r.w0 || r.w) <= 5.5, br = alley || this.cfg.inside?.(mid[0], mid[1]); if (alley) vlane.ribbon(r.p, r.w * 0.76 + 0.56, 0.028, [0.6, 0.62, 0.56], 2); const c = !br && (!old || su) && isConcrete(r); if (r.te && !alley) taperRoad(br ? lane : asph, r, 0, c ? r.cy || 0.03 : 0.032, c ? laneColour(r) : [1, 1, 1], br ? 2 : 6); else (alley ? vlane : br ? lane : asph).ribbon(r.p, alley ? r.w * 0.76 : r.w, c ? r.cy || 0.03 : 0.032, alley ? [1, 1, 1] : c ? laneColour(r) : [1, 1, 1], br ? 2 : 6); if (c && isEarth(r)) rutGrass(asph, r); }      // the walks inside the citadel are laid with brick too
    for (const r of this.med) if (r.w <= 7 || r.x) asph.ribbon(r.p, r.w + 0.3, 0.031, [1, 1, 1], 6);      // where the median is open at a junction you drive across asphalt
    // Is this spot (on a street running along ux, uz) inside a junction? Another street counts when it comes in at an angle, or when it
    // is the opposite carriageway closing in; one that simply carries straight on under another name does not.
    const junction = (x, z, ux, uz, self, minW = 8, pad = 0) => {
      for (const o of this.streets) {
        if (o === self || o.k !== 'r' || (o.w < minW && !o.o) || !this.nearBox(o, x, z, pad)) continue;
        for (let i = 0; i < o.p.length - 1; i++) {
          const a = o.p[i], c = o.p[i + 1], dx = c[0] - a[0], dz = c[1] - a[1], L = dx * dx + dz * dz; if (L < 0.01) continue;
          const t = Math.max(0, Math.min(1, ((x - a[0]) * dx + (z - a[1]) * dz) / L)); if (Math.hypot(x - a[0] - dx * t, z - a[1] - dz * t) >= o.w / 2 + pad) continue;
          const dot = (dx * ux + dz * uz) / Math.sqrt(L); if (Math.abs(dot) < 0.9 || (self.o && o.o && dot < 0)) return true;
        }
      }
      return false;
    };
    const WHITE = [0.84, 0.83, 0.78], YELLOW = [0.8, 0.52, 0.16], STRIPE = [0.44, 0.29, 0.1];      // worn paint
    for (const r of this.roads) {
      if (r.k !== 'r' || (r.w < 8 && !r.o && !r.sf)) continue; yield; const l = looks(this, r); let S0 = 0;
      for (let i = 0; i < r.p.length - 1; i++) {
        const a = r.p[i], c = r.p[i + 1], L = Math.hypot(c[0] - a[0], c[1] - a[1]); if (L < 0.1) continue;
        const from = S0; S0 += L; const ux = (c[0] - a[0]) / L, uz = (c[1] - a[1]) / L, at = (s, d) => { if (r.te) d *= halfAt(r, from + s) * 2 / r.w; return [a[0] + ux * s - uz * d, a[1] + uz * s + ux * d]; };
        // a painted line d metres off the centre; nothing is painted inside a junction
        const line = (s0, s1, d, w, col) => { const m = at((s0 + s1) / 2, d); if (!junction(m[0], m[1], ux, uz, r, 8, 0.5)) paint.ribbon([at(s0, d), at(s1, d)], w, 0.042, col); };
        const solid = (d, w, col) => { const n = Math.max(1, Math.ceil(L / 4)); for (let j = 0; j < n; j++) line(L * j / n, L * (j + 1) / n, d, w, col); };
        const broken = (d, col, on = 3, all = 9) => { for (let s = Math.min(2, L * 0.2); s + on < L; s += all) line(s, s + on, d, 0.14, col); };
        for (let j = 1; j < l.ln; j++) if (r.o || l.ln % 2 || j !== l.ln / 2) broken(-r.w / 2 + r.w * j / l.ln, WHITE);      // between the lanes of one direction
        if (r.o) solid(-r.w / 2 + 0.25, 0.13, WHITE); else if (l.cl === 'yy') { solid(-0.14, 0.12, YELLOW); solid(0.14, 0.12, YELLOW); } else if (l.cl === 'ys') solid(0, 0.14, YELLOW); else if (l.cl) broken(0, l.cl === 'w' ? WHITE : YELLOW, 2, 6);      // along the median; the middle of a two-way street
        if (l.ed) for (const d of r.o ? [1] : [1, -1]) solid(d * (r.w / 2 - 0.22), 0.13, WHITE);
      }
      for (const [X, Z] of l.sp) { const q = roadPoint(r, X / 10, Z / 10); if (q) for (let i = 0; i < 7; i++) { const s = i * 0.72 - 2.2, h = r.w / 2 - 0.12, x = q[0] + q[2] * s, z = q[1] + q[3] * s; paint.ribbon([[x - q[3] * h, z + q[2] * h], [x + q[3] * h, z - q[2] * h]], 0.32, 0.0433, STRIPE); } }      // speed strips
    }
    // zebra crossings: where a street of 8 m or more meets another one, a crossing is painted across it just before the junction;
    // never on short pieces between junctions, never on top of another street and never right beside another crossing
    const zebras = [];
    for (const r of this.roads) {
      if (r.k !== 'r' || (r.w < 8 && !r.o && !r.sf)) continue; yield; const l = looks(this, r);
      const pts = [];                                   // the street sampled every metre: [x, z, dx, dz, inside a junction]
      for (let i = 0; i < r.p.length - 1; i++) {
        const a = r.p[i], c = r.p[i + 1], L = Math.hypot(c[0] - a[0], c[1] - a[1]); if (L < 0.5) continue;
        const dx = (c[0] - a[0]) / L, dz = (c[1] - a[1]) / L;
        for (let s = 0; s < L; s += 1) { const x = a[0] + dx * s, z = a[1] + dz * s; pts.push([x, z, dx, dz, junction(x, z, dx, dz, r)]); }
      }
      const bars = (q) => { zebras.push([q[0], q[1], q[2], q[3], r.w]); for (let o = -r.w / 2 + 0.7; o <= r.w / 2 - 0.7; o += 0.9) { const x = q[0] - q[3] * o, z = q[1] + q[2] * o; paint.ribbon([[x - q[2] * 1.5, z - q[3] * 1.5], [x + q[2] * 1.5, z + q[3] * 1.5]], 0.45, 0.0446, [0.86, 0.85, 0.8]); } };
      for (const [X, Z] of l.zb) { const q = roadPoint(r, X / 10, Z / 10); if (q) bars(q); } if (!l.za || (r.w < 8 && !r.o)) continue;      // crossings that were seen; za 0: no others
      const zebra = (k, dir) => {
        const q = pts[k]; if (!q || !this.inB(q[0], q[1])) return;
        for (let j = 0; j < 16; j++) { const e = pts[k + dir * j]; if (!e || e[4]) return; }
        for (const s of [-1.6, 1.6]) for (const o of [-r.w / 2 + 0.6, 0, r.w / 2 - 0.6]) if (junction(q[0] + q[2] * s - q[3] * o, q[1] + q[3] * s + q[2] * o, q[2], q[3], r, 5)) return;
        for (const e of zebras) {
          const x = q[0] - e[0], z = q[1] - e[1], par = Math.abs(q[2] * e[2] + q[3] * e[3]) > 0.8, along = Math.abs(x * q[2] + z * q[3]), across = Math.abs(x * q[3] - z * q[2]);
          if (par ? along < 14 && across < (r.w + e[4]) / 2 - 0.5 || along >= 4 && along < 14 && across < 14 : Math.hypot(x, z) < 8.5) return;
        }
        bars(q);
      };
      for (let k = 1; k < pts.length; k++) { if (pts[k][4] && !pts[k - 1][4]) zebra(k - 4, -1); else if (!pts[k][4] && pts[k - 1][4]) zebra(k + 3, 1); }
    }
    this.zebras = zebras;
    yield; if (!old) covers(this, paint); yield;
    put(root, this.pav, ctx.SH.paver, { cast: false }); put(root, lane, ctx.SH.brick, { cast: false }); put(root, vlane, ctx.SH.oldBrick, { cast: false }); put(root, paint, ctx.SH.paint, { cast: false });
    // street-name plates on posts, trees and lamps along the streets (roadside)
    const plates = new Mesher(), done = new Map(), own = new Set(this.data.nt || []);
    for (const r of this.roads) {
      if (r.k !== 'r') continue; yield;
      const len = r.p.slice(1).reduce((s, p, i) => s + Math.hypot(p[0] - r.p[i][0], p[1] - r.p[i][1]), 0);
      roadside(this, ctx, old ? null : asph, r, own); let acc = 0, signAt = r.n && len > 40 && (done.get(r.n) || 0) < 3 ? Math.min(14, len / 3) : Infinity;
      for (let i = 0; i < r.p.length - 1; i++) {
        const a = r.p[i], c = r.p[i + 1], L = Math.hypot(c[0] - a[0], c[1] - a[1]); if (L < 0.5) { acc += L; continue; }
        const dx = (c[0] - a[0]) / L, dz = (c[1] - a[1]) / L, e = r.w / 2 + 1.15;
        const at = (s, sd) => [a[0] + dx * s - dz * e * sd, a[1] + dz * s + dx * e * sd];
        for (; signAt <= acc + L; signAt = Infinity) {
          let [x, z] = at(signAt - acc, 1); while ((this.onRoad(x, z, 0.1) || atGate(x, z)) && signAt + 3 < acc + L) [x, z] = at((signAt += 3) - acc, 1); if (this.insideHouse(x, z) || atGate(x, z) || !this.inB(x, z) || this.onRoad(x, z, 0.1)) break;
          const ni = names.indexOf(r.n), gy = this.world.fl?.land?.(x, z) || 0; done.set(r.n, (done.get(r.n) || 0) + 1);
          b.box(M.metal, 0.07, 2.9, 0.07, x, gy + 1.45, z); (this.plates ||= []).push([x, z]);
          for (const s of [1, -1]) plates.quad([x - dx * 0.62 * s - dz * 0.045 * s, gy + 2.5, z - dz * 0.62 * s + dx * 0.045 * s], [x + dx * 0.62 * s - dz * 0.045 * s, gy + 2.5, z + dz * 0.62 * s + dx * 0.045 * s], [x + dx * 0.62 * s - dz * 0.045 * s, gy + 2.86, z + dz * 0.62 * s + dx * 0.045 * s], [x - dx * 0.62 * s - dz * 0.045 * s, gy + 2.86, z - dz * 0.62 * s + dx * 0.045 * s], streetUV(ni), [1, 1, 1]);
        }
        acc += L;
      }
    }
    // as on the spot: a planted strip (kerb, clipped hedge, a small palm now and then) down the middle of the trunk roads,
    // open at every junction (this.med: the strips between two one-way carriageways); concrete power poles with their wires along one side of the ordinary streets
    const extra = new Mesher();
    const crossing = (x, z, self, pad, minW = 5) => {      // minW: lanes narrower than that do not count (looks: mo)
      for (const o of this.streets) {
        if (o === self || o.k !== 'r' || o.o || (o.w0 || o.w) < minW || (o.n && o.n === self.n) || !this.nearBox(o, x, z, pad)) continue;
        for (let i = 0; i < o.p.length - 1; i++) { const a = o.p[i], c = o.p[i + 1], dx = c[0] - a[0], dz = c[1] - a[1], L = dx * dx + dz * dz || 1, t = Math.max(0, Math.min(1, ((x - a[0]) * dx + (z - a[1]) * dz) / L)); if (Math.hypot(x - a[0] - dx * t, z - a[1] - dz * t) < o.w / 2 + pad) return true; }
      }
      return false;
    };
    yield; medians(this, crossing, ctx); yield; gardenWalls(this, ctx);
    yield; poles(this, ctx); yield; if (!old) trafficSigns(this, ctx); yield;
    for (const r of this.spans || []) for (let i = 0; i < r.p.length - 1; i++) {
      const a = r.p[i], c = r.p[i + 1], L = Math.hypot(c[0] - a[0], c[1] - a[1]); if (L < 1) continue; const dx = (c[0] - a[0]) / L, dz = (c[1] - a[1]) / L, n = Math.ceil(L / 6), h = L / n / 2;
      for (let j = 0; j < n; j++) for (const sd of [-1, 1]) { const s = (2 * j + 1) * h, o = r.w / 2 + 0.35, x = a[0] + dx * s - dz * o * sd, z = a[1] + dz * s + dx * o * sd; if (!this.inB(x, z) || this.onRoad(x, z, 0.1) || crossing(x, z, r, 3)) continue; extra.box(x, z, dx, dz, h + 0.02, 0.16, 0, 0.62, [0.62, 0.62, 0.59]); extra.box(x, z, dx, dz, h + 0.02, 0.05, 0.95, 1.05, [0.45, 0.5, 0.55]); extra.box(x, z, dx, dz, 0.05, 0.05, 0.6, 1.05, [0.45, 0.5, 0.55]); ctx.coll.box(x, z, h, 0.2, dx, dz, 0, 1.4); }
    }
    yield;      // streets surveyed by eye (tools/survey): walls, gates, canopies as boxes; their own trees
    let nth = 0; for (let [x, z, dx, dz, hu, hv, y0, y1, col, solid] of this.data.box || []) { const c = lin(col), e = nth++ % 6 * 0.0011; if (!(solid > 1)) { hu += e; hv += e; y1 += e; }      // (boxes that touch never end in quite the same plane)
      if (solid > 10) { fenceBox(ctx, x / 10, z / 10, dx, dz, hu, y1, col, solid); continue; } if (solid === 4) { globe(extra, x / 10, z / 10, hu, y0, y1, c); (ctx.glow ||= []).push([x / 10, (y0 + y1) / 2, z / 10, { halo: 0.8, pool: 0.3 }]); continue; } if (solid === 2) heap(extra, x / 10, z / 10, dx, dz, hu, hv, y1, c); else if (solid === 3) planks(extra, x / 10, z / 10, dx, dz, hu, hv, y1, c); else if (y0 <= 1 && y1 < 3 && c[1] > c[0] * 1.6 && c[1] > c[2] * 3) { if (hu <= 1.3 && hv <= 1 && y1 - y0 < 1.5) ctx.trees.push([x / 10, z / 10, Math.max(0.5, (hu + hv) / 1.1, (y1 - y0) / 1.1) * (0.92 + hash(x, z, 5) * 0.2), 1, hash(x, z, 4) < 0.28 ? 'buihoa' : 'buitron', y0 || 0.01]); else hedgeBox(x / 10, z / 10, dx, dz, hu, hv, y0, y1, c); } else extra.box(x / 10, z / 10, dx, dz, hu, hv, y0, y1, c); if (y0 > 2) extra.quad(...[[-hu, -hv], [hu, -hv], [hu, hv], [-hu, hv]].map(([u, v]) => [x / 10 + dx * u - dz * v, y0, z / 10 + dz * u + dx * v]), null, c.map(v => v * 0.6), [0, -1, 0]); if (solid) ctx.coll.box(x / 10, z / 10, hu, Math.max(hv, 0.12), dx, dz, y0, y1); }
    for (const [x, z, k, kind] of this.data.tree || []) if (!this.onRoad(x / 10, z / 10, 0.4) && !this.insideHouse(x / 10, z / 10)) { ctx.trees.push([x / 10, z / 10, k, 1, kind || kindHere(this, x / 10, z / 10)]); let best = 14, d = null; for (const r of this.roads) if (r.k === 'r' && (r.w >= 7 || r.pv) && !['earth', 'grass', 'asphalt', 0, 'none'].includes(paveKind(r, this))) for (let i = 0; i < r.p.length - 1; i++) { const a = r.p[i], c = r.p[i + 1], ux = c[0] - a[0], uz = c[1] - a[1], l = Math.hypot(ux, uz) || 1, t = Math.max(0, Math.min(l, ((x / 10 - a[0]) * ux + (z / 10 - a[1]) * uz) / l)), e = Math.hypot(x / 10 - a[0] - ux / l * t, z / 10 - a[1] - uz / l * t) - r.w / 2; if (e < best) { best = e; d = [ux / l, uz / l]; } } if (d) treePit(asph, x / 10, z / 10, ...d); }
    roofs(this.data.rf, extra); bars(this.data.br, extra); boards(this.data.tx, root, this.own);      // set out by tools/dung-tay.mjs
    ctx.trees.push(...palmTrees(this.data.palm)); yield; fences(this, ctx); landside(this, ctx);
    for (const [x, z, kind, k, y] of this.data.pl || []) ctx.trees.push([x / 10, z / 10, k || 1, 1, kind, y || 0]);      // single plants by hand (tools/road-looks.json)
    for (const [x, z, a, kind] of this.data.lt || []) { ctx.lamps.push([x / 10, z / 10, a, kind || 'one']); if (kind === 'two' || kind === 'foot') ctx.lamps.push([x / 10, z / 10, a + Math.PI, 'lens']); }
    yield; put(root, extra, ctx.SH.plain); yield; put(root, asph, ctx.SH.asphalt, { cast: false });
    if (plates.p.length) { const pm = new THREE.MeshStandardMaterial({ map: streetAtlas(names), roughness: 0.5, vertexColors: true, name: 'townPlates' }); this.own.push(pm); root.add(plates.build(pm, { cast: false })); }
  }
  /** A house with a sign is a shop you can use: a place to press E every few metres along its front. */
  shopDoor(h, trade, L, V) {
    const n = Math.max(1, Math.round(L / 3.5)), real = h.a?.nm?.find(Boolean)?.split('|')[0], name = real || SIGNS[trade][0];
    if (!h.shop) { const m = this.T([V(0.5, 0)[0], V(0.5, 0)[2]]); h.shop = { trade, x: m[0], z: m[1], name: real }; OPEN_SHOPS.add(h.shop); }
    for (let k = 0; k < n; k++) { const v = V((k + 0.5) / n, 0, 0.7), w = this.T([v[0], v[2]]), it = { type: 'street', shop: h.shop, pos: new THREE.Vector3(w[0], 0, w[1]), label: 'Vào cửa hàng: ' + name }; this.world.addInteract(it); this.acts.push(it); }
  }
  /** Can the spot be within pad metres of this street at all? (quick test with the box round it) */
  nearBox(r, x, z, pad) { const b = r.bb ||= (() => { const o = [1e9, -1e9, 1e9, -1e9], e = r.w / 2; for (const p of r.p) { o[0] = Math.min(o[0], p[0] - e); o[1] = Math.max(o[1], p[0] + e); o[2] = Math.min(o[2], p[1] - e); o[3] = Math.max(o[3], p[1] + e); } return o; })(); return x > b[0] - pad && x < b[1] + pad && z > b[2] - pad && z < b[3] + pad; }
  onRoad(x, z, pad = 0, paths = false) { return this.streets.some(r => (r.k === 'r' || paths) && this.nearRoad(r, x, z, pad)); }
  /** On a carriageway, and not on a planted strip in the middle of one. */
  onWay(x, z) { return this.streets.some(r => r.k === 'r' && !(r.w >= 14 && !r.o) && this.nearRoad(r, x, z, -0.1)) && !this.med.some(r => !r.x && this.nearRoad(r, x, z, 0.35)); }
  nearRoad(r, x, z, pad = 0) {
    if (!this.nearBox(r, x, z, pad)) return false; for (let i = 0; i < r.p.length - 1; i++) { const a = r.p[i], c = r.p[i + 1], dx = c[0] - a[0], dz = c[1] - a[1], L = dx * dx + dz * dz || 1, t = Math.max(0, Math.min(1, ((x - a[0]) * dx + (z - a[1]) * dz) / L)); if (Math.hypot(x - a[0] - dx * t, z - a[1] - dz * t) < r.w / 2 + pad) return true; }
    return false;
  }

  // ---------------------------------------------------------------- houses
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
  *buildGreenery(ctx, cit) {
    const bare = (this.data.bare || []).map(r => r.map(p => [p[0] / 10, p[1] / 10]));      // the grounds of a hand-made building bring their own trees
    for (const g of this.green) {
      if (g.k !== 'w' && g.k !== 'g' && g.k !== 'o') continue;
      const xs = g.r.map(p => p[0]), zs = g.r.map(p => p[1]), x0 = Math.min(...xs), x1 = Math.max(...xs), z0 = Math.min(...zs), z1 = Math.max(...zs);
      const step = g.s || (g.k === 'o' ? 7 : 0) || (this.cfg.rect ? (g.k === 'w' ? 11 : 20) : g.k === 'w' ? 8 : 15);
      for (let x = x0; x < x1; x += step) for (let z = z0; z < z1; z += step) {
        if (z === z0) yield; const px = x + hash(x, z) * step, pz = z + hash(z, x) * step;
        if (pointInPoly(px, pz, g.r) && !this.insideHouse(px, pz) && !this.onRoad(px, pz, 1.5) && !cit.blocked(px, pz) && !bare.some(r => pointInPoly(px, pz, r))) ctx.trees.push(g.k === 'o' ? [px, pz, 0.75 + hash(px, pz, 3) * 0.4, 1, g.t || gardenKind(px, pz)] : [px, pz, 0.9 + hash(px, pz, 3) * 0.7, 1, woodKind(px, pz)]);
      }
    }
    for (const [x, z, r, kind] of this.data.tr || []) if (!this.insideHouse(x / 10, z / 10) && !this.onRoad(x / 10, z / 10, 0.4)) ctx.trees.push(crownTree(x / 10, z / 10, r, kind));      // single trees that were seen
    for (const [x, z, a] of this.data.lp || []) ctx.lamps.push([x / 10, z / 10, a]);
    yield; if (this.data.us) { for (const t of openTrees(this, cit.blocked)) ctx.trees.push(t); openGrass(this, ctx.root); } else if (this.cfg.rect && !this.data.vic) gardens(this, ctx, (x, z) => cit.blocked(x, z) || bare.some(r => pointInPoly(x, z, r)) || this.water.some(r => pointInPoly(x, z, r)));
    yield; yield* fieldSteps(this, ctx); yield;      // rice, vegetables, maize by the month: when everything stands that they must leave out
    yield* readyTrees(ctx); growTrees(ctx);      // trees.js draws them all, near and far; nothing is left for buildInstances
  }
  /** Trees and street lamps: a few shapes drawn many times. */
  buildInstances(ctx) {
    const { root, M, SH } = ctx, G = SH.geo;
    const inst = (g, mat, list, fn, cast = true) => { if (!list.length) return; const im = new THREE.InstancedMesh(g, mat, list.length), mx = new THREE.Matrix4(); im.userData.sharedGeo = true; list.forEach((t, i) => { fn(t, mx, i, im); im.setMatrixAt(i, mx); }); im.computeBoundingSphere(); im.castShadow = cast; im.receiveShadow = true; if (!mat.alphaTest) im.customDepthMaterial = MANYSHADE; root.add(im); return im; };
    // trees: [x, z, size, 1 | 2 (dark), kind]; along one stretch of street stand trees of one kind
    const T = ctx.trees, q = new THREE.Quaternion(), e = new THREE.Euler(), v = new THREE.Vector3(), s = new THREE.Vector3(), kinds = new Map(), col = new THREE.Color();
    for (const t of T) { const k = t[4] || (t[3] === 2 ? 'lim' : STREET_KINDS[Math.floor(hash(Math.floor(t[0] / 70), Math.floor(t[1] / 70), 8) * STREET_KINDS.length)]); if (!kinds.has(k)) kinds.set(k, []); kinds.get(k).push(t); }
    for (const [k, list] of kinds) inst(treeGeometry(k), SH.tree, list, (t, mx, i, im) => {
      const a = t[2] * (0.94 + hash(t[0], t[1], 6) * 0.12); mx.compose(v.set(t[0], t[5] || 0, t[1]), q.setFromEuler(e.set(0, hash(t[0], t[1]) * 6.28, 0)), s.set(a, a * (0.95 + hash(t[1], t[0]) * 0.16), a));
      const g = 0.82 + hash(t[0], t[1], 7) * 0.3; im.setColorAt(i, col.setRGB(g * (0.94 + hash(t[1], 3) * 0.14), g, g * 0.94));
    });
    if (ctx.bikes.length) parkBikes(this, ctx, bikeGeometry());
    for (const t of T) if (!t[5]) ctx.coll.post(t[0], t[1], 0.3, 3);
    // street lamps: [x, z, direction of the arm, kind] by their shapes, the pane under the head (glows at night with the campus lamps)
    const L = ctx.lamps = ctx.lamps.filter(t => t[3] === 'pole' || !this.insideHouse(t[0], t[1])), rot = (t) => q.setFromEuler(e.set(0, -t[2], 0));
    for (const k of ['one', 'two', 'foot', 'pole']) inst(G[k], many(SH.plain), L.filter(t => (t[3] || 'one') === k), (t, mx) => mx.compose(v.set(t[0], 0, t[1]), rot(t), s.set(1, 1, 1)));
    inst(G.lens, many(M.lamp), L, (t, mx) => mx.compose(v.set(t[0], 0, t[1]), rot(t), s.set(1, 1, 1)), false);
    for (const t of L) if (t[3] !== 'pole' && t[3] !== 'lens') ctx.coll.post(t[0], t[1], 0.12, 3);
  }
}
