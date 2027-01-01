// Benda yang bisa diambil, dibuat dari pustaka prop desa yang sudah ada (bukan aset baru).
import * as THREE from 'three';
import { DRESSING_REGISTRY, scaled } from '../../dressing/props.js';
import { materials } from '../../materials.js';
import { box } from '../../../../../core/AssetManager.js';

/** Prop dari pustaka desa, diperkecil agar muat di satu telapak. */
export const PICKABLE = { ember: 0.4, kardus: 0.4 };
/** Group berpivot di tengah alas, userData.size = ukuran dunia. */
export function createItem(name) {
  if (!PICKABLE[name]) throw new Error(`benda tidak bisa diambil: ${name}`);
  const group = new THREE.Group(), M = materials(), bounds = new THREE.Box3();
  const add = (m, w, h, d, x, y, z, turn = 0) => {
    const mesh = box(w, h, d, M[m], x, y, z);
    mesh.rotation.y = turn;
    group.add(mesh);
  };
  DRESSING_REGISTRY[name].build(scaled({ box: add }, PICKABLE[name]), 0, () => 0.5);
  group.updateMatrixWorld(true);
  bounds.setFromObject(group);
  group.name = name;
  group.userData.size = bounds.getSize(new THREE.Vector3());
  return group;
}
