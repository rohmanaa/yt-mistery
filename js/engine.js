// Engine + Lighting Director: satu renderer untuk semua adegan.
import * as THREE from 'three';
import { EffectComposer } from 'three/addons/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/addons/postprocessing/RenderPass.js';
import { UnrealBloomPass } from 'three/addons/postprocessing/UnrealBloomPass.js';
import { BokehPass } from 'three/addons/postprocessing/BokehPass.js';
import { OutputPass } from 'three/addons/postprocessing/OutputPass.js';

export class Engine {
  constructor(stage) {
    this.stage = stage;
    this.renderer = new THREE.WebGLRenderer({ antialias: true });
    this.renderer.shadowMap.enabled = true;
    this.renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    this.renderer.toneMapping = THREE.ACESFilmicToneMapping;
    stage.prepend(this.renderer.domElement);
    this.scene = new THREE.Scene();
    this.camera = new THREE.PerspectiveCamera(45, 16 / 9, 0.1, 400);
    this.composer = new EffectComposer(this.renderer);
    this.bloom = new UnrealBloomPass(new THREE.Vector2(640, 360), 0.4, 0.35, 0.82);
    this.bokeh = new BokehPass(this.scene, this.camera, { focus: 5, aperture: 0.0025, maxblur: 0.006 });
    for (const p of [new RenderPass(this.scene, this.camera), this.bokeh, this.bloom, new OutputPass()]) this.composer.addPass(p);
    this.quality = 'high';
    new ResizeObserver(() => this.resize()).observe(stage);
    this.resize();
  }
  resize() {
    const w = this.stage.clientWidth, h = Math.round(w * 9 / 16);
    const ratio = this.quality === 'high' ? Math.min(2, devicePixelRatio) : 1;
    this.renderer.setPixelRatio(ratio);
    this.renderer.setSize(w, h, false);
    this.composer.setPixelRatio(ratio);
    this.composer.setSize(w, h);
  }
  applyLook(look) {
    this.scene.background = new THREE.Color(look.bg);
    this.fog = look.fog ? new THREE.FogExp2(...look.fog) : null;
    this.scene.fog = this.fog;
    this.renderer.toneMappingExposure = look.exposure;
    this.bloom.strength = look.bloom;
    const lights = new THREE.Group();
    lights.add(new THREE.HemisphereLight(...look.hemi));
    if (look.sun) {
      const [color, intensity, pos] = look.sun;
      const sun = new THREE.DirectionalLight(color, intensity);
      sun.position.set(...pos);
      sun.castShadow = true;
      sun.shadow.mapSize.set(2048, 2048);
      sun.shadow.bias = -0.0004; sun.shadow.normalBias = 0.04;
      Object.assign(sun.shadow.camera, { left: -45, right: 45, top: 45, bottom: -45, far: 150 });
      lights.add(sun);
    }
    return lights;
  }
  render() {
    this.composer.render();
  }
}
