// THE HALLWAY WATCHER: penampakan pertama. Siluet voxel tinggi-kurus berpakaian seperti seragam hotel lama.
// Sengaja tanpa wajah, tanpa mata menyala, tanpa efek. Asal-usulnya tidak dijelaskan.
import { Builder, flat } from '../../../core/AssetManager.js';

export const WATCHER_POSITION = [0.7, 0.05, -27];

export function createHallwayWatcher() {
  const coat = flat(0x0a090c, 1), trousers = flat(0x060508, 1), skin = flat(0x1b1816, 1);
  const b = new Builder();
  for (const s of [-1, 1]) b.box(trousers, 0.14, 1.3, 0.16, s * 0.13, 0.65, 0).box(trousers, 0.16, 0.08, 0.28, s * 0.13, 0.04, 0.05);
  b.box(coat, 0.46, 0.95, 0.24, 0, 1.75, 0).box(coat, 0.5, 0.3, 0.26, 0, 1.28, 0).box(coat, 0.58, 0.16, 0.26, 0, 2.2, 0);
  // lengan terlalu panjang: telapak hampir sampai lutut, sisi kanan sedikit lebih rendah
  for (const [s, drop] of [[-1, 0.12], [1, 0]]) {
    b.box(coat, 0.13, 1.45 + drop, 0.15, s * 0.36, 1.5 - drop / 2, 0).box(skin, 0.11, 0.26, 0.12, s * 0.36, 0.66 - drop, 0);
  }
  b.box(skin, 0.12, 0.2, 0.12, 0, 2.36, 0).box(coat, 0.26, 0.1, 0.2, 0, 2.31, 0);
  const group = b.build();
  // kepala terpisah agar bisa miring: satu-satunya "gerak" yang terlihat
  const head = new Builder().box(skin, 0.42, 0.44, 0.4, 0, 0.22, 0).box(trousers, 0.45, 0.14, 0.43, 0, 0.43, -0.01).build();
  head.position.set(0, 2.42, 0);
  head.rotation.z = 0.1;
  group.add(head);
  group.name = 'hallway-watcher';
  group.position.set(...WATCHER_POSITION);
  group.visible = false;
  return { group, head, update(t) { if (group.visible) head.rotation.z = 0.1 + Math.sin(t * 0.7) * 0.012; } };
}
