// The provincial road ĐT416 where it passes the school, in the school's own coordinates (x east, z south of the plot's axes).
// Outside the school front it follows the surveyed line (© OpenStreetMap contributors, way "Đường tỉnh 416"): north-east to the
// Sơn Lộc fork and QL21A, south-west along the lake. Along the school front (z -88 … 72) it is kept straight at x = 86, a few
// metres off the survey, because the gate, the shops and the crossings stand on that line.
export const EAST = [[162.2, -300], [147, -228], [131, -155], [100, -104], [86, -88], [86, 72], [72, 92], [42, 124], [4, 170], [-91, 279], [-109.2, 300]];
export const EAST_W = 12;

const SEG = EAST.slice(1).map((b, i) => { const a = EAST[i], L = Math.hypot(b[0] - a[0], b[1] - a[1]); return { a, b, L, dx: (b[0] - a[0]) / L, dz: (b[1] - a[1]) / L, s0: 0 }; });
let acc = 0; for (const g of SEG) { g.s0 = acc; acc += g.L; }
export const EAST_LEN = acc;
export const EAST_SEG = SEG;

/** Point of the centre line at distance s from the northern end, with the direction of travel there. */
export function eastAt(s) {
  s = Math.max(0, Math.min(EAST_LEN, s));
  for (const g of SEG) if (s <= g.s0 + g.L) return { x: g.a[0] + g.dx * (s - g.s0), z: g.a[1] + g.dz * (s - g.s0), dx: g.dx, dz: g.dz };
  const g = SEG[SEG.length - 1]; return { x: g.b[0], z: g.b[1], dx: g.dx, dz: g.dz };
}
/** The same, with the direction averaged over a few metres so that vehicles turn through the bends instead of snapping. */
export function eastPose(s) {
  const c = eastAt(s), a = eastAt(s - 3), b = eastAt(s + 3), L = Math.hypot(b.x - a.x, b.z - a.z) || 1;
  return { x: c.x, z: c.z, dx: (b.x - a.x) / L, dz: (b.z - a.z) / L };
}
/** Nearest point of the centre line: d = distance, s = where along the road, lat = signed offset (+ = the side away from the school). */
export function eastNear(x, z) {
  let best = null, bd = 1e9;
  for (const g of SEG) {
    const t = Math.max(0, Math.min(g.L, (x - g.a[0]) * g.dx + (z - g.a[1]) * g.dz)), qx = g.a[0] + g.dx * t, qz = g.a[1] + g.dz * t, d = Math.hypot(x - qx, z - qz);
    if (d < bd) { bd = d; best = { d, s: g.s0 + t, dx: g.dx, dz: g.dz, lat: (x - qx) * g.dz - (z - qz) * g.dx }; }
  }
  return best;
}
/** A point beside the road: s along it, off metres to the side (+ = away from the school). */
export function eastSide(s, off) { const c = eastAt(s); return [c.x + c.dz * off, c.z - c.dx * off, Math.atan2(-c.dx, -c.dz)]; }
