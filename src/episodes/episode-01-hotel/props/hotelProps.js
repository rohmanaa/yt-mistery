import { textSign } from '../../../core/AssetManager.js';
// Properti Rivermist Hotel (Episode 01).
import { createVoxelText } from '../../../components/environment/builders.js';

export function createVoxelProp(b, kind, x, y, z, ry = 0) {
  if (kind === 'bell') b.box('woodDark', 0.55, 0.08, 0.55, x, y + 0.04, z).box('gold', 0.42, 0.16, 0.42, x, y + 0.16, z).box('gold', 0.26, 0.12, 0.26, x, y + 0.3, z).box('gold', 0.09, 0.1, 0.09, x, y + 0.41, z);
  if (kind === 'key') b.box('gold', 0.3, 0.07, 0.3, x, y, z).box('black', 0.1, 0.08, 0.1, x, y, z).box('gold', 0.42, 0.07, 0.09, x + 0.34, y, z).box('gold', 0.07, 0.07, 0.14, x + 0.52, y, z + 0.1).box('gold', 0.07, 0.07, 0.11, x + 0.38, y, z + 0.09);
  if (kind === 'clock') {
    b.box('woodDark', 1.3, 1.3, 0.2, x, y, z, ry).box('linen', 1.0, 1.0, 0.24, x, y, z, ry);
    b.box('black', 0.08, 0.42, 0.28, x, y + 0.17, z, ry).box('black', 0.3, 0.08, 0.28, x - 0.11, y, z, ry); // jarum berhenti di 3:00-an
  }
  if (kind === 'plant') { b.box('rust', 0.8, 0.7, 0.8, x, y + 0.35, z); for (const [dx, dy, dz, s] of [[0, 1.1, 0, 0.8], [0.3, 1.5, 0.1, 0.5], [-0.35, 1.35, -0.1, 0.55], [0, 1.85, 0, 0.45]]) b.box('leaf', s, s, s, x + dx, y + dy, z + dz); }
  if (kind === 'luggage') b.box('fabricBrown', 1.1, 0.9, 0.5, x, y + 0.45, z, ry).box('gold', 0.35, 0.14, 0.12, x, y + 0.97, z, ry);
}

export function createTrolley(b, x, z) {
  b.box('gold', 2.0, 0.12, 1.1, x, 0.45, z).box('carpet', 1.8, 0.06, 0.95, x, 0.54, z);
  for (const s of [-0.92, 0.92]) b.box('gold', 0.1, 2.0, 0.1, x + s, 1.5, z - 0.45).box('gold', 0.1, 2.0, 0.1, x + s, 1.5, z + 0.45).box('gold', 0.1, 0.1, 1.0, x + s, 2.5, z);
  b.box('gold', 1.94, 0.1, 0.1, x, 2.5, z);
  for (const i of [-0.8, 0.8]) for (const k of [-0.4, 0.4]) b.box('black', 0.24, 0.34, 0.24, x + i, 0.2, z + k);
  b.box('fabric', 0.8, 0.6, 0.8, x - 0.35, 0.87, z).box('fabricBrown', 0.7, 0.9, 0.7, x + 0.45, 1.02, z).box('fabric', 0.55, 0.4, 0.6, x - 0.35, 1.37, z);
}
export function createAccessCard(b, x, y, z) {
  b.box('white', 0.42, 0.04, 0.6, x, y, z).box('carpet', 0.42, 0.05, 0.12, x, y, z - 0.18).box('black', 0.26, 0.05, 0.05, x, y, z + 0.06).box('black', 0.18, 0.05, 0.05, x - 0.04, y, z + 0.17);
}
export function createHotelBook(b, x, y, z) {
  b.box('fabricBrown', 0.7, 0.18, 0.9, x, y + 0.09, z).box('linen', 0.64, 0.12, 0.84, x + 0.05, y + 0.09, z);
  b.box('fabricBrown', 0.7, 0.03, 0.9, x, y + 0.19, z);
  // label mendatar di sampul (huruf voxel yang tegak membuat buku terlihat seperti benda lain)
  const label = textSign(['307'], 0.44, 0.24, { glow: false, bg: '#c99a32', color: '#241208' });
  label.scale.z = 0.1;
  label.position.set(x, y + 0.212, z);
  label.rotation.x = -Math.PI / 2;
  b.add(label);
}
export function createBackpack(b, x, y, z) {
  b.box('rust', 0.8, 0.9, 0.42, x, y + 0.45, z).box('wood', 0.62, 0.34, 0.14, x, y + 0.3, z + 0.27);
  for (const s of [-0.2, 0.2]) b.box('gold', 0.08, 0.32, 0.05, x + s, y + 0.66, z + 0.24);
}
export function createFlashlight(b, x, y, z) {
  b.box('metal', 0.7, 0.24, 0.24, x, y + 0.17, z).box('metal', 0.22, 0.34, 0.34, x + 0.45, y + 0.17, z).box('lamp', 0.04, 0.26, 0.26, x + 0.57, y + 0.17, z);
}
export function createNotebook(b, x, y, z) {
  b.box('fabric', 0.7, 0.14, 0.9, x, y + 0.07, z).box('linen', 0.62, 0.08, 0.82, x + 0.05, y + 0.07, z);
  for (let i = -3; i <= 3; i++) b.box('metal', 0.14, 0.18, 0.05, x - 0.36, y + 0.07, z + i * 0.12);
  b.box('metal', 0.08, 0.08, 0.8, x + 0.55, y + 0.05, z);
}
