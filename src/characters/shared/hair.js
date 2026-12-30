// Hair System V4: rambut voxel bervolume. Kepala: x ±1.25, y 0..2.6, z ±1.2. Semua balok setebal >= 0.3. Lina: lihat sleekLong.
import { rng } from '../../core/AssetManager.js';
import { add, shade } from './details.js';

export function createVoxelHair(head, c) {
  const long = c.hairStyle === 'long', cap = c.hairStyle === 'cap';
  const r = rng(long ? 71 : cap ? 113 : 29);
  const tones = [c.hair, c.hair, c.hair, c.hairAlt, shade(c.hair, 0.85)]; // warna tenang, mengikuti Sheet A/B
  const v = (a, b) => a + r() * (b - a);
  const block = (w, h, d, x, y, z) => add(head, w, h, d, tones[(r() * tones.length) | 0], x, y, z);

  if (long) return sleekLong(block, v, r);
  if (c.hairStyle === 'father') return sidePart(block, v, c, head);
  if (c.hairStyle === 'curly') return curly(block, v);

  // mahkota rapi: satu lapis rata dengan sedikit undakan (petugas tertutup topi)
  if (!cap) {
    for (let i = 0; i < 6; i++) for (let j = 0; j < 5; j++) {
      const h = j > 0 && j < 4 && i > 0 && i < 5 ? 0.42 : 0.3;
      block(0.52, h, 0.58, -1.2 + i * 0.48, 2.5 + h / 2, -1.12 + j * 0.54);
    }
  }

  // belakang: dua lapis kedalaman, ujung bawah bergerigi
  const top = cap ? 2.62 : 2.85, bottom = cap ? 0.85 : 0.55, step = 0.44;
  for (let i = 0; i < 6; i++) {
    const x = -1.2 + i * 0.48, end = bottom + v(-0.12, 0.3);
    for (let y = top - 0.25; y > end; y -= step) {
      const d = v(0.4, 0.46);
      block(0.52, 0.5, d, x, y, -1.14 - d / 2);
    }
  }

  // samping: mundur dari wajah supaya profil tetap terbaca
  for (const s of [-1, 1]) for (let j = 0; j < 5; j++) {
    const z = -1.08 + j * 0.42;
    const end = cap ? [0.95, 1.2, 1.5, 2.0, 2.1][j] : [0.75, 0.95, 1.35, 1.95, 2.0][j];
    for (let y = top - 0.25; y > end; y -= step) {
      const w = v(0.32, 0.38);
      block(w, 0.5, 0.46, s * (1.16 + w / 2), y, z);
    }
  }

  // pelipis: menyambung poni dengan rambut samping
  for (const s of [-1, 1]) block(0.36, 0.52, 0.5, s * 1.36, cap ? 2.4 : 2.55, 0.92);

  // poni: menutup dahi sampai dekat alis, miring seperti di Sheet A/B
  const fringe = cap ? [[-1.05, 2.02], [-0.63, 2.14], [-0.21, 2.22], [0.21, 2.2], [0.63, 2.1], [1.05, 2.02]]
    : [[-1.05, 1.88], [-0.63, 1.96], [-0.21, 2.04], [0.21, 2.14], [0.63, 2.22], [1.05, 1.98]];
  const lip = cap ? 2.68 : 2.86;
  fringe.forEach(([x, low]) => block(0.43, lip - low, 0.36, x, (lip + low) / 2, 1.34));
}

/** Rambut panjang Lina: volume tipis, menempel di kepala, berlapis halus. */
function sleekLong(block, v, r) {
  // mahkota: satu lapis rendah, sedikit aksen
  for (let i = 0; i < 6; i++) for (let j = 0; j < 5; j++) {
    const x = -1.075 + i * 0.43, z = -0.96 + j * 0.5, h = v(0.3, 0.38);
    block(0.45, h, 0.52, x, 2.5 + h / 2, z);
    if ((i + 2 * j) % 5 === 0) block(0.4, 0.3, 0.42, x, 2.5 + h - 0.06, z);
  }
  // belakang: satu lapis, ujung bergerigi sebahu
  for (let i = 0; i < 6; i++) {
    const x = -1.075 + i * 0.43, end = -0.6 + v(-0.1, 0.35);
    for (let y = 2.6; y > end; y -= 0.44) {
      const d = v(0.3, 0.36);
      block(0.45, 0.5, d, x, y, -1.14 - d / 2);
    }
  }
  // samping: tipis, meruncing ke bawah
  for (const s of [-1, 1]) for (let j = 0; j < 4; j++) {
    const z = -1.04 + j * 0.42, end = -0.35 + v(0, 0.35) + j * 0.12;
    for (let y = 2.6; y > end; y -= 0.44) {
      const w = y > 1 ? v(0.3, 0.34) : 0.3;
      block(w, 0.5, 0.44, s * (1.13 + w / 2), y, z);
    }
  }
  // juntaian pembingkai wajah
  for (const s of [-1, 1]) [2.3, 1.82, 1.34, 0.86, 0.38, -0.1].forEach((y, k) => {
    block(0.3, 0.52, 0.3, s * (1.38 + (k % 2) * 0.04), y, 0.46 + (k % 2) * 0.05);
  });
  // pelipis dan poni
  for (const s of [-1, 1]) block(0.32, 0.5, 0.45, s * 1.3, 2.52, 0.92);
  [[-1.11, 1.9], [-0.74, 2.14], [-0.37, 2.3], [0, 2.44], [0.37, 2.32], [0.74, 2.18], [1.11, 1.94]].forEach(([x, low]) => {
    const d = v(0.3, 0.34);
    block(0.39, 2.86 - low, d, x, (2.86 + low) / 2, 1.14 + d / 2);
  });
}

/** Ayah: pendek rapi, belah samping, dahi terbuka, sedikit uban di pelipis. */
function sidePart(block, v, c, head) {
  for (let i = 0; i < 6; i++) for (let j = 0; j < 5; j++) {
    const h = (i < 2 ? 0.34 : 0.46) - (j === 0 ? 0.1 : 0); // sisi kanan lebih rendah: garis belah
    block(0.52, h, 0.54, -1.2 + i * 0.48, 2.5 + h / 2, -1.1 + j * 0.54);
  }
  for (let i = 0; i < 6; i++) for (let y = 2.55; y > 1.0; y -= 0.44) block(0.52, 0.5, v(0.34, 0.4), -1.2 + i * 0.48, y, -1.36);
  for (const s of [-1, 1]) {
    for (let j = 0; j < 5; j++) {
      const z = -1.02 + j * 0.46, end = [1.2, 1.4, 1.75, 1.95, 1.95][j];
      for (let y = 2.6; y > end; y -= 0.42) block(0.26, 0.46, 0.48, s * 1.36, y, z);
    }
    add(head, 0.08, 0.5, 0.3, 0x8f877e, s * 1.5, 1.95, 0.55); // uban pelipis
    add(head, 0.07, 0.24, 0.3, 0xa39b91, s * 1.5, 2.2, 0.82);
    add(head, 0.12, 0.62, 0.22, c.hair, s * 1.27, 1.5, 0.92); // cambang
  }
  [[-1.05, 2.22], [-0.63, 2.38], [-0.21, 2.34], [0.21, 2.28], [0.63, 2.22], [1.05, 2.14]]
    .forEach(([x, low], i) => block(0.44, 2.96 - low - (i === 0 ? 0.14 : 0), 0.34, x, (2.96 + low) / 2 - (i === 0 ? 0.07 : 0), 1.3));
}

/** Ibu: ikal sebahu. Gumpalan kubus berselang-seling supaya terbaca ikal, bukan lurus. */
function curly(block, v) {
  const curl = (x, y, z, s = 0.5) => block(s + v(-0.05, 0.06), s + v(-0.05, 0.06), s + v(-0.05, 0.06), x + v(-0.06, 0.06), y + v(-0.05, 0.05), z + v(-0.06, 0.06));
  for (let i = 0; i < 6; i++) for (let j = 0; j < 5; j++) curl(-1.12 + i * 0.45, 2.7 + ((i + j) % 2) * 0.14 - (j === 0 ? 0.1 : 0), -1.08 + j * 0.54, 0.54);
  for (let i = 0; i < 6; i++) for (let k = 0; k < 7; k++) {
    const y = 2.45 - k * 0.4;
    if (y < 0.25 && (i === 0 || i === 5)) continue;
    curl(-1.12 + i * 0.45, y, -1.36 - ((i + k) % 2) * 0.14);
  }
  for (const s of [-1, 1]) {
    for (let j = 0; j < 4; j++) for (let k = 0; k < 6; k++) {
      const z = -0.96 + j * 0.46, y = 2.5 - k * 0.42;
      if (j === 3 && k > 1 && k < 4) continue; // telinga dan pipi tetap terlihat
      if (y < 0.7 && j === 0) continue;
      curl(s * (1.34 + ((j + k) % 2) * 0.13), y, z, 0.46);
    }
    for (const y of [1.55, 1.2, 0.85, 0.5]) block(0.36, 0.42, 0.42, s * 1.36, y, 0.7); // ikal pembingkai wajah, menempel dan saling menyambung
    curl(s * 1.3, 2.42, 0.95, 0.44);
  }
  [[-1.08, 2.14], [-0.66, 2.36], [-0.24, 2.5], [0.2, 2.42], [0.64, 2.28], [1.08, 2.04]].forEach(([x, y], i) => {
    curl(x, y + 0.2, 1.28, 0.44); if (i % 2 === 0) curl(x + 0.12, y + 0.48, 1.14, 0.42);
  });
}
