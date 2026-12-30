// Desa Rancamaya. Normal dan rusak memakai koordinat yang sama persis (layout.js).
import { Builder, rng, flat } from '../../../core/AssetManager.js';
import { createVoxelLamp, createVoxelTree } from '../../../components/environment/builders.js';
import { textSign } from '../../../core/AssetManager.js';
import { NEIGHBOURS, GATE_Z, MAIN_ROAD_Z, CAR, HOUSE } from './layout.js';
import { buildHouseShell } from './house.js';

function neighbour(b, [x, z, w, d, ry], ruined, rand) {
  const c = Math.cos(ry), s = Math.sin(ry);
  const at = (m, sx, sy, sz, lx, ly, lz) => b.box(m, sx, sy, sz, x + lx * c + lz * s, ly, z - lx * s + lz * c, ry);
  const wall = ruined ? 'stoneDark' : 'wood', h = ruined ? 2.4 + rand() : 3.4;
  at(wall, w, h, d, 0, h / 2, 0);
  at('woodDark', 1.3, 2.3, 0.15, 0, 1.15, d / 2 + 0.02);
  for (const side of [-1, 1]) {
    at(ruined ? 'black' : 'winWarm', 1.1, 1, 0.12, side * w * 0.3, 1.8, d / 2 + 0.02);
    at('woodDark', 0.3, h + 0.1, 0.3, side * w / 2, h / 2, d / 2);
  }
  for (let i = 0; i < 4; i++) {
    if (ruined && rand() < 0.45) continue;
    const lean = ruined ? (rand() - 0.5) * 0.8 : 0;
    at(ruined ? 'black' : 'woodDark', w + 0.8 - i * 1.5, 0.5, d + 0.8 - i * 1.2, lean, h + 0.25 + i * 0.48, 0);
  }
  if (ruined) for (let i = 0; i < 4; i++) at('woodDark', 0.2, 1.2 + rand(), 0.2, (rand() - 0.5) * w, 0.6, d / 2 + 0.6 + rand());
}

function gate(b, ruined) {
  const tilt = ruined ? 0.5 : 0;
  for (const s of [-1, 1]) b.box('woodDark', 0.6, ruined && s > 0 ? 3 : 4.6, 0.6, s * 3.4, ruined && s > 0 ? 1.5 : 2.3, GATE_Z);
  b.box('woodDark', 7.6, 0.35, 0.5, 0, 4.7 - tilt, GATE_Z);
  const sign = textSign(['DESA RANCAMAYA'], 5, 0.85, { glow: false, bg: ruined ? '#3a3128' : '#b58a52', color: ruined ? '#14100c' : '#241208' });
  sign.position.set(0, 3.9 - tilt, GATE_Z);
  sign.rotation.z = ruined ? -0.12 : 0;
  b.add(sign);
}

/** Mobil keluarga: sama di semua keadaan desa, hidung menghadap jalan utama. */
function car(b) {
  const { x, z } = CAR;
  b.box('rust', 2.6, 0.9, 4.6, x, 0.95, z).box('glass', 2.35, 0.8, 2.4, x, 1.8, z - 0.3).box('rust', 2.5, 0.18, 2.5, x, 2.28, z - 0.3);
  for (const i of [-1.25, 1.25]) for (const k of [-1.5, 1.5]) b.box('black', 0.45, 0.9, 0.9, x + i, 0.45, z + k);
  for (const i of [-0.8, 0.8]) b.box('white', 0.4, 0.25, 0.08, x + i, 1.05, z + 2.32);
}

export function createVillage(state = 'normal', { car: withCar = true } = {}) {
  const ruined = state === 'ruined', b = new Builder(), rand = rng(2002);
  b.box('grass', 100, 0.5, 100, 0, -0.55, 8);
  b.box(flat(ruined ? 0x2c241d : 0x5a4330), 5, 0.1, MAIN_ROAD_Z - 2.4, 0, -0.27, (MAIN_ROAD_Z + 2.4) / 2);
  b.box('asphalt', 100, 0.1, 6, 0, -0.25, MAIN_ROAD_Z);
  const house = buildHouseShell(b, state);
  const lights = rng(77);
  NEIGHBOURS.forEach((n) => neighbour(b, n, ruined, lights));
  gate(b, ruined);
  if (withCar) car(b);
  for (const [x, z] of [[-3.6, 6], [3.6, 14], [-3.6, 23], [3.6, 28]]) {
    if (ruined) b.box('metal', 0.25, 2 + rand(), 0.25, x, 1, z);
    else createVoxelLamp(b, 'post', x, -0.3, z, { intensity: 11, distance: 11, color: 0xff9c42 });
  }
  // hutan mengelilingi desa; jalan dan rumah dibiarkan kosong
  for (let i = 0; i < 150; i++) {
    const x = (rand() - 0.5) * 96, z = -40 + rand() * 80, size = 0.8 + rand() * 0.8;
    if ((Math.abs(x) < 22 && z > -18) || z > MAIN_ROAD_Z - 9) continue;
    createVoxelTree(b, x, z, size);
  }
  for (let i = 0; i < (ruined ? 260 : 60); i++) {
    const x = (rand() - 0.5) * 40, z = -16 + rand() * 54;
    if (Math.abs(x) < 3.2 || (Math.abs(x) < HOUSE.w / 2 + 0.5 && z < 2.8 && z > -HOUSE.d - 0.5)) continue;
    b.box('leaf', 0.18, 0.2 + rand() * (ruined ? 0.9 : 0.3), 0.18, x, 0, z);
  }
  b.box('lampCool', 5, 5, 0.3, -34, 34, -60); // bulan kotak
  return { group: b.build(), house };
}
