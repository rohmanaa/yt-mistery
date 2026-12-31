// Pustaka aset prosedural EP02: props, vegetasi, terrain. Semua memakai Builder bersama (digabung per material).
import * as THREE from 'three';
import { textSign } from '../../../core/AssetManager.js';
import { materials } from './materials.js';

/** Bingkai lokal: kotak relatif terhadap (x, y, z) dan arah ry. */
export function kit(b, x, y, z, ry = 0) {
  const c = Math.cos(ry), s = Math.sin(ry), M = materials();
  const world = (lx, ly, lz) => [x + lx * c + lz * s, y + ly, z - lx * s + lz * c];
  const box = (name, w, h, d, lx, ly, lz, turn = 0) => b.box(M[name], w, h, d, ...world(lx, ly, lz), ry + turn);
  const sign = (lines, w, h, lx, ly, lz, opts = { glow: false, bg: '#7a4a24', color: '#ffe9bd' }) => {
    const o = textSign(lines, w, h, opts);
    o.position.set(...world(lx, ly, lz)); o.rotation.y = ry; b.add(o);
    return o;
  };
  return { box, world, sign };
}
/** Balok miring antara dua titik (kabel, tali). */
export function beam(b, name, p, q, t = 0.04) {
  const a = new THREE.Vector3(...p), v = new THREE.Vector3(...q).sub(a), len = v.length();
  const g = new THREE.BoxGeometry(t, t, len);
  g.applyQuaternion(new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 0, 1), v.normalize()));
  g.translate((p[0] + q[0]) / 2, (p[1] + q[1]) / 2, (p[2] + q[2]) / 2);
  const m = materials()[name];
  if (!b.parts.has(m)) b.parts.set(m, []);
  b.parts.get(m).push(g);
}

export const PROPS = {
  meja(k, w = 1.4, d = 0.9) { k.box('woodPale', w, 0.12, d, 0, 0.75, 0); for (const i of [-1, 1]) for (const j of [-1, 1]) k.box('woodDark', 0.12, 0.72, 0.12, i * (w / 2 - 0.12), 0.36, j * (d / 2 - 0.12)); },
  kursi(k) { k.box('wood', 0.5, 0.1, 0.5, 0, 0.45, 0); for (const i of [-0.18, 0.18]) for (const j of [-0.18, 0.18]) k.box('woodDark', 0.09, 0.42, 0.09, i, 0.21, j); },
  bangku(k, w = 2.2) { k.box('wood', w, 0.14, 0.55, 0, 0.5, 0); k.box('wood', w, 0.3, 0.1, 0, 0.95, -0.25); for (const i of [-1, 1]) { k.box('woodDark', 0.16, 0.5, 0.5, i * (w / 2 - 0.15), 0.25, 0); k.box('woodDark', 0.1, 0.6, 0.1, i * (w / 2 - 0.15), 0.8, -0.25); } },
  rak(k, w = 2, rand = Math.random) {
    for (const i of [-w / 2, w / 2]) k.box('woodDark', 0.1, 2, 0.5, i, 1, 0);
    for (const h of [0.35, 0.95, 1.55, 2.0]) k.box('wood', w, 0.08, 0.5, 0, h, 0);
    const goods = ['red', 'yellow', 'blue', 'white', 'leafLight', 'bamboo'];
    for (const h of [0.39, 0.99, 1.59]) for (let i = -w / 2 + 0.22; i < w / 2 - 0.1; i += 0.3) { const t = 0.22 + rand() * 0.22; k.box(goods[rand() * goods.length | 0], 0.2, t, 0.25, i, h + t / 2, 0.02); }
  },
  etalase(k, w = 2.4) {
    k.box('wood', w, 0.6, 0.7, 0, 0.3, 0); k.box('woodPale', w + 0.1, 0.08, 0.8, 0, 1.2, 0);
    for (let i = -w / 2 + 0.3; i < w / 2 - 0.1; i += 0.45) { k.box('glass', 0.3, 0.3, 0.3, i, 0.76, 0); k.box('yellow', 0.22, 0.18, 0.22, i, 0.7, 0); k.box('red', 0.32, 0.07, 0.32, i, 0.95, 0); }
    k.box('glass', w, 0.55, 0.04, 0, 0.88, 0.34);
    for (const i of [-w / 2, w / 2]) k.box('woodDark', 0.08, 0.6, 0.7, i, 0.9, 0);
  },
  kulkas(k) { k.box('red', 0.9, 1.9, 0.7, 0, 0.95, 0); k.box('glass', 0.7, 1.35, 0.06, 0, 1.05, 0.38); for (let r = 0; r < 3; r++) for (let i = -0.22; i <= 0.22; i += 0.22) k.box(['yellow', 'leafLight', 'white'][r], 0.1, 0.28, 0.1, i, 0.62 + r * 0.42, 0.33); k.box('white', 0.7, 0.2, 0.04, 0, 1.82, 0.36); },
  gerobak(k) { k.box('wood', 1.8, 0.7, 1, 0, 0.8, 0); k.box('glass', 1.7, 0.5, 0.9, 0, 1.4, 0); for (const i of [-0.85, 0.85]) for (const j of [-0.45, 0.45]) k.box('woodDark', 0.08, 1, 0.08, i, 1.6, j); k.box('roofRed', 2.1, 0.14, 1.3, 0, 2.15, 0); for (const i of [-0.7, 0.7]) { k.box('black', 0.6, 0.6, 0.14, i, 0.32, 0.55); k.box('black', 0.6, 0.6, 0.14, i, 0.32, -0.55); } k.box('woodDark', 0.9, 0.08, 0.08, -1.3, 0.95, 0.3); },
  ember(k) { k.box('metal', 0.42, 0.4, 0.42, 0, 0.2, 0); k.box('water', 0.34, 0.04, 0.34, 0, 0.41, 0); },
  tong(k) { k.box('wood', 0.7, 0.9, 0.7, 0, 0.45, 0); for (const h of [0.15, 0.75]) k.box('metal', 0.76, 0.08, 0.76, 0, h, 0); },
  peti(k, s = 0.7) { k.box('woodPale', s, s, s, 0, s / 2, 0); for (const h of [0.05, s - 0.05]) k.box('woodDark', s + 0.05, 0.1, s + 0.05, 0, h, 0); },
  karung(k) { k.box('bamboo', 0.55, 0.65, 0.45, 0, 0.32, 0); k.box('bamboo', 0.25, 0.18, 0.2, 0, 0.72, 0); },
  kayu(k) { for (let r = 0; r < 3; r++) for (let i = 0; i < 4 - r; i++) { k.box('woodDark', 0.3, 0.3, 1.6, i * 0.32 + r * 0.16 - 0.5, 0.15 + r * 0.3, 0); k.box('woodPale', 0.22, 0.22, 0.04, i * 0.32 + r * 0.16 - 0.5, 0.15 + r * 0.3, 0.81); } },
  jemuran(k) { for (const i of [-1.6, 1.6]) k.box('bamboo', 0.12, 2, 0.12, i, 1, 0); k.box('black', 3.2, 0.03, 0.03, 0, 1.9, 0); ['white', 'blue', 'red', 'yellow'].forEach((c, i) => k.box(c === 'red' ? 'fabric' : c === 'blue' ? 'blue' : c === 'white' ? 'white' : 'fabricFaded', 0.55, 0.6 + (i % 2) * 0.25, 0.05, -1.1 + i * 0.72, 1.55 - (i % 2) * 0.12, 0)); },
  ayam(k) { k.box('white', 0.3, 0.26, 0.42, 0, 0.3, 0); k.box('white', 0.18, 0.2, 0.18, 0, 0.52, 0.22); k.box('red', 0.06, 0.1, 0.1, 0, 0.66, 0.22); k.box('yellow', 0.08, 0.06, 0.1, 0, 0.5, 0.35); for (const i of [-0.08, 0.08]) k.box('yellow', 0.04, 0.18, 0.04, i, 0.09, 0); },
  sandal(k) { for (const [i, j] of [[-0.5, 0], [-0.3, 0.05], [0.35, 0.1], [0.55, 0.02]]) k.box(i < 0 ? 'blue' : 'red', 0.13, 0.06, 0.3, i, 0.03, j); },
  pot(k, v = 0) { k.box('roofRed', 0.36, 0.3, 0.36, 0, 0.15, 0); k.box('leaf', 0.45, 0.3, 0.45, 0, 0.45, 0); k.box(v % 2 ? 'blossom' : 'leafLight', 0.2, 0.18, 0.2, 0.05, 0.68, 0); },
  bendera(k) { k.box('white', 0.1, 4.6, 0.1, 0, 2.3, 0); k.box('red', 1.1, 0.36, 0.05, 0.6, 4.35, 0); k.box('white', 1.1, 0.36, 0.05, 0.6, 3.99, 0); },
  lampuJalan(k) { k.box('woodDark', 0.22, 3.2, 0.22, 0, 1.6, 0); k.box('woodDark', 0.8, 0.14, 0.14, 0.3, 3.15, 0); k.box('lamp', 0.34, 0.42, 0.34, 0.6, 2.82, 0); k.box('metal', 0.48, 0.1, 0.48, 0.6, 3.08, 0); k.box('stone', 0.5, 0.3, 0.5, 0, 0.15, 0); },
  tiangListrik(k) { k.box('woodDark', 0.28, 6.6, 0.28, 0, 3.3, 0); for (const h of [6.3, 5.8]) k.box('woodDark', 1.4, 0.12, 0.12, 0, h, 0); for (const i of [-0.6, 0.6]) k.box('white', 0.1, 0.16, 0.1, i, 6.45, 0); },
  papanNama(k, lines, w = 2) { for (const i of [-w / 2 + 0.1, w / 2 - 0.1]) k.box('woodDark', 0.12, 1.4, 0.12, i, 0.7, -0.08); k.sign(lines, w, 0.55, 0, 1.35, 0); },
};

/** Pagar bambu mengikuti tanah dari a ke b. */
export function pagar(b, groundY, [ax, az], [bx, bz], skip = () => false) {
  const n = Math.max(1, Math.round(Math.hypot(bx - ax, bz - az) / 1.1)), ry = -Math.atan2(bz - az, bx - ax);
  const at = (i) => [ax + (bx - ax) * i / n, az + (bz - az) * i / n];
  for (let i = 0; i <= n; i++) {
    const [x, z] = at(i);
    if (skip(x, z)) continue;
    const k = kit(b, x, groundY(x, z), z, ry);
    k.box('bamboo', 0.14, 1.1, 0.14, 0, 0.55, 0);
    if (i < n && !skip(...at(i + 1))) for (const h of [0.45, 0.85]) k.box('bamboo', Math.hypot(bx - ax, bz - az) / n, 0.09, 0.07, Math.hypot(bx - ax, bz - az) / n / 2, h, 0);
  }
}

export const FLORA = {
  pohonBesar(k, s = 1, rand) {
    k.box('bark', 1.7 * s, 5 * s, 1.7 * s, 0, 2.5 * s, 0);
    for (const [i, j] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) k.box('bark', 0.7 * s, 0.6 * s, 0.7 * s, i * s, 0.25 * s, j * s);
    for (const [x, y, z, w, h] of [[0, 6, 0, 6.4, 1.8], [0, 7.6, 0, 4.8, 1.5], [0, 8.8, 0, 2.8, 1], [3.2, 5.4, 0.5, 2.6, 1.5], [-3, 5.8, -0.6, 2.8, 1.6], [0.4, 5.2, 3, 2.6, 1.3], [-0.6, 5.6, -3, 2.4, 1.4]]) k.box(rand() < 0.5 ? 'leaf' : 'leafDark', w * s, h * s, w * s, x * s, y * s, z * s);
  },
  pohon(k, s = 1, rand) {
    const leaf = ['leaf', 'leafDark', 'leaf', 'leafLight'][rand() * 4 | 0], h = 2.4 + rand() * 1.6;
    k.box('bark', 0.6 * s, h * s, 0.6 * s, 0, h * s / 2, 0);
    k.box(leaf, 3 * s, 1.5 * s, 3 * s, 0, (h + 0.4) * s, 0);
    k.box(leaf, 2 * s, 1.2 * s, 2 * s, (rand() - 0.5) * s, (h + 1.6) * s, (rand() - 0.5) * s);
    k.box('leafDark', 1.4 * s, s, 1.4 * s, (rand() < 0.5 ? 1.7 : -1.7) * s, (h - 0.1) * s, (rand() - 0.5) * 2 * s);
  },
  kamboja(k, s = 1) { k.box('bark', 0.45, 2.2 * s, 0.45, 0, 1.1 * s, 0); for (const [x, y, z, w] of [[0, 2.7, 0, 2.2], [0.9, 2.3, 0.3, 1.2], [-0.8, 3.2, -0.3, 1.3]]) k.box('blossom', w * s, 0.8 * s, w * s, x * s, y * s, z * s); },
  pisang(k, s = 1) {
    k.box('leafLight', 0.3 * s, 2.3 * s, 0.3 * s, 0, 1.15 * s, 0);
    for (const [dx, dz] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { k.box('leafLight', dx ? 1 * s : 0.55 * s, 0.1, dz ? 1 * s : 0.55 * s, dx * 0.55 * s, 2.55 * s, dz * 0.55 * s); k.box('leaf', dx ? 0.7 * s : 0.45 * s, 0.1, dz ? 0.7 * s : 0.45 * s, dx * 1.35 * s, 2.3 * s, dz * 1.35 * s); }
    k.box('leafLight', 0.14, 0.9 * s, 0.4 * s, 0, 3 * s, 0); k.box('yellow', 0.28, 0.45, 0.28, 0.28, 1.85 * s, 0.1);
  },
  bambu(k, rand) { for (let i = 0; i < 9; i++) { const x = (rand() - 0.5) * 1.6, z = (rand() - 0.5) * 1.6, h = 3 + rand() * 2.5; k.box('leafLight', 0.13, h, 0.13, x, h / 2, z); for (let j = 1; j < h; j += 0.8) k.box('bamboo', 0.17, 0.06, 0.17, x, j, z); k.box('leaf', 0.8, 0.4, 0.8, x, h, z); } },
  mangga(k, s = 1, rand) {
    k.box('bark', 0.55 * s, 1.8 * s, 0.55 * s, 0, 0.9 * s, 0);
    for (const i of [-1, 1]) k.box('bark', 0.25 * s, 1 * s, 0.25 * s, i * 0.5 * s, 2.1 * s, 0);
    for (const [x, y, z, w, h] of [[0, 3.1, 0, 3.4, 1.3], [-1, 2.7, 0.8, 1.8, 1], [1.1, 2.8, -0.7, 1.9, 1.1], [0.2, 4.1, 0.1, 2.2, 0.9]]) k.box(rand() < 0.6 ? 'leafDark' : 'leaf', w * s, h * s, w * s, x * s, y * s, z * s);
    for (let i = 0; i < 6; i++) k.box('yellow', 0.16 * s, 0.22 * s, 0.16 * s, (rand() - 0.5) * 2.8 * s, (2.3 + rand() * 0.3) * s, (rand() - 0.5) * 2.8 * s);
  },
  kelapa(k, s = 1, rand) {
    const h = 5 + rand() * 1.5, lean = (rand() - 0.5) * 0.9;
    for (let i = 0; i < 7; i++) k.box(i % 2 ? 'woodAged' : 'bark', 0.34 * s, (h / 7 + 0.05) * s, 0.34 * s, lean * (i / 7) ** 2 * s, (i + 0.5) * h / 7 * s, 0);
    for (const [i, j] of [[1, 0], [-1, 0], [0, 1], [0, -1], [0.7, 0.7], [-0.7, -0.7]]) for (let n = 1; n <= 3; n++) k.box(n < 3 ? 'leaf' : 'leafLight', 0.75 * s, 0.1 * s, 0.75 * s, (lean + i * n * 0.62) * s, (h + 0.25 - n * n * 0.1) * s, j * n * 0.62 * s);
    for (const i of [-0.22, 0.22]) k.box('bamboo', 0.3 * s, 0.32 * s, 0.3 * s, (lean + i) * s, (h - 0.15) * s, 0.2 * s);
  },
  pohonTinggi(k, s = 1, rand) { // pohon hutan ramping bertajuk runcing
    const h = 4 + rand() * 2;
    k.box('bark', 0.42 * s, h * s, 0.42 * s, 0, h * s / 2, 0);
    [2.6, 2.1, 1.5, 0.8].forEach((w, i) => k.box(i % 2 ? 'leaf' : 'leafDark', w * s, 0.9 * s, w * s, 0, (h - 1.2 + i * 0.95) * s, 0));
  },
  tunggul(k, rand) { // batang tumbang dan tunggul
    const len = 1.8 + rand() * 1.4;
    k.box('woodRot', 0.55, 0.45, 0.55, 0, 0.22, 0); k.box('woodPale', 0.4, 0.06, 0.4, 0, 0.47, 0);
    k.box('woodRot', len, 0.4, 0.4, 0.5 + len / 2, 0.2, 0.3); k.box('leafDark', 0.5, 0.12, 0.44, 0.9, 0.43, 0.3);
  },
  semak(k, rand) { const s = 0.6 + rand() * 0.6; k.box('leafDark', s, s * 0.7, s, 0, s * 0.35, 0); k.box('leaf', s * 0.6, s * 0.5, s * 0.6, s * 0.35, s * 0.6, s * 0.1); },
  rumput(k, rand) { for (let i = 0; i < 3; i++) k.box(rand() < 0.5 ? 'leafLight' : 'leaf', 0.09, 0.18 + rand() * 0.22, 0.09, (rand() - 0.5) * 0.45, 0.14, (rand() - 0.5) * 0.45); },
  bunga(k, rand) { k.box('leaf', 0.06, 0.28, 0.06, 0, 0.14, 0); k.box(['blossom', 'yellow', 'white', 'red'][rand() * 4 | 0], 0.18, 0.13, 0.18, 0, 0.32, 0); },
  padi(k, rand) { const h = 0.34 + rand() * 0.22; for (const [x, z] of [[-0.12, 0], [0.12, 0.08], [0, -0.12]]) k.box('rice', 0.1, h, 0.1, x, h / 2, z); },
  sayur(k, rand) { const s = 0.26 + rand() * 0.2; k.box('leafLight', s, s * 0.7, s, 0, s * 0.35, 0); k.box('leaf', s * 0.5, s * 0.5, s * 0.5, 0, s * 0.8, 0); },
  batu(k, rand, big = 1, m = 'rock') { const s = (0.4 + rand() * 0.7) * big; k.box(m, s, s * 0.65, s * 0.85, 0, s * 0.25, 0, rand()); k.box(m, s * 0.55, s * 0.4, s * 0.55, s * 0.45, s * 0.12, s * 0.2, rand()); },
};
export const ASSET_REGISTRY = { bangunan: ['rumah-kecil', 'rumah-sedang', 'rumah-besar', 'warung', 'pos-ronda', 'gudang', 'bangunan-komunitas'], props: Object.keys(PROPS).concat('pagar'), vegetasi: Object.keys(FLORA), terrain: ['tanah', 'rumput', 'jalan-batu', 'jalan-tanah', 'tepi-sungai', 'saluran-air', 'tangga'] };
