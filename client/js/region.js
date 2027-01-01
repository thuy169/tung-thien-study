// The whole Sơn Tây area around the school as ONE continuous map: real streets, house plots, ponds and fields
// (© OpenStreetMap contributors, ODbL – baked by tools/bake-region.mjs into the school's own coordinates).
// The map is cut into 300 m cells; the cells near the player are built as they come close and taken out again
// when they are far away, so you can walk, cycle or drive from the school gate to the old citadel and beyond.
import { Town } from './town.js';
import { pointInPoly } from './kit.js';
import { onPlot } from './schoollake.js';
import { LAKE_CELLS } from './lakeside.js';
import { inWater } from './boats.js';
import { NORTH } from './geo.js';
import { PLACES } from './places.js';
import { useIndex } from './water.js';
import { Ring } from './far.js';
import { runStages, inStage } from './nt/stage.js';
import { Dike } from './dike.js';
import { loadNosv } from './nt/nosv.js';
import { withChots } from './nt/chotplan.js';

const R_BUILD = 340, R_DROP = 500;
const EMPTY = { roads: [], buildings: [], green: [], water: [], plaza: [], rivers: [], labels: [] };

/** Everything in a finished cell that throws a shadow, with its box in the world (small things that come and go by themselves, housebits.js Near, are left alone). */
function castersOf(root) {
  const out = [], look = (o) => { if (o.make) return; if (o.isMesh && o.castShadow) { let b; if (o.isInstancedMesh) { if (!o.boundingBox) o.computeBoundingBox(); b = o.boundingBox; } else { if (!o.geometry.boundingBox) o.geometry.computeBoundingBox(); b = o.geometry.boundingBox; } out.push({ o, box: b.clone().applyMatrix4(o.matrixWorld).expandByScalar(8) }); } for (const c of o.children) look(c); }; look(root); return out;
}

export class Region {
  constructor(world) { this.world = world; this.index = null; this.cells = new Map(); this.tiles = new Map(); this.site = null; this.citCells = new Set(); this.places = []; this.busy = false; this.job = null; this.next = this.hold = 0; this.failed = false; this.far = new Ring(this); world.inRoom = (x, y, z) => inStage(this.cells.values(), x, y, z); world.root.matrixAutoUpdate = false; }
  async init() {
    const dike = this.dike = new Dike(this.world), raised = dike.load(); const r = await fetch('data/region/index.json'); if (!r.ok) throw new Error('Không tải được bản đồ vùng Sơn Tây');
    const ix = await r.json(); this.tileSet = new Set(ix.tiles); this.C = ix.cell; await loadNosv(ix.cell);
    this.site = new Town(this.world, { id: 'sontay', name: 'Sơn Tây', ox: ix.citadel.x, oz: ix.citadel.z, rot: NORTH, radius: 470, citadel: true, ring: ix.citadel.ring || [], patch: (moat) => this.patch(moat) });
    this.places = [...this.site.places.map(p => ({ ...p, group: 'Thành cổ và trung tâm Sơn Tây' })), ...PLACES];
    await raised; this.index = ix; useIndex(ix); this.wards = [];
    fetch('data/wards.json').then(r => r.ok ? r.json() : []).then(w => { this.wards = w; }).catch(() => {});      // names of the wards and communes, only for the small map
    return this;
  }
  /** Outside the school's own ground? */
  has(x, z) { return !onPlot(x, z); }
  get ready() { return !!this.index; }
  /** The cells under the citadel share one piece of ground with the moat cut out of it. */
  patch(moat) {
    const s = this.site, C = this.C, g = moat.map(p => s.T(p)), xs = g.map(p => p[0]), zs = g.map(p => p[1]);
    const cx0 = Math.floor((Math.min(...xs) - 4) / C), cx1 = Math.floor((Math.max(...xs) + 4) / C), cz0 = Math.floor((Math.min(...zs) - 4) / C), cz1 = Math.floor((Math.max(...zs) + 4) / C);
    for (let x = cx0; x <= cx1; x++) for (let z = cz0; z <= cz1; z++) this.citCells.add(x + ',' + z);
    return [[cx0 * C, cz0 * C], [(cx1 + 1) * C, cz0 * C], [(cx1 + 1) * C, (cz1 + 1) * C], [cx0 * C, (cz1 + 1) * C]].map(p => s.Tinv(p[0], p[1]));
  }
  tile(cx, cz) {
    const T = this.index.tile, k = Math.floor(cx / T) + '_' + Math.floor(cz / T);
    if (!this.tiles.has(k)) this.tiles.set(k, { data: this.tileSet.has(k) ? null : {}, promise: null });
    const t = this.tiles.get(k);
    if (!t.data && !t.promise) t.promise = fetch(`data/region/r_${k}.json`).then(r => { if (!r.ok) throw new Error('tile ' + k); return r.json(); }).then(d => { t.data = d; t.at = performance.now(); }).catch(() => { t.promise = null; t.retry = performance.now() + 5000; });
    t.at = performance.now(); return t;
  }
  wanted(x, z, R) {
    const C = this.C, out = [];
    for (let cx = Math.floor((x - R) / C); cx <= Math.floor((x + R) / C); cx++) for (let cz = Math.floor((z - R) / C); cz <= Math.floor((z + R) / C); cz++) {
      const dx = Math.max(cx * C - x, 0, x - (cx + 1) * C), dz = Math.max(cz * C - z, 0, z - (cz + 1) * C), d = Math.hypot(dx, dz);
      if (d <= R) out.push({ cx, cz, d, k: cx + ',' + cz });
    }
    return out.sort((a, b) => a.d - b.d);
  }
  nearCitadel(x, z, R) { const c = this.index.citadel; return Math.hypot(x - c.x, z - c.z) < R; }
  buildSite() { if (this.site.ready || this.site.root) return; this.site.build(); this.site.ready = true; }
  buildCell(w) { const t = this.cellOf(w); t.build(); this.add(t, w); }
  add(t, w) { t.ready = true; t.cx = w.cx; t.cz = w.cz; this.cells.set(w.k, t); }
  cellOf(w) {
    const C = this.C, s = this.site, data = withChots(w.k, this.tile(w.cx, w.cz).data[w.k] || EMPTY, C);
    return new Town(this.world, { id: 'c' + w.k, ox: 0, oz: 0, data, lazy: true, rect: [w.cx * C, (w.cx + 1) * C, w.cz * C, (w.cz + 1) * C], noGround: this.citCells.has(w.k) || LAKE_CELLS.has(w.k), blocked: (x, z) => !!s.citadel && s.citadel.blocked(...s.Tinv(x, z)), inside: this.citCells.has(w.k) ? (x, z) => !!s.citadel && s.citadel.inside(...s.Tinv(x, z)) : null });
  }
  /** Goes on with the piece that is being made (job: a whole cell, or one hand-made place in a cell that stands there already), about ms milliseconds long; it is seen when it is ready, until then its light twin stands there. */
  work(ms) {
    const j = this.job, end = performance.now() + ms; let done = false;
    try { while (!(done = j.late && !j.t.root) && !(done = j.it.next().done) && performance.now() < end); } catch (e) { console.warn('region.js', j.w.k, e); done = true; }      // (what cannot be built stays as far as it has come: the game goes on)
    if (!j.late && j.t.root) j.t.root.visible = done; if (!done) return; this.job = null; if (j.late || !j.t.root) return; if (j.site) j.t.ready = true; else this.add(j.t, j.w); if (this.spot) this.show(...this.spot);
  }
  /** How long in this picture: what is far away has time; what stands right before the player, or lies in a gap of the view, has not. */
  pace(x, z) { const { w, site } = this.job, c = this.index.citadel, d = site ? Math.hypot(x - c.x, z - c.z) - 400 : this.gap(w, x, z); return d < 100 ? Infinity : d < 230 || !this.far.R || !this.far.has(w.k) ? 9 : 5; }
  /** Called every frame: builds at most one cell at a time, the nearest first; in between a little of the light cells farther out (far.js), what the camera sees first. */
  update(pos, camera) {
    if (!this.index) return;
    const now = performance.now(), { x, z } = pos, e = camera?.matrixWorld.elements; this.spot = [x, z]; if (now < this.hold) return; if (now < this.next) { if (this.job && !(this.far.gaps && (this.turn = !this.turn))) this.work(this.pace(x, z)); else this.far.step(x, z); return; } this.next = now + 120;
    for (const t of [...this.cells.values(), this.world.lakeside || {}]) for (const c of t.close || []) { const d = Math.hypot(x - c.x, z - c.z); if (c.g.visible ? d > c.r + 12 : d < c.r) c.g.visible = !c.g.visible; }      // small details only near the player
    runStages(this.cells.values(), pos);      // furnished rooms of the hand-made buildings: built when somebody comes near
    this.far.tick(x, z, e && [-e[8], -e[10]]); this.show(x, z); this.shade(x, z);
    if (this.job) { this.work(this.pace(x, z)); return; }
    if (!this.site.ready && this.nearCitadel(x, z, 1150)) { if (!this.site.root) { this.job = { w: { k: 'site' }, t: this.site, it: this.site.steps(), site: true }; this.work(this.pace(x, z)); } return; }
    for (const w of this.wanted(x, z, R_BUILD)) {
      const had = this.cells.get(w.k); if (had) { if (had.root && had.late?.length) this.job = { w, t: had, it: had.place(), late: true }; else if (had.buildLate()) return; else continue; }
      else { if (!this.tile(w.cx, w.cz).data) continue; const t = this.cellOf(w); this.job = { w, t, it: t.steps() }; }      // (still loading: try the next one meanwhile)
      this.work(this.pace(x, z)); return;
    }
    this.trim(x, z, 1); this.far.step(x, z);
  }
  /** How far a cell lies from a spot. */
  gap(t, x, z) { const C = this.C; return Math.hypot(Math.max(t.cx * C - x, 0, x - (t.cx + 1) * C), Math.max(t.cz * C - z, 0, z - (t.cz + 1) * C)); }
  /** What lies farther away stays in memory for a while but is not drawn: its light twin shows instead (while that is still missing, the full one stays), and behind the haze nothing. */
  show(x, z) {
    const R = this.far.R, late = (k, d) => d < R && !this.far.has(k); for (const [k, t] of this.cells) if (t.root) { const d = this.gap(t, x, z); t.root.visible = d < R_BUILD + 20 || late(k, d); }
    if (this.site?.root) this.site.root.visible = this.nearCitadel(x, z, 700) || (R > 0 && !!this.far.cit() && late('site', this.far.gapSite(x, z)));
    this.far.show(x, z); this.dike?.show(x, z, Math.max(R, R_BUILD + 20));
  }
  /** The sun's shadow map covers 32 m round the viewer. three.js asks for spheres only, and those of a whole cell reach into it from everywhere: here their boxes are asked, as campuslod.js does for the school
   *  (where the sun's box was in the last picture, hence the 8 m more; after a jump everything may throw a shadow until the next look). */
  shade(x, z) {
    const sun = this.sun ||= this.world.scene?.children.find(o => o.isDirectionalLight && o.castShadow); if (!sun) return; const F = sun.shadow.getFrustum(), jump = !this.shaded || Math.hypot(x - this.shaded[0], z - this.shaded[1]) > 25; this.shaded = [x, z];
    for (const t of [this.site, ...this.cells.values()]) { if (!t?.root || !t.root.visible || !(t.tidied || (t === this.site && t.ready))) continue; for (const c of t.casters ||= castersOf(t.root)) c.o.castShadow = jump || F.intersectsBox(c.box); }
  }
  /** Takes out cells that are far from (x, z); after a jump all of them at once, so that districts left behind do not pile up in memory. */
  trim(x, z, n = Infinity) {
    if (n === Infinity) this.far.trim(x, z); const R = this.far.R, S = this.C * this.index.tile, old = performance.now() - 60000; for (const [k, t] of this.tiles) { const [i, j] = k.split('_').map(Number); if (t.data && t.at < old && Math.hypot(Math.max(i * S - x, 0, x - (i + 1) * S), Math.max(j * S - z, 0, z - (j + 1) * S)) > 2000) this.tiles.delete(k); }      // map files of districts far away that nobody has asked for in the last minute (after a jump that took too long over a slow network, the second try needs what has come in meanwhile)
    for (const [k, t] of this.cells) { const d = this.gap(t, x, z); if (d > R_DROP && (d >= R || this.far.has(k))) { t.dispose(); this.cells.delete(k); if (--n <= 0) return; } }
  }
  /** Is this spot inside a house / on open water (built pieces only)? */
  houseAt(x, z) {
    for (const t of this.cells.values()) if (t.inB(x, z, 30) && t.insideHouse(x, z)) return true;
    const s = this.site; return !!s?.ready && this.nearCitadel(x, z, 520) && s.insideHouse(...s.Tinv(x, z));
  }
  /** Ground where no vehicle may stand (gardens behind a high kerb)? */
  noRide(x, z) { for (const t of this.cells.values()) if (t.root && t.noRide?.some(r => pointInPoly(x, z, r))) return true; return false; }
  waterAt(x, z) {
    if (inWater(x, z)) return true;      // the lake beside the school
    for (const t of this.cells.values()) if (t.inB(x, z, 30) && t.water.some(w => pointInPoly(x, z, w))) return true;
    const s = this.site; if (!s?.ready || !this.nearCitadel(x, z, 520)) return false;
    const q = s.Tinv(x, z); return s.citadel.water.some(w => pointInPoly(...q, w.pts) && !(w.holes || []).some(h => pointInPoly(...q, h)));
  }
  /** Before a jump: load and build everything around the landing spot. */
  async ensureAround(x, z, R = 230) {
    if (!this.index) await this.init();
    const list = this.wanted(x, z, R), hold = this.hold = performance.now() + 15000, look = () => { if (this.spot) this.show(...this.spot); };      // hold: meanwhile update() would tear down again what is built here, because the player still stands somewhere else; look: what is new is not to be seen from there beside its light twin
    try {
    if (this.job) this.work(Infinity);
    await Promise.all(list.map(w => this.tile(w.cx, w.cz).promise).filter(Boolean));
    if (list.some(w => !this.tile(w.cx, w.cz).data)) throw new Error('Không tải được dữ liệu bản đồ của khu này.');
    if (this.job) this.work(Infinity);      // (a file that came later than `hold`: update() has begun a cell meanwhile, it would be there twice)
    if (this.nearCitadel(x, z, 1150)) { this.buildSite(); look(); await new Promise(r => setTimeout(r, 0)); }
    for (const w of list) { if (this.job) this.work(Infinity); if (!this.cells.has(w.k)) { if (!this.tile(w.cx, w.cz).data) continue; this.buildCell(w); look(); await new Promise(r => setTimeout(r, 0)); } while (this.cells.get(w.k)?.buildLate()) await new Promise(r => setTimeout(r, 0)); }
    } finally { if (this.hold === hold) this.hold = 0; }      // (another jump may have begun)
    await this.built?.();      // (main.js: the programs of what is new here)
    this.next = 0;      // the first picture after the jump already hides what is far and shows what is near
  }
}
