// Satu daun pintu berengsel + kusen diam + bidang ambang, dipakai pintu 307 di lorong dan di dalam kamar.
import * as THREE from 'three';
import { Builder, textSign } from '../../../core/AssetManager.js';

/** (x, z): tengah pintu · ry: arah muka pintu · beyond: warna ruang di balik pintu. */
export function createRoomDoor({ x, z, ry, w = 1.5, h = 2.7, number, beyond = 0x070405 }) {
  const group = new THREE.Group();
  group.position.set(x, 0, z); group.rotation.y = ry;
  const frame = new Builder();
  for (const s of [-1, 1]) frame.box('woodDark', 0.2, h + 0.2, 0.26, s * (w / 2 + 0.1), h / 2 + 0.1, 0.05);
  frame.box('woodDark', w + 0.4, 0.22, 0.26, 0, h + 0.11, 0.05);
  const dark = new THREE.Mesh(new THREE.PlaneGeometry(w + 1.4, h + 0.2), new THREE.MeshBasicMaterial({ color: beyond }));
  dark.material.userData.owned = true;
  dark.position.set(0, h / 2, -1.35); // di belakang ambang: daun pintu terlihat saat berayun
  const parts = new Builder();
  parts.box('wood', w, h, 0.1, w / 2, h / 2, 0.11);
  for (const y of [0.75, 1.95]) parts.box('woodDark', w * 0.65, 0.75, 0.05, w / 2, y, 0.18);
  parts.box('gold', 0.14, 0.14, 0.14, w * 0.82, 1.3, 0.24);
  if (number) { const sign = textSign([String(number)], 0.7, 0.34, { glow: false, bg: '#c99a32', color: '#241208' }); sign.position.set(w / 2, 2.3, 0.22); parts.add(sign); }
  const leaf = parts.build();
  leaf.position.x = -w / 2; // engsel di tepi kiri daun
  group.add(frame.build(), dark, leaf);
  let open = 0, target = 0;
  return {
    group,
    open: () => { target = 1; },
    close: () => { target = 0; },
    get amount() { return open; },
    update(dt) {
      if (open === target) return;
      open = target > open ? Math.min(target, open + dt / 1.4) : Math.max(target, open - dt / 1.4);
      leaf.rotation.y = 1.5 * open * open * (3 - 2 * open); // berayun menjauhi sisi muka
    },
  };
}
