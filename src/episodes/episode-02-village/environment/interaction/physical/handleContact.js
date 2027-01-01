// Kontak tangan ke gagang pintu EP02 (Stage 05E fase 6, langkah 1). Generator ini memakai runtime yang sudah ada:
// a.perform(state, generator) -> AnimationController memanggil task.next(dt) tiap frame; tangan kanan lewat a.hand (solveHand).
// Tidak mengubah Interaction.js, JointController, atau lokomosi.
//
// Lengan (0,56 m) tidak cukup untuk mengikuti lintasan gagang (~1,2 m) dengan kaki diam. Karena itu karakter berjongkok lalu
// ikut memutari engsel bersama daun (gerak menarik pintu); kaki melangkah lewat Locomotion.standFeet yang sudah ada.
// Urutan per frame yang disarankan: door.update(dt) lalu a.update(dt).
import * as THREE from 'three';

const V = (...a) => new THREE.Vector3(...a);
const smooth = (k) => { k = Math.min(1, Math.max(0, k)); return k * k * (3 - 2 * k); };

/** Titik kontak relatif gagang (ruang daun): permukaan kenop sisi ruangan (kenop 0,10 m tebal) + 5 mm. */
export const KNOB_SURFACE = 0.055;
/** Posisi badan di ruang daun (x menjauhi muka daun, z dari engsel), serong hadap, jongkok. Hasil pencarian numerik. */
export const STANCE = { x: 0.52, z: 1.7, yaw: 0, crouch: 1.2, lean: -1.02 };

/** Target kontak di dunia. Ikut pivot, sehingga ikut daun saat berayun. */
export function handleTarget(door) {
  door.pivot.updateWorldMatrix(true, false);
  return door.pivot.localToWorld(door.handle.position.clone().add(V(KNOB_SURFACE, 0, 0)));
}

const palmCache = new WeakMap();
/** Titik di permukaan telapak (ruang RightHand), dibaca dari balok tangan karakter itu sendiri. */
export function palmLocal(a) {
  const hand = a.ch.rig.RightHand;
  if (!palmCache.has(hand)) {
    // balok kulit = mesh tertinggi yang menempel langsung pada sendi tangan
    const block = hand.children.filter((o) => o.isMesh).reduce((best, o) => {
      o.geometry.computeBoundingBox();
      o.updateMatrix();
      const box = o.geometry.boundingBox.clone().applyMatrix4(o.matrix);
      return !best || box.max.y - box.min.y > best.max.y - best.min.y ? box : best;
    }, null);
    palmCache.set(hand, V(block.max.x, -a.ch.metrics.ARM.grip, (block.min.z + block.max.z) / 2));
  }
  return palmCache.get(hand);
}
/** Posisi permukaan telapak di dunia (yang benar-benar tergambar). */
export function palmPoint(a) {
  const hand = a.ch.rig.RightHand;
  hand.updateWorldMatrix(true, false);
  return hand.localToWorld(palmLocal(a).clone());
}

/** Posisi dan arah berdiri untuk pintu pada bukaan saat ini. */
export function contactStance(door, stance = STANCE) {
  door.pivot.updateWorldMatrix(true, false);
  const position = door.pivot.localToWorld(V(stance.x, 0, stance.z));
  position.y = 0;
  // pivot berputar pada y; hadap dasar = menuju muka daun (-x lokal)
  return { position, yaw: -Math.PI / 2 + door.pivot.rotation.y + stance.yaw };
}

/**
 * Generator: jongkok dan raih, tahan pada pintu tertutup, buka sambil mundur mengikuti daun, lalu lepas.
 * Karakter harus sudah berada di contactStance(door) (pendekatan jalan belum dikerjakan).
 * debug (opsional) diisi { phase, target, solverTarget } tiap frame.
 */
export function* handleContact(a, door, { stance = STANCE, reachSeconds = 0.9, holdSeconds = 0.4, openSeconds = 3.2, releaseSeconds = 0.6, openAt = 0.97, debug = null } = {}) {
  const o = a.ch.object, start = contactStance(door, stance);
  if (Math.hypot(o.position.x - start.position.x, o.position.z - start.position.z) > 0.15) throw new Error('handleContact: karakter belum di titik berdiri');
  a.handsFree = true;
  a.heading = start.yaw;
  let phase = 'siap';
  /** Arahkan sumbu lengan sedemikian rupa sehingga PERMUKAAN telapak (bukan sumbu) jatuh di target. */
  const aim = () => {
    const target = handleTarget(door), hand = a.ch.rig.RightHand;
    hand.updateWorldMatrix(true, false);
    const axis = hand.localToWorld(V(0, -a.ch.metrics.ARM.grip, 0));
    a.hand.point.copy(target).add(axis.sub(palmPoint(a)));
    a.look(target);
    if (debug) Object.assign(debug, { phase, target, solverTarget: a.hand.point.clone() });
  };
  for (let guard = 0; guard < 600 && Math.abs(Math.atan2(Math.sin(start.yaw - o.rotation.y), Math.cos(start.yaw - o.rotation.y))) > 0.02; guard++) yield;

  phase = 'meraih';
  for (let t = 0; t < reachSeconds;) {
    const dt = yield; t += dt;
    const k = smooth(t / reachSeconds);
    a.body.crouch = stance.crouch * k; a.body.lean = stance.lean * k;
    a.hand.w = k; a.hand.grip = k;
    aim();
  }
  phase = 'kontak';
  for (let t = 0; t < holdSeconds;) { t += yield; aim(); }

  phase = 'membuka';
  door.open(); // memancarkan event mulai-buka
  door.target = door.value; // lalu target dinaikkan bertahap: tanpa loncatan daun, dan langkah sempat mengikuti
  for (let t = 0; door.value < openAt && t < openSeconds + 4;) {
    const dt = yield; t += dt;
    door.target = Math.max(door.value, smooth(t / openSeconds));
    const s = contactStance(door, stance);
    o.position.x = s.position.x; o.position.z = s.position.z;
    o.rotation.y = s.yaw; a.heading = s.yaw;
    aim();
  }
  door.target = 1;

  phase = 'lepas';
  for (let t = 0; t < releaseSeconds;) {
    const dt = yield; t += dt;
    const k = smooth(t / releaseSeconds);
    a.hand.w = 1 - k; a.hand.grip = 1 - k;
    a.body.crouch = stance.crouch * (1 - k); a.body.lean = stance.lean * (1 - k);
    if (debug) Object.assign(debug, { phase, target: handleTarget(door), solverTarget: a.hand.point.clone() });
  }
  a.hand.w = a.hand.grip = 0;
  a.body.crouch = a.body.lean = 0;
  a.handsFree = false;
  a.look(null);
  if (debug) debug.phase = 'selesai';
}
