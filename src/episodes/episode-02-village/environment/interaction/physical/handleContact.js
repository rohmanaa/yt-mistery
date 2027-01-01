// Kontak tangan ke gagang pintu EP02 (Stage 05E fase 6, langkah 1). Generator ini memakai runtime yang sudah ada:
// a.perform(state, generator) -> AnimationController memanggil task.next(dt) tiap frame; tangan kanan diatur lewat
// a.hand.point/w/grip (solveHand). Tidak mengubah Interaction.js, JointController, atau lokomosi.
// Tidak memakai openDoor: openDoor memaksa door.dir = -1 dan mengasumsikan acuan gagang di lantai (lihat audit fase 6).
import * as THREE from 'three';

const V = (...a) => new THREE.Vector3(...a);
/** Telapak 0,2 m di sisi dalam daun dari gagang; gagang sendiri berada di ketebalan dinding. */
export const PALM_OFFSET = 0.2;
const smooth = (k) => { k = Math.min(1, Math.max(0, k)); return k * k * (3 - 2 * k); };

/** Posisi telapak dunia. Ikut pivot, sehingga ikut daun saat berayun. */
export function palmWorld(door) {
  door.pivot.updateWorldMatrix(true, false);
  return door.pivot.localToWorld(door.handle.position.clone().add(V(PALM_OFFSET, 0, 0)));
}

/**
 * Generator: hadap gagang, raih dengan tangan kanan, tahan kontak saat daun berayun, lalu lepas.
 * door: objek kontrak pintu (wrapDoor); yaw: arah badan menghadap pintu.
 * Hasil: a.hand.point selalu berada di telapak yang mengikuti daun selama kontak.
 */
export function* handleContact(a, door, { yaw, reachSeconds = 0.6, releaseSeconds = 0.35, maxSeconds = 8, openAt = 0.97 } = {}) {
  a.handsFree = true;
  a.heading = yaw;
  let guard = 0;
  do {
    yield;
    guard++;
  } while (Math.abs(Math.atan2(Math.sin(yaw - a.ch.object.rotation.y), Math.cos(yaw - a.ch.object.rotation.y))) > 0.05 && guard < 600);
  // meraih: tangan naik dari netral ke telapak
  for (let t = 0; t < reachSeconds;) {
    const dt = yield; t += dt;
    const k = smooth(t / reachSeconds);
    a.hand.w = k; a.hand.grip = k;
    a.hand.point.copy(palmWorld(door));
    a.look(a.hand.point);
    a.body.lean = 0.05 * k;
  }
  // kontak: daun berayun, telapak mengikuti gagang
  door.target = 1;
  for (let t = 0; door.value < openAt && t < maxSeconds;) {
    const dt = yield; t += dt;
    a.hand.point.copy(palmWorld(door));
    a.look(a.hand.point);
  }
  // lepas
  for (let t = 0; t < releaseSeconds;) {
    const dt = yield; t += dt;
    const k = smooth(t / releaseSeconds);
    a.hand.w = 1 - k; a.hand.grip = 1 - k;
    a.body.lean *= 0.9;
  }
  a.handsFree = false;
  a.look(null);
  a.body.lean = 0;
}
