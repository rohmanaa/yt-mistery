import * as THREE from 'three';
import { Reflector } from 'three/addons/objects/Reflector.js';
import { Builder, rng, unitBox, mat, textSign } from '../../../core/AssetManager.js';
import { createSilhouette } from '../entities/silhouette.js';
import { createSwingDoors } from './swingDoors.js';
import { createVoxelText, createVoxelWindow, createVoxelDoor, createVoxelLamp, createVoxelTree } from '../../../components/environment/builders.js';

/** Satu massa bangunan: dinding, pilaster, pita lantai, jendela 4 sisi, parapet. */
export function createVoxelBuilding(b, { x = 0, z = 0, w, d, h, floors, rand, door = 0 }) {
  if (door) {
    const R = 9, G = 2.6, TOP = 5.5, side = (w - 2 * G) / 2;
    b.box('stoneDark', w, h, d - R, x, h / 2, z - R / 2);
    b.box('stoneDark', w, h - TOP, R, x, TOP + (h - TOP) / 2, z + d / 2 - R / 2);
    for (const s of [-1, 1]) b.box('stoneDark', side, TOP, R, x + s * (G + side / 2), TOP / 2, z + d / 2 - R / 2);
    b.box('concrete', w + 0.6, 1.2, d - R + 0.3, x, 0.6, z - R / 2 - 0.15);
    for (const s of [-1, 1]) b.box('concrete', side + 0.3, 1.2, R + 0.3, x + s * (G + (side + 0.3) / 2), 0.6, z + d / 2 - R / 2 + 0.15);
    b.box('woodDark', 2 * G, 0.6, R, x, 0.3, z + d / 2 - R / 2).box('wallpaper', 2 * G, TOP - 0.6, 0.1, x, 0.6 + (TOP - 0.6) / 2, z + d / 2 - R + 0.06);
  } else {
    b.box('stoneDark', w, h, d, x, h / 2, z);
    b.box('concrete', w + 0.6, 1.2, d + 0.6, x, 0.6, z);
  }
  const fh = (h - 2) / floors;
  for (let f = 1; f <= floors; f++) b.box('trim', w + 0.5, 0.4, d + 0.5, x, 1.2 + f * fh, z);
  b.box('stone', w + 1, 0.9, d + 1, x, h + 0.2, z).box('stoneDark', w - 1, 0.6, d - 1, x, h + 0.9, z);
  const cols = Math.max(1, Math.floor(w / 5)), step = w / cols;
  for (let i = 0; i <= cols; i++) {
    const px = x - w / 2 + i * step, from = door && Math.abs(px - x) < 3 ? 6 : 0; // pilaster tidak boleh memalang pintu
    b.box('stone', 0.8, h - from, 0.5, px, from + (h - from) / 2, z + d / 2 + 0.2);
  }
  for (let f = 0; f < floors; f++) {
    const y = 1.2 + f * fh + fh * 0.5;
    for (let i = 0; i < cols; i++) {
      const wx = x - w / 2 + (i + 0.5) * step;
      if (!(f === 0 && Math.abs(wx - x) < door)) createVoxelWindow(b, wx, y, z + d / 2 + 0.08, { lit: rand() > 0.42 });
    }
    for (const s of [-1, 1]) for (let k = 0; k < Math.floor(d / 6); k++) createVoxelWindow(b, x + s * (w / 2 + 0.08), y, z - d / 2 + 4 + k * 6, { lit: rand() > 0.6, ry: s * Math.PI / 2 });
  }
}

export function buildExterior({ quality }) {
  const b = new Builder(), rand = rng(307);
  // Bangunan utama 64 x 24 x 32 blok sesuai blueprint: dua sayap + bagian tengah menonjol.
  for (const s of [-1, 1]) createVoxelBuilding(b, { x: s * 22, z: -4, w: 20, d: 24, h: 19, floors: 3, rand });
  createVoxelBuilding(b, { z: 0, w: 24, d: 32, h: 23, floors: 4, rand, door: 7 });
  const front = 16;
  // Tulisan hotel
  const neon = new THREE.MeshStandardMaterial({ color: 0x331a00, emissive: 0xffa437, emissiveIntensity: 1.7 });
  neon.userData.owned = true;
  b.box('stoneDark', 11.6, 4.6, 0.3, 0, 13.6, front + 0.55);
  createVoxelText(b, 'RIVERMIST', 0, 13.9, front + 0.82, 0.3, neon);
  createVoxelText(b, 'HOTEL', 0, 12.0, front + 0.82, 0.3, neon);
  // Portico: empat kolom dan atap bertingkat
  for (const s of [-5.6, -3.4, 3.4, 5.6]) b.box('trim', 0.7, 5.4, 0.7, s, 2.7, front + 4.1).box('concrete', 1, 0.5, 1, s, 0.25, front + 4.1).box('trim', 1, 0.3, 1, s, 5.45, front + 4.1);
  [[13, 6.75], [9, 7.25], [5, 7.75]].forEach(([w, y]) => b.box('stone', w, 0.5, 4.8, 0, y, front + 2.3));
  // Pintu masuk dan kanopi
  b.box('woodDark', 5.2, 0.9, 0.3, 0, 5.05, front + 0.2);
  b.box('concrete', 9, 0.6, 4.3, 0, 0.3, front + 1.9); // teras sampai anak tangga
  createVoxelLamp(b, 'ceiling', 0, 5.0, front - 1.6, { intensity: 10, distance: 8 });
  // isi lobi di balik pintu: warna, karpet, meja, dan papan sama dengan adegan lobi
  const back = front - 9;
  for (const s of [-1, 1]) b.box('wallpaper', 0.1, 4.9, 8.7, s * 2.55, 3.05, back + 4.4).box('woodDark', 0.1, 1.2, 8.7, s * 2.47, 1.2, back + 4.4);
  b.box('tile', 5, 0.04, 8.7, 0, 0.6, back + 4.4).box('carpet', 2.2, 0.05, 8.7, 0, 0.62, back + 4.4);
  for (const s of [-1, 1]) b.box('carpetGold', 0.14, 0.06, 8.7, s * 1.1, 0.63, back + 4.4);
  b.box('woodDark', 3.6, 1.3, 0.8, 0, 1.25, back + 1.3).box('wood', 3.8, 0.14, 1, 0, 1.96, back + 1.3);
  const deskSign = textSign(['RESEPSIONIS'], 2.6, 0.55);
  deskSign.position.set(-0.8, 3.5, back + 0.2); b.add(deskSign);
  for (const s of [-1, 1]) createVoxelLamp(b, 'wall', s * 1.9, 3.2, back + 0.3, { intensity: 6, distance: 8 });
  const doors = createSwingDoors({ y: 0.6, z: front + 0.25, w: 2.45, h: 4 });
  for (const s of [-4.2, 4.2]) { createVoxelLamp(b, 'wall', s * 0.78, 3.2, front + 0.6, { intensity: 9 }); }
  b.box('stoneDark', 11, 1, 4.6, 0, 6, front + 2.2).box('woodDark', 10, 0.3, 4, 0, 5.4, front + 2.2);
  createVoxelLamp(b, 'ceiling', 0, 5.2, front + 2.4, { intensity: 14, distance: 12 });
  for (let i = 0; i < 3; i++) b.box('concrete', 9 + i * 1.2, 0.2, 1, 0, 0.5 - i * 0.2, front + 4 + i);
  // Tanah: trotoar basah, parkiran, garis, rumput
  const ground = -0.02;
  b.box('asphalt', 84, 0.1, 34, 0, ground, 33);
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
  // jendela lantai tiga di sayap kanan bagian tengah: sosok yang dilihat Lina
  const figure = createSilhouette({ scale: 0.62, backlight: { color: 0xffc978, w: 1.86, h: 1.86 } });
  figure.position.set(9, 13.4, front + 0.4);
  group.add(figure);

  if (quality === 'high') {
    const mirror = new Reflector(new THREE.PlaneGeometry(84, 34), { textureWidth: 640, textureHeight: 360, color: 0x3a4660 });
    mirror.rotation.x = -Math.PI / 2;
    mirror.position.set(0, -0.09, 33);
    group.add(mirror);
  }
  // Bulan kotak & bintang
  const moon = new THREE.Mesh(unitBox, new THREE.MeshBasicMaterial({ color: 0xdbe8ff, fog: false }));
  moon.material.userData.owned = true;
  moon.scale.set(7, 7, 2); moon.position.set(-38, 37, -40);
  group.add(moon);
  const rain = addRain(group, 1500, 90, 40, 70, 10, mat('glass'));
  const update = (dt, t) => { rain(dt, t); doors.update(dt); };
  // tinggi pijakan: teras dan tiga anak tangga
  const stepHeight = (px, pz) => (Math.abs(px) > 5.5 || pz > 22.5 ? 0.05 : pz > 21.5 ? 0.2 : pz > 20.5 ? 0.4 : 0.6);

  const ari = [-1.4, 0.05, 27], lina = [1.5, 0.05, 27.4];
  return {
    group, update, ground: stepHeight, doors: [],
    story: { doorOpen: doors.open, doorClose: doors.close, silhouetteShow: () => { figure.visible = true; }, silhouetteHide: () => { figure.visible = false; } },
    look: { faceFill: [0xffe6cc, 0.4], bg: 0x0d1a33, fog: [0x14264a, 0.0085], hemi: [0x7fa3e8, 0x181420, 2.0], sun: [0x9db8ff, 1.7, [-30, 45, 40]], exposure: 1.1, bloom: 0.5 },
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

/** Hujan dengan InstancedMesh. */
export function addRain(group, count, w, h, d, zOffset) {
  const material = new THREE.MeshBasicMaterial({ color: 0x8fb4ee, transparent: true, opacity: 0.35, depthWrite: false });
  material.userData.owned = true;
  const rain = new THREE.InstancedMesh(unitBox, material, count);
  const rand = rng(99), drops = Array.from({ length: count }, () => [(rand() - 0.5) * w, rand() * h, (rand() - 0.5) * d + zOffset]);
  const m = new THREE.Matrix4();
  rain.frustumCulled = false;
  group.add(rain);
  return (dt) => {
    drops.forEach((p, i) => {
      p[1] -= 28 * dt;
      if (p[1] < 0) p[1] += h;
      m.makeScale(0.03, 0.7, 0.03).setPosition(p[0], p[1], p[2]);
      rain.setMatrixAt(i, m);
    });
    rain.instanceMatrix.needsUpdate = true;
  };
}
