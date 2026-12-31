// Pemetaan emosi -> simbol VFX per tingkat intensitas (1-7). Murni data + logika; tidak menyentuh Three.js.
import { KINDS } from './vfxSymbols.js';

export const MODES = ['expressive', 'horror'];
/** Batas simbol aktif bersamaan. Mode horor lebih sedikit agar tidak meriuh. */
export const LIMIT = { expressive: 6, horror: 3 };

/**
 * Titik lampiran di ruang lokal kepala (satuan voxel, sebelum skala kepala).
 * Kepala ~2,5 lebar, sisi depan z ~1,2, tengkorak naik sampai y ~2,6.
 * Perkiraan dari geometri kepala; posisi sebenarnya diperiksa visual lewat "Titik lampiran" di acting.html.
 * Tidak ada titik di area mata atau mulut.
 */
export const ANCHORS = {
  above: [0, 4.1, 0],
  forehead: [0, 2.9, 1.3],
  beside_l: [2.3, 2.3, 0],
  beside_r: [-2.3, 2.3, 0],
  cheek_l: [1.2, 0.9, 1.35],
  cheek_r: [-1.2, 0.9, 1.35],
};

export const EMOTIONS_VFX = ['anger', 'surprise', 'fear', 'happiness'];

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
};

/** Pasangan simbol yang tidak boleh tampil bersamaan; yang prioritasnya lebih rendah dibuang. */
export const CONFLICTS = [
  ['flame', 'blue'],
  ['blush', 'blue'],
  ['heart', 'dark'],
  ['star', 'dark'],
  ['sparkle', 'dark'],
  ['starburst', 'dark'],
];

/**
 * Menghitung simbol yang harus tampil untuk daftar permintaan emosi.
 * requests: [{ emotion, level }]; emosi campuran (mis. takut + kaget) digabung, kekuatan = tingkat tertinggi / 7.
 * Mengembalikan Map jenis simbol -> kekuatan (0..1).
 */
export function resolveVfx(requests = [], { mode = 'expressive', only = null, max = LIMIT[mode] } = {}) {
  if (!MODES.includes(mode)) throw new Error('mode tidak dikenal: ' + mode);
  const found = new Map();
  for (const { emotion, level } of requests) {
    const row = LEVELS[emotion];
    const n = Math.min(7, Math.max(0, Math.round(level)));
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
