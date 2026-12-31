// Stage 05B: detail arsitektur di atas master world. Tidak memindahkan bangunan atau jalan.
import { kit } from './assets.js';

const PICK = (rand, list) => list[rand() * list.length | 0];
/** Komponen modular. k = kit lokal bangunan. */
export const PARTS = {
  papan(k, w, y0, h, z, step = 0.62) { for (let x = -w / 2 + step / 2; x < w / 2; x += step) k.box('woodDark', 0.05, h, 0.04, x, y0 + h / 2, z); },
  lisplang(k, w, y, z) { k.box('woodPale', w, 0.14, 0.09, 0, y, z); for (let x = -w / 2 + 0.2; x < w / 2; x += 0.42) k.box('woodDark', 0.14, 0.16, 0.07, x, y - 0.14, z); },
  talang(k, w, y, z) { k.box('metal', w, 0.09, 0.14, 0, y, z); k.box('metal', 0.09, y - 0.1, 0.09, w / 2 - 0.12, (y + 0.1) / 2, z); },
  batu(k, w, z, rand) { for (let x = -w / 2; x < w / 2; x += 0.55) k.box(PICK(rand, ['rock', 'stone', 'cobble']), 0.46, 0.22 + rand() * 0.16, 0.14, x + 0.25, 0.14, z + rand() * 0.04); },
  tangga(k, w, z, n = 3) { for (let i = 0; i < n; i++) k.box(i % 2 ? 'stone' : 'cobble', w, 0.12, 0.34, 0, 0.3 - i * 0.12, z + i * 0.3); },
  ventilasi(k, x, y, z) { k.box('woodDark', 1.1, 0.42, 0.06, x, y, z); for (let i = -0.4; i <= 0.4; i += 0.2) k.box('black', 0.07, 0.28, 0.02, x + i, y, z + 0.035); },
  bunga(k, x, z, rand) { k.box('woodDark', 0.36, 0.3, 0.36, x, 0.15, z); k.box('leaf', 0.44, 0.26, 0.44, x, 0.42, z); for (let i = 0; i < 3; i++) k.box(PICK(rand, ['red', 'yellow', 'blossom', 'white']), 0.1, 0.1, 0.1, x - 0.14 + i * 0.14, 0.6, z + (rand() - 0.5) * 0.2); },
  pisang(k, x, z, rand) { const h = 1.6 + rand() * 0.8; k.box('leafLight', 0.24, h, 0.24, x, h / 2, z); for (const [i, j] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { k.box('leaf', i ? 0.9 : 0.36, 0.08, j ? 0.9 : 0.36, x + i * 0.5, h + 0.1, z + j * 0.5); k.box('leaf', i ? 0.4 : 0.3, 0.08, j ? 0.4 : 0.3, x + i * 1.05, h - 0.18, z + j * 1.05); } },
  bambu(k, x, z, rand) { for (let i = 0; i < 6; i++) { const a = x + (rand() - 0.5) * 0.9, c = z + (rand() - 0.5) * 0.9, h = 2.4 + rand() * 1.8; k.box('bamboo', 0.1, h, 0.1, a, h / 2, c); for (let y = 0.6; y < h; y += 0.6) k.box('woodDark', 0.13, 0.04, 0.13, a, y, c); k.box('leafDark', 0.6, 0.16, 0.5, a + 0.2, h, c); } },
  semak(k, x, z, rand) { for (let i = 0; i < 4; i++) { const s = 0.2 + rand() * 0.3; k.box(PICK(rand, ['grass', 'grassDark', 'leaf', 'leafLight']), s, s * (0.8 + rand()), s, x + (rand() - 0.5) * 0.8, s / 2, z + (rand() - 0.5) * 0.8); } },
  peti(k, x, y, z, s = 0.5) { k.box('woodPale', s, s, s, x, y + s / 2, z); for (const d of [-1, 1]) k.box('woodDark', s + 0.03, 0.07, s + 0.03, x, y + s / 2 + d * s * 0.32, z); },
};

function rumah(k, o, rand) {
  const { w, d, tone } = o, h = w >= 9 ? 3.1 : 2.8, inner = d - 1.6, front = inner / 2 - 0.8, back = -inner / 2 - 0.8, eave = 0.35 + h;
  PARTS.papan(k, w, 0.35, 0.72, front + 0.02);
  PARTS.papan(k, w, 0.35, h, back - 0.02, 0.8);
  PARTS.lisplang(k, w + 0.7, eave + 0.02, front + 0.75);
  PARTS.talang(k, w + 0.6, eave - 0.22, front + 0.72);
  PARTS.batu(k, w + 0.3, front + 1.72, rand);
  PARTS.tangga({ ...k, box: (m, a, b, c, x, y, z) => k.box(m, a, b, c, x + (tone === 1 ? w * 0.18 : 0), y, z) }, 1.5, front + 1.75);
  PARTS.ventilasi(k, tone === 1 ? w * 0.18 : 0, 0.35 + h - 0.3, front + 0.05);
  for (const s of [-1, 1]) PARTS.bunga(k, s * (w / 2 - 0.3), front + 2.2, rand);
  // identitas tiap rumah: kebun belakang/samping yang berbeda, tidak menutup pintu
  const plant = [PARTS.pisang, PARTS.bambu, PARTS.semak][tone % 3];
  for (const [x, z] of [[-w / 2 - 1.1, back - 0.4], [w / 2 + 0.9, back - 1.1]]) plant(k, x, z, rand);
  for (let i = 0; i < 4; i++) PARTS.semak(k, -w / 2 + rand() * w, back - 0.8, rand);
}

function warung(k, o, rand) {
  const { w, d } = o;
  PARTS.papan(k, w, 0.2, 2.9, -d / 2 - 0.15);
  PARTS.lisplang(k, w + 0.5, 3.12, d / 2 + 0.34);
  for (let z = -d / 2 + 0.4; z < d / 2 + 2; z += 0.6) k.box('woodPale', w, 0.015, 0.04, 0, 0.21, z); // sambungan lantai
  // rak dinding samping: botol, kaleng, bungkus, kardus
  for (const s of [-1, 1]) for (const y of [1.1, 1.65, 2.2]) {
    k.box('woodPale', 0.34, 0.06, 2.4, s * (w / 2 - 0.34), y, -1.1);
    for (let z = -2.1; z <= -0.1; z += 0.22) {
      const c = PICK(rand, ['red', 'yellow', 'blue', 'white', 'leafLight']), x = s * (w / 2 - 0.34), kind = rand();
      if (kind < 0.4) { k.box(c, 0.11, 0.28, 0.11, x, y + 0.17, z); k.box('black', 0.06, 0.07, 0.06, x, y + 0.34, z); }
      else if (kind < 0.7) { k.box('metal', 0.14, 0.17, 0.14, x, y + 0.11, z); k.box(c, 0.15, 0.08, 0.15, x, y + 0.11, z); }
      else k.box(c, 0.16, 0.24, 0.18, x, y + 0.15, z);
    }
  }
  PARTS.peti(k, w / 2 - 0.6, 0.2, 1.2, 0.55); PARTS.peti(k, w / 2 - 0.55, 0.75, 1.2, 0.42); PARTS.peti(k, -w / 2 + 0.6, 0.2, 1.4, 0.5);
  k.sign(['KOPI - TEH - GORENGAN'], 2.6, 0.45, -1.2, 2.55, -d / 2 + 0.16);
}

function ronda(k) {
  for (const x of [-2.1, 2.1]) for (const z of [-1.6, 1.6]) { k.box('stone', 0.4, 0.18, 0.4, x, 0.36, z); k.box('woodPale', 0.28, 0.12, 0.28, x, 2.35, z); }
  for (const x of [-2.1, 2.1]) for (let i = 0; i < 7; i++) k.box('woodDark', 0.09, 0.14, 0.34, x, 1.3 + i * 0.16, -1.3 + i * 0.3); // skor miring
  k.box('woodPale', 1.2, 0.09, 0.7, 0, 0.92, -0.4); for (const x of [-0.5, 0.5]) k.box('woodDark', 0.1, 0.55, 0.5, x, 0.6, -0.4);
  k.box('bamboo', 0.26, 0.85, 0.26, 1.75, 1.65, 1.62); k.box('black', 0.05, 0.6, 0.02, 1.75, 1.65, 1.76); // kentongan
}

/** Rumah Ari: lisplang, talang, fondasi batu; ventilasi; interior bersekat dan berbalok plafon. */
function rumahAri(b, rand) {
  const k = kit(b, 0, 0, 0);
  PARTS.lisplang(k, 13.2, 4.3, 0.62); PARTS.talang(k, 13, 4.1, 0.6); PARTS.ventilasi(k, 0, 3.45, 0.18);
  for (const x of [-3.6, 3.6]) { k.box('woodPale', 2.3, 0.1, 0.42, x, 2.98, 0.22); PARTS.bunga(k, x, 0.55, rand); }
  for (let x = -5.6; x <= 5.6; x += 0.8) if (Math.abs(x) > 1.4) k.box(PICK(rand, ['rock', 'stone']), 0.55, 0.3, 0.16, x, -0.15, 0.3);
  // interior
  for (const z of [-2.4, -5, -7.6]) k.box('woodBeam', 11.6, 0.14, 0.2, 0, 4.05, z); // balok plafon
  k.box('plaster', 0.16, 3.2, 3.4, 2.4, 1.6, -8.2); k.box('woodDark', 0.22, 3.25, 0.16, 2.4, 1.62, -6.5); // sekat kamar belakang
  for (const y of [1.2, 1.8, 2.4]) { k.box('woodPale', 0.34, 0.07, 1.8, -5.65, y, -3); for (let z = -3.7; z < -2.3; z += 0.24) k.box(PICK(rand, ['red', 'blue', 'white', 'yellow', 'woodDark']), 0.2, 0.22 + rand() * 0.14, 0.14, -5.65, y + 0.18, z); }
  k.box('fabric', 3.2, 0.03, 2.2, 0, 0.02, -4); k.box('fabricFaded', 2.8, 0.035, 1.8, 0, 0.022, -4);
  k.sign(['KELUARGA'], 1.3, 0.55, -2.2, 2.9, -9.78);
}

export function addDetails(b, buildings, baseY, ruined, rand) {
  if (ruined) return; // versi rusak tetap seperti Stage 05A
  for (const o of buildings) {
    const k = kit(b, o.x, baseY(o), o.z, o.ry);
    if (o.kind === 'house') rumah(k, o, rand);
    else if (o.kind === 'warung') warung(k, o, rand);
    else if (o.kind === 'ronda') ronda(k);
    else if (o.w && o.d) { PARTS.batu(k, o.w, o.d / 2 + 0.12, rand); PARTS.semak(k, -o.w / 2 - 0.6, -o.d / 2, rand); PARTS.semak(k, o.w / 2 + 0.6, -o.d / 2, rand); }
  }
  rumahAri(b, rand);
}
