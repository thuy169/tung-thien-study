// The evening outdoors, a quarter of an hour after sunset (lighting.js, preset 'evening'): the sky of that hour with a few stars, the light of the street lamps on the
// ground and round their heads, lit windows, shops and signs. The nearest lamps are the real lights of lighting.js, all others are discs laid over the ground. By day
// nothing of this is drawn, no material differs from what it was, and its pictures leave the graphics card; only aLit (4 bytes a corner, not read by day) stays with
// the houses that were seen in the evening until their piece of the map is dropped.
import * as THREE from 'three';
import { hash, frontAtlas, FRONT, Mesher } from './townkit.js';
import { TILE, COLS, ROWS, BAY, WIDE, STRIP, SMALL, wideUV, stripUV } from './housetiles.js';

const N_POOL = 160, N_HALO = 160, POOL_Y = 0.056;      // 0.056: above asphalt, paint and manhole covers (0.032 … 0.046)
const LAMP = [1, 0.584, 0.254], SHOP = [0.32, 0.4, 1.25];      // light of the street lamps (0xffc98a, as the lamps of lighting.js); what the nearly white light of a shop is to it
const soft = (a, b, x) => { const t = Math.max(0, Math.min(1, (x - a) / (b - a))); return t * t * (3 - 2 * t); };

// ------------------------------------------------------------------ sky
const FADE = [17, 25, 48];      // degrees: on the way up red goes first, blue last
/** Colour of the sky (linear, before exposure) in a direction of length 1. On the horizon it is exactly the haze of haze.js (Haze.at), so that streets and hills fade into it without an edge;
 *  above it the band where the sun went down (glow, then band), overhead the deep blue (top). p = the preset, sun = direction of the sun. */
export function dusk(p, sun, x, y, z, out = [0, 0, 0]) {
  p = p.night; const h = Math.hypot(x, z) || 1, s = (0.5 + 0.5 * (x * sun.x + z * sun.z) / h) ** 4, e = Math.asin(Math.max(0, Math.min(1, y))) * 57.296, b = Math.exp(-((e / 6.5) ** 1.4)), c = (e / 5 * Math.exp(1 - e / 5)) ** 2;
  for (let i = 0; i < 3; i++) out[i] = p.top[i] + (p.haze[i] - p.top[i]) * Math.exp(-e / FADE[i]) + s * (p.glow[i] * b + p.band[i] * c);
  return out;
}
const RINGS = [-90, -14, 0, 1, 2, 3.2, 4.6, 6.2, 8, 10, 12.5, 15.5, 20, 27, 37, 52, 70, 90], AROUND = 48;
/** A ball seen from inside; its corners take the colours of the sky. Its faces look outwards and are drawn from behind (BackSide), as those of the sky by day: so the contact shadows of 'ultra', which
 *  draw the scene with a material of their own, leave it out (it has no normals: they would come out as no number at all, and the bloom would spread that over the picture). */
function ball(r) {
  const P = [], I = [], W = AROUND + 1; for (const e of RINGS) for (let i = 0; i <= AROUND; i++) { const a = i / AROUND * 2 * Math.PI, q = Math.cos(e / 57.296); P.push(Math.cos(a) * q * r, Math.sin(e / 57.296) * r, Math.sin(a) * q * r); }
  for (let j = 0; j < RINGS.length - 1; j++) for (let i = 0; i < AROUND; i++) { const a = j * W + i; if (j) I.push(a, a + W, a + 1); if (j < RINGS.length - 2) I.push(a + 1, a + W, a + W + 1); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(new Float32Array(P.length), 3)); g.setIndex(I); return g;
}
/** ground: what lies below the horizon (without it: the haze). */
function paint(g, p, sun, ground) {
  const P = g.attributes.position, C = g.attributes.color, o = [0, 0, 0]; for (let i = 0; i < P.count; i++) { const x = P.getX(i), y = P.getY(i), z = P.getZ(i), l = Math.hypot(x, y, z); if (ground && y / l < -0.001) C.setXYZ(i, ...ground); else { dusk(p, sun, x / l, y / l, z / l, o); C.setXYZ(i, o[0], o[1], o[2]); } } C.needsUpdate = true;
}
/** The moon with a pale ring of light, seas and all, 128 × 128. */
function moonlight() {
  const c = document.createElement('canvas'); c.width = c.height = 128; const g = c.getContext('2d'), r = g.createRadialGradient(64, 64, 9, 64, 64, 63); r.addColorStop(0, 'rgba(150,175,230,.42)'); r.addColorStop(0.35, 'rgba(110,140,210,.12)'); r.addColorStop(1, 'rgba(90,120,200,0)'); g.fillStyle = r; g.fillRect(0, 0, 128, 128);
  g.fillStyle = '#fbf6e6'; g.beginPath(); g.arc(64, 64, 11, 0, 7); g.fill(); g.save(); g.clip(); g.fillStyle = 'rgba(150,150,160,.42)'; for (const [x, y, q] of [[60, 59, 4], [67, 62, 3.2], [61, 68, 2.6], [69, 69, 2.2], [57, 65, 1.8]]) { g.beginPath(); g.arc(x, y, q, 0, 7); g.fill(); } g.restore(); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t;
}
/** So early only the brighter stars are out, high up and away from the band in the west. */
function stars(count = 54, seed = 0, low = 0.3) {
  const P = [], C = []; for (let n = 0; P.length < 3 * count; n++) { const i = n + seed, a = hash(i, 301) * 2 * Math.PI, y = low + (0.98 - low) * hash(i, 302), q = Math.sqrt(1 - y * y), k = 0.10 + 0.9 * hash(i, 303) ** 5, w = hash(i, 304); P.push(Math.cos(a) * q * 985, y * 985, Math.sin(a) * q * 985); C.push(k * (0.8 + 0.2 * w), k * 0.92, k * (1.08 - 0.2 * w)); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(C, 3)); return g;
}

// ------------------------------------------------------------------ windows
/** Where the picture of the house fronts shines at night: red = window glass and wall lamps, blue = the room behind an open or glazed shop front. The painters of the picture itself paint once more, with
 *  a brush that turns every glass into light and everything else into darkness: frames, grilles, shutters and curtains stay exactly where they are. */
function shine() {
  const c = document.createElement('canvas'), k = 0.5; c.width = TILE * COLS * k; c.height = TILE * ROWS * k; const g = c.getContext('2d'); g.fillStyle = '#000000'; g.fillRect(0, 0, c.width, c.height); g.scale(k, k);
  frontAtlas((draw) => draw(brush(g))); const t = new THREE.CanvasTexture(c); t.anisotropy = 4; t.name = 'nightWindows'; return t;
}
const LIT = new Set(['#46565f', '#3a4951', '#efe2ba']);      // panes of arched windows and the lamps beside the doors: painted in one flat colour
function brush(g) {
  let depth = 0, room = 0; const now = { fill: null, stroke: null }, grey = (c) => parseInt(c.slice(1, 3), 16) * 0.3 + parseInt(c.slice(3, 5), 16) * 0.59 + parseInt(c.slice(5, 7), 16) * 0.11;
  /** A flat colour: what is solid hides the light, a curtain dims it, shine and shadows of the daylight do not count. */
  const flat = (c) => { if (c[0] === '#') return room ? null : LIT.has(c) ? '#ff0000' : '#000000'; const [r, , , a = 1] = c.match(/[\d.]+/g).map(Number); return room ? null : a >= 0.5 ? `rgba(0,0,0,${a})` : a > 0.1 && r > 150 && r < 250 ? `rgba(0,0,0,${(a * 0.8).toFixed(3)})` : null; };
  /** A run of colours from top to bottom: bluish and darker below = glass; lighter below = a room one looks into. */
  const run = (q) => {
    if (q.stops.some(s => s[1][0] !== '#')) return null; if (q.way[0] !== q.way[2]) return room ? null : '#000000'; const L = q.stops.map(s => grey(s[1])), a = L[0], b = L[L.length - 1], blue = q.stops.every(s => parseInt(s[1].slice(5, 7), 16) >= parseInt(s[1].slice(1, 3), 16));
    if (blue && a > b + 20 && b < 75) { const o = g.createLinearGradient(...q.way); o.addColorStop(0, '#ff0000'); o.addColorStop(0.45, '#e00000'); o.addColorStop(1, '#8c0000'); return o; }
    if (b > a) { room = Math.max(1, depth); return '#0000ff'; } return room ? null : '#000000'; };
  const style = (v) => typeof v === 'string' ? flat(v) : run(v), OPS = { fillRect: 'fill', fill: 'fill', stroke: 'stroke', strokeRect: 'stroke' }, none = () => {};
  return new Proxy(g, {
    get(t, k) {
      if (OPS[k]) return (...a) => { const s = now[OPS[k]]; if (s) { t[OPS[k] + 'Style'] = s; t[k](...a); } };
      if (k === 'save') return () => { depth++; t.save(); }; if (k === 'restore') return () => { t.restore(); if (--depth < room) room = 0; };
      if (k === 'createLinearGradient' || k === 'createRadialGradient') return (...way) => ({ way: k[6] === 'L' ? way : null, stops: [], addColorStop(p, c) { this.stops.push([p, c]); } });
      if (k === 'fillText' || k === 'strokeText' || k === 'clearRect') return none;
      const v = t[k]; return typeof v === 'function' ? v.bind(t) : v;
    },
    set(t, k, v) { if (k === 'fillStyle') now.fill = style(v); else if (k === 'strokeStyle') now.stroke = style(v); else t[k] = v; return true; },
  });
}
/** What the squares of that picture can do at night: [chance that it is lit, windows, room, all of it]. */
const CAN = (() => {
  const T = new Array(COLS * ROWS).fill(null), mark = ([a, b, c, d], v) => { for (let x = Math.floor(a * COLS + 1e-4); x < c * COLS - 1e-4; x++) T[Math.floor((1 - (b + d) / 2) * ROWS) * COLS + x] = v; }, HOME = [0.46, 1, 0, 0], DOOR = [0.55, 1, 0, 0], OPEN = [0.82, 1, 1, 0];
  for (const k of ['glass', 'balconyDoor', 'small', 'aircon', 'office', 'flowers']) T[FRONT[k]] = HOME; T[FRONT.door] = T[FRONT.entrance] = DOOR;
  for (const k of ['shopOpen', 'shopGlass', 'eatery', 'garage', 'clothes', 'salon', 'clinic', 'desk', 'bakery', 'gadgets', 'market']) T[FRONT[k]] = OPEN; for (const k of ['flowers', 'laundry', 'cafe']) T[BAY[k]] = OPEN;
  for (const [k, i] of Object.entries(WIDE)) mark(wideUV(i), k === 'vitrine' || k === 'half' ? OPEN : k === 'cage' ? [0.5, 1, 0.3, 0] : /home|panel/.test(k) ? DOOR : HOME);
  mark(stripUV(STRIP.windows, 0, 14), [0.3, 0.85, 0, 0]); for (const [k, r] of Object.entries(SMALL)) if (/^hang/.test(k)) mark(r, [0.85, 0, 0, 1]); return T;
})();
/** The house fronts in the evening: as by day (townkit.js, frontMaterial), and light from the windows: aLit = how much of the glass, of the room and of the whole face shines, and whether warm or cool. */
function nightFront(sh) {
  sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nattribute vec4 aLit;\nvarying vec4 vLit;').replace('#include <uv_vertex>', '#include <uv_vertex>\nvLit = aLit;');
  sh.fragmentShader = sh.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec4 vLit;')
    .replace('#include <map_fragment>', '#ifdef USE_MAP\n vec4 townTex = texture2D( map, vMapUv );\n#endif')
    .replace('#include <color_fragment>', '#include <color_fragment>\n#ifdef USE_MAP\n diffuseColor.rgb = mix( diffuseColor.rgb, townTex.rgb, townTex.a );\n#endif')
    .replace('#include <emissivemap_fragment>', '#ifdef USE_EMISSIVEMAP\n vec3 litMask = texture2D( emissiveMap, vEmissiveMapUv ).rgb;\n totalEmissiveRadiance *= mix( vec3( 1.0, 0.66, 0.34 ), vec3( 0.80, 0.93, 1.0 ), vLit.w ) * ( litMask.r * vLit.x + diffuseColor.rgb * ( litMask.b * vLit.y + vLit.z ) * 1.5 );\n#endif');
}

// ------------------------------------------------------------------ light on the ground and in the air
/** How bright the ground is at r (0 … 1 = 2.3 times the height of the lamp) from the foot of a lamp, 1 right under it. */
const under = (r) => (1 + (r * 2.3) ** 2) ** -1.5 * (1 - soft(0.72, 1, r));
/** Round pictures of n × n points, f(r) → [r, g, b] in 0 … 1. */
function disc(n, f, srgb) { const d = new Uint8Array(n * n * 4); for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) { const c = f(Math.min(1, Math.hypot(x + 0.5 - n / 2, y + 0.5 - n / 2) / (n / 2 - 1))), o = (y * n + x) * 4; for (let i = 0; i < 3; i++) d[o + i] = 255 * Math.max(0, Math.min(1, c[i])) + 0.5; d[o + 3] = 255; } const t = new THREE.DataTexture(d, n, n); if (srgb) t.colorSpace = THREE.SRGBColorSpace; t.magFilter = THREE.LinearFilter; t.minFilter = THREE.LinearMipmapLinearFilter; t.generateMipmaps = true; t.needsUpdate = true; return t; }
const dec = (c) => c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;

export class Night {
  constructor(L) {
    this.L = L; this.on = false; this.seen = new WeakMap(); this.spots = []; this.lit = this.SH = null; this.hdr = null; this.map = null; this.eye = new THREE.Vector3(1e9, 0, 0);
    const flat = (o) => new THREE.MeshBasicMaterial({ fog: false, ...o });
    this.dome = new THREE.Mesh(ball(1000), flat({ vertexColors: true, side: THREE.BackSide, depthWrite: false, dithering: true, transparent: true, name: 'duskSky' })); this.dome.renderOrder = -5;      // after everything solid (most of it is hidden), before all other transparent things; it comes over the sky of the day while that one fades
    this.stars = new THREE.Points(stars(), new THREE.PointsMaterial({ size: 1.7, sizeAttenuation: false, vertexColors: true, fog: false, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, name: 'duskStars' })); this.stars.renderOrder = -4.6;
    this.late = new THREE.Points(stars(420, 700, 0.06), this.stars.material.clone()); this.late.material.size = 1.3; this.late.renderOrder = -4.7;      // the many fainter ones of the deep night
    this.moon = new THREE.Points(new THREE.BufferGeometry().setAttribute('position', new THREE.Float32BufferAttribute([0, 0, 0], 3)), new THREE.PointsMaterial({ map: moonlight(), size: 96, sizeAttenuation: false, fog: false, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, name: 'moon' })); this.moon.renderOrder = -4.5;
    this.env = new THREE.Mesh(ball(50), flat({ vertexColors: true, side: THREE.BackSide, toneMapped: false, transparent: true, depthWrite: false })); L.envScene.add(this.env); L.sky.add(this.dome, this.stars, this.late, this.moon);
    // the light of a lamp multiplies what lies under it, so grain, joints and paint stay visible and nothing is lit twice as fog
    // (pulled towards the eye a little more than the paving laid over other paving: 'stone+++' of heritage/index.js has -9)
    const inst = (n, mat, order) => { const m = new THREE.InstancedMesh(new THREE.PlaneGeometry(1, 1), mat, n); m.instanceColor = new THREE.InstancedBufferAttribute(new Float32Array(n * 3), 3); m.count = 0; m.frustumCulled = false; m.renderOrder = order; L.scene.add(m);
      let had = 0; m.onBeforeRender = (r, s, c, g, q) => { if (q !== mat) { had = m.count; m.count = 0; } }; m.onAfterRender = (r, s, c, g, q) => { if (q !== mat) m.count = had; }; return m; };      // light is no solid thing: left out where the scene is drawn with another material (contact shadows of the quality 'ultra')
    this.pools = inst(N_POOL, flat({ transparent: true, depthWrite: false, toneMapped: false, polygonOffset: true, polygonOffsetFactor: -9.5, polygonOffsetUnits: -9.5, blending: THREE.CustomBlending, blendSrc: THREE.DstColorFactor, blendDst: THREE.OneFactor, blendSrcAlpha: THREE.ZeroFactor, blendDstAlpha: THREE.OneFactor, name: 'lampPools' }), 1); this.pools.geometry.rotateX(-Math.PI / 2);
    this.halos = inst(N_HALO, flat({ transparent: true, depthWrite: false, toneMapped: false, blending: THREE.CustomBlending, blendSrc: THREE.OneFactor, blendDst: THREE.OneFactor, blendSrcAlpha: THREE.ZeroFactor, blendDstAlpha: THREE.OneFactor, name: 'lampHalos' }), 4);
    for (const o of this.all = [this.dome, this.stars, this.late, this.moon, this.env, this.pools, this.halos]) { o.visible = false; o.frustumCulled = false; }
  }
  /** Evening on or off; also called when the weather changes. */
  set(on) {
    const p = this.L.preset; if (on && !(p.deep === 1 && this.painted === 1)) { this.painted = p.deep; paint(this.dome.geometry, p, this.L.sunDir); const w = this.sum(p); paint(this.env.geometry, p, this.L.sunDir, w.map(v => v * 0.2)); }
    if (on === this.on) return; this.on = on; for (const o of this.all) o.visible = on; this.eye.x = 1e9;
    if (!on) { this.painted = 0; for (const t of this.towns()) { const p = this.seen.get(t.root)?.panes; if (p) p.visible = false; } for (const l of [...this.L.lamps, ...this.L.interior]) { l.spot = null; l.want = undefined; l.intensity = 0; l.position.set(0, 0, 0); } for (const l of this.L.lamps) l.distance = 20; for (const l of this.L.interior) { l.distance = 11; l.color.set(0xf2f5ff); } }      // (lighting.js gives the class rooms their light back right after)
    this.fronts(on);
  }
  /** How far the night has come, every frame: the dark sky comes over that of the day, stars, moon, lamps, windows and signs get brighter. */
  level(p) {
    if (!this.on) return; const L = this.L; this.dome.material.opacity = this.env.material.opacity = p.dark; this.dome.visible = this.env.visible = p.dark > 0; this.stars.material.opacity = soft(0.6, 1, p.dark); this.late.material.opacity = 0.9 * p.deep; this.late.visible = p.deep > 0;
    if (L.moonDir) { const m = L.moonDir; this.moon.position.set(m.x, m.y, m.z).multiplyScalar(980); this.moon.visible = m.y > 0.02; this.moon.material.opacity = soft(0.02, 0.2, m.y) * soft(0.7, 1, p.dark); this.moon.material.size = 96 * (L.renderer.domElement.height / 900); }
    if (this.top) { const P = this.pools.material, H = this.halos.material; P.color.setRGB(...this.top).multiplyScalar(p.lamps); H.color.setScalar((this.hdr ? 0.7 : 1) * p.lamps); }
    if (this.lit) { this.front().emissiveIntensity = p.window; this.SH.signs.emissiveIntensity = p.sign; for (const t of this.towns()) for (const q of t.own) if (q.emissiveMap && q.emissiveMap === q.map) q.emissiveIntensity = 0.45 * p.window; }
    if (this.pane) { this.pane.color.setScalar(Math.max(0.3, p.window)); for (const t of this.towns()) { const q = this.seen.get(t.root)?.panes; if (q) q.visible = p.window > 0.3; } }
  }
  /** Light that falls on level ground from the whole evening sky (radiance of white ground). */
  sum(p) { const o = [0, 0, 0], c = [0, 0, 0], n = 240; for (let i = 0; i < n; i++) { const y = Math.sqrt((i + 0.5) / n), a = i * 2.39996, q = Math.sqrt(1 - y * y); dusk(p, this.L.sunDir, Math.cos(a) * q, y, Math.sin(a) * q, c); for (let j = 0; j < 3; j++) o[j] += c[j] / n; } return o; }
  /** The two round pictures. How strong the light of a lamp shows depends on how bright the ground is without it, and on where the blending happens: with high quality in linear light, otherwise in the
   *  finished picture, where three times the light is not three times the number. */
  discs() {
    const L = this.L, p = L.preset, hdr = L.quality === 'high' || L.quality === 'ultra', A = this.sum(p), h = new THREE.Color(p.hemiSky), s = new THREE.Color(p.sunColor), up = L.sun.position.clone().sub(L.sunTarget.position).normalize().y;
    const amb = [h.r, h.g, h.b].map((v, i) => A[i] * p.envI + (v * p.hemiI + [s.r, s.g, s.b][i] * p.sunI * up) / Math.PI); if (this.hdr === hdr && Math.abs(amb[1] / this.amb - 1) < 0.08) return; const first = this.hdr === null; this.hdr = hdr; this.amb = amb[1]; this.tone = amb; const k = LAMP.map((v, i) => p.pool * v / Math.PI / amb[i]), f = hdr ? (v) => v : (v) => Math.min(1, (1 + v) ** 0.6 - 1), top = k.map(v => f(v));
    for (const m of [this.pools.material, this.halos.material]) m.map?.dispose();
    const P = this.pools.material, H = this.halos.material; P.map = disc(64, (r) => k.map((v, i) => f(v * under(r)) / top[i]), !hdr); this.top = top.map(v => hdr ? v : dec(v)); if (first) P.needsUpdate = true;
    H.map = disc(64, (r) => { const c = 1 - soft(0.10, 0.17, r), g = 0.40 * Math.max(0, 1 - r) ** 2.6; return [c + g, c * 0.93 + g * 0.72, c * 0.8 + g * 0.42]; }, !hdr); if (first) H.needsUpdate = true; this.level(p);
  }
  /** Lamps, lit windows and shops of the pieces of the map that are drawn now. */
  collect() {
    const W = this.L.world, out = this.spots = []; for (const v of W.lampSpots) { let s = this.seen.get(v); if (!s) this.seen.set(v, s = this.lamp({ x: v.x, y: v.y, z: v.z, pool: 1, halo: 1 })); out.push(s); }
    const front = this.front(); this.fronts(true);
    for (const t of this.towns()) {
      if (!t.root.visible) continue; let q = this.seen.get(t.root); for (const m of t.own) if (m.map && m.isMeshStandardMaterial && !m.emissiveMap && m.name !== 'townPlates') this.sign(m, 0.45 * this.L.preset.window);      // boards of the market, the coach station … (the enamel plates with the street names are not lit)
      if (q && q.parts !== t.parts) { q.panes?.removeFromParent(); q.panes?.geometry.dispose(); q = null; }      // something was added to this piece (Town.buildLate)
      if (!q) {
        this.seen.set(t.root, q = { lamps: [], shops: [], parts: t.parts }); const add = (x, y, z, o) => { const [X, Z] = t.T([x, z]); q.lamps.push(this.lamp({ x: X, y, z: Z, pool: 1, halo: 1, ...o })); };
        for (const [x, z, a] of t.ctx.lamps) add(x + Math.cos(a) * 1.7, 6.95, z + Math.sin(a) * 1.7, { halo: 1.5 }); for (const [x, y, z, o] of t.ctx.glow || []) add(x, y, z, o);
        for (const [X, Z, a, b] of t.data.gt || []) if (hash(X, Z, 5) < 0.4) { const l = Math.hypot(a, b) || 1, out = (d) => [X / 10 - a / l * d, Z / 10 - b / l * d], p = out(0.36), q = out(1.1); add(p[0], 2.2, p[1], { halo: 0.5, pool: 0 }); add(q[0], 2.6, q[1], { halo: 0, pool: 0.55 }); }      // old village: a bulb under the roof of some yard gates
        t.root.traverse(o => { if (o.isMesh && o.material === front) this.windows(o, q.shops); });
      } else for (const c of t.close || []) if (c.g.visible) c.g.traverse(o => { if (o.isMesh && o.material === front && !o.geometry.attributes.aLit) this.windows(o, []); });
      if (q.panes === undefined) q.panes = this.panes(t); if (q.panes) q.panes.visible = this.L.preset.window > 0.3; out.push(...q.lamps, ...q.shops);
    }
  }
  /** The windows of the houses round the crossroads (litPane() in nt/stage.js), as those of all others: fewer than half are lit, warm or cool, brighter towards the top. One mesh per piece of the map, made in the first evening. */
  panes(t) {
    const m = new Mesher(); for (const [x0, z0, x1, z1, y0, y1, nx, nz, key] of t.ctx.panes || []) {
      const [X, Y, Z] = key || [x0, y0, z0], h = (i) => hash(Math.round(X * 4), Math.round(Y * 4) + i * 57, Math.round(Z * 4)); if (h(1) >= 0.46) continue; const e = h(2) < 0.26 ? 0.2 + 0.2 * h(3) : 0.5 + 0.4 * h(3), w = h(4) < 0.66 ? 0.22 * h(5) : 0.65 + 0.35 * h(5), hi = [1 - 0.2 * w, 0.66 + 0.27 * w, 0.34 + 0.66 * w].map(c => c * e), lo = hi.map(c => c * 0.55);
      const P = [[x0, y0, z0], [x1, y0, z1], [x1, y1, z1], [x0, y1, z0]]; for (const i of (z0 - z1) * nx + (x1 - x0) * nz > 0 ? [0, 1, 2, 0, 2, 3] : [0, 2, 1, 0, 3, 2]) m.vert(P[i], [nx, 0, nz], [0, 0], i < 2 ? lo : hi);
    }
    if (!m.p.length) return null; const o = m.build(this.pane ||= new THREE.MeshBasicMaterial({ vertexColors: true, name: 'nightPanes' }), { cast: false, receive: false }); t.root.add(o); o.updateMatrixWorld(true); return o;
  }
  /** g: height of the ground under a lamp, r: how far its disc of light reaches. On a raised floor (terrace, hall up some steps) it ends where the floor ends, or it would hang in the air beyond. */
  lamp(s) { s.g ??= this.ground(s.x, s.y, s.z); const R = s.r = (s.y - s.g) * 2.3; if (s.pool && s.g > 0.25) for (let r = 0.5; r < R; r += 0.5) for (let i = 0; i < 12; i++) if (Math.abs(this.ground(s.x + Math.cos(i * 0.5236) * r, s.g, s.z + Math.sin(i * 0.5236) * r) - s.g) > 0.25) { s.r = r; return s; } return s; }
  ground(x, y, z) { const h = this.L.world.fl?.heightAt(x, z, y); return Math.max(0, Number.isFinite(h) ? h : 0); }
  /** The pieces of the map that are built. */
  towns() { const R = this.L.region; return R ? [R.site, ...R.cells.values()].filter(t => t?.root && t.ctx) : []; }
  front() { return (this.SH ||= this.towns()[0]?.ctx.SH)?.front; }
  /** A board that is lit from inside: it shines in its own colours. */
  sign(m, k) { m.emissive.set(0xffffff); m.emissiveIntensity = k; m.emissiveMap = m.map; m.needsUpdate = true; }
  /** The materials of the house fronts and of the signs: of the evening, or again exactly as they were made. */
  fronts(on) {
    const m = this.front(); if (!m || (this.lit !== null) === on) return; const off = (q) => { q.emissive.set(0); q.emissiveIntensity = 1; q.emissiveMap = null; q.needsUpdate = true; };
    if (on) { this.lit = [m.onBeforeCompile, m.customProgramCacheKey]; this.map ||= shine(); m.emissive.set(0xffffff); m.emissiveIntensity = this.L.preset.window; m.emissiveMap = this.map; m.onBeforeCompile = nightFront; m.customProgramCacheKey = () => 'townFrontNight'; m.needsUpdate = true; this.sign(this.SH.signs, this.L.preset.sign); }
    else { [m.onBeforeCompile, m.customProgramCacheKey] = this.lit; this.lit = null; off(m); off(this.SH.signs); for (const t of this.towns()) for (const q of t.own) if (q.emissiveMap && q.emissiveMap === q.map) off(q); }
  }
  /** Which windows and shops of a mesh are lit. It hangs on where the picture stands (its lower left corner, also when only a piece of it is shown), so all players see the same and no window is lit by halves.
   *  shops: gets the places in front of lit shops, where their light falls on the pavement. */
  windows(o, shops) {
    const had = o.geometry.userData.shops, from = shops.length; if (had) { shops.push(...had); return; }      // (worked out before: ahead)
    const g = o.geometry, P = g.attributes.position.array, ua = g.attributes.uv, U = ua.array, us = ua.normalized ? 1 / 65535 : 1, na = g.attributes.normal, N = na.array, ni = na.itemSize, n = g.attributes.position.count, step = g.index ? 4 : 3, D = new Uint8Array(n * 4); g.setAttribute('aLit', new THREE.BufferAttribute(D, 4, true));
    let lx = 1e9, ly = 0, lz = 0, s = null, room = null, left = 0;
    for (let i = 0; i + step <= n; i += step) {
      const b = i + 1, d = i + step - 1, u0 = U[i * 2] * us, v0 = U[i * 2 + 1] * us, ub = U[b * 2] * us - u0, vb = U[b * 2 + 1] * us - v0, ud = U[d * 2] * us - u0, vd = U[d * 2 + 1] * us - v0, cu = u0 + (step === 4 ? (ub + ud) / 2 : (ub + ud) / 3), cv = v0 + (step === 4 ? (vb + vd) / 2 : (vb + vd) / 3), c = Math.floor(cu * COLS), r = Math.floor((1 - cv) * ROWS), k = CAN[r * COLS + c], a = i * 3, B = b * 3, E = d * 3;
      if (!k) { if (room && left-- > 0 && ub === 0 && Math.abs(N[i * ni + 1]) > 0.9) for (let j = 0; j < step; j++) { D[(i + j) * 4 + 2] = room[1] * (N[i * ni + 1] > 0 ? 0.5 : 0.62); D[(i + j) * 4 + 3] = room[3]; } else if (left <= 0) room = null; continue; }      // ceiling and floor of a lit shop
      const det = ub * vd - ud * vb; if (!det) continue; const wide = CAN[r * COLS + (c ^ 1)] === k && k[0] !== 0.85 && r > 3 ? r > 6 && r < 10 ? 4 : 2 : 1, U0 = Math.floor(c / wide) * wide / COLS - u0, V0 = 1 - (r + 1) / ROWS - v0, p = (U0 * vd - ud * V0) / det, q = (ub * V0 - U0 * vb) / det;
      const x = P[a] + (P[B] - P[a]) * p + (P[E] - P[a]) * q, y = P[a + 1] + (P[B + 1] - P[a + 1]) * p + (P[E + 1] - P[a + 1]) * q, z = P[a + 2] + (P[B + 2] - P[a + 2]) * p + (P[E + 2] - P[a + 2]) * q, shop = k[2] === 1, same = shop ? room && left === 3 : Math.abs(x - lx) + Math.abs(y - ly) + Math.abs(z - lz) < 0.3;
      if (!same) { const h = (t) => hash(Math.round(x * 4), Math.round(y * 4) + t * 57, Math.round(z * 4)), on = h(1) < k[0], e = shop ? 0.8 + 0.2 * h(2) : h(2) < 0.26 ? 0.22 + 0.2 * h(3) : 0.55 + 0.45 * h(3); s = on ? [255 * k[1] * e, 255 * k[2] * e, 255 * k[3] * e, 255 * (h(4) < (shop ? 0.45 : 0.66) ? 0.22 * h(5) : 0.65 + 0.35 * h(5))] : [0, 0, 0, 0]; }
      lx = x; ly = y; lz = z; for (let j = 0; j < step; j++) D.set(s, (i + j) * 4);
      if (shop) {      // several pictures side by side and the two side walls belong to one room
        if (!same) { room = s; room.n = [N[i * ni], N[i * ni + 2]]; } left = 3; const nx = N[i * ni], nz = N[i * ni + 2], y0 = Math.min(P[a + 1], P[B + 1], P[E + 1]);
        if (s[1] && y0 < 0.9 && nx * room.n[0] + nz * room.n[1] > 0 && (step === 4 || i % 6 === 0)) { const m = o.matrixWorld.elements, l = Math.hypot(nx, nz) || 1, w = Math.hypot(P[B] - P[a], P[B + 2] - P[a + 2]), X = (P[a] + P[B]) / 2 + nx / l * 2.1, Z = (P[a + 2] + P[B + 2]) / 2 + nz / l * 2.1; shops.push({ x: m[0] * X + m[8] * Z + m[12], z: m[2] * X + m[10] * Z + m[14], y: 2, g: 0, shop: 1, w: w + 3.4, a: Math.atan2(m[0] * nx + m[8] * nz, m[2] * nx + m[10] * nz) }); }
      }
    }
    o.geometry.userData.shops = shops.slice(from);
  }
  /** By day, a little at a time (lighting.js, warm): the picture of the lit windows and which of them are lit, or the first evening would begin with a standstill. */
  *ahead() {
    if (!this.map) { this.map = shine(); this.L.renderer.initTexture(this.map); yield; } const front = this.front(); for (const t of this.towns()) { const l = []; if (!t.root) continue; t.root.traverse(o => { if (o.isMesh && o.material === front && !o.geometry.userData.shops) l.push(o); }); for (const o of l) { if (o.parent) this.windows(o, []); yield; } }
  }
  /** Every half second: which lamps are real lights (lights: free lights of lighting.js), which are discs. */
  refresh(f, lights) {
    if (!this.on) return; this.collect(); this.discs(); const fog = this.L.scene.fog, m = this.L.haze.m, near = []; for (const s of this.spots) { s.d = Math.hypot(s.x - f.x, s.z - f.z); s.real = 0; if (s.d < fog.far + 10) near.push(s); } near.sort((a, b) => a.d - b.d);
    // discs that lie over each other multiply the ground more than once (two arms on one post, a mast over a square): each gives only its share, together they are as bright as one lamp
    const lamps = near.filter(s => s.pool && !s.flood); for (const s of lamps) { let e = 0; for (const q of lamps) { const d = (s.x - q.x) ** 2 + (s.z - q.z) ** 2; if (d < q.r * q.r) e += q.pool * under(Math.sqrt(d) / q.r); } s.share = Math.min(1, 1 / e); }
    // the nearest lamps get the real lights; one that is about to lose its light has already faded
    const list = []; for (const s of near) { if (!s.pool || (s.flood && s.d > 95)) continue; list.push(s); if (list.length > lights.length) break; } const end = Math.min(90, list.length > lights.length ? list[lights.length].d : 1e9); list.length = Math.min(list.length, lights.length); for (const s of list) s.real = soft(0, 14, end - s.d);
    const free = lights.filter(l => !list.includes(l.spot)); for (const s of list) { let l = lights.find(q => q.spot === s); if (!l) { l = free.pop(); l.spot = s; l.intensity = 0; l.position.set(s.x, s.y, s.z); l.color.setRGB(...LAMP); l.distance = s.flood ? s.flood[1] : Math.max(24, 3 * (s.y - s.g)); } const h = Math.max(2.4, Math.min(16, s.y - s.g)); l.want = s.real * (s.flood ? s.flood[0] : this.L.preset.pool * s.pool * s.share * h * h) * this.L.preset.lamps; } for (const l of free) { l.spot = null; l.want = 0; }
    const M = new THREE.Matrix4(), Q = new THREE.Quaternion(), Y = new THREE.Vector3(0, 1, 0), P = new THREE.Vector3(), S = new THREE.Vector3(), C = new THREE.Color(), seen = (d) => 1 - soft(fog.near, fog.far, d); let i = 0;
    for (const s of [...lamps, ...near.filter(s => s.shop)]) { if (i === N_POOL) break; let w = seen(s.d) * (s.shop ? 1 - soft(70, 110, s.d) : s.pool * s.share * (1 - s.real)); if (w < 0.02) continue; if (!this.hdr) w **= 2.2; if (s.shop) { Q.setFromAxisAngle(Y, s.a); S.set(s.w, 1, 6.4); } else { Q.identity(); S.set(s.r * 2, 1, s.r * 2); } this.pools.setMatrixAt(i, M.compose(P.set(s.x, s.g + POOL_Y, s.z), Q, S)); this.pools.setColorAt(i++, s.shop ? C.setRGB(...SHOP).multiplyScalar(w) : C.setScalar(w)); }
    this.pools.count = i; this.pools.instanceMatrix.needsUpdate = this.pools.instanceColor.needsUpdate = true;
    this.heads = near.filter(s => s.halo && !s.flood).slice(0, N_HALO); this.heads.forEach((s, j) => this.halos.setColorAt(j, C.setScalar(seen(s.d * (m > 0.5 ? 0.6 : 0.85))))); this.halos.count = this.heads.length; this.halos.instanceColor.needsUpdate = true; this.eye.x = 1e9;
  }
  /** Every frame: the glow round the lamps faces the viewer; the real lights fade instead of jumping. */
  update(dt, eye, lights) {
    if (!this.on) return; const k = 1 - Math.exp(-dt * 5); for (const l of lights) if (l.want !== undefined) l.intensity += (l.want - l.intensity) * k;
    this.dome.position.y = this.stars.position.y = this.late.position.y = eye.y; if (!this.heads || this.eye.distanceToSquared(eye) < 4e-4) return; this.eye.copy(eye); const A = this.halos.instanceMatrix.array, big = 1 + this.L.haze.m; let j = 0;
    for (const s of this.heads) { let x = eye.x - s.x, y = eye.y - s.y, z = eye.z - s.z; const l = Math.hypot(x, y, z) || 1; x /= l; y /= l; z /= l; const h = Math.hypot(x, z) || 1, r = s.halo * 1.9 * big, o = Math.min(0.45, l * 0.5); A[j] = z / h * r; A[j + 1] = 0; A[j + 2] = -x / h * r; A[j + 4] = -x * y / h * r; A[j + 5] = h * r; A[j + 6] = -z * y / h * r; A[j + 8] = x; A[j + 9] = y; A[j + 10] = z; A[j + 12] = s.x + x * o; A[j + 13] = s.y + y * o; A[j + 14] = s.z + z * o; A[j + 3] = A[j + 7] = A[j + 11] = 0; A[j + 15] = 1; j += 16; }      // columns: right, up, towards the eye
    this.halos.instanceMatrix.needsUpdate = true;
  }
}
