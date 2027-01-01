// Stage 05B: penerapan tampilan tanpa mengubah geometri.
// 1) material bersama EP01 pada cangkang/perabot EP02 diganti padanan EP02 (material aslinya tidak diubah);
// 2) warna per balok dan bayangan kontak (AO tiruan) lewat vertex color.
import * as THREE from 'three';
import { mat, unitBox } from '../../../core/AssetManager.js';
import { materials } from './materials.js';

const SHARED = { floorWood: 'lantai', wood: 'wood', woodDark: 'balok', stone: 'stone', stoneDark: 'fondasi', concrete: 'concrete', fabric: 'kain', fabricBrown: 'kainCokelat', linen: 'linen', carpet: 'karpet', metal: 'metal', grass: 'grass', white: 'catPutih' };

const hash = (x, y, z) => { const s = Math.sin(x * 12.9898 + y * 78.233 + z * 37.719) * 43758.5453; return s - Math.floor(s); };

/** Vertex color per balok (24 vertex): deterministik dari posisi, jadi sama di semua waktu. */
function tint(mesh, vary) {
  if (mesh.geometry === unitBox) mesh.geometry = unitBox.clone();
  const p = mesh.geometry.attributes.position, nor = mesh.geometry.attributes.normal, colors = new Float32Array(p.count * 3);
  for (let i = 0; i < p.count; i += 24) {
    let x = 0, y = 0, z = 0, lo = Infinity, hi = -Infinity;
    for (let j = i; j < i + 24; j++) { x += p.getX(j); y += p.getY(j); z += p.getZ(j); lo = Math.min(lo, p.getY(j)); hi = Math.max(hi, p.getY(j)); }
    const a = hash(x / 24, y / 24, z / 24), b = hash(z / 24, x / 24, y / 24), light = 1 + (a - 0.5) * vary * 2, warm = (b - 0.5) * vary * 0.5;
    const tall = hi - lo > 0.5;
    for (let j = i; j < i + 24; j++) {
      const ao = nor.getY(j) < -0.5 ? 0.72 : tall && p.getY(j) < lo + 0.01 && Math.abs(nor.getY(j)) < 0.5 ? 0.8 : 1;
      colors.set([light * (1 + warm) * ao, light * ao, light * (1 - warm) * ao], j * 3);
    }
  }
  mesh.geometry.setAttribute('color', new THREE.BufferAttribute(colors, 3));
}

export function applyLook(group, { doors, shutters } = {}) {
  const M = materials(), swap = new Map(Object.entries(SHARED).map(([from, to]) => [mat(from), M[to]]));
  if (doors) {
    for (const [o, name] of [[doors.front.children[0], 'pintu'], [doors.hidden.children[0], 'woodAged'], ...shutters.map((s) => [s.children[0], 'woodAged'])]) o.material = M[name];
  }
  group.traverse((o) => {
    if (!o.isMesh || Array.isArray(o.material)) return;
    o.material = swap.get(o.material) ?? o.material;
    if (o.material.vertexColors) tint(o, o.material.userData.vary ?? 0);
  });
  return group;
}
