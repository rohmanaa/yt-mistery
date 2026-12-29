// CEILING CRAWLER (EV-04): sosok hitam berkepala manusia dengan delapan kaki, merayap di plafon di belakang
// Ari dan Lina. Tanpa wajah, mata, atau efek. Hanya penonton yang melihatnya. Asal-usulnya tidak dijelaskan.
import * as THREE from 'three';
import { unitBox } from '../../../core/AssetManager.js';

export const CEILING_Y = 4.5;
const START_Z = -0.8, END_Z = -6.6, SPEED = 0.8, X = -0.7, SIZE = 1.55;
const DROP = 0.42 * SIZE, STRIDE = 0.55 * SIZE, STANCE = 0.62;
/** Tinggi permukaan bawah plafon: balok melintang (z = 4, -4, -12, ...) lebih rendah dari papan plafon. */
export const surfaceY = (z) => (Math.abs((((z + 4) % 8) + 12) % 8 - 4) < 0.22 ? 4.27 : CEILING_Y);
/** Badan naik-turun halus saat melewati balok. */
const bodyY = (z) => { let sum = 0; for (let i = -4; i <= 4; i++) sum += surfaceY(z + i * 0.14); return sum / 9 - DROP - 0.12; };
/** [z pinggul, x telapak, z telapak] per pasang kaki; -z adalah arah jalan. */
const PAIRS = [[-0.24, 0.72, -0.62], [-0.08, 0.95, -0.24], [0.1, 0.98, 0.18], [0.26, 0.78, 0.62]];

export function createCeilingCrawler() {
  const black = new THREE.MeshBasicMaterial({ color: 0x020203 });
  black.userData.owned = true;
  const group = new THREE.Group(), body = new THREE.Group();
  group.name = 'ceiling-crawler';
  const part = (parent, sx, sy, sz, x, y, z) => { const m = new THREE.Mesh(unitBox, black); m.scale.set(sx, sy, sz); m.position.set(x, y, z); parent.add(m); return m; };
  part(body, 0.32, 0.22, 0.42, 0, 0, 0.2); // perut
  part(body, 0.26, 0.2, 0.26, 0, -0.01, -0.12); // dada
  part(body, 0.11, 0.24, 0.11, 0, -0.14, -0.3); // leher
  const head = part(body, 0.34, 0.4, 0.34, 0, -0.44, -0.4); // kepala manusia, polos, menghadap arah gerak
  head.name = 'kepala';
  body.scale.setScalar(SIZE);
  group.add(body);
  const legs = [];
  PAIRS.forEach(([hz, fx, fz], i) => {
    for (const s of [-1, 1]) legs.push({ s, hz: hz * SIZE, fx: fx * SIZE, fz: fz * SIZE, set: (i + (s > 0 ? 1 : 0)) % 2, upper: part(group, 0.09, 0.09, 1, 0, 0, 0), lower: part(group, 0.065, 0.065, 1, 0, 0, 0), foot: new THREE.Vector3() });
  });
  const a = new THREE.Vector3(), k = new THREE.Vector3(), dir = new THREE.Vector3(), Z = new THREE.Vector3(0, 0, 1);
  const bar = (m, p, q) => { dir.subVectors(q, p); m.scale.z = dir.length(); m.position.addVectors(p, q).multiplyScalar(0.5); m.quaternion.setFromUnitVectors(Z, dir.normalize()); };
  let t = 0;
  function pose() {
    const z = Math.max(END_Z, START_Z - SPEED * t);
    body.position.set(X, bodyY(z) + Math.sin(t * 5.7) * 0.012, z);
    const phase = (t * SPEED) / (STRIDE / STANCE);
    for (const l of legs) {
      const p = (phase + l.set * 0.5) % 1;
      // menapak: telapak diam di plafon sementara badan maju; melangkah: lepas sedikit ke bawah lalu maju
      const swing = p < STANCE ? 0 : (p - STANCE) / (1 - STANCE);
      const off = p < STANCE ? -STRIDE / 2 + STRIDE * (p / STANCE) : STRIDE / 2 - STRIDE * swing * swing * (3 - 2 * swing);
      const fz = z + l.fz + off;
      l.foot.set(X + l.s * l.fx, surfaceY(fz) - 0.05 - Math.sin(swing * Math.PI) * 0.28, fz);
      a.set(X + l.s * 0.13 * SIZE, body.position.y, z + l.hz);
      k.lerpVectors(a, l.foot, 0.5); k.x += l.s * 0.18; k.y = body.position.y - 0.34; // lutut di bawah badan, seperti laba-laba terbalik
      bar(l.upper, a, k); bar(l.lower, k, l.foot);
    }
  }
  group.visible = false;
  pose();
  return {
    group, body, head, legs,
    show() { t = 0; pose(); group.visible = true; },
    hide() { group.visible = false; },
    update(dt) { if (group.visible) { t += dt; pose(); } },
  };
}
