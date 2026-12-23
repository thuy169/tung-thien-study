// How the drivers of the traffic deal with what stands in their way: most of them see it in time, the reckless ones often do not (carcfg.js: RECKLESS, CARELESS), and whoever has waited behind a parked
// vehicle for a while drives round it. Used by traffic.js (ĐT416) and nt/jtraffic.js (the crossroads); o = a body of bodies.js with { key, who }.
import { CARELESS, RECKLESS } from './carcfg.js';

/** Does this driver see that obstacle in time? Decided once for every meeting; v.wild: a reckless one. */
export function careful(v, o, now = performance.now()) {
  v.wild ??= Math.random() < RECKLESS; const m = v.heed ||= new Map(); let q = m.get(o.key); if (!q || now - q.t > 25000) { const c = o.who === 'foot' ? CARELESS.foot : o.who === 'me' ? CARELESS.me : o.own ? CARELESS.car : 0; m.set(o.key, q = { ok: !v.wild || Math.random() >= c }); if (m.size > 12) m.delete(m.keys().next().value); } q.t = now; if (v.crash > 0) q.ok = true; return q.ok;
}
/** Where an obstacle lies as seen from a vehicle at (x, z) with direction (fx, fz): a0 … a1 metres ahead of its middle, l0 … l1 metres to its right. */
export function extent(o, x, z, fx, fz) { const dx = o.x - x, dz = o.z - z, a = dx * fx + dz * fz, l = dz * fx - dx * fz, c = Math.abs(o.fx * fx + o.fz * fz), s = Math.abs(o.fz * fx - o.fx * fz), ea = o.hl * c + o.hw * s, el = o.hl * s + o.hw * c; return { a0: a - ea, a1: a + ea, l0: l - el, l1: l + el }; }
/** Metres to the left (−: to the right) that a vehicle half as wide as hw needs to get past, or null when there is no room. dodge: where it is already. */
export function around(e, hw, dodge = 0) { const left = hw + 0.4 - (e.l0 - dodge), right = -(hw + 0.4 + (e.l1 - dodge)); return left >= 0 && left <= 3.7 ? left : right <= 0 && right >= -1.3 ? right : null; }
/** Is the strip beside the vehicle free of the others (list of { x, z, len })? wait: how long it has been standing; after a while those who stand themselves do not count, in the end nobody does (or a whole street would stand for ever). */
export function room(v, list, d, hw, wait = 0) { if (wait > 25) return true; for (const o of list) { if (o === v || Math.abs(o.x) > 1e8 || (wait > 8 && (o.now ?? o.v) < 0.1)) continue; const dx = o.x - v.x, dz = o.z - v.z, a = dx * v.fx + dz * v.fz, l = -(dz * v.fx - dx * v.fz); if (a > -9 - (o.len || 4) / 2 && a < 75 && l > Math.min(0, d) - hw - 0.9 && l < Math.max(0, d) + hw + 0.9 && (d > 0 ? l > 0.9 : l < -0.9)) return false; } return true; }
