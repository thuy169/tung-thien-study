// The provincial road ĐT416 where it passes the school, in the school's own coordinates (x east, z south of the plot's axes).
// It follows the line of OpenStreetMap (© OpenStreetMap contributors, way "Đường tỉnh 416"), moved by up to 1.7 m onto the real middle of the asphalt (measured on
// the satellite picture and in Street View, May 2026; about 6 to 6.5 m wide, no pavement, no painted lines): north-east to the Sơn Lộc fork
// and QL21A, past the school gate, south-west along the lake.
export const EAST = [[162.2, -300.0], [161.2, -288.0], [148.7, -227.6], [132.4, -154.6], [116.5, -80.7], [96.0, 8.0], [87.4, 41.9], [82.0, 61.2], [78.1, 74.6], [57.1, 103.4], [41.7, 123.1], [3.0, 168.9], [-13.0, 188.1], [-59.3, 240.6], [-92.0, 278.4], [-109.2, 300.0]];
/** The straight stretch in front of the gate leans about 13° against the school's axes. Everything that stands along it (gate, fence,
 *  shops, crossings, officers) is laid out in "front" coordinates, where the road runs along x = 86 and the gate is at z = 0. */
const FA = [115, -81], FB = [79, 75], FL = Math.hypot(FB[0] - FA[0], FB[1] - FA[1]), FDX = (FB[0] - FA[0]) / FL, FDZ = (FB[1] - FA[1]) / FL;
const F0X = FA[0] - FA[1] * FDX / FDZ;      // where the centre line crosses z = 0
export const FRONT = { x0: F0X, dx: FDX, dz: FDZ, ry: Math.atan2(FDX, FDZ) };      // dx, dz: along the road, southward; ry: turn of the front
export const front = (x, z) => [F0X + (x - 86) * FDZ + z * FDX, -(x - 86) * FDX + z * FDZ];
export const frontLocal = (x, z) => ({ x: 86 + (x - F0X) * FDZ - z * FDX, z: (x - F0X) * FDX + z * FDZ });
export const EAST_W = 6.5;
/** The middle of the asphalt in front of the school, in front coordinates. */
export const ROAD_X = 87.5;
/** Where the axis of the school (yard, main building) meets the fence: the middle of the main gate, in front coordinates; in the world (81.2, 21). */
export const GATE_Z = 23.9;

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
