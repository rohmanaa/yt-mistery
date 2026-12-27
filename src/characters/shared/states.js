// Definisi state: priority, fade, duration (sekali jalan), ownsBody (ekspresi tidak ikut menggerakkan badan).
import * as THREE from 'three';
import { solveArm } from './JointController.js';
import { transitionExpression } from './FacialExpression.js';
import { createSenseState } from './senseState.js';

const { clamp } = THREE.MathUtils;
export const ease = (k) => { k = clamp(k, 0, 1); return k * k * (3 - 2 * k); };
export const span = (t, a, b) => ease((t - a) / (b - a));
const overshoot = (k) => { k = clamp(k, 0, 1) - 1; return 1 + k * k * (2.7 * k + 1.7); };

const SIDES = [['Left', 1], ['Right', -1]];
/** Campur lengan menuju target IK (ruang Chest, relatif sendi bahu). */
export function reachArm(pose, side, target, w = 1) {
  const s = solveArm(target, pose.M?.ARM);
  for (const [n, to] of [[side + 'UpperArm', s.upper], [side + 'Forearm', [s.fore, 0, 0]]]) {
    const cur = pose.r[n] ?? [0, 0, 0];
    pose.r[n] = cur.map((v, i) => v + (to[i] - v) * w);
  }
}
const chin = (a, pose, w) => reachArm(pose, 'Right', new THREE.Vector3(1.25, 0.12, 1.42), w);

const Base = { priority: 0, chin };
const face = (a, name, dur, opts) => transitionExpression(a.ch, name, dur, opts);

/**
 * Kejutan: antisipasi (kepala dulu) -> reaksi -> berat ke belakang + dua langkah penopang -> pulih.
 * args.intensity: 1 normal; di bawah 0,6 karakter tidak perlu melangkah.
 */
function surprise(a, p, t, dt) {
  const power = a.args.intensity ?? 1, k = a.style.intensity * power, loco = a.loco, o = a.ch.object, m = a.startle;
  const antic = span(t, 0, 0.18) * (1 - span(t, 0.22, 0.34));
  const hit = overshoot((t - 0.2) / 0.24) * (1 - span(t, 1.35, 2.5)) * k;
  const arms = overshoot((t - 0.26) / 0.29) * (1 - span(t, 1.5, 2.55)) * k;
  p.add('Neck', -0.08 * antic - 0.1 * hit).add('Head', -0.05 * hit);
  // dada tertarik sedikit; pinggul turun (lutut menekuk) dan bergeser kecil, tetap di atas tumpuan
  p.add('Spine', -0.04 * antic - 0.09 * hit).add('Chest', -0.05 * hit);
  p.move('Hips', 0, -0.05 * antic - 0.2 * hit, -0.1 * hit);
  for (const [s, sign] of SIDES) {
    p.move(s + 'Shoulder', 0, 0.08 * antic + 0.2 * hit, 0);
    p.add(s + 'UpperArm', -0.65 * arms, 0, sign * 0.32 * arms);
    p.add(s + 'Forearm', -1.3 * arms);
    p.add(s + 'Hand', -0.35 * arms);
  }
  if (t >= 0.2 && !a.reacted) { a.reacted = true; face(a, 'kaget', 0.16, { hold: 1.4 }); }

  // langkah mundur menunggu karakter benar-benar berhenti (mis. kaget saat berjalan)
  if (power < 0.6) return;
  if (m.at === null) {
    if (t < 0.26 || loco.busy) return;
    m.at = t; loco.hold = true;
    m.dist = 0.7 * Math.min(power, 1.3) * loco.legScale;
    loco.stepBack(1, m.dist + 0.22, 0.28);
  }
  const since = t - m.at;
  if (!m.second && since >= 0.3) { m.second = true; loco.stepBack(0, m.dist * (1 - span(since, 0.04, 0.6)) - 0.18, 0.3); }
  const done = m.dist * span(since, 0.04, 0.6), d = (done - m.done) * loco.S;
  m.done = done;
  o.position.x -= Math.sin(o.rotation.y) * d; o.position.z -= Math.cos(o.rotation.y) * d;
}

function fear(a, p, t) {
  const w = span(t, 0, 0.45);
  p.add('Spine', -0.07 * w).add('Neck', 0.06 * w, Math.sin(t * 0.9) * 0.14 * w, 0);
  p.move('Hips', 0, -0.22 * w, -0.22 * w);
  for (const [s, sign] of SIDES) {
    p.move(s + 'Shoulder', 0, 0.2 * w, 0);
    p.add(s + 'UpperArm', -0.55 * w, -sign * 0.35 * w, -sign * 0.08 * w);
    p.add(s + 'Forearm', -1.35 * w);
  }
}

export const STATES = {
  Sensing: { ...Base, ...createSenseState({ reachArm }) },
  Idle: { ...Base },
  Walking: { ...Base, priority: 2, fade: 0.3 },
  Running: { ...Base, priority: 2, fade: 0.45 },
  Stopping: {
    ...Base, priority: 1, duration: 0.8,
    pose(a, p, t) { // badan menyusul lalu mengendap
      const k = (a.args.run ? 1.6 : 1) * a.style.intensity, w = Math.sin(t * 9) * Math.exp(-t * 5) * k;
      p.add('Spine', w * 0.12).add('Neck', -w * 0.07).move('Hips', 0, -Math.abs(w) * 0.18, 0);
      for (const [s] of SIDES) p.add(s + 'UpperArm', -w * 0.18).move(s + 'Shoulder', 0, -Math.abs(w) * 0.06, 0);
    },
  },
  Turning: { ...Base, priority: 1, duration: 0.7, pose(a, p) { const r = clamp(a.loco.turnRate / 6, -1, 1); p.add('Neck', 0, r * 0.45, 0).add('Chest', 0, r * 0.2, -r * 0.05); } },
  LookingAround: {
    ...Base, priority: 1,
    pose(a, p, t) { // menoleh, berhenti sejenak, menoleh sisi lain
      const c = (t % 6) / 6, yaw = span(c, 0.04, 0.2) - 2 * span(c, 0.38, 0.62) + span(c, 0.8, 0.96);
      p.add('Neck', Math.sin(t * 0.7) * 0.08, yaw * 0.8, 0).add('Chest', 0, yaw * 0.22, 0).add('Spine', 0, yaw * 0.08, 0);
    },
  },
  Surprise: { ...Base, priority: 4, fade: 0.15, duration: 2.6, ownsBody: true, pose: surprise, exit(a) { a.loco.hold = false; }, enter(a) { a.reacted = false; a.startle = { at: null, second: false, done: 0, dist: 0 }; face(a, 'netral', 0.1); a.tremble.stop(true); } },
  Fear: {
    ...Base, priority: 3, ownsBody: true, pose: fear,
    enter(a) { face(a, 'takut', 0.35); a.tremble.start('sedang'); },
    exit(a, next) { face(a, 'netral', 0.6); if (next !== 'Trembling') a.tremble.stop(true); },
  },
  Trembling: {
    ...Base, priority: 3, ownsBody: true,
    enter(a) { face(a, 'takut', 0.4); a.tremble.start(a.args.level); },
    exit(a, next) { face(a, 'netral', 0.6); if (next !== 'Fear') a.tremble.stop(true); },
    pose(a, p, t) { const w = span(t, 0, 0.4); p.add('Spine', -0.03 * w); for (const [s] of SIDES) p.move(s + 'Shoulder', 0, 0.12 * w, 0).add(s + 'Forearm', -0.3 * w); },
  },
  Recovering: {
    ...Base, priority: 4, duration: 1.8, ownsBody: true,
    enter(a) { a.tremble.stop(true); face(a, 'lega', 0.6, { hold: 1.4 }); },
    pose(a, p, t) { // tarik napas panjang, bahu turun
      const w = Math.sin(Math.PI * clamp(t / 1.6, 0, 1));
      p.add('Spine', -0.06 * w).add('Neck', -0.1 * w);
      for (const [s] of SIDES) p.move(s + 'Shoulder', 0, 0.16 * Math.sin(Math.PI * clamp(t / 0.9, 0, 1)) - 0.08 * span(t, 0.9, 1.5), 0);
    },
  },
  Thinking: {
    ...Base, priority: 1, enter(a) { face(a, 'berpikir', 0.5); }, exit(a) { face(a, 'netral', 0.4); },
    pose(a, p, t) { chin(a, p, 1); p.add('RightHand', -0.2 + Math.max(0, Math.sin(t * 2.2)) * 0.12); },
  },
  Interacting: {
    ...Base, priority: 2,
    pose(a, p, t) {
      const kind = a.args.kind;
      if (kind === 'write') {
        reachArm(p, 'Left', new THREE.Vector3(-0.85, -0.55, 1.35));
        reachArm(p, 'Right', new THREE.Vector3(1.05 + Math.sin(t * 7) * 0.05, -0.5 + Math.sin(t * 11) * 0.03, 1.4));
        p.add('Neck', 0.3).add('Spine', 0.06);
      } else if (kind === 'point') {
        reachArm(p, 'Right', new THREE.Vector3(-0.1, 0.05, 2.14), span(t, 0, 0.35));
        p.add('Chest', 0, 0.12, 0).add('Neck', 0, -0.1, 0).add('Spine', 0.05);
      } else {
        const w = span(t, 0, 0.4);
        reachArm(p, 'Right', new THREE.Vector3(-0.35, -0.75 + Math.sin(t * 2) * 0.1, 1.5), w);
        p.add('Neck', 0.08 * w, 0, Math.sin(t * 1.3) * 0.07).add('Spine', 0.07 * w);
      }
    },
  },
  OpeningDoor: { ...Base, priority: 3, duration: 1.2, pose(a, p, t) { reachArm(p, 'Right', new THREE.Vector3(0.2, 0.1, 2), Math.sin(Math.PI * clamp(t / 1.2, 0, 1))); } },
  ClosingDoor: { ...Base, priority: 3, duration: 1.2 },
  Reaching: { ...Base, priority: 3, pose(a, p, t) { reachArm(p, 'Right', new THREE.Vector3(0.1, -0.15, 2.05), span(t, 0, 0.45)); } },
  HoldingObject: { ...Base, priority: 2, pose(a, p) { reachArm(p, 'Right', new THREE.Vector3(0.3, -0.7, 1.4)); } },
};
