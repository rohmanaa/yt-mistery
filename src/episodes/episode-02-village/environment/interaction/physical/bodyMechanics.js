// Mekanika badan untuk interaksi benda: panggul -> batang tubuh -> bahu -> lengan, plus arah siku dan pergelangan.
// Semua aditif di atas pose yang ada; solver tangan dan kaki tidak diganti.
import * as THREE from 'three';

const clamp01 = (k) => Math.min(1, Math.max(0, k));
export const ease = (k) => { k = clamp01(k); return k * k * (3 - 2 * k); };
/** Urutan rantai gerak: porsi panggul, batang tubuh, lalu bahu untuk progres 0..1. */
export const chain = (k) => ({ pelvis: ease(k / 0.7), torso: ease((k - 0.12) / 0.7), shoulder: ease((k - 0.24) / 0.68) });
export const REST = () => ({ pelvis: 0, torso: 0, shoulder: 0, weight: 0, glance: 0 });

/**
 * Lapisan pose. m = gaya karakter, v = nilai saat ini (0..1).
 * Panggul mundur dan bergeser ke kaki tumpu, tulang belakang menekuk, dada memutar balik, kepala tetap menatap.
 */
export function bodyPose(pose, m, v) {
  const bend = m.bend * v.torso;
  pose.move('Hips', -0.16 * v.weight * m.shift, -0.08 * v.pelvis, -0.5 * m.bend * v.pelvis);
  pose.add('Hips', 0, 0.07 * v.pelvis * m.twist, 0);
  pose.add('Spine', bend * 0.65, -0.06 * v.torso * m.twist, 0.04 * v.weight);
  pose.add('Chest', bend * 0.35, -0.1 * v.shoulder * m.twist, 0);
  pose.add('Neck', -bend * 0.4, 0, -0.02 * v.weight);
  pose.add('Head', -bend * 0.15 + 0.05 * v.glance, 0, m.tilt * v.glance);
  pose.move('RightShoulder', 0, 0, 0.12 * v.shoulder);
  pose.add('LeftUpperArm', 0.35 * bend, 0, 0.12 * v.torso); // lengan bebas mengimbangi
  pose.add('LeftForearm', -0.25 * v.torso);
}

const now = new THREE.Vector3(), want = new THREE.Vector3(), Q = new THREE.Quaternion();
/**
 * Puntiran pergelangan (radian) agar telapak TEGAK (normal +x mendatar, sejajar sisi benda),
 * memilih dari dua jawaban yang paling searah dengan `normal` dunia.
 */
export function wristTwist(rig, normal) {
  rig.RightForearm.updateWorldMatrix(true, false);
  rig.RightForearm.getWorldQuaternion(Q);
  const flat = Math.atan2(now.set(1, 0, 0).applyQuaternion(Q).y, want.set(0, 0, 1).applyQuaternion(Q).y);
  const facing = (t) => now.set(Math.cos(t), 0, -Math.sin(t)).applyQuaternion(Q).dot(normal);
  const best = facing(flat) >= facing(flat + Math.PI) ? flat : flat + Math.PI;
  return THREE.MathUtils.clamp(Math.atan2(Math.sin(best), Math.cos(best)), -1.5, 1.5);
}
