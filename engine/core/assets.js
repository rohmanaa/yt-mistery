// Asset Manager: tekstur voxel prosedural, material bersama, dan builder geometri gabungan.
import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';

export function rng(seed = 1) {
  return () => ((seed = (seed * 16807) % 2147483647) - 1) / 2147483646;
}

const texCache = new Map();
function noiseTex(kind, base, vary) {
  const key = kind + base;
  if (texCache.has(key)) return texCache.get(key);
  const c = document.createElement('canvas');
  c.width = c.height = 16;
  const g = c.getContext('2d'), r = rng(base % 9973 + kind.length);
  const col = new THREE.Color(base);
  for (let y = 0; y < 16; y++) for (let x = 0; x < 16; x++) {
    let k = 1 + (r() - 0.5) * vary;
    if (kind === 'brick' && (y % 8 === 0 || (x + (y > 8 ? 8 : 0)) % 16 === 0)) k *= 0.68;
    if (kind === 'plank' && (y % 4 === 0 || (x + y - (y % 4) * 1) % 16 === 0)) k *= 0.7;
    if (kind === 'tile' && (x % 8 === 0 || y % 8 === 0)) k *= 0.75;
    const s = col.clone().convertLinearToSRGB().multiplyScalar(k);
    g.fillStyle = `rgb(${Math.min(255, s.r * 255) | 0},${Math.min(255, s.g * 255) | 0},${Math.min(255, s.b * 255) | 0})`;
    g.fillRect(x, y, 1, 1);
  }
  const t = new THREE.CanvasTexture(c);
  t.magFilter = THREE.NearestFilter;
  t.wrapS = t.wrapT = THREE.RepeatWrapping;
  t.colorSpace = THREE.SRGBColorSpace;
  texCache.set(key, t);
  return t;
}

const matCache = new Map();
function make(name, kind, color, rough, metal = 0, vary = 0.22, extra = {}) {
  matCache.set(name, new THREE.MeshStandardMaterial({ map: noiseTex(kind, color, vary), roughness: rough, metalness: metal, ...extra }));
}
make('stone', 'brick', 0x5d6470, 0.92);
make('stoneDark', 'brick', 0x3b414d, 0.95);
make('concrete', 'noise', 0x6a6d70, 0.95);
make('trim', 'noise', 0x8a8c90, 0.85);
make('wood', 'plank', 0x5a3620, 0.75);
make('woodDark', 'plank', 0x341f14, 0.7);
make('floorWood', 'plank', 0x6b4428, 0.6);
make('tile', 'tile', 0x8a7357, 0.45);
make('carpet', 'noise', 0x7a1520, 1);
make('carpetGold', 'noise', 0x9b7a2c, 1);
make('fabric', 'noise', 0x6e1b25, 1);
make('fabricBrown', 'noise', 0x55392a, 1);
make('linen', 'noise', 0xcfc7b6, 1, 0, 0.08);
make('wallpaper', 'noise', 0x8a6a45, 0.95, 0, 0.1);
make('metal', 'noise', 0x4a4f57, 0.45, 0.7, 0.15);
make('gold', 'noise', 0xc99a32, 0.35, 0.75, 0.12);
make('rust', 'noise', 0x74472f, 0.7, 0.4, 0.3);
make('asphalt', 'noise', 0x151a23, 0.25, 0.3, 0.3, { transparent: true, opacity: 0.82 });
make('grass', 'noise', 0x1f3a22, 1, 0, 0.45);
make('leaf', 'noise', 0x1d4429, 1, 0, 0.55);
make('white', 'noise', 0xd8d8d4, 0.8, 0, 0.06);
matCache.set('glass', new THREE.MeshStandardMaterial({ color: 0x17263f, roughness: 0.12, metalness: 0.6 }));
matCache.set('winWarm', new THREE.MeshStandardMaterial({ color: 0x3a2208, emissive: 0xffa033, emissiveIntensity: 1.25 }));
matCache.set('lamp', new THREE.MeshStandardMaterial({ color: 0x3a2a10, emissive: 0xffc266, emissiveIntensity: 2.2 }));
matCache.set('lampCool', new THREE.MeshStandardMaterial({ color: 0x223038, emissive: 0xbfe2ff, emissiveIntensity: 1.8 }));
matCache.set('red', new THREE.MeshStandardMaterial({ color: 0x220000, emissive: 0xff2a1a, emissiveIntensity: 1.4 }));
matCache.set('black', new THREE.MeshStandardMaterial({ color: 0x101114, roughness: 0.8 }));

export const mat = (name) => matCache.get(name);

const flatCache = new Map();
export function flat(color, rough = 0.85, metal = 0) {
  const k = `${color}/${rough}/${metal}`;
  if (!flatCache.has(k)) flatCache.set(k, new THREE.MeshStandardMaterial({ color, roughness: rough, metalness: metal }));
  return flatCache.get(k);
}

export const unitBox = new THREE.BoxGeometry(1, 1, 1);
/** Mesh kotak yang memakai satu geometri bersama. */
export function box(w, h, d, material, x = 0, y = 0, z = 0) {
  const m = new THREE.Mesh(unitBox, material);
  m.scale.set(w, h, d);
  m.position.set(x, y, z);
  m.castShadow = m.receiveShadow = true;
  return m;
}

export function textSign(lines, w, h, { color = '#ffc66b', bg = '#2a160c', glow = true } = {}) {
  const c = document.createElement('canvas');
  c.width = 512; c.height = Math.round(512 * h / w);
  const g = c.getContext('2d');
  g.fillStyle = bg; g.fillRect(0, 0, c.width, c.height);
  g.fillStyle = color; g.textAlign = 'center'; g.textBaseline = 'middle';
  const size = Math.min(c.height / lines.length * 0.75, c.width / Math.max(...lines.map((l) => l.length)) * 1.5);
  g.font = `900 ${size}px "Courier New", monospace`;
  lines.forEach((l, i) => g.fillText(l, c.width / 2, c.height * (i + 0.5) / lines.length, c.width - 20));
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  t.magFilter = THREE.NearestFilter;
  const front = new THREE.MeshStandardMaterial(glow ? { color: 0x000000, emissive: 0xffffff, emissiveMap: t } : { map: t });
  front.userData.owned = true;
  const side = mat('woodDark');
  const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, 0.12), [side, side, side, side, front, side]);
  return m;
}

/** Mengumpulkan kotak statis, lalu digabung: satu draw call per material. */
export class Builder {
  constructor() { this.parts = new Map(); this.group = new THREE.Group(); }
  /** x,y,z = titik tengah. UV mengikuti ukuran balok agar tekstur tidak melar. */
  box(name, w, h, d, x, y, z, ry = 0) {
    const g = new THREE.BoxGeometry(w, h, d);
    const uv = g.attributes.uv;
    const faces = [[d, h], [d, h], [w, d], [w, d], [w, h], [w, h]];
    for (let f = 0; f < 6; f++) for (let v = 0; v < 4; v++) {
      const i = f * 4 + v;
      uv.setXY(i, uv.getX(i) * faces[f][0] / 2, uv.getY(i) * faces[f][1] / 2);
    }
    if (ry) g.rotateY(ry);
    g.translate(x, y, z);
    const material = typeof name === 'string' ? mat(name) : name;
    if (!this.parts.has(material)) this.parts.set(material, []);
    this.parts.get(material).push(g);
    return this;
  }
  add(obj) { this.group.add(obj); return obj; }
  build() {
    for (const [material, geos] of this.parts) {
      const merged = mergeGeometries(geos);
      geos.forEach((g) => g.dispose());
      const m = new THREE.Mesh(merged, material);
      m.castShadow = !material.emissive || material.emissive.getHex() === 0;
      m.receiveShadow = true;
      this.group.add(m);
    }
    this.parts.clear();
    return this.group;
  }
}

/** Membuang geometri khusus adegan; material & geometri bersama tetap disimpan. */
export function disposeScene(root) {
  root.traverse((o) => {
    if (o.isInstancedMesh) o.dispose();
    if (o.geometry && o.geometry !== unitBox) o.geometry.dispose();
    for (const m of [o.material].flat()) if (m?.userData.owned) { m.map?.dispose(); m.emissiveMap?.dispose(); m.dispose(); }
    if (o.isLight) o.shadow?.map?.dispose();
    if (o.isReflector) o.dispose();
  });
}
