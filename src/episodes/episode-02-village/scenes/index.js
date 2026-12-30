// EP02 — blockout lokasi: desa (dua keadaan) dan interior rumah warisan.
import { Builder } from '../../../core/AssetManager.js';
import { createVoxelLamp } from '../../../components/environment/builders.js';
import { createVillage } from '../environment/village.js';
import { buildHouseShell, furnishHouse, addCurtain } from '../environment/house.js';

const grade = { tint: [1, 1, 1], saturation: 1, contrast: 1.04 };
const LOOK = {
  dusk: { grade, bg: 0x4a3f5c, fog: [0x4a3f5c, 0.014], hemi: [0xffc9a0, 0x2a2430, 1.9], sun: [0xffb070, 1.8, [-30, 18, 40]], exposure: 1.05, bloom: 0.45 },
  night: { grade, bg: 0x0b1428, fog: [0x101c34, 0.018], hemi: [0x8fb0ee, 0x2a2430, 3.2], sun: [0x9dbcff, 2.2, [-30, 40, -30]], exposure: 1.3, bloom: 0.5 },
  ruined: { grade: { tint: [0.9, 0.97, 1.1], saturation: 0.75, contrast: 1.08 }, bg: 0x16233a, fog: [0x2a3c5c, 0.017], hemi: [0xa8c0ee, 0x2a2c38, 3.6], sun: [0xc4d8ff, 2.8, [-30, 34, 30]], exposure: 1.4, bloom: 0.3 },
  inside: { grade, bg: 0x06080e, fog: null, hemi: [0x8fa4c8, 0x241a14, 0.9], exposure: 1.1, bloom: 0.35 },
};

const villageShots = {
  gerbang: { from: [5, 2.6, 41], look: [0, 3, 24], fov: 44 },
  jalan: { from: [0.6, 3.4, 24], look: [0, 2.2, 0], fov: 46 },
  teras: { from: [7, 2.6, 9], look: [0, 2.2, -1], fov: 40 },
  belakang: { from: [8.5, 2.6, -18], look: [1.6, 1.8, -10], fov: 40 },
  atas: { from: [0, 72, 40], look: [0, 0, 8], fov: 48, noFog: true },
  'jalan utama': { from: [-7, 2.8, 47], look: [1, 2.4, 20], fov: 46 },
};

function village(state, look) {
  const v = createVillage(state);
  return { group: v.group, house: v.house, look, update: () => {}, shots: villageShots };
}

function buildInterior() {
  const b = new Builder();
  const house = buildHouseShell(b);
  house.roof.visible = false;
  furnishHouse(b);
  createVoxelLamp(b, 'none', -4.6, 1.8, -8.8, { color: 0xffc58a, intensity: 2.5, distance: 4 });
  // cahaya dingin dari halaman belakang
  createVoxelLamp(b, 'none', 2.6, 2.2, -11.2, { color: 0x6f93d8, intensity: 6, distance: 7 });
  b.box('grass', 40, 0.2, 40, 0, -0.45, -5);
  const group = b.build();
  const curtain = addCurtain(group);
  const ceil = new Builder().box('woodDark', 12, 0.2, 10, 0, 4.4, -5).build();
  group.add(ceil);
  return {
    group, house, curtain, ceiling: ceil, look: LOOK.inside, update: () => {},
    shots: {
      'ruang tengah': { from: [4.6, 2.7, -0.7], look: [-1.6, 1.3, -7], fov: 58 },
      'jendela belakang': { from: [0.2, 2.0, -5.2], look: [2.6, 1.9, -10], fov: 44 },
      'pintu depan': { from: [2.8, 2.2, -5.5], look: [0, 1.5, 0], fov: 46 },
      'pintu kecil': { from: [-2.6, 1.7, -8.8], look: [-6, 0.8, -7.8], fov: 46 },
      'dinding bayangan': { from: [-4.6, 2.4, -4], look: [6, 1.9, -4.6], fov: 52 },
    },
  };
}

export const SCENES = {
  desaSore: { label: 'Desa (sore)', build: () => village('normal', LOOK.dusk) },
  desaMalam: { label: 'Desa (malam)', build: () => village('normal', LOOK.night) },
  desaRusak: { label: 'Desa rusak', build: () => village('ruined', LOOK.ruined) },
  rumah: { label: 'Dalam rumah', build: buildInterior },
};
