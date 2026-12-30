// Emosi seluruh badan: wajah (FacialExpression) + pose. Lapisan tambahan di atas idle/jalan; kaki tetap milik locomotion.
import { EMOTIONS as FACE, transitionExpression } from './FacialExpression.js';

const F = (label, mouth, L, R, o = {}) => ({ label, L, R, mouth, open: 1, lid: 0, shut: null, gaze: [0, 0], head: [0, 0, 0], lean: 0, back: 0, sh: 0, arms: [0, 0], chin: 0, shake: 0, shade: 0, ...o });
Object.assign(FACE, {
  'e datar': F('poker face', 'neutral', 'neutral', 'neutral', { lid: 0.25 }),
  'e senyum': F('smiling', 'wideSmile', 'raised', 'neutral', { lid: 0.2 }),
  'e murka': F('enraged', 'scream', 'furrowed', 'furrowed', { open: 1.15 }),
  'e sedih': F('sad', 'frown', 'innerRaised', 'innerRaised', { lid: 0.4, gaze: [0, -0.7] }),
  'e menangis': F('weeping', 'frown', 'innerRaised', 'innerRaised', { shut: 'calm', lid: 1 }),
  'e malu': F('bashful', 'tight', 'innerRaised', 'raised', { lid: 0.25, gaze: [-0.8, -0.5] }),
  'e kesal': F('impatient', 'tight', 'furrowed', 'furrowed', { lid: 0.3, gaze: [0.8, 0] }),
  'e kaget': F('surprised', 'fullyOpen', 'raised', 'raised', { open: 1.35 }),
  'e takut': F('scared', 'worried', 'innerRaised', 'innerRaised', { open: 1.3 }),
  'e bingung': F('confused', 'asymmetric', 'raised', 'furrowed', { gaze: [-0.5, 0.6] }),
  'e halo': F('hello', 'wideSmile', 'raised', 'raised'),
  'e girang': F('celebrating', 'fullyOpen', 'raised', 'raised', { open: 1.1 }),
  'e suka': F('likes it', 'smallSmile', 'raised', 'raised', { lid: 0.3, gaze: [0.6, 0] }),
  'e tunduk': F('submissive', 'worried', 'innerRaised', 'innerRaised', { lid: 0.35, gaze: [-0.7, -0.6] }),
  'e dominan': F('dominant', 'asymmetric', 'lowered', 'raised', { lid: 0.3, gaze: [0, -0.3] }),
  'e benci': F('hates it', 'tight', 'furrowed', 'lowered', { lid: 0.35 }),
});

// sendi: [x, y, z] tambahan. Sisi kanan dicerminkan otomatis bila ditulis "Both".
// UpperArm x- = ke depan, z = membuka; Forearm x- = siku menekuk; Head/Neck x+ = menunduk; Spine x+ = membungkuk.
const BODY = {
  'e datar': {},
  'e senyum': { Head: [0, 0, 0.2], Spine: [0, 0, 0.06], LeftUpperArm: [0, 0, 0.3] },
  'e murka': { Spine: [0.22, 0, 0], Head: [-0.12, 0, 0.1], BothShoulder: 0.2, BothUpperArm: [-0.2, 0, 0.55], BothForearm: [-1.0, 0, 0], tremble: 1 },
  'e sedih': { Spine: [0.16, 0, 0], Neck: [0.14, 0, 0], Head: [0.16, 0, 0.12], BothShoulder: -0.14, BothUpperArm: [-0.15, 0, 0] },
  'e menangis': { Spine: [0.3, 0, 0], Neck: [0.2, 0, 0], Head: [0.2, 0, 0], BothUpperArm: [-1.25, 0, -0.1], BothForearm: [-1.7, 0, 0], sob: 1 },
  'e malu': { Head: [0.15, -0.35, 0.2], Chest: [0, 0.18, 0], BothShoulder: 0.14, RightUpperArm: [-0.9, 0, -0.2], RightForearm: [-1.9, 0, 0] },
  'e kesal': { Head: [0.05, 0.1, -0.2], Spine: [0.06, 0, -0.08], BothUpperArm: [0.15, 0, 0.6], BothForearm: [-1.4, 0, 0], tap: 1 },
  'e kaget': { Spine: [-0.12, 0, 0], Head: [-0.12, 0, 0], BothShoulder: 0.22, BothUpperArm: [-0.7, 0, 0.55], BothForearm: [-1.2, 0, 0] },
  'e takut': { Spine: [-0.08, 0, 0], Head: [0.05, 0.18, -0.12], BothShoulder: 0.28, BothUpperArm: [-0.95, 0, -0.12], BothForearm: [-1.75, 0, 0], tremble: 0.6 },
  'e bingung': { Head: [0, 0, -0.28], LeftUpperArm: [-2.3, 0, 0.35], LeftForearm: [-1.5, 0, 0], scratch: 1 },
  'e halo': { Head: [0, 0, 0.15], LeftUpperArm: [-0.2, 0, 2.3], LeftForearm: [-0.5, 0, 0], wave: 1 },
  'e girang': { Spine: [-0.1, 0, 0], Head: [-0.2, 0, 0], BothUpperArm: [-0.2, 0, 2.5], BothForearm: [-0.35, 0, 0], bounce: 1 },
  'e suka': { Spine: [0.1, 0, 0], Head: [0, 0, 0.24], BothUpperArm: [-0.55, 0, -0.2], BothForearm: [-1.5, 0, 0] },
  // mengecil dan memalingkan diri: bahu naik, badan condong menjauh, satu tangan menghalangi
  'e tunduk': { Spine: [0.14, 0, 0.14], Neck: [0.08, 0, 0], Head: [0.12, -0.4, 0.22], Chest: [0, -0.2, 0], BothShoulder: 0.24, LeftUpperArm: [-1.2, 0, -0.15], LeftForearm: [-1.6, 0, 0], RightUpperArm: [-0.2, 0, -0.2] },
  // mengambil ruang: dada maju, dagu terangkat, siku terbuka, condong ke lawan bicara
  'e dominan': { Spine: [0.08, 0, -0.1], Chest: [-0.08, 0.14, 0], Head: [-0.18, 0.15, -0.18], BothShoulder: 0.1, BothUpperArm: [0.1, 0, 0.75], BothForearm: [-1.25, 0, 0] },
  'e benci': { Spine: [-0.14, 0, 0], Head: [0.1, -0.3, -0.12], Chest: [0, -0.2, 0], BothUpperArm: [-0.5, 0, 0.15], BothForearm: [-1.55, 0, 0] },
};
export const EMOTION_NAMES = Object.keys(BODY);

export function emotionLayer(a, pose, dt) {
  const s = (a.emo ??= { name: null, shown: null, w: 0, t: 0 });
  const want = a.emotion ?? null;
  if (want !== s.name) {
    if (want) { s.shown = want; s.t = 0; transitionExpression(a.ch, want, 0.45); }
    else transitionExpression(a.ch, 'netral', 0.45);
    s.name = want;
  }
  s.w += ((want ? 1 : 0) - s.w) * Math.min(1, 5 * dt);
  if (s.w < 0.01 || !s.shown) return;
  s.t += dt;
  const b = BODY[s.shown], w = s.w * (a.emotionIntensity ?? 1), t = s.t;
  const add = (joint, v) => pose.add(joint, v[0] * w, (v[1] ?? 0) * w, (v[2] ?? 0) * w);
  // lengan yang dipakai gestur menggantikan pose pegang (senter/buku), bukan ditumpuk di atasnya
  const own = (joint) => { const r = pose.r[joint]; if (r) for (let i = 0; i < 3; i++) r[i] *= 1 - Math.min(1, w); };
  if (s.name) s.holding ??= (pose.r.LeftForearm?.[0] ?? 0) < -0.7; else s.holding = null;
  for (let [key, v] of Object.entries(b)) {
    if (s.holding && s.shown === 'e girang' && key.startsWith('Both') && /Arm|Forearm/.test(key)) key = 'Right' + key.slice(4);
    if (s.holding && s.shown === 'e halo' && key.startsWith('Left')) { key = 'Right' + key.slice(4); v = [v[0], v[1], v[2]]; }
    if (!Array.isArray(v) && key !== 'BothShoulder') continue;
    if (key === 'BothShoulder') { pose.move('LeftShoulder', 0, v * w, 0).move('RightShoulder', 0, v * w, 0); continue; }
    const sides = key.startsWith('Both') ? [['Left' + key.slice(4), 1], ['Right' + key.slice(4), -1]] : [[key, key.startsWith('Right') ? -1 : 1]];
    for (const [joint, sign] of sides) {
      if (/Arm|Forearm/.test(joint)) own(joint);
      add(joint, [v[0], v[1] * sign, v[2] * sign]);
    }
  }
  // gerak hidup: tidak membeku di satu pose
  if (b.wave) add(s.holding ? 'RightForearm' : 'LeftForearm', [0, 0, Math.sin(t * 9) * 0.5]);
  if (b.scratch) add('LeftForearm', [Math.sin(t * 12) * 0.14, 0, 0]);
  if (b.sob) { const k = Math.max(0, Math.sin(t * 7)) * Math.max(0, Math.sin(t * 1.7)); add('Chest', [k * 0.1, 0, 0]); add('Head', [k * 0.1, 0, 0]); }
  if (b.tremble) add('Head', [0, Math.sin(t * 31) * 0.035 * b.tremble, Math.sin(t * 23) * 0.03 * b.tremble]);
  if (b.tap) add('Head', [Math.max(0, Math.sin(t * 8)) * 0.05, 0, 0]);
  if (b.bounce) pose.move('Hips', 0, Math.abs(Math.sin(t * 6)) * 0.22 * w, 0);
  add('Chest', [Math.sin(t * (b.tremble ? 6 : 2.1)) * 0.015, 0, 0]); // napas
}
