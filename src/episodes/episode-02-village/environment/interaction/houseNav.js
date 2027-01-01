// Grid navigasi rumah Ari. Dinding diambil dari denah (layout.js), bukan dari mesh: mesh dinding digabung
// ke grup desa dan bounding box-nya tidak bisa dipakai untuk memilih dinding.
// Perabot diambil dari mesh di dalam interior. Daun pintu depan menjadi rintangan hanya saat tertutup.
import * as THREE from 'three';
import { NavGrid } from '../../../../characters/shared/navigation.js';
import { houseRoot } from './houseDoors.js';
import { HOUSE } from '../layout.js';

export const NAV_BOUNDS = [-9, -13, 9, 4]; // x0, z0, x1, z1 (m)
const Y_MIN = HOUSE.floor + 0.05;           // di atas sisi atas lantai (HOUSE.floor)
const Y_MAX = 2;                             // tinggi badan karakter untuk rintangan
const T = 0.15;                              // setengah tebal dinding (0,3 m)
const { w, d } = HOUSE, X = w / 2, DOOR_HALF = HOUSE.door.w / 2;

/** Dinding untuk navigasi. Bukaan: pintu depan (di tinggi jalan); jendela belakang dan pintu kecil tetap rintangan di tinggi badan. */
export const WALLS = [
  { x0: -X - T, z0: -T, x1: -DOOR_HALF, z1: T },   // depan, sisi kiri pintu
  { x0: DOOR_HALF, z0: -T, x1: X + T, z1: T },     // depan, sisi kanan pintu
  { x0: -X - T, z0: -d - T, x1: X + T, z1: -d + T }, // belakang (jendela tidak dilewati: bukaannya di atas 1,1 m)
  // kiri: lubang pintu basement (z dari hiddenDoor) tidak termasuk; ditutup lagi oleh daun saat tertutup
  { x0: -X - T, z0: -d - T, x1: -X + T, z1: HOUSE.hiddenDoor.z - HOUSE.hiddenDoor.w / 2 },
  { x0: -X - T, z0: HOUSE.hiddenDoor.z + HOUSE.hiddenDoor.w / 2, x1: -X + T, z1: T },
  { x0: X - T, z0: -d - T, x1: X + T, z1: T },     // kanan
];

/** Mesh perabot: berada di dalam interior dan tidak lebih tinggi dari Y_MAX + 0.5. */
export function furnitureMeshes(root) {
  const out = [], box = new THREE.Box3();
  root.updateWorldMatrix(true, true);
  root.traverse((m) => {
    if (!m.isMesh) return;
    box.setFromObject(m);
    if (box.min.x >= -X + 0.05 && box.max.x <= X - 0.05 && box.min.z >= -d + 0.05 && box.max.z <= -0.05 && box.min.y >= 0 && box.max.y <= Y_MAX + 0.5) out.push(m);
  });
  return out;
}

/**
 * Bangun grid. Pintu depan dibaca dari sudut pivotnya: tertutup = rintangan, terbuka = bukaan.
 * Pivot dilepas sementara saat membaca perabot agar daun pintu tidak ikut sebagai perabot.
 */
export function buildHouseNav(house, { cell = 0.2, radius = 0.3, doorPivot = house.doors.front, basementPivot = house.doors.hidden } = {}) {
  // margin 0: peta pencarian (plan) sama dengan peta tubuh (body). Dengan margin > 0 jalur bisa menyusuri tepi
  // dinding yang tidak lolos pemeriksaan segmen karakter, lalu karakter dianggap terblokir.
  const grid = new NavGrid(NAV_BOUNDS, { cell, radius, margin: 0 });
  const root = houseRoot(house); // ambil dulu: saat pivot dilepas, pivot.parent menjadi null
  root.remove(doorPivot);
  root.remove(basementPivot);
  for (const m of furnitureMeshes(root)) grid.addObject(m, { yMin: Y_MIN, yMax: Y_MAX });
  root.add(doorPivot);
  root.add(basementPivot);
  for (const r of WALLS) grid.addBox(r.x0, r.z0, r.x1, r.z1);
  const closed = Math.abs(doorPivot.rotation.y) < 0.05;
  if (closed) grid.addBox(-DOOR_HALF, -T, DOOR_HALF, T); // daun tertutup menutup bukaan
  const hd = HOUSE.hiddenDoor;
  const basementClosed = Math.abs(basementPivot.rotation.y) < 0.05;
  if (basementClosed) grid.addBox(-X - T, hd.z - hd.w / 2, -X + T, hd.z + hd.w / 2); // daun basement tertutup
  return { grid, doorClosed: closed, basementClosed };
}
