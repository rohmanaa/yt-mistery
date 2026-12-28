// Sosok yang sama di jendela pembuka (EV-01) dan di atap (EV-09). Hanya bayangan: tanpa wajah dan detail.
import * as THREE from 'three';
import { unitBox } from '../../../core/AssetManager.js';

const block = (group, color, sx, sy, sz, x, y, z = 0, opacity = 1) => {
  const m = new THREE.Mesh(unitBox, new THREE.MeshBasicMaterial({ color, fog: false, transparent: opacity < 1, opacity, depthWrite: opacity === 1 }));
  m.material.userData.owned = true;
  m.scale.set(sx, sy, sz); m.position.set(x, y, z); group.add(m);
};

/** Tinggi 2,8 satuan pada skala 1. `backlight`: bidang terang di belakangnya agar terbaca. */
export function createSilhouette({ scale = 1, backlight = null } = {}) {
  const group = new THREE.Group(), body = new THREE.Group();
  for (const s of [-1, 1]) block(body, 0x05060a, 0.3, 1, 0.3, s * 0.2, 0.5);
  block(body, 0x05060a, 0.8, 1.1, 0.4, 0, 1.5);
  for (const s of [-1, 1]) block(body, 0x05060a, 0.22, 1.1, 0.25, s * 0.53, 1.45);
  block(body, 0x05060a, 0.75, 0.75, 0.5, 0, 2.43);
  body.scale.setScalar(scale);
  group.add(body);
  // `soft`: beberapa lapis tipis yang makin lebar, agar cahayanya tidak bertepi tegas seperti panel
  if (backlight) for (let i = 0; i < (backlight.soft ?? 1); i++) {
    const k = 1 + i * 0.22;
    block(group, backlight.color, backlight.w * k, backlight.h * k, 0.02, 0, backlight.h / 2, -0.2 * scale - i * 0.03, backlight.opacity);
  }
  group.name = 'siluet';
  group.visible = false;
  return group;
}
