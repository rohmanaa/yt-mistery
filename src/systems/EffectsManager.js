// Efek persepsi yang halus di sekitar anomali: debu kecil, cahaya yang berubah pelan, penanda samar (opsional),
// dan distorsi layar sangat tipis. Semuanya nol saat kekuatan = 0.
import * as THREE from 'three';
import { rng } from '../core/AssetManager.js';

const COUNT = 70;

export class EffectsManager {
  constructor(engine) { this.engine = engine; this.group = null; this.exposure = null; this.t = 0; }

  build() {
    const r = rng(91), g = new THREE.Group();
    this.seeds = Array.from({ length: COUNT }, () => ({ a: r() * Math.PI * 2, d: 0.2 + r() * 1.3, y: r() * 2.4, s: 0.2 + r() * 0.5 }));
    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.BufferAttribute(new Float32Array(COUNT * 3), 3));
    this.motes = new THREE.Points(geo, new THREE.PointsMaterial({ color: 0xaab6c8, size: 0.035, transparent: true, opacity: 0, depthWrite: false }));
    this.motes.frustumCulled = false;
    this.light = new THREE.PointLight(0x8fa6d8, 0, 6, 1.6);
    this.ring = new THREE.Mesh(new THREE.RingGeometry(0.55, 0.62, 32), new THREE.MeshBasicMaterial({ color: 0x9fb0cc, transparent: true, opacity: 0, depthWrite: false }));
    this.ring.rotation.x = -Math.PI / 2;
    g.add(this.motes, this.light, this.ring);
    this.group = g;
    this.engine.scene.add(g);
  }

  /** anomaly: { point, indicator } · strength 0..1 */
  update(dt, anomaly, strength) {
    this.t += dt;
    if (!anomaly || strength <= 0) return this.clear();
    if (!this.group) this.build();
    const t = this.t, p = anomaly.point, pos = this.motes.geometry.attributes.position;
    this.seeds.forEach((m, i) => {
      const a = m.a + t * m.s * 0.35;
      pos.setXYZ(i, p.x + Math.cos(a) * m.d, (m.y + t * m.s * 0.12) % 2.4 + 0.05, p.z + Math.sin(a) * m.d);
    });
    pos.needsUpdate = true;
    this.motes.material.opacity = 0.55 * strength;
    const waver = 0.7 + 0.2 * Math.sin(t * 2.3) + 0.1 * Math.sin(t * 7.1);
    this.light.position.set(p.x, p.y + 1.2, p.z);
    this.light.intensity = 3.2 * strength * waver;
    this.ring.visible = !!anomaly.indicator;
    this.ring.position.set(p.x, 0.04, p.z);
    this.ring.material.opacity = 0.16 * strength * waver;
    const renderer = this.engine.renderer;
    if (renderer) {
      this.exposure ??= renderer.toneMappingExposure;
      renderer.toneMappingExposure = this.exposure * (1 - 0.09 * strength * (0.6 + 0.4 * Math.sin(t * 1.7)));
    }
    this.engine.setDistortion?.(strength, p.clone().setY(p.y + 1), t);
  }

  clear() {
    if (this.group) {
      this.engine.scene.remove(this.group);
      for (const o of [this.motes, this.ring]) { o.geometry.dispose(); o.material.dispose(); }
      this.group = null;
    }
    if (this.exposure !== null && this.engine.renderer) this.engine.renderer.toneMappingExposure = this.exposure;
    this.exposure = null;
    this.engine.setDistortion?.(0);
  }
}
