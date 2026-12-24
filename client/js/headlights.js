// Headlights from dusk to dawn (daytime.js, lamps): on everything that is being driven – the player's own vehicle, those of the others, the traffic, the police motorbike. What is parked stays dark.
// No light of three.js is added. Three things together do it: the lamps of the models shine (LAMPS_ON, carlod.js), a glow stands before each lamp, and a patch of light lies on the ground in front of the
// vehicle. Like the discs of the street lamps (night.js) a patch multiplies what lies under it, so asphalt, paint and joints stay visible. All patches are one mesh and all glows another: two draws.
import * as THREE from 'three';
import { LAMPS_ON, LOD, lampsOf } from './carlod.js';

const N_BEAM = 40, N_GLOW = 220, ROWS = 8, COLS = 5, UP = 0.06, V = (ROWS + 1) * COLS;      // UP: over the ground, as the discs of night.js
/** len: how far the light reaches (m), w: half its width at the lamp, open: how much wider with every metre, E: how bright (a street lamp gives 2.4 at its foot), c: colour, r / t: size of the glow of a head / tail lamp. */
const KIND = {
  car: { len: 32, w: 0.95, open: 0.3, E: 5.2, c: [1, 0.95, 0.86], r: 0.5, t: 0.34 }, bus: { len: 32, w: 1.2, open: 0.3, E: 5.2, c: [1, 0.93, 0.8], r: 0.56, t: 0.38 },
  moto: { len: 25, w: 0.45, open: 0.27, E: 4.2, c: [1, 0.92, 0.76], r: 0.44, t: 0.28 }, bike: { len: 11, w: 0.25, open: 0.24, E: 2.2, c: [1, 0.86, 0.6], r: 0.2, t: 0.13 },
}, OWN = 2.6, OTHERS = 0.8;      // the own light is the strongest; the lights of the traffic are weaker: many of them lie over each other
const BICYCLE = { head: [[0, 0.6, -0.54]], tail: [[0, 0.72, 0.67]] };      // lamp of makeBicycle (avatars.js); behind: a small red one on the carrier
const soft = (a, b, x) => { const t = Math.max(0, Math.min(1, (x - a) / (b - a))); return t * t * (3 - 2 * t); }, dec = (c) => (c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4);
const LAMP = [1, 0.584, 0.254], under = (r) => (1 + (r * 2.3) ** 2) ** -1.5 * (1 - soft(0.72, 1, r));      // the light of a street lamp on the ground (night.js)
/** How bright the patch is at u (−1 … 1 across) and v (0 … 1 along), 1 = its brightest place. */
export const shape = (u, v) => (v <= 0 || v >= 1 || u <= -1 || u >= 1 ? 0 : 1.2 * soft(0, 0.16, v) * (1 - v) ** 1.1 * (1 - u * u) ** 1.3);
function picture(w, h, f, srgb) { const d = new Uint8Array(w * h * 4); for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { const o = (y * w + x) * 4, c = Math.max(0, Math.min(1, f((x + 0.5) / w, (y + 0.5) / h))) * 255 + 0.5; d[o] = d[o + 1] = d[o + 2] = c; d[o + 3] = 255; } const t = new THREE.DataTexture(d, w, h); if (srgb) t.colorSpace = THREE.SRGBColorSpace; t.magFilter = THREE.LinearFilter; t.minFilter = THREE.LinearMipmapLinearFilter; t.generateMipmaps = true; t.needsUpdate = true; return t; }
/** For the qualities that blend in linear light (hdr) and those that blend in the finished picture (three times the light is not three times the number there). */
const pictures = (hdr) => ({ beam: picture(32, 64, (x, y) => shape(x * 2 - 1, y) ** (hdr ? 1 : 0.6), !hdr), glow: picture(64, 64, (x, y) => { const r = Math.min(1, Math.hypot(x - 0.5, y - 0.5) * 2.06); return 1 - soft(0.07, 0.17, r) + 0.42 * (1 - r) ** 2.6; }, !hdr) });

const _m = new THREE.Matrix4(), _f = new THREE.Vector3(), IN = [-1, -0.5, 0, 0.5, 1];
export class Headlights {
  constructor(scene, lighting, world) {
    this.L = lighting; this.W = world; this.pics = {}; this.was = new WeakMap(); this.spots = []; this.scan = 0; this.list = []; this.n = 0;
    const flat = (name, src) => new THREE.MeshBasicMaterial({ name, map: this.pic().beam, transparent: true, depthWrite: false, fog: false, toneMapped: false, blending: THREE.CustomBlending, blendSrc: src, blendDst: THREE.OneFactor, blendSrcAlpha: THREE.ZeroFactor, blendDstAlpha: THREE.OneFactor });
    // ---- the patches: a grid of 9 × 5 corners each, laid out anew for every picture
    const g = new THREE.BufferGeometry(), idx = [], arr = (n) => new THREE.BufferAttribute(new Float32Array(N_BEAM * V * n), n).setUsage(THREE.DynamicDrawUsage); for (const [k, n] of [['position', 3], ['color', 3], ['uv', 2]]) g.setAttribute(k, arr(n));
    for (let b = 0; b < N_BEAM; b++) for (let r = 0; r < ROWS; r++) for (let c = 0; c + 1 < COLS; c++) { const i = b * V + r * COLS + c; idx.push(i, i + 1, i + COLS + 1, i, i + COLS + 1, i + COLS); } g.setIndex(idx); g.setDrawRange(0, 0);
    const m = flat('headlightBeams', THREE.DstColorFactor); Object.assign(m, { vertexColors: true, side: THREE.DoubleSide, forceSinglePass: true, polygonOffset: true, polygonOffsetFactor: -9.5, polygonOffsetUnits: -9.5 }); this.beams = new THREE.Mesh(g, m); this.beams.renderOrder = 1.1;
    const q = flat('headlightGlows', THREE.OneFactor); q.map = this.pic().glow; this.glows = new THREE.InstancedMesh(new THREE.PlaneGeometry(1, 1), q, N_GLOW); this.glows.instanceColor = new THREE.InstancedBufferAttribute(new Float32Array(N_GLOW * 3), 3); this.glows.renderOrder = 4.1; this.glows.count = 0;
    // light is no solid thing: left out where the scene is drawn with another material (contact shadows of the quality 'ultra', as in night.js)
    this.beams.onBeforeRender = (r, s, c, G, mat) => { if (mat !== m) G.setDrawRange(0, 0); }; this.beams.onAfterRender = (r, s, c, G, mat) => { if (mat !== m) G.setDrawRange(0, this.n * ROWS * (COLS - 1) * 6); };
    this.glows.onBeforeRender = (r, s, c, G, mat) => { if (mat !== q) this.glows.count = 0; }; this.glows.onAfterRender = (r, s, c, G, mat) => { if (mat !== q) this.glows.count = this.k; };
    for (const o of [this.beams, this.glows]) { o.visible = false; o.frustumCulled = false; o.matrixAutoUpdate = false; scene.add(o); }
  }
  get hdr() { return this.L.quality === 'high' || this.L.quality === 'ultra'; }
  pic() { return (this.pics[this.hdr] ||= pictures(this.hdr)); }
  /**
   * Every frame, after everybody has moved. own: the player's avatar while he rides something, or null · others: the avatars of the other players · traffic, jtraffic: their vehicles · police: he rides out on his motorbike.
   * Their lamps are where the models have them (lampsOf), so a new vehicle needs nothing here.
   */
  update(dt, camera, { own = null, others = [], traffic = null, jtraffic = null, police = null }) {
    const N = this.L.night, k = this.level = N.on && N.tone ? this.L.preset.lamps : 0, on = k > 0.01; LAMPS_ON.value = on ? 3 * k : 0; this.beams.visible = this.glows.visible = on; if (!on) return;
    const pic = this.pic(), eye = this.eye = camera.position, fog = this.L.scene.fog; if (this.beams.material.map !== pic.beam) { this.beams.material.map = pic.beam; this.glows.material.map = pic.glow; }
    this.dt = dt; this.dir = _f.set(0, 0, -1).applyQuaternion(camera.quaternion); this.k = 0; this.list.length = 0; this.seen = (d) => 1 - soft(fog.near, fog.far, d); this.end = LOD.far * LOD.k;
    if ((this.scan -= dt) <= 0) { this.scan = 0.4; this.spots = N.spots.filter(s => s.pool && !s.flood && !s.shop && (s.x - eye.x) ** 2 + (s.z - eye.z) ** 2 < 130 ** 2); }
    if (own?.bikeMesh) this.rider(own, true); if (police && police.state !== 'post') this.rig(police.bike.g, 'moto', false, police.bike.g.visible); for (const a of others) if (a?.bikeMesh && a.root.visible) this.rider(a, false);
    if (jtraffic?.on) for (const v of jtraffic.vehicles) if (v.route) this.drive(v, v.acc < -0.9 || v.v < 0.3); if (traffic) for (const v of traffic.vehicles) this.drive(v, v.now < v.speed * 0.5);
    this.lay(); const G = this.glows; G.count = this.k; for (const [a, n] of [[G.instanceMatrix, 16], [G.instanceColor, 3]]) { a.clearUpdateRanges(); a.addUpdateRange(0, Math.max(1, this.k) * n); a.needsUpdate = true; }
  }
  /** Somebody on his own bicycle, motorbike or in his car. */
  rider(a, own) { const up = soft(0.12, 0.45, a.wheelie || 0); this.rig(a.bikeMesh, a.vehKind === 'bike' ? 'bike' : a.veh?.car ? 'car' : 'moto', own, a.root.visible, 1 - up); }      // up: with the front wheel in the air the light goes into the sky
  /** shown: is the vehicle itself in the picture (with the eyes of the driver it is not, but its light is). */
  rig(g, kind, own, shown, w = 1) {
    g.lamps?.(); g.updateWorldMatrix(true, false); const e = g.matrixWorld.elements, x = e[12], y = e[13], z = e[14], dt = Math.max(this.dt, 1e-3); let s = this.was.get(g); if (!s) this.was.set(g, s = { x, z, v: 0, stop: 0, wall: [99, 99, 99, 99, 99], t: 0, out: 1 });
    const d = Math.hypot(x - s.x, z - s.z), v = s.v; if (d < 4) s.v += (d / dt - v) * Math.min(1, dt * 6); s.x = x; s.z = z; if ((s.v - v) / dt < -1.5 || s.v < 0.25) s.stop = 0.25; else s.stop -= dt;      // it slows down or stands: the brake is on
    s.out = Math.max(0, Math.min(1, s.out + (this.W.indoor?.(x, y, z) ? -3 : 3) * dt)); if (!s.out) return;      // rooms have a light of their own
    this.vehicle(e, KIND[kind], g.isRig ? g.spots : BICYCLE, s.stop > 0, shown, own ? OWN : 1.4, w * s.out, s, own);
  }
  /** A vehicle of the traffic: it drives on level ground. */
  drive(v, stop) {
    const dx = v.x - this.eye.x, dz = v.z - this.eye.z; if (dx * dx + dz * dz > this.end * this.end) return; const c = Math.cos(v.yaw), s = Math.sin(v.yaw), e = _m.elements; e[0] = e[10] = c; e[8] = s; e[2] = -s; e[1] = e[4] = e[6] = e[9] = 0; e[5] = 1; e[12] = v.x; e[13] = 0; e[14] = v.z;
    this.vehicle(e, KIND[v.len > 7 ? 'bus' : v.len > 3 ? 'car' : 'moto'], lampsOf(v.set.near.mesh.geometry), stop, true, OTHERS, 1, null, false);
  }
  /** e: its matrix, S: its lamps, w: how much of its light is there, rich: what is known about the ground before it (own and other players), null = level. */
  vehicle(e, K, S, stop, shown, much, w, rich, own) {
    const eye = this.eye, D = this.dir, fx = -e[8], fz = -e[10], l = Math.hypot(fx, fz) || 1; let hz = 0; for (const p of S.head) hz = Math.min(hz, p[2]);
    const x = e[12] + e[8] * hz, z = e[14] + e[10] * hz, mx = x + fx / l * K.len / 2 - eye.x, mz = z + fz / l * K.len / 2 - eye.z, d = Math.hypot(mx, mz), t = own ? 1 : (1 - soft(65, 100, d)) * this.seen(d);
    if (w * t > 0.02 && this.list.length < N_BEAM && mx * D.x + mz * D.z > -K.len) { const b = { x, z, y: e[13], fx: fx / l, fz: fz / l, K, E: K.E * much * w * t * this.level, rich: d < 60 || own ? rich : null, twice: own && !this.hdr }; this.list.push(b); if (b.twice) this.list.push(b); }      // (twice: one patch can at most double what is in the finished picture, too little for the own light)
    if (!shown) return; const fy = -e[9];
    for (const [L, s] of [[S.head, 1], [S.tail, -1]]) for (const p of L) {
      if (this.k === N_GLOW) return; const X = e[0] * p[0] + e[4] * p[1] + e[8] * p[2] + e[12], Y = e[1] * p[0] + e[5] * p[1] + e[9] * p[2] + e[13], Z = e[2] * p[0] + e[6] * p[1] + e[10] * p[2] + e[14]; let a = eye.x - X, b = eye.y - Y, c = eye.z - Z; const far = Math.hypot(a, b, c) || 1; a /= far; b /= far; c /= far; if (a * D.x + b * D.y + c * D.z > 0.2) continue;      // behind the viewer
      const see = (a * fx + b * fy + c * fz) * s; let q = soft(0, 0.5, see) * this.seen(far * 0.8) * (1 - soft(0.85, 1, far / this.end)) * this.level * Math.min(1, w + 0.3); if (q < 0.02) continue;
      const r = 2 * (s > 0 ? Math.max(K.r * (0.75 + 0.5 * see ** 6), far * 0.01) : Math.max(K.t, far * 0.0065) * (stop ? 1.35 : 1)); if (s > 0) q *= 0.55 + 0.75 * see ** 6; else q *= stop ? 1.5 : 0.6; if (!this.hdr) q = Math.min(1, q) ** 2.2;
      // columns: right, up, towards the eye; a little before the lamp
      const A = this.glows.instanceMatrix.array, C = this.glows.instanceColor.array, h = Math.hypot(a, c) || 1, o = Math.min(0.3, far * 0.4); let j = this.k * 16; A[j] = c / h * r; A[j + 1] = 0; A[j + 2] = -a / h * r; A[j + 4] = -a * b / h * r; A[j + 5] = h * r; A[j + 6] = -c * b / h * r; A[j + 8] = a; A[j + 9] = b; A[j + 10] = c; A[j + 12] = X + a * o; A[j + 13] = Y + b * o; A[j + 14] = Z + c * o; A[j + 3] = A[j + 7] = A[j + 11] = 0; A[j + 15] = 1;
      j = this.k++ * 3; if (s > 0) { C[j] = q * K.c[0]; C[j + 1] = q * K.c[1]; C[j + 2] = q * K.c[2]; } else { C[j] = q; C[j + 1] = q * 0.045; C[j + 2] = q * 0.03; }
    }
  }
  /** How far the light gets before a wall, in five directions; looked up a few times a second. */
  walls(b) {
    const s = b.rich, W = this.W.coll; if (!W || (s.t -= this.dt) > 0) return s.wall; s.t = 0.12;
    IN.forEach((u, i) => { let a = 0.4, y = b.y; for (; a < b.K.len; a += 0.5) { const w = u * (b.K.w + b.K.open * a), x = b.x + b.fx * a - b.fz * w, z = b.z + b.fz * a + b.fx * w; if (a % 2 < 0.5) y = this.W.heightAt(x, z, y); if (W.pointBlocked(x, y + 0.7, z, 0.16)) break; } s.wall[i] = a < b.K.len ? a : 99; }); return s.wall;
  }
  /** All patches on the ground. Where light lies already – street lamps, the patches laid before – the same lamp adds a smaller share: together they are as bright as all of them, not one times the other. */
  lay() {
    const g = this.beams.geometry, P = g.attributes.position.array, C = g.attributes.color.array, U = g.attributes.uv.array, L = this.list, tone = this.L.night.tone, pool = this.L.preset.pool * this.L.preset.lamps / Math.PI, hdr = this.hdr, h = [0, 0, 0, 0, 0], sum = [0, 0, 0]; let o = 0;
    L.forEach((b, i) => {
      const { K, x, z, fx, fz } = b, mx = x + fx * K.len / 2, mz = z + fz * K.len / 2, wide = K.w + K.open * K.len, R = K.len / 2 + wide, near = this.spots.filter(s => (s.x - mx) ** 2 + (s.z - mz) ** 2 < (R + s.r) ** 2), before = [...new Set(L.slice(0, i))].filter(q => q !== b && (q.x + q.fx * q.K.len / 2 - mx) ** 2 + (q.z + q.fz * q.K.len / 2 - mz) ** 2 < (R + q.K.len / 2 + 5) ** 2), wall = b.rich && this.walls(b); let y0 = b.y;
      const there = (px, pz) => {
        sum[0] = tone[0]; sum[1] = tone[1]; sum[2] = tone[2]; for (const s of near) { const d = ((px - s.x) ** 2 + (pz - s.z) ** 2) / (s.r * s.r); if (d < 1) { const e = pool * s.pool * (s.share ?? 1) * under(Math.sqrt(d)); for (let j = 0; j < 3; j++) sum[j] += e * LAMP[j]; } }
        for (const q of before) { const dx = px - q.x, dz = pz - q.z, a = dx * q.fx + dz * q.fz; if (a <= 0 || a >= q.K.len) continue; const e = q.E / Math.PI * shape((dz * q.fx - dx * q.fz) / (q.K.w + q.K.open * a), a / q.K.len); if (e) for (let j = 0; j < 3; j++) sum[j] += e * q.K.c[j]; }
        for (let j = 0; j < 3; j++) { const v = b.E * K.c[j] / Math.PI / sum[j]; sum[j] = hdr ? v : dec(Math.min(1, (1 + v) ** (b.twice ? 0.3 : 0.6) - 1)); }
      };
      for (let r = 0; r <= ROWS; r++) {
        const a0 = K.len * (r / ROWS) ** 1.25; if (b.rich) { for (let c = 0; c < COLS; c++) { const a = Math.min(a0, wall[c]), w = IN[c] * (K.w + K.open * a); h[c] = this.W.heightAt(x + fx * a - fz * w, z + fz * a + fx * w, y0); } y0 = h[2]; } else there(x + fx * a0, z + fz * a0);
        for (let c = 0; c < COLS; c++) {
          const a = b.rich ? Math.min(a0, wall[c]) : a0, w = IN[c] * (K.w + K.open * a), px = x + fx * a - fz * w, pz = z + fz * a + fx * w; if (b.rich) there(px, pz);
          P[o * 3] = px; P[o * 3 + 1] = (b.rich ? Math.max(h[c], h[Math.max(0, c - 1)], h[Math.min(COLS - 1, c + 1)]) : b.y) + UP; P[o * 3 + 2] = pz; C[o * 3] = sum[0]; C[o * 3 + 1] = sum[1]; C[o * 3 + 2] = sum[2]; U[o * 2] = (IN[c] + 1) / 2; U[o * 2 + 1] = a / K.len; o++;      // (over a kerb the patch lies as high as the pavement beside it)
        }
      }
    });
    this.n = L.length; g.setDrawRange(0, this.n * ROWS * (COLS - 1) * 6); for (const k in g.attributes) { const a = g.attributes[k]; a.clearUpdateRanges(); a.addUpdateRange(0, Math.max(1, o) * a.itemSize); a.needsUpdate = true; }
  }
}
