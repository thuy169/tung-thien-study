// Sky, sun, environment reflections, interior lights, light shafts through sun-facing windows and dust motes.
// The campus is large, so the shadow frustum, shafts, dust and the few real point lights follow the viewer.
import * as THREE from 'three';
import { Sky } from 'three/addons/objects/Sky.js';
import { dustSpriteTexture } from './textures.js';
import { headingToYaw, sunAt } from './geo.js';
import { Haze } from './haze.js';
import { Night } from './night.js';

export const PRESETS = {
  golden: {
    label: 'Hoàng hôn (golden hour)', sun: sunAt(0, 5.05), sunColor: 0xffb46e, sunI: 3.4, hemiSky: 0xa8c4ff, hemiGround: 0x6b5a45, hemiI: 0.5,
    exposure: 0.95, turbidity: 7, rayleigh: 2.6, mie: 0.006, mieG: 0.82, envI: 0.38, interior: 0.25, tube: 0.4, lamps: 0, shafts: 0.2, dust: 1, haze: [0.8, 0.76, 0.73], glow: [1.5, 1.2, 0.95],      // haze.js: what this sky shows just above the horizon away from the sun, and what is added towards it
  },
  day: {
    label: 'Ban ngày', sun: sunAt(0, 2), sunColor: 0xfff4e2, sunI: 3.0, hemiSky: 0xbcd8ff, hemiGround: 0x7a6b55, hemiI: 0.8,
    exposure: 0.72, turbidity: 4, rayleigh: 1.2, mie: 0.004, mieG: 0.8, envI: 0.5, interior: 0.45, tube: 0.9, lamps: 0, shafts: 0.07, dust: 0.5, haze: [1.22, 1.46, 1.6], glow: [0.7, 0.75, 0.72],
  },
  evening: {      // a quarter of an hour after sunset: the sun is under the horizon, 'sun' is the light of the sky from the west (from: its height in degrees), without shadows; night.js draws the sky, lamps and windows
    label: 'Học buổi tối', sun: sunAt(0, 6.25), from: 40, sunColor: 0xffc9a8, sunI: 0.45, hemiSky: 0xd4dcf0, hemiGround: 0x66626a, hemiI: 0.68,
    exposure: 1.15, turbidity: 10, rayleigh: 3, mie: 0.005, mieG: 0.8, envI: 1, interior: 1, tube: 3.2, lamps: 1, shafts: 0, dust: 0.15, haze: [0.125, 0.142, 0.227], glow: [0.758, 0.041, -0.151], band: [0.42, 0.14, 0.05], top: [0.03, 0.049, 0.137], pool: 2.4, window: 1, sign: 0.5,
  },
};

const QUALITY_SHADOW = { low: 0, medium: 1024, high: 2048, ultra: 4096 };
const QUALITY_DUST = { low: 150, medium: 400, high: 800, ultra: 1400 };
const N_INTERIOR = 4, N_LAMPS = 4, N_WIN = 12, SHADOW_HALF = 32;

export class Lighting {
  constructor(renderer, scene, world) {
    this.renderer = renderer; this.scene = scene; this.world = world;
    this.sunDir = new THREE.Vector3();
    this.time = 0; this.focus = new THREE.Vector3(30, 0, 0); this.refreshT = 0;

    this.sky = new THREE.Group(); this.daySky = new Sky(); this.daySky.scale.setScalar(2000); this.sky.add(this.daySky); scene.add(this.sky);
    this.envScene = new THREE.Scene(); this.envSky = new Sky(); this.envSky.scale.setScalar(900); this.envScene.add(this.envSky);
    this.pmrem = new THREE.PMREMGenerator(renderer); this.haze = new Haze(this); this.night = new Night(this); this.region = null;      // region: the town, for its lamps (main.js)
    this.envRT = null;

    this.hemi = new THREE.HemisphereLight(0xffffff, 0x444444, 0.5); scene.add(this.hemi);
    this.sun = new THREE.DirectionalLight(0xffffff, 3);
    this.sun.shadow.bias = -0.0003; this.sun.shadow.normalBias = 0.03;
    const sc = this.sun.shadow.camera; sc.left = -SHADOW_HALF; sc.right = SHADOW_HALF; sc.top = SHADOW_HALF; sc.bottom = -SHADOW_HALF; sc.near = 1; sc.far = 220;
    this.sunTarget = new THREE.Object3D(); scene.add(this.sunTarget); this.sun.target = this.sunTarget; scene.add(this.sun);

    // a fixed small pool of real lights, moved to the spots nearest the viewer
    this.interior = Array.from({ length: N_INTERIOR }, () => { const l = new THREE.PointLight(0xf2f5ff, 0, 11, 2); scene.add(l); return l; });
    this.lamps = Array.from({ length: N_LAMPS }, () => { const l = new THREE.PointLight(0xffc98a, 0, 20, 2); scene.add(l); return l; });

    this.shaftGroup = new THREE.Group(); scene.add(this.shaftGroup);
    this.shaftMat = new THREE.ShaderMaterial({
      uniforms: { uColor: { value: new THREE.Color(0xffd29a) }, uOpacity: { value: 0.15 }, uTime: { value: 0 } },
      vertexShader: `
        attribute float aT; varying float vT; varying vec3 vN; varying vec3 vW;
        void main(){ vT=aT; vec4 wp=modelMatrix*vec4(position,1.0); vW=wp.xyz; vN=normalize(mat3(modelMatrix)*normal);
          gl_Position=projectionMatrix*viewMatrix*wp; }`,
      fragmentShader: `
        uniform vec3 uColor; uniform float uOpacity; uniform float uTime; varying float vT; varying vec3 vN; varying vec3 vW;
        void main(){
          vec3 V=normalize(cameraPosition-vW);
          float f=pow(abs(dot(normalize(vN),V)),1.6);
          float fall=pow(max(1.0-vT,0.0),1.4)*smoothstep(0.0,0.06,vT);
          float n=0.8+0.2*sin(vW.x*2.7+vW.z*1.9+uTime*0.35)*sin(vW.y*3.3-uTime*0.25);
          gl_FragColor=vec4(uColor*uOpacity*f*fall*n,1.0);
        }`,
      transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide,
    });

    this.winUniform = Array.from({ length: N_WIN }, () => ({ c: new THREE.Vector4(), u: new THREE.Vector4() }));
    this.dustTex = dustSpriteTexture();
    this.dust = null;
    this.quality = 'high';
    this.presetName = 'golden';
  }

  setQuality(q) {
    this.quality = q;
    const size = QUALITY_SHADOW[q] ?? 2048;
    const enabled = size > 0;
    if (this.renderer.shadowMap.enabled !== enabled) {
      this.renderer.shadowMap.enabled = enabled;
      this.scene.traverse(o => { if (o.material) [].concat(o.material).forEach(m => { m.needsUpdate = true; }); });
    }
    this.renderer.shadowMap.type = q === 'medium' ? THREE.PCFShadowMap : THREE.PCFSoftShadowMap;
    this.sun.castShadow = enabled && !this.preset?.from;
    if (enabled && this.sun.shadow.mapSize.x !== size) {
      this.sun.shadow.mapSize.set(size, size);
      if (this.sun.shadow.map) { this.sun.shadow.map.dispose(); this.sun.shadow.map = null; }
    }
    this.sun.shadow.radius = q === 'ultra' ? 3 : 2;
    this.buildDust(QUALITY_DUST[q] ?? 600);
    this.applyDust();
  }

  setPreset(name) {
    const p = PRESETS[name] || PRESETS.golden;
    this.presetName = name in PRESETS ? name : 'golden';
    this.preset = p;
    const el = THREE.MathUtils.degToRad(p.sun[0]), yaw = headingToYaw(p.sun[1]);      // the real sun over Sơn Tây (21.1° north) in spring and autumn
    this.sunDir.set(-Math.sin(yaw) * Math.cos(el), Math.sin(el), -Math.cos(yaw) * Math.cos(el)).normalize();
    const dark = p.lamps > 0, up = THREE.MathUtils.degToRad(p.from || 0); this.beam = p.from ? new THREE.Vector3(-Math.sin(yaw) * Math.cos(up), Math.sin(up), -Math.cos(yaw) * Math.cos(up)) : this.sunDir;      // where the directional light comes from
    this.daySky.visible = this.envSky.visible = !dark; this.night.set(dark);
    for (const s of [this.daySky, this.envSky]) {
      const u = s.material.uniforms;
      u.turbidity.value = p.turbidity; u.rayleigh.value = p.rayleigh; u.mieCoefficient.value = p.mie; u.mieDirectionalG.value = p.mieG;
      u.sunPosition.value.copy(this.sunDir);
    }
    if (this.envRT) this.envRT.dispose();
    this.envRT = this.pmrem.fromScene(this.haze.around(), 0.02);
    this.scene.environment = this.envRT.texture;
    this.scene.environmentIntensity = p.envI;
    this.renderer.toneMappingExposure = p.exposure;
    this.sun.color.set(p.sunColor); this.sun.intensity = p.sunI; this.sun.visible = p.sunI > 0; this.sun.castShadow = this.renderer.shadowMap.enabled && !p.from;
    this.hemi.color.set(p.hemiSky); this.hemi.groundColor.set(p.hemiGround); this.hemi.intensity = p.hemiI;
    this.world.tubeMaterial.emissiveIntensity = p.tube;
    this.world.lampMaterial.emissiveIntensity = p.lamps * 6;
    for (const sc of this.world.screens) sc.mat.emissiveIntensity = p.lamps ? 0.7 : 0.85;
    this.haze.apply();      // fog, sky and sunlight of the weather
    this.placeSun();
    this.refresh(true);
    this.applyDust();
  }

  /** 'sunny', 'drizzle' or 'fog' (weather.js). */
  setWeather(kind) { this.weather = kind; this.setPreset(this.presetName); }

  placeSun() {
    // snap the shadow frustum to texels so shadows don't shimmer while walking
    const size = this.sun.shadow.mapSize.x || 2048, texel = (SHADOW_HALF * 2) / size;
    const t = this.focus;
    this.sunTarget.position.set(Math.round(t.x / texel) * texel, 0, Math.round(t.z / texel) * texel);
    this.sun.position.copy(this.sunTarget.position).addScaledVector(this.beam || this.sunDir, 120);
    this.sunTarget.updateMatrixWorld();
  }

  /** Move the pooled lights and rebuild the shafts near the focus point. */
  refresh(force = false) {
    const p = this.preset, f = this.focus, W = this.world;
    if (!p) return;
    const near = (list, n) => list.map(v => [v, (v.x - f.x) ** 2 + (v.y - f.y) ** 2 * 4 + (v.z - f.z) ** 2]).sort((a, b) => a[1] - b[1]).slice(0, n);
    const rooms = near(W.interiorLightSpots, N_INTERIOR), away = p.lamps > 0 && !(rooms[0]?.[1] < 90 ** 2);      // out in the town the lights of the class rooms serve street lamps too
    if (!away) rooms.forEach(([v], i) => { const l = this.interior[i]; l.position.copy(v); l.intensity = p.interior * 9; l.color.set(0xf2f5ff); l.distance = 11; l.spot = null; l.want = undefined; });
    this.night.refresh(f, away ? [...this.lamps, ...this.interior] : this.lamps); if (!p.lamps) near(W.lampSpots, N_LAMPS).forEach(([v], i) => { this.lamps[i].position.copy(v); this.lamps[i].intensity = 0; });
    // nearest sun-facing windows
    const sunXZ = new THREE.Vector2(this.sunDir.x, this.sunDir.z).normalize();
    const lit = W.sunWindows
      .filter(w => w.n[0] * sunXZ.x + w.n[1] * sunXZ.y > 0.25)
      .map(w => [w, (w.c[0] - f.x) ** 2 + ((w.c[1] - f.y) * 3) ** 2 + (w.c[2] - f.z) ** 2])
      .sort((a, b) => a[1] - b[1]).slice(0, N_WIN).map(a => a[0]);
    const key = lit.map(w => w.c.join()).join('|');
    if (!force && key === this.litKey) return;
    this.litKey = key;
    lit.forEach((w, i) => { this.winUniform[i].c.set(w.c[0], w.c[1], w.c[2], w.hw); this.winUniform[i].u.set(w.u[0], w.u[1], w.hh, 1); });
    for (let i = lit.length; i < N_WIN; i++) this.winUniform[i].u.w = 0;
    this.buildShafts(lit);
  }

  buildShafts(wins) {
    for (const c of [...this.shaftGroup.children]) { c.geometry.dispose(); this.shaftGroup.remove(c); }
    const p = this.preset;
    if (!p || p.shafts <= 0 || this.sunDir.y <= 0.02) return;
    const d = this.sunDir.clone().negate();
    const pos = [], tv = [];
    for (const w of wins) {
      const [cx, cy, cz] = w.c, [ux, uz] = w.u;
      const corners = [[-w.hw, -w.hh], [w.hw, -w.hh], [w.hw, w.hh], [-w.hw, w.hh]].map(([a, h]) => new THREE.Vector3(cx + ux * a, cy + h, cz + uz * a));
      const inward = Math.max(0.15, -(d.x * w.n[0] + d.z * w.n[1]));
      const far = corners.map(c => c.clone().addScaledVector(d, Math.min((c.y - w.base) / -d.y, w.depth / inward)));
      for (let i = 0; i < 4; i++) {
        const j = (i + 1) % 4, a = corners[i], b = corners[j], c = far[j], e = far[i];
        pos.push(...a.toArray(), ...b.toArray(), ...c.toArray(), ...a.toArray(), ...c.toArray(), ...e.toArray());
        tv.push(0, 0, 1, 0, 1, 1);
      }
    }
    if (!pos.length) return;
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
    g.setAttribute('aT', new THREE.Float32BufferAttribute(tv, 1));
    g.computeVertexNormals();
    const mesh = new THREE.Mesh(g, this.shaftMat);
    mesh.frustumCulled = false; mesh.renderOrder = 5;
    this.shaftGroup.add(mesh);
    this.shaftMat.uniforms.uOpacity.value = p.shafts;
  }

  buildDust(count) {
    if (this.dust) { this.scene.remove(this.dust); this.dust.geometry.dispose(); }
    // particles live in a 14 m box that wraps around the camera
    const pos = new Float32Array(count * 3), seed = new Float32Array(count);
    for (let i = 0; i < count; i++) { pos[i * 3] = Math.random() * 14; pos[i * 3 + 1] = Math.random() * 3.2; pos[i * 3 + 2] = Math.random() * 14; seed[i] = Math.random() * 100; }
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.BufferAttribute(pos, 3));
    g.setAttribute('aSeed', new THREE.BufferAttribute(seed, 1));
    const mat = new THREE.ShaderMaterial({
      uniforms: {
        uTime: { value: 0 }, uSun: { value: this.sunDir }, uMap: { value: this.dustTex }, uOrigin: { value: new THREE.Vector3() },
        uWinC: { value: this.winUniform.map(w => w.c) }, uWinU: { value: this.winUniform.map(w => w.u) },
        uAmount: { value: 1 }, uColor: { value: new THREE.Color(0xffe2b8) }, uScale: { value: 1 },
      },
      vertexShader: `
        #define NW ${N_WIN}
        uniform float uTime; uniform vec3 uSun; uniform vec3 uOrigin; uniform vec4 uWinC[NW]; uniform vec4 uWinU[NW]; uniform float uScale;
        attribute float aSeed; varying float vLit;
        void main(){
          vec3 p = position;
          p.xz = uOrigin.xz - 7.0 + mod(p.xz - uOrigin.xz + 7.0 + vec2(uTime*0.05, uTime*0.03), 14.0);
          p.y += uOrigin.y;
          p += vec3(sin(uTime*0.13+aSeed)*0.25, sin(uTime*0.09+aSeed*1.7)*0.18, cos(uTime*0.11+aSeed*0.7)*0.25);
          float lit = 0.0;
          if (uSun.y > 0.02) {
            for (int i = 0; i < NW; i++) {
              vec4 c = uWinC[i]; vec4 u = uWinU[i];
              if (u.w < 0.5) continue;
              vec3 n = vec3(-u.y, 0.0, u.x);
              float dn = dot(uSun, n);
              if (abs(dn) < 1e-3) continue;
              float t = dot(c.xyz - p, n) / dn;
              if (t <= 0.0 || t > 14.0) continue;
              vec3 h = p + uSun * t - c.xyz;
              float a = dot(h.xz, u.xy);
              if (abs(a) < c.w && abs(h.y) < u.z) lit = 1.0;
            }
          }
          vLit = lit;
          vec4 mv = modelViewMatrix * vec4(p, 1.0);
          gl_PointSize = (lit > 0.5 ? 0.022 : 0.012) * uScale * 600.0 / -mv.z;
          gl_Position = projectionMatrix * mv;
        }`,
      fragmentShader: `
        uniform sampler2D uMap; uniform float uAmount; uniform vec3 uColor; varying float vLit;
        void main(){ float a = texture2D(uMap, gl_PointCoord).a; gl_FragColor = vec4(uColor * a * uAmount * (vLit > 0.5 ? 0.9 : 0.05), 1.0); }`,
      transparent: true, depthWrite: false, blending: THREE.AdditiveBlending,
    });
    this.dust = new THREE.Points(g, mat);
    this.dust.frustumCulled = false;
    this.scene.add(this.dust);
  }

  applyDust() {
    if (!this.dust || !this.preset) return;
    this.dust.material.uniforms.uAmount.value = this.preset.dust;
    this.dust.material.uniforms.uSun.value = this.sunDir;
    this.dust.visible = this.preset.dust > 0.05;
  }

  setPixelScale(s) { if (this.dust) this.dust.material.uniforms.uScale.value = s; }

  /** focus = camera / player position. */
  update(dt, focus) {
    this.time += dt;
    this.shaftMat.uniforms.uTime.value = this.time;
    if (focus) {
      this.haze.update(dt, focus); this.night.update(dt, focus, [...this.lamps, ...this.interior]); this.sky.position.set(focus.x, 0, focus.z);      // the sky dome follows the viewer (the town is kilometres from the school)
      this.dust?.material.uniforms.uOrigin.value.set(focus.x, Math.floor((focus.y - 0.2) / 3.6) * 3.6 + 0.35, focus.z);
      if (focus.distanceToSquared(this.focus) > 4) { this.focus.copy(focus); this.placeSun(); }
      this.refreshT -= dt;
      if (this.refreshT <= 0) { this.refreshT = 0.5; this.focus.copy(focus); this.placeSun(); this.refresh(); }
    }
    if (this.dust) this.dust.material.uniforms.uTime.value = this.time;
  }
}
