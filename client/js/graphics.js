// Renderer + post-processing with Low / Medium / High / Ultra presets.
import * as THREE from 'three';
import { EffectComposer } from 'three/addons/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/addons/postprocessing/RenderPass.js';
import { UnrealBloomPass } from 'three/addons/postprocessing/UnrealBloomPass.js';
import { GTAOPass } from 'three/addons/postprocessing/GTAOPass.js';
import { OutputPass } from 'three/addons/postprocessing/OutputPass.js';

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
    this.scene = new THREE.Scene();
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
  compile() { const r = this.renderer, t = this.composer ? this.composer.renderTarget1 : null, was = r.getRenderTarget(); r.setRenderTarget(t); r.compile(this.scene, this.camera); r.setRenderTarget(was); }

  render() {
    const r = this.renderer, every = QUALITY[this.quality].shadowEvery || 1, s = this.sum; r.info.reset();
    r.shadowMap.autoUpdate = every === 1; if (every > 1 && ++this.frame % every === 0) r.shadowMap.needsUpdate = true;      // a shadow one frame late is not seen, but drawing it costs as much as the picture
    if (this.composer) this.composer.render(); else r.render(this.scene, this.camera);
    s[0] += r.info.render.calls; s[1] += r.info.render.triangles; if (++s[2] === 6) { this.stat = { calls: Math.round(s[0] / 6), tris: s[1] / 6 }; s.fill(0); }
  }
}
