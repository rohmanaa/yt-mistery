// Lighting System: menerapkan `look` tiap lokasi (latar, kabut, eksposur, bloom, lampu utama).
import * as THREE from 'three';

export function applyLook(engine, look) {
  engine.scene.background = new THREE.Color(look.bg);
  engine.fog = look.fog ? new THREE.FogExp2(...look.fog) : null;
  engine.scene.fog = engine.fog;
  engine.renderer.toneMappingExposure = look.exposure;
  engine.bloom.strength = look.bloom;
  engine.distortion.look(look.grade);
  const lights = new THREE.Group();
  lights.add(new THREE.HemisphereLight(...look.hemi));
  if (look.sun) {
    const [color, intensity, pos] = look.sun;
    const sun = new THREE.DirectionalLight(color, intensity);
    sun.position.set(...pos);
    sun.castShadow = true;
    sun.shadow.mapSize.set(2048, 2048);
    sun.shadow.bias = -0.0004; sun.shadow.normalBias = 0.04;
    const e = look.shadowExtent ?? 45;
    Object.assign(sun.shadow.camera, { left: -e, right: e, top: e, bottom: -e, far: e > 45 ? 220 : 150 });
    if (e > 45) sun.position.multiplyScalar(1.6);
    lights.add(sun);
  }
  return lights;
}
