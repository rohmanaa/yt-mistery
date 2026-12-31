// Sakelar lampu interior rumah Ari. Sakelar hanya titik interaksi (tidak ada mesh baru).
// Mengatur light.visible, bukan intensitas: pengontrol pencahayaan (lighting/controller.js) menulis ulang intensitas
// setiap frame, sehingga menulis intensitas dari sakelar akan bertabrakan. Batasan: tanpa fade (nyala/mati langsung).
import * as THREE from 'three';
import { HOUSE } from '../layout.js';
import { houseRoot } from './houseDoors.js';

/** Kotak denah interior rumah dalam koordinat dunia (dinding dan atap diabaikan). */
export function houseFootprint() {
  const X = HOUSE.w / 2;
  return new THREE.Box3(new THREE.Vector3(-X - 0.1, -0.1, -HOUSE.d - 0.1), new THREE.Vector3(X + 0.1, HOUSE.h + 0.5, 0.1));
}

/** Lampu titik yang berada di dalam denah rumah. Lampu jalan desa tidak termasuk. */
export function interiorLights(house) {
  const root = houseRoot(house);
  root.updateWorldMatrix(true, true);
  const box = houseFootprint(), p = new THREE.Vector3(), found = [];
  root.traverse((o) => {
    if (o.isPointLight && box.containsPoint(o.getWorldPosition(p))) found.push(o);
  });
  return found;
}

/**
 * Mendaftarkan 'ari.sakelar-lampu' ke registry dan mengembalikan kontrolnya.
 * position: titik sakelar di dinding dalam; standPos: titik berdiri di dalam, menghadap dinding (yaw 0).
 */
export function registerLightSwitch(registry, house, { position, standPos, reach = 1.6, id = 'ari.sakelar-lampu', onChange = () => {} } = {}) {
  const root = houseRoot(house);
  const lights = interiorLights(house).map((l) => ({ light: l, visible: l.visible }));
  const anchor = new THREE.Object3D();
  anchor.name = `${id}:titik`;
  anchor.position.copy(position);
  root.add(anchor);
  registry.register({ id, type: 'switch', position: anchor, yaw: 0, reach, requiredYaw: 0, tolerance: Math.PI / 2.5, animHook: 'switch.toggle', collision: 'none' });
  const sw = { id, on: false, lights: lights.map((x) => x.light), standPos: standPos.clone() };
  const apply = () => { for (const { light, visible } of lights) light.visible = sw.on && visible; };
  const emit = (type) => onChange({ id, type, on: sw.on, lights: lights.length });
  sw.set = (on) => { if (sw.on !== !!on) { sw.on = !!on; apply(); emit(sw.on ? 'nyala' : 'mati'); } };
  sw.toggle = () => sw.set(!sw.on);
  sw.update = () => {}; // tidak ada animasi: nyala/mati langsung
  sw.dispose = () => { root.remove(anchor); sw.on = false; for (const { light, visible } of lights) light.visible = visible; };
  return sw;
}
