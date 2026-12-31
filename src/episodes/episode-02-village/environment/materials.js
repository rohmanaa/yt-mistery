// Material PBR voxel khusus EP02 (palet terang agar terbaca siang; material bersama EP01 tidak disentuh).
import * as THREE from 'three';
import { rng } from '../../../core/AssetManager.js';

function tex(kind, color, vary, seed) {
  const c = document.createElement('canvas');
  c.width = c.height = 16;
  const g = c.getContext('2d'), r = rng(seed), col = new THREE.Color(color).convertLinearToSRGB();
  for (let y = 0; y < 16; y++) for (let x = 0; x < 16; x++) {
    let k = 1 + (r() - 0.5) * vary;
    if (kind === 'brick' && (y % 8 === 0 || (x + (y > 8 ? 8 : 0)) % 16 === 0)) k *= 0.66;
    if (kind === 'plank' && (x % 5 === 0 || (y === 7 && x % 10 < 5))) k *= 0.68;
    if (kind === 'roof' && (y % 4 === 0 || (x + (Math.floor(y / 4) % 2) * 3) % 6 === 0)) k *= 0.62;
    g.fillStyle = `rgb(${Math.min(255, col.r * 255 * k) | 0},${Math.min(255, col.g * 255 * k) | 0},${Math.min(255, col.b * 255 * k) | 0})`;
    g.fillRect(x, y, 1, 1);
  }
  const t = new THREE.CanvasTexture(c);
  t.magFilter = THREE.NearestFilter;
  t.wrapS = t.wrapT = THREE.RepeatWrapping;
  t.colorSpace = THREE.SRGBColorSpace;
  return t;
}
let seed = 300;
const m = (kind, color, rough = 0.9, vary = 0.22, extra = {}) => new THREE.MeshStandardMaterial({ map: tex(kind, color, vary, seed += 7), roughness: rough, ...extra });
const glow = (color, emissive) => new THREE.MeshStandardMaterial({ color, emissive, emissiveIntensity: 1 });

let cache;
export function materials() {
  return cache ??= {
    grass: m('noise', 0x55842f, 1, 0.35), grassDark: m('noise', 0x3f6a2a, 1, 0.35), dirt: m('noise', 0x8a6440, 1, 0.3), soil: m('noise', 0x55402c, 1, 0.3),
    cobble: m('brick', 0xa29a8a, 0.85, 0.3), stone: m('brick', 0x8b8d8c, 0.9), rock: m('noise', 0x6c6f6c, 0.95, 0.35), cliff: m('noise', 0x55504a, 1, 0.35),
    wood: m('plank', 0x8a5630, 0.75), woodDark: m('plank', 0x53321c, 0.75), woodPale: m('plank', 0xb5854f, 0.8), woodRot: m('plank', 0x554a3e, 1, 0.4), bamboo: m('noise', 0xb89a52, 0.6),
    plaster: m('noise', 0xd8c9a6, 0.95, 0.1), plasterOld: m('noise', 0x8d8674, 1, 0.3),
    roofRed: m('roof', 0x9a3f2b, 0.7), roofBrown: m('roof', 0x6f3a2a, 0.75), roofDark: m('roof', 0x4a3436, 0.8), roofRot: m('roof', 0x3d3531, 1, 0.45),
    leaf: m('noise', 0x3d7a28, 1, 0.5), leafDark: m('noise', 0x275c25, 1, 0.5), leafLight: m('noise', 0x72a62e, 1, 0.45), blossom: m('noise', 0xd874a0, 1, 0.35),
    rice: m('noise', 0x9bbd36, 1, 0.35), water: m('noise', 0x2f7fa8, 0.12, 0.3, { metalness: 0.35, transparent: true, opacity: 0.86 }),
    paddyWater: m('noise', 0x51622f, 0.25, 0.3, { metalness: 0.2 }), mountain: m('noise', 0x4e6f86, 1, 0.12),
    foam: m('noise', 0xd5eef5, 0.4, 0.2), metal: m('noise', 0x4a4d52, 0.45, 0.15, { metalness: 0.7 }), black: m('noise', 0x14130f, 1),
    red: m('noise', 0xb02a22, 0.8, 0.12), white: m('noise', 0xe8e5da, 0.8, 0.08), blue: m('noise', 0x31588f, 0.8, 0.15), yellow: m('noise', 0xd9a92c, 0.8, 0.15),
    glass: new THREE.MeshStandardMaterial({ color: 0x9fc3cf, roughness: 0.08, metalness: 0.3, transparent: true, opacity: 0.35 }),
    // Stage 05C: material per bagian, supaya warna/kekasaran bisa diatur tanpa mengubah geometri
    gentengRed: m('roof', 0xb04c33, 0.65), gentengBrown: m('roof', 0x85493a, 0.7), gentengDark: m('roof', 0x5c4446, 0.72),
    kusen: m('plank', 0x6a4226, 0.7), daunJendela: m('plank', 0x3f6b5a, 0.75), engsel: m('noise', 0x2b2d31, 0.4, 0.1, { metalness: 0.8 }),
    selokan: m('brick', 0x77746b, 0.95), airSelokan: m('noise', 0x2c4f55, 0.15, 0.2, { metalness: 0.25 }),
    papanJembatan: m('plank', 0x96663a, 0.85, 0.3), balokJembatan: m('plank', 0x4a2e1b, 0.8),
    window: glow(0x4a3216, 0xff9d35), lamp: glow(0x6a5020, 0xffbe60), moon: glow(0x333a44, 0xdce9ff), cloud: m('noise', 0xf2f2f0, 1, 0.05),
  };
}
/** k = 0 siang .. 1 malam: jendela dan lampu menyala sesuai waktu, geometri tetap. */
export function setLamps(k) {
  const all = materials();
  all.window.emissiveIntensity = 0.05 + 1.1 * k;
  all.lamp.emissiveIntensity = 0.1 + 2.0 * k;
}
