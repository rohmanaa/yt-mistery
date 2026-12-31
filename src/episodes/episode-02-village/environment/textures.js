// Tekstur prosedural EP02 (dibuat di kode, tanpa berkas gambar). DataTexture: bisa diuji di Node.
// Tiap pola mengisi: k = pengali warna, h = tinggi (untuk normal & AO), r = selisih kekasaran, c = campuran warna kedua.
import * as THREE from 'three';
import { rng } from '../../../core/AssetManager.js';

/** Value noise periodik (cells x cells), mulus di sambungan. */
function noise(rand, cells) {
  const v = Array.from({ length: cells * cells }, rand);
  const at = (i, j) => v[((j % cells + cells) % cells) * cells + (i % cells + cells) % cells];
  return (u, w) => {
    const x = u * cells, y = w * cells, i = Math.floor(x), j = Math.floor(y), s = x - i, t = y - j;
    const a = at(i, j) + (at(i + 1, j) - at(i, j)) * s, b = at(i, j + 1) + (at(i + 1, j + 1) - at(i, j + 1)) * s;
    return a + (b - a) * t;
  };
}
const table = (rand, n) => Array.from({ length: n }, rand);
const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));

const PATTERNS = {
  /** Papan tegak: tiap papan beda nada, urat memanjang, mata kayu, celah. */
  plank(rand, S) {
    const tone = table(rand, 5), cut = table(rand, 5).map((v) => v * S | 0), grain = noise(rand, 16), fine = table(rand, S * S);
    const knots = Array.from({ length: 3 }, () => [rand() * S, rand() * S]);
    return (x, y) => {
      const p = Math.floor(x * 5 / S), edge = Math.floor((x - 1) * 5 / S) !== p || y === cut[p];
      const g = grain((x * 2.5) / S, y / S / 3), knot = knots.some(([a, b]) => Math.hypot(x - a, (y - b) * 0.6) < 1.6);
      const k = (0.86 + tone[p] * 0.26) * (0.88 + g * 0.24) * (0.96 + fine[y * S + x] * 0.08) * (knot ? 0.72 : 1);
      return edge ? { k: k * 0.6, h: 0, r: 0.08 } : { k, h: 0.7 + g * 0.3, r: (g - 0.5) * 0.14 };
    };
  },
  /** Genteng tanah liat: deret berselang, bibir bawah membulat, nada tiap keping. */
  tile(rand, S) {
    const rows = 4, cols = 4, tone = table(rand, rows * cols), moss = noise(rand, 5), fine = table(rand, S * S);
    return (x, y) => {
      const row = Math.floor(y * rows / S), xx = (x + (row % 2) * (S / cols / 2)) % S, col = Math.floor(xx * cols / S);
      const fx = (xx * cols / S) % 1, fy = (y * rows / S) % 1, curve = Math.sin(Math.PI * clamp(fx, 0.04, 0.96));
      const gap = fx < 1 / (S / cols) || fy < 1 / (S / rows), t = tone[row * cols + col];
      const k = (0.82 + t * 0.34) * (0.82 + curve * 0.22) * (0.95 + fine[y * S + x] * 0.1) * (gap ? 0.62 : 1);
      return { k, h: gap ? 0 : 0.25 + curve * 0.5 + fy * 0.25, r: (t - 0.5) * 0.16, c: clamp((moss(x / S, y / S) - 0.62) * 3) };
    };
  },
  /** Batu potong: baris tidak sama tinggi, lebar balok acak, nat cekung. */
  ashlar(rand, S) {
    const rows = [0, 0.3, 0.64].map((v) => v * S | 0), shift = table(rand, 3), tone = table(rand, 9), rough = noise(rand, 8), moss = noise(rand, 4);
    return (x, y) => {
      const row = y >= rows[2] ? 2 : y >= rows[1] ? 1 : 0, xx = (x + (shift[row] * S | 0)) % S, len = S / 2;
      const col = Math.floor(xx / len), mortar = y === rows[row] || xx % len === 0, n = rough(x / S, y / S), t = tone[row * 3 + col];
      const c = clamp((moss(x / S, y / S) - 0.55) * 3);
      return mortar ? { k: 0.66, h: 0, r: 0.1, c } : { k: (0.82 + t * 0.34) * (0.86 + n * 0.28), h: 0.6 + n * 0.4, r: (t - 0.5) * 0.18, c };
    };
  },
  /** Batu bulat tak beraturan (perkerasan): sel Voronoi periodik. */
  cobble(rand, S) {
    const n = Math.max(2, Math.round(S / 5)), pts = Array.from({ length: n * n }, (_, i) => [(i % n + 0.2 + rand() * 0.6) * S / n, (Math.floor(i / n) + 0.2 + rand() * 0.6) * S / n, rand()]);
    const fine = table(rand, S * S);
    return (x, y) => {
      let a = 1e9, b = 1e9, t = 0;
      for (const [px, py, tone] of pts) {
        const dx = Math.min(Math.abs(x - px), S - Math.abs(x - px)), dy = Math.min(Math.abs(y - py), S - Math.abs(y - py)), d = Math.hypot(dx, dy);
        if (d < a) { b = a; a = d; t = tone; } else if (d < b) b = d;
      }
      const gap = b - a < 0.8, dome = clamp((b - a) / 3);
      return gap ? { k: 0.8, h: 0.15, r: 0.1, c: 0.6 } : { k: (0.88 + t * 0.22) * (0.95 + fine[y * S + x] * 0.1), h: 0.4 + dome * 0.6, r: (t - 0.5) * 0.2 - dome * 0.05 };
    };
  },
  /** Tanah, rumput, lumpur, cadas: tiga skala noise + kerikil/serpih. */
  ground(rand, S) {
    const a = noise(rand, 4), b = noise(rand, 11), patch = noise(rand, 3), fine = table(rand, S * S);
    return (x, y) => {
      const u = x / S, v = y / S, n = a(u, v) * 0.55 + b(u, v) * 0.45, f = fine[y * S + x];
      return { k: (0.72 + n * 0.56) * (f > 0.94 ? 1.22 : f < 0.07 ? 0.8 : 1), h: clamp(n + (f - 0.5) * 0.4), r: (f - 0.5) * 0.12, c: clamp((patch(u, v) - 0.45) * 2.5) };
    };
  },
  /** Rumpun daun: tiap rumpun beda hijau, sebagian menguning, sela gelap. */
  foliage(rand, S) {
    const clump = noise(rand, 8), hue = noise(rand, 5), fine = table(rand, S * S);
    return (x, y) => {
      const u = x / S, v = y / S, f = fine[y * S + x], n = clump(u, v);
      return { k: (0.82 + n * 0.36) * (f < 0.1 ? 0.78 : f > 0.9 ? 1.12 : 1), h: clamp(n * 0.7 + f * 0.3), r: (f - 0.5) * 0.18, c: clamp((hue(u, v) - 0.5) * 2.2) };
    };
  },
  bark(rand, S) {
    const ridge = noise(rand, 9), moss = noise(rand, 4), fine = table(rand, S * S);
    return (x, y) => {
      const n = ridge(x / S, y / S / 4), crack = n < 0.34 || (fine[y * S + x] < 0.05);
      return { k: crack ? 0.6 : 0.8 + n * 0.45, h: crack ? 0 : n, r: (n - 0.5) * 0.1, c: clamp((moss(x / S, y / S) - 0.64) * 3) };
    };
  },
  bamboo(rand, S) {
    const fiber = table(rand, S), age = noise(rand, 4);
    return (x, y) => {
      const node = y % (S / 2) < 2;
      return { k: (0.86 + fiber[x] * 0.24) * (node ? 0.72 : 1), h: node ? 1 : 0.4 + fiber[x] * 0.3, r: node ? 0.15 : 0, c: clamp((age(x / S, y / S) - 0.5) * 2) };
    };
  },
  /** Plester / beton: bercak lembut, pori; `c` dipakai untuk noda lembap. */
  plaster(rand, S) {
    const blot = noise(rand, 4), stain = noise(rand, 3), fine = table(rand, S * S);
    return (x, y) => {
      const u = x / S, v = y / S, f = fine[y * S + x], n = blot(u, v);
      return { k: (0.92 + n * 0.16) * (f < 0.04 ? 0.82 : 1), h: clamp(0.5 + (f - 0.5) * 0.5 + (n - 0.5)), r: (f - 0.5) * 0.08, c: clamp((stain(u, v) - 0.55) * 2.5) };
    };
  },
  weave(rand, S) {
    const fade = noise(rand, 4), fine = table(rand, S * S);
    return (x, y) => {
      const over = (x + y) % 2;
      return { k: (over ? 1.02 : 0.97) * (0.95 + fine[y * S + x] * 0.1), h: over, r: 0, c: clamp((fade(x / S, y / S) - 0.5) * 2) };
    };
  },
  /** Cat: rata, sapuan halus, kelupas kecil (c) yang memperlihatkan kayu. */
  paint(rand, S) {
    const stroke = noise(rand, 10), chip = noise(rand, 9), fine = table(rand, S * S);
    return (x, y) => {
      const s = stroke(x / S, y / S / 4), peel = chip(x / S, y / S) > 0.74;
      return { k: 0.93 + s * 0.12 + (fine[y * S + x] - 0.5) * 0.04, h: peel ? 0.2 : 0.7 + s * 0.2, r: peel ? 0.2 : 0, c: peel ? 1 : 0 };
    };
  },
  metal(rand, S) {
    const brush = table(rand, S), rust = noise(rand, 6), fine = table(rand, S * S);
    return (x, y) => {
      const c = clamp((rust(x / S, y / S) - 0.6) * 4);
      return { k: 0.9 + brush[y] * 0.16 + (fine[y * S + x] - 0.5) * 0.08, h: 0.5 + brush[y] * 0.2, r: c * 0.35 + (brush[y] - 0.5) * 0.1, c };
    };
  },
  /** Riak air: gelombang periodik; warna hampir rata, bentuk terbaca dari normal. */
  ripple(rand, S) {
    const n = noise(rand, 6), TAU = Math.PI * 2;
    return (x, y) => {
      const u = x / S, v = y / S, w = (Math.sin(TAU * (u + 3 * v)) + Math.sin(TAU * (2 * u - 5 * v) + 1.7)) / 4 + 0.5;
      return { k: 0.96 + w * 0.07 + (n(u, v) - 0.5) * 0.08, h: w * 0.6 + n(u, v) * 0.4, r: 0, c: clamp((n(v, u) - 0.55) * 2) };
    };
  },
  smooth(rand, S) {
    const n = noise(rand, 4);
    return (x, y) => ({ k: 0.97 + n(x / S, y / S) * 0.06, h: 0.5, r: (n(y / S, x / S) - 0.5) * 0.06, c: 0 });
  },
};
export const PATTERN_NAMES = Object.keys(PATTERNS);

const rgb = (hex) => [hex >> 16 & 255, hex >> 8 & 255, hex & 255];
function data(S, px, colorSpace) {
  const t = new THREE.DataTexture(px, S, S, THREE.RGBAFormat);
  t.wrapS = t.wrapT = THREE.RepeatWrapping;
  t.magFilter = THREE.NearestFilter; // tetap voxel dari dekat
  t.minFilter = THREE.LinearMipmapLinearFilter; // tidak berkerlip dari jauh
  t.generateMipmaps = true;
  t.colorSpace = colorSpace;
  t.needsUpdate = true;
  return t;
}

/** Tiga peta: albedo, normal, ORM (R = AO, G = roughness, B = metalness penuh, diskalakan material.metalness). */
export function bake({ pat, color, alt = color, rough, size = 32, seed, bump = 1 }) {
  const S = size, f = PATTERNS[pat](rng(seed), S), c0 = rgb(color), c1 = rgb(alt);
  const albedo = new Uint8Array(S * S * 4), normal = new Uint8Array(S * S * 4), orm = new Uint8Array(S * S * 4), height = new Float32Array(S * S);
  for (let y = 0; y < S; y++) for (let x = 0; x < S; x++) {
    const { k, h, r, c = 0 } = f(x, y), i = (y * S + x) * 4;
    height[y * S + x] = h;
    for (let n = 0; n < 3; n++) albedo[i + n] = clamp((c0[n] + (c1[n] - c0[n]) * c) * k, 0, 255);
    albedo[i + 3] = 255;
    orm.set([255 * clamp(0.62 + h * 0.5), 255 * clamp(rough + r, 0.04), 255, 255], i);
  }
  const at = (x, y) => height[((y + S) % S) * S + (x + S) % S];
  for (let y = 0; y < S; y++) for (let x = 0; x < S; x++) {
    const dx = (at(x - 1, y) - at(x + 1, y)) * bump, dy = (at(x, y - 1) - at(x, y + 1)) * bump, len = Math.hypot(dx, dy, 1);
    normal.set([127.5 + 127.5 * dx / len, 127.5 + 127.5 * dy / len, 127.5 + 127.5 / len, 255], (y * S + x) * 4);
  }
  return { map: data(S, albedo, THREE.SRGBColorSpace), normalMap: data(S, normal, THREE.NoColorSpace), orm: data(S, orm, THREE.NoColorSpace) };
}

/** Langit kecil sebagai sumber pantulan untuk air, kaca, dan logam saja (bukan scene.environment). */
export function skyEnv() {
  const W = 64, H = 32, px = new Uint8Array(W * H * 4), rand = rng(77), cloud = noise(rand, 8);
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
    const up = y / (H - 1) * 2 - 1, i = (y * W + x) * 4; // baris 0 = bawah
    const base = up < -0.05 ? [52, 58, 40] : up < 0.12 ? [190, 200, 196] : [150 - up * 70, 190 - up * 55, 232 - up * 25];
    const c = up > 0.1 ? clamp((cloud(x / W, y / H) - 0.55) * 2.5) : 0;
    px.set([...base.map((v) => v + (235 - v) * c), 255], i);
  }
  const t = new THREE.DataTexture(px, W, H, THREE.RGBAFormat);
  t.mapping = THREE.EquirectangularReflectionMapping;
  t.colorSpace = THREE.SRGBColorSpace;
  t.magFilter = t.minFilter = THREE.LinearFilter;
  t.needsUpdate = true;
  return t;
}
