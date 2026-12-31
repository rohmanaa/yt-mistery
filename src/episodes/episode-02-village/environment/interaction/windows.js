// Jendela belakang rumah Ari: dua daun shutter (house.js) dibungkus sebagai pintu-kontrak (wrapDoor).
// Shutter berayun keluar dari bidang dinding (ke -z). Tidak ada geometri baru.
import * as THREE from 'three';
import { wrapDoor } from './doors.js';
import { HOUSE } from '../layout.js';

/** Titik berdiri di luar jendela belakang (z = -d - jarak), menghadap ke rumah (yaw 0). */
export const WINDOW_STAND_DIST = 0.9;

/**
 * house.shutters: dua pivot dengan urutan [-1, +1] (sisi kiri dan kanan jendela).
 * Mendaftarkan 'ari.jendela-belakang-kiri' dan '-kanan' ke registry.
 */
export function registerHouseWindows(registry, house, { onEvent = () => {}, openAngle } = {}) {
  const bw = HOUSE.backWindow, d = HOUSE.d;
  const out = [];
  [-1, 1].forEach((s, i) => {
    const pivot = house.shutters[i];
    const id = s < 0 ? 'ari.jendela-belakang-kiri' : 'ari.jendela-belakang-kanan';
    const frame = new THREE.Object3D();
    frame.name = `${id}:ambang`;
    frame.position.set(bw.x, bw.y, -d);
    pivot.parent.add(frame);
    // daun di sisi -s dari engsel; gagang di tepi bebasnya, di muka luar (-z)
    const side = -s;
    const door = wrapDoor(pivot, {
      id, width: bw.w / 2, height: bw.h, frameObj: frame,
      handleLocal: new THREE.Vector3(side * (bw.w / 2) * 0.8, -0.5, -0.14), // kait shutter di bagian bawah (~1,5 m)
      openAngle, dir: s, passable: false, onEvent,
    });
    // jangkauan dari muka luar jendela; berdiri di luar belakang rumah, menghadap +z (yaw 0)
    registry.register({ id, type: 'window', position: door.handle, yaw: 0, reach: 1.8, requiredYaw: 0, tolerance: Math.PI / 2.5, animHook: 'window.open', collision: 'window' });
    out.push(door);
  });
  const stand = new THREE.Vector3(bw.x, 0, -d - WINDOW_STAND_DIST);
  return { windows: out, stand };
}
