// Pemetaan emosi -> simbol VFX per tingkat intensitas (1-7). Murni data + logika; tidak menyentuh Three.js.
import { KINDS } from './vfxSymbols.js';

export const MODES = ['expressive', 'horror'];
/** Batas simbol aktif bersamaan. Mode horor lebih sedikit agar tidak meriuh. */
export const LIMIT = { expressive: 6, horror: 3 };

/**
 * Titik lampiran cadangan di ruang lokal kepala (satuan voxel). Dipakai bila kepala tidak bisa diukur.
 * Nilai asli dihitung ulang per karakter dengan anchorsFor() di CharacterVfx.js.
 * Tidak ada titik di area mata atau mulut.
 */
export const ANCHORS = {
  above: [0, 4.1, 0],
  forehead: [0, 2.9, 1.3],
  beside_l: [2.3, 2.3, 0],
  beside_r: [-2.3, 2.3, 0],
  cheek_l: [1.2, 0.9, 1.35],
  cheek_r: [-1.2, 0.9, 1.35],
  tear_l: [1.5, 1.7, 1.35],
  tear_r: [-1.5, 1.7, 1.35],
};

export const EMOTIONS_VFX = ['anger', 'surprise', 'fear', 'happiness', 'sadness', 'sleepy', 'thinking', 'embarrassed'];

/** LEVELS[emosi][n-1] = daftar simbol pada tingkat n (kumulatif, tingkat 1-2 tanpa simbol). */
export const LEVELS = {
  anger: [
    [], [], [],
    ['vein'],
    ['vein', 'smoke'],
    ['vein', 'smoke', 'flame', 'heat'],
    ['vein', 'smoke', 'flame', 'heat', 'steam', 'shock'],
  ],
  surprise: [
    [], [],
    ['exclaim'],
    ['exclaim', 'shock'],
    ['exclaim', 'shock', 'ring'],
    ['exclaim', 'shock', 'ring', 'starburst'],
    ['exclaim', 'shock', 'ring', 'starburst', 'question'],
  ],
  fear: [
    [], [],
    ['sweat'],
    ['sweat', 'tremble'],
    ['sweat', 'tremble', 'blue'],
    ['sweat', 'tremble', 'blue', 'shock'],
    ['sweat', 'tremble', 'blue', 'shock', 'dark'],
  ],
  happiness: [
    [], [],
    ['sparkle'],
    ['sparkle', 'star'],
    ['sparkle', 'star', 'blush'],
    ['sparkle', 'star', 'blush', 'heart'],
    ['sparkle', 'star', 'blush', 'heart', 'starburst'],
  ],
  sadness: [
    [], [],
    ['tear'],
    ['tear', 'blue'],
    ['tear', 'blue', 'dark'],
    ['tear', 'blue', 'dark'],
    ['tear', 'blue', 'dark', 'sweat'],
  ],
  sleepy: [
    [], [],
    ['zed'],
    ['zed'],
    ['zed'],
    ['zed', 'dark', 'bubble'],
    ['zed', 'dark', 'bubble'],
  ],
  thinking: [
    [], [],
    ['bubble'],
    ['bubble', 'question'],
    ['bubble', 'question'],
    ['bubble', 'question', 'sparkle'],
    ['bubble', 'question', 'sparkle', 'star'],
  ],
  embarrassed: [
    [], [],
    ['blush'],
    ['blush', 'sweat'],
    ['blush', 'sweat', 'heart'],
    ['blush', 'sweat', 'heart', 'steam'],
    ['blush', 'sweat', 'heart', 'steam'],
  ],
};

/** Pasangan simbol yang tidak boleh tampil bersamaan; yang prioritasnya lebih rendah dibuang. */
export const CONFLICTS = [
  ['flame', 'blue'],
  ['blush', 'blue'],
  ['heart', 'dark'],
  ['star', 'dark'],
  ['sparkle', 'dark'],
  ['starburst', 'dark'],
  ['heart', 'tear'],
];

/**
 * Penyetelan intensitas per kepribadian (pengali tingkat). Ari menahan reaksi takut, Lina lebih ekspresif,
 * Ayah lebih terkendali, Ibu hangat dan tidak teatrikal. Nilai awal; perlu penilaian pemilik.
 */
export const PERSONALITY_VFX = {
  ari: { fear: 0.85, surprise: 1.0, anger: 0.9, happiness: 1.0, sadness: 0.9, embarrassed: 0.9 },
  lina: { fear: 1.15, surprise: 1.15, anger: 1.0, happiness: 1.2, sadness: 1.1, embarrassed: 1.15 },
  father: { fear: 0.7, surprise: 0.85, anger: 1.1, happiness: 0.8, sadness: 0.8, embarrassed: 0.7 },
  mother: { fear: 0.9, surprise: 0.95, anger: 0.8, happiness: 1.05, sadness: 1.0, embarrassed: 0.9 },
};

/** Tingkat efektif setelah penyesuaian kepribadian; tetap dalam 0..7. */
export function scaleLevel(emotion, level, character = null) {
  const k = PERSONALITY_VFX[character]?.[emotion] ?? 1;
  return Math.min(7, Math.max(0, Math.round(level * k)));
}

/**
 * Menghitung simbol yang harus tampil untuk daftar permintaan emosi.
 * requests: [{ emotion, level }]; emosi campuran digabung, kekuatan = tingkat tertinggi / 7.
 * Mengembalikan Map jenis simbol -> kekuatan (0..1).
 */
export function resolveVfx(requests = [], { mode = 'expressive', only = null, max = LIMIT[mode], character = null } = {}) {
  if (!MODES.includes(mode)) throw new Error('mode tidak dikenal: ' + mode);
  const found = new Map();
  for (const { emotion, level } of requests) {
    const row = LEVELS[emotion];
    const n = scaleLevel(emotion, level, character);
    if (!row || !n) continue;
    for (const kind of row[n - 1]) found.set(kind, Math.max(found.get(kind) ?? 0, n / 7));
  }
  for (const kind of [...found.keys()]) {
    if (only && !only.has(kind)) found.delete(kind);
    else if (mode === 'horror' && !KINDS[kind].horror) found.delete(kind);
  }
  const ranked = [...found.keys()].sort((a, b) => KINDS[b].prio - KINDS[a].prio || (a < b ? -1 : 1));
  const kept = new Set();
  for (const kind of ranked) {
    if (kept.size >= max) break;
    const clash = CONFLICTS.some(([p, q]) => (p === kind && kept.has(q)) || (q === kind && kept.has(p)));
    if (!clash) kept.add(kind);
  }
  return new Map([...kept].map((kind) => [kind, found.get(kind)]));
}
