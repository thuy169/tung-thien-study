// The whole Sơn Tây area around the school as ONE continuous map: real streets, house plots, ponds and fields
// (© OpenStreetMap contributors, ODbL – baked by tools/bake-region.mjs into the school's own coordinates).
// The map is cut into 300 m cells; the cells near the player are built as they come close and taken out again
// when they are far away, so you can walk, cycle or drive from the school gate to the old citadel and beyond.
import { Town } from './town.js';
import { campusData } from './campusrows.js';

const R_BUILD = 340, R_DROP = 640, CAMPUS = 300;
const EMPTY = { roads: [], buildings: [], green: [], water: [], plaza: [], rivers: [], labels: [] };

export class Region {
  constructor(world) { this.world = world; this.index = null; this.cells = new Map(); this.tiles = new Map(); this.site = null; this.citCells = new Set(); this.places = []; this.busy = false; this.next = 0; this.failed = false; }
  async init() {
    const r = await fetch('data/region/index.json'); if (!r.ok) throw new Error('Không tải được bản đồ vùng Sơn Tây');
    const ix = await r.json(); this.tileSet = new Set(ix.tiles); this.C = ix.cell;
    this.site = new Town(this.world, { id: 'sontay', name: 'Sơn Tây', ox: ix.citadel.x, oz: ix.citadel.z, rot: ix.rot, radius: 470, citadel: true, patch: (moat) => this.patch(moat) });
    this.places = [...this.site.places.map(p => ({ ...p, group: 'Thành cổ và trung tâm Sơn Tây' })), ...ix.places.map(p => ({ ...p, region: true }))];
    this.index = ix;
    return this;
  }
  /** Outside the school's own square of ground? */
  has(x, z) { return Math.abs(x) >= CAMPUS || Math.abs(z) >= CAMPUS; }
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
    if (!t.data && !t.promise) t.promise = fetch(`data/region/r_${k}.json`).then(r => { if (!r.ok) throw new Error('tile ' + k); return r.json(); }).then(d => { t.data = d; }).catch(() => { t.promise = null; t.retry = performance.now() + 5000; });
    return t;
  }
  wanted(x, z, R) {
    const C = this.C, out = [];
    for (let cx = Math.floor((x - R) / C); cx <= Math.floor((x + R) / C); cx++) for (let cz = Math.floor((z - R) / C); cz <= Math.floor((z + R) / C); cz++) {
      if ((cx === 0 || cx === -1) && (cz === 0 || cz === -1)) continue;      // the school's own ground
      const dx = Math.max(cx * C - x, 0, x - (cx + 1) * C), dz = Math.max(cz * C - z, 0, z - (cz + 1) * C), d = Math.hypot(dx, dz);
      if (d <= R) out.push({ cx, cz, d, k: cx + ',' + cz });
    }
    return out.sort((a, b) => a.d - b.d);
  }
  nearCitadel(x, z, R) { const c = this.index.citadel; return Math.hypot(x - c.x, z - c.z) < R; }
  buildSite() { if (this.site.ready || this.site.root) return; this.site.build(); this.site.ready = true; }
  buildCell(w) {
    const C = this.C, s = this.site, data = this.tile(w.cx, w.cz).data[w.k] || EMPTY;
    const t = new Town(this.world, { id: 'c' + w.k, ox: 0, oz: 0, data, rect: [w.cx * C, (w.cx + 1) * C, w.cz * C, (w.cz + 1) * C], noGround: this.citCells.has(w.k), blocked: (x, z) => !!s.citadel && s.citadel.blocked(...s.Tinv(x, z)) });
    t.build(); t.ready = true; t.cx = w.cx; t.cz = w.cz; this.cells.set(w.k, t);
  }
  /** The rows of houses along the streets inside the school's square (it has no cells of its own). */
  buildCampus() {
    const t = new Town(this.world, { id: 'campus', ox: 0, oz: 0, data: this.campus ||= campusData(this.world.coll), rect: [-CAMPUS, CAMPUS, -CAMPUS, CAMPUS], noGround: true });
    t.build(); t.ready = true; t.cx = t.cz = -0.5; this.cells.set('campus', t);
  }
  /** Called every frame: builds at most one cell at a time, the nearest first. */
  update(pos) {
    if (!this.index) return;
    const now = performance.now(); if (now < this.next) return; this.next = now + 120;
    const { x, z } = pos;
    if (!this.site.ready && this.nearCitadel(x, z, 1150)) { this.buildSite(); this.next = now + 250; return; }
    if (!this.cells.has('campus') && Math.max(Math.abs(x), Math.abs(z)) < CAMPUS + 120) { this.buildCampus(); return; }
    for (const w of this.wanted(x, z, R_BUILD)) {
      if (this.cells.has(w.k)) continue;
      const t = this.tile(w.cx, w.cz); if (!t.data) continue;      // still loading: try the next one meanwhile
      this.buildCell(w); return;
    }
    const C = this.C;
    for (const [k, t] of this.cells) {
      const dx = Math.max(t.cx * C - x, 0, x - (t.cx + 1) * C), dz = Math.max(t.cz * C - z, 0, z - (t.cz + 1) * C);
      if (Math.hypot(dx, dz) > R_DROP) { t.dispose(); this.cells.delete(k); return; }
    }
  }
  /** Before a jump: load and build everything around the landing spot. */
  async ensureAround(x, z, R = 230) {
    if (!this.index) await this.init();
    const list = this.wanted(x, z, R);
    await Promise.all(list.map(w => this.tile(w.cx, w.cz).promise).filter(Boolean));
    if (this.nearCitadel(x, z, 1150)) { this.buildSite(); await new Promise(r => setTimeout(r, 0)); }
    for (const w of list) { if (this.cells.has(w.k) || !this.tile(w.cx, w.cz).data) continue; this.buildCell(w); await new Promise(r => setTimeout(r, 0)); }
  }
}
