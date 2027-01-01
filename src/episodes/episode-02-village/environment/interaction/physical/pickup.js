// Ambil dan taruh benda EP02 (Stage 05E fase 6, langkah 2). Memakai runtime yang sama dengan langkah 1:
// a.perform('Reaching', generator) untuk badan dan tangan kanan (a.hand -> solveHand), a.loco untuk berjalan.
// Urutan per frame WAJIB: a.update(dt) lalu session.update(dt) (benda disetel setelah IK tangan diterapkan).
// Hanya tangan kanan: solveHand tidak mendukung tangan kiri. Rig tidak punya jari, jadi "genggam" = menempel di telapak.
import * as THREE from 'three';
import { createCharacter } from '../../../../../characters/CharacterFactory.js';
import { palmPoint } from './handleContact.js';

const V = (...a) => new THREE.Vector3(...a);
const UP = V(0, 1, 0);
const smooth = (k) => { k = Math.min(1, Math.max(0, k)); return k * k * (3 - 2 * k); };
const wrap = (v) => Math.atan2(Math.sin(v), Math.cos(v));
const forwardOf = (yaw) => V(Math.sin(yaw), 0, Math.cos(yaw));
const rightOf = (yaw) => V(-Math.cos(yaw), 0, Math.sin(yaw)); // tangan kanan ada di -x lokal
export const GRIP_HEIGHT = 0.8; // bagian dari tinggi benda
export const GRIP_BACK = 0.3; // telapak di paruh belakang sisi benda, agar lengan bawah tidak menembusnya

/** Gaya per karakter: lihat, ragu, tempo. Hanya waktu dan tarikan badan; akurasi kontak sama. */
export const MANNERS = {
  ari: { look: 0.7, hesitate: 0.35, tempo: 1 },
  lina: { look: 0.9, hesitate: 0.7, tempo: 1.15 },
  father: { look: 0.4, hesitate: 0, tempo: 0.85 },
  mother: { look: 0.6, hesitate: 0.15, tempo: 1.25 },
};

const probes = new WeakMap();
/** Posisi bahu kanan (ruang badan, hadap +z) untuk jongkok tertentu, diukur pada salinan karakter. */
function shoulderAt(def, crouch, lean) {
  let cache = probes.get(def);
  if (!cache) probes.set(def, (cache = new Map()));
  const key = `${crouch}:${lean}`;
  if (!cache.has(key)) {
    const p = createCharacter(def);
    p.body.crouch = crouch; p.body.lean = lean;
    for (let i = 0; i < 90; i++) p.update(1 / 60);
    p.ch.object.updateMatrixWorld(true);
    cache.set(key, p.ch.rig.RightShoulder.getWorldPosition(V()));
  }
  return cache.get(key);
}

/** Titik berdiri, hadap, dan jongkok agar telapak bisa mencapai sisi benda yang alasnya di `spot`. */
export function planStance(a, spot, yaw, size) {
  const reach = a.ch.metrics.REACH * a.ch.object.scale.x, height = spot.y + size.y * GRIP_HEIGHT;
  let crouch = 0, lean = 0, shoulder;
  for (let i = 0; i <= 19; i++) {
    crouch = i / 10; lean = Math.round((-0.4 * Math.min(crouch, 1) + 0.7 * Math.max(0, crouch - 1)) * 100) / 100; // makin rendah, badan makin membungkuk
    shoulder = shoulderAt(a.ch.def, crouch, lean);
    if (shoulder.y - height <= reach * 0.55) break; // cukup jongkok agar berdiri tidak terlalu rapat ke perabot
  }
  const drop = Math.max(0, shoulder.y - height), ahead = shoulder.z + Math.sqrt(Math.max(0.01, (reach * 0.88) ** 2 - drop ** 2));
  const right = rightOf(yaw);
  const grip = spot.clone().addScaledVector(right, size.x / 2).addScaledVector(forwardOf(yaw), -size.z * GRIP_BACK).setY(height);
  const position = grip.clone().addScaledVector(forwardOf(yaw), -ahead).addScaledVector(right, -(-shoulder.x - 0.04)).setY(0);
  return { position, yaw, crouch, lean };
}

/**
 * item: Object3D dengan pivot di tengah alas dan userData.size (Vector3, meter). Menghadap sumbu dunia apa pun.
 * to: Vector3 alas tujuan. fromYaw/toYaw: arah hadap saat mengambil/menaruh. route: titik lewat saat membawa.
 * approach: titik lewat sebelum mengambil. supports: [{box: Box3}] tempat benda jatuh bila interaksi diputus.
 */
export function pickAndPlace(a, item, { to, fromYaw, toYaw, approach = [], route = [], supports = [], manner = MANNERS[a.ch.name] ?? MANNERS.ari, debug = null } = {}) {
  const size = item.userData.size, o = a.ch.object, home = item.parent, hand = a.ch.rig.RightHand;
  const from = item.getWorldPosition(V()), itemYaw = new THREE.Euler().setFromQuaternion(item.getWorldQuaternion(new THREE.Quaternion()), 'YXZ').y;
  let state = 'IDLE', held = false, lock = 0, blend = 1, fall = null, done = false;
  const offset = V(), yawOffset = itemYaw - o.rotation.y;
  let carryYawOffset = 0;

  const set = (s) => { state = s; if (debug) debug.state = s; };
  /** Normal telapak mendatar (sumbu +x tangan). */
  const normal = () => { hand.updateWorldMatrix(true, false); return V(1, 0, 0).transformDirection(hand.matrixWorld).setY(0).normalize(); };
  /** Jarak pusat benda ke sisinya searah n. */
  const halfAlong = (n) => { const r = rightOf(o.rotation.y), f = forwardOf(o.rotation.y); return Math.abs(n.dot(r)) * size.x / 2 + Math.abs(n.dot(f)) * size.z / 2; };
  /** Alas benda menurut telapak. */
  const fromPalm = () => { const n = normal(), at = palmPoint(a); return at.addScaledVector(n, halfAlong(n) + 0.004).addScaledVector(forwardOf(o.rotation.y), size.z * GRIP_BACK).setY(at.y - size.y * GRIP_HEIGHT); };
  const gripOf = (base) => base.clone().addScaledVector(rightOf(o.rotation.y), size.x / 2).addScaledVector(forwardOf(o.rotation.y), -size.z * GRIP_BACK).setY(base.y + size.y * GRIP_HEIGHT);
  /** Arahkan lengan agar permukaan telapak (bukan sumbu tulang) jatuh di target. */
  const aim = (target) => {
    hand.updateWorldMatrix(true, false);
    const axis = hand.localToWorld(V(0, -a.ch.metrics.ARM.grip, 0));
    a.hand.point.copy(target).add(axis.sub(palmPoint(a)));
    if (debug) Object.assign(debug, { target: target.clone(), palm: palmPoint(a) });
  };
  const holdPoint = () => o.position.clone().addScaledVector(forwardOf(o.rotation.y), 0.36).addScaledVector(rightOf(o.rotation.y), 0.4)
    .setY(shoulderAt(a.ch.def, 0, 0).y - a.ch.metrics.REACH * o.scale.x * 0.45);
  /** Titik telapak yang menjaga benda tetap di atas tinggi `floor` selama di dekat perabot, ikut badan saat melangkah. */
  const clear = (floor) => holdPoint().setY(Math.max(holdPoint().y, floor + size.y * GRIP_HEIGHT + 0.07));

  function* during(seconds, fn) {
    for (let t = 0; t < seconds;) { const dt = yield; t += dt; fn?.(smooth(t / seconds), dt); }
  }
  function* walk(points) {
    for (const p of points) {
      if (held) { // berputar pelan di tempat dulu; berbelok cepat membuat benda di ujung lengan melesat
        const from = o.rotation.y, turn = wrap(Math.atan2(p.x - o.position.x, p.z - o.position.z) - from);
        yield* during(0.25 + Math.abs(turn) * 0.45, (k) => { a.heading = from + turn * k; aim(holdPoint()); });
      }
      a.loco.go(held ? 'slow' : 'walk', { x: p.x, z: p.z }); // membawa benda: pelan
      let guard = 0;
      do { yield; if (held) aim(holdPoint()); } while ((a.loco.moving || a.loco.speed > 0.02) && ++guard < 1500);
    }
  }
  /** Titik 0,45 m di belakang titik berdiri: berputar dan berjalan dilakukan di sana, jauh dari perabot. */
  const back = (stance) => ({ ...stance, position: stance.position.clone().addScaledVector(forwardOf(stance.yaw), -0.45) });
  /** Hadap sekaligus melangkah lurus ke posisi, dengan gerak tangan opsional. */
  function* settle(stance, seconds = 0.45, hold = () => held && aim(holdPoint())) {
    a.heading = stance.yaw;
    const start = o.position.clone();
    yield* during(seconds, (k) => { o.position.x = THREE.MathUtils.lerp(start.x, stance.position.x, k); o.position.z = THREE.MathUtils.lerp(start.z, stance.position.z, k); hold(k); });
    for (let i = 0; i < 240 && Math.abs(wrap(stance.yaw - o.rotation.y)) > 0.02; i++) { yield; hold(1); }
  }

  function* run() {
    const pick = planStance(a, from, fromYaw, size), place = planStance(a, to, toYaw, size);
    const T = manner.tempo, centre = () => item.getWorldPosition(V()).add(V(0, size.y / 2, 0));
    set('LOOKING'); a.look(centre());
    yield* during(manner.look);
    set('APPROACHING');
    yield* walk([...approach, back(pick).position]);
    set('PREPARING'); a.look(centre());
    yield* settle(back(pick));
    // tangan sudah terangkat saat melangkah masuk, jadi tidak menyapu tepi meja
    const ready = gripOf(from).addScaledVector(rightOf(pick.yaw), 0.12).addScaledVector(forwardOf(pick.yaw), -0.08).addScaledVector(UP, 0.18);
    yield* settle(pick, 0.7, (k) => { a.hand.w = Math.min(1, k * 2); aim(ready); });
    if (manner.hesitate) { yield* during(manner.hesitate, (k) => { a.body.lean = -0.06 * Math.sin(Math.PI * k); }); }

    set('REACHING');
    const grip = gripOf(from), out = rightOf(pick.yaw);
    yield* during(0.9 * T, (k) => {
      a.body.crouch = pick.crouch * k; a.body.lean = pick.lean * k;
      // antisipasi: datang dari sisi luar, baru masuk ke permukaan benda
      aim(ready.clone().lerp(grip.clone().addScaledVector(out, 0.09 * (1 - smooth((k - 0.55) / 0.45))), smooth(k * 1.4)));
    });
    set('CONTACTING');
    yield* during(0.3 * T, () => aim(grip));
    set('GRIPPING');
    hand.attach(item); held = true;
    offset.copy(item.getWorldPosition(V())).sub(fromPalm()); blend = 0; carryYawOffset = yawOffset;
    yield* during(0.25 * T, (k) => { a.hand.grip = k; aim(grip); });

    set('LIFTING');
    const rise = grip.clone().add(V(0, 0.1, 0));
    yield* during(0.45 * T, (k) => aim(grip.clone().lerp(rise, k)));
    yield* during(0.8 * T, (k) => { a.body.crouch = pick.crouch * (1 - k); a.body.lean = pick.lean * (1 - k); aim(rise.clone().lerp(clear(from.y), k)); });
    set('HOLDING'); a.look(null);
    yield* during(0.35, () => aim(clear(from.y)));

    set('MOVING');
    yield* settle(back(pick), 0.7, () => aim(clear(from.y)));
    yield* during(0.4, (k) => aim(clear(from.y).lerp(holdPoint(), k)));
    yield* walk([...route, back(place).position]);
    a.look(to);
    yield* settle(back(place));
    yield* during(0.4, (k) => aim(holdPoint().lerp(clear(to.y), k)));
    yield* settle(place, 0.7, () => aim(clear(to.y)));

    set('LOWERING');
    const dest = gripOf(to), over = dest.clone().add(V(0, 0.1, 0)), start = clear(to.y);
    yield* during(0.9 * T, (k) => { a.body.crouch = place.crouch * k; a.body.lean = place.lean * k; aim(start.clone().lerp(over, k)); });
    yield* during(0.6 * T, (k) => { lock = k; aim(over.clone().lerp(dest, k)); });
    yield* during(0.25 * T, () => { lock = 1; aim(dest); });

    set('RELEASING');
    home.attach(item); held = false;
    const away = dest.clone().addScaledVector(rightOf(o.rotation.y), 0.12).addScaledVector(UP, 0.18);
    yield* during(0.35 * T, (k) => { a.hand.grip = 1 - k; aim(dest.clone().lerp(away, k)); });

    set('RECOVERING'); a.look(null);
    yield* during(0.5 * T, (k) => { a.body.crouch = place.crouch * (1 - k); a.body.lean = place.lean * (1 - k); aim(away); });
    yield* settle(back(place), 0.7, () => aim(away.clone().addScaledVector(forwardOf(o.rotation.y), -0.3)));
    yield* during(0.5 * T, (k) => { a.hand.w = 1 - k; });
    a.hand.w = a.hand.grip = 0; a.body.crouch = a.body.lean = 0;
    a.handsFree = false; a.onCancel = null; done = true;
    set('COMPLETE');
  }

  /** Dipanggil otomatis oleh a.cancel() (perintah lain, jalan, reset). Benda dilepas dan jatuh lurus. */
  function interrupt() {
    if (done) return;
    done = true;
    a.loco.stop();
    if (held) {
      held = false;
      home.attach(item);
      const p = item.getWorldPosition(V());
      const tops = supports.map((s) => s.box).filter((b) => p.x >= b.min.x && p.x <= b.max.x && p.z >= b.min.z && p.z <= b.max.z && b.max.y <= p.y + 0.05).map((b) => b.max.y);
      fall = { y: Math.max(0, ...tops), speed: 0 };
    }
    set('INTERRUPTED');
  }

  a.handsFree = true;
  a.perform('Reaching', run());
  a.handsFree = true;
  a.onCancel = interrupt;
  set('LOOKING');

  return {
    get state() { return state; },
    get held() { return held; },
    get falling() { return !!fall; },
    interrupt() { if (!done) a.cancel(); },
    update(dt) {
      if (held) {
        blend = Math.min(1, blend + dt / 0.25);
        const base = fromPalm().addScaledVector(offset, 1 - smooth(blend)).lerp(to, lock);
        item.parent.updateWorldMatrix(true, false);
        item.position.copy(item.parent.worldToLocal(base));
        const world = new THREE.Quaternion().setFromAxisAngle(UP, o.rotation.y + carryYawOffset);
        item.quaternion.copy(item.parent.getWorldQuaternion(new THREE.Quaternion()).invert()).multiply(world);
        item.updateMatrixWorld(true);
      } else if (fall) {
        fall.speed += 9.8 * dt;
        const p = item.getWorldPosition(V());
        p.y = Math.max(fall.y, p.y - fall.speed * dt);
        item.position.copy(home.worldToLocal(p.clone()));
        if (p.y === fall.y) fall = null;
      }
    },
  };
}
