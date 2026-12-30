// Ruang uji animasi: pintu yang bisa dibuka, peti berisi benda, dan sasaran senter.
import * as THREE from 'three';
import { Builder, box, mat } from '../core/AssetManager.js';
import { createSwingDoor } from '../components/environment/builders.js';

export function buildLab() {
  const b = new Builder(), dx = -3, dz = -1;
  b.box('stoneDark', 16, 0.4, 14, 0, -0.2, 0);
  for (const s of [-1, 1]) b.box('stoneDark', 2.2, 3.4, 0.3, dx + s * 2.03, 1.7, dz - 0.05).box('woodDark', 0.22, 3.2, 0.42, dx + s * 1.02, 1.6, dz);
  b.box('woodDark', 2.26, 0.22, 0.42, dx, 3.13, dz);
  b.box('wood', 0.9, 0.42, 0.9, 2.8, 0.21, 0).box('woodDark', 0.98, 0.08, 0.98, 2.8, 0.44, 0);
  const group = b.build();
  const door = createSwingDoor(group, dx, 0, dz, { w: 1.8, h: 3, passable: true });
  const item = box(0.22, 0.14, 0.3, mat('gold'), 2.8, 0.55, 0.34);
  item.userData.approach = Math.PI; // diambil dari sisi depan peti (menghadap -z)
  const marker = box(0.3, 0.3, 0.1, mat('red'), 4.5, 2.4, -2.5);
  group.add(item, marker);
  const shot = (from, look, fov = 34) => ({ from, look, fov });
  return {
    group, doors: [door], item, target: marker.position, update: () => {},
    look: { bg: 0x0b0f17, fog: null, hemi: [0xdde6ff, 0x3a3038, 1.7], sun: [0xfff0dd, 2, [4, 8, 7]], exposure: 1, bloom: 0.15 },
    spawn: { ari: [-1.3, 0, 2, 0], lina: [0.3, 0, 2, 0], attendant: [1.7, 0, 2.4, 0], father: [-1.3, 0, 2.2, 0], mother: [0.3, 0, 2.2, 0] },
    shots: {
      depan: shot([0, 2.6, 12], [0, 1, 0]), samping: shot([12, 2.4, 0.5], [0, 1, 0.5]), serong: shot([8, 4, 9], [-0.5, 0.9, 0]),
      pintu: shot([2.2, 2.6, 4.2], [-3, 1.3, -0.5]), benda: shot([6.5, 2.2, 3], [2.6, 0.8, 0.2]),
    },
  };
}
