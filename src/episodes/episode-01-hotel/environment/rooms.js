import { createMoon } from './moon.js';
import { createGuestBook } from '../props/guestBook.js';
// Kamar 307, basement, rooftop.
import * as THREE from 'three';
import { Builder, textSign, rng, unitBox, mat, flat } from '../../../core/AssetManager.js';
import { createVoxelDoor, createVoxelWindow, createVoxelLamp, createVoxelFurniture as furn, createSwingDoor, createInnerWall } from '../../../components/environment/builders.js';
import { createVoxelProp as prop, createAccessCard } from '../props/hotelProps.js';
import { createLightShafts } from './lightShafts.js';
import { addRain, addGlassRain } from './rain.js';
import { glassReflection } from './floorReflection.js';
import { createWetGround } from './wetGround.js';
import { createRoomDoor } from './roomDoor.js';
import { corridorModule } from './corridor.js';
import { room307Static } from './room307Shell.js';
import { createHotelShell, createFrontYard } from './hotelMass.js';
import { ROOM307_PLAN, ROOF_DROP, placeAt } from './hotelPlan.js';
import { createOppositeWing, WING_Z } from './oppositeWing.js';
import { createSilhouette } from '../entities/silhouette.js';
import { anomalies307 } from '../scripts/anomalies.js';

export function buildRoom307({ quality = 'high' } = {}) {
  const b = new Builder(), top = new Builder();
  room307Static(b);
  // Buku tamu 307: tetap di meja, dibuka di tempat
  const guest = createGuestBook();
  guest.group.position.set(3.35, 1.09, 0);
  guest.group.userData.approach = Math.PI / 2;
  b.add(guest.group);
  // Petunjuk: denah lantai yang menggambar 307 berulang, lalu 404
  const plan = textSign(['DENAH LANTAI 3', '305  306  307', '307  307  307', '>> 404', 'KE RUANG BAWAH'], 1.5, 1.1, { glow: false, bg: '#d9cba6', color: '#2b1a10' });
  plan.position.set(3.94, 2.15, -1.9); plan.rotation.y = -Math.PI / 2; b.add(plan);
  b.box('red', 0.02, 0.47, 0.035, 3.86, 2.015, -2.42).box('red', 0.02, 0.035, 0.34, 3.86, 1.79, -2.25); // garis turun dari 307
  createAccessCard(b, 1.25, 0.9, -3.15);
  furn(b, 'nightstand', -3.35, -3.4);
  createVoxelLamp(b, 'table', -3.35, 0.88, -3.4, { intensity: 4, distance: 6 });
  const frame = textSign(['✦ RIVERMIST ✦'], 1.6, 1, { glow: false });
  frame.position.set(-1.2, 3, -3.95); b.add(frame);
  top.box('woodDark', 8.8, 0.3, 8.8, 0, 4.65, 0);
  const group = b.build(), ceiling = top.build();
  group.add(ceiling);
  createInnerWall(group, 8.6, 4.5, 4.28);
  const moonlight = new THREE.PointLight(0x5a86ff, 6, 8, 1.3);
  moonlight.position.set(2.6, 2.6, -3.3); group.add(moonlight);
  const glass = addGlassRain(group, [{ at: [2.6, 2.4, -3.885], w: 1.6, h: 1.8 }]);
  if (quality === 'high') group.add(glassReflection([2.6, 2.4, -3.893], 0, [{ x: 0, y: 0, w: 1.6, h: 1.8 }]));
  // Pintu "307" kedua: belum ada saat masuk; muncul saat tidak sedang dilihat kamera
  const extra = new THREE.Group();
  const eb = new Builder();
  createVoxelDoor(eb, -3.95, 0, -1.6, { ry: Math.PI / 2, w: 1.4, h: 2.45 });
  const plate = textSign(['307'], 0.5, 0.26, { glow: false, bg: '#c99a32', color: '#241208' });
  plate.position.set(-3.76, 1.9, -1.6); plate.rotation.y = Math.PI / 2;
  for (const y of [0.5, 1.35, 2.15]) { // engsel berkarat di sisi seberang gagang
    eb.box(flat(0x8a4a22, 0.75), 0.07, 0.34, 0.16, -3.76, y, -0.9).box(flat(0x3a1c0c, 0.9), 0.09, 0.07, 0.07, -3.74, y + 0.09, -0.9)
      .box(flat(0x3a1c0c, 0.9), 0.09, 0.07, 0.07, -3.74, y - 0.09, -0.9);
  }
  extra.add(eb.build(), plate);
  extra.name = 'pintu-307-kedua';
  extra.visible = false;
  group.add(extra);
  const door = createRoomDoor({ x: -3.99, z: 3, ry: Math.PI / 2 });
  group.add(door.group);
  // lorong lantai 3 yang sama dengan EV-04, di balik pintu
  const hall = new THREE.Group();
  hall.name = 'lorong-di-balik-pintu';
  const hallCeilings = [2, 3, 4].map((i) => { const m = corridorModule(i, { lamps: i === 3, openLeft: [-24.3, -15.7] }); hall.add(m.group); return m.ceiling; });
  group.add(placeAt(hall, ROOM307_PLAN));
  const spill = new THREE.PointLight(0xffc48a, 4, 4.5, 1.4);
  spill.position.set(-3.3, 3, 3); group.add(spill);
  return {
    group, ceiling: [ceiling, ...hallCeilings], update: (dt) => { door.update(dt); guest.update(dt); glass(dt); }, item: guest.group,
    story: { bookOpen: guest.open, bookFlip: guest.flip, secondDoor: () => { extra.visible = true; }, doorOpen: door.open, doorClose: door.close, doorIsOpen: () => door.set(1) },
    anomalies: anomalies307,
    look: { grade: { tint: [1.02, 0.99, 0.97], saturation: 0.9, contrast: 1.04 }, faceFill: [0xffdcc0, 0.75], bg: 0x050407, fog: [0x140c0a, 0.012], hemi: [0xffd2a8, 0x241c38, 1.15], sun: null, exposure: 1.16, bloom: 0.4 },
    spawn: { ari: [1.1, 0, 1.4, 2.2], lina: [-0.8, 0, 2, Math.PI], attendant: [-3.2, 0, 3.1, 2.1] },
    shots: {
      establishing: { from: [0, 3.8, 8.5], to: [0, 3.2, 7.6], look: [0, 1.5, -1], fov: 44 },
      wide: { from: [3.4, 3, 3.8], look: [-1, 1.2, -1.5], fov: 55 },
      medium: { from: [-1.4, 2, -0.8], look: [0.6, 1.3, 1.8], fov: 44 },
      closeup: { from: [2.2, 2.2, 1.5], to: [2.55, 1.9, 1.15], look: [3.2, 1.12, 0.65], fov: 30, dof: true },
      ots: { from: [0.3, 2.6, 2.8], look: [3.1, 1.1, 0.5], fov: 34, dof: true },
      tracking: { follow: 'ari', offset: [-1.5, 1.2, 3], fov: 46 },
      dolly: { from: [0, 2.4, 9], to: [1.5, 2, 4], look: [1.5, 1.4, -1], fov: 40 },
      static: { from: [-3.4, 3.6, -3.2], look: [1, 0.8, 1.5], fov: 55 },
      topdown: { from: [0, 17, 0.1], look: [0, 0, 0], fov: 40, hideCeiling: true },
    },
  };
}

export function buildBasement({ quality = 'high' } = {}) {
  const b = new Builder(), top = new Builder();
  b.box('concrete', 22, 0.4, 18, 0, -0.2, 0);
  b.box('concrete', 22, 5, 0.5, 0, 2.5, -9).box('concrete', 0.5, 5, 18, -11, 2.5, 0).box('concrete', 0.5, 5, 18, 11, 2.5, 0);
  for (const x of [-5, 5]) for (const z of [-3, 4]) b.box('stoneDark', 0.9, 5, 0.9, x, 2.5, z);
  for (const [y, z, m] of [[4.4, -8.5, 'rust'], [3.9, -8.5, 'metal']]) { b.box(m, 21, 0.28, 0.28, 0, y, z); for (let x = -9; x <= 9; x += 3) b.box('metal', 0.14, 0.45, 0.45, x, y, z); }
  for (const x of [-10.4, -9.9]) top.box('rust', 0.3, 0.3, 17, x, 4.4, 0);
  b.box('metal', 0.3, 4.4, 0.3, 8.8, 2.2, -8.5);
  for (const x of [5.2, 7]) { b.box('metal', 1.5, 2, 0.4, x, 2.2, -8.55).box('black', 1.1, 0.5, 0.1, x, 2.7, -8.32).box('red', 0.14, 0.14, 0.1, x - 0.4, 1.8, -8.32).box('gold', 0.14, 0.14, 0.1, x + 0.1, 1.8, -8.32); }
  // saklar keempat berlabel 404, satu-satunya yang menyala
  for (let i = 0; i < 4; i++) b.box('black', 0.2, 0.34, 0.08, 6.55 + i * 0.3, 2.7, -8.24).box(i === 3 ? 'red' : 'metal', 0.1, 0.14, 0.08, 6.55 + i * 0.3, i === 3 ? 2.76 : 2.64, -8.18);
  const label404 = textSign(['404'], 0.42, 0.24, { glow: false, bg: '#d9cba6', color: '#7a0d0d' });
  label404.position.set(7.45, 2.33, -8.24); b.add(label404);
  createVoxelDoor(b, 0, 0, -8.7, { w: 1.8, h: 3 });
  createVoxelDoor(b, -10.7, 0, -4, { ry: Math.PI / 2 });
  const s = textSign(['SERVICE · B1'], 2.6, 0.6, { glow: false, bg: '#1d2730', color: '#cfe3f2' });
  s.position.set(0, 3.6, -8.65); b.add(s);
  b.box('red', 0.3, 0.2, 0.2, 0, 4.15, -8.6);
  furn(b, 'shelf', -8, -7.6); furn(b, 'shelf', -4, -7.6); furn(b, 'shelf', 9.9, 0, { ry: -Math.PI / 2 }); furn(b, 'shelf', 9.9, 4, { ry: -Math.PI / 2 });
  const r = rng(12);
  for (let i = 0; i < 9; i++) { const k = 0.7 + r() * 0.5; b.box('wood', k, k, k, -9.5 + r() * 2.5, k / 2, 1 + r() * 5, r()); }
  for (const z of [-5, 1]) createVoxelLamp(top, 'industrial', 0, 4.4, z, { light: false });
  const lights = [[0, -5], [-6, 2], [6, 2]].map(([x, z]) => createVoxelLamp(top, 'industrial', x, 4.3, z, { intensity: 10, distance: 11 }));
  top.box('concrete', 22.5, 0.3, 18.5, 0, 5.15, 0);
  const group = b.build(), ceiling = top.build();
  group.add(ceiling);
  lights.forEach((l) => group.attach(l)); // lampu tetap menyala saat plafon disembunyikan
  // lampu kecil di atas panel supaya keempat sakelar terbaca di close-up
  const panelLight = new THREE.PointLight(0xffdcb0, 2.2, 3.2, 1.4);
  panelLight.position.set(6.9, 3.25, -7.55); group.add(panelLight);
  createInnerWall(group, 22, 5, 8.95, { material: 'concrete', trim: null });
  const shafts = createLightShafts(quality !== 'low' ? [[0, -5], [-6, 2], [6, 2]].map(([x, z]) => (
    { at: [x, 4.2, z], height: 4.2, top: 0.6, bottom: 1.8, color: 0xa9cdf5, strength: 0.11 })) : []);
  group.add(shafts.group);
  return {
    group, ceiling,
    update: (dt, t) => {
      lights[0].intensity = Math.sin(t * 2.1) > 0.7 && Math.sin(t * 43) > 0.2 ? 1.5 : 10;
      shafts.update(t, (i) => (i === 0 ? lights[0].intensity / 10 : 1)); // berkas ikut berkedip
    },
    look: { grade: { tint: [0.94, 1, 1.05], saturation: 0.82, contrast: 1.06 }, faceFill: [0xd6e4ff, 0.35], bg: 0x03050a, fog: [0x0a1018, 0.03], hemi: [0x9fbbe0, 0x0c0c10, 0.75], sun: null, exposure: 1.15, bloom: 0.35 },
    spawn: { ari: [-1, 0, 1, Math.PI], lina: [1, 0, 2.4, Math.PI], attendant: [0, 0, -7.6, 0] },
    shots: {
      establishing: { from: [0, 3.8, 11], to: [0, 3.2, 9], look: [0, 1.8, -6], fov: 52 },
      wide: { from: [-8, 3, 7], look: [2, 1.4, -4], fov: 48 },
      medium: { from: [3, 1.9, -2.4], look: [-0.2, 1.3, 1.5], fov: 40 },
      closeup: { from: [6.3, 2.6, -5.6], to: [6.7, 2.55, -6.1], look: [7.05, 2.45, -8.5], fov: 34, dof: true },
      ots: { from: [-1.8, 2.3, 3.4], look: [0, 1.6, -8], fov: 34, dof: true },
      tracking: { follow: 'ari', offset: [3, 1, 3], fov: 40 },
      dolly: { from: [0, 2, 8], to: [0, 1.8, -1], look: [0, 1.7, -9], fov: 42 },
      static: { from: [8.5, 1.2, 6], look: [-4, 1.8, -6], fov: 46 },
      topdown: { from: [0, 28, 0.1], look: [0, 0, 0], fov: 45, hideCeiling: true, noFog: true },
    },
  };
}

export function buildRooftop() {
  const b = new Builder(), r = rng(77);
  b.box('concrete', 34, 1, 26, 0, -0.5, 0); // lantai atap; badan gedung di bawahnya dipasang setelah ini
  for (const s of [-1, 1]) { b.box('stone', 34, 1.2, 0.8, 0, 0.6, s * 12.8).box('trim', 34.4, 0.25, 1.1, 0, 1.32, s * 12.8).box('stone', 0.8, 1.2, 26, s * 16.8, 0.6, 0).box('trim', 1.1, 0.25, 26, s * 16.8, 1.32, 0); }
  for (const x of [-11, -4.5]) {
    for (const i of [-1.6, 1.6]) for (const k of [-1.6, 1.6]) b.box('metal', 0.3, 2.4, 0.3, x + i, 1.2, -7 + k);
    b.box('rust', 4, 3.4, 4, x, 4.1, -7).box('metal', 4.3, 0.2, 4.3, x, 3.2, -7).box('metal', 4.3, 0.2, 4.3, x, 5, -7).box('woodDark', 3, 0.6, 3, x, 6.1, -7);
  }
  for (const [x, z] of [[7, -6], [11, -6], [9, 4]]) { b.box('metal', 2.6, 1.6, 2.2, x, 0.8, z).box('black', 1.6, 0.12, 1.6, x, 1.66, z); for (let i = 0; i < 4; i++) b.box('black', 2.2, 0.12, 0.08, x, 0.4 + i * 0.3, z + 1.13); }
  b.box('stoneDark', 6, 4, 5, -12, 2, 6).box('trim', 6.4, 0.35, 5.4, -12, 4.15, 6);
  createVoxelDoor(b, -9, 0, 6, { ry: Math.PI / 2 });
  b.box('stoneDark', 4, 3, 3.4, 12.5, 1.5, 8.5).box('trim', 4.4, 0.3, 3.8, 12.5, 3.15, 8.5).box('winWarm', 1, 0.9, 0.1, 12.5, 1.8, 6.75);
  createVoxelLamp(b, 'wall', -8.8, 3.4, 6, { intensity: 10 });
  createVoxelLamp(b, 'post', 13, 0, -10, { intensity: 10, distance: 12 });
  const group = b.build();
  // gedung Rivermist yang sama dengan adegan pembuka, diturunkan sehingga atapnya tepat di lantai ini
  const shell = new Builder();
  createHotelShell(shell);
  createFrontYard(shell, { lights: false });
  shell.box('grass', 160, 0.5, 130, 0, -0.55, -10).box('asphalt', 84, 0.1, 34, 0, -0.02, 33);
  const building = placeAt(shell.build(), { y: -ROOF_DROP });
  building.name = 'gedung-hotel';
  group.add(building);
  // sayap seberang berdiri di tanah yang sama
  const base = new Builder();
  base.box('stoneDark', 33, ROOF_DROP - 15.4, 3, 1, -(ROOF_DROP + 15.4) / 2, WING_Z - 1.6);
  for (let col = 0; col < 8; col++) createVoxelWindow(base, (col - 3.5) * 3.6 + 1, -19.6, WING_Z, { w: 1.7, h: 2, lit: col % 3 === 1 });
  group.add(base.build());
  // Lampu kota jauh: satu InstancedMesh
  const city = new THREE.InstancedMesh(unitBox, new THREE.MeshBasicMaterial({ color: 0xffffff, fog: false }), 900);
  city.material.userData.owned = true;
  const m = new THREE.Matrix4(), c = new THREE.Color();
  for (let i = 0; i < 900; i++) {
    const a = r() * Math.PI * 2, d = 90 + r() * 80;
    m.makeScale(0.6, 0.6 + r(), 0.6).setPosition(Math.cos(a) * d, -ROOF_DROP + 1 + r() * r() * 22, Math.sin(a) * d);
    city.setMatrixAt(i, m);
    city.setColorAt(i, c.setHex(r() > 0.25 ? 0xd99a45 : 0x6f9be0));
  }
  group.add(city);
  const figure = createSilhouette({ rim: 0x4f6a96, backlight: { color: 0x5f7fbe, w: 1.3, h: 2.9, opacity: 0.4, soft: true } });
  figure.position.set(2, 0, -11);
  group.add(figure);
  const moon = createMoon(7); moon.position.set(20, 30, -90); group.add(moon);
  const wing = createOppositeWing(group);
  const rain = // tetes tepat di depan lensa tampak seperti tiang putih: jalur kamera penutup (roofShot) dibiarkan kosong
  addRain(group, 1000, 36, 22, 28, 0, (x, z) => Math.abs(x - 0.7) < 2 && z > -5 && z < 2.5,
    { splash: { y: 0.03, count: 320, allow: (x, z) => Math.abs(x) < 16 && Math.abs(z) < 12 } });
  group.add(createWetGround(33, 25, { y: 0.015, seed: 17, color: [112, 118, 128], darken: 0.25 }));
  return {
    group, update: (dt, t) => { rain(dt, t); wing.tick(dt); },
    story: { silhouetteShow: () => { figure.visible = true; }, wingLights: wing.light },
    look: { grade: { tint: [0.93, 0.98, 1.09], saturation: 0.92, contrast: 1.04 }, faceFill: [0xfff0dc, 0.45], bg: 0x0d1a35, fog: [0x14264a, 0.013], hemi: [0x7fa0dc, 0x1c1a28, 2.1], sun: [0x9db8ff, 1.6, [14, 30, -20]], exposure: 1.1, bloom: 0.45 },
    spawn: { ari: [-1, 0, 3, Math.PI], lina: [1.2, 0, 4, Math.PI], attendant: [2, 0, -10, 0] },
    shots: {
      establishing: { from: [28, 14, 30], to: [22, 12, 33], look: [0, 1, -2], fov: 44 },
      wide: { from: [8, 3.5, 11], look: [-2, 2, -4], fov: 48 },
      medium: { from: [3.4, 1.9, -0.5], look: [0, 1.3, 3.4], fov: 40 },
      closeup: { from: [-6, 2.4, 7.4], to: [-6.6, 2.2, 7], look: [-9, 2, 6], fov: 34, dof: true },
      ots: { from: [-1.9, 2.3, 5.6], look: [2, 1.4, -10], fov: 34, dof: true },
      tracking: { follow: 'ari', offset: [3, 1, 3], fov: 40 },
      dolly: { from: [1, 3, 12], to: [1.5, 2, 0], look: [2, 1.6, -10], fov: 42 },
      static: { from: [-14, 2, -2], look: [8, 2, -2], fov: 46 },
      topdown: { from: [0, 46, 0.1], look: [0, 0, 0], fov: 44, noFog: true },
    },
  };
}
