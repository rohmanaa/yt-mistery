// Sosok yang sama di jendela pembuka (EV-01) dan di atap (EV-09). Hanya bayangan: tanpa wajah dan detail.
import * as THREE from 'three';
import { unitBox } from '../../../core/AssetManager.js';

const block = (group, color, sx, sy, sz, x, y, z = 0, opacity = 1) => {
  const m = new THREE.Mesh(unitBox, new THREE.MeshBasicMaterial({ color, fog: false, transparent: opacity < 1, opacity, depthWrite: opacity === 1 }));
  m.material.userData.owned = true;
  m.scale.set(sx, sy, sz); m.position.set(x, y, z); group.add(m);
};

/** Bidang pendar dengan alfa radial (tekstur dibuat dari angka, tanpa file gambar). */
function glow({ color, w, h, opacity = 0.3 }, scale) {
  const N = 64, data = new Uint8Array(N * N * 4);
  for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) {
    const r = Math.hypot((x + 0.5) / N - 0.5, (y + 0.5) / N - 0.5) * 2;
    data.set([255, 255, 255, Math.round(255 * Math.max(0, 1 - r) ** 1.6)], (y * N + x) * 4);
  }
  const map = new THREE.DataTexture(data, N, N);
  map.magFilter = map.minFilter = THREE.LinearFilter; map.needsUpdate = true;
  const material = new THREE.MeshBasicMaterial({ color, map, opacity, transparent: true, depthWrite: false, fog: false });
  material.userData.owned = true;
  const plane = new THREE.Mesh(new THREE.PlaneGeometry(w * 2.4, h * 1.7), material);
  plane.position.set(0, h / 2, -0.25 * scale);
  return plane;
}

/** Garis cahaya tipis di tepi sosok: kotak sedikit lebih besar yang hanya digambar sisi belakangnya. */
const outline = (body, color, t) => {
  const material = new THREE.MeshBasicMaterial({ color, fog: false, side: THREE.BackSide });
  material.userData.owned = true;
  for (const m of [...body.children]) {
    const hull = new THREE.Mesh(unitBox, material);
    hull.position.copy(m.position); hull.scale.copy(m.scale).addScalar(t * 2); body.add(hull);
  }
};

/**
 * Tinggi 2,8 satuan pada skala 1. `backlight`: bidang terang di belakangnya agar terbaca.
 * `bust`: hanya kepala dan bahu (sosok di balik jendela; kakinya berada di bawah ambang).
 * `rim`: warna garis tepi, untuk sosok yang berdiri di depan latar gelap.
 */
export function createSilhouette({ scale = 1, backlight = null, bust = false, rim = null } = {}) {
  const group = new THREE.Group(), body = new THREE.Group();
  if (bust) {
    block(body, 0x05060a, 1.4, 0.7, 0.4, 0, 0.35);
    block(body, 0x05060a, 1.08, 0.24, 0.4, 0, 0.82);
    block(body, 0x05060a, 0.34, 0.14, 0.34, 0, 1.01);
    block(body, 0x05060a, 0.82, 0.86, 0.5, 0, 1.5);
  } else {
    for (const s of [-1, 1]) block(body, 0x05060a, 0.3, 1, 0.3, s * 0.2, 0.5);
    block(body, 0x05060a, 0.8, 1.1, 0.4, 0, 1.5);
    for (const s of [-1, 1]) block(body, 0x05060a, 0.22, 1.1, 0.25, s * 0.53, 1.45);
    block(body, 0x05060a, 0.75, 0.75, 0.5, 0, 2.43);
  }
  if (rim) outline(body, rim, 0.035);
  body.scale.setScalar(scale);
  group.add(body);
  // `soft`: pendar bulat yang memudar ke tepi, tanpa sisi persegi yang terlihat seperti panel
  if (backlight?.soft) group.add(glow(backlight, scale));
  else if (backlight) block(group, backlight.color, backlight.w, backlight.h, 0.02, 0, backlight.h / 2, -0.2 * scale, backlight.opacity);
  group.name = 'siluet';
  group.visible = false;
  return group;
}
