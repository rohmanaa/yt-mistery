// Stage 05D: pustaka prop dressing. Prop yang sudah ada dipakai ulang dari assets.js, bukan disalin.
import { PROPS, FLORA } from '../assets.js';

/** Prop baru. k = kit lokal (depan = +z), v = variasi. Hanya memakai material library. */
export const NEW_PROPS = {
  kardus(k, v = 0) {
    k.box('bamboo', 0.62, 0.42, 0.48, 0, 0.21, 0); k.box('woodPale', 0.1, 0.02, 0.5, 0, 0.43, 0);
    if (v % 2) { k.box('bamboo', 0.42, 0.3, 0.38, 0.04, 0.59, 0.02, 0.25); k.box('woodPale', 0.08, 0.02, 0.4, 0.04, 0.75, 0.02, 0.25); }
  },
  keranjang(k, v = 0) {
    k.box('bamboo', 0.46, 0.06, 0.46, 0, 0.03, 0);
    for (const s of [-1, 1]) { k.box('bamboo', 0.56, 0.3, 0.06, 0, 0.2, s * 0.25); k.box('bamboo', 0.06, 0.3, 0.44, s * 0.25, 0.2, 0); }
    for (const s of [-1, 1]) k.box('woodDark', 0.6, 0.05, 0.08, 0, 0.37, s * 0.25);
    const isi = ['yellow', 'leafLight', 'red', 'rice'][v % 4];
    for (const [x, z, h] of [[-0.1, -0.1, 0.16], [0.11, -0.07, 0.2], [-0.07, 0.11, 0.18], [0.1, 0.1, 0.14]]) k.box(isi, 0.18, h, 0.18, x, 0.22 + h / 2, z);
  },
  gerobakDorong(k, v = 0) {
    k.box('wood', 1.1, 0.08, 0.7, 0, 0.45, 0);
    for (const s of [-1, 1]) { k.box('woodAged', 1.1, 0.24, 0.06, 0, 0.6, s * 0.34); k.box('black', 0.46, 0.46, 0.08, -0.15, 0.23, s * 0.43); k.box('engsel', 0.12, 0.12, 0.12, -0.15, 0.23, s * 0.46); k.box('woodDark', 0.7, 0.07, 0.07, 0.85, 0.5, s * 0.3); }
    k.box('woodAged', 0.06, 0.24, 0.62, -0.53, 0.6, 0); k.box('woodDark', 0.07, 0.45, 0.5, 0.45, 0.22, 0);
    if (v % 2) for (const x of [-0.25, 0.22]) k.box('bamboo', 0.4, 0.36, 0.45, x, 0.67, 0);
  },
  papanArah(k, v = 0, rand, lines = []) {
    k.box('woodDark', 0.14, 2.1, 0.14, 0, 1.05, 0); k.box('stone', 0.34, 0.16, 0.34, 0, 0.08, 0);
    lines.forEach((t, i) => k.sign([t], 1.3, 0.3, (i % 2 ? -0.35 : 0.35), 1.85 - i * 0.36, 0.09));
  },
  papanInfo(k) {
    for (const x of [-0.6, 0.6]) k.box('woodDark', 0.1, 1.7, 0.1, x, 0.85, 0);
    k.box('wood', 1.34, 0.8, 0.07, 0, 1.25, 0); k.box('roofBrown', 1.6, 0.1, 0.36, 0, 1.73, 0);
    for (const [x, y, w, h, m] of [[-0.36, 1.36, 0.4, 0.42, 'white'], [0.12, 1.2, 0.36, 0.5, 'yellow'], [0.46, 1.44, 0.24, 0.26, 'white'], [-0.3, 1.02, 0.34, 0.2, 'white']]) { k.box(m, w, h, 0.02, x, y, 0.045); k.box('red', 0.05, 0.05, 0.02, x, y + h / 2 - 0.05, 0.06); }
  },
  kotakSurat(k) { k.box('woodDark', 0.1, 0.95, 0.1, 0, 0.47, 0); k.box('red', 0.36, 0.28, 0.44, 0, 1.07, 0); k.box('red', 0.28, 0.08, 0.4, 0, 1.24, 0); k.box('black', 0.2, 0.04, 0.02, 0, 1.11, 0.225); k.box('yellow', 0.04, 0.18, 0.1, 0.2, 1.24, -0.08); },
  jerami(k, v = 0) {
    const bale = (x, y, turn) => { k.box('rice', 0.85, 0.42, 0.55, x, y + 0.21, 0, turn); for (const s of [-0.22, 0.22]) k.box('woodRot', 0.05, 0.44, 0.58, x + Math.cos(turn) * s, y + 0.22, -Math.sin(turn) * s, turn); };
    bale(0, 0, 0); if (v % 3 > 0) bale(0.9, 0, 0.12); if (v % 3 > 1) bale(0.42, 0.42, -0.15);
  },
  alatTani(k) {
    for (const x of [-0.55, 0.55]) k.box('woodDark', 0.09, 1.0, 0.09, x, 0.5, 0);
    k.box('wood', 1.25, 0.08, 0.1, 0, 0.95, 0);
    for (const [x, kind] of [[-0.32, 0], [0, 1], [0.32, 2]]) {
      k.box('woodPale', 0.05, 1.25, 0.05, x, 0.66, 0.11);
      if (kind === 0) k.box('metal', 0.26, 0.2, 0.06, x, 0.12, 0.16);
      else if (kind === 1) for (const d of [-0.1, 0, 0.1]) { k.box('metal', 0.035, 0.22, 0.035, x + d, 0.12, 0.13); k.box('metal', 0.24, 0.04, 0.04, x, 0.23, 0.13); }
      else { k.box('metal', 0.22, 0.05, 0.04, x + 0.08, 1.3, 0.11); k.box('metal', 0.05, 0.16, 0.04, x + 0.19, 1.22, 0.11); }
    }
  },
  tempatSampah(k, v = 0) { k.box(v % 2 ? 'blue' : 'daunJendela', 0.48, 0.66, 0.48, 0, 0.33, 0); k.box('metal', 0.54, 0.07, 0.54, 0, 0.7, 0); k.box('black', 0.2, 0.05, 0.2, 0, 0.76, 0); },
  krat(k, v = 0) {
    for (let n = 0; n < 1 + v % 2; n++) {
      const y = n * 0.34;
      k.box('woodAged', 0.56, 0.06, 0.4, 0, y + 0.03, 0);
      for (const s of [-1, 1]) { k.box('wood', 0.56, 0.18, 0.04, 0, y + 0.13, s * 0.2); k.box('wood', 0.04, 0.18, 0.4, s * 0.28, y + 0.13, 0); }
      for (let x = -0.18; x <= 0.19; x += 0.18) for (const z of [-0.09, 0.09]) { k.box(['leafDark', 'woodDark', 'daunJendela'][(n + v) % 3], 0.09, 0.22, 0.09, x, y + 0.17, z); k.box('white', 0.05, 0.05, 0.05, x, y + 0.3, z); }
    }
  },
  gentong(k) { k.box('roofBrown', 0.5, 0.16, 0.5, 0, 0.08, 0); k.box('roofBrown', 0.7, 0.44, 0.7, 0, 0.38, 0); k.box('roofBrown', 0.5, 0.14, 0.5, 0, 0.67, 0); k.box('woodPale', 0.56, 0.06, 0.56, 0, 0.77, 0); },
  bakTanaman(k, v = 0) {
    k.box('woodAged', 1.1, 0.28, 0.36, 0, 0.14, 0); k.box('soil', 1.0, 0.04, 0.28, 0, 0.29, 0);
    for (let i = 0; i < 4; i++) { const x = -0.39 + i * 0.26; k.box(i % 2 ? 'leaf' : 'leafLight', 0.22, 0.2 + (i % 2) * 0.1, 0.22, x, 0.4, 0); k.box(['blossom', 'yellow', 'white', 'red'][(i + v) % 4], 0.1, 0.09, 0.1, x + 0.04, 0.55 + (i % 2) * 0.05, 0.03); }
  },
  tikar(k, v = 0) { k.box(v % 2 ? 'bamboo' : 'fabricFaded', 1.8, 0.03, 1.2, 0, 0.015, 0); for (let x = -0.75; x < 0.8; x += 0.3) k.box('woodPale', 0.04, 0.008, 1.2, x, 0.034, 0); },
  sapu(k) { k.box('woodPale', 0.05, 1.1, 0.05, 0, 0.72, 0); k.box('bamboo', 0.3, 0.26, 0.1, 0, 0.13, 0); k.box('red', 0.14, 0.05, 0.12, 0, 0.28, 0); },
};

const REUSED = ['peti', 'tong', 'karung', 'kayu', 'jemuran', 'pot', 'bangku', 'meja', 'kursi', 'ember', 'sandal'];
const FROM_FLORA = ['batu', 'tunggul', 'semak', 'bunga', 'pisang'];

/** name -> { build(kit, v, rand, extra), source: 'baru' | 'reuse' } */
export const DRESSING_REGISTRY = Object.fromEntries([
  ...Object.entries(NEW_PROPS).map(([n, fn]) => [n, { source: 'baru', build: (k, v, rand, extra) => fn(k, v, rand, extra) }]),
  ...REUSED.map((n) => [n, { source: 'reuse', build: (k, v) => (n === 'pot' ? PROPS.pot(k, v) : n === 'peti' ? PROPS.peti(k, [0.7, 0.55, 0.45][v % 3]) : n === 'bangku' ? PROPS.bangku(k, [2.2, 1.6][v % 2]) : n === 'meja' ? PROPS.meja(k, 0.9, 0.65) : PROPS[n](k)) }]),
  ...FROM_FLORA.map((n) => [n, { source: 'reuse', build: (k, v, rand) => (n === 'pisang' ? FLORA.pisang(k, 0.7) : FLORA[n](k, rand)) }]),
]);

/** Kit berskala seragam di atas kit biasa. */
export const scaled = (k, s) => (s === 1 ? k : {
  box: (m, w, h, d, x, y, z, turn) => k.box(m, w * s, h * s, d * s, x * s, y * s, z * s, turn),
  sign: (lines, w, h, x, y, z, opts) => k.sign(lines, w * s, h * s, x * s, y * s, z * s, opts),
});

/** Kotak batas lokal sebuah prop, diukur dari geometrinya (bukan angka ketikan). */
export function footprint(name, v = 0, s = 1, extra) {
  const box = { x0: Infinity, x1: -Infinity, z0: Infinity, z1: -Infinity, y0: Infinity, y1: -Infinity };
  const add = (w, h, d, x, y, z, turn = 0) => {
    const c = Math.abs(Math.cos(turn)), sn = Math.abs(Math.sin(turn)), hw = (w * c + d * sn) / 2, hd = (w * sn + d * c) / 2;
    box.x0 = Math.min(box.x0, x - hw); box.x1 = Math.max(box.x1, x + hw); box.z0 = Math.min(box.z0, z - hd); box.z1 = Math.max(box.z1, z + hd);
    box.y0 = Math.min(box.y0, y - h / 2); box.y1 = Math.max(box.y1, y + h / 2);
  };
  let seed = 0;
  const probe = { box: (m, w, h, d, x, y, z, turn) => add(w, h, d, x, y, z, turn), sign: (lines, w, h, x, y, z) => { add(w, h, 0.02, x, y, z); return { rotation: {} }; } };
  DRESSING_REGISTRY[name].build(scaled(probe, s), v, () => ((seed = (seed + 0.618) % 1), 0.5 + seed / 2), extra);
  return box;
}
