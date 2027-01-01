// Stage 05B: library material PBR voxel EP02. Semua tekstur prosedural 32x32 (albedo, normal, roughness).
// Material bersama EP01 (core/AssetManager) tidak diubah; lihat lookdev.js untuk pemetaannya.
import * as THREE from 'three';
import { rng } from '../../../core/AssetManager.js';

const N = 32;
/** Noise halus yang menyambung di tepi ubin. */
function smooth(r, cells) {
  const g = Array.from({ length: cells * cells }, r), at = (i, j) => g[(j % cells) * cells + (i % cells)];
  return (x, y) => {
    const u = x / N * cells, v = y / N * cells, i = u | 0, j = v | 0, a = u - i, b = v - j;
    return (at(i, j) * (1 - a) + at(i + 1, j) * a) * (1 - b) + (at(i, j + 1) * (1 - a) + at(i + 1, j + 1) * a) * b;
  };
}
/** Tiap pola mengembalikan (x, y) => [terang 0..~1.3, tinggi 0..1]. */
const PATTERNS = {
  noise: (r) => { const a = smooth(r, 4), b = smooth(r, 16); return (x, y) => { const n = a(x, y) * 0.5 + b(x, y) * 0.3 + r() * 0.2; return [0.5 + n, n]; }; },
  plank: (r) => { const tone = [0, 1, 2, 3].map(() => 0.86 + r() * 0.28), phase = [0, 1, 2, 3].map(() => r() * 9), cut = [0, 1, 2, 3].map(() => r() * N | 0), g = smooth(r, 8);
    return (x, y) => { const i = x >> 3; if (x % 8 === 0 || y === cut[i]) return [0.6, 0]; const grain = Math.sin((x % 8) * 1.9 + Math.sin((y / N) * Math.PI * 4 + phase[i]) * 1.6 + g(x, y) * 3); return [tone[i] * (1 + grain * 0.09 + (r() - 0.5) * 0.07), 0.7 + grain * 0.15]; }; },
  tile: (r) => { const tone = Array.from({ length: 64 }, () => 0.8 + r() * 0.38);
    return (x, y) => { const row = y >> 3, xx = (x + (row % 2) * 3) % N, col = xx / 6 | 0, fy = (y % 8) / 8; if (xx % 6 === 0) return [0.66, 0.1]; return [tone[(row * 7 + col) % 64] * (0.78 + fy * 0.34) * (1 + (r() - 0.5) * 0.1), fy]; }; },
  stone: (r) => { const tone = Array.from({ length: 16 }, () => 0.8 + r() * 0.36), g = smooth(r, 8);
    return (x, y) => { const row = y >> 3, xx = (x + [0, 9, 4, 13][row]) % N; if (y % 8 === 0 || xx % 16 === 0) return [0.64, 0]; const n = g(x, y); return [tone[(row * 2 + (xx >> 4)) % 16] * (0.86 + n * 0.28), 0.55 + n * 0.45]; }; },
  pave: (r) => { const tone = Array.from({ length: 16 }, () => 0.84 + r() * 0.3), g = smooth(r, 8);
    return (x, y) => { const xx = (x + ((y >> 4) % 2) * 8) % N; if (y % 16 === 0 || xx % 16 === 0) return [0.68, 0]; const n = g(x, y); return [tone[(y >> 4) * 2 + (xx >> 4)] * (0.9 + n * 0.2 + (r() - 0.5) * 0.08), 0.75 + n * 0.25]; }; },
  rock: (r) => { const a = smooth(r, 4), b = smooth(r, 8); return (x, y) => { const n = a(x, y) * 0.65 + b(x, y) * 0.35; return [0.55 + n * 0.85 + (r() - 0.5) * 0.08, n]; }; },
  concrete: (r) => { const a = smooth(r, 4); return (x, y) => { const p = r(); return [0.9 + a(x, y) * 0.18 + (p > 0.93 ? -0.18 : p < 0.05 ? 0.12 : 0), p > 0.93 ? 0.2 : 0.8]; }; },
  bark: (r) => { const col = Array.from({ length: N }, () => r()), g = smooth(r, 8); return (x, y) => { const n = col[(x + (g(x, y) * 3 | 0)) % N]; return [0.65 + n * 0.7, n]; }; },
  leaf: (r) => { const a = smooth(r, 8), b = smooth(r, 16); return (x, y) => { const n = a(x, y) * 0.55 + b(x, y) * 0.45; return [n < 0.36 ? 0.55 : 0.6 + n * 0.85, n]; }; },
  weave: (r) => (x, y) => { const up = ((x >> 1) + (y >> 1)) % 2; return [(up ? 1.07 : 0.91) + (r() - 0.5) * 0.12, up]; },
  bamboo: (r) => { const g = smooth(r, 8); return (x, y) => { const c = Math.abs(Math.sin(x / 8 * Math.PI)), node = y % 16 < 2; return [node ? 0.68 : 0.82 + c * 0.28 + g(x, y) * 0.1, node ? 1 : c]; }; },
  ripple: (r) => { const g = smooth(r, 8), w = Math.PI * 2 / N; return (x, y) => { const h = 0.5 + 0.25 * Math.sin((x + y * 2) * w + g(x, y) * 4) + 0.2 * Math.sin((x * 3 - y) * w); return [0.88 + h * 0.24, h]; }; },
};

function texture(fill, srgb) {
  const c = document.createElement('canvas');
  c.width = c.height = N;
  const g = c.getContext('2d');
  for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) { const [r, gr, b] = fill(x, y); g.fillStyle = `rgb(${r | 0},${gr | 0},${b | 0})`; g.fillRect(x, y, 1, 1); }
  const t = new THREE.CanvasTexture(c);
  t.magFilter = THREE.NearestFilter;
  t.wrapS = t.wrapT = THREE.RepeatWrapping;
  if (srgb) t.colorSpace = THREE.SRGBColorSpace;
  return t;
}
const clamp = (v) => Math.max(0, Math.min(255, v));
/** Set tekstur per (pola, benih); warna berbeda boleh berbagi normal dan roughness. */
const reliefs = new Map();
function relief(kind, bump) {
  const key = `${kind}/${bump}`;
  if (!reliefs.has(key)) {
    const f = PATTERNS[kind](rng(31 + kind.length * 977 + kind.charCodeAt(0))), v = [], h = [];
    for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) { const [a, b] = f(x, y); v.push(a); h.push(b); }
    const H = (x, y) => h[((y + N) % N) * N + ((x + N) % N)];
    const normal = bump ? texture((x, y) => {
      const n = new THREE.Vector3((H(x - 1, y) - H(x + 1, y)) * bump, (H(x, y + 1) - H(x, y - 1)) * bump, 1).normalize();
      return [n.x * 127.5 + 127.5, n.y * 127.5 + 127.5, n.z * 127.5 + 127.5];
    }) : null;
    const rough = texture((x, y) => { const g = 255 - H(x, y) * 48; return [g, g, g]; }); // bagian menonjol sedikit lebih halus
    reliefs.set(key, { v, normal, rough });
  }
  return reliefs.get(key);
}

/** name: [pola, warna, roughness, variasi warna antar balok, kekuatan normal, opsi] */
export const LIBRARY = {
  // kayu
  wood: ['plank', 0x8c5c36, 0.78, 0.16, 1.4], woodDark: ['plank', 0x573620, 0.76, 0.12, 1.4], woodPale: ['plank', 0xb08455, 0.82, 0.14, 1.2],
  woodAged: ['plank', 0x6b4a33, 0.88, 0.18, 1.8], woodWeathered: ['plank', 0x6e655a, 0.95, 0.22, 2.2], woodRot: ['plank', 0x554a3e, 0.98, 0.28, 2.4],
  woodWarung: ['plank', 0x8f5630, 0.62, 0.2, 1.6], lantai: ['plank', 0x86562f, 0.55, 0.14, 1], pintu: ['plank', 0x60391f, 0.66, 0.06, 1.6], balok: ['bark', 0x4b2f1c, 0.85, 0.1, 1.4],
  // cat
  daunJendela: ['plank', 0x4a7162, 0.68, 0.1, 1.2], kusen: ['plank', 0x6c4529, 0.66, 0.08, 1], catPutih: ['concrete', 0xd9d4c4, 0.82, 0.04, 0.8],
  // atap
  roofRed: ['tile', 0xa0482f, 0.8, 0.14, 2], roofBrown: ['tile', 0x76422f, 0.82, 0.14, 2], roofDark: ['tile', 0x52393a, 0.82, 0.12, 2], roofRot: ['tile', 0x4a4139, 0.97, 0.3, 2.6],
  gentengRed: ['noise', 0xac5036, 0.74, 0.22, 1], gentengBrown: ['noise', 0x835038, 0.77, 0.22, 1], gentengDark: ['noise', 0x5c4443, 0.78, 0.2, 1],
  // batu
  stone: ['stone', 0x8d8d88, 0.9, 0.1, 2.4], fondasi: ['stone', 0x77756e, 0.95, 0.14, 2.8], stoneOld: ['stone', 0x6d7063, 0.98, 0.2, 3], cobble: ['pave', 0xa59d8d, 0.87, 0.07, 2],
  rock: ['rock', 0x73746f, 0.93, 0.18, 2.4], batuKali: ['rock', 0x77807d, 0.55, 0.22, 1.8], cliff: ['rock', 0x5b554d, 0.97, 0.16, 3], concrete: ['concrete', 0x8c8b84, 0.92, 0.07, 1],
  selokan: ['stone', 0x716e65, 0.96, 0.12, 2.4], plaster: ['noise', 0xd3c5a3, 0.94, 0.04, 0.5], plasterOld: ['rock', 0x8d8674, 0.98, 0.14, 1.2],
  // alam
  grass: ['noise', 0x577f34, 0.98, 0.07, 1.2], grassDark: ['noise', 0x446a2d, 0.98, 0.07, 1.2], dirt: ['noise', 0x8a6644, 0.97, 0.09, 1.6], soil: ['rock', 0x5a432e, 0.97, 0.12, 1.6], mud: ['rock', 0x49382a, 0.46, 0.1, 1.2],
  bark: ['bark', 0x57402b, 0.96, 0.16, 2.6], leaf: ['leaf', 0x447a2b, 0.86, 0.22, 1.6], leafDark: ['leaf', 0x2e5a27, 0.88, 0.2, 1.6], leafLight: ['leaf', 0x719a34, 0.84, 0.2, 1.6], blossom: ['leaf', 0xc9749a, 0.86, 0.14, 1.2],
  rice: ['bamboo', 0x99b23c, 0.9, 0.2, 0.8], bamboo: ['bamboo', 0xad9353, 0.56, 0.14, 1.4], mountain: ['rock', 0x547084, 1, 0.05, 0], foam: ['noise', 0xd5e9ee, 0.45, 0.06, 0.6],
  water: ['ripple', 0x356f86, 0.12, 0, 1.2, { metalness: 0.05, transparent: true, opacity: 0.84 }], paddyWater: ['ripple', 0x566238, 0.16, 0, 0.6, { metalness: 0.05 }], airSelokan: ['ripple', 0x304d4f, 0.14, 0, 0.6, { metalness: 0.05 }],
  // lain-lain
  metal: ['concrete', 0x5b5e62, 0.5, 0.08, 0.6, { metalness: 0.6 }], engsel: ['concrete', 0x3a3a3c, 0.46, 0.05, 0.4, { metalness: 0.7 }],
  kain: ['weave', 0x7d2a2c, 1, 0.05, 1], kainCokelat: ['weave', 0x6b4a36, 1, 0.05, 1], linen: ['weave', 0xcbc2ad, 1, 0.05, 0.8], karpet: ['weave', 0x8c2f27, 1, 0.03, 1.4],
  papanJembatan: ['plank', 0x8f6740, 0.9, 0.24, 2], balokJembatan: ['plank', 0x4e321f, 0.9, 0.14, 2],
  black: ['noise', 0x191814, 1, 0, 0], red: ['weave', 0xa8332a, 0.82, 0.08, 0.6], white: ['weave', 0xdedad0, 0.85, 0.04, 0.6], blue: ['weave', 0x3b5c85, 0.82, 0.1, 0.6], yellow: ['noise', 0xcc9f36, 0.75, 0.12, 0.4],
  cloud: ['noise', 0xf2f2f0, 1, 0, 0],
};

function standard(kind, color, roughness, vary, bump, extra = {}) {
  const { v, normal, rough } = relief(kind, bump), col = new THREE.Color(color).convertLinearToSRGB();
  // pola halus untuk rumput/tanah luas diredam agar ubin tidak terlihat berulang
  const soft = kind === 'noise' ? 0.45 : 1;
  const map = texture((x, y) => { const k = 1 + (v[y * N + x] - 1) * soft; return [clamp(col.r * 255 * k), clamp(col.g * 255 * k), clamp(col.b * 255 * k)]; }, true);
  // roughness akhir = roughness x peta (rata-rata ~0.92), jadi dikompensasi
  const m = new THREE.MeshStandardMaterial({ map, roughness: Math.min(1, roughness * 1.08), roughnessMap: rough, metalness: 0, vertexColors: true, ...(normal ? { normalMap: normal } : {}), ...extra });
  m.userData.vary = vary;
  return m;
}
const glow = (color, emissive) => new THREE.MeshStandardMaterial({ color, emissive, emissiveIntensity: 1 });

let cache;
export function materials() {
  return cache ??= {
    ...Object.fromEntries(Object.entries(LIBRARY).map(([name, spec]) => [name, standard(...spec)])),
    glass: new THREE.MeshStandardMaterial({ color: 0xa9c4c4, roughness: 0.1, metalness: 0, transparent: true, opacity: 0.3 }),
    window: glow(0x3d3222, 0xff9d35), lamp: glow(0x6a5020, 0xffbe60), moon: glow(0x333a44, 0xdce9ff),
  };
}
/** k = 0 siang .. 1 malam: jendela dan lampu menyala sesuai waktu, geometri tetap. */
export function setLamps(k) {
  const all = materials();
  all.window.emissiveIntensity = 0.03 + 0.85 * k;
  all.lamp.emissiveIntensity = 0.1 + 1.7 * k;
}
