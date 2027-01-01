// EP02 — blockout lokasi: desa (dua keadaan) dan interior rumah warisan.
import { Builder } from '../../../core/AssetManager.js';
import { createVoxelLamp } from '../../../components/environment/builders.js';
import { applyLook } from '../environment/lookdev.js';
import { materials, LIBRARY } from '../environment/materials.js';
import { textSign } from '../../../core/AssetManager.js';
import { createVillage } from '../environment/village.js';
import { LOCATIONS, DETAIL_SHOTS, walkY } from '../environment/layout.js';
import { buildHouseShell, furnishHouse, addCurtain } from '../environment/house.js';

const grade = { tint: [1, 1, 1], saturation: 1, contrast: 1.04 };
const sky = (bg, fog, hemi, sun, exposure, bloom, g = grade) => ({ grade: g, bg, fog: [bg, fog], hemi, sun, exposure, bloom, shadowExtent: 70 });
/** lamps: 0 siang .. 1 malam. Geometri sama untuk semua waktu. */
const LOOK = {
  day: { ...sky(0x9cc8ee, 0.0035, [0xdcefff, 0x6b6248, 1.9], [0xfff1d6, 2.6, [-35, 55, 30]], 1.0, 0.12), lamps: 0 },
  afternoon: { ...sky(0xc9b9a0, 0.005, [0xffe2bc, 0x4e4434, 1.7], [0xffc37a, 2.8, [-55, 28, 25]], 1.02, 0.25), lamps: 0.35 },
  dusk: { ...sky(0x6a4f74, 0.008, [0xd9b0d0, 0x33283a, 1.7], [0xff9a62, 1.9, [-55, 16, 30]], 1.1, 0.45), lamps: 0.85 },
  night: { ...sky(0x101d3a, 0.009, [0x8fb0ee, 0x262432, 1.7], [0x9dbcff, 1.3, [-30, 45, -25]], 1.25, 0.5), lamps: 1 },
  mystery: { ...sky(0x14233a, 0.022, [0x7fa6c8, 0x1c222a, 2.4], [0x8fc4d8, 1.1, [20, 40, -35]], 1.25, 0.55, { tint: [0.9, 0.98, 1.1], saturation: 0.75, contrast: 1.08 }), lamps: 0.55 },
  ruined: { ...sky(0x16233a, 0.014, [0xa8c0ee, 0x2a2c38, 2.6], [0xc4d8ff, 2.0, [-30, 34, 30]], 1.35, 0.3, { tint: [0.9, 0.97, 1.1], saturation: 0.75, contrast: 1.08 }), lamps: 0 },
  inside: { grade, bg: 0x06080e, fog: null, hemi: [0x8fa4c8, 0x241a14, 0.9], exposure: 1.1, bloom: 0.35 },
};

/** Kamera pratinjau: ikhtisar + satu per lokasi (dipanggil lewat id). */
const closeUp = (from, look, fov = 40) => ({ from, look, fov }); // close-up material
const villageShots = {
  atas: { from: [1, 165, 8.1], look: [1, 0, 8], fov: 46, noFog: true },
  isometrik: { from: [78, 74, 92], look: [0, -4, 6], fov: 42, noFog: true },
  jalan: { from: [1.2, 1.4, 46], look: [0, 1.0, 18], fov: 52 },
  'jalan desa': { from: [-11.6, 0.9, 27.4], look: [-24, -0.2, 27], fov: 58 },
  belakang: { from: [6.5, 2.4, -14.5], look: [1.6, 1.8, -10], fov: 52 },
  'dekat-kayu': closeUp([3.2, 1.8, 3.6], [2.6, 1.6, 0]),
  'dekat-genteng': closeUp([-10.5, 2.6, 27], [-15.5, 1, 21]),
  'dekat-batu': closeUp([19.5, 0.2, 31.5], [22, -1.6, 28]),
  // Stage 05C: pratinjau samping dan belakang rumah, serta interior warung
  ...Object.fromEntries(DETAIL_SHOTS.map((s) => [s.id, { from: s.from, look: s.look, fov: s.fov }])),
  ...Object.fromEntries(LOCATIONS.map((l) => {
    const y = walkY(l.x, l.z);
    return [l.id, { from: [l.from[0], y + l.from[1], l.from[2]], look: [l.look[0], y + l.look[1], l.look[2]], fov: l.fov }];
  })),
};

function village(state, look) {
  const v = createVillage(state);
  v.setTime(look.lamps, look === LOOK.night || look === LOOK.mystery || look === LOOK.ruined);
  return { group: v.group, house: v.house, look, update: () => {}, shots: villageShots, locations: LOCATIONS };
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
  const group = applyLook(b.build(), house);
  const curtain = addCurtain(group);
  const ceil = applyLook(new Builder().box('woodDark', 12, 0.2, 10, 0, 4.4, -5).build());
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

/** Papan pembanding: tiap material sebagai kubus dan lempeng, berlabel. */
function buildSwatches() {
  const b = new Builder(), M = materials(), names = Object.keys(LIBRARY).filter((n) => n !== 'cloud'), cols = 10;
  names.forEach((name, i) => {
    const x = (i % cols - (cols - 1) / 2) * 2.4, z = Math.floor(i / cols) * 2.8;
    b.box(M[name], 1.4, 1.4, 1.4, x, 0.7, z, 0.5);
    const label = textSign([name], 1.9, 0.34, { glow: false, bg: '#1b1d20', color: '#ffffff' });
    label.position.set(x, 0.2, z + 1.25); label.rotation.x = -0.7; b.add(label);
  });
  b.box(M.concrete, cols * 2.4 + 3, 0.2, Math.ceil(names.length / cols) * 2.8 + 3, 0, -0.1, (Math.ceil(names.length / cols) - 1) * 1.4);
  return {
    group: applyLook(b.build()), look: LOOK.day, update: () => {},
    shots: { semua: { from: [0, 21, 29], look: [0, 0, 8.5], fov: 46, noFog: true }, kayu: { from: [-6, 5, 7.5], look: [-6, 0.6, 0.5], fov: 46, noFog: true } },
  };
}

export const SCENES = {
  desaSiang: { label: 'Desa (siang)', build: () => village('normal', LOOK.day) },
  desaSoreTerang: { label: 'Desa (sore)', build: () => village('normal', LOOK.afternoon) },
  desaSore: { label: 'Desa (senja)', build: () => village('normal', LOOK.dusk) },
  desaMalam: { label: 'Desa (malam)', build: () => village('normal', LOOK.night) },
  desaMisteri: { label: 'Desa (malam misterius)', build: () => village('normal', LOOK.mystery) },
  desaRusak: { label: 'Desa rusak', build: () => village('ruined', LOOK.ruined) },
  rumah: { label: 'Dalam rumah', build: buildInterior },
  material: { label: 'Pembanding material', build: buildSwatches },
};
