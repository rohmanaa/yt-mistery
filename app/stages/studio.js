// Panggung validasi karakter (bandingkan dengan Character Reference Sheet).
import { Builder } from '../../src/core/AssetManager.js';

export function buildStudio() {
  const b = new Builder();
  b.box('stoneDark', 14, 0.4, 8, 0, -0.2, 0).box('stoneDark', 14, 6, 0.3, 0, 3, -3.5);
  const group = b.build();
  const view = (x, z, y = 1.5, fov = 24) => ({ from: [x, y, z], look: [x * 0.3, 1.05, 0], fov });
  return {
    group, update: () => {},
    look: { bg: 0x0b0f17, fog: null, hemi: [0xdde6ff, 0x3a3038, 1.7], sun: [0xfff0dd, 2, [4, 8, 7]], exposure: 1, bloom: 0.15 },
    spawn: { ari: [-1.6, 0, 0, 0], lina: [0, 0, 0, 0], attendant: [1.6, 0, 0, 0] },
    shots: {
      depan: view(0, 9), samping: { from: [0, 1.5, 9], look: [0, 1.05, 0], fov: 24, turn: Math.PI / 2 }, belakang: { from: [0, 1.5, 9], look: [0, 1.05, 0], fov: 24, turn: Math.PI }, serong: view(4.5, 8, 2.4),
      'wajah Ari': { from: [-1.1, 1.9, 3], look: [-1.6, 1.65, 0], fov: 24 }, 'wajah Lina': { from: [0.5, 1.9, 3], look: [0, 1.65, 0], fov: 24 }, 'wajah Petugas': { from: [2.1, 1.9, 3], look: [1.6, 1.7, 0], fov: 24 },
    },
  };
}
