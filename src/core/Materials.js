// PBR tambahan: environment map kecil untuk bahan yang memang memantul, dan variasi roughness bergaya voxel.
// Environment hanya dipasang ke bahan terpilih, bukan scene.environment, supaya pencahayaan lain tidak berubah.
import * as THREE from 'three';
import { mat, rng } from './AssetManager.js';

/** nama -> kekuatan pantulan. Batu, kain, kertas dinding, dan karpet sengaja tidak ada di daftar. */
export const REFLECTIVE = { metal: 0.9, gold: 1.1, rust: 0.3, glass: 1.4, tile: 0.55, floorWood: 0.22, woodDark: 0.1 };
/** nama -> [jenis pola, kekasaran relatif terendah] */
export const ROUGH_VARIATION = { tile: ['tile', 0.55], floorWood: ['plank', 0.7], stone: ['brick', 0.85], metal: ['noise', 0.75], glass: ['noise', 0.7] };

function roughnessTexture(kind, low, seed) {
  const c = document.createElement('canvas');
  c.width = c.height = 16;
  const g = c.getContext('2d'), r = rng(seed);
  for (let y = 0; y < 16; y++) for (let x = 0; x < 16; x++) {
    const joint = (kind === 'tile' && (x % 8 === 0 || y % 8 === 0)) || (kind === 'plank' && y % 4 === 0) || (kind === 'brick' && y % 8 === 0);
    const v = Math.round(255 * (joint ? 1 : low + (1 - low) * r()));
    g.fillStyle = `rgb(${v},${v},${v})`;
    g.fillRect(x, y, 1, 1);
  }
  const t = new THREE.CanvasTexture(c);
  t.magFilter = THREE.NearestFilter;
  t.wrapS = t.wrapT = THREE.RepeatWrapping;
  return t;
}

/** Ruang kecil berisi panel hangat dan dingin; dipakai sebagai sumber pantulan. */
function environment(renderer) {
  const room = new THREE.Scene();
  room.background = new THREE.Color(0x07080c);
  const panel = (color, strength, w, h, x, y, z) => {
    const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ color: new THREE.Color(color).multiplyScalar(strength), side: THREE.DoubleSide }));
    m.position.set(x, y, z); m.lookAt(0, 0, 0); room.add(m);
  };
  panel(0xffc27a, 3, 3, 2, -6, 2, -3); panel(0xffc27a, 2, 1.5, 2.5, 6, 1, 2); panel(0x8fb4ff, 1.6, 4, 2.5, 3, 3, -7); panel(0xfff0dc, 1.2, 5, 5, 0, 8, 0);
  const pmrem = new THREE.PMREMGenerator(renderer);
  const texture = pmrem.fromScene(room, 0.03).texture;
  pmrem.dispose();
  return texture;
}

export function setupMaterials(renderer) {
  const env = environment(renderer);
  for (const [name, intensity] of Object.entries(REFLECTIVE)) Object.assign(mat(name), { envMap: env, envMapIntensity: intensity, needsUpdate: true });
  Object.entries(ROUGH_VARIATION).forEach(([name, [kind, low]], i) => Object.assign(mat(name), { roughnessMap: roughnessTexture(kind, low, 101 + i), needsUpdate: true }));
  mat('tile').roughness = 0.38; // lantai lobi: dipoles, bukan cermin
  mat('glass').roughness = 0.1;
}
