// Ekspresi dan bahasa tubuh saat lari. Hanya badan atas dan wajah; kaki, pinggul, dan langkah tidak disentuh.
import { transitionExpression, setMouth, setEyeDirection } from './FacialExpression.js';

export const RUN_MOODS = { normal: 'lari fokus', takut: 'lari takut', lelah: 'lari lelah', panik: 'lari panik', waspada: 'lari waspada' };
const span = (t, a, b) => { const k = Math.max(0, Math.min(1, (t - a) / (b - a))); return k * k * (3 - 2 * k); };
const NECK = { takut: 1.35, panik: 1.25 };
// Identitas gerak: face = jeda antar bagian wajah; lag = jeda kepala/bahu/tangan setelah mata
const ACTING = { face: 0.06, duration: 0.3, lag: { head: 0.14, shoulder: 0.26, arm: 0.38 }, attack: 7, release: 4,
  neck: 1, period: 2.4, hold: 0.55, shoulder: 1, guard: 0, chest: 0, swing: 1, twist: 1 };

export function runMood(a, pose, dt) {
  const s = (a.moodState ??= { on: null, t: 0, since: 0, breath: null, w: { head: {}, shoulder: {}, arm: {} } });
  const P = { ...ACTING, ...a.style.acting };
  // moodAnyState: dipakai Rig Viewer untuk menguji ekspresi saat diam/berjalan
  const want = a.state === 'Running' || a.moodAnyState ? (a.mood ?? 'normal') : null;
  const o = a.moodOptions ?? {}, k = o.intensity ?? 1, key = `${want}|${k}`;
  if (key !== s.key) {
    if (want !== s.on) { s.since = 0; s.breath = null; }
    s.key = key;
    if (want) transitionExpression(a.ch, RUN_MOODS[want], o.duration ?? P.duration, { intensity: (a.style.posture?.face ?? 1) * k, stagger: P.face });
    else {
      setEyeDirection(a.ch, null);
      if (a.ch.expression === RUN_MOODS[s.on]) transitionExpression(a.ch, 'netral', 0.5); // jangan menimpa ekspresi aksi lain
    }
    s.on = want;
  }
  s.t += dt; s.since += dt;
  // bobot per bagian per mood: tiap bagian menyusul dengan jedanya, tanpa lompatan saat mood berganti
  let total = 0;
  for (const part in s.w) for (const m in RUN_MOODS) {
    const goal = want === m ? k : 0, cur = s.w[part][m] ?? 0;
    const late = goal > cur && s.since < P.lag[part];
    const next = late ? cur : cur + (goal - cur) * Math.min(1, (goal > cur ? P.attack : P.release) * dt);
    total += (s.w[part][m] = next);
  }
  if (total < 0.01 && !want) return;
  const face = a.style.posture?.face ?? 1, W = (part, m) => (s.w[part][m] ?? 0) * face;
  const sides = [['Left', 1], ['Right', -1]];
  // menoleh ke belakang: fase berjalan terus; amplitudo mengikuti bobot kepala
  const glance = (t) => { const c = t % P.period; return span(c, 0.5, 0.85) * (1 - span(c, 0.85 + P.hold, 1.2 + P.hold)); };
  const head = (o.head ?? 1) * (1 - (a.senseRun?.headWeight ?? 0));
  const neck = (W('head', 'takut') * NECK.takut + W('head', 'panik') * NECK.panik) * P.neck * head;
  const dir = Math.floor(s.t / P.period) % 2 ? -1 : 1, back = glance(s.t);
  pose.add('Neck', 0, back * neck * dir, 0).add('Chest', 0, back * neck * dir * 0.16, 0);
  if (want) setEyeDirection(a.ch, glance(s.t + 0.2) * neck > 0.25 ? (dir > 0 ? 'left' : 'right') : null); // mata mendahului

  const fear = W('shoulder', 'takut') + W('shoulder', 'panik'), panic = W('head', 'panik'), alert = W('shoulder', 'waspada');
  const guard = W('arm', 'takut') + W('arm', 'panik');
  const tired = W('head', 'lelah'), slump = W('shoulder', 'lelah'), limp = W('arm', 'lelah');
  pose.add('Chest', P.chest * (fear + alert) + Math.sin(s.t * 4.3) * 0.03 * panic, 0, 0);
  pose.add('Head', 0.05 * panic + 0.22 * tired, Math.sin(s.t * 7) * 0.03 * panic * head, 0).add('Spine', 0.07 * slump);
  for (const [side, sign] of sides) {
    pose.move(side + 'Shoulder', 0, (0.17 * fear + 0.05 * alert) * P.shoulder - 0.1 * slump, 0);
    pose.add(side + 'UpperArm', 0, 0, sign * (0.1 * W('arm', 'panik') - (0.06 + P.guard) * guard));
    pose.add(side + 'Forearm', -0.25 * guard);
    for (const j of ['UpperArm', 'Forearm']) { const r = pose.r[side + j]; if (r) r[0] *= 1 - 0.35 * limp; }
    const up = pose.r[side + 'UpperArm'];
    if (up && a.state === 'Running') up[0] *= 1 + (P.swing - 1) * Math.min(1, a.loco.run);
  }
  if (pose.r.Chest) pose.r.Chest[1] *= P.twist;
  if (want === 'lelah' && s.since > 0.7) { // napas berat
    const open = Math.sin(s.t * 5.5) > 0;
    if (open !== s.breath) { s.breath = open; setMouth(a.ch, open ? 'fullyOpen' : 'slightlyOpen'); }
  }
}
