// Falling drizzle and light snow, everywhere on the map but never under a roof: a small height map of what lies under the open
// sky is drawn from above and follows the viewer. The haze and the dull light that go with the weather are in lighting.js.
import * as THREE from 'three';
import { month } from './season.js';

export const WEATHER = { auto: { label: 'Theo mùa' }, sunny: { label: 'Nắng' }, drizzle: { label: 'Mưa phùn' }, fog: { label: 'Sương mù' } };
/** The usual weather of Sơn Tây: drizzle in February and March, misty mornings from November to January. h: hour of the game (daytime.js). */
export function seasonWeather(h, d = new Date()) {
  const m = month(d);
  return m === 2 || m === 3 ? 'drizzle' : (m >= 11 || m === 1) && h >= 3.6 && h < 9 ? 'fog' : 'sunny';
}
const SPAN = 96, SIZE = 512, COUNT = { snow: { low: 900, medium: 2000, high: 3600, ultra: 5200 }, rain: { low: 1500, medium: 3000, high: 5000, ultra: 7000 } };

export class Weather {
  constructor({ renderer, scene, world, region }) {
    this.renderer = renderer; this.scene = scene; this.world = world; this.region = region; this.fall = ''; this.time = 0; this.checkT = 0; this.built = '';
    this.sky = new THREE.WebGLRenderTarget(SIZE, SIZE, { type: THREE.HalfFloatType, format: THREE.RedFormat, minFilter: THREE.LinearFilter, magFilter: THREE.LinearFilter, generateMipmaps: false });
    this.box = new THREE.Vector4(0, 0, SPAN, 0); this.at = null;
    this.cam = new THREE.OrthographicCamera(-SPAN / 2, SPAN / 2, SPAN / 2, -SPAN / 2, 1, 300); this.cam.up.set(0, 0, -1);
    this.top = new THREE.Scene(); this.top.overrideMaterial = new THREE.ShaderMaterial({
      side: THREE.DoubleSide,
      vertexShader: `varying float vY; void main(){ vec4 p = vec4(position, 1.0);
        #ifdef USE_INSTANCING
          p = instanceMatrix * p;
        #endif
        p = modelMatrix * p; vY = p.y; gl_Position = projectionMatrix * viewMatrix * p; }`,
      fragmentShader: 'varying float vY; void main(){ gl_FragColor = vec4(vY, 0.0, 0.0, 1.0); }',
    });
    this.mat = new THREE.ShaderMaterial({
      uniforms: { uTime: { value: 0 }, uCam: { value: new THREE.Vector3() }, uSky: { value: this.sky.texture }, uBox: { value: this.box }, uScale: { value: 800 }, uBright: { value: 1 }, uRain: { value: 0 } },
      vertexShader: `
        uniform float uTime, uScale, uRain; uniform vec3 uCam; uniform sampler2D uSky; uniform vec4 uBox; attribute float aSeed; varying float vA;
        void main(){
          vec3 B = vec3(40.0, 18.0, 40.0), p = position;
          p.y -= uTime * mix(0.9 + aSeed * 0.8, 3.2 + aSeed * 1.6, uRain);
          p.x += uTime * (0.35 + 0.45 * uRain) + (1.0 - uRain) * sin(uTime * (0.6 + aSeed) + aSeed * 40.0) * 0.45;
          p.z += (1.0 - uRain) * cos(uTime * (0.5 + aSeed * 0.7) + aSeed * 70.0) * 0.45;
          vec3 o = uCam - B * vec3(0.5, 0.4, 0.5);
          p = o + mod(p - o, B);
          float top = texture2D(uSky, vec2(p.x - uBox.x, uBox.y - p.z) / uBox.z).r;
          vec4 mv = viewMatrix * vec4(p, 1.0); float d = -mv.z;
          vA = (p.y < top + 0.02 ? 0.0 : 1.0) * smoothstep(0.25, 1.0, d) * (1.0 - smoothstep(16.0, 20.0, length(p.xz - uCam.xz)));
          gl_PointSize = clamp(mix(0.03 + aSeed * 0.035, 0.08, uRain) * uScale / max(d, 0.1), 1.2, 26.0);
          gl_Position = vA < 0.01 ? vec4(2.0, 2.0, 2.0, 1.0) : projectionMatrix * mv;
        }`,
      fragmentShader: `uniform float uBright, uRain; varying float vA; void main(){ vec2 q = gl_PointCoord - 0.5;
        float a = mix(smoothstep(0.5, 0.15, length(q)) * 0.9, smoothstep(0.05, 0.0, abs(q.x)) * smoothstep(0.5, 0.2, abs(q.y)) * 0.38, uRain) * vA; if (a < 0.02) discard;
        gl_FragColor = vec4(vec3(0.95, 0.97, 1.0) * uBright, a); }`,
      transparent: true, depthWrite: false,
    });
  }
  /** What falls: '' (nothing), 'snow' or 'rain'. */
  set(fall, quality) {
    if (fall === this.fall && (!fall || quality === this.made)) return; this.made = quality;      // (main.js asks every second)
    if (this.points) { this.points.removeFromParent(); this.points.geometry.dispose(); this.points = null; }
    this.fall = fall; if (!fall) return;
    const n = COUNT[fall][quality] || 2000, p = new Float32Array(n * 3), sd = new Float32Array(n);
    for (let i = 0; i < n; i++) { p[i * 3] = Math.random() * 40; p[i * 3 + 1] = Math.random() * 18; p[i * 3 + 2] = Math.random() * 40; sd[i] = Math.random(); }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(p, 3)); g.setAttribute('aSeed', new THREE.BufferAttribute(sd, 1));
    this.mat.uniforms.uRain.value = fall === 'rain' ? 1 : 0;
    this.points = new THREE.Points(g, this.mat); this.points.frustumCulled = false; this.points.renderOrder = 6; this.scene.add(this.points); this.at = null;
  }
  look(x, z) {
    const { renderer: r, cam, top, world: W } = this, shadow = r.shadowMap.enabled, old = r.getRenderTarget(), leaves = W.leaves;
    cam.position.set(x, 200, z); cam.lookAt(x, 0, z); cam.updateMatrixWorld(); this.box.set(x - SPAN / 2, z + SPAN / 2, SPAN, 0); this.at = [x, z];
    if (leaves) leaves.visible = false; const home = W.root.parent; top.add(W.root); r.shadowMap.enabled = false;
    r.setRenderTarget(this.sky); r.clear(); r.render(top, cam); r.setRenderTarget(old);
    r.shadowMap.enabled = shadow; home.add(W.root); if (leaves) leaves.visible = true;
  }
  update(dt, camera, pixelHeight, night) {
    this.time += dt; if (!this.points) return;
    const c = camera.position; this.checkT -= dt;
    if (this.checkT <= 0 || !this.at) { this.checkT = 0.5; const now = this.region ? [...this.region.cells.keys()].join() + !!this.region.site?.ready : ''; if (!this.at || now !== this.built || Math.hypot(c.x - this.at[0], c.z - this.at[1]) > 20) { this.built = now; this.look(Math.round(c.x / 4) * 4, Math.round(c.z / 4) * 4); } }
    const u = this.mat.uniforms; u.uTime.value = this.time % 3600; u.uCam.value.copy(c); u.uScale.value = pixelHeight / (2 * Math.tan(THREE.MathUtils.degToRad(camera.fov / 2))); u.uBright.value = night ? 0.6 : 1;
  }
}
