// Renderer + post-processing with Low / Medium / High / Ultra presets.
import * as THREE from 'three';
import { EffectComposer } from 'three/addons/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/addons/postprocessing/RenderPass.js';
import { UnrealBloomPass } from 'three/addons/postprocessing/UnrealBloomPass.js';
import { GTAOPass } from 'three/addons/postprocessing/GTAOPass.js';
import { OutputPass } from 'three/addons/postprocessing/OutputPass.js';

export const QUALITY = {
  low: { label: 'Thấp', pixelRatio: 0.75, post: false, bloom: false, ao: false },
  medium: { label: 'Trung bình', pixelRatio: 1, post: false, bloom: false, ao: false },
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
    this.scene = new THREE.Scene();
    this.camera = new THREE.PerspectiveCamera(72, 1, 0.05, 1200);
    this.composer = null;
    this.quality = 'high';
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

  render() {
    if (this.composer) this.composer.render(); else this.renderer.render(this.scene, this.camera);
  }
}
