// Massa bangunan Rivermist Hotel. Satu sumber untuk eksterior (EV-01), lobi (halaman depan), dan rooftop (EV-09).
import * as THREE from 'three';
import { rng } from '../../../core/AssetManager.js';
import { createVoxelText, createVoxelWindow, createVoxelLamp } from '../../../components/environment/builders.js';
import { GROUND_TOP } from './hotelPlan.js';

export const FRONT = 16;
const NOTCH = 15.7; // lantai dasar sayap mundur sampai sini: lobi (lebar 30) menempati ruang di antaranya

/**
 * Satu massa bangunan: dinding, pilaster, pita lantai, jendela 4 sisi, parapet.
 * door > 0: massa tengah, lantai dasarnya berongga (diisi lobi) dengan ambang pintu di depan.
 * notch: massa sayap, lantai dasarnya tidak menembus ruang lobi.
 */
export function createVoxelBuilding(b, { x = 0, z = 0, w, d, h, floors, rand, door = 0, notch = false }) {
  const TOP = GROUND_TOP, T = 0.5, G = 2.6, fh = (h - 2) / floors, front = z + d / 2;
  const inner = (s) => x + s * Math.min(w / 2, 40); // tepi luar
  if (door) {
    const back = -19.4;
    b.box('stoneDark', w, h - TOP, d, x, TOP + (h - TOP) / 2, z);
    for (const s of [-1, 1]) {
      b.box('stoneDark', w / 2 - G, TOP, T, x + s * (G + (w / 2 - G) / 2), TOP / 2, front - T / 2);
      b.box('concrete', w / 2 - G + 0.3, 1.2, T, x + s * (G + (w / 2 - G + 0.3) / 2), 0.6, front + 0.15);
      b.box('stoneDark', T, TOP, front - 6.6, x + s * (w / 2 - T / 2), TOP / 2, (front + 6.6) / 2); // sisi tonjolan depan
    }
    b.box('stoneDark', 2 * G, TOP - 5.5, T, x, 5.5 + (TOP - 5.5) / 2, front - T / 2);
    b.box('stoneDark', NOTCH * 2, TOP, T, x, TOP / 2, back); // dinding belakang lantai dasar
    b.box('stone', NOTCH * 2, 0.4, z - d / 2 - back, x, TOP + 0.1, (z - d / 2 + back) / 2);
    b.box('woodDark', 2 * G, 0.6, 10, x, 0.3, front - 5);
  } else if (notch) {
    const s = Math.sign(x), from = s * NOTCH, to = inner(s), mid = (from + to) / 2;
    b.box('stoneDark', w, h - TOP, d, x, TOP + (h - TOP) / 2, z);
    b.box('stoneDark', Math.abs(to - from), TOP, d, mid, TOP / 2, z);
    b.box('concrete', Math.abs(to - from) + 0.3, 1.2, d + 0.6, mid, 0.6, z);
  } else {
    b.box('stoneDark', w, h, d, x, h / 2, z);
    b.box('concrete', w + 0.6, 1.2, d + 0.6, x, 0.6, z);
  }
  for (let f = 1; f <= floors; f++) {
    const y = 1.2 + f * fh;
    if ((door || notch) && y < TOP) b.box('trim', door ? w + 0.5 : Math.abs(x) + w / 2 - NOTCH, 0.4, 0.5, door ? x : Math.sign(x) * (NOTCH + Math.abs(x) + w / 2) / 2, y, front);
    else b.box('trim', w + 0.5, 0.4, d + 0.5, x, y, z);
  }
  b.box('stone', w + 1, 0.9, d + 1, x, h + 0.2, z).box('stoneDark', w - 1, 0.6, d - 1, x, h + 0.9, z);
  const cols = Math.max(1, Math.floor(w / 5)), step = w / cols;
  for (let i = 0; i <= cols; i++) {
    const px = x - w / 2 + i * step, from = door && Math.abs(px - x) < 3 ? 6 : 0; // pilaster tidak boleh memalang pintu
    b.box('stone', 0.8, h - from, 0.5, px, from + (h - from) / 2, front + 0.2);
  }
  for (let f = 0; f < floors; f++) {
    const y = 1.2 + f * fh + fh * 0.5;
    for (let i = 0; i < cols; i++) {
      const wx = x - w / 2 + (i + 0.5) * step;
      if (!(f === 0 && Math.abs(wx - x) < door)) createVoxelWindow(b, wx, y, front + 0.08, { lit: rand() > 0.42 });
    }
    for (const s of [-1, 1]) for (let k = 0; k < Math.floor(d / 6); k++) {
      const lit = rand() > 0.6;
      if (!((door || notch) && y < TOP)) createVoxelWindow(b, x + s * (w / 2 + 0.08), y, z - d / 2 + 4 + k * 6, { lit, ry: s * Math.PI / 2 });
    }
  }
}

/** Seluruh badan hotel: dua sayap, bagian tengah, lantai atas di sayap dalam, dan tulisan hotel. */
export function createHotelShell(b) {
  const rand = rng(307);
  // Bangunan utama 64 x 24 x 32 blok sesuai blueprint: dua sayap + bagian tengah menonjol.
  for (const s of [-1, 1]) createVoxelBuilding(b, { x: s * 22, z: -4, w: 20, d: 24, h: 19, floors: 3, rand, notch: true });
  createVoxelBuilding(b, { z: 0, w: 24, d: 32, h: 23, floors: 4, rand, door: 7 });
  // lantai atas pada sayap dalam: menopang tepi atap tempat rooftop berada
  for (const s of [-1, 1]) {
    b.box('stoneDark', 5, 4.6, 21, s * 14.4, 21.9, -2.5).box('trim', 5.4, 0.3, 21.4, s * 14.4, 23.9, -2.5);
    createVoxelWindow(b, s * 14.4, 22, 8.1, { lit: s > 0, w: 1.6, h: 1.8 });
  }
  const neon = new THREE.MeshStandardMaterial({ color: 0x331a00, emissive: 0xffa437, emissiveIntensity: 1.7 });
  neon.userData.owned = true;
  b.box('stoneDark', 11.6, 4.6, 0.3, 0, 13.6, FRONT + 0.55);
  createVoxelText(b, 'RIVERMIST', 0, 13.9, FRONT + 0.82, 0.3, neon);
  createVoxelText(b, 'HOTEL', 0, 12.0, FRONT + 0.82, 0.3, neon);
}

/** Portico, teras, anak tangga, dan lampu depan. lights=false: hanya bentuknya (dilihat dari atap). */
export function createFrontYard(b, { lights = true } = {}) {
  for (const s of [-5.6, -3.4, 3.4, 5.6]) b.box('trim', 0.7, 5.4, 0.7, s, 2.7, FRONT + 4.1).box('concrete', 1, 0.5, 1, s, 0.25, FRONT + 4.1).box('trim', 1, 0.3, 1, s, 5.45, FRONT + 4.1);
  [[13, 6.75], [9, 7.25], [5, 7.75]].forEach(([w, y]) => b.box('stone', w, 0.5, 4.8, 0, y, FRONT + 2.3));
  b.box('woodDark', 5.2, 0.9, 0.3, 0, 5.05, FRONT + 0.2);
  b.box('concrete', 9, 0.6, 4.3, 0, 0.3, FRONT + 1.9);
  for (const s of [-4.2, 4.2]) createVoxelLamp(b, 'wall', s * 0.78, 3.2, FRONT + 0.6, { intensity: 9, light: lights });
  b.box('stoneDark', 11, 1, 4.6, 0, 6, FRONT + 2.2).box('woodDark', 10, 0.3, 4, 0, 5.4, FRONT + 2.2);
  createVoxelLamp(b, 'ceiling', 0, 5.2, FRONT + 2.4, { intensity: 14, distance: 12, light: lights });
  for (let i = 0; i < 3; i++) b.box('concrete', 9 + i * 1.2, 0.2, 1, 0, 0.5 - i * 0.2, FRONT + 4 + i);
}
