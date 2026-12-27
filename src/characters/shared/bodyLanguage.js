// Bahasa tubuh per karakter + reaksi bertahap untuk SEMUA state. Satu-satunya sumber urutan reaksi badan:
// wajah (mata > alis > mulut) diurus FacialExpression; di sini kepala > bahu > torso > lengan > kaki > pulih.
// Saat bergerak, pinggul dan kaki tidak disentuh (Sprint V2 tetap).
const DEFAULT = {
  calm: {}, react: {}, amp: 1, lag: { head: 0.14, shoulder: 0.26, torso: 0.32, arm: 0.38, leg: 0.46 }, attack: 7, release: 3, scan: 0,
};
const SIDES = [['Left', 1], ['Right', -1]];
const HANDS_BUSY = ['Thinking', 'Interacting', 'OpeningDoor', 'ClosingDoor', 'Reaching', 'HoldingObject', 'OtherPresence'];
const TREMBLE = { ringan: 0.4, sedang: 0.7, kuat: 1 };
const SENSE = { weak: 0.35, medium: 0.65, strong: 1 };
const MOOD = { takut: 0.8, panik: 1, waspada: 0.35 };

/** Jenis dan kekuatan ancaman saat ini, dibaca dari state yang sudah ada. */
export function threatOf(a) {
  let kind = null, k = 0;
  const up = (kd, v) => { if (v > k) { kind = kd; k = v; } };
  if (a.state === 'Surprise') up('shock', Math.min(1.2, a.args.intensity ?? 1) * (a.t < 1.5 ? 1 : 0));
  if (a.state === 'Fear') up('fear', 1);
  if (a.state === 'Trembling') up('fear', TREMBLE[a.args.level] ?? 0.7);
  if (a.state === 'Sensing') up('sense', Math.min(1, a.args.reaction?.tense ?? 0.6));
  if (a.senseRun && !a.senseRun.release) up('sense', SENSE[a.senseRun.level]);
  if (a.state === 'Running' || a.moodAnyState) up('fear', (MOOD[a.mood] ?? 0) * (a.moodOptions?.intensity ?? 1));
  return { kind, k };
}

export function bodyLanguage(a, pose, dt) {
  const B = { ...DEFAULT, ...a.style.body };
  const s = (a.bodyState ??= { t: 0, since: 0, kind: null, level: 0, w: { head: 0, shoulder: 0, torso: 0, arm: 0, leg: 0 } });
  const { kind, k } = threatOf(a);
  if (kind && (kind !== s.kind || k > s.level + 0.1)) s.since = 0; // ancaman baru atau membesar
  s.kind = kind ?? s.kind; s.level = k; s.t += dt; s.since += dt;
  for (const part in s.w) {
    // indra keenam: bahu dan torso bergerak sebelum kepala "mengerti" sumbernya
    const lag = B.lag[part] * (kind === 'sense' && (part === 'shoulder' || part === 'torso') ? B.instinct ?? 1 : kind === 'shock' ? 0.5 : 1);
    const cur = s.w[part];
    if (k > cur && s.since < lag) continue;
    s.w[part] = cur + (k - cur) * Math.min(1, (k > cur ? B.attack : B.release) * dt);
  }
  const C = B.calm, R = B.react, w = s.w, moving = a.loco.busy;
  // bobot dilandaikan agar tidak melompat saat tangan sibuk atau mulai bergerak
  const busy = !!a.task || HANDS_BUSY.includes(a.state) || a.state === 'Sensing';
  s.free = (s.free ?? 1) + ((busy ? 0 : 1) - (s.free ?? 1)) * Math.min(1, 6 * dt);
  const free = s.free, posture = a.task ? free : 1;
  const still = Math.max(0, 1 - a.loco.speed / 0.3); // 0 saat bergerak: pinggul tidak disentuh
  s.still = (s.still ?? 1) + (still - (s.still ?? 1)) * Math.min(1, 6 * dt);
  const calmness = 1 - Math.min(1, w.torso);
  // postur dasar (selalu ada, juga saat bergerak)
  const upright = 0.3 + 0.7 * s.still; // saat berlari, bungkukan postur dikurangi
  pose.add('Spine', (C.spine ?? 0) * posture * upright).add('Chest', (C.chest ?? 0) * posture * upright).move('Chest', 0, 0, (C.chestForward ?? 0) * posture);
  pose.move('Neck', 0, -(C.neckIn ?? 0) * posture, (C.neckIn ?? 0) * 0.5 * posture).add('Head', (C.head ?? 0) * posture);
  if (!moving && a.state === 'Idle') pose.add('Neck', 0, Math.sin(s.t * 2.1) * Math.sin(s.t * 0.63) * B.scan * calmness * free * s.still);
  // reaksi bertahap
  pose.add('Neck', (R.neck ?? 0) * w.head, 0, 0).add('Head', (R.head ?? 0) * w.head, Math.sin(s.t * 2.6) * (R.search ?? 0) * w.head, (R.tilt ?? 0) * w.head);
  const bend = w.torso * s.still; // saat bergerak, lokomosi sudah mencondongkan badan
  pose.add('Spine', (R.spine ?? 0) * bend).add('Chest', (R.chest ?? 0) * bend);
  const hands = free * s.still;
  for (const [side, sign] of SIDES) {
    pose.move(side + 'Shoulder', 0, ((C.shoulderUp ?? 0) + (R.shoulderUp ?? 0) * w.shoulder) * posture, ((C.shoulderForward ?? 0) + (R.shoulderForward ?? 0) * w.shoulder) * posture);
    pose.add(side + 'UpperArm', (R.armForward ?? 0) * w.arm * hands, 0, sign * ((C.armsOut ?? 0) + (R.armsOut ?? 0) * w.arm) * free);
    pose.add(side + 'Forearm', ((C.elbow ?? 0) + (R.elbow ?? 0) * w.arm) * hands);
  }
  // tangan penyelidik: gerak kecil pada tangan kanan saat diam dan tenang
  if (a.state === 'Idle' && C.gesture) pose.add('RightForearm', -C.gesture * Math.max(0, Math.sin(s.t * 1.7)) ** 2 * calmness * hands);
  pose.move('Hips', 0, -(R.crouch ?? 0) * w.leg * still * posture, (R.weight ?? 0) * w.leg * still * posture);
}
