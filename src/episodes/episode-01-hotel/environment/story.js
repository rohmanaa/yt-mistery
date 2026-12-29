// Lokasi penting cerita dari Episode Storyboard: lift, pintu merah 404, pintu bercahaya.
import * as THREE from 'three';
import { Builder, box, textSign } from '../../../core/AssetManager.js';
import { createVoxelText, createVoxelLamp, createSwingDoor, createInnerWall, Door } from '../../../components/environment/builders.js';
import { corridorModule } from './corridor.js';
import { buildLobby } from './lobby.js';
import { createSilhouette } from '../entities/silhouette.js';
import { LIFT_PLAN, placeAt } from './hotelPlan.js';
import { anomalies404 } from '../scripts/anomalies.js';

const owned = (m) => { m.userData.owned = true; return m; };

export function buildLift() {
  // satu set menerus: lobi/ruang lift (z > -5), kabin (z -5.3..-8.8), lalu koridor lantai 3 menggantikan lobi saat pintu tertutup
  const f = new Builder(), c = new Builder();
  for (const s of [-1, 1]) f.box('metal', 0.35, 4.3, 0.6, s * 2.25, 2.15, -4.9);
  f.box('metal', 4.85, 0.35, 0.6, 0, 4.45, -4.9).box('black', 1.1, 0.8, 0.2, 0, 5.15, -4.9);
  f.box('woodDark', 0.7, 1.4, 0.35, 3.1, 1.6, -4.88).box('metal', 0.5, 0.9, 0.15, 3.1, 1.6, -4.7);
  for (const x of [-3, 3]) createVoxelLamp(f, 'wall', x, 3.6, -4.7, { intensity: 8 });

  c.box('metal', 5.4, 0.4, 3.6, 0, -0.2, -7).box('woodDark', 5.4, 4.6, 0.2, 0, 2.3, -8.9).box('woodDark', 5.4, 0.2, 3.6, 0, 4.6, -7);
  for (const s of [-1, 1]) c.box('wood', 0.2, 4.6, 3.6, s * 2.7, 2.3, -7).box('gold', 0.08, 0.1, 3.4, s * 2.56, 1.05, -7.1);
  c.box('metal', 0.1, 1.3, 0.7, 2.56, 1.6, -5.9);
  createVoxelLamp(c, 'ceiling', 0, 4.4, -7, { intensity: 11, distance: 7 });

  // ruang di depan lift adalah lobi EV-02 yang sama (satu geometri): seberang resepsionis tetap pintu masuk
  const lobby = buildLobby({ liftSet: true });
  placeAt(lobby.group, { x: -LIFT_PLAN.x, z: LIFT_PLAN.z });
  const hall = new THREE.Group(), fill = new THREE.PointLight(0xffc98a, 14, 14, 1.4);
  fill.position.set(0, 5.5, -1);
  hall.add(lobby.group, fill);
  const group = f.build(), cabin = c.build(), ceiling = lobby.ceiling;
  // koridor lantai 3 = modul yang sama dengan EV-04, diputar: ujung z=+4 koridor bertemu pintu lift di z=-5
  const corridor = new THREE.Group();
  for (let i = 0; i < 3; i++) corridor.add(corridorModule(i, { lamps: i < 2 }).group);
  corridor.rotation.y = Math.PI; corridor.position.z = -1;
  corridor.visible = false; group.add(hall, cabin, corridor);

  // indikator luar (menghadap lobi) dan dalam (menghadap kabin)
  const digits = [[-4.55, 0, 5.15], [-5.42, Math.PI, 4.1]].flatMap(([z, ry, y]) => [1, 2, 3].map((n) => {
    const m = textSign([String(n)], 0.7, 0.55, { color: '#ff4a32', bg: '#120606' });
    m.position.set(0, y, z); m.rotation.y = ry; m.userData.floor = n; group.add(m); return m;
  }));
  const show = (n) => digits.forEach((m) => { m.visible = m.userData.floor === n; });
  show(2);
  const lamp = (x, y, z) => { const m = box(0.1, 0.2, 0.2, 'metal', x, y, z); m.material = owned(new THREE.MeshStandardMaterial({ color: 0x6b6f76, emissive: 0xffa030, emissiveIntensity: 0 })); group.add(m); return m; };
  const call = lamp(3.1, 1.6, -4.6);
  const keys = [1.15, 1.55, 1.95].map((y) => lamp(2.48, y, -5.9));
  let ride = -1;

  // bayangan hitam di sudut belakang kabin: hanya terlihat selama Lina merasa "sudah ditunggu"
  const shadow = createSilhouette({ scale: 0.82 });
  shadow.position.set(0.45, 0, -8.5);
  shadow.traverse((o) => { if (o.isMesh) { o.material.transparent = true; o.material.opacity = 0.78; o.material.depthWrite = false; } });
  group.add(shadow);

  const door = new Door();
  const panels = [-1, 1].map((s) => { const m = box(2.1, 4.3, 0.2, 'metal', 0, 2.15, -5.07); m.material = owned(new THREE.MeshStandardMaterial({ color: 0x7d838c, metalness: 0.35, roughness: 0.6 })); m.userData.side = s; group.add(m); return m; });
  door.apply = (v) => panels.forEach((m) => { m.position.x = m.userData.side * (1.05 + v * 1.9); });
  const light = (m, on) => { m.material.emissiveIntensity = on ? 1.6 : 0; };
  return {
    group, ceiling, doors: [door],
    story: {
      liftShadowShow: () => { shadow.visible = true; },
      liftShadowHide: () => { shadow.visible = false; },
      liftCall: () => { light(call, true); show(1); },
      liftOpen: () => { door.target = 1; light(call, false); },
      liftClose: () => { door.target = 0; },
      liftLit3: () => light(keys[2], true),
      liftRide: () => { ride = 0; },
      liftFloor3: () => { ride = -1; show(3); light(keys[2], false); hall.visible = false; corridor.visible = true; },
    },
    update: (dt, t) => { lobby.update(dt, t); if (ride >= 0) { ride += dt; show(ride < 2 ? 1 : ride < 4.5 ? 2 : 3); } },
    look: { faceFill: [0xffe6cc, 0.5], bg: 0x07060a, fog: [0x140c08, 0.014], hemi: [0xffd9ae, 0x1a1420, 0.75], sun: null, exposure: 1.1, bloom: 0.3 },
    spawn: { ari: [1, 0, 6.8, Math.PI], lina: [-0.7, 0, 8, Math.PI], attendant: [0, 0, 11, Math.PI] },
    shots: {
      establishing: { from: [0, 3.6, 12], to: [0, 3.2, 8.5], look: [0, 2.4, -5], fov: 48 },
      medium: { from: [-3.6, 2.2, 1], look: [1.2, 1.6, -3.4], fov: 44 },
      closeup: { from: [1.2, 5, -0.5], to: [0.7, 5, -1.5], look: [0, 5.1, -4.6], fov: 30, dof: true },
      ots: { from: [-1.8, 2.4, 2.6], look: [0, 2, -5], fov: 40, dof: true },
      static: { from: [-6, 2, 4], look: [1, 2, -4.5], fov: 48 },
    },
  };
}

export function buildSecret404() {
  const group = new THREE.Group(), ceiling = [];
  for (let i = 0; i < 3; i++) { const m = corridorModule(i, { lamps: false, liftRight: i === 0 }); group.add(m.group); ceiling.push(m.ceiling); }
  const b = new Builder(), z = -20;
  b.box('black', 1.55, 4.5, 0.4, -1.5, 2.25, z).box('black', 1.55, 4.5, 0.4, 1.5, 2.25, z).box('black', 1.6, 1.4, 0.4, 0, 3.85, z);
  b.box('red', 0.14, 3.2, 0.2, -0.98, 1.6, z + 0.25).box('red', 0.14, 3.2, 0.2, 0.98, 1.6, z + 0.25).box('red', 2.1, 0.14, 0.2, 0, 3.2, z + 0.25);
  b.box('red', 1.8, 3.1, 0.1, 0, 1.55, z - 0.6);
  group.add(b.build());
  createInnerWall(group, 4.4, 4.5, 4);
  const red = owned(new THREE.MeshStandardMaterial({ color: 0x5a0d0d, emissive: 0x3a0303, roughness: 0.6 }));
  const glow = owned(new THREE.MeshStandardMaterial({ color: 0x200000, emissive: 0xff5a3a, emissiveIntensity: 0.9 }));
  const door = createSwingDoor(group, 0, 0, z + 0.3, { w: 1.8, h: 3.1, material: red, label: '404', labelColor: glow });
  const lights = [[-2, 4.5], [-8, 6], [-18.6, 16]].map(([lz, i]) => { const l = new THREE.PointLight(0xff2418, i, 11, 1.3); l.position.set(0, 3.4, lz); group.add(l); return l; });
  // tanda halus: cahaya dingin di celah bawah pintu, padahal di balik dinding tidak ada jendela
  const seepMat = owned(new THREE.MeshStandardMaterial({ color: 0x0a1014, emissive: 0x9fd4ff, emissiveIntensity: 0.18 }));
  const seep = box(1.6, 0.03, 0.05, seepMat, 0, 0.02, z + 0.42);
  seep.castShadow = false;
  group.add(seep);
  // cahaya pintu putih di ujung lorong yang berlawanan; baru muncul setelah adegan 404 selesai
  const glowWhite = new THREE.Group();
  const pane = box(1.5, 3, 0.05, owned(new THREE.MeshBasicMaterial({ color: 0xf2f6ff, fog: false })), 0, 1.5, 3.6); pane.castShadow = false;
  const spill = new THREE.PointLight(0xdfe8ff, 14, 12, 1.3); spill.position.set(0, 2, 2.6);
  glowWhite.add(pane, spill); glowWhite.visible = false; group.add(glowWhite);
  const restZ = door.pivot.position.z;
  let knock = 0;
  return {
    group, ceiling, doors: [door],
    story: { knock: () => { knock = 2.4; }, whiteGlow: () => { glowWhite.visible = true; } },
    anomalies: anomalies404,
    update: (dt, t) => {
      lights[1].intensity = Math.sin(t * 1.7) > 0.85 && Math.sin(t * 37) > 0 ? 1 : 6;
      if (knock <= 0) return;
      knock = Math.max(0, knock - dt);
      const hit = knock > 0 && (2.4 - knock) % 0.8 < 0.18; // tiga ketukan dari dalam
      door.pivot.position.z = restZ + (hit ? 0.035 : 0);
      door.handle.rotation.z = -0.8 * Math.sin((Math.PI * (2.4 - knock)) / 2.4);
      seepMat.emissiveIntensity = hit ? 0.7 : 0.18;
    },
    look: { faceFill: [0xe8ecff, 0.9], bg: 0x050000, fog: [0x1c0303, 0.04], hemi: [0xff6a58, 0x0c0306, 0.55], sun: null, exposure: 1.1, bloom: 0.55 },
    spawn: { ari: [-0.5, 0, -12, Math.PI], lina: [0.7, 0, -10.6, Math.PI], attendant: null },
    shots: {
      establishing: { from: [0, 2.6, 3], look: [0, 1.6, -20], fov: 40 },
      dolly: { from: [0, 2, -2], to: [0, 2, -14], look: [0, 1.9, -20], fov: 46 },
      ots: { from: [-1.2, 2.4, -9.4], look: [0, 1.8, -20], fov: 36, dof: true },
      closeup: { from: [0.3, 3.3, -15.8], to: [0, 3.2, -16.4], look: [0, 2.55, -20], fov: 36, dof: true },
    },
  };
}

export function buildEnding() {
  const b = new Builder(), z = -6;
  b.box('floorWood', 12, 0.4, 20, 0, -0.2, 0);
  for (const s of [-1, 1]) b.box('stoneDark', 5, 6, 0.5, s * 3.5, 3, z).box('stoneDark', 0.4, 6, 20, s * 6, 3, 0).box('trim', 0.25, 3.7, 0.65, s * 1.12, 1.85, z);
  b.box('stoneDark', 2, 2.4, 0.5, 0, 4.8, z).box('trim', 2.5, 0.25, 0.65, 0, 3.72, z);
  const group = b.build();
  const white = owned(new THREE.MeshBasicMaterial({ color: 0xdcebff, fog: false }));
  const portal = box(2.1, 3.6, 0.1, white, 0, 1.8, z - 0.5);
  portal.castShadow = false;
  group.add(portal);
  const door = createSwingDoor(group, 0, 0, z + 0.3, { w: 2, h: 3.6, material: 'white', passable: true });
  const light = new THREE.SpotLight(0xcfe2ff, 0, 30, 0.7, 0.6, 1.1);
  light.position.set(0, 3, z - 0.3); light.target.position.set(0, 0, 4); light.castShadow = true;
  group.add(light, light.target);
  const base = door.apply;
  door.apply = (v) => { base(v); light.intensity = 4 + v * 45; };
  door.target = door.value = 1; door.apply(1);
  return {
    group, doors: [door], update: () => {},
    look: { faceFill: [0xcfe0ff, 0], bg: 0x02040a, fog: [0x0a1428, 0.035], hemi: [0x5670a8, 0x05050a, 0.35], sun: null, exposure: 1.05, bloom: 0.4 },
    spawn: { ari: [-0.5, 0, 0.6, Math.PI], lina: [0.9, 0, 1.2, Math.PI], attendant: null },
    shots: {
      static: { from: [0, 1.7, 8], look: [0, 1.7, -6], fov: 36 },
      dolly: { from: [0, 1.8, 10], to: [0, 1.7, 1], look: [0, 1.7, -6], fov: 38 },
      medium: { from: [3, 1.9, -0.5], look: [0, 1.5, -5], fov: 44 },
    },
  };
}
