// Satu-satunya kabin lift hotel: dipakai di lobi (EV-03), lantai 3 (EV-04), basement, dan lantai 4.
// Lokal: muka pintu di z = 0, kabin ke arah -z. Lebar 3,4 · dalam 3,2 · tinggi 4,4 · bukaan pintu 1,56.
import * as THREE from 'three';
import { Builder, box, textSign } from '../../../core/AssetManager.js';
import { createVoxelLamp } from '../../../components/environment/builders.js';

export function createCab(place) {
  const b = new Builder();
  b.box('metal', 3.4, 0.4, 3.2, 0, -0.18, -1.6).box('woodDark', 3.4, 4.4, 0.2, 0, 2.2, -3.2).box('woodDark', 3.4, 0.2, 3.2, 0, 4.4, -1.6);
  for (const s of [-1, 1]) {
    b.box('wood', 0.2, 4.4, 3.2, s * 1.7, 2.2, -1.6).box('gold', 0.06, 0.1, 2.9, s * 1.57, 1.05, -1.7);
    b.box('metal', 0.95, 3.15, 0.16, s * 1.25, 1.575, 0.06).box('gold', 0.1, 3.25, 0.2, s * 0.8, 1.62, 0.07);
  }
  b.box('metal', 3.4, 1.35, 0.16, 0, 3.8, 0.06).box('metal', 0.1, 1, 0.5, 1.58, 1.6, -0.7);
  createVoxelLamp(b, 'ceiling', 0, 4.2, -1.8, { intensity: 8, distance: 5.5 });
  const group = b.build();
  // tombol 1-3: panel yang sama di setiap lantai
  const keys = [1.35, 1.6, 1.85].map((y) => {
    const m = box(0.08, 0.16, 0.16, 'metal', 1.5, y, -0.7);
    m.material = new THREE.MeshStandardMaterial({ color: 0x6b6f76, emissive: 0xffa030, emissiveIntensity: 0 }); m.material.userData.owned = true; m.userData.owned = true;
    group.add(m); return m;
  });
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
  /** 0 = tertutup, 1 = terbuka. */
  const set = (v) => { open = v; const k = v * v * (3 - 2 * v); for (const { m, s } of panels) m.position.x = s * (0.39 + k * 0.78); };
  return {
    group, set,
    light: (i, on) => { keys[i].material.emissiveIntensity = on ? 1.6 : 0; },
    show: (n) => digits.forEach((m) => { m.visible = m.userData.floor === n; }),
    open: () => { target = 1; },
    close: () => { target = 0; },
    get amount() { return open; },
    update(dt) {
      if (open === target) return;
      set(target > open ? Math.min(target, open + dt / 1.1) : Math.max(target, open - dt / 1.1));
    },
  };
}

