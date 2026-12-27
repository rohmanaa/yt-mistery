// Ekspresi dan bahasa tubuh saat lari. Hanya badan atas dan wajah; kaki, pinggul, dan langkah tidak disentuh.
import { transitionExpression, setMouth, setEyeDirection } from './FacialExpression.js';

export const RUN_MOODS = { normal: 'lari fokus', takut: 'lari takut', lelah: 'lari lelah', panik: 'lari panik', waspada: 'lari waspada' };
const span = (t, a, b) => { const k = Math.max(0, Math.min(1, (t - a) / (b - a))); return k * k * (3 - 2 * k); };
const NECK = { takut: 1.35, panik: 0.8 };

export function runMood(a, pose, dt) {
  const s = (a.moodState ??= { on: null, w: 0, t: 0, breath: null });
  const want = a.state === 'Running' ? (a.mood ?? 'normal') : null;
  const face = (name) => a.ch.expression === name;
  if (want !== s.on) {
    if (want) transitionExpression(a.ch, RUN_MOODS[want], 0.4, { intensity: a.style.posture?.face ?? 1 });
    else {
      setEyeDirection(a.ch, null);
      if (face(RUN_MOODS[s.on])) transitionExpression(a.ch, 'netral', 0.5); // jangan menimpa ekspresi aksi lain
    }
    if (want) { s.mood = want; s.t = 0; s.breath = null; }
    s.on = want;
  }
  s.w += ((want ? 1 : 0) - s.w) * Math.min(1, 6 * dt);
  if (s.w < 0.01) return;
  s.t += dt;
  const m = s.mood, w = s.w * (a.style.posture?.face ?? 1), sides = [['Left', 1], ['Right', -1]];
  // menoleh ke belakang (takut) atau mencari arah (panik)
  const c = s.t % 2.4, back = NECK[m] ? span(c, 0.7, 1.0) * (1 - span(c, 1.55, 1.9)) : 0;
  const dir = m === 'panik' && Math.floor(s.t / 2.4) % 2 ? -1 : 1;
  pose.add('Neck', 0, back * NECK[m] * dir * w || 0, 0).add('Chest', 0, back * 0.22 * dir * w, 0);
  if (want) setEyeDirection(a.ch, back > 0.3 ? (dir > 0 ? 'left' : 'right') : null);
  if (m === 'takut' || m === 'panik') for (const [side, sign] of sides) {
    pose.move(side + 'Shoulder', 0, 0.16 * w, 0).add(side + 'UpperArm', 0, 0, -sign * 0.06 * w).add(side + 'Forearm', -0.25 * w);
  }
  if (m === 'panik') pose.add('Head', 0, Math.sin(s.t * 7) * 0.12 * w, 0);
  if (m === 'lelah') {
    pose.add('Head', 0.22 * w, 0, 0).add('Spine', 0.07 * w);
    for (const [side] of sides) {
      pose.move(side + 'Shoulder', 0, -0.1 * w, 0);
      for (const j of ['UpperArm', 'Forearm']) { const r = pose.r[side + j]; if (r) r[0] *= 1 - 0.35 * w; }
    }
    const open = Math.sin(s.t * 5.5) > 0; // napas berat
    if (want && open !== s.breath && s.t > 0.4) { s.breath = open; setMouth(a.ch, open ? 'fullyOpen' : 'slightlyOpen'); }
  }
}
