// Hair System V4: rambut voxel bervolume. Kepala: x ±1.25, y 0..2.6, z ±1.2. Semua balok setebal >= 0.3. Lina: lihat sleekLong.
import { rng } from '../core/assets.js';
import { add, shade } from './details.js';

export function createVoxelHair(head, c) {
  const long = c.hairStyle === 'long', cap = c.hairStyle === 'cap';
  const r = rng(long ? 71 : cap ? 113 : 29);
  const tones = [c.hair, c.hair, c.hairAlt, shade(c.hair, 0.72), shade(c.hairAlt, 1.3)];
  const v = (a, b) => a + r() * (b - a);
  const block = (w, h, d, x, y, z) => add(head, w, h, d, tones[(r() * tones.length) | 0], x, y, z);

  if (long) return sleekLong(block, v, r);

  // mahkota: lapisan dalam + bongkah luar (petugas tertutup topi)
  if (!cap) {
    for (let i = 0; i < 6; i++) for (let j = 0; j < 5; j++) {
      const x = -1.2 + i * 0.48, z = -1.12 + j * 0.54, h = v(0.45, 0.68);
      block(0.52, h, 0.58, x, 2.5 + h / 2, z);
      if ((i + j) % 2 === 0) block(v(0.4, 0.6), v(0.3, 0.46), v(0.4, 0.62), x + v(-0.14, 0.14), 2.52 + h + 0.08, z + v(-0.15, 0.1));
    }
  }

  // belakang: dua lapis kedalaman, ujung bawah bergerigi
  const top = cap ? 2.62 : 2.85, bottom = cap ? 0.85 : 0.55, step = 0.44;
  for (let i = 0; i < 6; i++) {
    const x = -1.2 + i * 0.48, end = bottom + v(-0.12, 0.3);
    for (let y = top - 0.25; y > end; y -= step) {
      const d = v(0.4, 0.55);
      block(0.52, 0.5, d, x, y, -1.14 - d / 2);
      if (r() < (cap ? 0.3 : 0.5)) block(0.44, v(0.34, 0.5), 0.34, x + v(-0.1, 0.1), y + v(-0.12, 0.12), -1.22 - d);
    }
  }

  // samping: mundur dari wajah supaya profil tetap terbaca
  for (const s of [-1, 1]) for (let j = 0; j < 5; j++) {
    const z = -1.08 + j * 0.42;
    const end = cap ? [0.95, 1.2, 1.5, 2.0, 2.1][j] : [0.75, 0.95, 1.35, 1.95, 2.0][j];
    for (let y = top - 0.25; y > end; y -= step) {
      const w = v(0.34, 0.5);
      block(w, 0.5, 0.46, s * (1.16 + w / 2), y, z);
      if (j < 4 && r() < 0.3) block(0.32, v(0.32, 0.5), 0.4, s * (1.3 + w), y + v(-0.1, 0.1), z + v(-0.1, 0.1));
    }
  }

  // pelipis: menyambung poni dengan rambut samping
  for (const s of [-1, 1]) block(0.36, 0.52, 0.5, s * 1.36, cap ? 2.4 : 2.55, 0.92);

  // poni berlapis: [x, batas bawah]
  const fringe = cap ? [[-1.12, 2.22], [-0.74, 2.38], [0.8, 2.36], [1.14, 2.24]]
    : [[-1.16, 1.9], [-0.76, 2.22], [-0.36, 2.08], [0.04, 2.3], [0.44, 2.38], [0.84, 2.16], [1.18, 1.98]];
  const lip = cap ? 2.68 : 2.98;
  fringe.forEach(([x, low], i) => {
    const h = lip - low, d = v(0.34, 0.46);
    block(0.42, h, d, x, low + h / 2, 1.16 + d / 2);
    if (!cap && i % 2 === 0) block(0.36, v(0.34, 0.5), 0.32, x + 0.16, v(2.62, 2.86), 1.2 + d);
  });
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
