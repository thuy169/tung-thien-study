// What lies between the eye and the houses: the haze of a clear day, the low mist of winter mornings, the grey of drizzle, wet streets. The sky of lighting.js is
// far lighter towards the sun than away from it, so a fog of one colour stands under it as a brown or blue band: here the fog gets lighter towards the sun, in the
// colours that sky has just above the horizon. Morning mist thins out by the clock and is gone at nine; a veil in front of the sky goes with it, and the sun stands
// in it as a warm disc.
import * as THREE from 'three';
import { loadSettings } from './config.js';
import { hills } from './crops.js';

// three's own fog (r170) with a direction added. The values are plain objects: every material keeps a link to them, three would copy its own classes. The tone
// curve follows where nothing else applies it later (low qualities, photographs).
const SUN = { x: 0, y: 0, z: 0, w: 0 }, BASE = { x: 0, y: 0, z: 0 }, GLOW = { x: 0, y: 0, z: 0, w: 0 };      // where the sun is (w = how much further one sees up high), the colour away from it, what comes on top towards it (w = 1: distances measured as the crow flies, 0: only the way straight ahead, as three does it: then one sees farther at the edges of the picture than in the middle)
/** How far one sees on a clear day (m), by quality: out to there far.js fills the land with light cells. 0 = none, the haze ends where the full cells end. */
export const REACH = { low: 0, medium: 700, high: 950, ultra: 950 };
{
  const C = THREE.ShaderChunk, D = 'vFogDepth = - mvPosition.z;', V = 'varying float vFogDepth;', S = 'smoothstep( fogNear, fogFar, vFogDepth );', M = 'mix( gl_FragColor.rgb, fogColor, fogFactor );';
  if (C.fog_vertex.includes(D) && C.fog_pars_vertex.includes(V) && C.fog_pars_fragment.includes(V) && C.fog_fragment.includes(S) && C.fog_fragment.includes(M)) {
    C.fog_pars_vertex = C.fog_pars_vertex.replace(V, V + '\n\tvarying vec3 vFogWay;'); C.fog_vertex = C.fog_vertex.replace(D, D + '\n\tvFogWay = ( vec4( mvPosition.xyz, 0.0 ) * viewMatrix ).xyz;');
    C.fog_pars_fragment = C.fog_pars_fragment.replace(V, V + '\n\tvarying vec3 vFogWay;\n\tuniform vec4 hazeSun;\n\tuniform vec3 hazeBase;\n\tuniform vec4 hazeGlow;');
    C.fog_fragment = C.fog_fragment.replace(S, 'smoothstep( fogNear, fogFar * ( 1.0 + hazeSun.w * smoothstep( 3.0, 24.0, cameraPosition.y + vFogWay.y ) ), mix( vFogDepth, length( vFogWay ), hazeGlow.w ) );')
      .replace('gl_FragColor.rgb = ' + M, 'vec3 fogTone = fogColor;\n\tif ( hazeBase.r > 0.0 ) { float s = 0.5 + 0.5 * dot( normalize( vFogWay ), hazeSun.xyz ); s *= s; fogTone = hazeBase + hazeGlow.xyz * s * s;\n\t#ifdef TONE_MAPPING\n\t\tfogTone = toneMapping( fogTone );\n\t#endif\n\tfogTone = linearToOutputTexel( vec4( fogTone, 1.0 ) ).rgb; }\n\tgl_FragColor.rgb = mix( gl_FragColor.rgb, fogTone, fogFactor );');
    for (const s of Object.values(THREE.ShaderLib)) if (s.uniforms?.fogColor) { s.uniforms.hazeSun = { value: SUN }; s.uniforms.hazeBase = { value: BASE }; s.uniforms.hazeGlow = { value: GLOW }; }
  }
}
const soft = (a, b, x) => { const t = Math.max(0, Math.min(1, (x - a) / (b - a))); return t * t * (3 - 2 * t); }, blend = (a, b, k) => a.map((v, i) => v + (b[i] - v) * k);
/** How thick a winter morning's mist is at an hour of the game (0..1): it rises before dawn, is thickest until half past six and gone at nine. */
export const mistAt = (h) => soft(3.6, 5.2, h) * (1 - soft(6.5, 9, h));

export class Haze {
  constructor(lighting) {
    this.L = lighting; this.m = 0; this.t = 0; this.version = 0; lighting.scene.fog = new THREE.Fog(0xffffff, 80, 335); this.veil = this.disc = this.dome = null;
  }
  /** Thickness of the mist now; chosen by hand in the settings it stays. */
  thick() { return this.L.weather !== 'fog' ? 0 : this.byHand ? 1 : mistAt(this.L.hour); }
  get rise() { return SUN.w; }
  get grey() { return this.L.weather === 'drizzle' || this.m > 0.5; }
  /** The colour of the haze in a direction (length 1). */
  at(x, y, z, out = new THREE.Color()) { const s = (0.5 + 0.5 * (x * SUN.x + y * SUN.y + z * SUN.z)) ** 4; return out.setRGB(BASE.x + GLOW.x * s, BASE.y + GLOW.y * s, BASE.z + GLOW.z * s); }
  /** Colours, reach, sky and sunlight for the preset and the weather. */
  apply() { this.byHand = loadSettings().weather === 'fog'; const p = this.L.preset; this.tint(); this.version++; this.front(this.L.weather === 'drizzle' ? 1 : this.m, this.m > 0.6 && p.dark < 0.3, p); }
  /** Colours and strength alone, cheap enough for every frame. */
  tint() {
    const L = this.L, p = L.preset, rain = L.weather === 'drizzle', m = this.m = this.thick(), k = rain ? 1 : Math.sqrt(m), e = 1 / p.exposure, f = L.scene.fog;
    const night = 1 - 0.62 * p.deep, day = rain ? [[0.5 * e, 0.535 * e, 0.555 * e], [0, 0, 0]] : [[0.48 * e, 0.5 * e, 0.515 * e], [0.5 * e, 0.28 * e, 0.08 * e]], low = 0.35 + 0.65 * soft(-1, 9, p.el), dull = [blend(day[0].map(v => v * low), [0.1 * night, 0.122 * night, 0.17 * night], p.dark), blend(day[1].map(v => v * low), [0, 0, 0], p.dark)], B = blend(p.haze, dull[0], k), G = blend(p.glow, dull[1], k);
    [BASE.x, BASE.y, BASE.z] = B; [GLOW.x, GLOW.y, GLOW.z] = G; SUN.x = L.sunDir.x; SUN.y = L.sunDir.y; SUN.z = L.sunDir.z; SUN.w = rain ? 0 : 0.9 * m;
    f.color.setRGB(...B); const r = m ** 0.6; f.near = rain ? 26 : 110 + (5 - 110) * r; f.far = rain ? 205 : 335 + (105 - 335) * r;
    const R = REACH[L.quality] || 0, wide = R && !rain ? (1 - r) ** 2 : 0; f.near += 40 * wide; f.far += (R - 350) * wide; f.rise = SUN.w; GLOW.w = wide;      // the wide view of clear days: none in drizzle and thick mist, it opens while the last mist goes
    L.sky.visible = !rain && m < 0.985; L.scene.background = L.sky.visible ? null : f.color; L.sun.intensity = p.sunI * (rain ? 0.18 : 1 - 0.82 * m); L.hemi.intensity = p.hemiI * (rain ? 1.5 : 1 + 0.5 * m);
  }
  /** The veil before the sky (all of it in drizzle, less and less while mist thins out) and the disc of the sun in thick mist; in thinner mist the sun of the sky shines through. */
  front(m, sun, p) {
    const S = this.L.scene, thin = m > 0.01; if (this.veil) this.veil.visible = thin; if (this.disc) this.disc.visible = sun;
    if (thin) {
      if (!this.veil) { const g = new THREE.SphereGeometry(872, 32, 12, 0, Math.PI * 2, 0, Math.PI * 0.53); g.setAttribute('color', new THREE.BufferAttribute(new Float32Array(g.attributes.position.count * 4), 4)); this.veil = new THREE.Mesh(g, new THREE.MeshBasicMaterial({ vertexColors: true, transparent: true, depthWrite: false, fog: false, side: THREE.BackSide, name: 'mistVeil' })); this.veil.renderOrder = -4; this.veil.frustumCulled = false; S.add(this.veil); }
      const P = this.veil.geometry.attributes.position, C = this.veil.geometry.attributes.color, c = new THREE.Color(); for (let i = 0; i < P.count; i++) { const y = P.getY(i) / 872; this.at(P.getX(i) / 872, y, P.getZ(i) / 872, c); C.setXYZW(i, c.r, c.g, c.b, this.cover(y, m)); } C.needsUpdate = true;
    }
    if (sun) {
      if (!this.disc) { this.disc = new THREE.Sprite(new THREE.SpriteMaterial({ map: glare(), transparent: true, depthWrite: false, fog: false, name: 'mistSun' })); this.disc.scale.setScalar(2 * 865 * Math.tan(13 * Math.PI / 180)); this.disc.renderOrder = -3; S.add(this.disc); }
      const e = 1 / p.exposure; this.disc.material.color.setRGB(2.6 * e, 1.15 * e, 0.22 * e); this.disc.material.opacity = soft(0.6, 0.96, m);
    }
  }
  /** How much of the sky the mist hides at a height (sine of the angle): the horizon last to clear, the zenith first. */
  cover(up, m = this.m) { return m ** (0.22 + 1.5 * Math.max(0, up) ** 0.7); }
  /** What smooth and wet things mirror in dull weather: a grey sky, lighter overhead. */
  around() {
    this.m = this.thick(); if (!this.grey) return this.L.envScene; if (!this.dome) { const g = new THREE.SphereGeometry(50, 16, 12); g.setAttribute('color', new THREE.BufferAttribute(new Float32Array(g.attributes.position.count * 3), 3)); this.dome = new THREE.Scene(); this.dome.add(new THREE.Mesh(g, new THREE.MeshBasicMaterial({ vertexColors: true, fog: false, toneMapped: false, side: THREE.BackSide }))); }
    const g = this.dome.children[0].geometry, P = g.attributes.position, C = g.attributes.color; for (let i = 0; i < P.count; i++) C.setXYZ(i, ...this.overcast(P.getY(i) / 50)); C.needsUpdate = true; return this.dome;
  }
  overcast(y) { const p = this.L.preset, v = (0.08 * (1 - 0.6 * p.deep) * p.dark + 0.66 / p.exposure * (0.35 + 0.65 * soft(-1, 9, p.el)) * (1 - p.dark)) * (y < -0.02 ? 0.22 : 0.9 + 0.55 * y); return [v * 0.96, v, v * 1.03]; }
  update(dt, focus) {
    for (const o of [this.veil, this.disc]) if (o?.visible) { o.position.set(focus.x, focus.y, focus.z); if (o === this.disc) o.position.addScaledVector(this.L.sunDir, 865); }
    if ((this.t -= dt) > 0) return; this.t = 2; wetGround(this.L.world.root, this.L.weather === 'drizzle');
  }
}
/** The sun through mist: a yellow disc with a wide pale glow. */
function glare() {
  const n = 128, d = new Uint8Array(n * n * 4); for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) { const r = Math.hypot(x + 0.5 - n / 2, y + 0.5 - n / 2) / (n / 2), disc = 1 - soft(0.085, 0.115, r), g = Math.max(0, 1 - r) ** 3, k = 1 - disc, o = (y * n + x) * 4; d[o] = 255 - 48 * k; d[o + 1] = d[o + 2] = 255; d[o + 3] = 255 * Math.max(disc, 0.34 * g); }
  const t = new THREE.DataTexture(d, n, n); t.colorSpace = THREE.SRGBColorSpace; t.magFilter = t.minFilter = THREE.LinearFilter; t.needsUpdate = true; return t;
}

// ------------------------------------------------------------------ wet ground
/** Material → [how much darker, how smooth, size of its puddles in lengths of its picture] when it is wet. These are shared by the whole map: a dozen numbers change it everywhere. */
const WET = { townAsphalt: [0.42, 1, 3.1], asphalt: [0.42, 1, 7], streetAsphalt: [0.42, 1, 7], townPavers: [0.58, 0.5], pavers: [0.6, 0.5], townBrick: [0.55, 1, 6.1], brick: [0.58, 0.55], townYard: [0.64, 0.5], townCourt: [0.64, 0.5], 'townPave-terrazzo': [0.6, 0.45], 'townPave-worm': [0.62, 0.5], 'townPave-stone': [0.6, 0.5], townEarth: [0.66, 0.66], townPaint: [0.8, 0.4], townGround: [0.82, 1], townField: [0.82, 1], townGrass: [0.84, 1] }, DRY = new Map(), POOLS = new Map();
/** Where the water stands: damp everywhere (0.52), nearly a mirror in the hollows. */
function puddles(size) {
  if (!POOLS.size) { const n = 128, d = new Uint8Array(n * n * 4), a = hills(5, 131), b = hills(13, 132), c = hills(40, 133); for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) { const u = x / n, v = y / n, h = a(u, v) * 0.6 + b(u, v) * 0.28 + c(u, v) * 0.12, o = (y * n + x) * 4; d[o] = d[o + 2] = 0; d[o + 1] = 255 * (0.13 + 0.4 * soft(0.36, 0.47, h)); d[o + 3] = 255; } POOLS.set(0, d); }
  let t = POOLS.get(size); if (!t) { t = new THREE.DataTexture(POOLS.get(0), 128, 128); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.setScalar(1 / size); t.magFilter = THREE.LinearFilter; t.minFilter = THREE.LinearMipmapLinearFilter; t.generateMipmaps = true; t.needsUpdate = true; POOLS.set(size, t); } return t;
}
export function wetGround(root, on) {
  if (!on) { for (const [m, d] of DRY) { m.color.copy(d.color); m.roughness = d.rough; if (m.roughnessMap !== d.map) { m.roughnessMap = d.map; m.needsUpdate = true; } } DRY.clear(); return; }
  root.traverse(o => { if (o.isMesh) for (const m of Array.isArray(o.material) ? o.material : [o.material]) { const w = WET[m.name]; if (!w || DRY.has(m)) continue; DRY.set(m, { color: m.color.clone(), rough: m.roughness, map: m.roughnessMap }); m.color.multiplyScalar(w[0]); m.roughness = w[2] ? 1 : Math.min(m.roughness, w[1]); if (w[2]) { m.roughnessMap = puddles(w[2]); m.needsUpdate = true; } } });
}
