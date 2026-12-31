// Stage 05D: rencana dressing per area. Setiap baris: [prop, x, z, ry, opsi]. Koordinat dunia; 'at' = koordinat lokal bangunan.
import * as L from '../layout.js';

const R = Math.PI / 2;
/** Posisi dunia dari koordinat lokal bangunan. */
const at = (id, lx, lz, turn = 0) => { const b = L.BUILDINGS.find((q) => q.id === id), c = Math.cos(b.ry), s = Math.sin(b.ry); return [b.x + lx * c + lz * s, b.z - lx * s + lz * c, b.ry + turn]; };
const item = (name, [x, z, ry = 0], o = {}) => ({ name, x, z, ry, ...o });

/** Halaman: tiap rumah punya kebiasaan berbeda. */
const YARDS = [
  ['rumah-01', ['kayu', 'gerobakDorong', 'kotakSurat', 'bakTanaman', 'sapu', 'keranjang']],
  ['rumah-02', ['jemuran', 'gentong', 'kotakSurat', 'bakTanaman', 'ember', 'kursi']],
  ['rumah-03', ['bangku', 'kayu', 'keranjang', 'gentong', 'bakTanaman', 'kotakSurat']],
  ['rumah-04', ['kayu', 'ember', 'gerobakDorong', 'karung', 'sapu', 'pot']],
  ['rumah-05', ['bakTanaman', 'jemuran', 'kursi', 'ember', 'keranjang', 'pot']],
  ['rumah-06', ['bangku', 'bakTanaman', 'kotakSurat', 'gentong', 'sapu', 'keranjang']],
  ['rumah-07', ['kayu', 'jerami', 'ember', 'bakTanaman', 'kursi', 'gentong']],
];
function yards() {
  return YARDS.flatMap(([id, list]) => {
    const b = L.BUILDINGS.find((q) => q.id === id), hw = b.w / 2, hd = b.d / 2;
    const slots = [[hw + 1.2, 0.8, R], [-hw - 1.2, 0.6, -R], [hw + 1.1, -1.6, R], [-hw - 1.1, -1.8, -R], [-hw + 0.9, hd + 1.6, 0], [hw - 0.8, hd + 1.5, 0]];
    return [
      ...list.map((name, i) => item(name, at(id, ...slots[i]), { v: i + id.charCodeAt(id.length - 1), area: 'halaman' })),
      ...[-1.6, -1.15, 1.15, 1.6].map((x, i) => item('pot', at(id, x, hd + 2.6), { v: i, s: 0.75 + (i % 2) * 0.25, area: 'halaman' })),
    ];
  });
}

const ARI = [
  item('kayu', [-7.9, -4.6, R]), item('gentong', [-7.6, -6.6]), item('ember', [-7.0, -7.1], { v: 1 }), item('sapu', [-6.8, -3.0, R]),
  item('keranjang', [-6.9, -1.6], { v: 1 }), item('bakTanaman', [-5.6, 1.9]), item('bakTanaman', [5.6, 1.9], { v: 2 }),
  item('kursi', [-7.6, 0.4, 0.8]), item('jemuran', [8.4, -0.6, R]), item('gerobakDorong', [8.2, -12, 0.4]),
  item('kotakSurat', [2.3, 5.6]), item('pot', [-2.2, 4.4]), item('pot', [2.2, 4.4], { v: 1 }), item('pot', [-6.6, 1.0], { s: 1.25 }), item('pot', [6.7, 1.2], { v: 1, s: 0.8 }),
  // teras dan depan pagar
  ...[[-5.5, 0.85], [-2.1, 0.75], [2.1, 0.75], [5.5, 0.85]].map(([x, z], i) => item('pot', [x, z, 0], { v: i, s: 0.85, y: 0.3, porch: true })),
  item('keranjang', [-4.6, 0.8, 0.2], { v: 2, y: 0.3, porch: true, s: 0.8 }), item('bakTanaman', [-4.4, 4.45]), item('bakTanaman', [4.4, 4.45], { v: 1 }), item('bakTanaman', [7.6, 4.45], { v: 3 }), item('gentong', [7.4, 1.4]), item('bangku', [7.8, 2.9, -R], { v: 1 }),
].map((p) => ({ ...p, area: 'rumah-ari' }));

/** Warung: depan tetap lapang untuk karakter dan kamera; barang menumpuk di samping dan belakang. */
const WARUNG = [
  ['peti', -4.9, 2.6, 0.2], ['peti', -4.85, 1.85, -0.1, { v: 2 }], ['karung', -4.8, 3.5, 0.4], ['keranjang', -2.5, 3.45, 0.2], ['keranjang', -1.8, 3.55, -0.3, { v: 1 }], ['keranjang', -3.2, 3.4, 0, { v: 3 }],
  ['krat', 4.7, 1.6, R, { v: 1 }], ['kardus', 4.8, 0.6, 0.15, { v: 1 }], ['tong', 4.8, -0.4, 0], ['papanInfo', 4.9, 2.9, -0.5], ['bangku', -4.9, -0.8, -R, { v: 1 }],
  ['kursi', 2.4, 3.55, 0.3], ['tempatSampah', 4.2, 3.6, 0], ['bakTanaman', -4.6, 3.5, 0.15],
  // belakang warung
  ['kardus', -2.6, -3.9, 0.1, { v: 1 }], ['kardus', -1.8, -4.0, -0.3], ['krat', -0.8, -3.9, 0.1], ['krat', 0, -3.95, -0.15, { v: 1 }], ['tong', 1.2, -4.0, 0], ['gerobakDorong', 3.0, -4.4, 0.2, { v: 1 }], ['ember', -3.6, -3.8, 0], ['sapu', 2.0, -3.6, 0], ['kayu', -4.9, -3.0, 0],
  // barang dagangan di lantai depan dan di atas etalase
  ['keranjang', 1.3, 2.6, 0.1, { y: 0.2, porch: true }], ['keranjang', 2.1, 2.65, -0.2, { y: 0.2, porch: true, v: 2 }], ['keranjang', 2.9, 2.6, 0.15, { y: 0.2, porch: true, v: 1 }], ['krat', 3.55, 2.4, 0, { y: 0.2, porch: true, v: 1 }], ['karung', -3.6, 2.6, 0.3, { y: 0.2, porch: true }],
  ['keranjang', -2.7, 1.7, 0, { y: 1.24, porch: true, s: 0.65, stack: true }], ['keranjang', -0.7, 1.7, 0.2, { y: 1.24, porch: true, s: 0.65, v: 2, stack: true }], ['kardus', -1.7, 1.7, 0.1, { y: 1.24, porch: true, s: 0.55, stack: true }],
].map(([name, lx, lz, turn, o]) => item(name, at('warung', lx, lz, turn), { area: 'warung', ...o }));

const PUSAT = [
  item('bangku', [-5.8, 26.6, 2.3], { v: 1 }), item('bangku', [5.8, 17.4, -0.8], { v: 1 }),
  item('tikar', [4.6, 25.6, -0.4]), item('meja', [4.6, 25.6, -0.4], { y: 0.04 }), item('keranjang', [5.9, 26.4], { v: 2 }),
  item('bakTanaman', [-2.2, 27.0]), item('bakTanaman', [2.2, 17.0], { v: 1 }), item('tempatSampah', [8.3, 24.5]), item('tempatSampah', [-8.3, 19.5], { v: 1 }),
  item('papanInfo', [-8.2, 24.6, R]),
  ...[[-3.9, 24.6], [-3.8, 19.3], [3.9, 24.8], [3.9, 19.2], [-1.6, 26.3], [1.8, 17.8]].map(([x, z], i) => item('pot', [x, z, i], { v: i, s: 0.9 + (i % 3) * 0.2 })),
  ...[[-4.2, 18.2], [4.3, 26.1], [-4.4, 25.7], [4.1, 17.6]].map(([x, z], i) => item('batu', [x, z, i * 1.7], { s: 0.7 })),
].map((p) => ({ ...p, area: 'pusat-desa', road: true }));

const JALAN = [
  item('papanArah', [3.5, 36.5, 0], { extra: ['SAWAH >', '< KEBUN'] }),
  item('papanArah', [-8.4, 11.2, 0.6], { extra: ['< BALAI DESA', 'WARUNG >'] }),
  item('papanArah', [10.8, 19.6, -0.4], { extra: ['SUNGAI >', '< MUSHOLA'] }),
  item('bangku', [-2.9, 36, R]), item('bangku', [-2.9, 47, R], { v: 1 }), item('bangku', [-19, 25.3, 0], { v: 1 }), item('bangku', [18, 24.2, Math.PI], { v: 1 }),
  item('tempatSampah', [-2.8, 37.6]), item('tempatSampah', [2.8, 46.6], { v: 1 }), item('tempatSampah', [-20.8, 26.2]), item('tempatSampah', [14, 7.0], { v: 1 }),
  item('karung', [-12.9, 7.4, 0.3]), item('gerobakDorong', [15, 5.4, 0.1], { v: 1 }), item('peti', [33.5, 24.4, 0.4], { v: 1 }), item('keranjang', [-24.8, -8.2]),
  item('kayu', [3.4, 41, 0]), item('gentong', [-3.0, 56.6]),
].map((p) => ({ ...p, area: 'jalan' }));

const RONDA = [
  ['bangku', -3.6, 0.6, R, { v: 1 }], ['kayu', 3.5, -0.8, 0], ['tong', 3.4, 1.0, 0], ['ember', 3.3, 1.9, 0], ['tikar', -1.5, 3.6, 0.1, { v: 1 }],
  ['tempatSampah', 3.4, -2.2, 0], ['papanInfo', -3.6, -1.8, R], ['kursi', 1.9, 3.3, -0.5], ['sapu', -2.9, -2.4, 0], ['peti', 0.8, -2.8, 0.3, { v: 2 }],
].map(([name, lx, lz, turn, o]) => item(name, at('pos-ronda', lx, lz, turn), { area: 'pos-ronda', ...o }));

const SAWAH = [
  item('jerami', [33, 37, R], { v: 2 }), item('jerami', [33.2, 41.5, 1.3], { v: 1 }), item('jerami', [32.8, 49, R], { v: 0 }), item('jerami', [15, 57.3, 0], { v: 2 }), item('jerami', [27, 33, 0.1], { v: 1 }),
  item('alatTani', [33, 45, -R]), item('alatTani', [17, 33, 0]), item('gerobakDorong', [20, 57.2, 0.2], { v: 1 }),
  ...[[12.6, 37], [12.6, 38], [12.5, 49], [18, 56.8], [18.8, 57.1], [24, 56.8], [33, 53], [33.6, 52.2], [23, 33.4]].map(([x, z], i) => item('keranjang', [x, z, i * 0.9], { v: i })),
  item('karung', [25.2, 57.0, 0.2]), item('karung', [26.0, 56.8, -0.4]), item('karung', [26.6, 57.3, 0.9]), item('tikar', [30, 57.6, 0.1], { v: 1 }),
  item('meja', [9, 46, R]), item('kursi', [8.9, 47.2, 2.6]), item('ember', [8.8, 44.6]), item('batu', [34, 56, 1]),
  // kebun
  item('alatTani', [-13.4, 44, R]), item('keranjang', [-13, 46], { v: 2 }), item('gerobakDorong', [-13.6, 40.5, R]), item('ember', [-21.8, 50.8]), item('keranjang', [-21.6, 53.2], { v: 1 }), item('jerami', [-36, 57, 0.2], { v: 1 }),
].map((p) => ({ ...p, area: 'sawah' }));

const LUMBUNG = [
  ['karung', 3.7, 0.8, 0.2], ['karung', 3.8, 1.6, -0.3], ['karung', 3.75, 0, 0.6], ['jerami', -4.0, 0.5, R, { v: 2 }], ['jerami', -4.1, -1.8, R, { v: 1 }],
  ['peti', 3.9, -1.2, 0.1, { v: 0 }], ['peti', 3.85, -2.0, -0.2, { v: 2 }], ['keranjang', -2.8, 3.4, 0, { v: 3 }], ['alatTani', 2.6, -3.3, Math.PI], ['gerobakDorong', -0.5, -3.5, 0.15],
].map(([name, lx, lz, turn, o]) => item(name, at('lumbung', lx, lz, turn), { area: 'lumbung', ...o }));

const PUBLIK = [
  ...[['balai-desa', 'bangku', -4.5, 5.6, Math.PI, 1], ['balai-desa', 'bakTanaman', -6.8, 3, R], ['balai-desa', 'bakTanaman', 6.8, 3, R], ['balai-desa', 'tempatSampah', 6.9, 1, 0], ['balai-desa', 'papanInfo', 4.2, 5.8, 0],
    ['mushola', 'gentong', 4.4, 2.6, 0], ['mushola', 'sandal', 1.5, 4.6, 0], ['mushola', 'bakTanaman', -4.3, 2.4, R], ['mushola', 'sapu', 4.2, -1, 0], ['mushola', 'bangku', -4.4, -1, -R, 1],
    ['sumur', 'ember', 2.6, 0.6, 0], ['sumur', 'ember', 2.9, 1.3, 0.4], ['sumur', 'bangku', -3.0, 0, -R, 1], ['sumur', 'keranjang', 2.5, -1.4, 0, 2]].map(([id, name, lx, lz, turn, v]) => item(name, at(id, lx, lz, turn), { v: v ?? 0 })),
].map((p) => ({ ...p, area: 'area-publik' }));

/** Tepi sungai dan sekitar jembatan. */
function river() {
  const out = [];
  for (let z = -36, i = 0; z < 58; z += 3.4, i++) for (const s of [-1, 1]) {
    if (Math.abs(z - L.BRIDGE.z) < 3 || (i + (s > 0 ? 1 : 0)) % 3 === 0) continue;
    out.push(item(i % 5 === 2 ? 'tunggul' : 'batu', [L.riverX(z) + s * (4.1 + ((i * 7) % 5) * 0.22), z + s * 0.6, i * 1.3 + s], { s: i % 5 === 2 ? 0.55 : 0.8 + ((i * 3) % 4) * 0.25, water: true }));
  }
  for (const [x, z] of [[35, 19.4], [34.6, 25], [51, 19.2], [51.4, 24.8], [33.4, 18.6], [52.6, 25.6]]) out.push(item('batu', [x, z, x], { s: 1.1 }));
  out.push(item('keranjang', [34.2, 24.2, 0.3], { v: 1 }), item('ember', [35, 25.8]), item('bangku', [34, 27.6, 1.9], { v: 1 }));
  return out.map((p) => ({ ...p, area: 'sungai' }));
}

const HUTAN = [
  ...[[-30, -38], [-21, -45], [-8, -31.5], [1, -48], [-17, -51], [8, -41], [-36, -48], [-2, -34], [16, -50], [-26, -33], [-6, -43], [-19, -36]].map(([x, z], i) => item('tunggul', [x, z, i * 2.1], { s: 0.8 + (i % 3) * 0.2 })),
  ...[[-16, -31], [-9.6, -40], [-15, -44], [-6.5, -49], [-1, -55], [-24, -41], [-33, -33], [4, -37], [11, -46], [-44, -46], [-12, -55], [-29, -52]].map(([x, z], i) => item('batu', [x, z, i], { s: 1.2 + (i % 4) * 0.45 })),
].map((p) => ({ ...p, area: 'hutan' }));

export const PLAN = () => [...yards(), ...ARI, ...WARUNG, ...PUSAT, ...JALAN, ...RONDA, ...SAWAH, ...LUMBUNG, ...PUBLIK, ...river(), ...HUTAN];

// ---------- detail kecil berulang (InstancedMesh) ----------
/** Saluran irigasi di sela petak sawah. */
export const IRRIGATION = [{ x0: 21.2, x1: 21.8, z0: 35, z1: 53 }, { x0: 13, x1: 21, z0: 43.2, z1: 43.8 }, { x0: 22, x1: 31, z0: 43.2, z1: 43.8 }];
/** Daerah hutan yang dibuat lebih rapat: [x, z, radius]. */
export const THICKETS = [[-28, -40, 7], [-20, -50, 8], [-6, -33, 5], [3, -46, 7], [-37, -50, 7], [14, -47, 6], [-50, -26, 6], [-49, 12, 7], [-50, 48, 6], [36, 45, 3], [-8, -51, 5]];
