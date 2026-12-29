import * as THREE from 'three';
import { Reflector } from 'three/addons/objects/Reflector.js';
import { Builder, rng, unitBox } from '../../../core/AssetManager.js';
import { createSilhouette } from '../entities/silhouette.js';
import { createEntryHall, HALL_LENGTH } from './entryHall.js';
import { createHotelShell, createFrontYard, createVoxelBuilding, FRONT } from './hotelMass.js';
import { LOBBY_PLAN, placeAt } from './hotelPlan.js';
import { buildLobby } from './lobby.js';
import { addRain, addEaveDrips } from './rain.js';
import { addGroundMist } from './mist.js';
import { createWetGround } from './wetGround.js';
import { createSwingDoors } from './swingDoors.js';
import { createVoxelLamp, createVoxelTree } from '../../../components/environment/builders.js';

export { createVoxelBuilding };

export function buildExterior({ quality }) {
  const b = new Builder(), rand = rng(3071);
  const front = FRONT;
  createHotelShell(b);
  createFrontYard(b);
  createVoxelLamp(b, 'ceiling', 0, 5.0, front - 1.6, { intensity: 10, distance: 8 });
  // lorong masuk, lalu lobi yang asli: keduanya terlihat begitu pintu depan terbuka
  createEntryHall(b, front - HALL_LENGTH, 0.6);
  const doors = createSwingDoors({ y: 0.6, z: front + 0.25, w: 2.45, h: 4 });
  // Tanah: trotoar basah, parkiran, garis, rumput
  const ground = -0.02;
  b.box('black', 84, 0.1, 34, 0, ground - 0.4, 33); // dasar di bawah cermin dan permukaan basah
  for (let i = -4; i <= 4; i++) if (Math.abs(i) > 1) b.box('trim', 0.2, 0.04, 6, i * 5, 0.06, 32);
  b.box('grass', 140, 0.5, 90, 0, -0.55, -29);
  for (const s of [-1, 1]) b.box('grass', 28, 0.6, 40, s * 56, -0.2, 34);
  // Mobil tua di parkiran
  b.box('rust', 3, 1, 5.6, -17.5, 1.1, 32).box('glass', 2.7, 0.9, 2.8, -17.5, 2, 31.6).box('rust', 2.9, 0.2, 2.9, -17.5, 2.55, 31.6);
  for (const i of [-1.4, 1.4]) for (const k of [-1.8, 1.8]) b.box('black', 0.5, 1, 1, -17.5 + i, 0.55, 32 + k);
  for (const s of [-1, 1]) { createVoxelLamp(b, 'post', s * 12, 0, front + 8, { intensity: 14, distance: 14 }); createVoxelLamp(b, 'post', s * 28, 0, front + 12, { light: false }); }
  for (let i = 0; i < 46; i++) {
    const s = rand() > 0.5 ? 1 : -1, side = i < 30;
    const x = side ? s * (36 + rand() * 24) : (rand() - 0.5) * 110;
    const z = side ? -20 + rand() * 62 : -24 - rand() * 26;
    createVoxelTree(b, x, z, 0.8 + rand() * 0.9);
  }
  for (const sx of [-1, 1]) for (const [x, z, k] of [[34, 10, 1.5], [37, 20, 1.2], [33, -2, 1.7]]) createVoxelTree(b, sx * x, z, k);
  // Pagar semak
  for (let x = -30; x <= 30; x += 2) if (Math.abs(x) > 6) b.box('leaf', 1.8, 0.8 + rand() * 0.5, 1.4, x, 0.6, front + 2);
  const group = b.build();
  group.add(...doors.meshes);
  const lobby = buildLobby({ embedded: true });
  lobby.group.name = 'lobi-di-dalam';
  group.add(placeAt(lobby.group, LOBBY_PLAN));
  // jendela lantai tiga di sayap kanan bagian tengah: sosok yang dilihat Lina
  const figure = createSilhouette({ scale: 0.72, bust: true, backlight: { color: 0xffc978, w: 1.86, h: 1.86 } });
  figure.position.set(9, 13.4, front + 0.4);
  group.add(figure);

  if (quality === 'high') {
    const mirror = new Reflector(new THREE.PlaneGeometry(84, 34), { textureWidth: 640, textureHeight: 360, color: 0x8d99b4 });
    mirror.rotation.x = -Math.PI / 2;
    mirror.position.set(0, -0.09, 33);
    group.add(mirror);
  }
  const wet = createWetGround(84, 34, { mirror: quality === 'high' });
  wet.position.z = 33;
  group.add(wet);
  // Bulan kotak & bintang
  const moon = new THREE.Mesh(unitBox, new THREE.MeshBasicMaterial({ color: 0xdbe8ff, fog: false }));
  moon.material.userData.owned = true;
  moon.scale.set(7, 7, 2); moon.position.set(-38, 37, -40);
  group.add(moon);
  // teras beratap: tidak ada hujan maupun cipratan di bawahnya
  const porch = (x, z) => Math.abs(x) < 6.5 && z > 15 && z < 21;
  const rain = addRain(group, { high: 2200, medium: 1500, low: 900 }[quality] ?? 2200, 90, 40, 70, 10, {
    shelter: (x, z) => (porch(x, z) ? 8 : 0),
    splash: { y: 0.045, count: { high: 700, medium: 420, low: 220 }[quality] ?? 700, allow: (x, z) => z > 16.5 && !(Math.abs(x) < 7 && z < 23.5) },
  });
  const drips = addEaveDrips(group, { x0: -6.4, x1: 6.4, z: front + 4.75, top: 6.5, bottom: 0.2 }); // tepi atap teras
  const mist = addGroundMist(group, front, { high: 46, medium: 30, low: 16 }[quality] ?? 46);
  const update = (dt, t) => { rain(dt, t); drips(dt); mist(dt); doors.update(dt); };
  // tinggi pijakan: teras dan tiga anak tangga
  const stepHeight = (px, pz) => (Math.abs(px) > 5.5 || pz > 22.5 ? 0.05 : pz > 21.5 ? 0.2 : pz > 20.5 ? 0.4 : 0.6);

  const ari = [-1.4, 0.05, 27], lina = [1.5, 0.05, 27.4];
  return {
    group, update, ground: stepHeight, doors: [],
    story: { doorOpen: doors.open, doorClose: doors.close, silhouetteShow: () => { figure.visible = true; }, silhouetteHide: () => { figure.visible = false; } },
    look: { grade: { tint: [0.93, 0.98, 1.1], saturation: 0.94, contrast: 1.05 }, faceFill: [0xffe6cc, 0.4], bg: 0x0d1a33, fog: [0x14264a, 0.012], hemi: [0x7fa3e8, 0x181420, 2.0], sun: [0x9db8ff, 1.7, [-30, 45, 40]], exposure: 1.1, bloom: 0.5 },
    spawn: { ari: [...ari, Math.PI], lina: [...lina, Math.PI], attendant: [0, 0.6, 19, 0] },
    shots: {
      establishing: { from: [-20, 7, 62], to: [-12, 6.5, 57], look: [0, 11, 4], fov: 44 },
      wide: { from: [9, 4, 42], look: [0, 4, 18], fov: 42 },
      medium: { from: [5, 2.2, 32], look: [-0.3, 1.6, 26], fov: 40 },
      closeup: { from: [0, 13, 30], to: [0, 13.4, 27], look: [0, 13.6, 16], fov: 34, dof: true },
      ots: { from: [-2.4, 2.4, 30], look: [0, 3.2, 16], fov: 40 },
      tracking: { follow: 'ari', offset: [4, 1.2, 3], fov: 38 },
      dolly: { from: [0, 4, 58], to: [0, 3, 34], look: [0, 6, 16], fov: 44 },
      static: { from: [-9, 2, 34], look: [1, 5, 16], fov: 40 },
      topdown: { from: [0, 95, 14], look: [0, 0, 12], fov: 48, hideCeiling: true, noFog: true },
    },
  };
}
