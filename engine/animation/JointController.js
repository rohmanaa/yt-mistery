// Satu-satunya penulis transform sendi. Lapisan animasi mengisi Pose; JointController menerapkannya sekali per frame.
import * as THREE from 'three';
import { JOINTS, LEG, ARM, DEFAULT_METRICS } from '../character/RigBuilder.js';

const { clamp } = THREE.MathUtils;
// batas anatomis pada sumbu x: siku hanya menekuk ke depan, lutut hanya ke belakang
const LIMITS = { LeftForearm: [-2.6, 0], RightForearm: [-2.6, 0], LeftLowerLeg: [0, 2.6], RightLowerLeg: [0, 2.6] };

export class Pose {
  constructor(M = DEFAULT_METRICS) { this.M = M; this.r = {}; this.p = {}; }
  set(name, x = 0, y = 0, z = 0) { this.r[name] = [x, y, z]; return this; }
  add(name, x = 0, y = 0, z = 0) { const v = (this.r[name] ??= [0, 0, 0]); v[0] += x; v[1] += y; v[2] += z; return this; }
  move(name, x = 0, y = 0, z = 0) { const v = (this.p[name] ??= [0, 0, 0]); v[0] += x; v[1] += y; v[2] += z; return this; }
  /** Campur dari `from` menuju pose ini: k=0 -> from, k=1 -> pose ini. */
  blendFrom(from, k) {
    for (const bag of ['r', 'p']) for (const n of new Set([...Object.keys(from[bag]), ...Object.keys(this[bag])])) {
      const a = from[bag][n] ?? [0, 0, 0], b = this[bag][n] ?? [0, 0, 0];
      this[bag][n] = a.map((v, i) => v + (b[i] - v) * k);
    }
    return this;
  }
  clone() { const c = new Pose(); for (const bag of ['r', 'p']) for (const n in this[bag]) c[bag][n] = [...this[bag][n]]; return c; }
}

export class JointController {
  constructor(rig) {
    this.rig = rig;
    this.M = rig.metrics ?? DEFAULT_METRICS;
    this.rest = Object.fromEntries(JOINTS.map((n) => [n, rig[n].position.clone()]));
  }
  apply(pose) {
    for (const n of JOINTS) {
      const j = this.rig[n], [x, y, z] = pose.r[n] ?? [0, 0, 0], lim = LIMITS[n], p = pose.p[n];
      j.rotation.set(lim ? clamp(x, ...lim) : x, y, z);
      j.position.copy(this.rest[n]);
      if (p) { j.position.x += p[0]; j.position.y += p[1]; j.position.z += p[2]; }
    }
  }
}

/**
 * IK dua tulang untuk kaki. d = posisi pergelangan relatif sendi pinggul (ruang Hips).
 * Mengembalikan sudut paha (maju negatif), lutut (tekuk positif), dan putaran samping.
 */
export function solveLeg(dx, dy, dz, leg = LEG) {
  const L1 = leg.thigh, L2 = leg.shin;
  const down = Math.hypot(dx, dy), roll = Math.atan2(dx, -dy);
  const d = clamp(Math.hypot(down, dz), Math.abs(L1 - L2) + 0.05, L1 + L2 - 1e-4);
  const knee = Math.PI - Math.acos(clamp((L1 * L1 + L2 * L2 - d * d) / (2 * L1 * L2), -1, 1));
  const beta = Math.acos(clamp((L1 * L1 + d * d - L2 * L2) / (2 * L1 * d), -1, 1));
  return { hip: -(Math.atan2(dz, down) + beta), knee, roll };
}

const DOWN = new THREE.Vector3(0, -1, 0), v = new THREE.Vector3(), t = new THREE.Vector3(), q = new THREE.Quaternion(), e = new THREE.Euler();
/** IK lengan: target = posisi telapak relatif sendi bahu (ruang Chest). Hasil: euler bahu dan sudut siku. */
export function solveArm(target, arm = ARM) {
  const a = arm.upper, b = arm.fore + arm.grip;
  const d = clamp(target.length(), Math.abs(a - b) + 0.05, a + b - 1e-4);
  const bend = Math.PI - Math.acos(clamp((a * a + b * b - d * d) / (2 * a * b), -1, 1));
  v.set(0, -a - b * Math.cos(bend), b * Math.sin(bend)).normalize(); // arah telapak bila bahu netral
  t.copy(target).normalize();
  if (t.lengthSq() === 0) t.copy(DOWN);
  e.setFromQuaternion(q.setFromUnitVectors(v, t));
  return { upper: [e.x, e.y, e.z], fore: -bend };
}
export const ARM_REACH = ARM.upper + ARM.fore + ARM.grip;
