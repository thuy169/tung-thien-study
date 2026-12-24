// Geometry & physics building blocks for the campus:
//  - Builder: merges static geometry per material (few draw calls)
//  - Instancer: furniture prototypes drawn with InstancedMesh
//  - Collision: oriented boxes + spatial grid
//  - Floors: walkable polygons / rectangles / stair ramps / rings at any height (multi-storey)
import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';

export const FY = 0.3;          // ground-floor finished floor level
export const FH = 3.6;          // floor-to-floor height
export const floorY = (k) => FY + k * FH;
const V3 = THREE.Vector3;

// ------------------------------------------------------------------ static geometry
function scaleBoxUV(g, sx, sy, sz, tile) {
  const uv = g.attributes.uv;
  const dims = [[sz, sy], [sz, sy], [sx, sz], [sx, sz], [sx, sy], [sx, sy]];
  for (let f = 0; f < 6; f++) for (let i = 0; i < 4; i++) {
    const k = f * 4 + i;
    uv.setXY(k, uv.getX(k) * dims[f][0] / tile, uv.getY(k) * dims[f][1] / tile);
  }
}

export class Builder {
  constructor() { this.parts = new Map(); }
  add(mat, g) {
    if (!mat) throw new Error('Builder.add: missing material');
    if (!this.parts.has(mat)) this.parts.set(mat, []);
    if (g.index === null) g = g.toNonIndexed ? indexify(g) : g;
    for (const k of Object.keys(g.attributes)) if (!['position', 'normal', 'uv'].includes(k)) g.deleteAttribute(k);
    this.parts.get(mat).push(g);
    return g;
  }
  box(mat, sx, sy, sz, x, y, z, { ry = 0, rx = 0, rz = 0, tile = 1 } = {}) {
    const g = new THREE.BoxGeometry(sx, sy, sz);
    if (tile) scaleBoxUV(g, sx, sy, sz, tile);
    g.applyMatrix4(new THREE.Matrix4().compose(new V3(x, y, z), new THREE.Quaternion().setFromEuler(new THREE.Euler(rx, ry, rz, 'YXZ')), new V3(1, 1, 1)));
    return this.add(mat, g);
  }
  geo(mat, g, pos, rot = [0, 0, 0], scale = [1, 1, 1]) {
    g.applyMatrix4(new THREE.Matrix4().compose(new V3(...pos), new THREE.Quaternion().setFromEuler(new THREE.Euler(rot[0], rot[1], rot[2], 'YXZ')), new V3(...scale)));
    return this.add(mat, g);
  }
  /** Box spanning from point P to Q (xz) — used for walls, rails, kerbs. */
  span(mat, P, Q, y0, y1, t, { tile = 2, off = 0 } = {}) {
    const dx = Q[0] - P[0], dz = Q[1] - P[1], L = Math.hypot(dx, dz);
    if (L < 1e-3) return;
    const ux = dx / L, uz = dz / L;
    return this.box(mat, L, y1 - y0, t, (P[0] + Q[0]) / 2 - uz * off, (y0 + y1) / 2, (P[1] + Q[1]) / 2 + ux * off, { ry: Math.atan2(-dz, dx), tile });
  }
  /** Vertical prism from an xz polygon. */
  prism(mat, pts, y0, y1, { tile = 2, top = true, bottom = true, sides = true } = {}) {
    const g = prismGeometry(pts, y0, y1, tile, top, bottom, sides);
    if (g) this.add(mat, g);
  }
  build(parent, { cast = true, receive = true } = {}) {
    const meshes = [];
    for (const [mat, list] of this.parts) {
      const merged = mergeGeometries(list, false);
      if (!merged) { console.warn('merge failed', mat.name); continue; }
      merged.computeBoundingSphere();
      const mesh = new THREE.Mesh(merged, mat);
      mesh.castShadow = cast && !mat.transparent && !mat.userData.noShadow;
      mesh.receiveShadow = receive && !mat.userData.noReceive;
      mesh.matrixAutoUpdate = false; mesh.updateMatrix();
      mesh.name = mat.name || '';
      parent.add(mesh); meshes.push(mesh);
    }
    this.parts.clear();
    return meshes;
  }
}

function indexify(g) {
  const n = g.attributes.position.count;
  g.setIndex([...Array(n).keys()]);
  return g;
}

export function polygonArea(pts) {
  let a = 0;
  for (let i = 0; i < pts.length; i++) { const p = pts[i], q = pts[(i + 1) % pts.length]; a += p[0] * q[1] - q[0] * p[1]; }
  return a / 2;
}

export function prismGeometry(pts, y0, y1, tile = 2, top = true, bottom = true, sides = true) {
  if (pts.length < 3) return null;
  const pos = [], nor = [], uv = [], idx = [];
  const area = polygonArea(pts);
  const push = (x, y, z, nx, ny, nz, u, v) => { pos.push(x, y, z); nor.push(nx, ny, nz); uv.push(u, v); return pos.length / 3 - 1; };
  const tris = THREE.ShapeUtils.triangulateShape(pts.map(p => new THREE.Vector2(p[0], p[1])), []);
  const face = (y, up) => {
    const base = pos.length / 3;
    for (const p of pts) push(p[0], y, p[1], 0, up ? 1 : -1, 0, p[0] / tile, p[1] / tile);
    for (const [a, b, c] of tris) {
      // orient so the face normal points up (or down)
      const A = pts[a], B = pts[b], C = pts[c];
      const ny = (B[1] - A[1]) * (C[0] - A[0]) - (B[0] - A[0]) * (C[1] - A[1]);
      const ok = up ? ny > 0 : ny < 0;
      if (ok) idx.push(base + a, base + b, base + c); else idx.push(base + a, base + c, base + b);
    }
  };
  if (top) face(y1, true);
  if (bottom) face(y0, false);
  if (sides) {
    let along = 0;
    for (let i = 0; i < pts.length; i++) {
      const p = pts[i], q = pts[(i + 1) % pts.length];
      const dx = q[0] - p[0], dz = q[1] - p[1], L = Math.hypot(dx, dz);
      if (L < 1e-5) continue;
      let nx = dz / L, nz = -dx / L;
      if (area < 0) { nx = -nx; nz = -nz; }
      const a = push(p[0], y0, p[1], nx, 0, nz, along / tile, y0 / tile);
      const b = push(q[0], y0, q[1], nx, 0, nz, (along + L) / tile, y0 / tile);
      const c = push(q[0], y1, q[1], nx, 0, nz, (along + L) / tile, y1 / tile);
      const d = push(p[0], y1, p[1], nx, 0, nz, along / tile, y1 / tile);
      // winding so the triangle normal matches the outward normal
      const e1 = [q[0] - p[0], 0, q[1] - p[1]], e2 = [0, y1 - y0, 0];
      const n = [e1[1] * e2[2] - e1[2] * e2[1], e1[2] * e2[0] - e1[0] * e2[2], e1[0] * e2[1] - e1[1] * e2[0]];
      if (n[0] * nx + n[2] * nz > 0) idx.push(a, b, c, a, c, d); else idx.push(a, c, b, a, d, c);
      along += L;
    }
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  g.setAttribute('normal', new THREE.Float32BufferAttribute(nor, 3));
  g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2));
  g.setIndex(idx);
  return g;
}

/** Split a wall span [a0,a1]x[y0,y1] into solid rectangles around openings. */
export function wallRects(a0, a1, y0, y1, openings) {
  const xs = new Set([a0, a1]);
  for (const o of openings) if (o.a1 > a0 && o.a0 < a1) { xs.add(Math.max(a0, o.a0)); xs.add(Math.min(a1, o.a1)); }
  const cuts = [...xs].sort((p, q) => p - q);
  const rects = [];
  for (let i = 0; i < cuts.length - 1; i++) {
    const s0 = cuts[i], s1 = cuts[i + 1];
    if (s1 - s0 < 1e-4) continue;
    const mid = (s0 + s1) / 2;
    const holes = openings.filter(o => o.a0 < mid && o.a1 > mid)
      .map(o => [Math.max(y0, o.y0), Math.min(y1, o.y1)]).filter(h => h[1] > h[0]).sort((p, q) => p[0] - q[0]);
    let y = y0;
    for (const [h0, h1] of holes) { if (h0 > y) rects.push({ a0: s0, a1: s1, y0: y, y1: h0 }); y = Math.max(y, h1); }
    if (y < y1) rects.push({ a0: s0, a1: s1, y0: y, y1 });
  }
  return rects;
}

// ------------------------------------------------------------------ local frames
/** 2D frame on the ground: u along d, v along n. */
export class Frame {
  constructor(ox, oz, dx, dz, s = 1) {
    const L = Math.hypot(dx, dz);
    this.ox = ox; this.oz = oz; this.dx = dx / L; this.dz = dz / L;
    this.nx = -this.dz * s; this.nz = this.dx * s;
    this.ry = Math.atan2(-this.dz, this.dx);     // box rotation that aligns local x with d
  }
  p(u, v) { return [this.ox + u * this.dx + v * this.nx, this.oz + u * this.dz + v * this.nz]; }
  /** yaw (player/instance convention: facing = (-sin, -cos)) to face along a local direction (fu, fv). */
  yaw(fu, fv) { const fx = fu * this.dx + fv * this.nx, fz = fu * this.dz + fv * this.nz; return Math.atan2(-fx, -fz); }
  /** plane rotation (+z normal) facing local direction (fu,fv). */
  planeRy(fu, fv) { const fx = fu * this.dx + fv * this.nx, fz = fu * this.dz + fv * this.nz; return Math.atan2(fx, fz); }
  sub(u, v) { const [x, z] = this.p(u, v); const f = new Frame(x, z, this.dx, this.dz, 1); f.nx = this.nx; f.nz = this.nz; return f; }
}

/** A ground plan turned by a (as three.js turns about y) and moved to (ox, oz): P = a point of it in the world, D = a direction, back / turn = the way back. */
export function turnedPlan(ox, oz, a) {
  const c = Math.cos(a), s = Math.sin(a), P = (x, z) => [ox + x * c + z * s, oz - x * s + z * c], D = (x, z) => [x * c + z * s, -x * s + z * c], turn = (x, z) => [x * c - z * s, x * s + z * c];
  return { ox, oz, a, P, D, turn, back: (x, z) => turn(x - ox, z - oz), M: new THREE.Matrix4().makeRotationY(a).setPosition(ox, 0, oz), frame(f) { const [x, z] = P(f.ox, f.oz), g = new Frame(x, z, ...D(f.dx, f.dz)); [g.nx, g.nz] = D(f.nx, f.nz); return g; } };
}
export const rotY = (x, z, yaw) => [x * Math.cos(yaw) + z * Math.sin(yaw), -x * Math.sin(yaw) + z * Math.cos(yaw)];

// ------------------------------------------------------------------ collision
const CELL = 8;
export class Collision {
  constructor() { this.list = []; this.grid = new Map(); this.autoTop = false; }
  /** Oriented box: centre, half sizes along axis (ax,az) and its normal. */
  add(cx, cz, hx, hz, ax, az, minY, maxY) {
    if (this.T) { [cx, cz] = this.T.P(cx, cz); [ax, az] = this.T.D(ax, az); }      // (inside World.turned)
    const L = Math.hypot(ax, az) || 1; ax /= L; az /= L;
    const c = { cx, cz, hx, hz, ax, az, minY, maxY };
    // low solid things (tables, beds, planters...) get a standable top: the collider stops 0.1 m under the
    // surface so a player whose feet are near the top is not pushed sideways, and World adds a floor there.
    if (this.autoTop && maxY - minY >= 0.25 && maxY - minY <= 0.98) { c.top = maxY; c.maxY = maxY - 0.1; }
    const ex = Math.abs(ax) * hx + Math.abs(az) * hz, ez = Math.abs(az) * hx + Math.abs(ax) * hz;
    c.minX = cx - ex; c.maxX = cx + ex; c.minZ = cz - ez; c.maxZ = cz + ez;
    this.list.push(c);
    for (let gx = Math.floor(c.minX / CELL); gx <= Math.floor(c.maxX / CELL); gx++)
      for (let gz = Math.floor(c.minZ / CELL); gz <= Math.floor(c.maxZ / CELL); gz++) {
        const k = gx + ',' + gz; if (!this.grid.has(k)) this.grid.set(k, []); this.grid.get(k).push(c);
      }
    return c;
  }
  aabb(minX, maxX, minZ, maxZ, minY, maxY) { return this.add((minX + maxX) / 2, (minZ + maxZ) / 2, (maxX - minX) / 2, (maxZ - minZ) / 2, 1, 0, minY, maxY); }
  seg(P, Q, t, minY, maxY) {
    const dx = Q[0] - P[0], dz = Q[1] - P[1], L = Math.hypot(dx, dz);
    if (L < 1e-3) return;
    return this.add((P[0] + Q[0]) / 2, (P[1] + Q[1]) / 2, L / 2, t / 2, dx, dz, minY, maxY);
  }
  frameBox(f, u0, u1, v0, v1, minY, maxY) {
    const [cx, cz] = f.p((u0 + u1) / 2, (v0 + v1) / 2);
    return this.add(cx, cz, Math.abs(u1 - u0) / 2, Math.abs(v1 - v0) / 2, f.dx, f.dz, minY, maxY);
  }
  /** Take colliders out again (a part of the map that was unloaded). */
  removeAll(cs) {
    const dead = new Set(cs); if (!dead.size) return;
    this.list = this.list.filter(c => !dead.has(c));
    const keys = new Set();
    for (const c of dead) for (let gx = Math.floor(c.minX / CELL); gx <= Math.floor(c.maxX / CELL); gx++) for (let gz = Math.floor(c.minZ / CELL); gz <= Math.floor(c.maxZ / CELL); gz++) keys.add(gx + ',' + gz);
    for (const k of keys) { const l = this.grid.get(k); if (!l) continue; const n = l.filter(c => !dead.has(c)); if (n.length) this.grid.set(k, n); else this.grid.delete(k); }
  }
  near(x, z) { return this.grid.get(Math.floor(x / CELL) + ',' + Math.floor(z / CELL)) || EMPTY; }
  /** Push a circle out of all boxes overlapping the vertical span [y0,y1]. veh: only the boxes that are there for vehicles alone (c.veh); without it these do not count. */
  resolve(pos, r, y0, y1, veh = false) {
    for (let it = 0; it < 3; it++) {
      let moved = false;
      const seen = new Set();
      for (const dxg of [-1, 0, 1]) for (const dzg of [-1, 0, 1]) {
        for (const c of this.near(pos.x + dxg * r, pos.z + dzg * r)) {
          if (seen.has(c)) continue; seen.add(c);
          if (c.maxY <= y0 || c.minY >= y1 || !!c.veh !== veh) continue;
          if (pos.x < c.minX - r || pos.x > c.maxX + r || pos.z < c.minZ - r || pos.z > c.maxZ + r) continue;
          const rx = pos.x - c.cx, rz = pos.z - c.cz;
          const lx = rx * c.ax + rz * c.az, lz = -rx * c.az + rz * c.ax;
          const qx = Math.max(-c.hx, Math.min(lx, c.hx)), qz = Math.max(-c.hz, Math.min(lz, c.hz));
          let px = lx - qx, pz = lz - qz;
          const d2 = px * px + pz * pz;
          if (d2 >= r * r) continue;
          let mx, mz;
          if (d2 > 1e-9) { const d = Math.sqrt(d2), k = (r - d) / d; mx = px * k; mz = pz * k; }
          else {
            const pens = [[c.hx - lx + r, 1, 0], [lx + c.hx + r, -1, 0], [c.hz - lz + r, 0, 1], [lz + c.hz + r, 0, -1]].sort((a, b) => a[0] - b[0]);
            mx = pens[0][1] * pens[0][0]; mz = pens[0][2] * pens[0][0];
          }
          pos.x += mx * c.ax - mz * c.az; pos.z += mx * c.az + mz * c.ax;
          moved = true;
        }
      }
      if (!moved) break;
    }
  }
  pointBlocked(x, y, z, pad = 0.1) {
    for (const c of this.near(x, z)) {
      if (y < c.minY || y > c.maxY || c.veh) continue;
      const rx = x - c.cx, rz = z - c.cz;
      const lx = rx * c.ax + rz * c.az, lz = -rx * c.az + rz * c.ax;
      if (Math.abs(lx) < c.hx + pad && Math.abs(lz) < c.hz + pad) return true;
    }
    return false;
  }
}
const EMPTY = [];

// ------------------------------------------------------------------ walkable floors
export function pointInPoly(x, z, pts) {
  let inside = false;
  for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
    const [xi, zi] = pts[i], [xj, zj] = pts[j];
    if ((zi > z) !== (zj > z) && x < ((xj - xi) * (z - zi)) / (zj - zi) + xi) inside = !inside;
  }
  return inside;
}

export class Floors {
  constructor() { this.items = []; this.grid = new Map(); }
  _insert(f, minX, maxX, minZ, maxZ) {
    f.minX = minX; f.maxX = maxX; f.minZ = minZ; f.maxZ = maxZ;
    this.items.push(f);
    for (let gx = Math.floor(minX / CELL); gx <= Math.floor(maxX / CELL); gx++)
      for (let gz = Math.floor(minZ / CELL); gz <= Math.floor(maxZ / CELL); gz++) {
        const k = gx + ',' + gz; if (!this.grid.has(k)) this.grid.set(k, []); this.grid.get(k).push(f);
      }
  }
  poly(pts, y) {
    if (this.T) pts = pts.map(p => this.T.P(p[0], p[1]));
    const xs = pts.map(p => p[0]), zs = pts.map(p => p[1]);
    this._insert({ type: 'poly', pts, y }, Math.min(...xs), Math.max(...xs), Math.min(...zs), Math.max(...zs));
  }
  /** Ramp in a frame: height goes from y0 at v0 to y1 at v1. */
  ramp(f, u0, u1, v0, v1, y0, y1) {
    if (this.T) f = this.T.frame(f);
    const pts = [f.p(u0, v0), f.p(u1, v0), f.p(u1, v1), f.p(u0, v1)];
    const xs = pts.map(p => p[0]), zs = pts.map(p => p[1]);
    this._insert({ type: 'ramp', f, u0: Math.min(u0, u1), u1: Math.max(u0, u1), v0, v1, y0, y1 }, Math.min(...xs), Math.max(...xs), Math.min(...zs), Math.max(...zs));
  }
  ring(cx, cz, r0, r1, a0, a1, y) {
    this._insert({ type: 'ring', cx, cz, r0, r1, a0, a1, y }, cx - r1, cx + r1, cz - r1, cz + r1);
  }
  /** Flat top of an oriented collider box (see Collision.autoTop). */
  obox(c, y) { this._insert({ type: 'obox', c, y }, c.minX, c.maxX, c.minZ, c.maxZ); }
  /** Grassy mound: squashed hemisphere of radius r, height h (walkable slope). */
  mound(cx, cz, r, h, y0 = 0) {
    if (this.T) [cx, cz] = this.T.P(cx, cz);
    this._insert({ type: 'mound', cx, cz, r, h, y0 }, cx - r, cx + r, cz - r, cz + r);
  }
  heightAt(x, z, fromY = 99) {
    let h = this.land ? this.land(x, z) : 0;      // land (dike.js): how high the ground itself lies there; there is nothing under it, so fromY does not matter
    const list = this.grid.get(Math.floor(x / CELL) + ',' + Math.floor(z / CELL));
    if (!list) return h;
    for (const f of list) {
      if (x < f.minX || x > f.maxX || z < f.minZ || z > f.maxZ) continue;
      let y = null;
      if (f.type === 'poly') { if (f.y <= fromY + 0.45 && pointInPoly(x, z, f.pts)) y = f.y; }
      else if (f.type === 'obox') {
        if (f.y <= fromY + 0.45) { const c = f.c, rx = x - c.cx, rz = z - c.cz; if (Math.abs(rx * c.ax + rz * c.az) <= c.hx && Math.abs(-rx * c.az + rz * c.ax) <= c.hz) y = f.y; }
      } else if (f.type === 'ramp') {
        const rx = x - f.f.ox, rz = z - f.f.oz;
        const u = rx * f.f.dx + rz * f.f.dz, v = rx * f.f.nx + rz * f.f.nz;
        const vmin = Math.min(f.v0, f.v1), vmax = Math.max(f.v0, f.v1);
        if (u >= f.u0 && u <= f.u1 && v >= vmin && v <= vmax) {
          const t = (v - f.v0) / (f.v1 - f.v0);
          const yy = f.y0 + (f.y1 - f.y0) * t;
          if (yy <= fromY + 0.45) y = yy;
        }
      } else if (f.type === 'ring') {
        const dx = x - f.cx, dz = z - f.cz, r = Math.hypot(dx, dz);
        if (r >= f.r0 && r <= f.r1 && f.y <= fromY + 0.45) {
          let a = Math.atan2(dz, dx);
          if (a < f.a0) a += Math.PI * 2;
          if (a <= f.a1) y = f.y;
        }
      } else if (f.type === 'mound') {
        const d2 = (x - f.cx) ** 2 + (z - f.cz) ** 2;
        if (d2 < f.r * f.r) { const yy = f.y0 + f.h * Math.sqrt(1 - d2 / (f.r * f.r)); if (yy <= fromY + 0.45) y = yy; }
      }
      if (y !== null && y > h) h = y;
    }
    return h;
  }
}

// ------------------------------------------------------------------ instanced furniture
export class Instancer {
  constructor() { this.protos = new Map(); }
  define(name, fn, { shadow = true } = {}) {
    const b = new Builder();
    fn(b);
    const parts = [];
    for (const [mat, list] of b.parts) parts.push({ mat, geo: mergeGeometries(list, false) });
    this.protos.set(name, { parts, mats: [], shadow });
  }
  place(name, x, y, z, yaw = 0, s = 1) {
    const p = this.protos.get(name);
    if (!p) throw new Error('unknown prototype ' + name);
    p.mats.push(new THREE.Matrix4().compose(new V3(x, y, z), new THREE.Quaternion().setFromAxisAngle(new V3(0, 1, 0), yaw), new V3(s, s, s)));
  }
  build(parent) {
    const out = {};
    for (const [name, p] of this.protos) {
      if (!p.mats.length) continue;
      out[name] = [];
      for (const part of p.parts) {
        const im = new THREE.InstancedMesh(part.geo, part.mat, p.mats.length);
        p.mats.forEach((m, i) => im.setMatrixAt(i, m));
        im.castShadow = p.shadow && !part.mat.transparent && !part.mat.userData.noShadow;
        im.receiveShadow = true;
        im.computeBoundingSphere();
        parent.add(im);
        out[name].push(im);
      }
      p.mats = [];
    }
    return out;
  }
}
