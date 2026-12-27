// Memegang buku catatan dengan dua tangan. Posisi dalam ruang Chest, selalu di bawah dagu agar wajah terbaca.
// Aktif hanya bila naskah memintanya (op `book`); adegan lain tidak berubah.
import * as THREE from 'three';
import { reachArm } from './states.js';

export const BOOK_POSES = {
  read:   { at: [0, 0.55, 1.3], tilt: -0.75, neck: 0.08, shoulder: 0 },    // membaca: halaman menghadap wajah
  hold:   { at: [0.1, 0.12, 1.2], tilt: -0.4, neck: 0, shoulder: 0 },       // berhenti membaca: diturunkan
  clutch: { at: [0, 0.62, 0.95], tilt: -1.15, neck: 0.03, shoulder: 0.13 }, // tegang: didekap ke dada
};
const X = new THREE.Vector3(1, 0, 0);

export function setBook(a, mode) {
  const item = a.ch.props.book;
  if (!item || !BOOK_POSES[mode]) return false;
  if (!a.book) {
    a.book = { w: 0, home: { parent: item.parent, position: item.position.clone(), quaternion: item.quaternion.clone() } };
    a.ch.object.updateMatrixWorld(true);
    a.ch.rig.Chest.attach(item);
  }
  a.book.mode = mode;
  return true;
}

export function releaseBook(a) {
  if (!a.book) return;
  const { parent, position, quaternion } = a.book.home, item = a.ch.props.book;
  parent.add(item); item.position.copy(position); item.quaternion.copy(quaternion);
  a.book = null;
}

export function applyBook(a, pose, dt) {
  const b = a.book;
  if (!b) return;
  const P = BOOK_POSES[b.mode], item = a.ch.props.book, M = a.ch.metrics, k = 1 - Math.exp(-4.5 * dt);
  b.w += (1 - b.w) * k;
  item.position.lerp(new THREE.Vector3(...P.at), k);
  item.quaternion.slerp(new THREE.Quaternion().setFromAxisAngle(X, P.tilt), k);
  for (const [side, sign] of [['Left', 1], ['Right', -1]]) {
    pose.move(side + 'Shoulder', 0, P.shoulder * b.w, 0);
    const palm = item.position.clone().add(new THREE.Vector3(sign * 0.66, -0.22, -0.2));
    reachArm(pose, side, palm.sub(new THREE.Vector3(sign * M.SHOULDER_X, M.SHOULDER_Y, 0)), b.w);
    pose.set(side + 'Hand');
  }
  pose.add('Neck', P.neck * b.w);
}
