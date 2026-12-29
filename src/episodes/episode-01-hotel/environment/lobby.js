import * as THREE from 'three';
import { floorReflection, glassReflection } from './floorReflection.js';
import { Builder, textSign, unitBox, rng, flat } from '../../../core/AssetManager.js';
import { createEntryHall, HALL_LENGTH } from './entryHall.js';
import { createLightShafts } from './lightShafts.js';
import { addRain, addGlassRain } from './rain.js';
import { createSwingDoors } from './swingDoors.js';
import { createFrontYard } from './hotelMass.js';
import { LOBBY_PLAN, LIFT_PLAN, placeAt } from './hotelPlan.js';
import { createVoxelDoor, createVoxelWindow, createVoxelLamp, createVoxelFurniture as furn, createVoxelWall as wall } from '../../../components/environment/builders.js';
import { createVoxelProp as prop, createTrolley, createHotelBook, createAccessCard } from '../props/hotelProps.js';

/** embedded: lobi dipasang di dalam gedung pada set eksterior (tanpa teras tiruan, hujan, dan debu). */
/** liftSet: lobi dilihat dari set lift (pintu lift dibuat oleh set itu, tanpa debu). */
export function buildLobby({ embedded = false, liftSet = false, quality = 'high' } = {}) {
  const b = new Builder(), top = new Builder();
  b.box('tile', 30, 0.4, 24, 0, -0.2, 0);
  b.box('carpet', 4, 0.06, 18, 0, 0.03, 2).box('carpetGold', 0.25, 0.08, 18, -2, 0.04, 2).box('carpetGold', 0.25, 0.08, 18, 2, 0.04, 2);
  // dinding belakang berbukaan untuk lift
  const liftL = LIFT_PLAN.x - LIFT_PLAN.halfWidth, liftR = LIFT_PLAN.x + LIFT_PLAN.halfWidth;
  wall(b, 15 + liftL, 10, 0.6, (liftL - 15) / 2, 0, -12.3, 'wallpaper');
  wall(b, 15 - liftR, 10, 0.6, (liftR + 15) / 2, 0, -12.3, 'wallpaper');
  wall(b, liftR - liftL, 10 - LIFT_PLAN.height, 0.6, LIFT_PLAN.x, LIFT_PLAN.height, -12.3, 'wallpaper');
  if (!liftSet) {
    for (const s of [-1, 1]) b.box('metal', 2.1, 4.3, 0.2, LIFT_PLAN.x + s * 1.05, 2.15, -12.15).box('metal', 0.35, 4.3, 0.6, LIFT_PLAN.x + s * 2.25, 2.15, -11.9);
    b.box('metal', 4.85, 0.35, 0.6, LIFT_PLAN.x, 4.45, -11.9).box('black', 0.05, 4.3, 0.22, LIFT_PLAN.x, 2.15, -12.14);
    const liftSign = textSign(['LIFT'], 1.5, 0.6);
    liftSign.position.set(LIFT_PLAN.x, 5.15, -11.93); b.add(liftSign);
  }
  for (const s of [-1, 1]) wall(b, 0.6, 10, 24, s * 15.3, 0, 0, 'wallpaper');
  for (const s of [-1, 1]) wall(b, 13.15, 10, 0.6, s * 8.425, 0, 12.3, 'wallpaper');
  wall(b, 3.7, 6.1, 0.6, 0, 3.9, 12.3, 'wallpaper');
  // di balik pintu: lorong masuk, pintu depan, lalu halaman depan hotel yang sama dengan EV-01
  const porch = 12.3 + HALL_LENGTH, outside = { y: -LOBBY_PLAN.y, z: -LOBBY_PLAN.z };
  let front = null, yard = null;
  if (!embedded) {
    createEntryHall(b, 12.3);
    b.box('tile', 5.2, 0.4, HALL_LENGTH, 0, -0.22, porch - HALL_LENGTH / 2);
    const yb = new Builder();
    createFrontYard(yb);
    for (let i = -4; i <= 4; i++) if (Math.abs(i) > 1) yb.box('trim', 0.2, 0.04, 6, i * 5, 0.06, 32);
    yb.box('asphalt', 60, 0.1, 30, 0, -0.02, 31);
    yard = placeAt(yb.build(), outside);
    front = createSwingDoors({ y: 0, z: porch + 0.25 - 0.3, w: 2.45, h: 4 });
  }
  // dinding depan bagian dalam: lis kayu, jendela, dan lampu supaya tidak terbaca sebagai bidang polos
  for (const s of [-1, 1]) {
    b.box('woodDark', 13, 2.2, 0.2, s * 8.5, 1.1, 11.9);
    for (const x of [6, 11]) createVoxelWindow(b, s * x, 4.6, 11.95, { w: 2, h: 2.8, lit: false, ry: Math.PI });
    createVoxelLamp(b, 'wall', s * 3, 3.6, 11.75, { intensity: 6, light: !embedded && !liftSet });
  }
  b.box('woodDark', 15 + liftL, 2.2, 0.2, (liftL - 15) / 2, 1.1, -11.9).box('woodDark', 15 - liftR, 2.2, 0.2, (liftR + 15) / 2, 1.1, -11.9);
  for (const s of [-1, 1]) b.box('woodDark', 0.2, 2.2, 24, s * 14.9, 1.1, 0);
  for (const x of [-9, 9]) for (const z of [-5, 5]) b.box('woodDark', 1, 10, 1, x, 5, z).box('gold', 1.2, 0.3, 1.2, x, 2.3, z);
  // Meja resepsionis dan papan
  furn(b, 'reception', 0, -7.5);
  prop(b, 'bell', 1.4, 1.43, -7.2);
  createVoxelLamp(b, 'table', -2.2, 1.43, -7.5, { intensity: 5, distance: 7, light: !embedded });
  const sign = textSign(['RESEPSIONIS'], 4.6, 0.9);
  sign.position.set(0, 4.3, -11.8); b.add(sign);
  prop(b, 'clock', 0, 6.3, -11.85);
  for (let i = 0; i < 5; i++) for (let j = 0; j < 3; j++) { b.box('woodDark', 0.7, 0.6, 0.15, -6 + i * 0.75, 2.6 + j * 0.65, -11.85); if ((i + j) % 3) b.box('gold', 0.12, 0.26, 0.1, -6 + i * 0.75, 2.55 + j * 0.65, -11.72); }
  createTrolley(b, -11, -6);
  createHotelBook(b, -0.6, 1.43, -7.3);
  createAccessCard(b, 0.5, 1.46, -7.15);
  // register resepsionis (bukan buku tamu kamar 307): nama sudah tertulis, tintanya masih basah
  b.box('woodDark', 0.9, 0.04, 0.66, -1.45, 1.45, -7.02);
  const register = textSign(['REGISTER TAMU', 'KAMAR 307', 'ARI & LINA'], 0.82, 0.58, { glow: false, bg: '#a8987a', color: '#14206b' });
  register.position.set(-1.45, 1.475, -7.02); register.rotation.x = -Math.PI / 2; b.add(register);
  for (const [x, z, s] of [[-1.19, -6.87, 0.035], [-1.62, -6.85, 0.022]]) b.box(flat(0x0b1450, 1), s, 0.006, s * 0.8, x, 1.48, z);
  // brosur hotel: hanya tiga lantai
  const brochure = textSign(['RIVERMIST', 'LANTAI 3', 'LANTAI 2', 'LANTAI 1'], 0.46, 0.5, { glow: false, bg: '#d9cba6', color: '#2b1a10' });
  brochure.position.set(-2.7, 1.45, -6.98); brochure.rotation.x = -Math.PI / 2; brochure.name = 'brosur-meja'; b.add(brochure);
  // Tangga kayu di kanan
  for (let i = 0; i < 12; i++) {
    b.box('wood', 4, 0.42 * (i + 1), 0.75, 12.6, 0.21 * (i + 1), 2 - i * 0.75).box('carpet', 2, 0.06, 0.75, 12.6, 0.42 * (i + 1) + 0.03, 2 - i * 0.75);
    if (i % 2 === 0) b.box('woodDark', 0.2, 1.3, 0.2, 10.7, 0.42 * (i + 1) + 0.65, 2 - i * 0.75);
    b.box('woodDark', 0.25, 0.2, 0.8, 10.7, 0.42 * (i + 1) + 1.3, 2 - i * 0.75);
  }
  b.box('wood', 4, 0.3, 4.5, 12.6, 4.9, -9);
  furn(b, 'sofa', -10, 1, { ry: Math.PI / 2 }); furn(b, 'table', -7.6, 1); furn(b, 'sofa', -7.6, -2.2);
  furn(b, 'chair', -7.6, 3.4, { ry: Math.PI });
  for (const [x, z] of [[-13.6, -10.6], [-5.4, -11], [13.6, 6], [-13.6, 10.6], [13.6, 10.6]]) prop(b, 'plant', x, 0, z);
  prop(b, 'luggage', 4.1, 0, -6.6, 0.3); prop(b, 'luggage', 4.9, 0, -6.1, -0.2);
  const doors = createSwingDoors({ y: 0, z: 11.95, w: 1.8, h: 3.8, ry: Math.PI });
  createVoxelDoor(b, -11, 0, -11.95);
  for (const z of [-6, 6]) createVoxelWindow(b, -14.95, 5, z, { w: 2, h: 3, lit: false, ry: Math.PI / 2 });
  const main = createVoxelLamp(top, 'chandelier', 0, 7.2, -1, { intensity: embedded ? 30 : 38, distance: embedded ? 14 : 26 });
  for (const x of [-9, 9]) createVoxelLamp(b, 'wall', x, 4, -4.3, { intensity: 8, light: !embedded && !liftSet });
  createVoxelLamp(b, 'wall', -5, 4, -11.7, { intensity: 6, light: !embedded && !liftSet }); if (!liftSet) createVoxelLamp(b, 'wall', 2.8, 3.6, -11.7, { intensity: 6, light: !embedded });
  top.box('woodDark', 31, 0.4, 25, 0, 10.2, 0);
  for (const z of [-7, 0, 7]) top.box('wood', 30, 0.5, 0.6, 0, 9.8, z);

  const group = b.build(), ceiling = top.build();
  group.add(ceiling);
  group.add(...doors.meshes);
  const openInner = () => { doors.open(); doors.update(9); };
  if (embedded) { openInner(); return { group, ceiling }; } // pintu lobi terbuka: isi lobi terlihat dari teras
  group.add(yard, ...front.meshes);
  if (quality === 'high' && !liftSet) {
    group.add(floorReflection(30, 24));
    // jendela depan (menghadap -z) dan jendela samping (menghadap +x): satu cermin per dinding
    group.add(glassReflection([0, 0, 11.893], Math.PI, [-11, -6, 6, 11].map((x) => ({ x: -x, y: 4.6, w: 2, h: 2.8 }))));
    group.add(glassReflection([-14.893, 0, 0], Math.PI / 2, [-6, 6].map((z) => ({ x: -z, y: 5, w: 2, h: 3 }))));
  }
  const rain = addRain(group, 130, 9, 6, 5, 12.3 + HALL_LENGTH + 3.5); // hujan hanya di luar pintu
  const glass = addGlassRain(group, [
    ...[-11, -6, 6, 11].map((x) => ({ at: [x, 4.6, 11.885], ry: Math.PI, w: 2, h: 2.8 })),
    ...[-6, 6].map((z) => ({ at: [-14.885, 5, z], ry: Math.PI / 2, w: 2, h: 3 })),
  ]);
  // debu halus: kubus voxel kecil melayang pelan; posisinya hanya bergantung pada waktu event
  const dustMat = new THREE.MeshBasicMaterial({ color: 0xd9a96a, transparent: true, opacity: 0.38, depthWrite: false });
  dustMat.userData.owned = true;
  const DUST = 240, dust = new THREE.InstancedMesh(unitBox, dustMat, DUST), rand = rng(51), m = new THREE.Matrix4();
  // sepertiga terkumpul di berkas cahaya sekitar bel, tempat Ari membicarakannya
  const motes = Array.from({ length: DUST }, (_, i) => (i % 3 === 0
    ? [0.4 + rand() * 2.2, 1.5 + rand() * 1.1, -7.8 + rand() * 1.9, rand() * 6.28, 0.0035 + rand() * 0.0045]
    : [(rand() - 0.5) * 11, 0.8 + rand() * 3, -9 + rand() * 13, rand() * 6.28, 0.008 + rand() * 0.01]));
  dust.frustumCulled = false; dust.name = 'debu';
  const drift = (t) => {
    motes.forEach(([x, y, z, p, k], i) => dust.setMatrixAt(i, m.makeScale(k, k, k).setPosition(x + Math.sin(t * 0.21 + p) * 0.22, y + Math.sin(t * 0.13 + p * 2) * 0.28, z + Math.cos(t * 0.17 + p) * 0.3)));
    dust.instanceMatrix.needsUpdate = true;
  };
  drift(0);
  if (!liftSet) group.add(dust);
  const shafts = createLightShafts(quality !== 'low' && !liftSet ? [
    { at: [0, 7.1, -1], height: 7.1, top: 0.7, bottom: 3.4, color: 0xffc27a, strength: 0.13 },
    { at: [-2.2, 2.2, -7.5], height: 0.8, top: 0.2, bottom: 0.65, color: 0xffb45a, strength: 0.14 },
  ] : []);
  group.add(shafts.group);
  return {
    group, ceiling,
    story: { doorOpen: doors.open, doorIsOpen: openInner, doorClose: doors.close,
      takeBrochure: () => { const sheet = group.getObjectByName('brosur-meja'); if (sheet) sheet.visible = false; } }, doors: [],
    update: (dt, t) => {
      doors.update(dt); rain(dt); glass(dt); drift(t);
      main.intensity = 38 * (Math.sin(t * 0.7) > 0.97 ? 0.55 + 0.45 * Math.sin(t * 40) : 1);
      shafts.update(t, (i) => (i === 0 ? Math.max(0, main.intensity / 38) : 1));
    },
    look: { grade: { tint: [1.05, 1, 0.93], saturation: 0.96, contrast: 1.04 }, faceFill: [0xffe6cc, 0.6], bg: 0x07060a, fog: [0x1a100a, 0.016], hemi: [0xffd9ae, 0x1a1420, 0.85], sun: [0x8fa8e8, 0.7, [-20, 14, 6]], exposure: 1.1, bloom: 0.45 },
    spawn: { ari: [-0.6, 0, 13.2, Math.PI], lina: [0.6, 0, 14.4, Math.PI], attendant: [0, 0, -9.2, 0] },
    shots: {
      establishing: { from: [0, 6.5, 11], to: [0, 5.5, 9], look: [0, 2.5, -8], fov: 55 },
      wide: { from: [-6, 3.5, 9], look: [1, 2, -4], fov: 46 },
      medium: { from: [3.8, 2, -1.5], look: [0, 1.3, 2.2], fov: 38 },
      closeup: { from: [2.4, 2.3, -5.6], to: [2, 2.1, -6], look: [1.4, 1.6, -7.2], fov: 30, dof: true },
      ots: { from: [-1.9, 2.3, 4.6], look: [0, 1.5, -9], fov: 34, dof: true },
      tracking: { follow: 'ari', offset: [-3.5, 0.8, 2.5], fov: 40 },
      dolly: { from: [0, 2.2, 10], to: [0, 2, 0], look: [0, 1.8, -9], fov: 42 },
      static: { from: [-11, 2.4, -6], look: [2, 2.4, -5], fov: 48 },
      topdown: { from: [0, 36, 0.1], look: [0, 0, 0], fov: 46, hideCeiling: true },
    },
  };
}
