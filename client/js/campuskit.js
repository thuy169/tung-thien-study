// Shapes for the campus that plain boxes cannot give: boxes with rounded edges, mouldings that run round a square or along a wall.
// Everything returns a geometry with position, normal, uv – ready for Builder.geo().
import * as THREE from 'three';

function make(pos, nor, uv, idx) {
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(nor, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); g.setIndex(idx);
  return g;
}

/** Quads [[p, p, p, p], normal, tile] as one geometry; the corners may come in either order. uv in metres. */
export function quads(list) {
  const pos = [], nor = [], uv = [], idx = [];
  for (const [P, n, tile = 1] of list) {
    const b = pos.length / 3, e = (i, j) => P[i].map((v, k) => v - P[j][k]), u = e(1, 0), v = e(3, 0), c = [u[1] * v[2] - u[2] * v[1], u[2] * v[0] - u[0] * v[2], u[0] * v[1] - u[1] * v[0]], L = Math.hypot(...u), H = Math.hypot(...v), y = Math.abs(v[1]) > 0.001 ? P[0][1] : 0;
    P.forEach((p, i) => { pos.push(...p); nor.push(...n); uv.push((i === 1 || i === 2 ? L : 0) / tile, (y + (i > 1 ? H : 0)) / tile); }); if (c[0] * n[0] + c[1] * n[1] + c[2] * n[2] > 0) idx.push(b, b + 1, b + 2, b, b + 2, b + 3); else idx.push(b, b + 2, b + 1, b, b + 3, b + 2);
  }
  return make(pos, nor, uv, idx);
}
const flat = (x0, x1, y0, y1, z, s) => [[[x0, y0, z], [x1, y0, z], [x1, y1, z], [x0, y1, z]], [0, 0, s]];
/** Frame in a wall opening w × h (x along the wall, z = through it): faces, reveals and outer sides as single quads – 44 triangles instead of the 72 of boxes. */
export function openFrame(w, h, t, d, { door = false, post = false } = {}) {
  const x = w / 2, y = h / 2, z = d / 2, yb = door ? -y : -y + t, q = [];
  for (const s of [1, -1]) { q.push(flat(-x, x, y - t, y, s * z, s), flat(-x, -x + t, yb, y - t, s * z, s), flat(x - t, x, yb, y - t, s * z, s)); if (!door) q.push(flat(-x, x, -y, -y + t, s * z, s)); if (post) q.push(flat(-0.02, 0.02, -y + t, y - t, s * 0.04, s), [[[s * 0.02, -y + t, -0.04], [s * 0.02, -y + t, 0.04], [s * 0.02, y - t, 0.04], [s * 0.02, y - t, -0.04]], [s, 0, 0]]); }
  for (const s of [1, -1]) q.push([[[s * (x - t), yb, -z], [s * (x - t), yb, z], [s * (x - t), y - t, z], [s * (x - t), y - t, -z]], [-s, 0, 0]], [[[s * x, -y, -z], [s * x, -y, z], [s * x, y, z], [s * x, y, -z]], [s, 0, 0]], ...(door && s < 0 ? [] : [[[[-x, s * y, -z], [x, s * y, -z], [x, s * y, z], [-x, s * y, z]], [0, s, 0]]]));
  q.push([[[-x + t, y - t, -z], [x - t, y - t, -z], [x - t, y - t, z], [-x + t, y - t, z]], [0, -1, 0]]); if (!door) q.push([[[-x + t, -y + t, -z], [x - t, -y + t, -z], [x - t, -y + t, z], [-x + t, -y + t, z]], [0, 1, 0]]); return quads(q);
}
/** The faces of a wall L long, t thick, already cut into rectangles { a0, a1, y0, y1 } round its openings. Only for walls that stand between two
 *  slabs and whose openings have frames: top, bottom and the sides of the openings are never seen, so they are left out. */
export function wallFaces(L, rects, t, tile) {
  const z = t / 2, q = []; for (const r of rects) { for (const s of [1, -1]) q.push([...flat(r.a0, r.a1, r.y0, r.y1, s * z, s), tile]); for (const [a, s] of [[r.a0, -1], [r.a1, 1]]) if (s < 0 ? a < 0.01 : a > L - 0.01) q.push([[[a, r.y0, -z], [a, r.y0, z], [a, r.y1, z], [a, r.y1, -z]], [s, 0, 0], tile]); } return quads(q);
}
/** Pane of glass: its two faces. */
export const pane = (w, h, d = 0.01) => quads([flat(-w / 2, w / 2, -h / 2, h / 2, d, 1), flat(-w / 2, w / 2, -h / 2, h / 2, -d, -1)]);
/** Frame that hangs on a wall (z = 0) round a board of w × h: front and outer sides. */
export function wallRim(w, h, t, d) {
  const x = w / 2 + t, y = h / 2 + t; return quads([flat(-x, x, y - t, y, d, 1), flat(-x, x, -y, -y + t, d, 1), flat(-x, -x + t, -y + t, y - t, d, 1), flat(x - t, x, -y + t, y - t, d, 1), ...[-1, 1].flatMap(s => [[[[s * x, -y, 0], [s * x, -y, d], [s * x, y, d], [s * x, y, 0]], [s, 0, 0]], [[[-x, s * y, 0], [x, s * y, 0], [x, s * y, d], [-x, s * y, d]], [0, s, 0]]])]);
}
/** Door panel with sloped edges, its face d in front of z = 0. */
export function raised(w, h, e, d) { const x = w / 2, y = h / 2, a = x - e, c = y - e, k = Math.SQRT1_2; return quads([flat(-a, a, -c, c, d, 1), ...[-1, 1].flatMap(s => [[[[-x, s * y, 0], [x, s * y, 0], [a, s * c, d], [-a, s * c, d]], [0, s * k, k]], [[[s * x, -y, 0], [s * x, y, 0], [s * a, c, d], [s * a, -c, d]], [s * k, 0, k]]])]); }
/** Lamp under a ceiling (y = 0): housing and tube seen from below. l = length along x. */
export function tubeLamp(l) {
  const x = l / 2, box = (a, z, y0, y1, long) => { const q = [[[[-a, y0, -z], [a, y0, -z], [a, y0, z], [-a, y0, z]], [0, -1, 0]]]; for (const s of [-1, 1]) { q.push([[[-a, y0, s * z], [a, y0, s * z], [a, y1, s * z], [-a, y1, s * z]], [0, 0, s]]); if (!long) q.push([[[s * a, y0, -z], [s * a, y0, z], [s * a, y1, z], [s * a, y1, -z]], [s, 0, 0]]); } return quads(q); };
  return [box(x + 0.025, 0.08, -0.04, 0, false), box(x, 0.025, -0.09, -0.04, true)];
}

/** Box with bevelled edges that look round: the bevel takes the normals of the two faces it joins (24 corners, 44 triangles). */
export function softBox(w, h, d, r = 0.02, tile = 1) {
  const H = [w / 2, h / 2, d / 2], pos = [], nor = [], uv = [], idx = [], at = new Map(); r = Math.min(r, w * 0.49, h * 0.49, d * 0.49);
  for (let a = 0; a < 3; a++) for (const s of [-1, 1]) for (const p of [-1, 1]) for (const q of [-1, 1]) {      // every face keeps four corners of its own, set back by r
    const b = (a + 1) % 3, c = (a + 2) % 3, v = [0, 0, 0], n = [0, 0, 0]; v[a] = s * H[a]; v[b] = p * (H[b] - r); v[c] = q * (H[c] - r); n[a] = s;
    const sg = [0, 0, 0]; sg[a] = s; sg[b] = p; sg[c] = q; at.set(a + ':' + sg.join(), pos.length / 3); pos.push(...v); nor.push(...n);
    uv.push(...(a === 0 ? [v[2] * -s, v[1]] : a === 1 ? [v[0], v[2] * -s] : [v[0] * s, v[1]]).map(t => t / tile));
  }
  const id = (a, sg) => at.get(a + ':' + sg.join()), P = (i) => new THREE.Vector3(...pos.slice(i * 3, i * 3 + 3));
  const tri = (i, j, k) => { const A = P(i), n = P(j).sub(A).cross(P(k).sub(A)), m = P(i).add(P(j)).add(P(k)); idx.push(i, ...(n.dot(m) >= 0 ? [j, k] : [k, j])); }, four = (i, j, k, l) => { tri(i, j, k); tri(i, k, l); };
  for (let a = 0; a < 3; a++) for (const s of [-1, 1]) { const b = (a + 1) % 3, c = (a + 2) % 3, S = (p, q) => { const g = [0, 0, 0]; g[a] = s; g[b] = p; g[c] = q; return id(a, g); }; four(S(-1, -1), S(1, -1), S(1, 1), S(-1, 1)); }
  for (let c = 0; c < 3; c++) for (const p of [-1, 1]) for (const q of [-1, 1]) { const a = (c + 1) % 3, b = (c + 2) % 3, S = (f, t) => { const g = [0, 0, 0]; g[a] = p; g[b] = q; g[c] = t; return id(f, g); }; four(S(a, -1), S(a, 1), S(b, 1), S(b, -1)); }
  for (const x of [-1, 1]) for (const y of [-1, 1]) for (const z of [-1, 1]) tri(id(0, [x, y, z]), id(1, [x, y, z]), id(2, [x, y, z]));
  return make(pos, nor, uv, idx);
}

/** The outward normals of an open outline [[out, y], …] (walked from the bottom up): averaged where it bends gently, split at sharp corners. */
function outlineNormals(prof, sharp = 0.6) {
  const seg = prof.slice(1).map((q, i) => { const p = prof[i], dx = q[0] - p[0], dy = q[1] - p[1], l = Math.hypot(dx, dy) || 1; return [dy / l, -dx / l]; });      // walking up, the outside is on the right
  return seg.map((n, i) => { const mix = (m) => { if (!m || m[0] * n[0] + m[1] * n[1] < sharp) return n; const x = n[0] + m[0], y = n[1] + m[1], l = Math.hypot(x, y); return [x / l, y / l]; }; return [mix(seg[i - 1]), mix(seg[i + 1])]; });
}
/** A moulding that runs round a rectangle with mitred corners. prof: [[out, y], …] from the bottom of the outside over the top to the inside;
 *  `out` is measured from the rectangle hx × hz (half sizes), negative = inwards. */
export function ringMould(hx, hz, prof, tile = 1) {
  const pos = [], nor = [], uv = [], idx = [], N = outlineNormals(prof); let len = 0;
  prof.slice(1).forEach((q, i) => {
    const p = prof[i], l = Math.hypot(q[0] - p[0], q[1] - p[1]);
    for (const [ux, uz, h, w] of [[1, 0, hx, hz], [0, 1, hz, hx], [-1, 0, hx, hz], [0, -1, hz, hx]]) {      // outward direction, its half size, the other half size
      const b = pos.length / 3, tx = -uz, tz = ux;
      for (const [o, y, n, v] of [[p[0], p[1], N[i][0], len], [q[0], q[1], N[i][1], len + l]]) for (const s of [-1, 1]) { const a = s * (w + o); pos.push(ux * (h + o) + tx * a, y, uz * (h + o) + tz * a); nor.push(ux * n[0], n[1], uz * n[0]); uv.push(a / tile, v / tile); }
      idx.push(b, b + 2, b + 1, b + 1, b + 2, b + 3);
    }
    len += l;
  });
  return make(pos, nor, uv, idx);
}
/** The same outline drawn along a way [[x, z], …] (its outside on the left when walking); the ends stay open unless `caps`. */
export function runMould(way, prof, { tile = 1, closed = false, caps = false } = {}) {
  const pos = [], nor = [], uv = [], idx = [], N = outlineNormals(prof), n = way.length, dirs = way.map((p, i) => { const q = way[(i + 1) % n], l = Math.hypot(q[0] - p[0], q[1] - p[1]) || 1; return [(q[0] - p[0]) / l, (q[1] - p[1]) / l, l]; });
  const mitre = (i) => { const a = dirs[closed ? (i + n - 1) % n : Math.max(0, i - 1)], b = dirs[closed ? i : Math.min(n - 2, i)], x = a[1] + b[1], z = -(a[0] + b[0]), l = Math.hypot(x, z) || 1, k = 1 / Math.max(0.35, (x * b[1] - z * b[0]) / l); return [x / l * k, z / l * k]; }, m = way.map((_, i) => mitre(i));
  let along = 0; const last = closed ? n : n - 1;
  for (let i = 0; i < last; i++) {
    const j = (i + 1) % n, d = dirs[i], ox = d[1], oz = -d[0]; let len = 0;
    prof.slice(1).forEach((q, k) => {
      const p = prof[k], l = Math.hypot(q[0] - p[0], q[1] - p[1]), b = pos.length / 3;
      for (const [o, y, nn, v] of [[p[0], p[1], N[k][0], len], [q[0], q[1], N[k][1], len + l]]) for (const [w, e] of [[i, 0], [j, d[2]]]) { pos.push(way[w][0] + m[w][0] * o, y, way[w][1] + m[w][1] * o); nor.push(ox * nn[0], nn[1], oz * nn[0]); uv.push((along + e) / tile, v / tile); }
      idx.push(b, b + 2, b + 1, b + 1, b + 2, b + 3); len += l;
    });
    along += d[2];
  }
  if (caps && !closed) for (const [i, s] of [[0, -1], [n - 1, 1]]) {
    const d = dirs[i ? n - 2 : 0], b = pos.length / 3; for (const [o, y] of prof) { pos.push(way[i][0] + m[i][0] * o, y, way[i][1] + m[i][1] * o); nor.push(d[0] * s, 0, d[1] * s); uv.push(o / tile, y / tile); }
    for (let k = 1; k + 1 < prof.length; k++) { if (s > 0) idx.push(b, b + k, b + k + 1); else idx.push(b, b + k + 1, b + k); }
  }
  return make(pos, nor, uv, idx);
}
/** A flat strip of constant width along a way, with mitred joints, lying at height y. */
export function strip(way, w, y, tile = 1) {
  const n = way.length, pos = [], nor = [], uv = [], idx = [];
  way.forEach((p, i) => {
    const a = way[Math.max(0, i - 1)], b = way[Math.min(n - 1, i + 1)], u = [p[0] - a[0], p[1] - a[1]], v = [b[0] - p[0], b[1] - p[1]], U = Math.hypot(...u) || 1, V = Math.hypot(...v) || 1; let dx = u[0] / U + v[0] / V, dz = u[1] / U + v[1] / V; const l = Math.hypot(dx, dz) || 1; dx /= l; dz /= l;
    const f = i && i < n - 1 ? 1 / Math.max(0.5, dx * u[0] / U + dz * u[1] / U) : 1;
    for (const s of [-1, 1]) { const x = p[0] - dz * s * w / 2 * f, z = p[1] + dx * s * w / 2 * f; pos.push(x, y, z); nor.push(0, 1, 0); uv.push(x / tile, z / tile); }
    if (i) { const k = i * 2; idx.push(k - 2, k - 1, k, k - 1, k + 1, k); }
  });
  for (const [i, s] of [[0, 1], [n - 1, -1]]) {      // the two ends reach down to the ground
    const a = i * 6, p = pos.slice(a, a + 3), q = pos.slice(a + 3, a + 6), b = pos.length / 3, l = Math.hypot(q[0] - p[0], q[2] - p[2]) || 1; for (const [r, h] of [[p, y], [q, y], [q, 0], [p, 0]]) { pos.push(r[0], h, r[2]); nor.push((q[2] - p[2]) / l * -s, 0, (q[0] - p[0]) / l * s); uv.push((r[0] + r[2]) / tile, h / tile); }
    if (s > 0) idx.push(b, b + 2, b + 1, b, b + 3, b + 2); else idx.push(b, b + 1, b + 2, b, b + 2, b + 3);
  }
  return make(pos, nor, uv, idx);
}
/** The two edges of such a strip, `o` metres outside of it (for kerbs). */
export function stripEdges(way, w, o = 0) {
  const g = strip(way, w + o * 2, 0), p = g.attributes.position, L = [], R = []; for (let i = 0; i < way.length; i++) { L.push([p.getX(i * 2), p.getZ(i * 2)]); R.push([p.getX(i * 2 + 1), p.getZ(i * 2 + 1)]); }
  return [L, R];
}
/** A box (Builder.box, Builder.span) without the faces that nobody can see: 0 +x, 1 −x, 2 +y, 3 −y, 4 +z, 5 −z. */
export const without = (g, ...faces) => g && g.setIndex([...g.index.array].filter((_, i) => !faces.includes(Math.floor(i / 6))));
/** Body of revolution from [[radius, y], …], smooth. */
export const turned = (pts, n = 16) => new THREE.LatheGeometry(pts.map(p => new THREE.Vector2(Math.max(0.0001, p[0]), p[1])), n);
