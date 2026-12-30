import { createGuestBook } from '../props/guestBook.js';
// Lokasi penting cerita dari Episode Storyboard: lift, pintu merah 404, pintu bercahaya.
import * as THREE from 'three';
import { Builder, box, textSign } from '../../../core/AssetManager.js';
import { createVoxelText, createVoxelLamp, createSwingDoor, createInnerWall, Door } from '../../../components/environment/builders.js';
import { corridorModule } from './corridor.js';
import { buildLobby } from './lobby.js';
import { createSilhouette } from '../entities/silhouette.js';
import { createCab } from './liftCabin.js';
import { LIFT_PLAN, placeAt } from './hotelPlan.js';
import { anomalies404 } from '../scripts/anomalies.js';

const owned = (m) => { m.userData.owned = true; return m; };

export function buildLift() {
  // satu set menerus: lobi/ruang lift (z > -5), kabin (z -5.3..-8.8), lalu koridor lantai 3 menggantikan lobi saat pintu tertutup
  const f = new Builder();
  const cab = createCab({ x: 0, z: -5, ry: 0 });
  for (const s of [-1, 1]) f.box('metal', 0.35, 4.3, 0.6, s * 2.25, 2.15, -4.9);
  f.box('metal', 4.85, 0.35, 0.6, 0, 4.45, -4.9);
  for (const s of [-1, 1]) f.box('wallpaper', 0.5, 4.3, 0.2, s * 1.95, 2.15, -5.02); // sisa bukaan dinding lobi di kiri-kanan pintu
  f.box('woodDark', 0.55, 1.2, 0.35, 2.1, 1.6, -4.85).box('metal', 0.35, 0.8, 0.15, 2.1, 1.6, -4.66);
  for (const x of [-3, 3]) createVoxelLamp(f, 'wall', x, 3.6, -4.7, { intensity: 8 });

  // ruang di depan lift adalah lobi EV-02 yang sama (satu geometri): seberang resepsionis tetap pintu masuk
  const lobby = buildLobby({ liftSet: true });
  placeAt(lobby.group, { x: -LIFT_PLAN.x, z: LIFT_PLAN.z });
  const hall = new THREE.Group(), fill = new THREE.PointLight(0xffc98a, 14, 14, 1.4);
  fill.position.set(0, 5.5, -1);
  hall.add(lobby.group, fill);
  const group = f.build(), ceiling = lobby.ceiling;
  // koridor lantai 3 = modul yang sama dengan EV-04, diputar: ujung z=+4 koridor bertemu pintu lift di z=-5
  const corridor = new THREE.Group();
  for (let i = 0; i < 3; i++) corridor.add(corridorModule(i, { lamps: i < 2 }).group);
  corridor.rotation.y = Math.PI; corridor.position.z = -1;
  corridor.visible = false; group.add(hall, cab.group, corridor);

  const show = (n) => cab.show(String(n));
  show(2);
  const lamp = (x, y, z) => { const m = box(0.1, 0.2, 0.2, 'metal', x, y, z); m.material = owned(new THREE.MeshStandardMaterial({ color: 0x6b6f76, emissive: 0xffa030, emissiveIntensity: 0 })); group.add(m); return m; };
  const call = lamp(2.1, 1.6, -4.56);
  let ride = -1;

  // bayangan hitam di sudut belakang kabin: hanya terlihat selama Lina merasa "sudah ditunggu"
  const shadow = createSilhouette({ scale: 0.82 });
  shadow.position.set(0.45, 0, -7.85);
  shadow.traverse((o) => { if (o.isMesh) { o.material.transparent = true; o.material.opacity = 0.78; o.material.depthWrite = false; } });
  group.add(shadow);

  const door = new Door();
  door.apply = (v) => cab.set(v);
  const light = (m, on) => { m.material.emissiveIntensity = on ? 1.6 : 0; };
  return {
    group, ceiling, doors: [door],
    story: {
      liftShadowShow: () => { shadow.visible = true; },
      liftShadowHide: () => { shadow.visible = false; },
      liftCall: () => { light(call, true); show(1); },
      liftOpen: () => { door.target = 1; light(call, false); },
      liftClose: () => { door.target = 0; },
      liftLit3: () => cab.light(2, true),
      liftRide: () => { ride = 0; },
      liftFloor3: () => { ride = -1; show(3); cab.light(2, false); hall.visible = false; corridor.visible = true; },
    },
    update: (dt, t) => { lobby.update(dt, t); if (ride >= 0) { ride += dt; show(ride < 2 ? 1 : ride < 4.5 ? 2 : 3); } },
    look: { grade: { tint: [1.03, 1, 0.95], saturation: 0.93, contrast: 1.04 }, faceFill: [0xffe6cc, 0.5], bg: 0x07060a, fog: [0x140c08, 0.014], hemi: [0xffd9ae, 0x1a1420, 0.75], sun: null, exposure: 1.1, bloom: 0.3 },
    spawn: { ari: [1, 0, 6.8, Math.PI], lina: [-0.7, 0, 8, Math.PI], attendant: [0, 0, 11, Math.PI] },
    shots: {
      establishing: { from: [0, 3.6, 12], to: [0, 3.2, 8.5], look: [0, 2.4, -5], fov: 48 },
      medium: { from: [-3.6, 2.2, 1], look: [1.2, 1.6, -3.4], fov: 44 },
      closeup: { from: [1.2, 3.3, -0.5], to: [0.7, 3.4, -1.5], look: [0, 3.55, -4.8], fov: 30, dof: true },
      ots: { from: [-1.8, 2.4, 2.6], look: [0, 2, -5], fov: 40, dof: true },
      static: { from: [-6, 2, 4], look: [1, 2, -4.5], fov: 48 },
    },
  };
}

/**
 * Pintu putih di ujung lorong: pintu sungguhan di dinding, dengan ruang terang di belakangnya.
 * Ruang lokal: muka pintu menghadap +z. Dipakai lorong 404 (EV-07) dan adegan di depan pintu (EV-08).
 */
function createWhiteEnd(parent, z, ry = 0, { stairs = false } = {}) {
  const g = new THREE.Group();
  g.position.z = z; g.rotation.y = ry;
  const b = new Builder();
  for (const s of [-1, 1]) {
    b.box('wallpaper', 1.45, 4.5, 0.4, s * 1.675, 2.25, 0).box('black', 0.1, stairs ? 6 : 3.3, stairs ? 4.4 : 2, s * 1.05, stairs ? 3 : 1.65, stairs ? -2.4 : -1.2);
    b.box('trim', 0.18, 3.3, 0.55, s * 1.04, 1.65, 0.05);
  }
  b.box('wallpaper', 1.9, 1.3, 0.4, 0, 3.85, 0).box('trim', 2.26, 0.16, 0.55, 0, 3.28, 0.05).box('floorWood', 2.2, 0.4, 2.2, 0, -0.2, -1.2);
  // tangga tersembunyi: anak tangga naik ke dalam cahaya
  if (stairs) for (let i = 0; i < 9; i++) b.box('stone', 2, (i + 1) * 0.2, 0.34, 0, (i + 1) * 0.1, -0.47 - i * 0.34).box('trim', 2, 0.04, 0.05, 0, (i + 1) * 0.2, -0.32 - i * 0.34);
  g.add(b.build());
  const pane = box(2.1, stairs ? 4.6 : 3.3, 0.05, owned(new THREE.MeshBasicMaterial({ color: stairs ? 0xaebfdc : 0xe4efff, fog: false })), 0, stairs ? 4 : 1.65, stairs ? -4.6 : -2.2);
  pane.castShadow = false;
  g.add(pane);
  const door = createSwingDoor(g, 0, 0, 0.12, { w: 1.9, h: 3.2, material: 'white', passable: true });
  door.handle.visible = false; // tidak ada gagang
  // selalu ada di adegan (intensitas 0) agar shader tidak dikompilasi ulang saat pintu terbuka
  const light = new THREE.PointLight(0xcfe0ff, 0, 16, 1.2);
  light.position.set(0, 2.2, 0.9);
  g.add(light);
  parent.add(g);
  let open = 0, goal = 0, speed = 0.14;
  const pose = () => {
    const k = open * open * (3 - 2 * open);
    door.pivot.rotation.y = k * 1.7; // berayun menjauh, ke dalam cahaya
    pane.visible = open > 0;
    light.intensity = k * (stairs ? 5 : 40); // lorong 404: pintunya hanya renggang
  };
  pose();
  return {
    door,
    /** amount 0..1; instant untuk keadaan awal adegan. */
    openTo(amount, { instant = false, rate = 0.14 } = {}) { goal = amount; speed = rate; if (instant) { open = amount; pose(); } },
    update(dt) { if (open === goal) return; open = Math.min(goal, open + dt * speed); pose(); },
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
  // lorong berlanjut ke belakang mereka; ujungnya jauh dari lift
  for (const i of [-1, -2]) { const m = corridorModule(i, { lamps: false }); group.add(m.group); ceiling.push(m.ceiling); }
  const white = createWhiteEnd(group, 20, Math.PI);
  const farRed = new THREE.PointLight(0xff2418, 5, 13, 1.3);
  farRed.position.set(0, 3.4, 11);
  group.add(farRed);
  const red = owned(new THREE.MeshStandardMaterial({ color: 0x5a0d0d, emissive: 0x3a0303, roughness: 0.6 }));
  const glow = owned(new THREE.MeshStandardMaterial({ color: 0x200000, emissive: 0xff5a3a, emissiveIntensity: 0.9 }));
  const door = createSwingDoor(group, 0, 0, z + 0.3, { w: 1.8, h: 3.1, material: red, label: '404', labelColor: glow });
  const lights = [[-2, 4.5], [-8, 6], [-18.6, 16]].map(([lz, i]) => { const l = new THREE.PointLight(0xe83a2c, i, 11, 1.3); l.position.set(0, 3.4, lz); group.add(l); return l; });
  // tanda halus: cahaya dingin di celah bawah pintu, padahal di balik dinding tidak ada jendela
  const seepMat = owned(new THREE.MeshStandardMaterial({ color: 0x0a1014, emissive: 0x9fd4ff, emissiveIntensity: 0.18 }));
  const seep = box(1.6, 0.03, 0.05, seepMat, 0, 0.02, z + 0.42);
  seep.castShadow = false;
  group.add(seep);
  // sesudah ketukan: dua bayangan kaki lewat di celah bawah pintu
  const shade = owned(new THREE.MeshStandardMaterial({ color: 0x000000, roughness: 1 }));
  const feet = [-0.17, 0.17].map((dx) => { const m = box(0.2, 0.1, 0.02, shade, dx, 0.05, z + 0.455); m.castShadow = false; m.visible = false; group.add(m); return [m, dx]; });
  // pendar di lantai: makin jauh dari celah makin pudar
  const spill = Array.from({ length: 9 }, (_, i) => {
    const opacity = 0.11 * (1 - i / 9) ** 2;
    const m = box(1.55 + i * 0.03, 0.002, 0.05, owned(new THREE.MeshBasicMaterial({ color: 0x8fbce8, transparent: true, opacity, depthWrite: false, blending: THREE.AdditiveBlending })), 0, 0.056, z + 0.47 + i * 0.05);
    m.castShadow = false; m.visible = false; group.add(m);
    return m;
  });
  // sisipan cold open: buku tamu 307 (benda yang sama) terbuka di halaman nama
  const desk = new Builder();
  desk.box('woodDark', 1.4, 0.12, 1.2, 30, 1.03, 0).box('wood', 1.2, 0.05, 1, 30, 1.09, 0);
  group.add(desk.build());
  const guest = createGuestBook();
  guest.group.name = 'buku-cold-open';
  guest.group.position.set(30, 1.115, 0);
  guest.open(); guest.update(2);
  group.add(guest.group);
  const lamp = new THREE.PointLight(0xffb45a, 3, 4, 1.4);
  lamp.position.set(30.7, 2.2, 0.6); group.add(lamp);
  let passing = 0;
  const restZ = door.pivot.position.z;
  let knock = 0, opening = 0;
  return {
    group, ceiling, doors: [door],
    story: {
      knock: () => { knock = 2.4; passing = 4.4; },
      peek: () => { passing = 4.4; }, // saat Ari mengintip: cahaya dan bayangan kaki lewat lagi, pintu tetap tertutup
      // pemicu: lampu ujung lorong meredup, lalu pintu putih di sana terbuka pelan
      whiteGlow: () => { opening = 1.6; white.openTo(0.28); },
    },
    anomalies: anomalies404,
    update: (dt, t) => {
      lights[1].intensity = Math.sin(t * 1.7) > 0.85 && Math.sin(t * 37) > 0 ? 1 : 6;
      white.update(dt);
      if (opening > 0) {
        opening = Math.max(0, opening - dt);
        farRed.intensity = opening > 0 && Math.sin(opening * 29) > 0 ? 5 : 0.4;
      }
      if (passing > 0) {
        passing = Math.max(0, passing - dt);
        const age = 4.4 - passing, on = age > 0.5 && passing > 0;
        seep.scale.y = on ? 0.07 : 0.03; seep.position.y = on ? 0.04 : 0.02;
        spill.forEach((m) => { m.visible = on; });
        if (on) seepMat.emissiveIntensity = 0.42;
        feet.forEach(([m, dx], i) => { m.visible = on; m.position.x = -0.55 + dx + Math.min(1, age / 3.6) * 1.1 + Math.sin(age * 5 + i * Math.PI) * 0.03; });
        if (!on && knock <= 0) seepMat.emissiveIntensity = 0.18;
      }
      if (knock <= 0) return;
      knock = Math.max(0, knock - dt);
      const hit = knock > 0 && (2.4 - knock) % 0.8 < 0.18; // tiga ketukan dari dalam
      door.pivot.position.z = restZ + (hit ? 0.035 : 0);
      door.handle.rotation.z = -0.8 * Math.sin((Math.PI * (2.4 - knock)) / 2.4);
      if (passing <= 0 || 4.4 - passing <= 0.5) seepMat.emissiveIntensity = hit ? 0.7 : 0.18;
    },
    look: { grade: { tint: [1, 0.99, 0.99], saturation: 0.86, contrast: 1.05 }, faceFill: [0xe8ecff, 0.9], bg: 0x050000, fog: [0x1c0303, 0.04], hemi: [0xd19a92, 0x221a26, 1.35], sun: null, exposure: 1.2, bloom: 0.4 },
    spawn: { ari: [-0.5, 0, -12, Math.PI], lina: [0.7, 0, -10.6, Math.PI], attendant: null },
    shots: {
      establishing: { from: [0, 2.6, 3], look: [0, 1.6, -20], fov: 40 },
      dolly: { from: [0, 2, -2], to: [0, 2, -14], look: [0, 1.9, -20], fov: 46 },
      ots: { from: [-1.2, 2.4, -9.4], look: [0, 1.8, -20], fov: 36, dof: true },
      closeup: { from: [0.3, 3.3, -15.8], to: [0, 3.2, -16.4], look: [0, 2.55, -20], fov: 36, dof: true },
    },
  };
}

/** Di depan pintu putih: ujung lorong yang sama dengan yang terlihat dari pintu 404. */
export function buildEnding() {
  const group = new THREE.Group(), corridor = new THREE.Group(), ceiling = [];
  corridor.position.z = 2;
  for (const i of [-1, 0, 1]) { const m = corridorModule(i, { lamps: false }); corridor.add(m.group); ceiling.push(m.ceiling); }
  group.add(corridor);
  const white = createWhiteEnd(group, -6, 0, { stairs: true });
  white.openTo(0.28, { instant: true }); // hanya renggang
  for (const [z, i] of [[-1.5, 2], [6, 6]]) { const l = new THREE.PointLight(0xff2418, i, 11, 1.3); l.position.set(0, 3.4, z); group.add(l); }
  return {
    group, ceiling,
    story: { whiteOpen: () => white.openTo(1, { rate: 0.2 }) },
    update: (dt) => white.update(dt),
    look: { grade: { tint: [0.97, 0.99, 1.03], saturation: 0.85, contrast: 1.03 }, faceFill: [0xcfe0ff, 0.35], bg: 0x040102, fog: [0x14060a, 0.035], hemi: [0xb46a72, 0x0a0508, 0.5], sun: null, exposure: 1.05, bloom: 0.45 },
    spawn: { ari: [-0.5, 0, 4, Math.PI], lina: [0.9, 0, 4.6, Math.PI], attendant: null },
    shots: {
      static: { from: [0, 1.7, 8], look: [0, 1.7, -6], fov: 36 },
      dolly: { from: [0, 1.8, 10], to: [0, 1.7, 1], look: [0, 1.7, -6], fov: 38 },
      medium: { from: [1.5, 2.1, 0.2], look: [0, 1.5, -5], fov: 46 },
    },
  };
}
