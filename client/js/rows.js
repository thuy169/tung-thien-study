// Rows of houses along a street, stored as the points between their fronts (tools/fill-houses.mjs writes them, town.js draws them).
/** The points of a packed row: x, z, then the differences dx, dz, … in tenths of a metre. */
export function unpackRow(a) { const o = []; let x = 0, z = 0; for (let i = 0; i < a.length; i += 2) { x += a[i]; z += a[i + 1]; o.push([x / 10, z / 10]); } return o; }
export function packRow(pts) { const o = []; let x = 0, z = 0; for (const p of pts) { const a = Math.round(p[0] * 10), b = Math.round(p[1] * 10); o.push(a - x, b - z); x = a; z = b; } return o; }
/** One plot per house: front edge first, the house on the right-hand side of the row; neighbours share their side walls.
 *  g: the row was cut at the border of a cell and its first (1) or last (2) point only shows which way it goes on there. */
export function rowRings(p, d, g = 0) {
  const b = p.map((q, i) => { const a = p[Math.max(0, i - 1)], c = p[Math.min(p.length - 1, i + 1)], x = c[0] - a[0], z = c[1] - a[1], l = Math.hypot(x, z) || 1; return [q[0] - z / l * d, q[1] + x / l * d]; });
  return p.slice(1).map((q, i) => [p[i], q, b[i + 1], b[i]]).slice(g & 1, g & 2 ? -1 : undefined);
}
