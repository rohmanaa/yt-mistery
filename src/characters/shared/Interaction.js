// Interaksi seluruh badan sebagai urutan (generator). Tangan dikunci ke titik dunia dengan IK.
import * as THREE from 'three';
import { DEFAULT_METRICS } from './CharacterRig.js';
import { REFERENCE } from './anatomy.js';
import { createHandTorch } from './CharacterBuilder.js';

const { clamp, damp } = THREE.MathUtils;
const V = (...a) => new THREE.Vector3(...a);
const smooth = (k) => { k = clamp(k, 0, 1); return k * k * (3 - 2 * k); };

/** Jalankan fn(k 0..1) selama `seconds`. */
function* during(seconds, fn) {
  let t = 0;
  while (t < seconds) { const dt = yield; t += dt; fn?.(smooth(t / seconds), dt); }
}
function* walk(a, point) {
  a.loco.go('walk', { x: point.x, z: point.z });
  do yield; while (a.loco.moving || a.loco.speed > 0.02);
}
function* face(a, yaw) {
  a.heading = yaw;
  do yield; while (Math.abs(Math.atan2(Math.sin(yaw - a.ch.object.rotation.y), Math.cos(yaw - a.ch.object.rotation.y))) > 0.05);
}

// ---------- Pintu ----------
// Ruang engsel: +x ke arah gagang, +z sisi depan daun pintu.
const PALM_GAP = 0.19; // gagang (0,08) + setengah tebal telapak (0,11)
const STAND = V(-0.31, 0, 0.62); // posisi badan relatif gagang, agar bahu kanan sejajar
const handleLocal = (door) => V(door.width * 0.84, door.height * 0.46, 0.14);
const doorPoint = (door, p) => { door.pivot.updateWorldMatrix(true, false); return door.pivot.localToWorld(p.clone()); };
// Posisi berdiri: jarak mendatar ke gagang dihitung dari jangkauan tangan nyata (tinggi bahu + panjang lengan),
// sehingga karakter yang bahunya lebih rendah berdiri lebih dekat. Ari = acuan (STAND).
const CHAR_SCALE = 0.25;
// Seberapa jauh jarak berdiri ikut jangkauan nyata (0 = jarak Ari, 1 = penuh). 0,45 memenuhi dua batas tes sekaligus:
// celah tangan < 0,04 dan tubuh tidak menembus pintu (< 0,01). Lihat catatan di MANIFEST.md.
const BLEND = 0.45; // skala karakter -> dunia (lihat builder.js)
const reachAcross = (M, handleY) => Math.sqrt(Math.max(0, M.REACH ** 2 - (handleY - (M.HIP + M.SHOULDER_HIP)) ** 2));
const standFor = (a, door) => {
  const M = a.ch.metrics, y = handleLocal(door).y / CHAR_SCALE;
  return V(STAND.x * M.SHOULDER_X / REFERENCE.SHOULDER_X, 0, STAND.z * (1 + BLEND * (reachAcross(M, y) / reachAcross(REFERENCE, y) - 1)));
};
const standPoint = (door, a) => doorPoint(door, handleLocal(door).add(standFor(a, door))).setY(0);
const doorYaw = (door) => { const n = doorPoint(door, V(0, 0, 1)).sub(doorPoint(door, V())); return Math.atan2(-n.x, -n.z); };
const palmPoint = (door) => doorPoint(door, handleLocal(door).add(V(0, 0, PALM_GAP)));
const setDoor = (door, v) => { door.value = door.target = v; door.apply(v); };

function* approachDoor(a, door) {
  const front = doorPoint(door, V(door.width / 2, 0, 1.7));
  if (door.value < 0.5) yield* walk(a, front.setY(0));
  else yield* walk(a, doorPoint(door.frame, V(0, 0, 1.3)).setY(0)); // pintu terbuka: masuk lewat ambang
  yield* walk(a, standPoint(door, a)); // melambat sendiri saat mendekat
  yield* face(a, doorYaw(door));
}
/** Lihat gagang -> ulurkan tangan -> genggam -> putar gagang. */
function* takeHandle(a, door) {
  a.look(palmPoint(door));
  yield* during(0.35);
  a.hand.point.copy(palmPoint(door));
  yield* during(0.55, (k) => { a.hand.w = k; a.body.lean = 0.06 * k; });
  yield* during(0.25, (k) => { a.hand.grip = k; });
  yield* during(0.3, (k) => { door.handle.rotation.z = -0.9 * k; a.hand.twist = -0.7 * k; });
}
function* swing(a, door, from, to, seconds, lean) {
  yield* during(seconds, (k) => {
    setDoor(door, from + (to - from) * k);
    a.ch.object.position.copy(standPoint(door, a));
    a.heading = doorYaw(door);
    a.hand.point.copy(palmPoint(door));
    a.look(a.hand.point);
    a.body.lean = lean * Math.sin(Math.PI * clamp(k * 0.9 + 0.05, 0, 1)); // pindah berat badan
  });
}
function* releaseHandle(a, door) {
  yield* during(0.35, (k) => { a.hand.w = 1 - k; a.hand.grip = 1 - k; a.hand.twist = -0.7 * (1 - k); door.handle.rotation.z = -0.9 * (1 - k); a.body.lean *= 0.9; });
}

export function* openDoor(a, door, { enter = door.passable } = {}) {
  a.handsFree = true;
  door.dir = -1; // didorong menjauh dari karakter
  if (door.value > 0.05) return;
  yield* approachDoor(a, door);
  yield* takeHandle(a, door);
  yield* swing(a, door, 0, 0.3, 1.1, 0.14);
  door.target = 1; // lepas: pintu meneruskan ayunan
  yield* releaseHandle(a, door);
  const inside = doorPoint(door.frame, V(0, 1.2, -3));
  for (const x of [-0.8, 0.8, 0]) { a.look(inside.clone().add(V(x, 0, 0))); yield* during(0.55); }
  if (enter) {
    yield* walk(a, doorPoint(door.frame, V(0.05, 0, -0.5)).setY(0));
    yield* walk(a, doorPoint(door.frame, V(0.05, 0, -1.9)).setY(0));
  }
  a.look(null);
}

export function* closeDoor(a, door) {
  a.handsFree = true;
  door.dir = -1;
  if (door.value < 0.5) return;
  setDoor(door, 1);
  yield* approachDoor(a, door);
  yield* takeHandle(a, door);
  yield* swing(a, door, 1, 0, 2.4, -0.1);
  yield* releaseHandle(a, door);
  a.look(null);
}

/** Mencoba gagang pintu terkunci: daun pintu tidak bergerak. */
export function* tryDoor(a, door) {
  a.handsFree = true;
  yield* approachDoor(a, door);
  yield* takeHandle(a, door);
  yield* during(0.9, (k) => { door.handle.rotation.z = -0.9 + 0.35 * Math.sin(k * Math.PI * 4); });
  yield* releaseHandle(a, door);
  a.look(null);
}

// ---------- Ambil benda ----------
/** Seberapa jauh harus jongkok/membungkuk agar telapak mencapai target (ruang karakter). */
export function crouchFor(target, M = DEFAULT_METRICS) {
  for (let k = 0; k <= 1; k += 0.02) {
    const lean = 0.95 * k, shoulder = V(-M.SHOULDER_X, M.HIP - 1.2 * k + M.SHOULDER_HIP * Math.cos(lean), -0.3 * k + M.SHOULDER_HIP * Math.sin(lean));
    if (shoulder.distanceTo(target) <= M.REACH * 0.93) return k;
  }
  return 1;
}
export function* pickUp(a, item) {
  if (a.held) return;
  a.handsFree = true;
  const at = item.getWorldPosition(V()), o = a.ch.object;
  const yaw = item.userData.approach ?? Math.atan2(at.x - o.position.x, at.z - o.position.z);
  // berdiri sedikit di belakang dan di kiri benda, sehingga bahu kanan lurus dengan benda
  const fwd = V(Math.sin(yaw), 0, Math.cos(yaw)), right = V(-Math.cos(yaw), 0, Math.sin(yaw));
  const stand = at.clone().addScaledVector(fwd, -0.6).addScaledVector(right, -0.36).setY(0);
  if (item.userData.approach !== undefined) yield* walk(a, stand.clone().addScaledVector(fwd, -0.8)); // dekati dari depan
  if (o.position.distanceTo(stand) > 0.05) yield* walk(a, stand);
  yield* face(a, yaw);
  a.look(at);
  yield* during(0.4);
  const top = at.clone().add(V(0, 0.12, 0));
  o.updateWorldMatrix(true, false);
  const k = crouchFor(o.worldToLocal(top.clone()), a.ch.metrics);
  a.hand.point.copy(top);
  yield* during(0.8, (x) => { a.body.crouch = k * x; a.hand.w = x; });
  yield* during(0.3, (x) => { a.hand.grip = x; });
  a.attach(item);
  const from = item.position.clone();
  yield* during(0.18, (x) => item.position.lerpVectors(from, V(0, -a.ch.metrics.ARM.grip - 0.3, 0.1), x));
  yield* during(0.9, (x) => { a.body.crouch = k * (1 - x); a.hand.w = 1 - x; a.hand.grip = 1 - x; });
  a.look(null);
  a.play('HoldingObject', {}, { force: true });
}

// ---------- Senter ----------
/** Angkat senter dan ikuti target dengan halus. target: Vector3 | null (menyapu ke depan). */
export function* aimTorch(a, target = null) {
  const c = a.ch, o = c.object;
  c.props.torch ??= createHandTorch(c);
  c.props.torch.visible = true;
  if (c.props.pen) c.props.pen.visible = false;
  a.torchRaised = true;
  const aim = V(), goal = V();
  let t = 0, first = true;
  for (;;) {
    const dt = yield;
    t += dt;
    if (target) goal.copy(target);
    else goal.set(Math.sin(t * 0.8) * 1.6, 1.45 + Math.sin(t * 0.5) * 0.3, 5).applyAxisAngle(V(0, 1, 0), o.rotation.y).add(o.position);
    if (first) { aim.copy(goal); first = false; }
    else aim.set(damp(aim.x, goal.x, 5, dt), damp(aim.y, goal.y, 5, dt), damp(aim.z, goal.z, 5, dt));
    if (target && !a.loco.busy) a.heading = Math.atan2(goal.x - o.position.x, goal.z - o.position.z);
    o.updateWorldMatrix(true, false);
    const M = a.ch.metrics, shoulder = o.localToWorld(V(-M.SHOULDER_X, M.HIP + M.SHOULDER_HIP, 0)), dir = aim.clone().sub(shoulder).normalize();
    a.hand.point.copy(shoulder).addScaledVector(dir, a.ch.metrics.REACH * o.scale.x * 0.9);
    a.hand.w = smooth(t / 0.6);
    a.aim = aim;
    a.look(aim);
  }
}
