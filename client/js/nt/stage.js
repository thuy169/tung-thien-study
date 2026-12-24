// Furnished rooms of the hand-made buildings. A room is written once, as a function that draws it with the building kit (heritage/kit.js); it runs twice:
//   1. when its map cell is built: nothing is drawn, but walls, floors, seats and places to press E are registered at once;
//   2. when the player comes near (and is on a storey from which it can be seen): now the picture is made, one room per tick; far away it is hidden again.
// So a hospital full of furniture costs nothing until somebody walks up to it.
import * as THREE from 'three';
import { Mesher } from '../townkit.js';
import { skins } from '../heritage/art.js';
import { patterns } from '../landkit.js';

const NONE = () => {}, DUMMY = new Proxy({ p: [], count: 0 }, { get: (t, k) => (k in t ? t[k] : NONE) });      // a mesh that forgets everything
const DRY = { kind: '', front: DUMMY, pat: DUMMY, text: DUMMY, pave: DUMMY, paint: DUMMY, close: false, skin: new Proxy({}, { get: () => DUMMY }), near: new Proxy({}, { get: () => DUMMY }) };
/** The kit of a place with other meshes / another context. */
const other = (k, S, ctx, Kit = k.constructor) => { const c = new Kit(ctx, k.f, S); c.y = k.y; return c; };
/** The same kit for the first run: walls, floors and what is registered count, nothing is calculated for a picture that nobody sees (36 flats took a sixth of a second). */
const DRYKIT = new Map(), dryKit = (Kit) => {
  if (!DRYKIT.has(Kit)) {
    const D = class extends Kit {
      m() { return DUMMY; }
      block(mat, u0, u1, v0, v1, y0, y1, { solid = 0, floor = 0 } = {}) { if (u1 < u0) [u0, u1] = [u1, u0]; if (v1 < v0) [v0, v1] = [v1, v0]; if (solid) this.wall(u0, u1, v0, v1, y0, floor ? y1 - 0.12 : y1); if (floor) this.floor([[u0, v0], [u1, v0], [u1, v1], [u0, v1]], y1); }
      prism(mat, pts, y0, y1, { floor = 0 } = {}) { if (floor) this.floor(pts, y1); }
    };
    for (const n of ['flat', 'ground', 'panel', 'lathe', 'blob', 'sweep', 'tube', 'curl', 'sheet', 'art', 'art4', 'poly', 'ball', 'hedge', 'glow']) D.prototype[n] = NONE; DRYKIT.set(Kit, D);
  }
  return DRYKIT.get(Kit);
};

/**
 * fn(kit) draws a room and registers what is in it. k = the kit of the place (its frame counts), box = [u0, u1, v0, v1, y0, y1] of the room in this frame,
 * r = from how many metres (measured from the box) it is drawn, up / down = from how many metres below its floor / above its ceiling it can still be seen (rooms on other storeys stay hidden).
 * Inside fn: k.draw tells whether this is the drawing run (anything that must happen once only, e.g. loading words, can look at it).
 */
export function stage(k, box, fn, { r = 26, up = 2.2, down = 1.2 } = {}) {
  const ctx = k.ctx, dryCtx = { ...ctx, panes: [], plain: DUMMY, tiled: DUMMY, trees: [], lamps: [], bikes: [], glow: [] }, dry = other(k, { ...DRY, kind: k.S.kind, first: k.S.first, textUV: k.S.textUV }, dryCtx, dryKit(k.constructor)); dry.draw = false; fn(dry);
  const c = k.p((box[0] + box[1]) / 2, (box[2] + box[3]) / 2);
  (ctx.town.staged ||= []).push({ x: c[0], z: c[1], f: k.f, box, r, y0: box[4] - up, y1: box[5] + down, g: null, home: ctx.root, make() {
    const S = { front: new Mesher(), pat: new Mesher(), text: new Mesher(), pave: new Mesher(), paint: new Mesher(), skin: {}, near: {}, close: false, first: false, textUV: k.S.textUV }, P = { plain: new Mesher(), tiled: new Mesher() }, none = { seg: NONE, box: NONE, post: NONE };
    const world = Object.create(ctx.world, { addInteract: { value: NONE }, seatAt: { value: NONE } }), wet = other(k, S, { ...ctx, ...P, panes: [], coll: none, floor: NONE, trees: [], lamps: [], bikes: [], glow: [], world, town: Object.create(ctx.town, { people: { value: [], writable: true }, acts: { value: [] }, staged: { value: [], writable: true } }) }); wet.draw = true; fn(wet);
    const g = new THREE.Group(), M = { ...skins(), plain: ctx.SH.plain, tiled: ctx.SH.tiled, lane: ctx.SH.brick, pave: ctx.SH.paver, lawn: ctx.SH.lawn, water: ctx.SH.water, cement: ctx.SH.yard, asphalt: ctx.SH.asphalt }; g.name = 'stage';
    for (const L of [S.skin, S.near, P]) for (const [n, m] of Object.entries(L)) if (m.p.length) { const b = n.replace(/\+/g, ''), o = m.build(M[b], { cast: false }); if (b === 'glass') o.renderOrder = 3; g.add(o); }
    for (const [m, mat] of [[S.front, ctx.SH.front], [S.pat, patterns()], [S.text, k.S.textMat], [S.pave, ctx.SH.paver], [S.paint, ctx.SH.paint]]) if (m.p.length && mat) g.add(m.build(mat, { cast: false }));
    g.traverse(o => { o.matrixAutoUpdate = false; o.updateMatrix(); }); this.home.add(g); g.updateMatrixWorld(true); this.g = g;
  } });
}
const KEEP = 60000;      // ms: the picture of a room that nobody has seen for so long is thrown away; it is made again when somebody comes back
const drop = (s) => { s.g.traverse(o => o.geometry?.dispose()); s.g.removeFromParent(); s.g = null; };
/** Is this spot (world, y = the feet) in a furnished room? */
export function inStage(towns, x, y, z) { for (const t of towns) for (const s of t.staged || []) { const b = s.box; if (y < b[4] - 0.3 || y > b[5]) continue; const dx = x - s.f.ox, dz = z - s.f.oz, u = dx * s.f.dx + dz * s.f.dz, v = dx * s.f.nx + dz * s.f.nz; if (u > b[0] && u < b[1] && v > b[2] && v < b[3]) return true; } return false; }
/** Called about eight times a second (region.js): shows the rooms round the player, hides the others, makes at most one new one. */
export function runStages(towns, p) {
  let best = null, bd = 1e9; const now = performance.now();
  for (const t of towns) { if (t.root) for (const f of t.ticks || []) f(p); for (const s of t.staged || []) {      // ticks: what changes by itself (nt/lights.js)
    if (!t.root) continue; const dx = p.x - s.f.ox, dz = p.z - s.f.oz, u = dx * s.f.dx + dz * s.f.dz, v = dx * s.f.nx + dz * s.f.nz, b = s.box, d = Math.hypot(Math.max(b[0] - u, 0, u - b[1]), Math.max(b[2] - v, 0, v - b[3])), on = p.y > s.y0 && p.y < s.y1;
    if (s.g) { if ((s.g.visible = on && d < s.r + 6)) s.seen = now; else if (now - (s.seen ??= now) > KEEP) drop(s); } else if (on && d < s.r && d < bd) { bd = d; best = s; }
  } }
  if (best) try { best.seen = now; best.make(); } catch (e) { console.warn('stage', e); best.g = new THREE.Group(); }
}
/** A window behind which a lamp may burn in the evening, between A and B on a surface looking to n (night.js decides which are lit; panes with the same key, a world spot, together). */
export function litPane(k, A, B, y0, y1, n, key = null) { (k.ctx.panes ||= []).push([...k.p(...A), ...k.p(...B), y0, y1, ...k.dir(...n), key]); }
/** Something to press E for: use(ctx, it) opens it (ctx: placeCtx in main.js). Works in the plan run of a stage as well as outside. */
export function act(k, u, v, y, label, use, extra = {}) {
  const w = k.p(u, v), it = { type: 'place', pos: new THREE.Vector3(w[0], y, w[1]), label, use, ...extra }; k.ctx.world.addInteract(it); k.ctx.town.acts.push(it); return it;
}
const KINDS = ['ntground', 'ntlights', 'ntshops', 'nthospital', 'ntwards', 'ntflats', 'ntbridge', 'ntschool', 'vanhoa'];
/** A seat at (u, v) looking towards (tu, tv); y = the floor, h = height of the seat above it. Its number is sent to the other players, so it must be the same for everybody: every place counts its own seats (at most 999) in the order in which they are written. */
export function seat(k, u, v, tu, tv, y, h = 0.46, label = 'Ngồi xuống') {
  if (k.draw) return; const W = k.ctx.world, T = k.ctx.town, N = T.seatNo ||= {}, kind = k.S.kind, n = N[kind] = (N[kind] || 0) + 1, index = 100000 + KINDS.indexOf(kind) * 1000 + n, a = k.p(u, v), b = k.p(tu, tv);
  const s = W.seats[index] = { index, pos: new THREE.Vector3(a[0], y, a[1]), yaw: Math.atan2(-(b[0] - a[0]), -(b[1] - a[1])), seatY: y + h }, it = { type: 'seat', index, pos: s.pos, label }; W.addInteract(it); T.acts.push(it); return s;
}
/** Somebody who works here: stands at (u, v) looking towards (tu, tv). o = { id, girl, shirt, pants, coat …, say: 'words when you come near', name }: see people.js. */
export function staff(k, u, v, tu, tv, y, o) {
  if (k.draw) return; const a = k.p(u, v), b = k.p(tu, tv); (k.ctx.town.people ||= []).push({ ...o, x: a[0], y, z: a[1], yaw: Math.atan2(-(b[0] - a[0]), -(b[1] - a[1])) }); const r = 0.24; k.wall(u - r, u + r, v - r, v + r, y, y + 1.7);
}
