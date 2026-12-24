// Vehicles near and far. Every vehicle is described once, as a Kit of coloured pieces (traffic.js, cars.js, bikes.js, boats.js). From
// the kit come three shapes: near = everything; middle = the same thinned out, without what is small; far = one low shape on its wheels.
// The traffic is drawn as instances of these shapes (Fleet); a vehicle that stands or drives alone – a player's, a parked one, the
// police – is a Rig. Both choose the shape by the distance from the camera while the renderer walks through the scene: three.js calls
// update(camera) on every object marked isLOD just before it looks at the children, so nobody has to call anything per frame.
import * as THREE from 'three';
import { loft, sectionXY, tube as pipe } from './shapes.js';

/** Distances from the camera in metres: near shape, middle shape, far shape; beyond that nothing is drawn. k = quality (setVehicleQuality). */
export const LOD = { near: 22, mid: 60, far: 260, back: 1.1, shadow: 45, k: 1 };
export function setVehicleQuality(q) { LOD.k = q === 'low' ? 0.7 : q === 'high' || q === 'ultra' ? 1.4 : 1; }
/** 0 near, 1 middle, 2 far, 3 not drawn. Going away a shape is kept 10 % longer, so that nothing flickers at the border. */
export function levelOf(d, was = 3) {
  const a = LOD.near * LOD.k, b = LOD.mid * LOD.k, c = LOD.far * LOD.k, n = d < a ? 0 : d < b ? 1 : d < c ? 2 : 3;
  return n > was && d < (was === 0 ? a : was === 1 ? b : c) * LOD.back ? was : n;
}

// ------------------------------------------------------------------ pieces: like shapes.js, but with only as many corners as the size needs
/** Corners of a circle of radius r that stays within 2 mm of a true one. */
const fit = (r, lo, hi) => Math.max(lo, Math.min(hi, Math.ceil(50 * Math.sqrt(r))));
/** half = -1 / 1: only the half that looks to -z / +z (lamps: the rest of them is inside the body). */
export const ball = (rx, ry = rx, rz = rx, w = 24, h = 14, half = 0) => { const n = fit(Math.sqrt(rx * rz), 6, w); return new THREE.SphereGeometry(1, half ? Math.ceil(n / 2) + 1 : n, Math.min(h, Math.ceil(fit(Math.sqrt(ry * Math.max(rx, rz)), 6, 24) / 2) + 1), half < 0 ? Math.PI : 0, half ? Math.PI : Math.PI * 2).scale(rx, ry, rz); };
/** Flat rectangle that looks to +z. */
export const quad = (w, h) => new THREE.PlaneGeometry(w, h);
/** Flat plate with a round outline that looks to +z: n = 2 an ellipse, more = squarer. */
export const disc = (w, h, n = 2, k = 12) => { const g = new THREE.CircleGeometry(1, k), P = g.attributes.position, r = (v) => (Math.sign(v) * Math.abs(v) ** (2 / n)) / 2; for (let i = 0; i < P.count; i++) P.setXY(i, r(P.getX(i)) * w, r(P.getY(i)) * h); return g; };
/** Flat band of width w from a to b that looks away from the upright axis through [x, z], raised by out. */
export function strip(a, b, w, [x, z], out = 0) {
  const A = new THREE.Vector3(...a), B = new THREE.Vector3(...b), n = new THREE.Vector3(a[0] - x, 0, a[2] - z).normalize(), t = B.clone().sub(A).normalize(), s = t.clone().cross(n).normalize(); n.crossVectors(s, t); const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute([[A, -1], [A, 1], [B, 1], [B, -1]].flatMap(([p, k]) => p.clone().addScaledVector(s, (k * w) / 2).addScaledVector(n, out).toArray()), 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute([n, n, n, n].flatMap(q => q.toArray()), 3)); g.setIndex([0, 1, 2, 0, 2, 3]); return g;
}
export const tube = (pts, r, { seg = 24, sides = 12, flat = 1 } = {}) => pipe(pts, r, { seg: Math.min(seg, (pts.length - 1) * 5), sides: Math.min(sides, fit(typeof r === 'function' ? Math.max(r(0), r(0.5), r(1)) : r, 4, 14)), flat });
/** Profile [[x, radius], …] turned about the x axis. */
export function lathe(pts, n) {
  const pos = [], idx = []; for (const [x, r] of pts) for (let i = 0; i < n; i++) { const a = (i / n) * Math.PI * 2; pos.push(x, Math.cos(a) * r, Math.sin(a) * r); }
  for (let j = 0; j + 1 < pts.length; j++) for (let i = 0; i < n; i++) { const a = j * n + i, b = j * n + (i + 1) % n; if (pts[j + 1][1] > 0) idx.push(a, b + n, a + n); if (pts[j][1] > 0) idx.push(a, b, b + n); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setIndex(idx); g.computeVertexNormals(); return g;
}
/** Box with bevelled edges: 24 corners, each with the normal of its own flat side, so that the bevel shades like a rounded edge. n: with a round outline of k corners instead, like roundBox of shapes.js (8 k triangles instead of 44). */
export function roundBox(w, h, d, n = 0, k = 16) {
  if (n) return loft([[-0.5, 0.86], [-0.43, 1], [0.43, 1], [0.5, 0.86]].map(([t, q]) => sectionXY((w / 2) * q, (-h / 2) * q, (h / 2) * q, t * d, n, k))); const e = Math.min(Math.min(w, h, d) * 0.2, 0.03); if (e < 0.004) return new THREE.BoxGeometry(w, h, d);
  const H = [w / 2, h / 2, d / 2], pos = [], nor = [], idx = [], S = [-1, 1], id = (s, a) => ((s[0] > 0 ? 1 : 0) + (s[1] > 0 ? 2 : 0) + (s[2] > 0 ? 4 : 0)) * 3 + a;
  for (const z of S) for (const y of S) for (const x of S) for (let a = 0; a < 3; a++) { const s = [x, y, z]; for (let i = 0; i < 3; i++) { pos.push(s[i] * (H[i] - (i === a ? 0 : e))); nor.push(i === a ? s[i] : 0); } }
  const at = (i) => new THREE.Vector3(pos[i * 3], pos[i * 3 + 1], pos[i * 3 + 2]), face = (...q) => { const [A, B, C] = q.map(at), out = B.clone().sub(A).cross(C.clone().sub(A)).dot(A.clone().add(B).add(C)) > 0; for (let i = 1; i + 1 < q.length; i++) idx.push(q[0], q[out ? i : i + 1], q[out ? i + 1 : i]); };
  for (let a = 0; a < 3; a++) { const i = (a + 1) % 3, j = (a + 2) % 3, c = (x, y, z) => { const s = []; s[a] = x; s[i] = y; s[j] = z; return s; }; for (const s of S) { face(...[[-1, -1], [1, -1], [1, 1], [-1, 1]].map(([u, v]) => id(c(s, u, v), a))); for (const t of S) face(id(c(-1, s, t), i), id(c(1, s, t), i), id(c(1, s, t), j), id(c(-1, s, t), j)); } }
  for (const x of S) for (const y of S) for (const z of S) face(id([x, y, z], 0), id([x, y, z], 1), id([x, y, z], 2));
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(nor, 3)); g.setIndex(idx); return g;
}

// ------------------------------------------------------------------ one material for everything that is not transparent
// Gloss, metal and glow belong to the piece and are looked up in two strips of 16 pixels; uv = (finish, number of the tint).
const FINISH = { paint: [0.28, 0.35, 0], scoot: [0.25, 0.25, 0], bus: [0.35, 0.2, 0], sport: [0.22, 0.4, 0], coat: [0.2, 0.5, 0], parts: [0.55, 0.1, 0], trim: [0.5, 0.15, 0], metal: [0.4, 0.45, 0], rubber: [0.9, 0, 0], cloth: [0.85, 0, 0], wood: [0.7, 0, 0], gloss: [0.42, 0, 0], lamp: [0.2, 0, 0.03], light: [0.18, 0, 0.06], glass: [0.1, 0.5, 0] };
const KEYS = Object.keys(FINISH), finishU = (f) => (KEYS.indexOf(f) + 0.5) / 16, GLASS_U = finishU('glass'), LAMPS = [finishU('lamp'), finishU('light')];
const table = (f) => { const a = new Uint8Array(64); for (let i = 0; i < 16; i++) { const v = f(FINISH[KEYS[i]] || [1, 0, 0]); for (let j = 0; j < 3; j++) a[i * 4 + j] = Math.round(v[j] * 255); a[i * 4 + 3] = 255; } const t = new THREE.DataTexture(a, 16, 1); t.needsUpdate = true; return t; };
const GLOSS = table(([r, m]) => [0, r, m]), GLOW = table(([, , e]) => [e, e, e]), OPT = { vertexColors: true, roughness: 1, metalness: 1, roughnessMap: GLOSS, metalnessMap: GLOSS, emissive: 0xffffff, emissiveMap: GLOW };
export const SKIN = new THREE.MeshStandardMaterial({ ...OPT, name: 'vehicle' });
export const MANY = SKIN.clone();      // the same for instances: whenever one material goes from single meshes to instances and back, three.js looks for its program again
export const SKIN2 = new THREE.MeshStandardMaterial({ ...OPT, name: 'vehicle2', side: THREE.DoubleSide });      // for shells one can look into
export const SHELL = new THREE.MeshStandardMaterial({ ...OPT, name: 'vehicleShell', shadowSide: THREE.DoubleSide });      // a hollow body still shades its inside
// Lamps at night (headlights.js): what is driven has twins of these materials, whose white and red lamps shine as LAMPS_ON says; indicators and the blue light stay as they are. The programs are the same from the start, only that one number differs.
export const LAMPS_ON = { value: 0 }; const OFF = { value: 0 }, TWINS = new Map(), LIT = (on) => (sh) => {
  sh.uniforms.lampOn = on; sh.fragmentShader = sh.fragmentShader.replace('#include <common>', '#include <common>\nuniform float lampOn;').replace('#include <emissivemap_fragment>', `#include <emissivemap_fragment>
 if ( lampOn > 0.0 && ( ${LAMPS.map(u => `abs( vEmissiveMapUv.x - ${u.toFixed(5)} ) < 0.01`).join(' || ')} ) ) totalEmissiveRadiance += vColor.rgb * lampOn * ( min( vColor.r, vColor.b ) > 0.15 ? 1.0 : ( vColor.g < 0.05 && vColor.r > 0.1 ? 1.6 : 0.0 ) );`);
};
for (const m of [SKIN, MANY, SKIN2, SHELL]) { const t = m.clone(); t.name = m.name + 'Lit'; TWINS.set(m, t); for (const [q, on] of [[m, OFF], [t, LAMPS_ON]]) { q.onBeforeCompile = LIT(on); q.customProgramCacheKey = () => 'vehicleLamps'; } }
const spots = new WeakMap();
/** Where the lamps of a near shape are: { head: [[x, y, z], …], tail: [[x, y, z], …] }, one on each side, or one in the middle when it is narrow. */
export function lampsOf(g) {
  let S = spots.get(g); if (S) return S; spots.set(g, S = { head: [], tail: [] }); const P = g.attributes.position, U = g.attributes.uv, K = g.attributes.color, all = { head: [], tail: [] }; if (!U || !K) return S;
  for (let i = 0; i < P.count; i++) { if (!LAMPS.some(u => Math.abs(U.getX(i) - u) < 0.01)) continue; const r = K.getX(i), q = K.getY(i), b = K.getZ(i), z = P.getZ(i); if (Math.min(r, b) > 0.15 ? z < 0 : false) all.head.push([P.getX(i), P.getY(i), z]); else if (q < 0.05 && r > 0.1 && z > 0) all.tail.push([P.getX(i), P.getY(i), z]); }
  for (const k in all) { const l = all[k], wide = l.some(p => Math.abs(p[0]) > 0.2); for (const part of wide ? [l.filter(p => p[0] < -0.05), l.filter(p => p[0] > 0.05)] : [l]) if (part.length) { const n = part.length, m = part.reduce((s, p) => [s[0] + p[0] / n, s[1] + p[1] / n, k === 'head' ? Math.min(s[2], p[2]) : Math.max(s[2], p[2])], [0, 0, 0]); if (!wide) m[0] = 0; S[k].push(m); } } return S;
}
/** The same for the traffic: one shape in many colours. Tint 1 = paint, 2 = shirt, 3 = helmet, 4 = the passenger's shirt. */
const FLEET = new THREE.MeshStandardMaterial({ ...OPT, name: 'fleet' });
FLEET.onBeforeCompile = (sh) => {
  LIT(LAMPS_ON)(sh);
  sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nattribute vec3 iTint1;\nattribute vec3 iTint2;\nattribute vec3 iTint3;\nattribute vec3 iTint4;')
    .replace('#include <color_vertex>', '#include <color_vertex>\n vColor.xyz *= uv.y < 0.5 ? vec3( 1.0 ) : uv.y < 1.5 ? iTint1 : uv.y < 2.5 ? iTint2 : uv.y < 3.5 ? iTint3 : iTint4;');
};
FLEET.customProgramCacheKey = () => 'fleet';

/** Collects the coloured pieces of a vehicle. */
const MX = new THREE.Matrix4(), QT = new THREE.Quaternion(), EU = new THREE.Euler(), ONE = new THREE.Vector3(1, 1, 1), VP = new THREE.Vector3(), CL = new THREE.Color(), O3 = [0, 0, 0];
export class Kit {
  constructor() { this.list = []; this.as(); }
  /** What the next pieces are: finish, tint (0 = just their colour) and in which shapes they appear: sum of 1 near, 2 middle, 4 far. Pieces for a low shape alone are plain already and are taken as they are. */
  as(finish = 'parts', tint = 0, on = 7) { this.u = finishU(finish); this.t = tint; this.on = on; return this; }
  /** hex = null: a shape that brings its own colours (another kit's geometry). */
  add(g, hex, pos = O3, rot = O3) {
    const P = g.attributes.position, N = g.attributes.normal, I = g.index?.array, to = new Int32Array(P.count).fill(-1), from = [], m = I ? I.length : P.count, idx = new Uint32Array(m); for (let i = 0; i < m; i++) { const v = I ? I[i] : i; if (to[v] < 0) { to[v] = from.length; from.push(v); } idx[i] = to[v]; }      // only the corners that are used
    const n = from.length, p = new Float32Array(n * 3), q = new Float32Array(n * 3), c = new Float32Array(n * 3), uv = new Float32Array(n * 2), e = MX.compose(VP.set(...pos), QT.setFromEuler(EU.set(...rot)), ONE).elements, lo = [1e9, 1e9, 1e9], hi = [-1e9, -1e9, -1e9]; if (hex !== null) CL.set(hex);
    for (let i = 0; i < n; i++) {
      const v = from[i]; let x = P.getX(v), y = P.getY(v), z = P.getZ(v); for (let j = 0; j < 3; j++) { const w = e[j] * x + e[4 + j] * y + e[8 + j] * z + e[12 + j]; p[i * 3 + j] = w; if (w < lo[j]) lo[j] = w; if (w > hi[j]) hi[j] = w; }
      x = N.getX(v); y = N.getY(v); z = N.getZ(v); for (let j = 0; j < 3; j++) q[i * 3 + j] = e[j] * x + e[4 + j] * y + e[8 + j] * z;
      if (hex === null) { const K = g.attributes.color, U = g.attributes.uv; c[i * 3] = K.getX(v); c[i * 3 + 1] = K.getY(v); c[i * 3 + 2] = K.getZ(v); uv[i * 2] = U.getX(v); uv[i * 2 + 1] = U.getY(v); } else { c[i * 3] = CL.r; c[i * 3 + 1] = CL.g; c[i * 3 + 2] = CL.b; uv[i * 2] = this.u; uv[i * 2 + 1] = this.t; }
    }
    this.list.push({ p, q, c, uv, idx, n, on: this.on, size: Math.max(hi[0] - lo[0], hi[1] - lo[1], hi[2] - lo[2]) }); return this;
  }
  /** the same piece on the left and on the right */
  pair(g, hex, pos, rot = O3) { this.add(g, hex, pos, rot); return this.add(g, hex, [-pos[0], pos[1], pos[2]], [rot[0], -rot[1], -rot[2]]); }
  /** a piece given in the vehicle's own coordinates, and its mirror image on the other side */
  both(g, hex) { this.add(g, hex); const m = g.clone(), I = m.index.array; for (const k of ['position', 'normal']) { const a = m.attributes[k].array; for (let i = 0; i < a.length; i += 3) a[i] = -a[i]; } for (let i = 0; i < I.length; i += 3) { const t = I[i + 1]; I[i + 1] = I[i + 2]; I[i + 2] = t; } return this.add(m, hex); }
  with(kit) { this.list.push(...kit.list); return this; }
  /** All pieces of one shape in one geometry (lv 0 near, 1 middle, 2 far); min: without pieces smaller than this; own: true = only what was made for the low shapes (not in the near one), false = only the others. */
  geometry({ lv = 0, min = 0, own } = {}) {
    const L = this.list.filter(o => o.on & (1 << lv) && (own === undefined || own === !(o.on & 1)) && (o.size >= min || own)); let n = 0, m = 0; for (const o of L) { n += o.n; m += o.idx.length; }
    const p = new Float32Array(n * 3), q = new Float32Array(n * 3), c = new Float32Array(n * 3), uv = new Float32Array(n * 2), idx = n > 65535 ? new Uint32Array(m) : new Uint16Array(m); let a = 0, b = 0;
    for (const o of L) { p.set(o.p, a * 3); q.set(o.q, a * 3); c.set(o.c, a * 3); uv.set(o.uv, a * 2); for (const i of o.idx) idx[b++] = i + a; a += o.n; }
    return geo(p, q, c, uv, idx);
  }
}
function geo(p, q, c, uv, idx) { const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(p, 3)); g.setAttribute('normal', new THREE.BufferAttribute(q, 3)); g.setAttribute('color', new THREE.BufferAttribute(c, 3)); g.setAttribute('uv', new THREE.BufferAttribute(uv, 2)); g.setIndex(new THREE.BufferAttribute(idx, 1)); return g; }
/** A shape in other colours: hex for every tint number, baked in. Everything else is shared with the original. */
export function dyed(g, tints) {
  const U = g.attributes.uv, a = g.attributes.color.array.slice(), uv = U.array.slice(), T = tints.map(h => (h === undefined ? null : new THREE.Color(h)));
  for (let i = 0; i < U.count; i++) { const t = T[Math.round(uv[i * 2 + 1])]; if (t) { a[i * 3] *= t.r; a[i * 3 + 1] *= t.g; a[i * 3 + 2] *= t.b; uv[i * 2 + 1] = 0; } }
  const r = geo(g.attributes.position.array, g.attributes.normal.array, a, uv, g.index.array); r.setAttribute('position', g.attributes.position); r.setAttribute('normal', g.attributes.normal); r.setIndex(g.index); r.userData = g.userData; r.setDrawRange(g.drawRange.start, g.drawRange.count); return r;
}

// ------------------------------------------------------------------ thinning out
const VIEWS = [[-0.9, 3], [0, 7], [0.5, 6], [1.1, 3]];      // pictures: height of the eye as an angle, how many around
/** One number for a place, exact to 1 / k of a metre. */
const place = (x, y, z, k) => (Math.round(x * k) + 65536) * 17179869184 + (Math.round(y * k) + 65536) * 131072 + Math.round(z * k) + 65536;
/**
 * Without the triangles that nobody can see from outside – arms in sleeves, hair under a helmet, the backs of lamps. Some small pictures
 * from all around (three of them from below: the underside casts the shadow); what shows in one of them stays, and so do its neighbours.
 */
export function bare(g, px = 176, views = VIEWS) {
  const P = g.attributes.position.array, I = g.index.array, n = P.length / 3, F = I.length / 3, X = new Float32Array(n), Y = new Float32Array(n), D = new Float32Array(n), z = new Float32Array(px * px), who = new Int32Array(px * px), see = new Uint8Array(F);
  for (const [up, count] of views) for (let i = 0; i < count; i++) {
    const a = ((i + 0.25 + up * 0.4) / count) * Math.PI * 2, sa = Math.sin(a), ca = Math.cos(a), su = Math.sin(up), cu = Math.cos(up); let x0 = 1e9, x1 = -1e9, y0 = 1e9, y1 = -1e9;
    for (let v = 0; v < n; v++) { const x = P[v * 3], y = P[v * 3 + 1], q = P[v * 3 + 2], h = x * sa + q * ca, X1 = x * ca - q * sa, Y1 = y * cu - h * su; X[v] = X1; Y[v] = Y1; D[v] = h * cu + y * su; if (X1 < x0) x0 = X1; if (X1 > x1) x1 = X1; if (Y1 < y0) y0 = Y1; if (Y1 > y1) y1 = Y1; }
    const k = (px - 2) / Math.max(x1 - x0, y1 - y0); for (let v = 0; v < n; v++) { X[v] = (X[v] - x0) * k + 0.5; Y[v] = (Y[v] - y0) * k + 0.5; } z.fill(-1e9); who.fill(-1);
    for (let f = 0; f < F; f++) {
      const A = I[f * 3], B = I[f * 3 + 1], C = I[f * 3 + 2], ax = X[A], ay = Y[A], ux = X[B] - ax, uy = Y[B] - ay, vx = X[C] - ax, vy = Y[C] - ay, ar = ux * vy - vx * uy; if (ar <= 1e-6) continue;
      const xa = Math.max(0, Math.ceil(Math.min(ax, ax + ux, ax + vx))), xb = Math.min(px - 1, Math.floor(Math.max(ax, ax + ux, ax + vx))), ya = Math.max(0, Math.ceil(Math.min(ay, ay + uy, ay + vy))), yb = Math.min(px - 1, Math.floor(Math.max(ay, ay + uy, ay + vy))), dA = D[A], du = (D[B] - dA) / ar, dv = (D[C] - dA) / ar;
      for (let y = ya; y <= yb; y++) for (let x = xa; x <= xb; x++) { const s = (x - ax) * vy - vx * (y - ay), t = ux * (y - ay) - (x - ax) * uy; if (s < 0 || t < 0 || s + t > ar) continue; const d = dA + s * du + t * dv, j = y * px + x; if (d > z[j]) { z[j] = d; who[j] = f; } }
    }
    for (let j = 0; j < who.length; j++) if (who[j] >= 0) see[who[j]] = 1;
  }
  const at = new Map(), id = new Int32Array(n), near = new Uint8Array(n); for (let v = 0; v < n; v++) { const key = place(P[v * 3], P[v * 3 + 1], P[v * 3 + 2], 2e3); let c = at.get(key); if (c === undefined) at.set(key, c = at.size); id[v] = c; }
  for (let f = 0; f < F; f++) if (see[f]) for (let k = 0; k < 3; k++) near[id[I[f * 3 + k]]] = 1; const idx = []; for (let f = 0; f < F; f++) if (see[f] || near[id[I[f * 3]]] || near[id[I[f * 3 + 1]]] || near[id[I[f * 3 + 2]]]) idx.push(I[f * 3], I[f * 3 + 1], I[f * 3 + 2]);
  const r = geo(P, g.attributes.normal.array, g.attributes.color.array, g.attributes.uv.array, n > 65535 ? new Uint32Array(idx) : new Uint16Array(idx)); return r;
}
/**
 * The same surface with fewer triangles, one geometry for each of the falling numbers in want: the edge whose loss changes the shape
 * least is folded up again and again (error quadrics after Garland and Heckbert). Small and flat things go first, outlines last. The
 * corners that are left remember the normals of the original, so that light and reflections change little with the shape.
 */
export function thin(g, want, { crease = 0.55, lamps = 6 } = {}) {
  const P = g.attributes.position, R = g.attributes.normal, K = g.attributes.color, U = g.attributes.uv, X = g.index, F = X.count / 3, p0 = [], head = [], tail = [], next = new Int32Array(P.count).fill(-2), of = new Int32Array(P.count), tri = new Int32Array(F * 3), skin = new Int32Array(F), at = new Map(), looks = []; let live = 0, s = -1;
  for (let f = 0; f < F; f++) {      // points at the same place become one, whatever piece they belong to
    const v = [0, 0, 0]; for (let k = 0; k < 3; k++) { const i = X.getX(f * 3 + k), x = P.getX(i), y = P.getY(i), z = P.getZ(i), key = place(x, y, z, 5e3); let c = at.get(key); if (c === undefined) { at.set(key, c = p0.length / 3); p0.push(x, y, z); head.push(-1); tail.push(-1); } v[k] = c; }
    if (v[0] === v[1] || v[1] === v[2] || v[0] === v[2]) continue;
    const i = X.getX(f * 3), a = K.getX(i), b = K.getY(i), c = K.getZ(i), u = U.getX(i), t = U.getY(i), same = (l) => l[0] === a && l[1] === b && l[2] === c && l[3] === u && l[4] === t; if (s < 0 || !same(looks[s])) { s = looks.findIndex(same); if (s < 0) s = looks.push([a, b, c, u, t]) - 1; }
    tri[live * 3] = v[0]; tri[live * 3 + 1] = v[1]; tri[live * 3 + 2] = v[2]; skin[live++] = s;
    for (let k = 0; k < 3; k++) { const j = X.getX(f * 3 + k), c = v[k]; if (next[j] !== -2) continue; next[j] = -1; of[j] = s; if (head[c] < 0) head[c] = j; else next[tail[c]] = j; tail[c] = j; }      // chain of the original corners at this point
  }
  const V = p0.length / 3, p = Float64Array.from(p0), Q = new Float64Array(V * 10), faces = Array.from({ length: V }, () => []), dead = new Uint8Array(live), stamp = new Int32Array(V), mark = new Int32Array(V), N = [0, 0, 0]; let left = live, turn = 0;
  const cross = (a, b, c) => { const ax = p[b * 3] - p[a * 3], ay = p[b * 3 + 1] - p[a * 3 + 1], az = p[b * 3 + 2] - p[a * 3 + 2], bx = p[c * 3] - p[a * 3], by = p[c * 3 + 1] - p[a * 3 + 1], bz = p[c * 3 + 2] - p[a * 3 + 2]; N[0] = ay * bz - az * by; N[1] = az * bx - ax * bz; N[2] = ax * by - ay * bx; return Math.hypot(N[0], N[1], N[2]); };
  const plane = (v, a, b, c, d, w) => { v *= 10; Q[v] += a * a * w; Q[v + 1] += a * b * w; Q[v + 2] += a * c * w; Q[v + 3] += a * d * w; Q[v + 4] += b * b * w; Q[v + 5] += b * c * w; Q[v + 6] += b * d * w; Q[v + 7] += c * c * w; Q[v + 8] += c * d * w; Q[v + 9] += d * d * w; };
  const edges = new Map(), weight = looks.map(l => (LAMPS.some(u => Math.abs(l[3] - u) < 0.01) ? lamps : 1));
  for (let f = 0; f < live; f++) {
    const a = tri[f * 3], b = tri[f * 3 + 1], c = tri[f * 3 + 2], l = cross(a, b, c); faces[a].push(f); faces[b].push(f); faces[c].push(f);
    if (l > 1e-12) { const x = N[0] / l, y = N[1] / l, z = N[2] / l, d = -(x * p[a * 3] + y * p[a * 3 + 1] + z * p[a * 3 + 2]), w = (l / 6) * weight[skin[f]]; plane(a, x, y, z, d, w); plane(b, x, y, z, d, w); plane(c, x, y, z, d, w); }
    for (const [i, j] of [[a, b], [b, c], [c, a]]) { const key = i < j ? i * V + j : j * V + i, e = edges.get(key); edges.set(key, e === undefined ? f : e >= 0 && skin[e] === skin[f] ? -1 : -2); }
  }
  for (const [key, e] of edges) {      // open rims and the line between two colours hold their place
    if (e === -1) continue; const i = Math.floor(key / V), j = key % V;
    for (const f of e >= 0 ? [e] : faces[i].filter(q => faces[j].includes(q))) { const l = cross(tri[f * 3], tri[f * 3 + 1], tri[f * 3 + 2]); if (l < 1e-12) continue; const nx = N[0] / l, ny = N[1] / l, nz = N[2] / l, ex = p[j * 3] - p[i * 3], ey = p[j * 3 + 1] - p[i * 3 + 1], ez = p[j * 3 + 2] - p[i * 3 + 2]; let x = ey * nz - ez * ny, y = ez * nx - ex * nz, z = ex * ny - ey * nx; const m = Math.hypot(x, y, z); if (!m) continue; x /= m; y /= m; z /= m; const d = -(x * p[i * 3] + y * p[i * 3 + 1] + z * p[i * 3 + 2]), w = m * m * (e >= 0 ? 1.5 : 0.7); plane(i, x, y, z, d, w); plane(j, x, y, z, d, w); }
  }
  // heap of edges, cheapest first; an entry is out of date when one of its ends has moved since
  let hc = new Float64Array(edges.size * 3 + 64), ha = new Int32Array(hc.length), hb = new Int32Array(hc.length), hs = new Int32Array(hc.length), size = 0;
  const wide = (A, C) => { const B = new C(A.length * 2); B.set(A); return B; };
  const push = (c, a, b, s) => { if (size === hc.length) { hc = wide(hc, Float64Array); ha = wide(ha, Int32Array); hb = wide(hb, Int32Array); hs = wide(hs, Int32Array); } let i = size++; while (i) { const q = (i - 1) >> 1; if (hc[q] <= c) break; hc[i] = hc[q]; ha[i] = ha[q]; hb[i] = hb[q]; hs[i] = hs[q]; i = q; } hc[i] = c; ha[i] = a; hb[i] = b; hs[i] = s; };
  const pop = () => { size--; const c = hc[size], a = ha[size], b = hb[size], s = hs[size]; let i = 0; for (;;) { let k = i * 2 + 1; if (k >= size) break; if (k + 1 < size && hc[k + 1] < hc[k]) k++; if (hc[k] >= c) break; hc[i] = hc[k]; ha[i] = ha[k]; hb[i] = hb[k]; hs[i] = hs[k]; i = k; } hc[i] = c; ha[i] = a; hb[i] = b; hs[i] = s; };
  const q = new Float64Array(10), O = [0, 0, 0], cost = (x, y, z) => q[0] * x * x + 2 * q[1] * x * y + 2 * q[2] * x * z + 2 * q[3] * x + q[4] * y * y + 2 * q[5] * y * z + 2 * q[6] * y + q[7] * z * z + 2 * q[8] * z + q[9];
  const best = (a, b) => {      // where the joined point goes: where the error is lowest, else the middle or one of the ends
    for (let i = 0; i < 10; i++) q[i] = Q[a * 10 + i] + Q[b * 10 + i];
    const ax = p[a * 3], ay = p[a * 3 + 1], az = p[a * 3 + 2], bx = p[b * 3], by = p[b * 3 + 1], bz = p[b * 3 + 2], mx = (ax + bx) / 2, my = (ay + by) / 2, mz = (az + bz) / 2, len = (ax - bx) ** 2 + (ay - by) ** 2 + (az - bz) ** 2;
    const c0 = q[4] * q[7] - q[5] * q[5], c1 = q[2] * q[5] - q[1] * q[7], c2 = q[1] * q[5] - q[2] * q[4], c3 = q[1] * q[2] - q[0] * q[5], det = q[0] * c0 + q[1] * c1 + q[2] * c2, tr = q[0] + q[4] + q[7]; let e = Infinity;
    if (det > 1e-7 * tr * tr * tr) { const x = -(c0 * q[3] + c1 * q[6] + c2 * q[8]) / det, y = -(c1 * q[3] + (q[0] * q[7] - q[2] * q[2]) * q[6] + c3 * q[8]) / det, z = -(c2 * q[3] + c3 * q[6] + (q[0] * q[4] - q[1] * q[1]) * q[8]) / det; if ((x - mx) ** 2 + (y - my) ** 2 + (z - mz) ** 2 < len * 1.5) { O[0] = x; O[1] = y; O[2] = z; e = cost(x, y, z); } }
    if (e === Infinity) for (const [x, y, z] of [[mx, my, mz], [ax, ay, az], [bx, by, bz]]) { const c = cost(x, y, z); if (c < e - 1e-15) { e = c; O[0] = x; O[1] = y; O[2] = z; } }
    return Math.max(0, e) + len * tr * 2e-6;
  };
  for (const key of edges.keys()) { const a = Math.floor(key / V), b = key % V; push(best(a, b), a, b, 0); }
  const folds = (v, o) => { for (const f of faces[v]) { if (dead[f]) continue; const a = tri[f * 3], b = tri[f * 3 + 1], c = tri[f * 3 + 2]; if (a === o || b === o || c === o) continue; const l0 = cross(a, b, c), x = N[0], y = N[1], z = N[2]; if (l0 < 1e-12) continue; const i = v * 3, sx = p[i], sy = p[i + 1], sz = p[i + 2]; p[i] = O[0]; p[i + 1] = O[1]; p[i + 2] = O[2]; const l1 = cross(a, b, c); p[i] = sx; p[i + 1] = sy; p[i + 2] = sz; if (x * N[0] + y * N[1] + z * N[2] < 0.15 * l0 * l1) return true; } return false; };
  const out = []; for (const goal of want) {
    while (left > goal && size) {
      const a = ha[0], b = hb[0], s = hs[0]; pop(); if (stamp[a] < 0 || stamp[b] < 0 || s !== stamp[a] + stamp[b]) continue;
      best(a, b); if (folds(a, b) || folds(b, a)) continue;
      p[a * 3] = O[0]; p[a * 3 + 1] = O[1]; p[a * 3 + 2] = O[2]; for (let i = 0; i < 10; i++) Q[a * 10 + i] += Q[b * 10 + i];
      const keep = []; for (const f of faces[a]) { if (dead[f]) continue; if (tri[f * 3] === b || tri[f * 3 + 1] === b || tri[f * 3 + 2] === b) { dead[f] = 1; left--; } else keep.push(f); }
      for (const f of faces[b]) { if (dead[f]) continue; for (let k = 0; k < 3; k++) if (tri[f * 3 + k] === b) tri[f * 3 + k] = a; keep.push(f); }
      for (let i = 0; i < keep.length; i++) for (let j = i + 1; j < keep.length; j++) {      // two faces on the same three points: a piece that has become a flake is dropped
        const f = keep[i], h = keep[j]; if (dead[f] || dead[h] || tri[f * 3] + tri[f * 3 + 1] + tri[f * 3 + 2] !== tri[h * 3] + tri[h * 3 + 1] + tri[h * 3 + 2]) continue; let same = 0; for (let k = 0; k < 3; k++) for (let m = 0; m < 3; m++) if (tri[f * 3 + k] === tri[h * 3 + m]) same++; if (same === 3) { dead[f] = dead[h] = 1; left -= 2; }
      }
      faces[a] = keep.filter(f => !dead[f]); faces[b] = []; stamp[b] = -1e9; stamp[a]++; if (head[b] >= 0) { if (head[a] < 0) head[a] = head[b]; else next[tail[a]] = head[b]; tail[a] = tail[b]; }
      turn++; mark[a] = turn; for (const f of faces[a]) for (let k = 0; k < 3; k++) { const c = tri[f * 3 + k]; if (mark[c] !== turn) { mark[c] = turn; push(best(a, c), a, c, stamp[a] + stamp[c]); } }
    }
    // write it out. Normals: the mean of the original ones that look the same way and of the faces that meet flatly here; panes have only the former: as flat as they are now they would flash as a whole in the sun
    const pos = [], nor = [], col = [], uv = [], idx = [], seen = new Map(), fn = new Float64Array(live * 3), fl = new Float64Array(live);
    for (let f = 0; f < live; f++) if (!dead[f]) { fl[f] = cross(tri[f * 3], tri[f * 3 + 1], tri[f * 3 + 2]); fn[f * 3] = N[0]; fn[f * 3 + 1] = N[1]; fn[f * 3 + 2] = N[2]; }
    for (let f = 0; f < live; f++) if (!dead[f] && fl[f] > 1e-12) for (let k = 0; k < 3; k++) {
      const v = tri[f * 3 + k]; let ax = 0, ay = 0, az = 0, bx = 0, by = 0, bz = 0;
      for (let i = head[v]; i >= 0; i = next[i]) if (of[i] === skin[f]) { const nx = R.getX(i), ny = R.getY(i), nz = R.getZ(i), c = (nx * fn[f * 3] + ny * fn[f * 3 + 1] + nz * fn[f * 3 + 2]) / fl[f]; if (c > 0.35) { ax += nx * c; ay += ny * c; az += nz * c; } }
      for (const h of faces[v]) if (!dead[h] && fn[f * 3] * fn[h * 3] + fn[f * 3 + 1] * fn[h * 3 + 1] + fn[f * 3 + 2] * fn[h * 3 + 2] > crease * fl[f] * fl[h]) { bx += fn[h * 3]; by += fn[h * 3 + 1]; bz += fn[h * 3 + 2]; }
      const la = Math.hypot(ax, ay, az), wa = la ? 1 / la : 0, wb = la && Math.abs(looks[skin[f]][3] - GLASS_U) < 0.01 ? 0 : 1 / (Math.hypot(bx, by, bz) || 1); let x = ax * wa + bx * wb, y = ay * wa + by * wb, z = az * wa + bz * wb;
      const l = Math.hypot(x, y, z) || 1; x /= l; y /= l; z /= l; const key = (((v * 512 + skin[f]) * 81 + Math.round(x * 40) + 40) * 81 + Math.round(y * 40) + 40) * 81 + Math.round(z * 40) + 40; let i = seen.get(key);
      if (i === undefined) { seen.set(key, i = pos.length / 3); pos.push(p[v * 3], p[v * 3 + 1], p[v * 3 + 2]); nor.push(x, y, z); const l5 = looks[skin[f]]; col.push(l5[0], l5[1], l5[2]); uv.push(l5[3], l5[4]); } idx.push(i);
    }
    out.push(geo(new Float32Array(pos), new Float32Array(nor), new Float32Array(col), new Float32Array(uv), pos.length > 196605 ? new Uint32Array(idx) : new Uint16Array(idx)));
  }
  return out;
}

/** Only the triangles for which keep(x, y, z of their middle, finish) holds. */
export function pick(g, keep) {
  const P = g.attributes.position, U = g.attributes.uv, I = g.index.array, k = new Kit(), idx = []; for (let i = 0; i < I.length; i += 3) { const [a, b, c] = [I[i], I[i + 1], I[i + 2]]; if (keep((P.getX(a) + P.getX(b) + P.getX(c)) / 3, (P.getY(a) + P.getY(b) + P.getY(c)) / 3, (P.getZ(a) + P.getZ(b) + P.getZ(c)) / 3, KEYS[Math.floor(U.getX(a) * 16)])) idx.push(a, b, c); }
  const r = g.clone(); r.setIndex(idx); return k.add(r, null).geometry();
}

// ------------------------------------------------------------------ wheels
/** Place of a wheel: radius, width, centre, spokes; one = shaped only on the outer side (nobody sees a car's wheel from within). */
export const wheel = (r, w, x, y, z, spokes = 5, one = true) => ({ r, w, x, y, z, spokes, one, flip: one && x < 0, rotation: { x: 0 } });
const wheels = {}, TYRE = 0x17171a, ALLOY = 0xc3c7cc, WELL = 0x2c2f33;
/** Wheel with its axle along x, at the origin. lv 0 near, 1 middle, 2 far. */
export function wheelShape({ r, w, spokes, one }, lv = 0) {
  const key = [r, w, spokes, one, lv].join(); if (wheels[key]) return wheels[key]; const k = new Kit();
  if (spokes > 20) {      // bicycle: thin tyre and rim, wire spokes that only show close by
    const ring = (R, q, sides, n) => new THREE.TorusGeometry(R, q, sides, n).rotateY(Math.PI / 2); k.as('rubber').add(ring(0.322, 0.018, lv ? 3 : 6, lv === 2 ? 9 : lv ? 16 : 28), 0x222222); if (lv < 2) k.as('metal').add(ring(0.302, 0.009, lv ? 3 : 4, lv ? 16 : 28), 0xb8bcc2);
    if (!lv) { for (let i = 0; i < spokes; i++) k.add(new THREE.CylinderGeometry(0.0016, 0.0016, 0.3, 3, 1, true).translate(i % 2 ? 0.02 : -0.02, 0.15, 0), 0xb8bcc2, O3, [(i * Math.PI * 2) / spokes, 0, 0]); k.add(lathe([[-0.035, 0], [-0.035, 0.018], [0.035, 0.018], [0.035, 0]], 8), 0xb8bcc2); } return (wheels[key] = k.geometry());
  }
  const th = w / 2, rim = r - Math.min(w * 0.75, r * 0.34), n = lv === 2 ? 8 : lv ? 12 : r > 0.4 ? 28 : 24, sides = one ? [0] : [0, Math.PI], add = (pts, hex) => { for (const ry of sides) k.add(lathe(pts, n), hex, O3, [0, ry, 0]); };
  // everything one sees of a rim lies in the outermost fifth of the wheel: further in is the dark plate that stands for the wheel arch
  k.as('rubber'); k.add(lathe(one ? (lv ? [[-th * 0.9, 0], [-th * 0.9, r], [th * 0.85, r]] : [[-th * 0.9, 0], [-th * 0.95, r * 0.93], [-th * 0.5, r], [th * 0.5, r]]) : lv ? [[-th * 0.85, r], [th * 0.85, r]] : [[-th * 0.5, r], [th * 0.5, r]], n), TYRE);
  add(lv ? [[th * 0.85, r], [th * 0.96, rim]] : [[th * 0.5, r], [th, r * 0.92], [th * 0.95, rim]], TYRE);
  if (lv === 2) { k.as('metal'); add([[th * 0.96, rim], [th * 0.9, 0]], 0x84888d); return (wheels[key] = k.geometry()); }
  k.as('metal'); if (!lv) add([[th * 0.96, rim], [th * 0.82, rim * 0.91]], ALLOY); k.as('parts'); add(lv ? [[th * 0.96, rim], [th * 0.8, 0]] : [[th * 0.82, rim * 0.95], [th * 0.8, 0]], lv ? 0x4a4d52 : WELL);
  // spokes: flat bars with sloping sides
  const pos = [], idx = [], a = (spokes > 6 ? 0.075 : 0.105) * rim, r0 = rim * 0.12, r1 = rim * (lv ? 0.98 : 0.94), x0 = th * 0.96, x1 = th * (lv ? 0.98 : 0.93), down = th * 0.14;
  for (let i = 0; i < spokes; i++) { const q = (i / spokes) * Math.PI * 2, c = Math.cos(q), s = Math.sin(q), b = pos.length / 3, P = (x, y, z) => pos.push(x, y * c - z * s, y * s + z * c); if (lv) { P(x0, r0, -a); P(x1, r1, -a); P(x1, r1, a); P(x0, r0, a); idx.push(b, b + 1, b + 2, b, b + 2, b + 3); } else { for (const [y, x, m] of [[r0, x0, 1.15], [r1, x1, 1]]) { P(x - down, y, -a * 1.25 * m); P(x, y, -a * m); P(x, y, a * m); P(x - down, y, a * 1.25 * m); } for (let j = 0; j < 3; j++) idx.push(b + j, b + j + 4, b + j + 5, b + j, b + j + 5, b + j + 1); } }
  const bars = new THREE.BufferGeometry(); bars.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); bars.setIndex(idx); bars.computeVertexNormals(); k.as('metal'); for (const ry of sides) k.add(bars, ALLOY, O3, [0, ry, 0]);
  if (!lv) for (const ry of sides) k.add(lathe([[th * 0.8, rim * 0.21], [th * 1.02, rim * 0.18], [th * 1.05, 0]], 10), ALLOY, O3, [0, ry, 0]);
  return (wheels[key] = k.geometry());
}
/** Writes the matrix of a wheel into a: vehicle at (x, z) turned by yaw (sine s, cosine c). */
function spin(a, i, w, ref, x, z, s, c) {
  const t = Math.sin(w.rotation.x), u = Math.cos(w.rotation.x), f = w.flip ? -1 : 1, k = w.r / ref.r, sx = (f * w.w) / ref.w, m = f * k;
  a[i] = c * sx; a[i + 1] = 0; a[i + 2] = -s * sx; a[i + 4] = s * t * k; a[i + 5] = u * k; a[i + 6] = c * t * k; a[i + 8] = s * u * m; a[i + 9] = -t * m; a[i + 10] = c * u * m; a[i + 12] = x + c * w.x + s * w.z; a[i + 13] = w.y; a[i + 14] = z - s * w.x + c * w.z; a[i + 15] = 1;
}

// ------------------------------------------------------------------ the shapes of one kind of vehicle
/** A kit thinned out to mid and to far triangles; pieces smaller than a (b for the far shape) are left out. Without the pieces that were made for the low shapes. */
export function low(kit, a, b, mid, far, crease) {
  const G = (lv, min) => kit.geometry({ lv, min, own: false }); if (kit.list.every(o => !(o.on & 1) || !(o.on & 2) === !(o.on & 4))) return thin(G(1, a), [mid, far], { crease });      // the same pieces: both in one go
  return [thin(G(1, a), [mid], { crease })[0], thin(G(2, b), [far], { crease })[0]];
}
/** The middle and the far shape of a kit: thinned out to so many triangles, on its wheels. shade: its windows cast a shadow as well. */
export function lower(kit, places, { mid = 1100, far = 260, crease, shade = false } = {}) {
  const [m, f] = low(kit, 0.05, 0.13, mid, far, crease); return { mid: midShape([[m], [kit.geometry({ lv: 1, own: true })]], places, shade), far: farShape([[f], [kit.geometry({ lv: 2, own: true })]], places) };
}
const onWheels = (k, places, lv) => { for (const w of places) k.add(wheelShape(w, lv), null, [w.x, w.y, w.z], [0, w.flip ? Math.PI : 0, 0]); return k; };
export function farShape(parts, places) { const k = new Kit(); for (const [g, pos] of parts) k.add(g, null, pos); return onWheels(k, places, 2).geometry(); }
/** Middle shape, laid out as windows | body | standing wheels: seen are the first two (its wheels turn, they are drawn apart), the shadow is cast by the last two. */
export function midShape(parts, places, glassShade = false) {
  const k = new Kit(); for (const [g, pos] of parts) k.add(g, null, pos); const n = k.list.reduce((s, o) => s + o.idx.length, 0), g = onWheels(k, places, 1).geometry(), I = g.index, U = g.attributes.uv, a = I.array.slice(0, n), front = [], rest = [];
  for (let i = 0; i < n; i += 3) (Math.abs(U.getX(a[i]) - GLASS_U) < 0.01 ? front : rest).push(a[i], a[i + 1], a[i + 2]); I.array.set(front, 0); I.array.set(rest, front.length);
  g.setDrawRange(0, n); g.userData = { draw: [0, n], cast: glassShade ? [0, I.count] : [front.length, I.count - front.length] }; return g;
}
/** Lets mesh cast its shadow with all of its instances and its shadow range, although it is drawn with fewer: n = () => [drawn, casting]. */
function shade(mesh, n) {
  mesh.onBeforeShadow = () => { const g = mesh.geometry, r = g.userData.cast; mesh.count = n()[1]; if (r) g.setDrawRange(r[0], r[1]); };
  mesh.onAfterShadow = () => { const g = mesh.geometry, r = g.userData.draw; mesh.count = n()[0]; if (r) g.setDrawRange(r[0], r[1]); };
}
/**
 * The shadow of instances that move: a twin of mesh with the same places, drawn into the shadow map alone; n = () => how many. three.js sends new places to the graphics card once per picture and takes
 * the shadow pass for part of the next one: a mesh that casts by itself would stand at its old places in every picture that keeps the last shadow map (graphics.js draws a new one only now and then).
 */
function caster(mesh, g, n) {
  const k = new THREE.InstancedMesh(g, mesh.material, 0); k.instanceMatrix = mesh.instanceMatrix; k.boundingSphere = mesh.boundingSphere; k.castShadow = true; k.visible = false; k.frustumCulled = mesh.frustumCulled; k.onBeforeShadow = () => { k.count = n(); }; k.onAfterShadow = () => { k.count = 0; }; return k;
}

// ------------------------------------------------------------------ a vehicle of its own
/**
 * near: [[geometry, material, renderOrder], …] for the near shape; mid, far: shapes from lower(); places: its wheels (wheel()), which
 * turn with places[i].rotation.x as if they were objects of their own. rider: [holder, near shape, middle and far shape without the
 * rider] – who hides the holder hides the rider at every distance. bulb: a lamp that is also seen from far away while it flashes.
 * moving: [near shape, middle shape, how many] in place of the wheels (oars): whoever moves them writes the matrices of rims.
 */
export class Rig extends THREE.Object3D {
  constructor({ near, mid, far, places = [], moving = null, skin = MANY, rider = null, bulb = null }) {
    super(); this.isLOD = true; this.autoUpdate = true; this.lv = 0; this.shapes = [mid, mid, far]; this.places = places; this.inner = [];
    const add = (g, m, order, to) => { const o = new THREE.Mesh(g, m); o.receiveShadow = !m.transparent; o.renderOrder = order; this.inner.push(o); to.add(o); };
    for (const [g, m, order = 0] of near) add(g, m, order, this); if (rider) { const [holder, man, ...alone] = rider; this.rider = holder; this.alone = [alone[0], ...alone]; add(man, SKIN, 0, holder); this.add(holder); } if (bulb) { this.bulb = bulb; this.add(bulb); }
    this.moving = moving; const w = this.rims = moving ? new THREE.InstancedMesh(moving[0], MANY, moving[2]) : places.length ? new THREE.InstancedMesh(wheelShape(places[0]), MANY, places.length) : null; if (w) { w.receiveShadow = true; w.boundingSphere = new THREE.Sphere(new THREE.Vector3(0, 0.4, 0), 4); this.add(w); if (moving) this.add(this.sweep = caster(w, w.geometry, () => moving[2])); } this.turn();
    // the middle or far shape; close by it is not drawn, but it still casts the shadow, so that this never changes
    const b = this.body = new THREE.InstancedMesh(mid, skin, 1); b.setMatrixAt(0, MX.identity()); b.count = 0; b.castShadow = b.receiveShadow = true; mid.computeBoundingSphere(); b.boundingSphere = mid.boundingSphere.clone(); shade(b, () => [this.lv ? 1 : 0, 1]); this.add(b);
    this.addEventListener('removed', () => { w?.dispose(); b.dispose(); });
  }
  get isRig() { return true; }
  /** Somebody drives it: from now on its lamps shine at night (a parked one is always another Rig). */
  lamps() { if (this.lit) return; this.lit = true; for (const o of [...this.inner, this.body]) o.material = TWINS.get(o.material) || o.material; }
  /** Its lamps as lampsOf() gives them. */
  get spots() { return (this.at ||= this.inner.map(o => lampsOf(o.geometry)).find(s => s.head.length) || { head: [], tail: [] }); }
  /** The wheels' matrices, when one of them has turned. */
  turn() { const a = this.rims?.instanceMatrix, P = this.places; if (P.every(w => w.was === w.rotation.x)) return; P.forEach((w, i) => { w.was = w.rotation.x; spin(a.array, i * 16, w, P[0], 0, 0, 0, 1); }); a.needsUpdate = true; }
  update(camera) {
    const e = this.matrixWorld.elements, c = camera.matrixWorld.elements, d = Math.hypot(e[12] - c[12], e[13] - c[13], e[14] - c[14]), lv = levelOf(d, this.lv), b = this.body, w = this.rims;
    if (lv !== this.lv) { this.lv = lv; for (const o of this.inner) o.visible = lv === 0; if (w) { w.visible = lv < 2; if (lv < 2) w.geometry = this.moving ? this.moving[lv] : wheelShape(this.places[0], lv); } b.visible = lv < 3; b.count = lv ? 1 : 0; }
    const g = (this.rider && !this.rider.visible ? this.alone : this.shapes)[lv]; if (g && b.geometry !== g) b.geometry = g;
    b.castShadow = lv < 2; if (this.moving) { this.sweep.visible = b.castShadow; this.sweep.geometry = w.geometry; } else if (lv < 2) this.turn(); if (this.bulb) { this.bulb.visible = lv === 0 || (lv < 3 && this.bulb.material.emissiveIntensity > 0.2); this.bulb.scale.setScalar(lv ? 1.7 : 1); }
  }
}
/** The same pipe, ring or ball with fewer corners: only some rows and columns of its grid stay; fat: raised by so much, as three sides look thinner than ten. */
function coarser(g, along, around, fat = 0) {
  const q = g.parameters, [R, C, rows, cols] = g.type === 'TubeGeometry' ? [q.tubularSegments, q.radialSegments, along, around] : g.type === 'TorusGeometry' ? [q.radialSegments, q.tubularSegments, around, along] : [q.heightSegments, q.widthSegments, around, along];
  const P = g.attributes.position, N = g.attributes.normal, pos = [], nor = [], idx = [], A = new THREE.Vector3(), B = new THREE.Vector3(), D = new THREE.Vector3(), M = new THREE.Vector3(), pt = (v, i) => v.set(pos[i * 3], pos[i * 3 + 1], pos[i * 3 + 2]);
  for (let i = 0; i <= rows; i++) for (let j = 0; j <= cols; j++) {
    let v = Math.round((i * R) / rows) * (C + 1) + Math.round((j * C) / cols); if (!N.getX(v) && !N.getY(v) && !N.getZ(v)) v += j ? -1 : 1;      // (one corner at each pole of the saddle belongs to no triangle and has no normal; the one beside it is at the same place)
    const n = [N.getX(v), N.getY(v), N.getZ(v)]; nor.push(...n); pos.push(P.getX(v) + n[0] * fat, P.getY(v) + n[1] * fat, P.getZ(v) + n[2] * fat);
  }
  const tri = (i, j, k) => { pt(A, i); pt(B, j).sub(A); pt(D, k).sub(A); B.cross(D); if (B.lengthSq() < 1e-16) return; M.set(nor[i * 3] + nor[j * 3] + nor[k * 3], nor[i * 3 + 1] + nor[j * 3 + 1] + nor[k * 3 + 1], nor[i * 3 + 2] + nor[j * 3 + 2] + nor[k * 3 + 2]); if (B.dot(M) > 0) idx.push(i, j, k); else idx.push(i, k, j); };
  for (let i = 0; i < rows; i++) for (let j = 0; j < cols; j++) { const c = i * (cols + 1) + j; tri(c, c + 1, c + cols + 1); tri(c + 1, c + cols + 2, c + cols + 1); }
  const r = new THREE.BufferGeometry(); r.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); r.setAttribute('normal', new THREE.Float32BufferAttribute(nor, 3)); r.setIndex(idx); return r;
}
/** A bicycle in three meshes instead of 96: frame, cranks, both wheels. make: makeBicycle of avatars.js, asked once for every colour. */
const cycles = {};
export function bicycle(make, color) {
  const S = cycles[color] || (cycles[color] = (() => {
    const b = make(color), kits = [new Kit(), new Kit(), new Kit()], crank = new Kit(), places = b.wheels.map(w => wheel(0.34, 0.036, 0, w.position.y, w.position.z, 24, false)), at = b.crank.position.toArray(); b.g.updateMatrixWorld(true);
    b.g.traverse(o => {
      if (!o.isMesh || b.wheels.includes(o.parent)) return; const g = o.geometry, m = o.material, pipe = g.type === 'TubeGeometry', r = pipe ? g.parameters.radius : 1, turns = o.parent === b.crank;
      kits.forEach((k, lv) => {
        if ((lv && r < 0.003) || (lv === 2 && (r < 0.009 || turns))) return;      // no thin wires from further away
        const q = (pipe ? coarser(g, g.parameters.tubularSegments > 1 ? [10, 4, 3][lv] : 1, lv || r < 0.004 ? 3 : 6, lv || r < 0.004 ? r * 0.2 : 0) : g.type === 'TorusGeometry' ? coarser(g, [16, 8, 5][lv], lv ? 3 : 6) : g.type === 'SphereGeometry' ? coarser(g, [14, 8, 6][lv], [8, 5, 4][lv]) : g.clone()).applyMatrix4(o.matrixWorld);
        (lv === 0 && turns ? crank : k).as(m.roughness < 0.35 ? 'metal' : m.roughness < 0.45 ? 'scoot' : 'parts').add(q, m.color.getHex(), lv === 0 && turns ? at.map(v => -v) : O3);
      });
    });
    return { near: kits[0].geometry(), crank: crank.geometry(), at, places, mid: midShape([[kits[1].geometry()]], places), far: farShape([[kits[2].geometry()]], places) };
  })()), places = S.places.map(w => ({ ...w, rotation: { x: 0 } })), g = new Rig({ ...S, near: [[S.near, SKIN], [S.crank, SKIN]], places }), crank = g.inner[1]; crank.position.set(...S.at); return { g, wheels: places, crank };
}
/** Small things in numbers (ducks) as instances of one mesh; the nearest of them decides on the shape for all. sphere: where they can be. */
export class Flock extends THREE.Object3D {
  constructor(shapes, material, n, sphere) { super(); this.isLOD = true; this.autoUpdate = true; this.lv = 0; this.shapes = shapes; const m = this.mesh = new THREE.InstancedMesh(shapes[0], material, n); m.receiveShadow = true; m.boundingSphere = sphere; this.add(m); }
  update(camera) {
    const a = this.mesh.instanceMatrix.array, c = camera.matrixWorld.elements, m = this.mesh; let d = 1e9; for (let i = 0; i < a.length; i += 16) d = Math.min(d, Math.hypot(a[i + 12] - c[12], a[i + 13] - c[13], a[i + 14] - c[14]));
    const lv = levelOf(d, this.lv); if (lv !== this.lv) { this.lv = lv; m.visible = lv < 3; if (lv < 3) m.geometry = this.shapes[lv]; }
  }
}

// ------------------------------------------------------------------ the traffic: many vehicles of few kinds
const FR = new THREE.Frustum(), SP = new THREE.Sphere();
/** The instances of one shape, filled anew for every picture. */
class Batch {
  constructor(root, g, mat, n, { tint = false, cast = false, order = 0 } = {}) {
    if (tint) { const s = new THREE.BufferGeometry(); for (const k in g.attributes) s.setAttribute(k, g.attributes[k]); s.setIndex(g.index); s.setDrawRange(g.drawRange.start, g.drawRange.count); s.userData = g.userData; this.tints = [1, 2, 3, 4].map(i => { const a = new THREE.InstancedBufferAttribute(new Float32Array(n * 3).fill(1), 3); s.setAttribute('iTint' + i, a); return a; }); g = s; }
    const m = this.mesh = new THREE.InstancedMesh(g, mat, n); m.count = 0; m.visible = false; m.frustumCulled = false; m.boundingSphere = new THREE.Sphere(); m.receiveShadow = !mat.transparent; m.renderOrder = order; m.instanceMatrix.setUsage(THREE.DynamicDrawUsage); m.matrixAutoUpdate = false; root.add(m);
    this.n = this.all = 0; this.who = new Array(n).fill(null); if (cast) { const s = new THREE.BufferGeometry(); s.setAttribute('position', g.attributes.position); s.setIndex(g.index); s.setDrawRange(...g.userData.cast); root.add(this.caster = caster(m, s, () => this.all)); }
    for (let i = 0; i < n; i++) m.setMatrixAt(i, MX.identity());
  }
  put(v, s, c, seen = true) {
    const i = this.all++, a = this.mesh.instanceMatrix.array, j = i * 16; a[j] = c; a[j + 2] = -s; a[j + 8] = s; a[j + 10] = c; a[j + 12] = v.x; a[j + 14] = v.z;
    if (seen) { this.n++; if (this.tints && this.who[i] !== v) { this.who[i] = v; for (let t = 0; t < 4; t++) { const A = this.tints[t]; A.array.set(v.tints[t], i * 3); A.needsUpdate = true; } } } else this.who[i] = null;      // a shadow needs no colour
  }
  roll(v, s, c, ref) { const a = this.mesh.instanceMatrix.array; for (const w of v.wheels) { spin(a, this.all * 16, w, ref, v.x, v.z, s, c); this.n++; this.all++; } }
  start() { this.n = this.all = 0; }
  done() { const m = this.mesh; m.count = this.n; m.visible = this.n > 0; if (this.caster) this.caster.visible = this.all > 0; if (this.all) m.instanceMatrix.needsUpdate = true; }
}
/**
 * kinds: { name: { near, glass, mid, midGlass, far, places, extra } }: the shapes; kinds may share some of them. extra: [geometry, material] drawn at every distance (lettered signs).
 * vehicles: { kind, tints: [[r, g, b] × 4], wheels, x, z, yaw, len }; they are only read.
 */
export class Fleet extends THREE.Object3D {
  constructor(kinds, vehicles, glass) {
    super(); this.isLOD = true; this.autoUpdate = true; this.vehicles = vehicles; this.late = []; const room = new Map(), made = new Map(), T = { tint: true };
    const slots = (K) => [['near', K.near, FLEET, T], ['glass', K.glass, glass, { order: 2 }], ['mid', K.mid, FLEET, { tint: true, cast: true }], ['midGlass', K.midGlass, glass, { order: 2 }], ['far', K.far, FLEET, T], ['extra', K.extra?.[0], K.extra?.[1], {}], ['rim', wheelShape(K.places[0], 0), MANY, {}], ['rim1', wheelShape(K.places[0], 1), MANY, {}]].filter(q => q[1]);
    for (const v of vehicles) for (const [name, g] of slots(kinds[v.kind])) room.set(g, (room.get(g) || 0) + (name.startsWith('rim') ? v.wheels.length : 1));
    this.batches = []; const sets = {}; for (const v of vehicles) { v.lv = 3; v.set = sets[v.kind] ||= Object.fromEntries([['ref', kinds[v.kind].places[0]], ...slots(kinds[v.kind]).map(([name, g, mat, o]) => { let b = made.get(g); if (!b) { made.set(g, b = new Batch(this, g, mat, room.get(g), o)); this.batches.push(b); } return [name, b]; })]); }
  }
  update(camera) {
    FR.setFromProjectionMatrix(MX.multiplyMatrices(camera.projectionMatrix, camera.matrixWorldInverse)); const e = camera.matrixWorld.elements, late = this.late; for (const b of this.batches) b.start(); late.length = 0;
    for (const v of this.vehicles) {
      const dx = e[12] - v.x, dz = e[14] - v.z, s = Math.sin(v.yaw), c = Math.cos(v.yaw), along = dx * s + dz * c, over = Math.max(0, Math.abs(along) - v.len / 2), d = Math.sqrt(Math.max(0, dx * dx + dz * dz - along * along) + over * over + e[13] * e[13]);      // distance to the vehicle's long axis: a bus is near when its end is near
      const lv = v.lv = d < 1e9 ? levelOf(d, v.lv) : 3; if (lv === 3) continue; const K = v.set; SP.center.set(v.x, 1.2, v.z); SP.radius = v.len / 2 + 1.3; const seen = FR.intersectsSphere(SP);
      if (lv === 1 && seen) K.mid.put(v, s, c); else if (lv < 2 && d < LOD.shadow) late.push(v);
      if (!seen) continue;
      if (lv === 0) { K.near.put(v, s, c); K.glass?.put(v, s, c); K.rim.roll(v, s, c, K.ref); } else if (lv === 1) { K.midGlass?.put(v, s, c); K.rim1.roll(v, s, c, K.ref); } else K.far.put(v, s, c);
      K.extra?.put(v, s, c);
    }
    for (const v of late) v.set.mid.put(v, Math.sin(v.yaw), Math.cos(v.yaw), false);      // near ones and those behind the camera: only their shadow
    for (const b of this.batches) b.done();
  }
}
