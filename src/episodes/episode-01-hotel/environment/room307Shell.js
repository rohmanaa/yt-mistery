// Bagian statis kamar 307, dipakai set kamar (EV-05) dan sebagai tetangga di lorong (EV-04).
import { Builder, textSign, rng, unitBox, mat } from '../../../core/AssetManager.js';
import { createVoxelDoor, createVoxelWindow, createVoxelLamp, createVoxelFurniture as furn, createSwingDoor, createInnerWall } from '../../../components/environment/builders.js';
import { createVoxelProp as prop, createHotelBook, createAccessCard } from '../props/hotelProps.js';

/** Perabot dan dinding kamar 307. neighbor=true: dilihat dari lorong (dinding pintunya milik lorong). */
export function room307Static(b, neighbor = false) {
  b.box('floorWood', 8.6, 0.4, 8.6, 0, -0.2, 0).box('carpet', 4, 0.05, 3, 0.3, 0.03, 1);
  b.box('wallpaper', 8.6, 4.5, 0.3, 0, 2.25, -4.15);
  b.box('wallpaper', 0.3, 4.5, 8.6, 4.15, 2.25, 0);
  // dinding kiri berlubang di ambang pintu
  if (!neighbor) b.box('wallpaper', 0.3, 4.5, 6.55, -4.15, 2.25, -1.025).box('wallpaper', 0.3, 4.5, 0.55, -4.15, 2.25, 4.025)
    .box('wallpaper', 0.3, 1.75, 1.5, -4.15, 3.625, 3);
  b.box('woodDark', 0.1, 1, 8, 3.97, 0.5, 0);
  if (!neighbor) b.box('woodDark', 0.1, 1, 6.15, -3.97, 0.5, -0.925).box('woodDark', 0.1, 1, 0.25, -3.97, 0.5, 3.875); // diputus di ambang pintu
  b.box('woodDark', 8, 1, 0.1, 0, 0.5, -3.97);
  furn(b, 'bed', -1.2, -1.9);
  furn(b, 'nightstand', 1, -3.4);
  createVoxelLamp(b, 'table', 1, 0.88, -3.4, { intensity: 7, distance: neighbor ? 5 : 9 });
  createVoxelWindow(b, 2.6, 2.4, -3.95, { w: 1.6, h: 1.8, lit: false });
  for (const s of [-1, 1]) for (let i = 0; i < 2; i++) b.box('fabric', 0.24, 2.7, 0.2 + i * 0.08, 2.6 + s * (1.02 + i * 0.22), 2.35, -3.8);
  b.box('gold', 3, 0.1, 0.1, 2.6, 3.75, -3.75);
  furn(b, 'wardrobe', -3.4, 1.4, { ry: Math.PI / 2 });
  furn(b, 'desk', 3.35, 0.6, { ry: -Math.PI / 2 }); furn(b, 'chair', 2.3, 0.6, { ry: Math.PI / 2 });
  prop(b, 'clock', -3.95, 3.3, -1.5, Math.PI / 2);
  prop(b, 'key', 3.0, 1.13, 0.6); // kunci misterius di meja
  const tag = textSign(['307'], 0.4, 0.22, { glow: false, bg: '#c99a32', color: '#241208' });
  tag.position.set(3.2, 1.12, 0.95); tag.rotation.set(-Math.PI / 2, 0, -0.4); b.add(tag);
}

/** Kamar 307 untuk dipasang di balik pintunya pada set lorong. */
export function createRoom307Shell() {
  const b = new Builder(), top = new Builder();
  room307Static(b, true);
  top.box('woodDark', 8.8, 0.3, 8.8, 0, 4.65, 0);
  const group = b.build(), ceiling = top.build();
  group.add(ceiling);
  createInnerWall(group, 8.6, 4.5, 4.28);
  return { group, ceiling };
}
