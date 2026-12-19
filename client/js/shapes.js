// Small modelling toolbox: smooth lofted shells and tubes, merged into one vertex-coloured mesh.
// Used by the vehicles (traffic.js) and the boats (boats.js).
import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';

const V3 = THREE.Vector3;
const sp = (v, p) => Math.sign(v) * Math.abs(v) ** p;

/** Closed rings of points (same count each) joined into a smooth skin; the ends are closed with fans. */
export function loft(rings, { caps = true } = {}) {
  const n = rings[0].length, pos = [], idx = [];
  for (const r of rings) for (const p of r) pos.push(p[0], p[1], p[2]);
  for (let i = 0; i < rings.length - 1; i++) for (let j = 0; j < n; j++) {
    const a = i * n + j, b = i * n + (j + 1) % n, c = a + n, d = b + n;
    idx.push(a, c, b, b, c, d);
  }
  if (caps) for (const [i, flip] of [[0, false], [rings.length - 1, true]]) {
    const c = rings[i].reduce((s, p) => [s[0] + p[0] / n, s[1] + p[1] / n, s[2] + p[2] / n], [0, 0, 0]), k = pos.length / 3;
    pos.push(...c);
    for (let j = 0; j < n; j++) { const a = i * n + j, b = i * n + (j + 1) % n; if (flip) idx.push(k, b, a); else idx.push(k, a, b); }
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setIndex(idx);
  // rings may run either way round: make the faces point outwards
  g.computeBoundingBox(); const q = g.boundingBox.getCenter(new V3()); let vol = 0; const A = new V3(), B = new V3(), C = new V3();
  for (let i = 0; i < idx.length; i += 3) { A.fromArray(pos, idx[i] * 3).sub(q); B.fromArray(pos, idx[i + 1] * 3).sub(q); C.fromArray(pos, idx[i + 2] * 3).sub(q); vol += A.dot(B.cross(C)); }
  if (vol < 0) for (let i = 0; i < idx.length; i += 3) { const t = idx[i + 1]; idx[i + 1] = idx[i + 2]; idx[i + 2] = t; }
  g.setIndex(idx); g.computeVertexNormals();
  return g;
}
/** Rounded-box section (superellipse) across the z axis. */
export const sectionXY = (hw, y0, y1, z, n = 4, N = 28) => Array.from({ length: N }, (_, i) => {
  const a = ((i + 0.5) / N) * Math.PI * 2; return [hw * sp(Math.cos(a), 2 / n), (y0 + y1) / 2 + ((y1 - y0) / 2) * sp(Math.sin(a), 2 / n), z];
});
/** Rounded-box outline lying flat at height y. */
export const sectionXZ = (hw, z0, z1, y, n = 5, N = 36) => Array.from({ length: N }, (_, i) => {
  const a = ((i + 0.5) / N) * Math.PI * 2; return [hw * sp(Math.cos(a), 2 / n), y, (z0 + z1) / 2 + ((z1 - z0) / 2) * sp(Math.sin(a), 2 / n)];
});
/** Smooth interpolation through [u, value] keys. */
export function curve(keys) {
  return (u) => {
    if (u <= keys[0][0]) return keys[0][1];
    for (let i = 1; i < keys.length; i++) if (u <= keys[i][0]) {
      const [a, A] = keys[i - 1], [b, B] = keys[i], t = (u - a) / (b - a);
      const m = (j) => { const p = keys[Math.max(0, j - 1)], q = keys[Math.min(keys.length - 1, j + 1)]; return ((q[1] - p[1]) / (q[0] - p[0] || 1)) * (b - a); };
      const t2 = t * t, t3 = t2 * t;
      return (2 * t3 - 3 * t2 + 1) * A + (t3 - 2 * t2 + t) * m(i - 1) + (3 * t2 - 2 * t3) * B + (t3 - t2) * m(i);
    }
    return keys[keys.length - 1][1];
  };
}
/** Round tube along a smooth path; r is a number or a function of 0…1. */
export function tube(pts, r, { seg = 24, sides = 12, flat = 1 } = {}) {
  const c = pts.length > 2 ? new THREE.CatmullRomCurve3(pts.map(p => new V3(...p))) : new THREE.LineCurve3(new V3(...pts[0]), new V3(...pts[1]));
  if (pts.length === 2 && typeof r === 'number') seg = 1;
  const f = c.computeFrenetFrames(seg, false), rings = [];
  for (let i = 0; i <= seg; i++) {
    const t = i / seg, p = c.getPoint(t), R = typeof r === 'function' ? r(t) : r;
    rings.push(Array.from({ length: sides }, (_, j) => { const a = (j / sides) * Math.PI * 2, q = p.clone().addScaledVector(f.normals[i], Math.cos(a) * R * flat).addScaledVector(f.binormals[i], Math.sin(a) * R); return [q.x, q.y, q.z]; }));
  }
  return loft(rings);
}
export const ball = (rx, ry = rx, rz = rx, w = 20, h = 14) => new THREE.SphereGeometry(1, w, h).scale(rx, ry, rz);
export function roundBox(w, h, d, n = 6) {
  const s = []; for (const [t, k] of [[-0.5, 0.82], [-0.47, 0.95], [-0.4, 1], [0.4, 1], [0.47, 0.95], [0.5, 0.82]]) s.push(sectionXY((w / 2) * k, (-h / 2) * k, (h / 2) * k, t * d, n, 24));
  return loft(s);
}
/** Flat panel with rounded corners, facing +z. */
export function panel(w, h, r = 0.05) {
  const s = new THREE.Shape(), x = w / 2, y = h / 2;
  s.moveTo(-x + r, -y); s.lineTo(x - r, -y); s.quadraticCurveTo(x, -y, x, -y + r); s.lineTo(x, y - r); s.quadraticCurveTo(x, y, x - r, y); s.lineTo(-x + r, y); s.quadraticCurveTo(-x, y, -x, y - r); s.lineTo(-x, -y + r); s.quadraticCurveTo(-x, -y, -x + r, -y);
  return new THREE.ShapeGeometry(s, 4);
}

/** Collects coloured pieces, then gives one geometry. */
export class Sculpt {
  constructor() { this.list = []; }
  add(g, hex, pos = [0, 0, 0], rot = [0, 0, 0], scale = [1, 1, 1]) {
    g = g.index ? g.toNonIndexed() : g.clone();
    for (const k of Object.keys(g.attributes)) if (k !== 'position' && k !== 'normal') g.deleteAttribute(k);
    g.applyMatrix4(new THREE.Matrix4().compose(new V3(...pos), new THREE.Quaternion().setFromEuler(new THREE.Euler(...rot)), new V3(...scale)));
    const c = new THREE.Color(hex), n = g.attributes.position.count, a = new Float32Array(n * 3);
    for (let i = 0; i < n; i++) { a[i * 3] = c.r; a[i * 3 + 1] = c.g; a[i * 3 + 2] = c.b; }
    g.setAttribute('color', new THREE.BufferAttribute(a, 3)); this.list.push(g); return this;
  }
  /** the same piece on the left and on the right */
  pair(g, hex, pos, rot = [0, 0, 0]) { this.add(g, hex, pos, rot); return this.add(g, hex, [-pos[0], pos[1], pos[2]], [rot[0], -rot[1], -rot[2]]); }
  geometry() { const g = mergeGeometries(this.list); this.list = []; return g; }
}
