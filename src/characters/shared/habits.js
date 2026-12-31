// Stage 04B: kebiasaan akting di atas Personality. Bukan sistem kedua: dipanggil dari Personality.layer().
// Hanya badan atas dan geser pinggul kecil (kaki tetap ditanam oleh IK lokomosi).
import * as THREE from 'three';
import { reachArm } from './states.js';
import { rng } from '../../core/AssetManager.js';

// titik tangan relatif bahu (ruang Chest), untuk sisi kanan; sisi kiri dicerminkan
const SPOT = { chest: [1.0, -1.25, 1.15], mouth: [1.2, -0.25, 1.55], belly: [1.1, -2.1, 1.1], arm: [2.4, -1.5, 1.0], collar: [0.9, -0.7, 1.2] };
const V = new THREE.Vector3();
function hand(s, pose, side, spot, w) {
  if (w < 0.01 || s.arms < 0.01) return;
  const [x, y, z] = SPOT[spot];
  reachArm(pose, side, V.set(side === 'Right' ? x : -x, y, z), Math.min(1, w) * s.arms);
}

export function habitReset(s) { s.hab = { w: {}, gazeAt: 0, rand: rng((s.seed * 331 + s.name.charCodeAt(0) * 977) % 2147483646 + 1), t0: 0 }; }

/** Bobot yang dilandaikan per kebiasaan, supaya masuk dan keluarnya halus. */
function ease(h, key, on, dt, rate = 3.5) {
  const w = (h.w[key] ?? 0);
  return (h.w[key] = w + ((on ? 1 : 0) - w) * Math.min(1, dt * rate));
}

// Gelisah: urutan pandang per karakter (null = kembali ke depan) dan lama tiap tatapan.
const UNEASY_GAZE = {
  ari: { list: ['left', null, 'right', 'up', null], every: 1.0 },
  lina: { list: ['avoid', 'kin', 'down', null, 'left'], every: 1.25 },
  father: { list: [null, 'left', null, 'right'], every: 2.0 },
  mother: { list: ['kin', 'left', 'kin', null, 'right'], every: 1.35 },
};

export function habitLayer(s, pose, dt) {
  const h = s.hab, p = s.p, n = s.name, t = s.t, mood = s.mood, a = s.a;
  const still = !a.loco.busy;

  // --- gelisah ringan ---
  const uneasy = ease(h, 'uneasy', mood === 'uneasy' && !!s.level, dt, 2.5);
  if (mood === 'uneasy' && s.level && t >= h.gazeAt) {
    const g = UNEASY_GAZE[n];
    h.i = ((h.i ?? -1) + 1) % g.list.length;
    h.gazeAt = t + g.every * (0.75 + h.rand() * 0.6);
    const want = g.list[h.i];
    s.gaze(want === 'kin' ? (p.check && s.family[p.check]) || 'down' : want);
  }
  if (uneasy > 0.01) {
    // pindah tumpuan: pinggul bergeser pelan, torso mengimbangi
    const sway = Math.sin((t * 0.31 + s.seed * 0.1) * Math.PI * 2 * p.rate);
    const k = { ari: 1.15, lina: 0.85, father: 0.7, mother: 0.9 }[n];
    if (still) pose.move('Hips', sway * 0.16 * k * uneasy, -0.03 * uneasy, 0);
    pose.add('Spine', 0, 0, -sway * 0.04 * k * uneasy);
    const rub = Math.sin(t * 5.2) * Math.max(0, Math.sin(t * 1.3));
    if (n === 'ari') { // berusaha berani: dada dibusungkan, tapi tangan tidak bisa diam di tali ransel
      pose.add('Chest', -0.07 * uneasy);
      hand(s, pose, 'Left', 'collar', uneasy * 0.9); pose.add('LeftHand', rub * 0.35 * uneasy);
    } else if (n === 'lina') { // memeluk diri sendiri
      hand(s, pose, 'Right', 'arm', uneasy); // tangan kiri memegang buku
      pose.add('RightHand', rub * 0.25 * uneasy);
      pose.add('Spine', 0, 0, 0.05 * uneasy);
    } else if (n === 'father') { // terkendali: hanya tangan mengepal-buka dan lengan sedikit siaga
      pose.add('LeftForearm', -0.35 * uneasy).add('LeftUpperArm', 0, 0, 0.14 * uneasy).add('LeftHand', Math.max(0, Math.sin(t * 2.4)) * 0.45 * uneasy);
    } else { // ibu: tangan ke dada
      hand(s, pose, 'Right', 'chest', uneasy * 0.9); pose.add('RightHand', rub * 0.2 * uneasy);
    }
  }

  // --- kebiasaan per suasana: pembeda karakter pada stimulus yang sama ---
  const laughing = ease(h, 'laugh', !!s.smile && s.smile.s[5] >= 4, dt, 5);
  if (laughing > 0.01) {
    const beat = Math.abs(Math.sin(t * 4.5 * Math.PI));
    if (n === 'ari') { pose.add('Head', -0.14 * laughing).add('Spine', -0.08 * laughing); hand(s, pose, 'Left', 'belly', laughing); }
    if (n === 'lina') { hand(s, pose, 'Right', 'mouth', laughing); pose.add('Head', 0.1 * laughing, 0, 0.14 * laughing); }
    if (n === 'father') pose.add('Head', 0, 0, -0.08 * laughing).add('Chest', beat * 0.02 * laughing);
    if (n === 'mother') { pose.add('Head', 0, 0.12 * laughing, 0.16 * laughing); hand(s, pose, 'Right', 'chest', laughing); }
    // denyut: kepala turun lalu naik kembali sekitar 2,6 kali per detik (tiap karakter tetap pada postur sendiri)
    const nod = Math.pow(0.5 - 0.5 * Math.cos(t * 2.6 * Math.PI * 2), 2);
    pose.add('Head', 0.09 * laughing * nod);
    // tubuh ikut berdenyut: dada condong saat kepala turun; Ayah lebih tertahan
    pose.add('Chest', (n === 'father' ? 0.015 : 0.035) * laughing * nod);
  }
  const joy = ease(h, 'joy', mood === 'happy' || (!!s.smile && s.smile.s[5] < 4), dt);
  if (joy > 0.01) {
    if (n === 'ari') { pose.add('Head', -0.06 * joy, Math.sin(t * 1.9) * 0.1 * joy).add('Chest', -0.06 * joy); pose.add('LeftUpperArm', 0, 0, 0.3 * joy).add('LeftForearm', -0.5 * joy); }
    if (n === 'lina') { pose.add('Head', 0.06 * joy, 0, 0.2 * joy); if (still) pose.move('Hips', Math.sin(t * 2.4) * 0.07 * joy, 0, 0); hand(s, pose, 'Right', 'belly', joy * 0.8); }
    if (n === 'mother') pose.add('Head', 0.03 * joy, 0, -0.14 * joy);
  }
  const think = ease(h, 'think', mood === 'thinking', dt);
  if (think > 0.01) {
    if (n === 'ari') pose.add('Head', -0.05 * think, Math.sin(t * 1.5) * 0.28 * think).add('Spine', 0.05 * think);
    if (n === 'lina') { pose.add('Head', 0.1 * think, 0, -0.16 * think); if (s.family.ari && t % 3.2 > 2.2) pose.add('Head', 0, 0.3 * think); }
    if (n === 'father') pose.add('Spine', -0.05 * think).add('LeftForearm', -0.55 * think).add('LeftUpperArm', 0.12 * think, 0, 0.05 * think);
    if (n === 'mother') { pose.add('Head', 0, 0, 0.14 * think); hand(s, pose, 'Left', 'belly', think); }
  }

  // --- mencari perlindungan / menjaga saat takut ---
  const afraid = ease(h, 'afraid', !!s.level && mood !== 'uneasy' && mood !== 'concerned', dt);
  if (afraid > 0.01) {
    if (n === 'lina') pose.add('Spine', 0, 0, 0.09 * afraid).add('Head', 0.08 * afraid, 0, 0.12 * afraid);
    if (n === 'ari') pose.add('Chest', -0.08 * afraid).add('Head', -0.07 * afraid);
  }
}

/** Gerak khas saat adegan melindungi/kaget. true = sudah diurus, jangan pakai mundur bawaan. */
export function habitScene(s, scene, point) {
  if (scene !== 'protect' || !point) return false;
  const a = s.a, o = a.ch.object.position, n = s.name;
  if (a.loco.busy) return true;
  const dx = point.x - o.x, dz = point.z - o.z, d = Math.hypot(dx, dz) || 1;
  const step = (dist, mode) => a.move(mode, { x: o.x + (dx / d) * dist, z: o.z + (dz / d) * dist });
  if (n === 'father') step(0.7, 'slow'); // maju menghadang
  else if (n === 'mother') step(0.3, 'slow');
  else { // anak-anak mundur ke arah berlawanan; Lina lebih jauh
    const back = n === 'lina' ? 0.65 : 0.25, h = a.heading;
    a.move('backWalk', { x: o.x - Math.sin(h) * back, z: o.z - Math.cos(h) * back });
  }
  return true;
}
