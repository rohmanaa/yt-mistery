// Satu sumber koordinat EP02: desa (semua waktu dan keadaan) serta interior rumah.
// 1 unit = 1 m. +x = timur, +z = selatan (arah jalan utama). Rumah keluarga di titik asal menghadap +z.
export const HOUSE = {
  w: 12, d: 10, h: 4.2, floor: 0.3,              // dinding luar: x -6..6, z -10..0
  door: { x: 0, w: 1.8, h: 2.8 },                // pintu depan (z = 0)
  frontWindows: [-3.6, 3.6],
  backWindow: { x: 2.6, y: 2.0, w: 2.4, h: 1.8 }, // jendela terlarang (z = -10), y = titik tengah
  hiddenDoor: { z: -7.8, w: 1.1, h: 1.7 },        // pintu kecil ke ruang bawah tanah (x = -6)
};
export const BOUNDS = { x0: -58, x1: 62, z0: -58, z1: 74 };
export const GATE_Z = 52;
export const MAIN_ROAD_Z = 64;
export const CAR = { x: 5.2, z: 59.5 };
export const BRIDGE = { x0: 36, x1: 50, z: 22 };
export const FALL_Z = -44;
/** Sosok warga berdiri diam menghadap rumah (dipakai dari babak 2). */
export const WATCH_SPOTS = [[-6, 9], [-3, 11], [0, 9], [3.5, 11.5], [6.5, 9.5]];
/** Tempat penduduk/sesepuh untuk adegan nanti (belum ada model warga). */
export const VILLAGER_SPOTS = { sesepuh: [3.5, 27], warung: [-11.5, 19], ronda: [16, 20.5], sumur: [21, 25.5], alunAlun: [-4, 17], sawah: [11, 44] };

const R = Math.PI / 2;
/** Bangunan: kind menentukan pembangun; w x d = tapak; ry = arah hadap (0 = selatan). */
export const BUILDINGS = [
  { id: 'warung', kind: 'warung', x: -16, z: 20, w: 8, d: 6, ry: R },
  { id: 'rumah-01', kind: 'house', x: -30, z: 6, w: 8, d: 6, ry: R, roof: 'gable', tone: 0 },
  { id: 'rumah-02', kind: 'house', x: -17, z: -6, w: 7, d: 6, ry: -R + 0.1, roof: 'hip', tone: 1 },
  { id: 'rumah-03', kind: 'house', x: -32, z: 20, w: 9, d: 7, ry: 0.12, roof: 'hip', tone: 2 },
  { id: 'rumah-04', kind: 'house', x: -28, z: 39, w: 7, d: 6, ry: Math.PI - 0.1, roof: 'gable', tone: 1 },
  { id: 'rumah-05', kind: 'house', x: -15, z: 35, w: 6, d: 5, ry: Math.PI, roof: 'gable', tone: 0 },
  { id: 'rumah-06', kind: 'house', x: 20, z: 1, w: 7, d: 6, ry: -0.1, roof: 'gable', tone: 2 },
  { id: 'rumah-07', kind: 'house', x: 30, z: 3, w: 8, d: 6, ry: 0.08, roof: 'hip', tone: 0 },
  { id: 'pos-ronda', kind: 'ronda', x: 16, z: 16, w: 5, d: 4, ry: 0 },
  { id: 'sumur', kind: 'well', x: 22, z: 28, w: 4, d: 4, ry: 0 },
  { id: 'balai-desa', kind: 'balai', x: -32, z: -18, w: 12, d: 8, ry: 0 },
  { id: 'mushola', kind: 'mushola', x: 29, z: -14, w: 7, d: 7, ry: -R },
  { id: 'lumbung', kind: 'barn', x: 30, z: 29, w: 6, d: 5, ry: Math.PI },
  { id: 'punden', kind: 'punden', x: 27, z: -37, w: 8, d: 7, ry: 0 },
  { id: 'rumah-terbengkalai', kind: 'abandoned', x: -45, z: 30, w: 8, d: 7, ry: R },
  { id: 'bukit-pandang', kind: 'viewpoint', x: -41, z: -36, w: 5, d: 5, ry: 0.0 },
];

/** Jalan: titik-titik [x, z]; semua saling tersambung. */
export const ROADS = [
  { id: 'jalan-gerbang', type: 'stone', w: 4, pts: [[0, 64], [0, 30]] },
  { id: 'jalan-rumah-ari', type: 'stone', w: 3, pts: [[0, 14], [0, 4.2]] },
  { id: 'gang-warung', type: 'stone', w: 3, pts: [[-9, 22], [-11, 22], [-12, 27], [-22, 28], [-36, 30], [-39, 30]] },
  { id: 'gang-barat', type: 'dirt', w: 3, pts: [[-8, 14], [-13, 10], [-23, 9], [-23, -2], [-24, -10], [-32, -11]] },
  { id: 'gang-rumah-03', type: 'dirt', w: 2, pts: [[-32, 25], [-31, 29]] },
  { id: 'gang-rumah-04', type: 'dirt', w: 2, pts: [[-28, 29], [-28, 34]] },
  { id: 'gang-rumah-05', type: 'dirt', w: 2, pts: [[-15, 28], [-15, 31]] },
  { id: 'gang-rumah-01', type: 'dirt', w: 2, pts: [[-23, 6], [-26, 6]] },
  { id: 'gang-rumah-02', type: 'dirt', w: 2, pts: [[-23, -6], [-21.7, -6]] },
  { id: 'jalur-makam', type: 'dirt', w: 2, pts: [[-23, -2], [-36, -3], [-43, -5]] },
  { id: 'jalur-bukit', type: 'dirt', w: 2, pts: [[-32, -11], [-40, -12], [-42, -18], [-42, -26], [-41, -32.3]] },
  { id: 'jalur-hutan-alternatif', type: 'dirt', w: 2, pts: [[-41, -26], [-28, -29], [-14, -28], [-12, -18], [-18, -13], [-24, -10]] },
  { id: 'jalan-jembatan', type: 'stone', w: 3, pts: [[9, 22], [36, 22], [50, 22], [58, 22]] },
  { id: 'gang-ronda', type: 'dirt', w: 2, pts: [[16, 19], [16, 22]] },
  { id: 'gang-timur', type: 'dirt', w: 3, pts: [[9, 14], [11, 9], [20, 8], [31, 9]] },
  { id: 'gang-rumah-06', type: 'dirt', w: 2, pts: [[20, 8], [20, 5.4]] },
  { id: 'gang-rumah-07', type: 'dirt', w: 2, pts: [[30, 9], [30, 7.6]] },
  { id: 'jalur-punden', type: 'stone', w: 2, pts: [[11, 9], [13, -6], [17, -22], [22, -28], [27, -29], [27, -32.3]] },
  { id: 'gang-mushola', type: 'stone', w: 2, pts: [[15, -14], [24.4, -14]] },
  { id: 'gang-sumur', type: 'dirt', w: 2, pts: [[22, 22], [22, 25]] },
  { id: 'gang-lumbung', type: 'dirt', w: 2, pts: [[30, 22], [30, 25.4]] },
  { id: 'pematang-sawah', type: 'dirt', w: 2, pts: [[10, 30], [11, 34], [11, 55], [32, 55]] },
  { id: 'gang-kebun', type: 'dirt', w: 2, pts: [[0, 43], [-5, 43]] },
  { id: 'gang-kebun-warga', type: 'dirt', w: 2, pts: [[0, 55], [-20, 55], [-24, 52]] },
  { id: 'jalur-hutan', type: 'dirt', w: 2, pts: [[-14, -28], [-8, -36], [-12, -46], [-4, -52]] },
];

export const PLAZA = { x0: -9, x1: 9, z0: 13, z1: 31 };
export const PADDIES = [[13, 35, 21, 43], [22, 35, 31, 43], [13, 44, 21, 53], [22, 44, 31, 53]]; // [x0,z0,x1,z1]
export const GARDENS = [[-12, 37, -5, 50], [-34, 49, -23, 60]];

/** Semua lokasi bisa dipanggil lewat id. access = titik di jalan; from/look = kamera pratinjau (y relatif tanah). */
const L = (id, no, name, x, z, access, from, look, fov = 46) => ({ id, no, name, x, z, access, from, look, fov });
export const LOCATIONS = [
  L('pusat-desa', 1, 'Pusat Desa (Alun-alun)', 0, 22, [0, 30], [13, 7, 38], [0, 2, 20]),
  L('warung-bu-sari', 2, 'Warung Bu Sari', -16, 20, [-11, 22], [-6, 3, 25], [-15, 1.8, 19.5], 42),
  L('rumah-ari', 3, 'Rumah Keluarga Ari', 0, -5, [0, 4], [9, 4, 13], [0, 2.2, -3], 42),
  L('permukiman', 4, 'Permukiman Penduduk', -26, 12, [-23, 9], [-7, 11, 3], [-27, 1, 17], 52),
  L('pos-ronda', 5, 'Pos Ronda', 16, 16, [16, 21], [19.5, 2.8, 23.5], [15, 1.8, 16], 46),
  L('sumur-desa', 6, 'Sumur Desa', 22, 28, [22, 25], [17, 3.5, 23], [22, 1.2, 28], 44),
  L('sawah-kebun', 7, 'Sawah & Kebun', 22, 44, [11, 44], [6, 8, 31], [24, 0, 46], 52),
  L('punden', 8, 'Punden / Rumah Tua', 27, -37, [27, -33], [20, 4, -24], [27, 2, -37], 46),
  L('hutan-desa', 9, 'Hutan Desa', -10, -40, [-14, -28], [-15, 3, -24], [-9, 2, -40], 56),
  L('sungai-air-terjun', 10, 'Sungai & Air Terjun', 41, -20, [50, 22], [43.5, 11, -17], [45, 3, -44], 52),
  L('gerbang-desa', 11, 'Gerbang Masuk Desa', 0, 52, [0, 52], [-2.5, 3, 63], [0, 3, 46], 48),
  L('rumah-terbengkalai', 12, 'Rumah Terbengkalai', -45, 30, [-39, 30], [-33, 4, 37], [-45, 2, 30], 46),
  L('balai-desa', 13, 'Balai Desa', -32, -18, [-32, -11], [-22, 6, -3], [-32, 2, -18]),
  L('mushola', 14, 'Mushola Kecil', 29, -14, [25, -14], [18, 5, -7], [29, 2, -14]),
  L('jembatan-kayu', 15, 'Jembatan Kayu', 43, 22, [36, 22], [34, 5, 33], [44, -1, 22]),
  L('lumbung', 16, 'Gudang Lumbung', 30, 29, [30, 26], [24, 5, 21], [30, 2, 29]),
  L('kebun-warga', 17, 'Kebun Warga', -28, 54, [-24, 52], [-17, 7, 45], [-29, 0, 55]),
  L('jalur-hutan', 18, 'Jalur Hutan Alternatif', -22, -28, [-14, -28], [-13, 4, -26], [-32, 1, -30], 55),
  L('pemakaman-lama', 19, 'Pemakaman Lama', -46, -5, [-43, -5], [-39.5, 5.5, 1.5], [-46, 0, -7]),
  L('bukit-pandang', 20, 'Bukit Pandang', -41, -36, [-41, -33], [-32, 6, -24], [-41, 2, -36]),
];
export const getLocation = (id) => LOCATIONS.find((l) => l.id === id) ?? null;

// ---------- elevasi: satu fungsi untuk terrain, bangunan, props, dan jalur kamera ----------
export const riverX = (z) => 43 + 3 * Math.sin((z - 22) / 15 + 0.0);
const segDist = (px, pz, [ax, az], [bx, bz]) => {
  const dx = bx - ax, dz = bz - az, t = Math.max(0, Math.min(1, ((px - ax) * dx + (pz - az) * dz) / (dx * dx + dz * dz || 1)));
  return Math.hypot(px - ax - dx * t, pz - az - dz * t);
};
export const roadAt = (x, z) => ROADS.find((r) => r.pts.slice(1).some((p, i) => segDist(x, z, r.pts[i], p) <= r.w / 2)) ?? null;

export const BASE = -2.3; // permukiman (±0 pada peta); pusat +1, rumah Ari +2, sawah -1, punden +6
const PADS = [ // [x0, z0, x1, z1, tinggi, meter transisi per meter beda tinggi]
  [-10, 13, 10, 31, BASE + 1, 4],
  [-10, -19, 10, 5, -0.3, 4],
  [13, 35, 31, 53, BASE - 1, 3],
  [20, -44, 34, -31, BASE + 6, 2],
  [-45, -40, -37, -32, BASE + 5, 2],
];
function rawHeight(x, z) {
  let h = BASE;
  for (const [x0, z0, x1, z1, top, k] of PADS) {
    const d = Math.hypot(Math.max(x0 - x, 0, x - x1), Math.max(z0 - z, 0, z - z1));
    const t = Math.max(0, 1 - d / (Math.abs(top - BASE) * k));
    if (t > 0) h = h + (top - h) * t;
  }
  return Math.round(h * 4) / 4 + (BASE - Math.round(BASE * 4) / 4);
}
/** Setengah diagonal tapak setelah diputar (AABB). */
export const aabb = ({ x, z, w, d, ry }) => {
  const c = Math.abs(Math.cos(ry)), s = Math.abs(Math.sin(ry)), hw = (w * c + d * s) / 2, hd = (w * s + d * c) / 2;
  return { x0: x - hw, x1: x + hw, z0: z - hd, z1: z + hd };
};
export const baseY = (b) => rawHeight(b.x, b.z);
export function isRiver(x, z) { return Math.abs(x - riverX(z)) < 3.2; }
export function waterY(z) { return z < FALL_Z ? 1.0 : BASE - 1.7; }
export function groundY(x, z) {
  const rx = Math.abs(x - riverX(z));
  if (z < FALL_Z && x > 33 && x < 56) return rx < 3.2 ? 0.45 : 1.45 + (rx > 5 ? 1 : 0); // tebing hulu
  if (rx < 3.2) return BASE - 2.5;
  if (x >= -6.5 && x <= 6.5 && z >= -10.5 && z <= 2.8) return -0.3;
  for (const b of BUILDINGS) {
    const a = aabb(b);
    if (x >= a.x0 - 1 && x <= a.x1 + 1 && z >= a.z0 - 1 && z <= a.z1 + 1) return baseY(b);
  }
  const h = rawHeight(x, z);
  return rx < 4.5 ? Math.min(h, BASE - 0.5) : h;
}
/** Tinggi yang dipijak karakter/kamera (jembatan menutupi sungai). */
export const walkY = (x, z) => (x >= BRIDGE.x0 && x <= BRIDGE.x1 && Math.abs(z - BRIDGE.z) <= 1.5 ? BASE : groundY(x, z));
/** Titik jalur sepanjang satu jalan, tiap ~1 m: [x, y, z]. */
export function roadPath(id, eye = 0) {
  const r = ROADS.find((q) => q.id === id);
  return r.pts.slice(1).flatMap((b, i) => {
    const a = r.pts[i], n = Math.ceil(Math.hypot(b[0] - a[0], b[1] - a[1]));
    return Array.from({ length: n + (i === r.pts.length - 2 ? 1 : 0) }, (_, k) => {
      const x = a[0] + (b[0] - a[0]) * k / n, z = a[1] + (b[1] - a[1]) * k / n;
      return [x, walkY(x, z) + eye, z];
    });
  });
}

// ---------- kamera detail: samping/belakang rumah dan interior warung ----------
/** Posisi dunia dari koordinat lokal bangunan (depan = +z lokal), y relatif tanah. */
const around = (b, [lx, ly, lz]) => [b.x + lx * Math.cos(b.ry) + lz * Math.sin(b.ry), baseY(b) + ly, b.z - lx * Math.sin(b.ry) + lz * Math.cos(b.ry)];
const shotOf = (id, buildingId, from, look, fov = 50) => { const b = BUILDINGS.find((q) => q.id === buildingId); return { id, from: around(b, from), look: around(b, look), fov }; };
export const DETAIL_SHOTS = [
  shotOf('rumah-03-depan', 'rumah-03', [2.5, 2.4, 9], [0, 1.9, 0]),
  shotOf('rumah-03-samping', 'rumah-03', [10, 2.8, 1.5], [0, 1.9, 0]),
  shotOf('rumah-03-belakang', 'rumah-03', [-3.5, 2.6, -8.5], [0, 1.8, 0]),
  { id: 'rumah-ari-interior', from: [4.6, 2.5, -0.9], look: [-2, 1.4, -7.5], fov: 62 },
  shotOf('warung-interior', 'warung', [1.6, 2.1, 4.6], [-0.6, 1.4, -2.5], 58),
];
