// Permukaan basah: genangan (licin, tembus ke cermin) dan bagian yang hanya lembap (kasar, bertekstur).
import * as THREE from 'three';
import { rng } from '../../../core/AssetManager.js';

const SIZE = 256;

/** Peta nilai acak halus 0..1: true di genangan. */
function puddleField(seed) {
  const r = rng(seed), grid = Array.from({ length: 33 * 33 }, r);
  const at = (x, y) => grid[(y % 32) * 33 + (x % 32)];
  const noise = (x, y) => {
    const ix = Math.floor(x), iy = Math.floor(y), fx = x - ix, fy = y - iy, s = (v) => v * v * (3 - 2 * v);
    const a = at(ix, iy) + (at(ix + 1, iy) - at(ix, iy)) * s(fx), b = at(ix, iy + 1) + (at(ix + 1, iy + 1) - at(ix, iy + 1)) * s(fx);
    return a + (b - a) * s(fy);
  };
  return (u, v) => { const n = noise(u * 22, v * 10) * 0.68 + noise(u * 31, v * 29) * 0.32; return Math.min(1, Math.max(0, (n - 0.54) / 0.09)); };
}

function texture(pixel, color = false) {
  const data = new Uint8Array(SIZE * SIZE * 4);
  for (let y = 0; y < SIZE; y++) for (let x = 0; x < SIZE; x++) data.set([...pixel(x, y), 255], (y * SIZE + x) * 4);
  const t = new THREE.DataTexture(data, SIZE, SIZE);
  if (color) t.colorSpace = THREE.SRGBColorSpace;
  t.needsUpdate = true;
  return t;
}

/** mirror: ada cermin di bawahnya, jadi genangan dibuat tembus pandang. Tanpa cermin genangan hanya licin. */
export function createWetGround(w, d, { y = 0.03, seed = 5, color = [34, 40, 52], mirror = false, darken = 0.55 } = {}) {
  const field = puddleField(seed), grit = rng(seed + 1);
  const speck = Array.from({ length: SIZE * SIZE }, grit);
  const wet = (x, y2) => field(x / SIZE, y2 / SIZE);
  const map = texture((x, y2) => { const k = (1 - darken * wet(x, y2)) * (0.75 + speck[(y2 >> 1) * SIZE + (x >> 1)] * 0.5); return color.map((c) => Math.min(255, c * k)); }, true);
  const roughness = texture((x, y2) => { const v = 190 - 170 * wet(x, y2); return [v, v, v]; });
  const material = new THREE.MeshStandardMaterial({ map, roughnessMap: roughness, roughness: 1, metalness: 0.1 });
  if (mirror) {
    material.alphaMap = texture((x, y2) => { const v = 236 - 122 * wet(x, y2); return [v, v, v]; });
    material.transparent = true; material.depthWrite = false;
  }
  material.userData.owned = true;
  const mesh = new THREE.Mesh(new THREE.PlaneGeometry(w, d), material);
  mesh.rotation.x = -Math.PI / 2;
  mesh.position.y = y;
  mesh.receiveShadow = true;
  mesh.name = 'permukaan-basah';
  return mesh;
}
