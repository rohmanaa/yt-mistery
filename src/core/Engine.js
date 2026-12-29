// Renderer + post-processing: satu renderer untuk semua adegan.
import * as THREE from 'three';
import { setupMaterials } from './Materials.js';
import { applyLook } from './Lighting.js';
import { EffectComposer } from 'three/addons/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/addons/postprocessing/RenderPass.js';
import { UnrealBloomPass } from 'three/addons/postprocessing/UnrealBloomPass.js';
import { BokehPass } from 'three/addons/postprocessing/BokehPass.js';
import { OutputPass } from 'three/addons/postprocessing/OutputPass.js';
import { createDistortionPass } from './Distortion.js';

export class Engine {
  constructor(stage) {
    this.stage = stage;
    this.renderer = new THREE.WebGLRenderer({ antialias: true });
    this.renderer.shadowMap.enabled = true;
    this.renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    this.renderer.toneMapping = THREE.ACESFilmicToneMapping;
    stage.prepend(this.renderer.domElement);
    setupMaterials(this.renderer);
    this.scene = new THREE.Scene();
    this.camera = new THREE.PerspectiveCamera(45, 16 / 9, 0.1, 400);
    this.composer = new EffectComposer(this.renderer);
    this.bloom = new UnrealBloomPass(new THREE.Vector2(640, 360), 0.4, 0.35, 0.82);
    this.bokeh = new BokehPass(this.scene, this.camera, { focus: 5, aperture: 0.0025, maxblur: 0.006 });
    this.distortion = createDistortionPass();
    for (const p of [new RenderPass(this.scene, this.camera), this.bokeh, this.bloom, this.distortion, new OutputPass()]) this.composer.addPass(p);
    this.quality = 'high';
    new ResizeObserver(() => this.resize()).observe(stage);
    this.resize();
  }
  resize() {
    const w = this.stage.clientWidth, h = Math.round(w * 9 / 16);
    const ratio = Math.min({ high: 2, medium: 1.25, low: 1 }[this.quality], Math.max(1, devicePixelRatio));
    this.renderer.setPixelRatio(ratio);
    this.renderer.setSize(w, h, false);
    this.composer.setPixelRatio(ratio);
    this.composer.setSize(w, h);
  }
  applyLook(look) { return applyLook(this, look); }
  setDistortion(strength, point, time) { this.distortion.set(this.camera, this.quality === 'high' ? strength : 0, point, time); }
  render() {
    this.composer.render();
  }
}
