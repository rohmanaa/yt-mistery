// Kabut rendah yang merayap di kaki hotel: gumpalan lembut, tingginya di bawah wajah tokoh.
import * as THREE from 'three';
import { rng } from '../../../core/AssetManager.js';

function puffTexture() {
  const N = 64, data = new Uint8Array(N * N * 4), rand = rng(17);
  const blobs = Array.from({ length: 9 }, () => [0.5 + (rand() - 0.5) * 0.45, 0.5 + (rand() - 0.5) * 0.25, 0.14 + rand() * 0.16]);
  for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) {
    const u = x / (N - 1), v = y / (N - 1);
    const density = blobs.reduce((s, [a, b, r]) => s + Math.exp(-((u - a) ** 2 + (v - b) ** 2) / (r * r)), 0);
    const edge = Math.max(0, 1 - Math.hypot(u - 0.5, v - 0.5) * 2); // tepi selalu hilang, tidak ada kotak terlihat
    data.set([255, 255, 255, Math.round(255 * Math.min(1, density * 0.45) * Math.min(1, edge * 1.8))], (y * N + x) * 4);
  }
  const t = new THREE.DataTexture(data, N, N);
  t.magFilter = t.minFilter = THREE.LinearFilter; t.needsUpdate = true;
  return t;
}

/** front: z muka hotel. Halaman tengah dekat tokoh dibiarkan bersih. */
export function addGroundMist(group, front, count) {
  const map = puffTexture(), rand = rng(53);
  const puffs = Array.from({ length: count }, (_, i) => {
    const x = -38 + (76 * (i + rand() * 0.8)) / count, center = Math.abs(x) < 7;
    const z = front + 1.5 + rand() * (center ? 3.5 : 13), w = 7 + rand() * 6, h = 1.6 + rand() * 1.1;
    const material = new THREE.SpriteMaterial({ map, color: 0x6f86b4, transparent: true, depthWrite: false, opacity: center ? 0.05 + rand() * 0.03 : 0.13 + rand() * 0.07 });
    material.userData.owned = true;
    const sprite = new THREE.Sprite(material);
    sprite.name = 'kabut-bawah'; sprite.scale.set(w, h, 1); sprite.position.set(x, h * 0.44, z);
    group.add(sprite);
    return { sprite, x, phase: rand() * 6.28, speed: 0.08 + rand() * 0.1 };
  });
  let time = 0;
  return (dt) => {
    time += dt;
    for (const p of puffs) p.sprite.position.x = p.x + Math.sin(time * p.speed + p.phase) * 2.2;
  };
}
