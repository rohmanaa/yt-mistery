import * as THREE from 'three';
import { unitBox } from '../../../core/AssetManager.js';

/** Bulan voxel bulat (bukan satu kubus, yang terlihat seperti aset hilang). size = garis tengah. */
export function createMoon(size) {
  const moon = new THREE.Group(), u = size / 9;
  const material = new THREE.MeshBasicMaterial({ color: 0xc9d8f2, fog: false });
  material.userData.owned = true;
  [3, 5, 7, 9, 9, 9, 7, 5, 3].forEach((w, row) => {
    const bar = new THREE.Mesh(unitBox, material);
    bar.scale.set(w * u, u, u * 2); bar.position.y = (4 - row) * u; moon.add(bar);
  });
  return moon;
}
