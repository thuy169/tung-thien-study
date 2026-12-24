// How the drivers of the traffic deal with what stands in their way: most of them see it in time, the reckless ones often do not (carcfg.js: RECKLESS, CARELESS). Used by traffic.js and narrow.js (ĐT416)
// and nt/jtraffic.js (the crossroads), where one also finds how they drive round a parked vehicle; o = a body of bodies.js with { key, who }.
import { CARELESS, RECKLESS } from './carcfg.js';

/** Does this driver see that obstacle in time? Decided once for every meeting; v.wild: a reckless one. */
export function careful(v, o, now = performance.now()) {
  v.wild ??= Math.random() < RECKLESS; const m = v.heed ||= new Map(); let q = m.get(o.key); if (!q || now - q.t > 25000) { const c = o.who === 'foot' ? CARELESS.foot : o.who === 'me' ? CARELESS.me : o.own ? CARELESS.car : 0; m.set(o.key, q = { ok: !v.wild || Math.random() >= c }); if (m.size > 12) m.delete(m.keys().next().value); } q.t = now; if (v.crash > 0) q.ok = true; return q.ok;
}
/** Where an obstacle lies as seen from a vehicle at (x, z) with direction (fx, fz): a0 … a1 metres ahead of its middle, l0 … l1 metres to its right. */
export function extent(o, x, z, fx, fz) { const dx = o.x - x, dz = o.z - z, a = dx * fx + dz * fz, l = dz * fx - dx * fz, c = Math.abs(o.fx * fx + o.fz * fz), s = Math.abs(o.fz * fx - o.fx * fz), ea = o.hl * c + o.hw * s, el = o.hl * s + o.hw * c; return { a0: a - ea, a1: a + ea, l0: l - el, l1: l + el }; }
