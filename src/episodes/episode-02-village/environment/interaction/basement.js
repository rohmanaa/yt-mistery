// Pintu basement rumah Ari (pintu kecil di dinding kiri, x = -6). Memakai pivot yang sudah ada di house.js
// (house.doors.hidden): engsel di (-6, _, -8,35), daun memanjang +z di dalam lubang dinding.
// Tidak ada ruang basement atau tangga di geometri; pintu hanya membuka ke sisi luar dinding.
import * as THREE from 'three';
import { wrapDoor } from './doors.js';
import { HOUSE } from '../layout.js';
import { houseRoot } from './houseDoors.js';

/** Daun membuka ke dalam rumah (+x). Pada pivot ini arah positif rotasi menuju -x, jadi dir = -1. */
export const BASEMENT_DIR = -1;
/** Jarak titik berdiri di dalam rumah dari dinding (m). */
export const BASEMENT_STAND_DIST = 1.0;

export function registerBasementDoor(registry, house, { onEvent = () => {}, openAngle } = {}) {
  const hd = HOUSE.hiddenDoor, x = HOUSE.w / 2;
  const pivot = house.doors.hidden;
  const frame = new THREE.Object3D();
  frame.name = 'ari.pintu-basement:ambang';
  frame.position.set(-x, 0, hd.z);
  houseRoot(house).add(frame);
  const door = wrapDoor(pivot, {
    id: 'ari.pintu-basement', width: hd.w, height: hd.h, frameObj: frame,
    // gagang di sisi dalam (+x), setinggi 0,78 m dari lantai; pivot di tengah tinggi daun
    handleLocal: new THREE.Vector3(0.1, 0.78 - hd.h / 2, hd.w * 0.82),
    openAngle, dir: BASEMENT_DIR, passable: true, onEvent,
  });
  // berdiri di dalam rumah, menghadap pintu (arah -x dunia = yaw -π/2)
  const standPos = new THREE.Vector3(-x + BASEMENT_STAND_DIST, 0, hd.z + hd.w / 2);
  const yaw = -Math.PI / 2;
  registry.register({ id: 'ari.pintu-basement', type: 'door', position: door.handle, yaw, reach: 1.6, requiredYaw: yaw, tolerance: Math.PI / 2.5, animHook: 'door.open', collision: 'door' });
  return { door, standPos, yaw };
}
