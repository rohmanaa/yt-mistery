// Desa Sukamukti: satu master world. Geometri identik untuk semua waktu; 'ruined' hanya perubahan cerita yang direncanakan.
import * as THREE from 'three';
import { Builder, rng } from '../../../core/AssetManager.js';
import { kit, beam, pagar, PROPS, FLORA } from './assets.js';
import { buildBuilding } from './buildings.js';
import { materials, setLamps, adopt, weather } from './materials.js';
import { buildHouseShell, furnishHouse } from './house.js';
import { addDetails } from './details.js';
import { dressVillage } from './dressing/index.js';
import * as L from './layout.js';

const { groundY, roadAt, riverX, BUILDINGS, BOUNDS, PLAZA, PADDIES, GARDENS, GATE_Z, MAIN_ROAD_Z, CAR, FALL_Z, BRIDGE, BASE } = L;
const inRect = (x, z, [x0, z0, x1, z1], m = 0) => x >= x0 - m && x <= x1 + m && z >= z0 - m && z <= z1 + m;
const inBuilding = (x, z, m = 1) => inRect(x, z, [-6.5, -10.5, 9.5, 2.8], m) || BUILDINGS.some((o) => { const a = L.aabb(o); return inRect(x, z, [a.x0, a.z0, a.x1, a.z1], m); });
const inPlaza = (x, z) => x >= PLAZA.x0 && x <= PLAZA.x1 && z >= PLAZA.z0 && z <= PLAZA.z1;
const open = (x, z) => inPlaza(x, z) || roadAt(x, z) || inBuilding(x, z, 0.5) || Math.abs(x - riverX(z)) < 4 || Math.abs(z - MAIN_ROAD_Z) < 4;

/** Terrain voxel 1 m: kolom digabung per baris sehingga tidak ada celah. */
function terrain(b) {
  const M = materials(), bottom = -9;
  for (let z = BOUNDS.z0; z < BOUNDS.z1; z++) {
    let run = null;
    const flush = (x) => { if (run) b.box(M[run.m], x - run.x, run.h - bottom, 1, (run.x + x) / 2, (run.h + bottom) / 2, z + 0.5); };
    for (let x = BOUNDS.x0; x <= BOUNDS.x1; x++) {
      let h = 0, m = null;
      if (x < BOUNDS.x1) {
        const cx = x + 0.5, cz = z + 0.5, road = roadAt(cx, cz), rx = Math.abs(cx - riverX(cz));
        h = groundY(cx, cz);
        if (rx < 3.2) m = 'rock';
        else if (Math.abs(cz - MAIN_ROAD_Z) < 3) m = 'black';
        else if (inPlaza(cx, cz)) m = 'cobble';
        else if (road) m = road.type === 'stone' ? 'cobble' : 'dirt';
        else if (cz < FALL_Z && cx > 33 && cx < 56) m = 'cliff';
        else if (rx < 4.5) m = 'mud';
        else if (PADDIES.some((p) => inRect(cx, cz, p))) { m = 'soil'; }
        else if (GARDENS.some((p) => inRect(cx, cz, p))) m = 'soil';
        else m = (Math.floor(x / 5) * 7 + Math.floor(z / 4) * 13) % 5 === 0 ? 'grassDark' : 'grass';
      }
      if (run && (run.m !== m || run.h !== h)) { flush(x); run = null; }
      if (!run && m) run = { x, h, m };
    }
  }
}

function river(b, rand) {
  const M = materials();
  for (let z = BOUNDS.z0; z < BOUNDS.z1; z++) {
    const c = z + 0.5, y = L.waterY(c);
    if (Math.abs(c - MAIN_ROAD_Z) < 3) continue;
    b.box(M.water, 6.6, 0.12, 1.02, riverX(c), y, c);
    for (const s of [-1, 1]) if (rand() < 0.55) FLORA.batu(kit(b, riverX(c) + s * (2.9 + rand()), y - 0.15, c), rand, 1.1, 'riverRock');
    if (rand() < 0.2) b.box(M.foam, 0.8, 0.06, 0.25, riverX(c) + (rand() - 0.5) * 4, y + 0.08, c);
  }
  // air terjun: lembar air berlapis dari tebing hulu
  const x = riverX(FALL_Z), top = 1.0, low = BASE - 1.7;
  for (let i = 0; i < 16; i++) { const dx = -2.8 + i * 0.37; b.box(i % 3 ? M.water : M.foam, 0.36, top - low, 0.3 + (i % 2) * 0.18, x + dx, (top + low) / 2, FALL_Z + 0.15); }
  for (let i = 0; i < 40; i++) b.box(M.foam, 0.25 + rand() * 0.5, 0.2 + rand() * 0.4, 0.3 + rand() * 0.4, x + (rand() - 0.5) * 6, low + 0.1, FALL_Z + 0.4 + rand() * 1.4);
  for (const s of [-1, 1]) for (let i = 0; i < 5; i++) FLORA.batu(kit(b, x + s * (3.6 + rand()), low + i, FALL_Z + 0.3), rand, 2, 'riverRock');
}

function bridge(b) {
  const k = kit(b, (BRIDGE.x0 + BRIDGE.x1) / 2, BASE, BRIDGE.z), len = BRIDGE.x1 - BRIDGE.x0;
  for (let i = 0; i < len * 2; i++) {
    const x = -len / 2 + 0.25 + i * 0.5;
    k.box(i % 3 ? 'papanJembatan' : 'woodPale', 0.46, 0.16, 3, x, -0.07, 0);
    for (const z of [-1.15, 1.15]) k.box('engsel', 0.07, 0.03, 0.07, x, 0.02, z); // paku
  }
  for (const z of [-1.4, 1.4]) {
    k.box('balokJembatan', len, 0.25, 0.25, 0, -0.3, z);
    for (const y of [0.55, 1.0]) k.box('wood', len, 0.12, 0.12, 0, y, z);
    for (let x = -len / 2; x <= len / 2; x += 2) { k.box('balokJembatan', 0.2, 1.15, 0.2, x, 0.57, z); k.box('woodPale', 0.28, 0.1, 0.28, x, 1.19, z); }
  }
  for (const x of [-3, 3]) {
    for (const z of [-1.2, 1.2]) k.box('balokJembatan', 0.35, 3, 0.35, x, -1.6, z);
    k.box('balokJembatan', 0.3, 0.25, 3, x, -0.5, 0);
    for (const s of [-1, 1]) beam(b, 'balokJembatan', k.world(x + s * 1.8, -0.35, 1.2), k.world(x, -1.9, 1.2), 0.18);
    for (const s of [-1, 1]) beam(b, 'balokJembatan', k.world(x + s * 1.8, -0.35, -1.2), k.world(x, -1.9, -1.2), 0.18);
  }
  // kepala jembatan dari batu, di luar lebar jalur lintas
  for (const x of [-len / 2, len / 2]) for (const z of [-1.9, 1.9]) { k.box('selokan', 1, 1.5, 0.7, x, -0.35, z); k.box('rock', 1.15, 0.18, 0.85, x, 0.46, z); }
}

/** Selokan batu terbuka di tepi jalan; gang yang memotong diberi papan penutup. */
function drainage(b) {
  const run = (x, z0, z1) => {
    for (let z = z0; z < z1; z += 1) {
      const cz = z + 0.5, y = groundY(x, cz), side = x + Math.sign(x) * 0.3;
      if (inBuilding(x, cz, 0.2)) continue;
      if (roadAt(side, cz) || inPlaza(side, cz)) { for (let i = -0.3; i <= 0.3; i += 0.3) kit(b, x, y, cz).box('papanJembatan', 0.5, 0.06, 0.27, 0, 0.04, i); continue; }
      const k = kit(b, x, y, cz);
      k.box('airSelokan', 0.24, 0.03, 1.02, 0, 0.015, 0);
      for (const s of [-1, 1]) k.box('selokan', 0.1, 0.14, 1.02, s * 0.17, 0.07, 0);
    }
  };
  for (const s of [-1, 1]) { run(s * 2.2, 31, 50); run(s * 1.72, 6, 13); }
}

function fields(b, rand) {
  const M = materials();
  for (const [x0, z0, x1, z1] of PADDIES) {
    const y = BASE - 1, cx = (x0 + x1) / 2, cz = (z0 + z1) / 2;
    b.box(M.paddyWater, x1 - x0, 0.05, z1 - z0, cx, y + 0.04, cz);
    for (const [w, d, x, z] of [[x1 - x0 + 0.5, 0.45, cx, z0], [x1 - x0 + 0.5, 0.45, cx, z1], [0.45, z1 - z0, x0, cz], [0.45, z1 - z0, x1, cz]]) b.box(M.mud, w, 0.34, d, x, y + 0.1, z);
    for (let x = x0 + 0.8; x < x1 - 0.4; x += 0.55) for (let z = z0 + 0.7; z < z1 - 0.4; z += 0.45) FLORA.padi(kit(b, x + (rand() - 0.5) * 0.15, y, z), rand);
  }
  const k = kit(b, 26, BASE - 1, 39); // orang-orangan sawah
  k.box('woodDark', 0.12, 1.8, 0.12, 0, 0.9, 0); k.box('woodDark', 1.3, 0.1, 0.1, 0, 1.3, 0); k.box('blue', 0.55, 0.65, 0.25, 0, 1.2, 0); k.box('bamboo', 0.36, 0.36, 0.36, 0, 1.75, 0); k.box('woodPale', 0.75, 0.1, 0.75, 0, 1.98, 0);
  for (const [x0, z0, x1, z1] of GARDENS) {
    for (let x = x0 + 0.8; x < x1; x += 1.3) for (let z = z0 + 0.8; z < z1; z += 0.8) {
      const g = groundY(x, z);
      if (roadAt(x, z)) continue;
      FLORA.sayur(kit(b, x, g, z), rand);
      if (Math.round((x - x0) / 1.3) % 3 === 0) kit(b, x, g, z).box('bamboo', 0.07, 1.3, 0.07, 0.3, 0.65, 0);
    }
    for (const [p, q] of [[[x0, z0], [x1, z0]], [[x1, z0], [x1, z1]], [[x1, z1], [x0, z1]], [[x0, z1], [x0, z0]]]) pagar(b, groundY, p, q, (x, z) => roadAt(x, z));
    for (const [x, z] of [[x0 - 1.2, z0 + 2], [x0 - 1.2, z1 - 2]]) if (!open(x, z)) FLORA.pisang(kit(b, x, groundY(x, z), z), 1);
  }
}

/** Halaman tiap rumah: pagar bambu bercelah, tanaman, dan barang rumah tangga. */
function yards(b, ruined, rand) {
  const extras = ['jemuran', 'tong', 'kayu', 'pot', 'peti', 'ember'];
  BUILDINGS.filter((o) => o.kind === 'house').forEach((o, i) => {
    const y = L.baseY(o), k = kit(b, o.x, y, o.z, o.ry), hw = o.w / 2 + 2, front = o.d / 2 + 2, back = -o.d / 2 - 1.2;
    const skip = (x, z) => roadAt(x, z) || Math.abs(x - riverX(z)) < 4 || (ruined && rand() < 0.35);
    const P = (lx, lz) => { const [x, , z] = k.world(lx, 0, lz); return [x, z]; };
    for (const [p, q] of [[P(-hw, front), P(-1.2, front)], [P(1.2, front), P(hw, front)], [P(-hw, front), P(-hw, back)], [P(hw, front), P(hw, back)], [P(-hw, back), P(hw, back)]]) pagar(b, groundY, p, q, skip);
    const put = (name, lx, lz) => { const [x, z] = P(lx, lz); if (!roadAt(x, z) && !ruined) PROPS[name](kit(b, x, groundY(x, z), z, o.ry + (name === 'jemuran' ? Math.PI / 2 : 0)), i); };
    put(extras[i % 6], o.w / 2 + 1.1, -0.5); put(extras[(i + 2) % 6], -o.w / 2 - 1.1, -1);
    put('pot', -o.w / 2 + 0.6, o.d / 2 + 0.55); put('pot', o.w / 2 - 0.6, o.d / 2 + 0.55);
    put('sandal', 0.2, o.d / 2 + 0.7);
    for (const [lx, lz] of [[-hw - 1, back], [hw + 1, back + 1]]) { const [x, z] = P(lx, lz); if (!open(x, z)) (i % 2 ? FLORA.pisang : FLORA.semak)(kit(b, x, groundY(x, z), z), i % 2 ? 1 : rand); }
    if (!ruined) for (let n = 0; n < 2; n++) { const [x, z] = P((rand() - 0.5) * o.w, o.d / 2 + 0.9 + rand() * 0.7); if (!roadAt(x, z)) PROPS.ayam(kit(b, x, groundY(x, z), z, rand() * 6)); }
  });
}

/** Rumah Ari: halaman, pagar, dapur samping, sumur gentong, tanaman. Halaman belakang dibiarkan kosong (jejak kaki). */
function familyYard(b, ruined, rand) {
  const y = -0.3, k = kit(b, 0, y, 0);
  for (const [p, q] of [[[-9, 5], [-1.8, 5]], [[1.8, 5], [11, 5]], [[-9, 5], [-9, -15]], [[11, 5], [11, -15]], [[-9, -15], [11, -15]]]) pagar(b, groundY, p, q, (x, z) => roadAt(x, z) || (ruined && rand() < 0.3));
  k.box('stone', 3, 1, 4.4, 7.6, -0.4, -6.4); k.box(ruined ? 'plasterOld' : 'woodPale', 2.8, 2.4, 4.2, 7.6, 1.3, -6.4); // dapur
  k.box('black', 0.1, 1.9, 1, 9.03, 1.05, -5.4); k.box(ruined ? 'black' : 'window', 0.1, 0.8, 0.9, 9.03, 1.7, -7.4);
  for (let i = 0; i < 4; i++) k.box(ruined ? 'roofRot' : 'roofBrown', 1.0, 0.18, 5, 6.5 + i * 0.85, 2.95 - i * 0.14, -6.4);
  k.box('stone', 0.6, 1.4, 0.6, 7.2, 3.2, -8);
  PROPS.kayu(kit(b, 9.8, y, -9.6)); PROPS.tong(kit(b, 9.6, y, -3.2)); PROPS.ember(kit(b, 9.8, y, -2.2));
  if (!ruined) { PROPS.bangku(kit(b, -3.3, 0, 1.0), 1.8); PROPS.meja(kit(b, 3.4, 0, 1.2), 0.9, 0.7); PROPS.sandal(kit(b, 0.9, 0, 1.9)); for (const x of [-5.4, -4.6, 4.6, 5.4]) PROPS.pot(kit(b, x, y, 3.0), x > 0 ? 1 : 0); }
  for (const [x, z] of [[-7.6, -12], [-7.8, -2], [9.5, 2.4]]) FLORA.pisang(kit(b, x, y, z), 1.1);
  FLORA.kamboja(kit(b, -7.2, y, 2.6), 1);
  for (let i = 0; i < 40; i++) { const x = (rand() < 0.5 ? -1 : 1) * (2.4 + rand() * 5.5); FLORA.bunga(kit(b, x, y, 3.8 + rand() * 0.8), rand); }
}

function square(b, ruined, rand) {
  const y = BASE + 1;
  FLORA.pohonBesar(kit(b, 0, y, 22), 1.15, rand);
  const k = kit(b, 0, y, 22);
  for (const s of [-1, 1]) { k.box('stone', 6.4, 0.55, 0.6, 0, 0.27, s * 2.9); k.box('stone', 0.6, 0.55, 5.2, s * 2.9, 0.27, 0); }
  k.box('soil', 5.4, 0.3, 5.4, 0, 0.15, 0);
  for (let i = 0; i < 50; i++) { const x = (rand() - 0.5) * 5, z = (rand() - 0.5) * 5; if (Math.hypot(x, z) > 1.5) FLORA.bunga(kit(b, x, y + 0.3, 22 + z), rand); }
  for (const [x, z, ry] of [[-5.4, 22, Math.PI / 2], [5.4, 22, -Math.PI / 2], [-3, 27.6, Math.PI], [3.5, 16.2, 0]]) PROPS.bangku(kit(b, x, groundY(x, z), z, ry));
  // variasi pohon pusat desa: mangga, kelapa, kamboja
  for (const [fn, x, z, size] of [['mangga', -7.4, 17, 0.9], ['mangga', 7.6, 19, 0.8], ['kelapa', -8, 26.5, 1], ['kelapa', 8.2, 14.6, 0.9]]) FLORA[fn](kit(b, x, groundY(x, z), z), size, rand);
  FLORA.kamboja(kit(b, -7.6, groundY(-7.6, 14.4), 14.4), 0.8);
  PROPS.gerobak(kit(b, 7, y, 28, -0.6));
  PROPS.papanNama(kit(b, -6.5, y, 29.5, 0.4), ['DUSUN TENGAH'], 2.2);
}

function gateAndRoads(b, ruined, rand, withCar) {
  const y = groundY(0, GATE_Z), k = kit(b, 0, y, GATE_Z);
  for (const s of [-1, 1]) {
    k.box('stone', 1.1, 1.5, 1.1, s * 3.3, 0.75, 0); k.box('rock', 1.3, 0.2, 1.3, s * 3.3, 1.55, 0);
    k.box('woodDark', 0.55, ruined && s > 0 ? 2 : 3.8, 0.55, s * 3.3, ruined && s > 0 ? 2.5 : 3.4, 0);
    k.box('lamp', 0.4, 0.55, 0.4, s * 2.7, 2.5, 0.4); k.box('metal', 0.55, 0.1, 0.55, s * 2.7, 2.83, 0.4);
  }
  k.box('wood', 8, 0.35, 0.55, 0, 5.3, 0);
  for (let i = 0; i < 4; i++) k.box('roofBrown', 9 - i * 1.4, 0.24, 1.5 - i * 0.3, 0, 5.6 + i * 0.24, 0);
  const sign = k.sign(['DESA SUKAMUKTI'], 5.2, 0.9, 0, 4.55, 0.1, { glow: false, bg: ruined ? '#3a3128' : '#8a5a2c', color: ruined ? '#14100c' : '#fff0cc' });
  k.sign(['SELAMAT JALAN'], 5.2, 0.9, 0, 4.55, -0.1).rotation.y = Math.PI;
  if (ruined) sign.rotation.z = -0.12;
  for (let x = BOUNDS.x0; x < BOUNDS.x1; x += 3) if (Math.abs(x - riverX(MAIN_ROAD_Z)) > 4) kit(b, x, groundY(x, MAIN_ROAD_Z), MAIN_ROAD_Z).box('white', 1.4, 0.04, 0.16, 0, 0.02, 0);
  kit(b, riverX(MAIN_ROAD_Z), BASE, MAIN_ROAD_Z).box('concrete', 10, 0.5, 6, 0, -0.25, 0);
  if (!withCar) return;
  const c = kit(b, CAR.x, groundY(CAR.x, CAR.z), CAR.z);
  c.box('red', 2.2, 0.8, 4.2, 0, 0.85, 0); c.box('glass', 2.0, 0.75, 2.2, 0, 1.62, -0.3); c.box('red', 2.15, 0.14, 2.3, 0, 2.06, -0.3);
  for (const x of [-1.1, 1.1]) { c.box('red', 0.1, 0.75, 0.14, x * 0.92, 1.62, -0.3); for (const z of [-1.35, 1.35]) { c.box('black', 0.42, 0.8, 0.8, x, 0.4, z); c.box('metal', 0.46, 0.3, 0.3, x, 0.4, z); } }
  for (const x of [-0.7, 0.7]) { c.box('white', 0.36, 0.22, 0.06, x, 1.0, 2.13); c.box('yellow', 0.3, 0.18, 0.06, x, 1.0, -2.13); }
  for (const x of [-0.6, 0.4]) c.box('woodPale', 0.8, 0.45, 0.9, x, 2.36, -0.4);
}

export const LAMPS = [[-2.6, 49], [2.6, 39], [-7.8, 30], [7.8, 30], [-7.8, 14.5], [7.8, 14.5], [-2.4, 7], [-23, 26], [-25.2, 11], [-21, -9], [12, 24], [27, 24], [23, 10], [15.6, -16]];
const POLES = [[2.9, 58], [2.9, 45], [2.9, 33], [10, 20], [10.5, 11], [23, 11], [34, 11]];
const POLES_WEST = [[10, 20], [-10, 29], [-21, 26], [-34, 27.5]];

function utilities(b, ruined) {
  for (const [x, z] of LAMPS) PROPS.lampuJalan(kit(b, x, groundY(x, z), z, x > 0 ? Math.PI : 0));
  for (const line of [POLES, POLES_WEST]) line.forEach(([x, z], i) => {
    const y = groundY(x, z), next = line[i + 1];
    PROPS.tiangListrik(kit(b, x, y, z, next ? Math.atan2(next[0] - x, next[1] - z) : 0));
    if (!next || (ruined && i % 2)) return;
    const q = [next[0], groundY(...next) + 6.45, next[1]], p = [x, y + 6.45, z];
    for (const off of [-0.25, 0.25]) for (let s = 0; s < 8; s++) {
      const at = (t) => [p[0] + (q[0] - p[0]) * t + off, p[1] + (q[1] - p[1]) * t - Math.sin(Math.PI * t) * 0.6, p[2] + (q[2] - p[2]) * t + off];
      beam(b, 'black', at(s / 8), at((s + 1) / 8), 0.035);
    }
  });
}

function extras(b, rand) {
  for (let i = 0; i < 18; i++) { const x = -49 + (i % 5) * 1.7 + rand() * 0.3, z = -10 + Math.floor(i / 5) * 2.4; const k = kit(b, x, groundY(x, z), z, (rand() - 0.5) * 0.3); k.box('rock', 0.55, 0.6 + rand() * 0.4, 0.22, 0, 0.3, 0); k.box('soil', 0.8, 0.18, 1.3, 0, 0.06, 0.85); }
  for (const [x, z] of [[-50.5, -10], [-39, -11]]) FLORA.kamboja(kit(b, x, groundY(x, z), z), 1.2);
  for (const [x, z, t] of [[-42, -5, 'PEMAKAMAN LAMA'], [3, 56, 'RT 01 / RW 02'], [-6, -27, 'HUTAN DESA']]) PROPS.papanNama(kit(b, x, groundY(x, z), z, x < -30 ? Math.PI / 2 : 0), [t], 2.4);
}

function forest(b, ruined, rand) {
  const clear = (x, z, r) => !open(x, z) && !inBuilding(x, z, r) && !PADDIES.some((p) => inRect(x, z, p, r)) && !GARDENS.some((p) => inRect(x, z, p, r))
    && ![[r, 0], [-r, 0], [0, r], [0, -r]].some(([i, j]) => roadAt(x + i, z + j)) && !inRect(x, z, [-11, -20, 12, 33]) && !LAMPS.concat(POLES, POLES_WEST).some(([i, j]) => Math.hypot(x - i, z - j) < r + 0.5)
    && L.LOCATIONS.every((l) => [0, 0.15, 0.3, 0.45, 0.6, 0.75].every((t) => // garis pandang kamera pratinjau dibiarkan terbuka
      Math.hypot(x - l.from[0] - (l.look[0] - l.from[0]) * t, z - l.from[2] - (l.look[2] - l.from[2]) * t) > r + (t ? 0.6 : 2)))
    && L.DETAIL_SHOTS.every(({ from, look }) => [0, 0.25, 0.5, 0.7].every((t) => Math.hypot(x - from[0] - (look[0] - from[0]) * t, z - from[2] - (look[2] - from[2]) * t) > r + 0.6));
  const village = (x, z) => x > -38 && x < 34 && z > -22 && z < 58;
  // hutan rapat di batas desa; pohon tersebar di antara rumah
  for (let gz = BOUNDS.z0 + 2; gz < BOUNDS.z1 - 1; gz += 4.2) for (let gx = BOUNDS.x0 + 2; gx < BOUNDS.x1 - 1; gx += 4.2) {
    const x = gx + (rand() - 0.5) * 3, z = gz + (rand() - 0.5) * 3, inside = village(x, z);
    if (rand() < (inside ? 0.72 : 0.08) || !clear(x, z, inside ? 2.2 : 3.2)) continue;
    // di permukiman: pohon biasa, mangga, kelapa; di hutan: pohon biasa, ramping, dan sesekali besar
    const pick = rand(), fn = inside ? (pick < 0.4 ? 'pohon' : pick < 0.72 ? 'mangga' : 'kelapa') : (pick < 0.45 ? 'pohon' : pick < 0.92 ? 'pohonTinggi' : 'pohonBesar');
    FLORA[fn](kit(b, x, groundY(x, z), z, rand() * 6), inside ? 0.8 : fn === 'pohonBesar' ? 0.6 : 0.9 + rand() * 0.6, rand);
  }
  for (const [x, z] of [[-37, 16], [-20, 47], [34, 16], [33, -6], [-9, -24], [35, -26], [-35, 45]]) if (!open(x, z)) FLORA.bambu(kit(b, x, groundY(x, z), z), rand);
  for (const [x, z] of [[-12, 4], [13, 28], [-23, 45], [25, 14], [-10, -3], [36, -4]]) if (!open(x, z)) FLORA.kamboja(kit(b, x, groundY(x, z), z), 0.9);
  const count = (n, fn, area = BOUNDS) => { for (let i = 0; i < n; i++) { const x = area.x0 + rand() * (area.x1 - area.x0), z = area.z0 + rand() * (area.z1 - area.z0); if (!open(x, z) && !PADDIES.some((p) => inRect(x, z, p, 0.3))) fn(kit(b, x, groundY(x, z), z, rand() * 6)); } };
  count(ruined ? 4200 : 2600, (k) => FLORA.rumput(k, rand));
  count(750, (k) => FLORA.semak(k, rand));
  count(45, (k) => FLORA.tunggul(k, rand), { x0: -52, x1: 34, z0: -56, z1: -30 });
  count(260, (k) => FLORA.bunga(k, rand));
  count(170, (k) => FLORA.batu(k, rand));
  count(55, (k) => FLORA.pisang(k, 0.75), { x0: -52, x1: 34, z0: -46, z1: -20 });
}

/** Latar jauh: gunung voxel dan awan/bulan (bulan & awan diatur oleh look). */
function skyline(b, rand) {
  const M = materials(), { x0, x1, z0, z1 } = BOUNDS, far = 260, mid = (x0 + x1) / 2;
  // dataran luar: menutup tepi dunia tanpa menimpa terrain atau sungai
  for (const [ax, bx, az, bz] of [[-far, x0, -far, far], [x1, far, -far, far], [x0, x1, -far, z0], [x0, x1, z1, far]]) b.box(M.grassDark, bx - ax, 1, bz - az, (ax + bx) / 2, BASE - 0.7, (az + bz) / 2);
  for (let x = x0 - 30; x <= x1 + 30; x += 7) for (const z of [z0 - 6, z0 - 15, z1 + 6]) FLORA.pohon(kit(b, x + rand() * 4, BASE - 0.2, z + rand() * 4), 1.1 + rand() * 0.6, rand);
  for (let z = z0; z <= z1; z += 7) for (const x of [x0 - 7, x0 - 17, x1 + 7, x1 + 17]) FLORA.pohon(kit(b, x + rand() * 4, BASE - 0.2, z + rand() * 4), 1.1 + rand() * 0.6, rand);
  for (const [cx, cz, h] of [[mid - 15, -190, 62], [75, -215, 42], [-105, -175, 38]]) for (let i = 0; i < 16; i++) {
    const w = (16.5 - i) * h * 0.14;
    b.box(M.mountain, w, h / 16, w * 0.6, cx + (rand() - 0.5) * 5, BASE + (i + 0.5) * h / 16, cz);
  }
}

/** Stage 05C untuk rumah Ari (cangkangnya dari house.js): daun jendela, engsel pintu, genteng. */
function familyFinish(b, house) {
  const k = kit(b, 0, 0, 0), { w, d, h, door } = L.HOUSE;
  for (const fx of L.HOUSE.frontWindows) for (const s of [-1, 1]) {
    k.box('daunJendela', 0.7, 1.62, 0.07, fx + s * 1.45, 2, 0.21);
    for (let y = -0.6; y <= 0.61; y += 0.2) k.box('kusen', 0.6, 0.05, 0.03, fx + s * 1.45, 2 + y, 0.255);
    for (const y of [-0.5, 0.5]) k.box('engsel', 0.3, 0.07, 0.04, fx + s * 1.14, 2 + y, 0.29);
  }
  const hinges = new Builder(); // menempel di daun pintu agar ikut berputar
  for (const y of [-0.9, 0, 0.9]) hinges.box(materials().engsel, 0.42, 0.08, 0.03, 0.24, y, 0.07);
  hinges.box(materials().engsel, 0.09, 0.2, 0.09, door.w - 0.2, 0, 0.09);
  house.doors.front.add(hinges.build());
  const tiles = new Builder(); // menempel di atap agar ikut tersembunyi
  for (let i = 0; i < 6; i++) for (const s of [-1, 1]) for (let z = -d - 0.55; z <= 0.6; z += 0.42) tiles.box(materials().gentengBrown, 0.6, 0.09, 0.22, s * (w / 2 + 0.8 - i * 1.15 - 0.3), h + 0.54 + i * 0.5, z);
  house.roof.add(tiles.build());
}

/** Usia material per bangunan: 0 = terawat, 1 = terbengkalai. Hanya memengaruhi warna. */
export const AGE = { 'rumah-ari': 0.25, warung: 0.4, 'rumah-01': 0.6, 'rumah-02': 0.25, 'rumah-03': 0.15, 'rumah-04': 0.8, 'rumah-05': 0.45, 'rumah-06': 0.2, 'rumah-07': 0.35, 'pos-ronda': 0.5, sumur: 0.6, 'balai-desa': 0.35, mushola: 0.12, lumbung: 0.7, punden: 0.9, 'rumah-terbengkalai': 1, 'bukit-pandang': 0.55 };
const zones = (ruined) => [{ id: 'rumah-ari', x0: -7, x1: 10, z0: -11, z1: 3, base: -0.3 }, ...BUILDINGS.map((o) => { const a = L.aabb(o); return { id: o.id, x0: a.x0 - 1.2, x1: a.x1 + 1.2, z0: a.z0 - 1.2, z1: a.z1 + 1.2, base: L.baseY(o) }; })]
  .map((z) => ({ ...z, age: Math.min(1, (AGE[z.id] ?? 0.3) + (ruined ? 0.4 : 0)) }));

export function createVillage(state = 'normal', { car: withCar = true, dressing = true } = {}) {
  const ruined = state === 'ruined', b = new Builder(), rand = rng(2002);
  terrain(b); river(b, rng(5)); bridge(b); drainage(b);
  const M = materials();
  const house = buildHouseShell(b, state, ruined ? { wall: M.plasterOld, tile: M.roofRot } : { wall: M.wood, post: M.woodDark, tile: M.roofBrown });
  if (!ruined) for (const x of L.HOUSE.frontWindows) b.box(M.window, 1.8, 1.6, 0.04, x, 2.0, -0.12);
  if (!ruined) familyFinish(b, house);
  for (const o of BUILDINGS) buildBuilding(b, o, L.baseY(o), ruined);
  if (!ruined) furnishHouse(b); // interior rumah Ari
  addDetails(b, BUILDINGS, L.baseY, ruined, rng(505)); // Stage 05B
  familyYard(b, ruined, rng(31)); yards(b, ruined, rng(41));
  square(b, ruined, rng(51)); fields(b, rng(61)); gateAndRoads(b, ruined, rng(71), withCar);
  utilities(b, ruined); extras(b, rng(81)); forest(b, ruined, rand); skyline(b, rng(91));
  const dressed = dressing && !ruined ? dressVillage(b) : null; // Stage 05D

  const lamps = [];
  if (!ruined) {
    const light = (x, y, z, intensity, distance) => { const l = new THREE.PointLight(0xffa850, 0, distance, 1.3); l.position.set(x, y, z); l.userData.full = intensity; lamps.push(l); b.add(l); };
    for (const [x, z] of [[-7.8, 30], [7.8, 14.5], [-7.8, 14.5], [-23, 26], [2.6, 39], [23, 10]]) light(x, groundY(x, z) + 2.7, z, 16, 12);
    light(-12.6, BASE + 3, 20, 20, 11); light(0, 2.6, 2.4, 16, 11); light(16, BASE + 2.8, 17, 10, 9);
    light(0, groundY(0, GATE_Z) + 3, GATE_Z + 1.2, 16, 11); light(27, L.baseY(BUILDINGS.find((o) => o.id === 'punden')) + 2.6, -33, 18, 12);
  }
  const moon = new THREE.Mesh(new THREE.BoxGeometry(7, 7, 0.5), materials().moon);
  moon.position.set(-55, 55, -140); b.add(moon);
  const group = weather(adopt(b.build()), zones(ruined));
  if (dressed) { group.add(...dressed.instanced); group.userData.dressing = { ...dressed.report, existing: dressed.existing }; }
  /** k = 0 siang .. 1 malam. Hanya cahaya; tidak ada geometri yang berubah. */
  const setTime = (k, night = k > 0.8) => { setLamps(ruined ? 0 : k); for (const l of lamps) l.intensity = l.userData.full * k; moon.visible = night; };
  return { group, house, lamps, setTime };
}
