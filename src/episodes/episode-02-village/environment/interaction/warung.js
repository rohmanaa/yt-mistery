// Interaksi warung Bu Sari (Stage 05E fase 4). Warung tidak punya pintu: fasadnya terbuka dengan kanopi,
// jadi tidak ada pivot yang bisa dibuka. Interaksi hanya berupa titik dengan posisi dari koordinat lokal warung.
// Konvensi rotasi sama dengan lighting/practicals.js dan buildings.js (kit di (x, z) dengan rotasi ry).
import * as THREE from 'three';

export const WARUNG = { id: 'warung-bu-sari', x: -16, z: 20, ry: Math.PI / 2, w: 8, d: 6 };

/** Koordinat lokal warung (lx, ly, lz) -> dunia. Sama dengan `at()` di lighting/practicals.js. */
export function localToWorld(lx, ly, lz, o = WARUNG) {
  const c = Math.cos(o.ry), s = Math.sin(o.ry);
  return new THREE.Vector3(o.x + lx * c + lz * s, ly, o.z - lx * s + lz * c);
}

/** Yaw dunia (konvensi registry: arah = (sin yaw, cos yaw)) untuk arah lokal (dx, dz). */
export function localHeading(dx, dz, o = WARUNG) {
  const c = Math.cos(o.ry), s = Math.sin(o.ry);
  return Math.atan2(dx * c + dz * s, -dx * s + dz * c);
}

/**
 * Titik interaksi. at: posisi objek (lokal, ketinggian di dalam); stand: titik berdiri di lantai (lokal);
 * face: arah yang dihadapi karakter saat memakai objek (lokal). Ketinggian at[1] dipakai untuk jangkauan.
 */
export const WARUNG_POINTS = [
  { id: 'warung.etalase', type: 'shelf', at: [-1.7, 1.2, 1.7], stand: [-1.7, 0, 2.6], face: [0, -1], animHook: 'shelf.inspect', collision: 'prop' },
  { id: 'warung.rak-belakang', type: 'shelf', at: [-2.3, 1.2, -2.55], stand: [-2.3, 0, -1.7], face: [0, -1], animHook: 'shelf.inspect', collision: 'prop' },
  { id: 'warung.meja-kasir', type: 'table', at: [2.4, 0.8, 4.0], stand: [2.4, 0, 5.2], face: [0, -1], animHook: 'table.use', collision: 'prop' },
  { id: 'warung.kursi-1', type: 'seat', at: [1.4, 0.45, 4.0], stand: [1.4, 0, 4.0], face: [1, 0], animHook: 'seat.sit', collision: 'seat' },
  { id: 'warung.kursi-2', type: 'seat', at: [3.4, 0.45, 4.0], stand: [3.4, 0, 4.0], face: [-1, 0], animHook: 'seat.sit', collision: 'seat' },
  { id: 'warung.bangku', type: 'seat', at: [-4.6, 0.45, 1.2], stand: [-4.6, 0, 1.2], face: [1, 0], animHook: 'seat.sit', collision: 'seat' },
  { id: 'warung.barang-tong', type: 'pickup', at: [3.3, 0.9, 0.4], stand: [2.1, 0, 0.4], face: [1, 0], animHook: 'pickup.take', collision: 'prop' },
  { id: 'warung.karung', type: 'pickup', at: [-3.3, 0.5, -0.4], stand: [-2.2, 0, -0.4], face: [-1, 0], animHook: 'pickup.take', collision: 'prop' },
  { id: 'warung.peti-letak', type: 'place', at: [3.2, 0.6, -0.8], stand: [2.1, 0, -0.8], face: [1, 0], animHook: 'place.put', collision: 'prop' },
];

/** Daftarkan titik warung ke registry. Mengembalikan daftar { def, item, standPos, yaw }. */
export function registerWarung(registry, { reach = 1.6, tolerance = Math.PI / 2.5, o = WARUNG } = {}) {
  return WARUNG_POINTS.map((p) => {
    const position = localToWorld(...p.at, o);
    const standPos = localToWorld(p.stand[0], 0, p.stand[2], o);
    const yaw = localHeading(...p.face, o);
    const item = registry.register({ id: p.id, type: p.type, position, yaw, reach, requiredYaw: yaw, tolerance, animHook: p.animHook, collision: p.collision });
    return { def: p, item, standPos, yaw };
  });
}
