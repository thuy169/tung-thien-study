// The raised body of the dike of the Red River as a height over the plan: used by the game (dike.js, kit.js: Floors.land) and by tools/dike.mjs, therefore without three.js.
// A body is a row of cross-sections: p = [[x, z, height of the crown, width of its road, width of the slope to the left, to the right], …]; v = the strip of grass between the road
// and the edge of the crown; e = [1 | 0, 1 | 0]: does the body end in a round head at its beginning / its end? The dike and every street that climbs onto it are bodies: where they
// meet, the higher one counts.
const G = 16;      // metres of a grid square
/** land(x, z) = how high the ground lies there (0 = the plain). */
export function landOf(bodies) {
  const grid = new Map(); bodies.forEach((b, id) => { for (let i = 0; i + 1 < b.p.length; i++) {
    const A = b.p[i], B = b.p[i + 1], r = Math.max(A[3], B[3]) / 2 + b.v + Math.max(A[4], A[5], B[4], B[5]), dx = B[0] - A[0], dz = B[1] - A[1], s = { A, B, id, v: b.v, dx, dz, L: dx * dx + dz * dz || 1, a: i || b.e[0] ? -1e9 : 0, b: i + 2 < b.p.length || b.e[1] ? 1e9 : 1 };
    for (let x = Math.floor((Math.min(A[0], B[0]) - r) / G); x <= Math.floor((Math.max(A[0], B[0]) + r) / G); x++) for (let z = Math.floor((Math.min(A[1], B[1]) - r) / G); z <= Math.floor((Math.max(A[1], B[1]) + r) / G); z++) { const k = x + ',' + z; if (!grid.has(k)) grid.set(k, []); grid.get(k).push(s); }
  } });      // (the pieces of one body follow each other in every square)
  return (x, z) => {
    const l = grid.get(Math.floor(x / G) + ',' + Math.floor(z / G)); if (!l) return 0; let y = 0;
    const at = (e, t, d2) => { const { A, B } = e, mix = (k) => A[k] + (B[k] - A[k]) * t, h = mix(2); if (h <= y) return; const d = Math.sqrt(d2) - mix(3) / 2 - e.v; y = Math.max(y, d <= 0 ? h : h * (1 - d / mix((x - A[0] - e.dx * t) * e.dz - (z - A[1] - e.dz * t) * e.dx > 0 ? 4 : 5))); };
    for (let i = 0; i < l.length;) {      // the pieces that lie beside the spot; at the outer side of a bend and at a round head, where there is none, the nearest end
      const id = l[i].id; let s = null, q = 0, best = Infinity; for (; i < l.length && l[i].id === id; i++) { const e = l[i], t = ((x - e.A[0]) * e.dx + (z - e.A[1]) * e.dz) / e.L, c = Math.max(0, Math.min(1, t)), ox = x - e.A[0] - e.dx * c, oz = z - e.A[1] - e.dz * c, d = ox * ox + oz * oz; if (t === c) at(e, t, d); if (d < best) { best = d; s = e; q = t; } }
      if ((q < 0 || q > 1) && q >= s.a && q <= s.b) at(s, q < 0 ? 0 : 1, best);
    }
    return y;
  };
}
