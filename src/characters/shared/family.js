// Pose keluarga: formasi + sikap per peran + tangan yang diarahkan (IK) ke tubuh pasangan.
import * as THREE from 'three';
import { solveArm } from './JointController.js';

const v3 = () => new THREE.Vector3();
const at = (actor, joint) => actor.ch.rig[joint].getWorldPosition(v3());
/** Lebar bahu dunia: semua jarak diturunkan dari ukuran tokoh, jadi berlaku untuk empat ukuran. */
export const width = (a) => { a.ch.object.updateMatrixWorld(true); return at(a, 'LeftUpperArm').distanceTo(at(a, 'RightUpperArm')); };
/** Titik di atas bahu pasangan (side = bahu yang disentuh). */
const shoulder = (b, side) => () => at(b, side + 'UpperArm').add(v3().set(0, 0.1, 0.34).multiplyScalar(width(b)).applyQuaternion(b.ch.object.quaternion)); // agak ke depan agar jemarinya terlihat
const back = (b) => () => at(b, 'Chest').add(v3().set(0, 0, -0.32 * width(b)).applyQuaternion(b.ch.object.quaternion));

/** Sikap tubuh per peran (ditambahkan sebelum IK kaki). */
const ROLES = {
  pelindung: (p, w) => { p.add('Spine', 0.08 * w).add('Chest', -0.06 * w).add('LeftUpperArm', -0.25 * w, 0, 0.55 * w).add('RightUpperArm', -0.25 * w, 0, -0.55 * w); },
  berlindung: (p, w) => { p.add('Spine', 0.2 * w).add('Neck', 0.16 * w).move('Hips', 0, -0.18 * w, 0); },
  merangkul: (p, w) => { p.add('Spine', 0.14 * w).add('Neck', 0.1 * w).move('Hips', 0, -0.12 * w, 0); },
  menuntun: (p, w) => { p.add('Neck', 0.08 * w); },
};

export function familyLayer(a, pose, dt) {
  const f = a.family;
  if (!f) return;
  f.w = Math.min(1, (f.w ?? 0) + dt / 0.6);
  ROLES[f.role]?.(pose, f.w * f.w * (3 - 2 * f.w));
}

/** Sesudah pose diterapkan: telapak menuju titik sentuh di tubuh pasangan. */
export function familyContacts(a) {
  const f = a.family;
  if (!f?.hands) return;
  const rig = a.ch.rig, w = f.w * f.w * (3 - 2 * f.w), q = new THREE.Quaternion(), e = new THREE.Euler();
  rig.CharacterRoot.parent.updateMatrixWorld(true);
  for (const [side, target] of Object.entries(f.hands)) {
    const s = solveArm(rig.Chest.worldToLocal(target()).sub(rig[side + 'Shoulder'].position), a.ch.metrics?.ARM);
    rig[side + 'UpperArm'].quaternion.slerp(q.setFromEuler(e.set(...s.upper)), w);
    rig[side + 'Forearm'].quaternion.slerp(q.setFromEuler(e.set(s.fore, 0, 0)), w);
  }
}

/** Letakkan b relatif terhadap a. x: ke kiri a (+) · z: ke depan a (+), dalam satuan dunia. */
function place(a, b, x, z) {
  const o = a.ch.object, p = v3().set(x, 0, z).applyQuaternion(o.quaternion).add(o.position);
  b.ch.object.position.set(p.x, b.ch.object.position.y, p.z);
  b.ch.object.rotation.y = b.heading = o.rotation.y;
}
const role = (actor, name, hands) => { actor.family = { role: name, hands, w: actor.family?.w ?? 0 }; };
export const release = (...actors) => actors.forEach((a) => { a.family = null; });

export const FORMATIONS = {
  /** Penjaga di depan menghadap ancaman, anak di belakang memegang punggungnya. */
  lindungi(guard, child) {
    const d = (width(guard) + width(child)) / 2;
    place(guard, child, -0.2 * d, -0.95 * d);
    role(guard, 'pelindung', null);
    role(child, 'berlindung', { Left: back(guard), Right: back(guard) });
  },
  /** Satu orang tua merangkul dua anak di kiri dan kanannya. */
  rangkul(parent, left, right) {
    const d = width(parent);
    place(parent, left, (d + width(left)) * 0.56, 0.2 * d);
    place(parent, right, -(d + width(right)) * 0.56, 0.2 * d);
    role(parent, 'merangkul', { Left: shoulder(left, 'Right'), Right: shoulder(right, 'Left') });
    role(left, 'berlindung'); role(right, 'berlindung');
  },
  /** Tangan orang tua di bahu anak yang berjalan sedikit di depan. */
  tuntun(parent, child) {
    const d = (width(parent) + width(child)) / 2;
    place(parent, child, 0.95 * d, 0.4 * d);
    role(parent, 'menuntun', { Left: shoulder(child, 'Right') });
    role(child, 'menuntun');
  },
};

/** Keluarga bergerak bersama ke (x, z) tanpa mengubah jarak antar anggota. */
export function moveTogether(leader, others, x, z, gait = 'jalan pelan') {
  const from = leader.ch.object.position, dx = x - from.x, dz = z - from.z;
  for (const a of [leader, ...others]) { const p = a.ch.object.position; a.walkTo(p.x + dx, p.z + dz, gait); }
}
