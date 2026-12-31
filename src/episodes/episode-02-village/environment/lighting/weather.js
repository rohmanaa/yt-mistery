// Hujan (kolam garis tetap, posisi = fungsi waktu), kabut tipis menggumpal, dan permukaan basah.
import * as THREE from 'three';
import * as L from '../layout.js';
import { materials } from '../materials.js';
import { skyEnv } from '../textures.js';
import { rng } from '../../../../core/AssetManager.js';

export const RAIN_MAX = 7000;
const AREA = 44, HEIGHT = 20, SPEED = 17;
const roofs = [{ x0: -7, x1: 10, z0: -11, z1: 2.8, top: 4.6 }, ...L.BUILDINGS.filter((o) => o.kind !== 'abandoned').map((o) => ({ ...L.aabb(o), top: L.baseY(o) + 3.4 }))];
export const sheltered = (x, y, z) => roofs.some((r) => y < r.top && x >= r.x0 && x <= r.x1 && z >= r.z0 && z <= r.z1);
const wrap = (v, size) => ((v % size) + size) % size;

export function createRain({ seed = 77 } = {}) {
  const rand = rng(seed), seeds = Float32Array.from({ length: RAIN_MAX * 3 }, () => rand()), positions = new Float32Array(RAIN_MAX * 6);
  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute('position', new THREE.BufferAttribute(positions, 3).setUsage(THREE.DynamicDrawUsage));
  const material = new THREE.LineBasicMaterial({ color: 0xb8cce0, transparent: true, opacity: 0.38, depthWrite: false });
  const lines = new THREE.LineSegments(geometry, material);
  lines.name = 'hujan'; lines.frustumCulled = false; lines.visible = false;
  let count = 0;
  return {
    object: lines,
    get count() { return count; },
    /** density 0..1, wind 0..1, speed = pengali, limit = batas partikel sesuai kualitas. */
    update(time, center, { density, wind, speed = 1, direction = 0.6, limit = RAIN_MAX, area = AREA }) {
      count = Math.round(limit * Math.max(0, Math.min(1, density)));
      lines.visible = count > 0;
      geometry.setDrawRange(0, count * 2);
      if (!count) return;
      const wx = Math.cos(direction) * wind * 7, wz = Math.sin(direction) * wind * 7, fall = SPEED * speed, len = 0.55 / fall;
      for (let i = 0; i < count; i++) {
        const drop = wrap(seeds[i * 3 + 1] * HEIGHT + time * fall, HEIGHT), y = L.BASE - 1 + HEIGHT - drop, age = drop / fall;
        const x = center[0] + wrap(seeds[i * 3] * area + wx * age - center[0], area) - area / 2;
        const z = center[2] + wrap(seeds[i * 3 + 2] * area + wz * age - center[2], area) - area / 2;
        if (sheltered(x, y, z)) positions.fill(-999, i * 6, i * 6 + 6);
        else positions.set([x, y, z, x - wx * len, y + fall * len, z - wz * len], i * 6);
      }
      geometry.attributes.position.needsUpdate = true;
    },
    dispose() { geometry.dispose(); material.dispose(); },
  };
}

function puff(size = 32) {
  const data = new Uint8Array(size * size * 4);
  for (let y = 0; y < size; y++) for (let x = 0; x < size; x++) {
    const r = Math.hypot(x / (size - 1) - 0.5, y / (size - 1) - 0.5) * 2;
    data.set([255, 255, 255, Math.round(255 * Math.max(0, 1 - r) ** 2)], (y * size + x) * 4);
  }
  const t = new THREE.DataTexture(data, size, size, THREE.RGBAFormat);
  t.needsUpdate = true;
  return t;
}
/** Gumpalan kabut rendah: hutan utara, jalur hutan, sungai, sawah, dan pemakaman. */
export function createMist({ seed = 91 } = {}) {
  const rand = rng(seed), points = [];
  for (const [cx, cz, rx, rz, n] of [[-10, -40, 20, 12, 70], [14, -46, 22, 8, 40], [43, -6, 4, 30, 34], [22, 44, 10, 8, 16], [-46, -5, 6, 8, 14]]) {
    for (let i = 0; i < n; i++) { const x = cx + (rand() - 0.5) * 2 * rx, z = cz + (rand() - 0.5) * 2 * rz; points.push(x, L.groundY(x, z) + 0.9 + rand(), z); }
  }
  const geometry = new THREE.BufferGeometry().setAttribute('position', new THREE.Float32BufferAttribute(points, 3));
  const map = puff(), material = new THREE.PointsMaterial({ map, size: 7, transparent: true, opacity: 0, depthWrite: false });
  const object = new THREE.Points(geometry, material);
  object.name = 'kabut-gumpal'; object.visible = false;
  return {
    object,
    set(amount, color) { material.opacity = 0.3 * Math.max(0, Math.min(1, amount)); material.color.set(color); object.visible = amount > 0.01; },
    dispose() { geometry.dispose(); material.dispose(); map.dispose(); },
  };
}

/** Basah = roughness turun, warna sedikit lebih tua, ada pantulan langit. Bisa dikembalikan persis. */
export function createWetness() {
  const M = materials(), saved = new Map();
  let env;
  return {
    apply(root, amount) {
      root.traverse((o) => {
        const m = o.isMesh && o.material, name = m?.name ?? '';
        if (!m || saved.has(m)) return;
        const ground = name === 'keluarga-ground' || m === M.cobble || m === M.mud;
        const roof = /^(roof|genteng)/.test(name) || [M.concrete, M.stone, M.stoneBase, M.papanJembatan].includes(m);
        if (ground || roof) saved.set(m, { roughness: m.roughness, color: m.color.clone(), envMap: m.envMap, envMapIntensity: m.envMapIntensity, weight: ground ? 1 : 0.6 });
      });
      for (const [m, s] of saved) {
        const k = amount * s.weight;
        m.roughness = s.roughness * (1 - 0.55 * k);
        m.color.copy(s.color).multiplyScalar(1 - 0.28 * k);
        const envMap = k > 0 ? (s.envMap ?? (env ??= skyEnv())) : s.envMap;
        if (m.envMap !== envMap) { m.envMap = envMap; m.needsUpdate = true; }
        m.envMapIntensity = k > 0 ? 0.3 * k : s.envMapIntensity;
      }
    },
    restore() { if (saved.size) this.apply({ traverse() {} }, 0); saved.clear(); env?.dispose(); env = null; },
  };
}
