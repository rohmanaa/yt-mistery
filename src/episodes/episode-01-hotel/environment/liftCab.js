// Lift di basement dan lantai 4; bentuk kabinnya di liftCabin.js.
import * as THREE from 'three';
import { createCab } from './liftCabin.js';
import { corridorModule } from './corridor.js';
import { createRoomDoor } from './roomDoor.js';

export const BASEMENT_LIFT = { x: -7.6, z: -1.5, ry: Math.PI / 2 };
export const FLOOR4_LIFT = { x: 2, z: 1, ry: -Math.PI / 2 };

/** Koordinat lokal kabin -> dunia [x, z]. */
export const toWorld = ({ x, z, ry }, lx, lz) => [x + lx * Math.cos(ry) + lz * Math.sin(ry), z - lx * Math.sin(ry) + lz * Math.cos(ry)];

const floorSteps = (cab) => Object.fromEntries(['B1', '1', '2', '3', '4'].map((n) => [`floor${n}`, () => cab.show(n)]));

/** Basement + lift. Lorong lantai 3 (modul yang sama dengan EV-04) hanya tampil saat lift masih di atas. */
export function withBasementLift(world) {
  const cab = createCab(BASEMENT_LIFT), floor3 = new THREE.Group();
  for (let i = 0; i < 4; i++) floor3.add(corridorModule(i, { lamps: false }).group);
  const door = createRoomDoor({ x: -2, z: -23, ry: Math.PI / 2, number: 307 });
  floor3.add(door.group);
  for (const z of [1, -7, -22]) { const l = new THREE.PointLight(0xffc98a, 9, 11, 1.3); l.position.set(0, 3.4, z); floor3.add(l); }
  // ujung z = +4 modul bertemu muka pintu lift, lorong memanjang menjauhi kabin
  floor3.rotation.y = Math.PI; floor3.position.z = 4; floor3.visible = false;
  const holder = new THREE.Group(); holder.position.copy(cab.group.position); holder.rotation.y = BASEMENT_LIFT.ry; holder.add(floor3);
  const group = new THREE.Group(); group.add(world.group, cab.group, holder);
  const at = (upstairs) => () => { world.group.visible = !upstairs; floor3.visible = upstairs; };
  return {
    ...world, group,
    story: { ...world.story, ...floorSteps(cab), atFloor3: at(true), atBasement: at(false), cabOpen: cab.open, cabClose: cab.close, room307Open: door.open, room307Close: door.close },
    update: (dt, t) => { world.update?.(dt, t); cab.update(dt); door.update(dt); },
  };
}

/** Lorong 404 + lift di dinding kanan, dekat ujung tempat mereka datang. */
export function withLift404(world) {
  const cab = createCab(FLOOR4_LIFT);
  world.group.add(cab.group);
  return {
    ...world,
    story: { ...world.story, ...floorSteps(cab), cabOpen: cab.open, cabClose: cab.close },
    update: (dt, t) => { world.update(dt, t); cab.update(dt); },
  };
}
