// Expression System V3: preset -> nilai numerik -> diinterpolasi per frame. Geometri wajah tidak pernah dibangun ulang.
// Kiri/kanan = sisi milik karakter. brows/eyes: indeks 0 = kanan karakter (-x), 1 = kiri (+x).

import { viseme } from './speech.js';
import { rng } from '../../core/AssetManager.js';

const seeded = (ch) => rng([...(ch.def?.name ?? 'x')].reduce((h, c) => h * 31 + c.charCodeAt(0), 7) % 2147483646 + 1);

export const BROWS = { // y: naik/turun, tilt: + ujung dalam naik, x: merapat, tip: ujung luar
  neutral: {}, raised: { y: 0.2 }, lowered: { y: -0.1 }, innerRaised: { y: 0.07, tilt: 0.38, tip: -0.06 },
  angledDown: { y: -0.06, tilt: -0.34, tip: 0.05 }, furrowed: { y: -0.11, tilt: -0.2, x: 0.09 }, asymmetric: { y: 0.24, tilt: 0.14 },
  panicked: { y: 0.17, tilt: 0.34, x: 0.05, tip: -0.05 },
};
// nama bentuk, skala lebar, skala tinggi
export const MOUTH = {
  neutral: ['datar', 1, 1], smallSmile: ['senyum', 0.85, 0.8], wideSmile: ['senyum', 1.4, 1.6], asymmetric: ['seringai', 1.15, 1],
  slightlyOpen: ['sedikit', 1, 1], fullyOpen: ['terbuka', 1.1, 1.1], laugh: ['lebar', 1, 1], worried: ['cemas', 1, 1], frown: ['cemberut', 1.15, 1.25], tight: ['rapat', 1, 1], scream: ['lebar', 1.1, 1.3],
};
export const EYE_DIRECTIONS = { center: [0, 0], left: [1, 0], right: [-1, 0], up: [0, 1], down: [0, -1] };

// L/R: alis · open: tinggi mata · lid: kelopak 0..1 · shut: 'happy'|'calm' · gaze · head [tunduk(+), toleh, miring]
// lean: badan maju(+) · back: mundur · sh: bahu · arms [angkat, rentang] · chin · shake
const E = (label, L, R, mouth, o = {}) => ({ label, L, R, mouth, open: 1, lid: 0, shut: null, gaze: [0, 0], head: [0, 0, 0], lean: 0, back: 0, sh: 0, arms: [0, 0], chin: 0, shake: 0, shade: 0, ...o });
export const EMOTIONS = {
  netral: E('neutral', 'neutral', 'neutral', 'neutral'),
  penasaran: E('curious', 'raised', 'raised', 'slightlyOpen', { open: 1.12, gaze: [0.7, -0.2], head: [0.05, 0.12, 0.24], lean: 0.14, arms: [0.15, 0] }),
  kaget: E('surprised', 'raised', 'raised', 'fullyOpen', { open: 1.3, head: [-0.18, 0, 0], lean: -0.14, back: 0.22, sh: 0.18, arms: [0.55, 0.45] }),
  takut: E('afraid', 'innerRaised', 'innerRaised', 'slightlyOpen', { open: 1.26, gaze: [0, 0.1], head: [-0.12, -0.12, -0.08], lean: -0.2, back: 0.4, sh: 0.28, arms: [1.0, 0.15] }),
  panik: E('panicking', 'innerRaised', 'innerRaised', 'scream', { open: 1.32, head: [-0.16, 0, 0], lean: -0.14, back: 0.3, sh: 0.3, arms: [1.7, 0.6], shake: 1 }),
  bingung: E('confused', 'asymmetric', 'lowered', 'asymmetric', { gaze: [-0.5, 0.6], head: [0, 0, -0.28], sh: 0.14, arms: [0.3, 0.4] }),
  berpikir: E('thinking', 'furrowed', 'innerRaised', 'tight', { lid: 0.22, gaze: [0.8, -0.7], head: [0.2, -0.08, 0.12], lean: 0.05, chin: 1 }),
  yakin: E('confident', 'neutral', 'raised', 'asymmetric', { lid: 0.2, head: [-0.14, 0, 0.05], lean: -0.07, sh: 0.1, arms: [0, 0.2] }),
  serius: E('serious', 'furrowed', 'furrowed', 'tight', { lid: 0.28, head: [0.12, 0, 0], lean: 0.08 }),
  // tawa: mulut terbuka dengan deretan gigi (bentuk 'terbuka'), mata memejam, kepala sedikit mundur
  tawa: E('laughing', 'raised', 'raised', 'laugh', { shut: 'happy', lid: 1, head: [0.06, 0, 0.1], sh: 0.1 }),
  senang: E('happy', 'raised', 'raised', 'wideSmile', { shut: 'happy', lid: 1, head: [-0.06, 0, 0.14], sh: 0.1, arms: [0.3, 0.2] }),
  khawatir: E('worried', 'innerRaised', 'innerRaised', 'worried', { lid: 0.1, gaze: [-0.4, -0.5], head: [0.18, 0, -0.14], sh: 0.22, arms: [0.55, -0.12] }),
  curiga: E('suspicious', 'furrowed', 'asymmetric', 'asymmetric', { lid: 0.52, gaze: [-0.9, 0], head: [0.06, 0.16, 0.18], lean: 0.1 }),
  lega: E('relieved', 'innerRaised', 'innerRaised', 'smallSmile', { shut: 'calm', lid: 1, head: [-0.1, 0, 0.1], sh: -0.14, lean: -0.05 }),
  konsentrasi: E('concentrating', 'innerRaised', 'innerRaised', 'tight', { shut: 'calm', lid: 1, head: [0.12, 0, 0], sh: 0.14 }),
  tegas: E('determined', 'angledDown', 'angledDown', 'frown', { lid: 0.14, head: [0.1, 0, 0], lean: 0.12, sh: 0.1, arms: [0.45, 0.1] }),
  'senyum sopan': E('polite smile', 'raised', 'raised', 'smallSmile', { head: [0.16, 0, 0.07], lean: 0.12 }),
  'senyum tipis': E('subtle asymmetric smile', 'neutral', 'raised', 'asymmetric', { lid: 0.42, gaze: [0.35, 0], head: [0.02, 0, -0.14] }),
  tenang: E('calm', 'neutral', 'neutral', 'smallSmile', { shut: 'calm', lid: 1, head: [0.07, 0, 0], sh: -0.08 }),
  menatap: E('staring', 'lowered', 'lowered', 'neutral', { open: 1.3, head: [0.14, 0, 0], lean: 0.05 }),
  misterius: E('mysterious', 'angledDown', 'furrowed', 'asymmetric', { lid: 0.45, gaze: [0.7, 0], head: [0.24, -0.2, 0.08], shade: 1 }),
};
// ekspresi lari: tanpa lean/back agar mekanika sprint tidak berubah
Object.assign(EMOTIONS, {
  'lari fokus': E('run focus', 'lowered', 'lowered', 'slightlyOpen', { lid: 0.18 }),
  'lari takut': E('run fear', 'innerRaised', 'innerRaised', 'fullyOpen', { open: 1.28 }),
  'lari lelah': E('run tired', 'innerRaised', 'innerRaised', 'slightlyOpen', { lid: 0.48, gaze: [0, -0.4] }),
  'lari panik': E('run panic', 'panicked', 'panicked', 'scream', { open: 1.34 }),
  'lari waspada': E('run alert', 'furrowed', 'furrowed', 'tight', { lid: 0.12 }),
});
// Other Presence: wajah terlalu tenang (bukan zombie), lalu lelah setelahnya
Object.assign(EMOTIONS, {
  asing: E('foreign', 'neutral', 'neutral', 'neutral', { lid: 0.16, open: 1.06, head: [0.05, 0, 0] }),
  lelah: E('exhausted', 'innerRaised', 'innerRaised', 'slightlyOpen', { lid: 0.42, gaze: [0, -0.5], head: [0.14, 0, -0.06] }),
});
const ALIAS = { tersenyum: 'senang', ramah: 'senyum sopan', menyelidik: 'curiga', waspada: 'curiga' };
for (const [k, v] of Object.entries(EMOTIONS)) ALIAS[v.label] = k; // boleh memakai nama Inggris

const brow = (name, side) => { const b = BROWS[name] ?? BROWS.neutral; return { [side + 'y']: b.y ?? 0, [side + 't']: b.tilt ?? 0, [side + 'x']: b.x ?? 0, [side + 'p']: b.tip ?? 0 }; };
function values(e, k) {
  const [, mw, mh] = MOUTH[e.mouth];
  return {
    ...brow(e.L, 'l'), ...brow(e.R, 'r'), ly: (BROWS[e.L].y ?? 0) * k, ry: (BROWS[e.R].y ?? 0) * k,
    lt: (BROWS[e.L].tilt ?? 0) * k, rt: (BROWS[e.R].tilt ?? 0) * k,
    open: 1 + (e.open - 1) * k, lid: e.lid * k, gx: e.gaze[0] * k, gy: e.gaze[1] * k, mw: 1 + (mw - 1) * k, mh: 1 + (mh - 1) * k,
    hx: e.head[0] * k, hy: e.head[1] * k, hz: e.head[2] * k, lean: e.lean * k, back: e.back * k, sh: e.sh * k,
    raise: e.arms[0] * k, spread: e.arms[1] * k, chin: e.chin * k, shake: e.shake * k, shade: e.shade * k,
  };
}

function fx(ch) {
  if (!ch.fx) {
    const v = values(EMOTIONS.netral, 1);
    const rand = seeded(ch); // acak berbiji per tokoh, agar ulang dan seek menghasilkan gerak yang sama
    ch.fx = { rand, from: { ...v }, to: v, cur: { ...v }, t: 1, dur: 0, hold: Infinity, mouth: 'neutral', shut: null, gaze: null, clock: 0, blinkIn: 1 + rand() * 3, blink: 0, glance: [0, 0], glanceIn: 1 };
  }
  return ch.fx;
}
/** Ubah sebagian target; selalu mulai dari nilai yang sedang tampil sehingga tidak melompat. */
function retarget(ch, patch, duration = 0.25, stagger = null) {
  const f = fx(ch);
  f.stagger = stagger; f.elapsed = 0; f.nextMouth = null;
  f.from = { ...f.cur }; f.to = { ...f.to, ...patch }; f.t = 0; f.dur = duration;
  if (duration <= 0) updateExpression(ch, 0);
}

/** opts.duration: lama transisi · opts.hold: lama ekspresi sebelum kembali netral */
const GUARDED = /takut|panik|kaget|khawatir|lega|konsentrasi|lari/;
export function transitionExpression(ch, emotion, duration = 0.45, { intensity = 1, hold = Infinity, stagger = null } = {}) {
  const key = EMOTIONS[emotion] ? emotion : ALIAS[emotion], e = EMOTIONS[key];
  if (!e) return false;
  const f = fx(ch), k = Math.max(0, Math.min(1, intensity));
  ch.expression = key; f.hold = hold; f.gaze = null;
  const prev = f.mouth;
  stagger ??= ch.acting?.face ?? null; // urutan mata > alis > mulut berlaku untuk semua ekspresi
  f.mouth = k > 0.25 ? e.mouth : 'neutral'; f.shut = k > 0.6 ? e.shut : null;
  const v = values(e, k), mask = ch.acting?.mask;
  if (mask && GUARDED.test(key)) { // wajah sulit dibaca: alis nyaris diam, mulut tetap
    for (const n in v) if (/^[lr][ytxp]$/.test(n)) v[n] *= mask.brow;
    Object.assign(v, { open: 1 + (v.open - 1) * mask.eyes, mw: 1, mh: 1, shake: 0, lean: 0, back: 0 });
    f.mouth = 'neutral'; f.shut = null;
  }
  retarget(ch, v, duration, stagger);
  // mulut tidak bertukar seketika: tetap, lewat bentuk perantara, baru bentuk akhir
  if (stagger && duration > 0 && prev !== f.mouth) { f.nextMouth = f.mouth; f.mouth = f.prevMouth = prev; }
  return true;
}
/** Campuran dua preset: weight 0 = base, 1 = over. Dipakai indra keenam agar ekspresi lari tidak hilang. */
export function blendExpression(ch, base, over, weight, duration = 0.45, intensity = 1) {
  const a = EMOTIONS[base], b = EMOTIONS[over] ?? EMOTIONS[ALIAS[over]];
  if (!a || !b) return false;
  const f = fx(ch), w = Math.max(0, Math.min(1, weight)), va = values(a, intensity), vb = values(b, 1);
  ch.expression = w > 0.5 ? (EMOTIONS[over] ? over : ALIAS[over]) : base;
  f.hold = Infinity; f.gaze = null; f.shut = null; const prev = f.mouth;
  f.mouth = ch.acting?.mask ? 'neutral' : (w > 0.5 ? b : a).mouth;
  retarget(ch, Object.fromEntries(Object.keys(va).map((k) => [k, va[k] + (vb[k] - va[k]) * w * (ch.acting?.mask?.eyes ?? 1)])), duration, ch.acting?.face ?? null);
  if (ch.acting?.face && prev !== f.mouth) { f.nextMouth = f.mouth; f.mouth = prev; }
  return true;
}
export const setExpression = (ch, emotion, intensity = 1) => transitionExpression(ch, emotion, 0.35, { intensity });
/** direction: 'left' | 'right' | 'up' | 'down' | 'center' | [x, y] | null (ikut preset) */
export function setEyeDirection(ch, direction) { fx(ch).gaze = direction == null ? null : EYE_DIRECTIONS[direction] ?? direction; }
export function setEyebrows(ch, left, right = left) { retarget(ch, { ...brow(left, 'l'), ...brow(right, 'r') }); }
export function setMouth(ch, expression) {
  const m = MOUTH[expression]; if (!m) return;
  retarget(ch, {}, 0); fx(ch).mouth = expression; retarget(ch, { mw: m[1], mh: m[2] });
}
/** rotation: [tunduk(+x), toleh(y), miring(z)] dalam radian */
export function setHeadPose(ch, [x = 0, y = 0, z = 0]) { retarget(ch, { hx: x, hy: y, hz: z }); }

const ORDER = [[/^(open|lid|g[xy])$/, 0], [/^[lr][ytxp]$/, 1], [/^m[wh]$/, 2], [/^h[xyz]$/, 3], [/^(sh|lean|back)$/, 4]];
const rank = (k) => ORDER.find(([re]) => re.test(k))?.[1] ?? 5;

/** Dipanggil tiap frame oleh Actor. lookYaw: arah target pandang relatif badan. */
export function updateExpression(ch, dt, lookYaw = null) {
  const f = fx(ch), v = f.cur;
  f.clock += dt; f.hold -= dt;
  if (f.hold <= 0) transitionExpression(ch, 'netral');
  f.t = f.dur > 0 ? Math.min(1, f.t + dt / f.dur) : 1;
  f.elapsed = (f.elapsed ?? 0) + dt;
  for (const k in f.to) {
    const p = f.stagger && f.dur > 0 ? Math.max(0, Math.min(1, (f.elapsed - rank(k) * f.stagger) / f.dur)) : f.t;
    v[k] = f.from[k] + (f.to[k] - f.from[k]) * p * p * (3 - 2 * p);
  }
  if (f.nextMouth) {
    const at = 2 * f.stagger;
    if (f.elapsed >= at + f.dur * 0.5) { f.mouth = f.nextMouth; f.nextMouth = null; }
    else if (f.elapsed >= at) f.mouth = 'slightlyOpen';
  }
  // kedip alami dan lirikan kecil saat diam
  f.blinkIn -= dt;
  if (ch.expression === 'asing') f.blinkIn = Math.max(f.blinkIn, 0.4); // tidak berkedip selama dipengaruhi
  const bl = ch.acting?.blink ?? { time: 0.16, min: 2, range: 3.5 };
  if (f.blinkIn <= 0) { f.blink = bl.time; f.blinkIn = bl.min + f.rand() * bl.range; }
  f.blink = Math.max(0, f.blink - dt);
  const blink = f.blink > 0 ? Math.sin((1 - f.blink / bl.time) * Math.PI) : 0;
  f.glanceIn -= dt;
  if (f.glanceIn <= 0) { f.glanceIn = 0.9 + f.rand() * 2; f.glance = [(f.rand() - 0.5) * 0.5, (f.rand() - 0.5) * 0.3]; }
  const calmEyes = ['menatap', 'misterius', 'asing'].includes(ch.expression) ? 0 : 1;
  let [gx, gy] = f.gaze ?? [v.gx + f.glance[0] * calmEyes, v.gy + f.glance[1] * calmEyes];
  if (lookYaw !== null) gx = Math.max(-1, Math.min(1, lookYaw * 1.6));
  const ease = 1 - Math.exp(-18 * dt);
  f.ex = (f.ex ?? gx) + (gx - (f.ex ?? gx)) * ease; f.ey = (f.ey ?? gy) + (gy - (f.ey ?? gy)) * ease;

  const face = ch.face;
  face.brows.forEach((b, i) => {
    const p = i ? 'l' : 'r', dir = i ? -1 : 1;
    b.position.set((i ? 1 : -1) * (face.eyeX - v[p + 'x']), 1.68 + v[p + 'y'], b.position.z);
    b.rotation.z = v[p + 't'] * dir;
    b.userData.tip.position.y = v[p + 'p'];
  });
  const lid = Math.min(1, v.lid + (1 - v.lid) * blink);
  face.eyes.forEach((eye, i) => {
    const { open, closed, calm, lidSkin, lidLine } = eye.userData;
    const shut = !!f.shut && v.lid > 0.9; // harus boolean: three.js menganggap visible=null sebagai tampil
    open.visible = !shut; closed.visible = shut && f.shut === 'happy'; calm.visible = shut && f.shut === 'calm';
    eye.scale.y = shut ? 1 : v.open;
    lidSkin.scale.y = Math.max(0.001, lid * 0.5); lidSkin.visible = !shut && lid > 0.02;
    lidLine.position.y = 0.25 - lid * 0.5; lidLine.visible = !shut && lid > 0.02;
    const side = i ? 1 : -1, pupil = face.pupils[i];
    pupil.position.set(f.ex * 0.11 + side * 0.09 * Math.abs(f.ex), f.ey * 0.07, 0);
    pupil.scale.y = 1 - 0.28 * Math.abs(f.ey);
  });
  const talk = viseme(ch, dt);
  const shape = talk ? talk[0] : MOUTH[f.mouth][0];
  for (const [name, m] of Object.entries(face.mouths)) { m.visible = name === shape; if (m.visible) m.scale.set(talk ? talk[1] : v.mw, talk ? talk[2] : v.mh, 1); }
  face.shade.visible = v.shade > 0.05; face.shade.material.opacity = 0.55 * v.shade;
  return v;
}
