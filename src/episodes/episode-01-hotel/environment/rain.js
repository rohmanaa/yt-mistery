import * as THREE from 'three';
import { rng, unitBox } from '../../../core/AssetManager.js';

const WIND = [2.6, 0.8]; // dorongan angin (x, z) satuan per detik
const frac = (v) => v - Math.floor(v);
const hash = (n) => frac(Math.sin(n * 127.1) * 43758.5453);

/**
 * Hujan dengan InstancedMesh: kecepatan, panjang, dan ketebalan tiap tetes bervariasi, miring searah angin.
 * Posisi adalah fungsi waktu yang terkumpul, jadi ulang dan seek menghasilkan gambar yang sama.
 * rest: fungsi keepOut(x, z) = daerah tanpa tetes (depan kamera); objek { shelter(x, z) -> tinggi atap,
 * splash: { y, count, allow(x, z) } } = tetes berhenti di atap, dan riak cipratan di permukaan.
 */
export function addRain(group, count, w, h, d, zOffset, ...rest) {
  const keepOut = rest.find((a) => typeof a === 'function');
  const { shelter, splash } = rest.find((a) => a?.shelter || a?.splash) ?? {};
  const material = new THREE.MeshBasicMaterial({ color: 0x9dbcf0, transparent: true, opacity: 0.3, depthWrite: false });
  material.userData.owned = true;
  // tetes yang terlalu dekat lensa tampak seperti tiang putih: disembunyikan di shader, untuk kamera mana pun
  material.onBeforeCompile = (shader) => {
    shader.vertexShader = shader.vertexShader.replace('#include <begin_vertex>',
      '#include <begin_vertex>\n transformed *= step(4.0, distance((modelMatrix * instanceMatrix * vec4(0.0, 0.0, 0.0, 1.0)).xz, cameraPosition.xz));');
  };
  const rain = new THREE.InstancedMesh(unitBox, material, count);
  rain.name = 'hujan';
  const rand = rng(99), drops = Array.from({ length: count }, () => [(rand() - 0.5) * w, rand() * h, (rand() - 0.5) * d + zOffset, 0.75 + rand() * 0.5]);
  if (keepOut) for (const p of drops) if (keepOut(p[0], p[2])) p[0] += 4.5;
  rain.frustumCulled = false;
  group.add(rain);
  const m = new THREE.Matrix4(), q = new THREE.Quaternion(), pos = new THREE.Vector3(), scale = new THREE.Vector3();
  q.setFromUnitVectors(new THREE.Vector3(0, 1, 0), new THREE.Vector3(-WIND[0], 26, -WIND[1]).normalize());
  const rings = splash && createSplashes(group, splash, w, d, zOffset);
  let time = 0;
  const update = (dt) => {
    time += dt;
    drops.forEach(([x, y0, z, k], i) => {
      const y = h * frac((y0 - 26 * k * time) / h), fall = (h - y) / (26 * k);
      const px = x + WIND[0] * (fall - h / 52), pz = z + WIND[1] * (fall - h / 52);
      const hidden = shelter && y < shelter(px, pz);
      scale.set(0.016 * k, hidden ? 0 : 0.55 * k * k, 0.016 * k);
      rain.setMatrixAt(i, m.compose(pos.set(px, y, pz), q, scale));
    });
    rain.instanceMatrix.needsUpdate = true;
    rings?.(time);
  };
  update(0);
  return update;
}

/** Riak bundar yang melebar lalu hilang; tiap siklus pindah ke titik lain (acak dari nomornya, bukan Math.random). */
function createSplashes(group, { y = 0.04, count = 260, allow = () => true }, w, d, zOffset) {
  const geometry = new THREE.RingGeometry(0.72, 1, 14).rotateX(-Math.PI / 2);
  const material = new THREE.MeshBasicMaterial({ color: 0xaac4ee, transparent: true, opacity: 0.32, depthWrite: false });
  material.userData.owned = true;
  const rings = new THREE.InstancedMesh(geometry, material, count);
  rings.name = 'cipratan';
  rings.frustumCulled = false;
  group.add(rings);
  const m = new THREE.Matrix4();
  return (time) => {
    for (let i = 0; i < count; i++) {
      const t = time * (1.6 + hash(i) * 1.2) + hash(i + 0.5), age = frac(t), id = i + Math.floor(t) * count;
      const x = (hash(id + 0.13) - 0.5) * w, z = (hash(id + 0.77) - 0.5) * d + zOffset;
      const size = allow(x, z) ? (0.04 + age * 0.22) * (1 - age * age) : 0;
      rings.setMatrixAt(i, m.makeScale(size, 1, size).setPosition(x, y, z));
    }
    rings.instanceMatrix.needsUpdate = true;
  };
}
