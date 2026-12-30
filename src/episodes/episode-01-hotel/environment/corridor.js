import { createCab } from './liftCabin.js';
import * as THREE from 'three';
import { Builder, flat, textSign } from '../../../core/AssetManager.js';
import { createLightShafts } from './lightShafts.js';
import { createVoxelDoor, createVoxelWindow, createVoxelLamp } from '../../../components/environment/builders.js';
import { createRoomDoor } from './roomDoor.js';
import { createRoom307Shell } from './room307Shell.js';
import { ROOM307_PLAN, placeAt } from './hotelPlan.js';
import { createHallwayWatcher, WATCHER_POSITION } from '../entities/hallwayWatcher.js';

import { createCeilingCrawler } from '../entities/ceilingCrawler.js';

export const MODULE_LENGTH = 8;
const ROOM_307 = 3; // modul tempat pintu 307 (di z = -23)

/** Lukisan yang sama di setiap modul: tanda bahwa lorong ini berulang. */
function painting(b, z) {
  // bulan besar dan rumah merah: cukup mencolok untuk dikenali saat muncul lagi
  b.box('gold', 0.08, 1.25, 1.5, 1.96, 2.35, z).box(flat(0x5b78b8, 1), 0.05, 1.07, 1.32, 1.92, 2.35, z)
    .box('grass', 0.02, 0.3, 1.32, 1.89, 1.97, z).box(flat(0xfff1bd, 1), 0.02, 0.36, 0.36, 1.88, 2.66, z - 0.34)
    .box(flat(0xc0392b, 1), 0.02, 0.4, 0.46, 1.87, 2.3, z + 0.26).box('woodDark', 0.02, 0.18, 0.62, 1.86, 2.58, z + 0.26);
}
/** Modul lorong 8 x 4 x 4.5 blok. Nomor pintu berulang 301-320: lorong tidak pernah habis. */
/** openLeft: [z0, z1] bagian dinding kiri yang dikosongkan karena dinding itu milik kamar di sebelahnya. */
export function corridorModule(index, { lamps = true, liftRight = false, openLeft = null } = {}) {
  const b = new Builder(), top = new Builder(), z = -index * MODULE_LENGTH;
  b.box('floorWood', 4.4, 0.4, 8, 0, -0.2, z).box('carpet', 2.2, 0.05, 8, 0, 0.025, z);
  for (const s of [-1, 1]) {
    b.box('carpetGold', 0.08, 0.05, 8, s * 1.15, 0.05, z);
    // lis dinding diputus di ambang pintu 307 yang bisa dibuka (dinding kiri)
    const runs = (s === -1 && index === ROOM_307) || (s === 1 && liftRight) ? [[z - 4, z + 0.15], [z + 1.85, z + 4]] : [[z - 4, z + 4]];
    const hole = runs.length > 1 ? [[z - 4, z + 0.25], [z + 1.75, z + 4]] : runs;
    const skip = s === -1 ? openLeft : null;
    const clip = (list) => (skip ? list.flatMap(([a, c]) => [[a, Math.min(c, skip[0])], [Math.max(a, skip[1]), c]]).filter(([a, c]) => c - a > 0.01) : list);
    for (const [a, c] of clip(hole)) b.box('wallpaper', 0.4, 4.5, c - a, s * 2.2, 2.25, (a + c) / 2);
    if (runs.length > 1 && s === -1 && !skip) b.box('wallpaper', 0.4, 1.75, 1.5, s * 2.2, 3.625, z + 1);
    if (runs.length > 1 && s === 1) b.box('floorWood', 1.4, 0.4, 1.5, s * 2.9, -0.2, z + 1);
    for (const [a, c] of clip(runs)) b.box('woodDark', 0.14, 1.3, c - a, s * 1.95, 0.65, (a + c) / 2).box('wood', 0.2, 0.14, c - a, s * 1.93, 1.36, (a + c) / 2);
    b.box('woodDark', 0.3, 4.5, 0.35, s * 1.9, 2.25, z + 4);
  }
  const n = 301 + ((((index * 2) % 20) + 20) % 20); // indeks negatif: sambungan lorong ke arah belakang
  if (index !== ROOM_307 && !(openLeft && z + 1 > openLeft[0] && z + 1 < openLeft[1])) createVoxelDoor(b, -2, 0, z + 1, { ry: Math.PI / 2, number: n });
  if (!liftRight) createVoxelDoor(b, 2, 0, z + 1, { ry: -Math.PI / 2, number: n + 1 });
  painting(b, z - 3);
  if (index % 3 === 2) createVoxelWindow(b, -1.95, 2.5, z - 2.2, { w: 1.2, h: 1.6, lit: false, ry: Math.PI / 2 });
  let light = null;
  for (const s of [-1, 1]) { const l = createVoxelLamp(b, 'wall', s * 1.8, 2.7, z - 1.4, { light: lamps && s === (index % 2 ? 1 : -1) && index < 6, intensity: 4.5, distance: 8 }); light ||= l; }
  createVoxelLamp(top, 'ceiling', 0, 4.4, z - 2, { light: false });
  top.box('woodDark', 4.8, 0.3, 8, 0, 4.65, z).box('wood', 4.4, 0.25, 0.35, 0, 4.4, z + 4);
  const group = b.build(), ceiling = top.build();
  group.add(ceiling);
  return { group, ceiling, light };
}

export function buildCorridor({ quality = 'high' } = {}) {
  const group = new THREE.Group(), ceiling = [], lights = [];
  let count = 0;
  const extend = (n = 1) => {
    for (let i = 0; i < n; i++) {
      const m = corridorModule(count++);
      group.add(m.group); ceiling.push(m.ceiling);
      if (m.light) lights.push(m.light);
    }
    end.position.z = -count * MODULE_LENGTH + 4;
  };
  const end = new THREE.Mesh(new THREE.PlaneGeometry(4.4, 4.5), new THREE.MeshBasicMaterial({ color: 0x050303 }));
  end.material.userData.owned = true;
  end.position.y = 2.25;
  group.add(end);
  extend(10);
  // lift di ujung belakang: dinding berlubang, kabin, dan pintu geser yang benar-benar membuka ke lorong ini
  const lift = new Builder();
  for (const x of [-1.86, 1.86]) lift.box('wallpaper', 0.3, 4.5, 0.2, x, 2.25, 4.1);
  const liftSet = lift.build();
  group.add(liftSet);
  const cab = createCab({ x: 0, z: 4, ry: Math.PI });
  cab.show('3');
  group.add(cab.group);
  const door = createRoomDoor({ x: -2, z: -ROOM_307 * MODULE_LENGTH + 1, ry: Math.PI / 2, number: 307 });
  group.add(door.group);
  // kamar 307 yang asli di balik pintunya; dinding pemisahnya adalah dinding lorong ini
  const room = createRoom307Shell();
  room.group.name = 'kamar-307-di-balik-pintu';
  group.add(placeAt(room.group, ROOM307_PLAN));
  ceiling.push(room.ceiling);
  const spill = new THREE.PointLight(0xffc48a, 3, 4.5, 1.4);
  spill.position.set(-1.5, 3, -23); group.add(spill);
  const watcher = createHallwayWatcher();
  group.add(watcher.group);
  // kabut amber tipis di belakang titik penampakan: siluet terbaca tanpa menerangi sosoknya.
  // Menetap, sehingga hilangnya sosok tidak ditandai perubahan cahaya.
  const haze = new THREE.Mesh(new THREE.PlaneGeometry(4, 4.5), new THREE.MeshBasicMaterial({ color: 0x2e1b0f, transparent: true, opacity: 0.55, depthWrite: false, fog: false }));
  haze.material.userData.owned = true;
  haze.position.set(0, 2.25, WATCHER_POSITION[2] - 1.2);
  group.add(haze);
  // backlight tipis di belakang titik penampakan; selalu ada (intensitas 0) agar shader tidak dikompilasi ulang
  const back = new THREE.PointLight(0xffb676, 0, 6, 1.4);
  back.position.set(WATCHER_POSITION[0], 3, WATCHER_POSITION[2] - 0.8);
  group.add(back);
  const crawler = createCeilingCrawler();
  group.add(crawler.group);
  // pendar lampu redup di plafon agar siluet kakinya terbaca; selalu ada (intensitas 0) agar shader tidak dikompilasi ulang
  const rim = new THREE.PointLight(0xffc48a, 0, 7, 1.2);
  rim.position.set(0.5, 3.5, 0);
  group.add(rim);
  // berkas tipis di bawah lampu plafon, berselang satu modul agar lorong tetap berlapis gelap-terang
  const shafts = createLightShafts(quality !== 'low' ? [0, 2, 4].map((i) => (
    { at: [0, 4.25, -i * MODULE_LENGTH - 2], height: 4.25, top: 0.22, bottom: 1.05, color: 0xffbe78, strength: 0.1 })) : []);
  group.add(shafts.group);
  // sorot senter Ari di sudut pandangnya; selalu ada (intensitas 0) agar shader tidak dikompilasi ulang
  const scan = new THREE.SpotLight(0xfff0d0, 0, 24, 0.26, 0.45, 0.5);
  scan.position.set(0.3, 1.9, -17.2); group.add(scan, scan.target);
  let scanned = -1;
  let dim = 1;
  return {
    group, ceiling, extend, watcher,
    channels: {
      'light.hall': { rest: 1, set: (v) => { dim = v; } },
      'light.end': { rest: 0, set: (v) => { back.intensity = v * 5; haze.material.opacity = 0.55 + v * 0.25; } },
    },
    story: { torchScan: () => { scanned = 0; }, liftOpen: cab.open, liftClose: cab.close, crawlerShow: () => { crawler.show(); rim.intensity = 4.5; }, crawlerHide: () => { crawler.hide(); rim.intensity = 0; }, watcherShow: () => { watcher.group.visible = true; }, watcherHide: () => { watcher.group.visible = false; }, doorOpen: door.open, doorClose: door.close, doorIsOpen: () => door.set(1) },
    update: (dt, t) => {
      door.update(dt);
      if (scanned >= 0) {
        scanned += dt;
        const k = Math.min(1, scanned / 3.6);
        scan.intensity = scanned < 4 ? 55 : 0;
        scan.target.position.set(-2.4 + k * 4.8, 0.3, -23);
        if (scanned >= 4) scanned = -1;
      }
      cab.update(dt);
      shafts.update(t, () => dim); // ikut meredup bersama lampu lorong
      watcher.update(t);
      crawler.update(dt);
      rim.position.z = crawler.body.position.z + 1.3; // menerangi plafon di belakangnya, bukan badannya
      lights.forEach((l, i) => { l.intensity = dim * (i === 2 && Math.sin(t * 1.3) > 0.8 && Math.sin(t * 31) > 0 ? 0.6 : 4.5); });
    },
    look: { grade: { tint: [1.04, 0.99, 0.92], saturation: 0.9, contrast: 1.05 }, faceFill: [0xffead6, 0.75], bg: 0x040304, fog: [0x140a07, 0.028], hemi: [0xffd2a0, 0x2a2436, 1.6], sun: null, exposure: 1.24, bloom: 0.28 },
    spawn: { ari: [-0.5, 0, -3, Math.PI], lina: [0.6, 0, -1.8, Math.PI], attendant: [0, 0, -22, 0] },
    shots: {
      establishing: { from: [0, 3.4, 3.6], look: [0, 1.6, -30], fov: 50 },
      wide: { from: [1.4, 2.8, 3], look: [-0.3, 1.2, -10], fov: 46 },
      medium: { from: [1.4, 1.8, -7], look: [-0.2, 1.3, -2.5], fov: 40 },
      closeup: { from: [-0.2, 2.2, -5.2], to: [-0.8, 2.2, -6], look: [-2, 2.2, -7], fov: 30, dof: true },
      ots: { from: [-1.1, 2.4, -0.6], look: [0, 1.4, -22], fov: 32, dof: true },
      tracking: { follow: 'ari', offset: [0.8, 0.9, 3.6], fov: 44 },
      dolly: { from: [0, 1.7, 3], to: [0, 1.7, -14], look: [0, 1.6, -40], fov: 46 },
      static: { from: [0, 1.0, 2], look: [0, 1.5, -20], fov: 34 },
      topdown: { from: [0, 30, -15.9], look: [0, 0, -16], fov: 55, hideCeiling: true, noFog: true },
    },
  };
}
