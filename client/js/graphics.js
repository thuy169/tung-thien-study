// Renderer + post-processing with Low / Medium / High / Ultra presets.
import * as THREE from 'three';
import { EffectComposer } from 'three/addons/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/addons/postprocessing/RenderPass.js';
import { UnrealBloomPass } from 'three/addons/postprocessing/UnrealBloomPass.js';
import { GTAOPass } from 'three/addons/postprocessing/GTAOPass.js';
import { OutputPass } from 'three/addons/postprocessing/OutputPass.js';

// three's light formula works out the whole gloss of every lamp for every point of the picture, also of lamps that are off or out of reach, and reads the shadow map seventeen times
// where the sun cannot reach at all. Here it stops as soon as nothing can come of it: the same numbers, far less work for the graphics card (8 lamps outdoors by day: 8 formulas a point for nothing).
{
  const C = THREE.ShaderChunk, put = (k, a, b) => { if (C[k].includes(a)) C[k] = C[k].replaceAll(a, b); else console.warn('graphics.js: not found in', k); };
  put('lights_pars_begin', 'light.color = pointLight.color;\n\t\tlight.color *= getDistanceAttenuation( lightDistance, pointLight.distance, pointLight.decay );', 'if ( pointLight.color == vec3( 0.0 ) || ( pointLight.distance > 0.0 && lightDistance >= pointLight.distance ) ) light.color = vec3( 0.0 );\n\t\telse light.color = pointLight.color * getDistanceAttenuation( lightDistance, pointLight.distance, pointLight.decay );');
  // (-0.4: light creeps round leaves and seedlings, nature.js and crops.js: up to 0.72 d + 0.28 = 0)
  const s = 'directionalShadowMap[ i ], directionalLightShadow.shadowMapSize, directionalLightShadow.shadowIntensity, directionalLightShadow.shadowBias, directionalLightShadow.shadowRadius, vDirectionalShadowCoord[ i ] )';
  put('lights_fragment_begin', `directLight.color *= ( directLight.visible && receiveShadow ) ? getShadow( ${s} : 1.0;`, `if ( receiveShadow && directionalLightShadow.shadowIntensity > 0.0 && dot( geometryNormal, directLight.direction ) > -0.4 ) directLight.color *= getShadow( ${s};`);
  put('lights_fragment_begin', '\n\t\tRE_Direct( directLight,', '\n\t\tif ( directLight.color != vec3( 0.0 ) ) RE_Direct( directLight,');
  put('shadowmap_pars_fragment', 'texture2D( depths, uv )', 'textureLod( depths, uv, 0.0 )');      // (the map has no smaller levels; asked for in this way it is really not read where the branch round it is not taken)
}

/** Solid things are drawn before the ground they hide, and of the layers on the ground the topmost first (they are told apart by their polygon offset): so the graphics card does not colour points that are painted
 *  over right after. Within each step the order is that of three.js; the picture is the same, because every point still shows what is nearest. */
const LATE = { townFar: 20, townGround: 30, townField: 30 }, stage = (m) => m.drawStage ??= m.polygonOffset ? 12 + m.polygonOffsetFactor : LATE[m.name] ?? (m.alphaTest > 0 ? 1 : 0);
const inOrder = (a, b) => a.groupOrder - b.groupOrder || a.renderOrder - b.renderOrder || (a.material === b.material ? 0 : stage(a.material) - stage(b.material) || a.material.id - b.material.id) || a.z - b.z || a.id - b.id;

export const QUALITY = {
  low: { label: 'Thấp', pixelRatio: 0.75, post: false, bloom: false, ao: false, shadowEvery: 3 },
  medium: { label: 'Trung bình', pixelRatio: 1, post: false, bloom: false, ao: false, shadowEvery: 2 },
  high: { label: 'Cao', pixelRatio: 1.25, post: true, bloom: true, ao: false },
  ultra: { label: 'Rất cao', pixelRatio: 2, post: true, bloom: true, ao: true },
};

export class Graphics {
  constructor(canvas) {
    this.canvas = canvas;
    this.renderer = new THREE.WebGLRenderer({ canvas, antialias: true, powerPreference: 'high-performance', stencil: false });
    this.renderer.outputColorSpace = THREE.SRGBColorSpace;
    this.renderer.toneMapping = THREE.ACESFilmicToneMapping;
    this.renderer.toneMappingExposure = 1;
    this.renderer.shadowMap.enabled = true;
    this.renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    this.renderer.info.autoReset = false;      // count a whole frame (all passes) for F3
    this.renderer.setOpaqueSort(inOrder); this.renderer.debug.checkShaderErrors = /^(localhost|127\.0\.0\.1)$/.test(location.hostname) || /[?&]debug\b/.test(location.search);      // (asking for errors makes the browser wait for the graphics card at every new material)
    this.scene = new THREE.Scene(); this.scene.matrixAutoUpdate = false;      // it never moves; if it "moved" in every picture, three.js would work out the place of everything in it anew each time (the same for world.root: region.js)
    this.camera = new THREE.PerspectiveCamera(72, 1, 0.05, 1200);
    this.composer = null;
    this.quality = 'high'; this.frame = 0; this.stat = { calls: 0, tris: 0 }; this.sum = [0, 0, 0];
    window.addEventListener('resize', () => this.resize());
  }

  setQuality(q) {
    this.quality = QUALITY[q] ? q : 'high';
    const cfg = QUALITY[this.quality];
    this.pixelRatio = Math.min(window.devicePixelRatio || 1, cfg.pixelRatio);
    this.renderer.setPixelRatio(this.pixelRatio);
    if (this.composer) { this.composer.dispose?.(); this.composer = null; }
    if (cfg.post) {
      const c = new EffectComposer(this.renderer);
      c.addPass(new RenderPass(this.scene, this.camera));
      if (cfg.ao) {
        try {
          const ao = new GTAOPass(this.scene, this.camera, 1, 1);
          ao.output = GTAOPass.OUTPUT.Default;
          ao.blendIntensity = 0.85;
          ao.updateGtaoMaterial({ radius: 0.35, distanceExponent: 1.5, thickness: 1, scale: 1 });
          c.addPass(ao);
        } catch (e) { console.warn('GTAO unavailable', e); }
      }
      if (cfg.bloom) c.addPass(new UnrealBloomPass(new THREE.Vector2(256, 256), 0.28, 0.55, 0.92));
      c.addPass(new OutputPass());
      this.composer = c;
    }
    this.resize();
  }

  resize() {
    const w = window.innerWidth, h = window.innerHeight;
    // upright phones: widen the view, otherwise only a narrow strip would be visible
    this.camera.aspect = w / h; this.camera.fov = w < h ? Math.min(90, Math.max(72, 2 * Math.atan(Math.tan(0.45) / (w / h)) * 180 / Math.PI)) : 72; this.camera.updateProjectionMatrix();
    this.renderer.setSize(w, h, false);
    if (this.composer) { this.composer.setPixelRatio(this.pixelRatio); this.composer.setSize(w, h); }
  }

  /** Programs for everything in the scene, ready before it is seen (also for the picture that the effects are laid over). */
  compile() {
    const r = this.renderer, t = this.composer ? this.composer.renderTarget1 : null, was = r.getRenderTarget(), seen = new Map(), list = [];      // one thing of each kind is enough: hundreds of meshes share a material, and to look up its program takes as long every time
    this.scene.traverse(o => { if (!(o.isMesh || o.isPoints || o.isLine || o.isSprite)) return; const c = o.geometry?.attributes.color, k = [o.isInstancedMesh, !!o.instanceColor, o.isSkinnedMesh, c && c.itemSize, !!o.geometry?.attributes.tangent, !!o.geometry?.morphAttributes?.position].join(); for (const m of [].concat(o.material)) { let s = seen.get(m); if (!s) seen.set(m, s = new Set()); if (!s.has(k)) { s.add(k); list.push(o); } } });
    const S = { traverse: (f) => list.forEach(f), traverseVisible() {} }; r.setRenderTarget(t); try { return r.compile(S, this.camera, this.scene); } finally { r.setRenderTarget(was); }
  }
  /** The same without a standstill: the graphics card works while the curtain of a jump is still down (region.js, ensureAround); at most ms long. */
  async compiled(ms = 2500) {
    try {      // not compileAsync: that one stumbles over a material thrown away while it waits
      const left = this.compile(), P = this.renderer.properties, end = performance.now() + ms;
      for (;;) { for (const m of left) { const p = P.get(m).currentProgram; if (!p || !p.program || p.isReady()) left.delete(m); } if (!left.size || performance.now() > end) return; await new Promise(r => setTimeout(r, 10)); }
    } catch (e) { console.warn('programs', e); }
  }

  /** The near plane: three times as far off in the open gives the depth buffer three times the precision in the distance. */
  reach(open) { const n = open ? 0.15 : 0.05; if (this.camera.near !== n) { this.camera.near = n; this.camera.updateProjectionMatrix(); } }

  render() {
    const r = this.renderer, every = QUALITY[this.quality].shadowEvery || 1, s = this.sum; r.info.reset();
    r.shadowMap.autoUpdate = every === 1; if (every > 1 && ++this.frame % every === 0) r.shadowMap.needsUpdate = true;      // a shadow one frame late is not seen, but drawing it costs as much as the picture
    if (this.composer) this.composer.render(); else r.render(this.scene, this.camera);
    s[0] += r.info.render.calls; s[1] += r.info.render.triangles; if (++s[2] === 6) { this.stat = { calls: Math.round(s[0] / 6), tris: s[1] / 6 }; s.fill(0); }
  }
}
