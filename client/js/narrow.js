// How the traffic of the ĐT416 (traffic.js) gets past what stands on the road. Everything is worked out along the road: s = metres from the middle of it, off = metres from its middle line.
//   – Whatever stands closer together than JOIN is one narrow place. For every kind of vehicle in both directions the way with the least detour through it is looked for (search()), once, whenever something there changes.
//   – Where the ways of the two directions touch, only one direction drives at a time (enter()): who has to go round lets the others go first, after a while they take turns; nobody drives in who could not get out at the other end.
//   – Nobody drives into the box of another one, whatever happens (sweep()). Who finds no way waits before the place; who has got stuck out of sight is taken off the road and comes back at its beginning.
import { EAST_LEN, eastNear } from './roads.js';
import { careful, extent } from './heed.js';

const STEP = 0.5, CELL = 0.15, EDGE = 3.45, REACH = 16, JOIN = 42, BRAKE = 5, SIDE = 1.4, LOOK = 12;      // REACH: metres before and behind an obstacle in which one moves over; BRAKE: m/s²; SIDE: m/s sideways; LOOK: how far ahead a driver looks
export const END = EAST_LEN / 2 - 20;      // the vehicles drive from −END to END
/** In the one sharp bend (20° at s = 45) the bus needs more room than its lane is wide: there its neighbours keep a little further out, always, so that nobody has to wait for anybody. */
const BEND = { '-c': 0.49, '-m': 0.64, '+m': -0.5 };
export const bend = (t, s) => { const x = Math.abs(s - 45.5) / 22; return BEND[t] && x < 1 ? BEND[t] * (0.5 + 0.5 * Math.cos(x * x * Math.PI)) : 0; };
const track = (v) => (v.lane.dir > 0 ? '+' : '-') + (v.bus ? 'b' : v.lane.kind === 'car' ? 'c' : 'm'), HL = { c: 2.3, b: 5.25, m: 0.98 }, HW = { c: 0.93, b: 1.25, m: 0.4 };
/** A body in the coordinates of the road, or null when it stands beside it. */
function onRoad(o) {
  let s0 = 1e9, s1 = -1e9, l0 = 1e9, l1 = -1e9; if (eastNear(o.x, o.z).d > 9) return null;
  for (const a of [-1, 0, 1]) for (const l of [-1, 1]) { const q = eastNear(o.x + o.fx * o.hl * a - o.fz * o.hw * l, o.z + o.fz * o.hl * a + o.fx * o.hw * l), s = q.s - EAST_LEN / 2; s0 = Math.min(s0, s); s1 = Math.max(s1, s); l0 = Math.min(l0, q.lat); l1 = Math.max(l1, q.lat); }
  return l0 > EDGE || l1 < -EDGE || s1 < -END || s0 > END ? null : { key: o.key, o, s0, s1, l0, l1 };
}

export class Narrow {
  constructor(vehicles) { this.list = vehicles; this.places = []; this.sign = ''; this.seen = new Map(); this.base = {}; for (const v of vehicles) { v.tr = track(v); this.base[v.tr] = v.lane.off + (v.bus ? 0.14 * v.lane.dir : 0); } }

  /** Where the lane of a kind of vehicle runs at s. */
  off(t, s) { return this.base[t] + bend(t, s); }

  // ---------------------------------------------------------------- the narrow places
  /** Which of the bodies stand on the road, and is it any different from last time? true: the places were made anew. */
  look(obs, dt) {
    const l = [], now = new Map(); this.loose = []; for (const o of obs) {
      if (o.who === 'foot') { this.loose.push(o); continue; } const q = this.seen.get(o.key), t = Math.hypot(o.vx || 0, o.vz || 0) < 0.5 && q && Math.hypot(q.x - o.x, q.z - o.z) < 0.4 ? { ...q, t: q.t + dt } : { x: o.x, z: o.z, t: o.who === 'car' ? 9 : 0 }; now.set(o.key, t); if (t.t < 2) { this.loose.push(o); continue; }      // (somebody who sits in his vehicle and has just stopped may drive on at any moment)
      if (Math.abs(q?.at?.x - o.x) < 0.03 && Math.abs(q.at.z - o.z) < 0.03 && Math.abs(q.at.fx - o.fx) < 0.01) { t.r = q.r; if (t.r) t.r.o = o; } else t.r = onRoad(o); t.at = o; if (t.r) l.push(t.r);
    }
    this.seen = now; const sign = l.map(r => [r.key, r.s0.toFixed(1), r.s1.toFixed(1), r.l0.toFixed(1), r.l1.toFixed(1)].join()).sort().join('|'); if (sign === this.sign) return false; this.sign = sign; l.sort((a, b) => a.s0 - b.s0); const old = this.places; this.places = [];
    for (const r of l) { const p = this.places.at(-1); if (p && r.s0 - p.s1 < JOIN) { p.obs.push(r); p.s1 = Math.max(p.s1, r.s1); } else this.places.push({ obs: [r], s0: r.s0, s1: r.s1 }); }
    for (const p of this.places) { p.a = p.s0 - REACH; p.b = p.s1 + REACH; p.n = Math.ceil((p.b - p.a) / STEP) + 1; p.ways = {}; for (const t in this.base) p.ways[t] = this.search(p, t); this.zone(p); const o = old.find(q => q.a < p.b && q.b > p.a); p.last = o?.last || 0; p.count = o?.count || 0; }
    return true;
  }
  /** The way of one kind of vehicle through a place: way[i] = metres to the left of its lane at p.a + i · STEP, all 0 when its lane is free, null when there is none. wait: where its front has to stop then. */
  search(p, t) {
    const dir = t[0] === '+' ? 1 : -1, hl = HL[t[1]], hw = HW[t[1]], base = this.base[t], hits = (r, off, m) => off + hw + m > r.l0 && off - hw - m < r.l1; let wait = null; for (const r of p.obs) if (hits(r, this.off(t, (r.s0 + r.s1) / 2), 0.12)) { const w = dir > 0 ? r.s0 - 3 : r.s1 + 3; if (wait === null || (w - wait) * dir < 0) wait = w; }
    const none = { way: new Float32Array(p.n), wait: null, moved: false }; if (wait === null) return none; const lo = Math.ceil((-EDGE + hw - base * dir) / CELL), hi = Math.floor((EDGE - hw - base * dir) / CELL), W = hi - lo + 1;
    for (const m of [0.4, 0.25, 0.1]) {
      const shut = new Uint8Array(p.n * W); for (const r of p.obs) { const i0 = Math.max(0, Math.ceil((r.s0 - hl - m - 0.2 - p.a) / STEP)), i1 = Math.min(p.n - 1, Math.floor((r.s1 + hl + m + 0.2 - p.a) / STEP)); for (let i = i0; i <= i1; i++) { const at = this.off(t, p.a + i * STEP); for (let k = 0; k < W; k++) if (hits(r, at + (lo + k) * CELL * dir, m)) shut[i * W + k] = 1; } }
      let cost = new Float32Array(W).fill(1e9), next = new Float32Array(W); const from = new Int8Array(p.n * W); cost[-lo] = 0;      // step by step along the road: 0, 1 or (dearly) up to 4 cells to the side
      for (let i = 1; i < p.n; i++) { for (let k = 0; k < W; k++) { let c = 1e9, f = 0; if (!shut[i * W + k]) for (let j = -4; j <= 4; j++) { const q = k + j; if (q < 0 || q >= W || cost[q] >= 1e9) continue; const e = cost[q] + (j ? j * j * 0.25 : 0); if (e < c) { c = e; f = j; } } next[k] = c < 1e9 ? c + Math.abs(lo + k) * CELL : 1e9; from[i * W + k] = f; } [cost, next] = [next, cost]; }
      if (cost[-lo] >= 1e9) continue; const way = new Float32Array(p.n); for (let i = p.n - 1, k = -lo; i >= 0; i--) { way[i] = (lo + k) * CELL; k += from[i * W + k]; } const soft = way.slice(); for (let r = 0; r < 2; r++) { let was = soft[0]; for (let i = 1; i < p.n - 1; i++) { const q = soft[i]; soft[i] = (was + 2 * q + soft[i + 1]) / 4; was = q; } }
      const ok = soft.every((w, i) => { const s = p.a + i * STEP, at = this.off(t, s) + w * dir; return !p.obs.some(r => s > r.s0 - hl - 0.4 && s < r.s1 + hl + 0.4 && hits(r, at, m - 0.03)); }); return { way: ok ? soft : way, wait: null, moved: true, lean: Math.min(0.3, m - 0.08) };      // lean: how far its corners may swing out
    }
    return { way: null, wait, moved: true };
  }
  /** Where the ways of the two directions touch: only one direction at a time between p.za and p.zb; p.obey: whom it concerns. */
  zone(p) {
    p.za = 1e9; p.zb = -1e9; p.obey = new Set(); for (const t in p.ways) for (const u in p.ways) {
      const A = p.ways[t], B = p.ways[u]; if (t[0] !== '+' || u[0] !== '-' || !A.way || !B.way || (!A.moved && !B.moved)) continue; const w = HW[t[1]] + HW[u[1]] + 0.25, r = Math.ceil((HL[t[1]] + HL[u[1]] + 2.2) / STEP);
      for (let i = -r; i < p.n + r; i++) for (let j = i - r; j <= i + r; j++) { const x = A.way[i] || 0, y = B.way[j] || 0; if ((x || y) && Math.abs(this.off(t, p.a + i * STEP) + x - this.off(u, p.a + j * STEP) + y) < w) { p.obey.add(t).add(u); p.za = Math.min(p.za, p.a + Math.min(i, j) * STEP); p.zb = Math.max(p.zb, p.a + Math.max(i, j) * STEP); } }
    }
    if (p.obey.size) for (const t in p.ways) { const W = p.ways[t]; if (!W.way) W.wait = t[0] === '+' ? Math.min(W.wait, p.za) : Math.max(W.wait, p.zb); }      // who cannot pass must not stand in the way of those who can
  }
  /** Metres to the left of its lane where v belongs at s. */
  want(v, s) { for (const p of this.places) if (s > p.a && s < p.b) { const w = p.ways[v.tr].way; if (!w || v.blind?.has(p)) return 0; const f = (s - p.a) / STEP, i = Math.min(p.n - 2, Math.floor(f)); return w[i] + (w[i + 1] - w[i]) * (f - i); } return 0; }

  // ---------------------------------------------------------------- one direction at a time
  inside(p, o) { return o.along + o.len / 2 > p.za + 0.02 && o.along - o.len / 2 < p.zb - 0.02; }
  /** May v drive into the place p? */
  enter(p, v) {
    const d = v.lane.dir, W = p.ways[v.tr]; let own = 0, wait = 0, comes = false; v.ready = this.clear(p, v); if (!v.ready) return false;
    for (const o of this.list) {
      if (o === v || o.out || !p.obey.has(o.tr) || !p.ways[o.tr].way) continue; if (this.inside(p, o)) { if (o.lane.dir !== d) return false; own++; continue; } if (o.lane.dir === d) continue; const far = o.lane.dir > 0 ? p.za - o.along - o.len / 2 : o.along - o.len / 2 - p.zb; if (far < -0.05) continue;
      if (o.held > 0.5 && o.ready) wait = Math.max(wait, o.held); else if (far < 70 && o.now > 2 && !p.ways[o.tr].moved) comes = true;
    }
    if (own) return p.last !== d || !wait || p.count < 4; if (wait && p.last === d) return false; return !(comes && W.moved && (v.held || 0) < 12);
  }
  /** Is there room for v behind the place, with all those who are on the way there already? */
  clear(p, v) {
    const d = v.lane.dir, exit = d > 0 ? p.zb : -p.za; let need = v.len + 2.5, stop = 1e9; for (const q of this.places) { const l = (d > 0 ? q.za : -q.zb), w = q.ways[v.tr]; if (q === p || (d > 0 ? q.a < p.a : q.a > p.a)) continue; if (q.obey.has(v.tr)) stop = Math.min(stop, l); else if (!w.way) stop = Math.min(stop, w.wait * d); }
    for (const o of this.list) { if (o === v || o.out || o.lane !== v.lane || (o.along - v.along) * d <= 0) continue; const rear = o.along * d - o.len / 2; if (rear > exit + 45 || rear > stop) continue; if (o.now < 0.5) stop = Math.min(stop, rear); }
    for (const o of this.list) if (o !== v && !o.out && o.lane === v.lane && (o.along - v.along) * d > 0 && o.along * d + o.len / 2 <= stop + 0.1 && o.now >= 0.5 && stop < 1e8) need += o.len + 2.5; return exit + need <= stop;
  }

  // ---------------------------------------------------------------- driving
  /** Boxes close to v: everybody else and what stands on the road (what v has seen). gap: metres that v keeps behind them. */
  near(v) {
    const d = v.lane.dir, l = [], hl = v.len / 2, front = v.along * d + hl, calm = !v.dodge && !v.tilt && !this.places.some(p => v.along > p.a - 25 && v.along < p.b + 25); for (const o of this.list) {
      if (o === v || o.out || Math.abs(o.along - v.along) > LOOK + 3.5 + hl + o.len / 2 || (calm && o.lane !== v.lane && !o.dodge && !o.tilt)) continue; const same = o.lane.dir === d, f = o.along * d + (same ? o.len / 2 : -o.len / 2), first = same ? f > front || (f === front && o.along * d > v.along * d) : true; if (same && !first && f < front - v.len) continue; if (!same && o.along * d + o.len / 2 < v.along * d - hl) continue;      // (calm: everybody in his own lane passes the others anyway)
      const m = this.off(o.tr, o.along) + o.dodge * o.lane.dir, w = o.halfW + Math.abs(o.tilt || 0) * o.len / 2; l.push({ a: o.along * d, hl: o.len / 2, l0: m - w, l1: m + w, gap: same ? (!first ? 0.15 : o.lane === v.lane ? 2.2 : 1) : 1.6, pad: same ? 0.04 : 0.1, v: same ? o.now : 0, o });
    }
    for (const p of this.places) if (v.along > p.a - 14 && v.along < p.b + 14) for (const r of p.obs) if (!v.miss?.has(r.key)) l.push({ a: (r.s0 + r.s1) / 2 * d, hl: (r.s1 - r.s0) / 2, l0: r.l0, l1: r.l1, gap: 0.25, pad: 0.06, v: 0, r }); return l;      // (0.25: a little less than what search() leaves)
  }
  /** How it gets from where it is onto its way: slope c (metres to the side for every metre ahead). x: metres ahead */
  at(v, x, c) { const w = this.want(v, v.along + x * v.lane.dir), e = v.err; return Math.abs(e) < 0.01 ? w + e * Math.max(0, 1 - x) : w + Math.sign(e) * Math.max(0, Math.abs(e) - x * c); }
  hits(v, b, x, dodge, gap = b.gap) { const a = v.along * v.lane.dir + x, k = b.a - a, more = b.o && Math.abs(v.along + x * v.lane.dir - 45.5) < 14 ? 0.2 : 0, m = this.off(v.tr, v.along + x * v.lane.dir) + dodge * v.lane.dir, e = v.halfW + b.pad + more + (b.o && Math.abs(dodge - v.dodge) > 0.02 ? 0.12 : 0) + Math.abs(v.tilt || 0) * v.len / 2; return Math.abs(k) < v.len / 2 + b.hl + (k > 0 ? gap + more * 2 : Math.min(gap, 0.15)) && m + e > b.l0 && m - e < b.l1; }
  /** How far v can drive on its way: [metres, box that stops it]. */
  sweep(v, boxes, max, c) {
    const d = v.lane.dir, side = (b, x, dodge) => Math.abs(this.off(v.tr, v.along + x * d) + dodge * d - (b.l0 + b.l1) / 2); for (const b of boxes) b.on = b.a < v.along * d && this.hits(v, b, 0, v.dodge) ? side(b, 0, v.dodge) - 0.002 : 0;      // on: somebody beside or behind touches v already: only not any closer
    let n = Math.ceil(max / 0.25); for (let i = 1; i <= n; i++) { const x = Math.min(max, i * 0.25), dodge = this.at(v, x, c); let best = 1e9, who = null; for (const b of boxes) if (this.hits(v, b, x, dodge)) { if (b.on && side(b, x, dodge) >= b.on) continue; let lo = (i - 1) * 0.25, hi = x; for (let k = 0; k < 3; k++) { const q = (lo + hi) / 2; if (this.hits(v, b, q, this.at(v, q, c))) hi = q; else lo = q; } if (lo < best) { best = lo; who = b; } } if (who) return [best, who]; } return [max, null];
  }
  /** One vehicle, h seconds. gone: metres that it has driven since the picture before (its place in the world is still that one). Returns how far it drives. */
  drive(v, h, gone) {
    const d = v.lane.dir, half = v.len / 2, front = v.along * d + half; let cap = Math.min(v.speed, v.now + (v.lane.kind === 'moto' ? 3.2 : 2.6) * h), far = LOOK + v.speed * h; v.gate = false; v.stop = v.behind = null; v.err = v.dodge - this.want(v, v.along);
    const brake = (f, w = 0) => { cap = Math.min(cap, Math.sqrt(2 * BRAKE * Math.max(0, f) + w * w), Math.max(0.7, f / 0.6)); far = Math.min(far, Math.max(0, f)); };
    v.blind = null; v.miss = null; for (const p of this.places) {
      if (d > 0 ? front < p.a - 30 || v.along - half > p.b : -front > p.b + 30 || v.along + half < p.a) continue; for (const r of p.obs) if (!careful(v, r.o)) { (v.blind ||= new Set()).add(p); (v.miss ||= new Set()).add(r.key); }      // a reckless one drives as if nothing stood there
      if (v.miss) v.err = v.dodge - this.want(v, v.along); const W = p.ways[v.tr], line = !W.way ? (v.blind?.has(p) ? null : W.wait * d) : p.obey.has(v.tr) ? (d > 0 ? p.za : -p.zb) : null; if (line === null || front > line + 0.02 || line - front > LOOK + 1) continue;
      if (!W.way || !this.enter(p, v)) { v.gate = W.way ? 'turn' : 'none'; brake(line - front); }
    }
    for (const o of this.loose) {      // people, and vehicles that drive or have just stopped
      if (Math.abs(o.x - v.x) > 32 || Math.abs(o.z - v.z) > 32) continue; const e = extent(o, v.x, v.z, v.fx, v.fz), f = e.a0 - half - gone - 3; if (e.a1 < -half || f > LOOK || e.l0 > v.halfW + 0.25 || e.l1 < -v.halfW - 0.25 || !careful(v, o)) continue; const w = Math.max(0, (o.vx || 0) * v.fx + (o.vz || 0) * v.fz); if (f < 1) v.stop = o; brake(f, w);
    }
    const boxes = far > 0 || Math.abs(v.err) > 0.02 ? this.near(v) : []; let c = 0.35; if (far > 0) { let [f, b] = boxes.length ? this.sweep(v, boxes, far, c) : [far, null]; if (b && f < 2 && Math.abs(v.err) > 0.15) { for (const k of [1.1, 0]) { const q = f < (k ? 2 : 0.2) ? this.sweep(v, boxes, far, k) : [0]; if (q[0] > f + 0.05) { [f, b] = q; c = k; } } } if (b) { brake(f, b.v); if (f < 1.5 && b.o?.lane === v.lane) v.behind = b.o; } }      // (0: straight on, beside the one who is in the way)
    const lean = Math.abs(this.at(v, 1, c) - v.dodge); if (lean > 0.05) cap = Math.min(cap, SIDE / lean); if (Math.abs(v.dodge) > 0.3) cap = Math.min(cap, v.speed * 0.5); const ds = Math.min(cap * h, far); let to = this.at(v, ds, c);
    if (ds < 0.002) { to = v.dodge; if (v.still > 1.2 && Math.abs(v.err) > 0.05) { const q = v.dodge - Math.sign(v.err) * Math.min(Math.abs(v.err), 0.6 * h); if (!boxes.some(b => { const m = (b.l0 + b.l1) / 2, me = (y) => Math.abs(this.base[v.tr] + y * d - m); return this.hits(v, b, 0, q, 0.05) && me(q) < me(v.dodge) + 1e-6; })) to = q; } }      // (no room ahead: a little to the side first)
    const here = this.places.find(p => v.along > p.a && v.along < p.b), lean0 = here?.ways[v.tr].lean ?? 0.3, lat = to - v.dodge, slope = ds > 0.002 ? lat / ds : 0; v.turn = Math.max(-1, Math.min(1, slope)) * Math.min(0.3, lean0 / half); v.tilt = (v.tilt || 0) + (v.turn - (v.tilt || 0)) * Math.min(1, ds * 0.8 + h); if (!lat && Math.abs(v.tilt) < 0.001) v.tilt = 0;
    v.dodge = Math.abs(to) < 1e-4 ? 0 : to; v.goal = v.dodge ? 0 : null; v.still = ds < 0.002 ? (v.still || 0) + h : 0; v.held = v.gate === 'turn' && ds < 0.01 ? (v.held || 0) + h : v.still ? v.held || 0 : 0; const was = this.places.filter(p => p.obey.has(v.tr) && this.inside(p, v)); v.now = ds / h; v.along += ds * d;
    for (const p of this.places) if (p.obey.has(v.tr) && this.inside(p, v) && !was.includes(p)) { p.count = p.last === d ? p.count + 1 : 1; p.last = d; } return ds;
  }

  // ---------------------------------------------------------------- off the road and back
  /** Does v touch anything where it is now, or stand in a place where it has no business? */
  touches(v) { v.err = v.dodge - this.want(v, v.along); const b = this.near(v); for (const q of b) if (this.hits(v, q, 0, v.dodge, 0)) return true; return this.places.some(p => p.obey.has(v.tr) && this.inside(p, v)) || this.loose.some(o => { const e = extent(o, v.x, v.z, v.fx, v.fz); return e.a1 > -v.len / 2 && e.a0 < v.len / 2 + 1 && e.l0 < v.halfW && e.l1 > -v.halfW; }); }
  /** Is the beginning of its lane free? */
  free(v) { const d = v.lane.dir, s = -END; if (v.bus && this.places.some(p => !p.ways[v.tr].way)) return false; return !this.list.some(o => o !== v && !o.out && o.lane.dir === d && (o.lane === v.lane || Math.abs(o.dodge) > 0.2) && o.along * d - s < (o.len + v.len) / 2 + 14) && !this.places.some(p => (d > 0 ? p.s0 : -p.s1) - s < v.len + 8); }
  /** Has it stood so long, so far from the player, that it had better go? */
  tired(v, p) {
    if (!(v.still > 30) || v.crash > 0 || !p) return false; const dx = v.x - p.pos.x, dz = v.z - p.pos.z, d = Math.hypot(dx, dz), f = p.forward?.(), back = f && dx * f.x + dz * f.z < -0.2 * d; if (d > 130 || (back && d > 45)) return true;
    let q = v; for (let i = 0; i < 14 && q.behind && !q.behind.out; i++) q = q.behind; if (q.stop || q.crash > 0) return false;      // q: the first one of the queue
    if (q.gate === 'none') return q === v && v.still > (back || d > 25 ? 60 : 120) && this.places.some(p => !p.ways[v.tr].way && Object.keys(p.ways).some(t => t[0] === v.tr[0] && t[1] !== 'm' && p.ways[t].way));      // no way for anybody: they wait. But a bus that is too long must not keep the cars behind it waiting for ever
    return v.still > 90 && (back ? d > 12 : d > 60) || v.still > 180;      // there is a way and yet it does not move: something has gone wrong
  }
}
