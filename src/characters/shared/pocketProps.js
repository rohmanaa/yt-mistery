// Brosur dan kartu kunci Ari: benda fisik yang selalu ada di suatu tempat (saku jaket atau tangan).
import * as THREE from 'three';
import { textSign } from '../../core/AssetManager.js';
import { reachArm } from './states.js';

const BROCHURE_AT = new THREE.Vector3(0.45, 0.35, 1.15); // ruang Chest: di depan dada, di bawah dagu

function make(name, where) {
  if (where === 'hand') { // terbuka: hanya tiga lantai, tanpa rute ke mana pun
    const page = textSign(['RIVERMIST', 'LANTAI 3', '307 307 307', 'LANTAI 2', 'LANTAI 1'], 1.25, 1.35, { glow: false, bg: '#d9cba6', color: '#2b1a10' });
    const sheet = new THREE.Group(); // kertas punya punggung: tetap terlihat dari depan
    const back = new THREE.Mesh(new THREE.BoxGeometry(1.29, 1.39, 0.06), new THREE.MeshStandardMaterial({ color: 0xc9b98f, emissive: 0x2a2416 }));
    back.position.z = -0.05; sheet.add(back, page);
    sheet.position.copy(BROCHURE_AT);
    sheet.rotation.set(-0.7, Math.PI, 0, 'YXZ'); // menghadap wajah pembacanya
    return sheet;
  }
  const [w, h, color, x] = name === 'brochure' ? [0.42, 0.34, 0xd9cba6, 0.42] : [0.26, 0.2, 0xf2ead2, -0.42];
  const tip = new THREE.Mesh(new THREE.BoxGeometry(w, h, 0.1), new THREE.MeshStandardMaterial({ color, emissive: 0x2a2416 }));
  const stripe = new THREE.Mesh(new THREE.BoxGeometry(w, h * 0.28, 0.12), new THREE.MeshStandardMaterial({ color: 0xb3121d }));
  stripe.position.y = h * 0.18; tip.add(stripe);
  tip.position.set(x, 0.3, 0.62); // terselip di saku depan jaket
  return tip;
}

/** where: 'hand' | 'pocket' | null. Satu benda hanya berada di satu tempat. */
export function setProp(a, name, where) {
  a.items ??= {};
  a.items[name]?.mesh.removeFromParent();
  delete a.items[name];
  if (!where) return;
  const mesh = make(name, where);
  mesh.name = `${name}-${where}`;
  a.ch.rig.Chest.add(mesh);
  a.items[name] = { mesh, where };
}
export const clearProps = (a) => { for (const name of Object.keys(a.items ?? {})) setProp(a, name, null); };

/** Tangan kiri memegang tepi brosur yang sedang dibaca. */
export function applyProps(a, pose) {
  if (a.items?.brochure?.where !== 'hand') return;
  const M = a.ch.metrics, palm = BROCHURE_AT.clone().add(new THREE.Vector3(0.62, -0.3, -0.15));
  reachArm(pose, 'Left', palm.sub(new THREE.Vector3(M.SHOULDER_X, M.SHOULDER_Y, 0)), 1);
}
