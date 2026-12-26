// Galeri validasi properti.
import { Builder } from '../../src/core/AssetManager.js';
import { createVoxelFurniture as furn, createVoxelLamp } from '../../src/components/environment/builders.js';
import { createVoxelProp as prop, createTrolley, createAccessCard, createHotelBook, createBackpack, createFlashlight, createNotebook } from '../../episodes/ep01/props/hotelProps.js';

export function buildGallery() {
  const b = new Builder();
  b.box('stoneDark', 24, 0.4, 14, 0, -0.2, 0).box('stoneDark', 24, 8, 0.3, 0, 4, -6);
  const small = [['Ransel', createBackpack], ['Senter', createFlashlight], ['Buku catatan', createNotebook], ['Kunci 307', (s, x, y, z) => prop(s, 'key', x - 0.1, y + 0.05, z)], ['Kartu akses', (s, x, y, z) => createAccessCard(s, x, y + 0.04, z)], ['Buku 307', createHotelBook], ['Bel', (s, x, y, z) => prop(s, 'bell', x, y, z)]];
  const shots = { semua: { from: [0, 7, 17], look: [0, 1, -1], fov: 40 } };
  small.forEach(([name, make], i) => {
    const x = -7.5 + i * 2.5, z = 2.5;
    b.box('concrete', 1.4, 0.9, 1.4, x, 0.45, z);
    make(b, x, 0.9, z);
    shots[name] = { from: [x + 0.9, 2.7, z + 2.4], look: [x, 1.15, z], fov: 34 };
  });
  furn(b, 'bed', -9, -2.5); furn(b, 'chair', -5.4, -2.5); furn(b, 'table', -2.8, -2.5); furn(b, 'nightstand', 0, -2.5);
  createVoxelLamp(b, 'table', 0, 0.88, -2.5, { intensity: 5, distance: 6 });
  prop(b, 'plant', 2.6, 0, -2.5); prop(b, 'luggage', 5, 0, -2.5); createTrolley(b, 8.2, -2.5);
  shots.furnitur = { from: [-4, 3.6, 6], look: [-4, 0.9, -2.5], fov: 44 };
  shots.troli = { from: [11, 3, 2.5], look: [8.2, 1.3, -2.5], fov: 36 };
  return {
    group: b.build(), update: () => {},
    look: { bg: 0x0b0f17, fog: null, hemi: [0xdde6ff, 0x3a3038, 1.7], sun: [0xfff0dd, 2, [4, 9, 8]], exposure: 1, bloom: 0.2 },
    spawn: { ari: null, lina: null, attendant: null },
    shots,
  };
}
