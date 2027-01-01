// Skenario yang sama untuk test dan pratinjau: ambil benda di meja rumah Ari, taruh di atas kardus pindahan.
// Kotak di bawah mengikuti ukuran perabot di furnishHouse().
import * as THREE from 'three';
import { pickAndPlace } from './pickup.js';
import { createItem } from './items.js';

const B = (x0, y0, z0, x1, y1, z1) => ({ box: new THREE.Box3(new THREE.Vector3(x0, y0, z0), new THREE.Vector3(x1, y1, z1)) });
export const FURNITURE = {
  meja: B(-2.5, 0.76, -5.9, -0.7, 0.94, -4.5),
  kardus: B(3.85, 0, -1.25, 4.55, 0.56, -0.55),
  kardusBesar: B(4.4, 0, -1.7, 5.4, 0.8, -0.7),
};
export const PLAN = {
  from: new THREE.Vector3(-1.2, 0.94, -4.6), to: new THREE.Vector3(3.99, 0.56, -0.9),
  fromYaw: Math.PI, toYaw: Math.PI / 2,
  start: new THREE.Vector3(-0.2, 0, -2.2),
  approach: [new THREE.Vector3(-1.0, 0, -2.8)],
  route: [new THREE.Vector3(-0.4, 0, -2.6), new THREE.Vector3(2.0, 0, -1.0)],
};
/** a: karakter; room: induk benda dan karakter. */
export function startScenario(a, room, { item = 'ember', debug = null } = {}) {
  const thing = createItem(item);
  thing.position.copy(PLAN.from);
  a.ch.object.position.copy(PLAN.start); a.ch.object.rotation.y = PLAN.fromYaw; a.heading = PLAN.fromYaw; a.loco.last.copy(PLAN.start);
  room.add(thing, a.ch.object);
  const session = pickAndPlace(a, thing, { to: PLAN.to, fromYaw: PLAN.fromYaw, toYaw: PLAN.toYaw, approach: PLAN.approach, route: PLAN.route, supports: Object.values(FURNITURE), debug });
  return { item: thing, session };
}
