// Ekspresi dan bahasa tubuh saat lari. Hanya badan atas dan wajah; kaki, pinggul, dan langkah tidak disentuh.
import { transitionExpression, setMouth, setEyeDirection } from './FacialExpression.js';

export const RUN_MOODS = { normal: 'lari fokus', takut: 'lari takut', lelah: 'lari lelah', panik: 'lari panik', waspada: 'lari waspada' };
const span = (t, a, b) => { const k = Math.max(0, Math.min(1, (t - a) / (b - a))); return k * k * (3 - 2 * k); };
const NECK = { takut: 1.35, panik: 1.25 };

export function runMood(a, pose, dt) {
  const s = (a.moodState ??= { on: null, w: 0, t: 0, breath: null });
  // moodAnyState: dipakai Rig Viewer untuk menguji ekspresi saat diam/berjalan
  const want = a.state === 'Running' || a.moodAnyState ? (a.mood ?? 'normal') : null;
  const o = a.moodOptions ?? {};
  const k = o.intensity ?? 1, key = `${want}|${k}`;
  const face = (name) => a.ch.expression === name;
  if (key !== s.key) {
    const changed = want !== s.on;
    s.key = key;
    if (want) transitionExpression(a.ch, RUN_MOODS[want], o.duration ?? 0.4, { intensity: (a.style.posture?.face ?? 1) * k });
    else {
      setEyeDirection(a.ch, null);
      if (face(RUN_MOODS[s.on])) transitionExpression(a.ch, 'netral', 0.5); // jangan menimpa ekspresi aksi lain
    }
    if (want && changed) { s.mood = want; s.t = 0; s.breath = null; }
    s.on = want;
  }
  s.w += ((want ? 1 : 0) - s.w) * Math.min(1, 6 * dt);
  if (s.w < 0.01) return;
  s.t += dt;
  const m = s.mood, w = s.w * (a.style.posture?.face ?? 1) * k, sides = [['Left', 1], ['Right', -1]];
  // menoleh ke belakang (takut) atau mencari arah (panik)
  const c = s.t % 2.4, back = NECK[m] ? span(c, 0.7, 1.0) * (1 - span(c, 1.55, 1.9)) : 0;
  const dir = m === 'panik' && Math.floor(s.t / 2.4) % 2 ? -1 : 1;
  // kanal kepala: bisa diskalakan sendiri, dan mengalah pada indra keenam
  const head = (o.head ?? 1) * (1 - (a.senseRun?.headWeight ?? 0));
  pose.add('Neck', 0, (back * (NECK[m] ?? 0) * dir * w) * head, 0).add('Chest', 0, back * 0.22 * dir * w * head, 0);
  if (want) setEyeDirection(a.ch, back * head > 0.3 ? (dir > 0 ? 'left' : 'right') : null);
  if (m === 'takut' || m === 'panik') for (const [side, sign] of sides) {
    pose.move(side + 'Shoulder', 0, 0.16 * w, 0).add(side + 'UpperArm', 0, 0, -sign * 0.06 * w).add(side + 'Forearm', -0.25 * w);
  }
  if (m === 'panik') { // tegang dan defensif: bahu naik, dada tersentak, siku sedikit terbuka
    pose.add('Head', 0.05 * w, Math.sin(s.t * 7) * 0.035 * w * head, 0).add('Chest', Math.sin(s.t * 4.3) * 0.035 * w, 0, 0);
    for (const [side, sign] of sides) pose.move(side + 'Shoulder', 0, 0.07 * w, 0).add(side + 'UpperArm', 0, 0, sign * 0.1 * w);
  }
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
