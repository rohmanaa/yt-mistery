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
  // butiran voxel yang terpental dari tiap titik jatuh, melengkung lalu hilang
  const BEADS = 3, beads = new THREE.InstancedMesh(unitBox, material, count * BEADS);
  beads.name = 'butiran-cipratan';
  beads.frustumCulled = false;
  group.add(beads);
  const m = new THREE.Matrix4();
  return (time) => {
    beads.instanceMatrix.needsUpdate = true;
    for (let i = 0; i < count; i++) {
      const t = time * (1.6 + hash(i) * 1.2) + hash(i + 0.5), age = frac(t), id = i + Math.floor(t) * count;
      const x = (hash(id + 0.13) - 0.5) * w, z = (hash(id + 0.77) - 0.5) * d + zOffset;
      const size = allow(x, z) ? (0.04 + age * 0.22) * (1 - age * age) : 0;
      rings.setMatrixAt(i, m.makeScale(size, 1, size).setPosition(x, y, z));
      const flight = age / 0.38;
      for (let k = 0; k < BEADS; k++) {
        const angle = hash(id + k * 3.1) * 6.283, reach = (0.06 + hash(id + k) * 0.1) * flight;
        const bead = size && flight < 1 ? 0.022 * (1 - flight * 0.6) : 0;
        beads.setMatrixAt(i * BEADS + k, m.makeScale(bead, bead, bead)
          .setPosition(x + Math.cos(angle) * reach, y + 4 * flight * (1 - flight) * (0.07 + hash(id + k + 0.5) * 0.09), z + Math.sin(angle) * reach));
      }
    }
    rings.instanceMatrix.needsUpdate = true;
  };
}

/**
 * Air hujan di kaca jendela (dilihat dari dalam): butiran voxel diam dan beberapa yang meluncur meninggalkan jejak.
 * windows: [{ at: [x, y, z] pusat kaca, ry, w, h }]. Posisi hanya bergantung pada waktu terkumpul.
 */
export function addGlassRain(group, windows) {
  const STILL = 46, RUN = 9, PER = STILL + RUN * 2;
  const material = new THREE.MeshBasicMaterial({ color: 0x8fb0e8, transparent: true, opacity: 0.34, depthWrite: false });
  material.userData.owned = true;
  const water = new THREE.InstancedMesh(unitBox, material, windows.length * PER);
  water.name = 'air-di-kaca';
  water.frustumCulled = false;
  group.add(water);
  const m = new THREE.Matrix4(), q = new THREE.Quaternion(), pos = new THREE.Vector3(), scale = new THREE.Vector3(), up = new THREE.Vector3(0, 1, 0);
  let time = 0;
  const update = (dt) => {
    time += dt;
    windows.forEach(({ at: [x, y, z], ry = 0, w, h }, j) => {
      q.setFromAxisAngle(up, ry);
      const put = (i, u, v, sx, sy) => water.setMatrixAt(j * PER + i,
        m.compose(pos.set(x + u * Math.cos(ry), y + v, z - u * Math.sin(ry)), q, scale.set(sx, sy, 0.008)));
      // hindari palang tengah jendela (lebar 0,14)
      const pane = (r) => (r < 0.5 ? -1 : 1) * (0.1 + Math.abs(r - 0.5) * 2 * (w / 2 - 0.14));
      for (let i = 0; i < STILL; i++) {
        const s = j * 100 + i, size = 0.012 + hash(s + 0.3) * 0.016;
        put(i, pane(hash(s + 0.1)), (hash(s + 0.2) - 0.5) * (h - 0.1), size, size * 1.3);
      }
      for (let i = 0; i < RUN; i++) {
        const s = j * 100 + i + 0.7, t = time * (0.16 + hash(s) * 0.2) + hash(s + 1), age = frac(t), cycle = s + Math.floor(t) * 13;
        // meluncur tersendat: diam sebentar lalu turun cepat
        const fall = age * age * (3 - 2 * age) + Math.sin(age * 18.85) * 0.012;
        const u = pane(hash(cycle + 0.4)), top = h / 2 - 0.05, v = top - fall * (h - 0.1), trail = Math.min(0.34, top - v);
        put(STILL + i * 2, u, v, 0.028, 0.045);
        put(STILL + i * 2 + 1, u, v + trail / 2, 0.01, trail);
      }
    });
    water.instanceMatrix.needsUpdate = true;
  };
  update(0);
  return update;
}

/** Air menetes dari tepi atap: garis-garis jatuh dipercepat dari titik tetap. edge: { x0, x1, z, top, bottom(x) }. */
export function addEaveDrips(group, { x0, x1, z, top, bottom = 0.05, count = 90 }) {
  const material = new THREE.MeshBasicMaterial({ color: 0xb4cdf5, transparent: true, opacity: 0.5, depthWrite: false });
  material.userData.owned = true;
  const drips = new THREE.InstancedMesh(unitBox, material, count);
  drips.name = 'tetesan-atap';
  drips.frustumCulled = false;
  group.add(drips);
  const m = new THREE.Matrix4(), height = top - bottom;
  let time = 0;
  const update = (dt) => {
    time += dt;
    for (let i = 0; i < count; i++) {
      const t = time * (0.9 + hash(i + 0.2) * 0.7) + hash(i + 0.6), age = frac(t);
      const x = x0 + (x1 - x0) * ((i + hash(i + 0.9) * 0.8) / count), fall = age * age, length = 0.07 + age * 0.3;
      drips.setMatrixAt(i, m.makeScale(0.022, length, 0.022).setPosition(x, top - fall * (height - length / 2), z + (hash(i + 0.4) - 0.5) * 0.08));
    }
    drips.instanceMatrix.needsUpdate = true;
  };
  update(0);
  return update;
}
