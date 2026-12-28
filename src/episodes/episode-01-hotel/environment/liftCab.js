// Kabin lift kecil untuk basement dan lantai 4. Lokal: muka pintu di z = 0, kabin ke arah -z.
import * as THREE from 'three';
import { Builder, box, textSign } from '../../../core/AssetManager.js';
import { createVoxelLamp } from '../../../components/environment/builders.js';
import { corridorModule } from './corridor.js';
import { createRoomDoor } from './roomDoor.js';

export const BASEMENT_LIFT = { x: -7.6, z: -1.5, ry: Math.PI / 2 };
export const FLOOR4_LIFT = { x: 2, z: 1, ry: -Math.PI / 2 };

/** Koordinat lokal kabin -> dunia [x, z]. */
export const toWorld = ({ x, z, ry }, lx, lz) => [x + lx * Math.cos(ry) + lz * Math.sin(ry), z - lx * Math.sin(ry) + lz * Math.cos(ry)];

function createCab(place) {
  const b = new Builder();
  b.box('metal', 3.4, 0.4, 3.2, 0, -0.18, -1.6).box('woodDark', 3.4, 4.4, 0.2, 0, 2.2, -3.2).box('woodDark', 3.4, 0.2, 3.2, 0, 4.4, -1.6);
  for (const s of [-1, 1]) {
    b.box('wood', 0.2, 4.4, 3.2, s * 1.7, 2.2, -1.6).box('gold', 0.06, 0.1, 2.9, s * 1.57, 1.05, -1.7);
    b.box('metal', 0.95, 3.15, 0.16, s * 1.25, 1.575, 0.06).box('gold', 0.1, 3.25, 0.2, s * 0.8, 1.62, 0.07);
  }
  b.box('metal', 3.4, 1.35, 0.16, 0, 3.8, 0.06).box('metal', 0.1, 1, 0.5, 1.58, 1.6, -0.7);
  createVoxelLamp(b, 'ceiling', 0, 4.2, -1.8, { intensity: 8, distance: 5.5 });
  const group = b.build();
  group.position.set(place.x, 0, place.z); group.rotation.y = place.ry;
  const panels = [-1, 1].map((s) => {
    const m = box(0.78, 3.05, 0.1, 'metal', s * 0.39, 1.53, -0.07);
    m.material = new THREE.MeshStandardMaterial({ color: 0x7d838c, metalness: 0.35, roughness: 0.6 }); m.material.userData.owned = true; m.userData.owned = true;
    group.add(m); return { m, s };
  });
  // indikator di atas pintu, menghadap kabin dan menghadap luar
  const digits = [[-0.06, Math.PI], [0.17, 0]].flatMap(([z, ry]) => ['B1', '1', '2', '3', '4'].map((n) => {
    const m = textSign([n], 0.62, 0.46, { color: '#ff4a32', bg: '#120606' });
    m.position.set(0, 3.55, z); m.rotation.y = ry; m.userData.floor = n; m.visible = false; group.add(m); return m;
  }));
  let open = 0, target = 0;
  return {
    group,
    show: (n) => digits.forEach((m) => { m.visible = m.userData.floor === n; }),
    open: () => { target = 1; },
    close: () => { target = 0; },
    get amount() { return open; },
    update(dt) {
      if (open === target) return;
      open = target > open ? Math.min(target, open + dt / 1.1) : Math.max(target, open - dt / 1.1);
      const k = open * open * (3 - 2 * open);
      for (const { m, s } of panels) m.position.x = s * (0.39 + k * 0.78);
    },
  };
}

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
