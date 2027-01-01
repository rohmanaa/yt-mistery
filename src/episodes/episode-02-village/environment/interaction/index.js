// Pendaftaran semua interaksi rumah Ari (Stage 05E): pintu depan, jendela belakang, sakelar lampu, dan tirai (opsional).
import * as THREE from 'three';
import { HOUSE } from '../layout.js';
import { registerHouseDoors } from './houseDoors.js';
import { registerHouseWindows } from './windows.js';
import { registerLightSwitch } from './lightSwitch.js';
import { registerCurtains } from './curtains.js';
import { buildHouseNav } from './houseNav.js';
import { registerBasementDoor } from './basement.js';

/** Sakelar di dinding dalam, di sisi kanan pintu; titik berdiri di dalam rumah menghadap dinding (yaw 0). */
export const SWITCH = {
  position: [HOUSE.door.x + HOUSE.door.w / 2 + 0.8, 1.3, -0.3],
  stand: [HOUSE.door.x + HOUSE.door.w / 2 + 0.8, 0, -1.0],
};

/**
 * Daftarkan semua interaksi rumah. curtainPanels: hasil addCurtain (opsional; tirai tidak ditampilkan jika tidak diberikan).
 * Mengembalikan kontrol untuk setiap jenis dan dispose() yang membersihkan semuanya.
 */
export function registerHouseInteractions(registry, house, { onEvent = () => {}, openAngle, curtainPanels = null } = {}) {
  const door = registerHouseDoors(registry, house, { onEvent, openAngle });
  const basement = registerBasementDoor(registry, house, { onEvent, openAngle });
  const windows = registerHouseWindows(registry, house, { onEvent, openAngle });
  const sw = registerLightSwitch(registry, house, {
    position: new THREE.Vector3(...SWITCH.position),
    standPos: new THREE.Vector3(...SWITCH.stand),
    onChange: onEvent,
  });
  const curtains = curtainPanels ? registerCurtains(registry, curtainPanels) : [];
  return {
    door: door.door, exterior: door.exterior, interior: door.interior,
    basement: basement.door, basementStand: basement.standPos,
    windows: windows.windows, windowStand: windows.stand,
    light: sw, curtains,
    nav: () => buildHouseNav(house),
    dispose() {
      sw.dispose();
      for (const x of [door.door, basement.door, ...windows.windows]) x.dispose();
      for (const id of ['ari.pintu-depan', 'ari.pintu-basement', 'ari.jendela-belakang-kiri', 'ari.jendela-belakang-kanan', 'ari.sakelar-lampu', 'ari.tirai-kiri', 'ari.tirai-kanan']) registry.unregister(id);
    },
  };
}
