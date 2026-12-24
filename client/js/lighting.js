// Sky, sun, environment reflections, interior lights, light shafts through sun-facing windows and dust motes.
// The campus is large, so the shadow frustum, shafts, dust and the few real point lights follow the viewer.
import * as THREE from 'three';
import { Sky } from 'three/addons/objects/Sky.js';
import { dustSpriteTexture } from './textures.js';
import { headingToYaw } from './geo.js';
import { look, gameHour } from './daytime.js';
import { Haze } from './haze.js';
import { Night } from './night.js';

/** Hours at which the light can be stopped by hand for tests and pictures (setPreset); in the game it goes on by itself, see daytime.js. */
const STOPS = { golden: 17.05, day: 14, evening: 18.25, night: 21, dawn: 5.75, morning: 6.95 };

const QUALITY_SHADOW = { low: 0, medium: 1024, high: 2048, ultra: 4096 };
const QUALITY_DUST = { low: 150, medium: 400, high: 800, ultra: 1400 };
const N_INTERIOR = 4, N_LAMPS = 4, N_WIN = 12, SHADOW_HALF = 32;

export class Lighting {
  constructor(renderer, scene, world) {
    this.renderer = renderer; this.scene = scene; this.world = world;
    this.sunDir = new THREE.Vector3();
    this.time = 0; this.focus = new THREE.Vector3(30, 0, 0); this.refreshT = 0;

    this.sky = new THREE.Group(); this.daySky = new Sky(); this.daySky.scale.setScalar(2000); this.daySky.renderOrder = 1; /* after everything solid, which hides most of it: its formula is dear */ this.sky.add(this.daySky); scene.add(this.sky);
    this.envScene = new THREE.Scene(); this.envSky = new Sky(); this.envSky.scale.setScalar(900); this.envScene.add(this.envSky);
    { const keep = new THREE.Mesh(new THREE.BufferGeometry().setAttribute('position', new THREE.Float32BufferAttribute(9, 3)), new THREE.MeshBasicMaterial({ name: 'PMREM.Background', side: THREE.BackSide, depthWrite: false, depthTest: false })); keep.frustumCulled = false; this.envScene.add(keep); }      // an empty triangle: three.js makes this material anew for every picture that glass and water mirror and throws it away again; as long as one of its kind stays, its program is not compiled each time (every 5 seconds in the evening)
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
    this.held = null; this.hour = gameHour(); this.stepT = this.envT = 0; this.beam = new THREE.Vector3(0, 1, 0);      // held: an hour that stands still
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
    this.sun.castShadow = enabled;
    if (enabled && this.sun.shadow.mapSize.x !== size) {
      this.sun.shadow.mapSize.set(size, size);
      if (this.sun.shadow.map) { this.sun.shadow.map.dispose(); this.sun.shadow.map = null; }
    }
    this.sun.shadow.radius = q === 'ultra' ? 3 : 2;
    this.buildDust(QUALITY_DUST[q] ?? 600);
    this.applyDust();
  }

  /** Is it dark outside (street lamps on)? */
  get isNight() { return (this.preset?.dark || 0) > 0.5; }
  /** Stop the clock at an hour (0 … 24), null: let it run again. */
  setHour(h) { this.held = h; this.whole(); }
  setPreset(name) { this.setHour(STOPS[name] ?? null); }
  /** Everything at once: at the start, when the weather or the quality changes, after a jump of the clock. */
  whole() { this.flow(true); this.settle(true); this.mirror(); }
  /** 'sunny', 'drizzle' or 'fog' (weather.js). */
  setWeather(kind) { this.weather = kind; this.whole(); }

  /** The hour of now: colours and strength of all light, every frame. turn: the sun moves on, too (its shadows would crawl if it did that in every frame). */
  flow(turn) {
    this.hour = this.held ?? gameHour(); const p = this.preset = look(this.hour);
    if (turn) {
      const dir = (el, az, out) => { const e = THREE.MathUtils.degToRad(el), yaw = headingToYaw(az); return out.set(-Math.sin(yaw) * Math.cos(e), Math.sin(e), -Math.cos(yaw) * Math.cos(e)); };      // the real sun over Sơn Tây (21.1° north) in spring and autumn
      dir(p.el, p.az, this.sunDir); this.moonDir = this.sunDir.clone().negate();      // full moon: opposite the sun
      // where the directional light comes from: the sun; after sunset the bright western sky (40° up), then the moon
      if (p.el > -0.6) this.beam.copy(this.sunDir); else { dir(40, p.az, this.beam); if (p.moon) { const m = this.moonDir.clone(); m.y = Math.max(m.y, 0.35); this.beam.lerp(m.normalize(), p.moon); } this.beam.normalize(); }
      this.beam.y = Math.max(this.beam.y, 0.012);
    }
    for (const s of [this.daySky, this.envSky]) {
      const u = s.material.uniforms; s.visible = p.dark < 0.999;
      u.turbidity.value = p.turbidity; u.rayleigh.value = p.rayleigh; u.mieCoefficient.value = p.mie; u.mieDirectionalG.value = p.mieG;
      u.sunPosition.value.copy(this.sunDir);
    }
    this.scene.environmentIntensity = p.envI; this.renderer.toneMappingExposure = p.exposure;
    this.sun.color.setRGB(...p.sunColor); this.hemi.color.setRGB(...p.hemiSky); this.hemi.groundColor.setRGB(...p.hemiGround);
    // the light keeps its shadow map all the time (without it every material of the map would have to be made anew at sunset); at night it is only not drawn
    const sh = this.sun.shadow; sh.intensity = p.shadow; sh.autoUpdate = p.shadow > 0.01;
    this.world.tubeMaterial.emissiveIntensity = p.tube; this.world.lampMaterial.emissiveIntensity = p.lamps * 6; for (const sc of this.world.screens) sc.mat.emissiveIntensity = p.screen;
    this.shaftMat.uniforms.uOpacity.value = p.shafts; this.night.level(p); this.haze.tint();
  }
  /** What costs more and may lag a second behind: mist, mountains, the dark sky, shafts of sunlight. */
  settle(all) { this.night.set(this.preset.lamps > 0 || this.preset.window > 0); this.haze.apply(); this.placeSun(); this.refresh(all); this.applyDust(); }
  /** What glass, water and wet streets mirror. */
  mirror() { const was = this.envRT; this.envRT = this.pmrem.fromScene(this.haze.around(), 0.02); this.scene.environment = this.envRT.texture; was?.dispose(); this.seen = this.preset.el; this.seenGrey = this.haze.grey; this.seenV = this.haze.overcast(0.5)[1]; }
  /** By day: the graphics card gets the materials of the night to prepare in the background, or the picture would stand still for a second or two when the first lamps go on. Nothing of it is seen:
   *  the clock is back before the next picture. compile: makes the materials of everything in the scene (graphics.js). */
  warm(compile, key) {
    // again when a new kind of lit board has come since; one of each kind stays in the scene, unseen: the program would go with the last place that has such boards
    const L = this.lettered ||= new Set(); for (const t of this.night.towns()) for (const m of t.own) if (m.map && m.isMeshStandardMaterial && m.name !== 'townPlates' && !L.has(m.name)) { L.add(m.name); const k = m.clone(), g = new THREE.PlaneGeometry(1, 1), o = new THREE.Mesh(g, k); g.setAttribute('color', new THREE.Float32BufferAttribute(12, 3)); this.night.sign(k, 0.1); o.visible = false; this.scene.add(o); this.warmed = null; }
    if (this.held !== null || !this.preset || this.preset.el < 2.4 || !this.night.front()) return; if (!this.fresh) { this.ahead ||= this.night.ahead(); return; } this.fresh = false; if (this.warmed === key) return; this.warmed = key; const was = this.hour;      // (first the windows, 3 ms of every picture: update)
    this.held = 18.5; this.flow(true); this.settle(true); this.region?.far?.tick?.(this.focus.x, this.focus.z); compile(); const r = this.renderer, rt = r.getRenderTarget(); r.setRenderTarget(this.envRT); r.compile(this.envScene, this.sun.shadow.camera); r.setRenderTarget(rt); /* the sky that glass mirrors */ this.held = null; this.whole(); if (Math.abs(this.hour - was) > 1) this.whole();
  }
  /** Every frame. */
  turn(dt) {
    const slow = this.preset && (this.preset.el > 22 || this.preset.deep > 0.995); this.stepT -= dt; this.envT -= dt; const step = this.stepT <= 0; this.flow(step); if (!step) return; this.stepT = slow ? 1.5 : 0.5;
    this.lap = (this.lap || 0) + 1; this.settle(this.lap % 4 === 0 && this.preset.shafts > 0);
    if (this.envT <= 0) { this.envT = slow ? 12 : 5; const e = this.preset.el; if (this.seen === undefined || Math.abs(e - this.seen) > (slow ? 2 : 0.6) && !(this.preset.deep > 0.995 && this.seen < -14) && !(this.haze.grey && this.seenGrey && Math.abs(this.haze.overcast(0.5)[1] / this.seenV - 1) < 0.05) || this.haze.grey !== this.seenGrey) this.mirror(); }
  }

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
    const rooms = near(W.interiorLightSpots, N_INTERIOR), away = this.night.on && !(rooms[0]?.[1] < 90 ** 2);      // out in the town the lights of the class rooms serve street lamps too
    if (!away) rooms.forEach(([v], i) => { const l = this.interior[i]; l.position.copy(v); l.intensity = p.interior * 9; l.color.set(0xf2f5ff); l.distance = 11; l.spot = null; l.want = undefined; });
    this.night.refresh(f, away ? [...this.lamps, ...this.interior] : this.lamps); if (!this.night.on) near(W.lampSpots, N_LAMPS).forEach(([v], i) => { this.lamps[i].position.copy(v); this.lamps[i].intensity = 0; });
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
    this.time += dt; this.turn(dt); if (this.ahead) { const end = performance.now() + 3; do if (this.ahead.next().done) { this.ahead = null; this.fresh = true; } while (this.ahead && performance.now() < end); }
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
