import * as THREE from 'three';
import { rng, unitBox } from '../../../core/AssetManager.js';

/** Hujan dengan InstancedMesh. */
/** keepOut(x, z): daerah tanpa tetes (mis. tepat di depan kamera). */
export function addRain(group, count, w, h, d, zOffset, ...rest) {
  const keepOut = rest.find((a) => typeof a === 'function');
  const material = new THREE.MeshBasicMaterial({ color: 0x8fb4ee, transparent: true, opacity: 0.35, depthWrite: false });
  material.userData.owned = true;
  const rain = new THREE.InstancedMesh(unitBox, material, count);
  const rand = rng(99), drops = Array.from({ length: count }, () => [(rand() - 0.5) * w, rand() * h, (rand() - 0.5) * d + zOffset]);
  if (keepOut) for (const p of drops) if (keepOut(p[0], p[2])) p[0] += 4.5;
  const m = new THREE.Matrix4();
  rain.frustumCulled = false;
  group.add(rain);
  return (dt) => {
    drops.forEach((p, i) => {
      p[1] -= 28 * dt;
      if (p[1] < 0) p[1] += h;
      m.makeScale(0.03, 0.7, 0.03).setPosition(p[0], p[1], p[2]);
      rain.setMatrixAt(i, m);
    });
    rain.instanceMatrix.needsUpdate = true;
  };
}
