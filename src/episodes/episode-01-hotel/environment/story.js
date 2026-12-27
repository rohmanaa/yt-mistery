// Lokasi penting cerita dari Episode Storyboard: lift, pintu merah 404, pintu bercahaya.
import * as THREE from 'three';
import { Builder, box, textSign } from '../../../core/AssetManager.js';
import { createVoxelText, createVoxelLamp, createVoxelFurniture as furn, createSwingDoor, Door } from '../../../components/environment/builders.js';
import { createVoxelProp as prop, createTrolley } from '../props/hotelProps.js';
import { corridorModule } from './corridor.js';
import { anomalies404 } from '../scripts/anomalies.js';

const owned = (m) => { m.userData.owned = true; return m; };

export function buildLift() {
  const b = new Builder(), top = new Builder();
  b.box('tile', 16, 0.4, 12, 0, -0.2, 0).box('carpet', 4, 0.05, 8, 0, 0.025, 1);
  for (const s of [-1, 1]) b.box('wallpaper', 5.9, 6, 0.5, s * 5.05, 3, -5).box('woodDark', 5.9, 1.6, 0.15, s * 5.05, 0.8, -4.7).box('wallpaper', 0.5, 6, 12, s * 8.2, 3, 0);
  b.box('wallpaper', 4.2, 1.7, 0.5, 0, 5.15, -5);
  b.box('black', 4.2, 4.3, 0.2, 0, 2.15, -6.4).box('metal', 4.2, 0.3, 1.4, 0, 0, -5.8);
  for (const s of [-1, 1]) b.box('metal', 0.35, 4.3, 0.6, s * 2.25, 2.15, -4.9);
  b.box('metal', 4.85, 0.35, 0.6, 0, 4.45, -4.9).box('black', 1.1, 0.8, 0.2, 0, 5.15, -4.7);
  createVoxelText(b, '1', 0, 4.95, -4.55, 0.11, 'red');
  b.box('metal', 0.5, 0.9, 0.15, 3.1, 1.6, -4.7).box('red', 0.16, 0.16, 0.1, 3.1, 1.75, -4.6).box('lamp', 0.16, 0.16, 0.1, 3.1, 1.4, -4.6);
  for (const x of [-4.6, 4.6]) createVoxelLamp(b, 'wall', x, 3.6, -4.5, { intensity: 8 });
  createTrolley(b, -5, -2.8);
  prop(b, 'plant', 6.8, 0, -3.8); furn(b, 'chair', 6.5, -1, { ry: -Math.PI / 2 });
  createVoxelLamp(top, 'ceiling', 0, 5.9, -1, { intensity: 14, distance: 14 });
  top.box('woodDark', 17, 0.3, 12.5, 0, 6.15, 0);
  const group = b.build(), ceiling = top.build();
  group.add(ceiling);
  const door = new Door();
  const panels = [-1, 1].map((s) => { const m = box(2.1, 4.3, 0.2, 'metal', 0, 2.15, -5.1); m.material = owned(new THREE.MeshStandardMaterial({ color: 0x7d838c, metalness: 0.35, roughness: 0.6 })); m.userData.side = s; group.add(m); return m; });
  door.apply = (v) => panels.forEach((m) => { m.position.x = m.userData.side * (1.05 + v * 1.9); });
  return {
    group, ceiling, doors: [door], update: () => {},
    look: { bg: 0x07060a, fog: [0x140c08, 0.014], hemi: [0xffd9ae, 0x1a1420, 0.75], sun: null, exposure: 1.1, bloom: 0.4 },
    spawn: { ari: [-0.8, 0, 0, Math.PI], lina: [1.1, 0, 0.8, Math.PI], attendant: [0, 0.15, -5.8, 0] },
    shots: {
      establishing: { from: [0, 3.6, 9], to: [0, 3.2, 7.5], look: [0, 2.4, -5], fov: 48 },
      medium: { from: [3.6, 2.2, 3], look: [-0.4, 1.6, -2], fov: 44 },
      closeup: { from: [1.2, 5, -0.5], to: [0.7, 5, -1.5], look: [0, 5.1, -4.6], fov: 30, dof: true },
      ots: { from: [-1.8, 2.4, 2.6], look: [0, 2, -5], fov: 40, dof: true },
      static: { from: [-6, 2, 4], look: [1, 2, -4.5], fov: 48 },
    },
  };
}

export function buildSecret404() {
  const group = new THREE.Group(), ceiling = [];
  for (let i = 0; i < 3; i++) { const m = corridorModule(i, { lamps: false }); group.add(m.group); ceiling.push(m.ceiling); }
  const b = new Builder(), z = -20;
  b.box('black', 1.55, 4.5, 0.4, -1.5, 2.25, z).box('black', 1.55, 4.5, 0.4, 1.5, 2.25, z).box('black', 1.6, 1.4, 0.4, 0, 3.85, z);
  b.box('red', 0.14, 3.2, 0.2, -0.98, 1.6, z + 0.25).box('red', 0.14, 3.2, 0.2, 0.98, 1.6, z + 0.25).box('red', 2.1, 0.14, 0.2, 0, 3.2, z + 0.25);
  b.box('red', 1.8, 3.1, 0.1, 0, 1.55, z - 0.6);
  group.add(b.build());
  const red = owned(new THREE.MeshStandardMaterial({ color: 0x5a0d0d, emissive: 0x3a0303, roughness: 0.6 }));
  const glow = owned(new THREE.MeshStandardMaterial({ color: 0x200000, emissive: 0xff5a3a, emissiveIntensity: 0.9 }));
  const door = createSwingDoor(group, 0, 0, z + 0.3, { w: 1.8, h: 3.1, material: red, label: '404', labelColor: glow });
  // isian biru dingin agar wajah terbaca di lorong merah, plus cahaya hangat tipis seperti lampu dinding
  for (const [x, y, lz, color, i] of [[1.5, 2.3, -17.2, 0x7f9cff, 5], [-1.5, 2.4, -14, 0x7f9cff, 2.5], [1.7, 2.6, -11, 0xffa04a, 3]]) {
    const fill = new THREE.PointLight(color, i, 6, 1.4); fill.position.set(x, y, lz); group.add(fill);
  }
  const lights = [[-2, 4.5], [-8, 6], [-18.6, 16]].map(([lz, i]) => { const l = new THREE.PointLight(0xff2418, i, 11, 1.3); l.position.set(0, 3.4, lz); group.add(l); return l; });
  // tanda halus: cahaya dingin di celah bawah pintu, padahal di balik dinding tidak ada jendela
  const seepMat = owned(new THREE.MeshStandardMaterial({ color: 0x0a1014, emissive: 0x9fd4ff, emissiveIntensity: 0.18 }));
  const seep = box(1.6, 0.03, 0.05, seepMat, 0, 0.02, z + 0.42);
  seep.castShadow = false;
  group.add(seep);
  const restZ = door.pivot.position.z;
  let knock = 0;
  return {
    group, ceiling, doors: [door],
    story: { knock: () => { knock = 2.4; } },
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
    look: { bg: 0x050000, fog: [0x1c0303, 0.04], hemi: [0xff6a58, 0x0c0306, 0.55], sun: null, exposure: 1.1, bloom: 0.55 },
    spawn: { ari: [-0.5, 0, -12, Math.PI], lina: [0.7, 0, -10.6, Math.PI], attendant: null },
    shots: {
      establishing: { from: [0, 2.6, 3], look: [0, 1.6, -20], fov: 40 },
      dolly: { from: [0, 2, -2], to: [0, 2, -14], look: [0, 1.9, -20], fov: 46 },
      ots: { from: [-1.2, 2.4, -9.4], look: [0, 1.8, -20], fov: 36, dof: true },
      closeup: { from: [0.3, 2.3, -15.8], to: [0, 2.3, -16.6], look: [0, 2.3, -20], fov: 36, dof: true },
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
  const faceFill = new THREE.PointLight(0xbfd4ff, 7, 5, 1.2); faceFill.position.set(1.2, 2.4, -5.3); group.add(faceFill); // wajah menghadap pintu tetap terbaca
  const base = door.apply;
  door.apply = (v) => { base(v); light.intensity = 4 + v * 34; };
  door.target = door.value = 1; door.apply(1);
  return {
    group, doors: [door], update: () => {},
    look: { bg: 0x02040a, fog: [0x0a1428, 0.035], hemi: [0x5670a8, 0x05050a, 0.35], sun: null, exposure: 1.05, bloom: 0.8 },
    spawn: { ari: [-0.5, 0, -3.6, Math.PI], lina: [0.9, 0, -3.2, Math.PI], attendant: null },
    shots: {
      static: { from: [0, 1.7, 8], look: [0, 1.7, -6], fov: 36 },
      dolly: { from: [0, 1.8, 10], to: [0, 1.7, 1], look: [0, 1.7, -6], fov: 38 },
      medium: { from: [3, 1.9, -0.5], look: [0, 1.5, -5], fov: 44 },
    },
  };
}
