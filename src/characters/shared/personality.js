// EP02 Stage 04: akting per karakter. Opt-in lewat a.usePersonality(); tanpa itu tidak ada perubahan.
// Hanya sendi badan atas yang disentuh; kaki dan pinggul tetap milik locomotion.
import * as THREE from 'three';
import { transitionExpression, setEyeDirection } from './FacialExpression.js';
import './emotions.js';
import { reachArm } from './states.js';
import { habitLayer, habitReset, habitScene } from './habits.js';
import { rng } from '../../core/AssetManager.js';

// react: detik sebelum sadar · pause: jeda pengenalan · power: intensitas · ease: detik transisi
// hold: lama emosi · calm: detik pulih · asym: alis tak simetris · eye: bukaan mata · head: respons kepala
// shift: jeda lirikan · range: lebar lirikan · amp: amplitudo tubuh · rate: tempo napas
export const PROFILES = {
  ari: { react: 0.15, pause: 0.25, power: 0.95, ease: 0.28, hold: 2.2, calm: 1.2, asym: 0.07, eye: 1.0, head: 1.15, shift: 1.1, range: 0.9, amp: 1.0, rate: 1.05, curiosity: 0.85, confidence: 0.8, caution: 0.3, check: null, fear: 'brace', back: 0.3, fidget: 0.5, fearFace: 0.85, grin: 1.0 },
  lina: { react: 0.22, pause: 0.5, power: 1.0, ease: 0.36, hold: 3.0, calm: 2.4, asym: 0.02, eye: 1.12, head: 1.0, shift: 1.8, range: 0.7, amp: 0.9, rate: 1.2, curiosity: 0.9, confidence: 0.35, caution: 0.7, check: 'ari', fear: 'shrink', back: 0.6, fidget: 1.0, fearFace: 1.1, grin: 1.0 },
  father: { react: 0.45, pause: 0.8, power: 0.6, ease: 0.65, hold: 2.6, calm: 1.6, asym: 0.0, eye: 0.93, head: 0.6, shift: 3.4, range: 0.4, amp: 0.6, rate: 0.75, curiosity: 0.45, confidence: 0.85, caution: 0.75, check: null, fear: 'guard', back: 0, fidget: 0.15, fearFace: 0.65, grin: 1.4 },
  mother: { react: 0.28, pause: 0.4, power: 0.85, ease: 0.45, hold: 2.8, calm: 2.0, asym: 0.015, eye: 1.04, head: 0.85, shift: 1.6, range: 0.6, amp: 0.8, rate: 0.95, curiosity: 0.55, confidence: 0.6, caution: 0.85, check: 'children', fear: 'gather', back: 0, fidget: 0.6, fearFace: 0.95, grin: 1.1 },
};

// nama: [preset wajah, skala intensitas, pose badan]
export const MOODS = {
  neutral: ['netral', 1, null], happy: ['senang', 0.8, 'relaxed'], smile: ['senyum tipis', 0.8, null], bigSmile: ['e senyum', 1, 'relaxed'],
  laughing: ['tawa', 1, 'relaxed'], sad: ['e sedih', 0.9, 'sad'], crying: ['e menangis', 1, 'sad'], nervous: ['khawatir', 0.8, 'nervous'],
  scared: ['takut', 0.85, 'fear'], terrified: ['panik', 1, 'fear'], shocked: ['kaget', 1, 'shocked'], angry: ['tegas', 0.9, 'angry'],
  furious: ['e murka', 1, 'angry'], thinking: ['berpikir', 1, 'thinking'], curious: ['penasaran', 1, 'curious'], suspicious: ['curiga', 1, 'defensive'],
  sleepy: ['lelah', 0.7, 'exhausted'], shy: ['e malu', 1, 'hesitating'], surprised: ['e kaget', 0.7, 'shocked'], worried: ['khawatir', 1, 'nervous'],
};
// [wajah, intensitas, mula(s), lama(s), goyang bahu, Hz, tunduk kepala(+)]
export const SMILES = {
  subtle: ['senyum tipis', 0.5, 0.8, 2, 0, 0, 0], gentle: ['senyum sopan', 0.7, 0.6, 2.5, 0, 0, 0.05], confident: ['yakin', 0.9, 0.3, 2, 0, 0, -0.08],
  nervous: ['senyum sopan', 0.6, 0.2, 1.4, 0.02, 3, 0.1], forced: ['e senyum', 0.45, 0.1, 1.2, 0, 0, 0], happy: ['senang', 0.85, 0.3, 2.5, 0.02, 2, -0.04],
  warm: ['senang', 0.75, 0.7, 3, 0, 0, 0.07], proud: ['e senyum', 0.9, 0.4, 2.8, 0, 0, -0.14], reassuring: ['senyum sopan', 1, 0.5, 3, 0.012, 1.2, 0.13],
  laughing: ['tawa', 1, 0.2, 2.4, 0.11, 4.5, -0.16], suppressed: ['senang', 0.5, 0.4, 1.8, 0.07, 6, 0.2], awkward: ['senyum sopan', 1, 0.15, 1.6, 0.05, 3.5, 0.08],
};
// kekuatan 0..1, napas, lalu pola akting tiap tingkat
export const FEAR = {
  // delay: jeda sebelum badan bergerak · scan: toleh kepala · sway: pindah tumpuan · step: mundur · stride: panjang langkah · shake: gemetar · own: porsi gaya pribadi
  // gelisah ringan: tidak diam (pandangan, tumpuan, tangan, napas diurus habits.js), bahu naik, kepala agak turun
  uneasy: { face: 'khawatir', power: 0.55, breath: 'uneasy', delay: 0.5, scan: 0.12, scanHz: 0.22, sway: 0.035, step: 0, stride: 0.9, shake: 0, hand: 0.6, own: 0,
    pose: { BothShoulder: 0.2, Spine: [0.07, 0, 0], Head: [0.11, 0, 0.09] } },
  concerned: { face: 'khawatir', power: 0.6, breath: 'slow', delay: 0.8, scan: 0.05, scanHz: 0.2, sway: 0, step: 0, stride: 0.85, shake: 0, hand: 0, own: 0,
    pose: { Spine: [0.09, 0, 0], Head: [0.02, 0, 0.24], RightUpperArm: [-1.0, 0, -0.35], RightForearm: [-1.95, 0, 0] } },
  nervous: { face: 'khawatir', power: 0.9, breath: 'rapid', delay: 0.25, scan: 0.35, scanHz: 0.8, sway: 0.08, step: 0, stride: 0.8, shake: 0, hand: 1, own: 0,
    pose: { BothShoulder: 0.14, Spine: [0.12, 0, 0], BothUpperArm: [-0.45, 0, -0.22], BothForearm: [-1.4, 0, 0] } },
  afraid: { face: 'takut', power: 0.6, breath: 'slow', delay: 0.6, scan: 0.1, scanHz: 0.4, sway: 0, step: 0.2, stride: 0.72, shake: 0, hand: 0.3, own: 0.35,
    pose: { BothShoulder: 0.28, Spine: [-0.03, 0, 0], Head: [0.08, 0, -0.08], BothUpperArm: [0.05, 0, 0.12], BothForearm: [-0.45, 0, 0] } },
  scared: { face: 'takut', power: 0.85, breath: 'rapid', delay: 0.15, scan: 0, scanHz: 0, sway: 0, step: 0.5, stride: 0.7, shake: 0, hand: 0.3, own: 0.6,
    pose: { Spine: [-0.18, 0, 0.05], Head: [0.14, 0, 0], BothShoulder: 0.2, BothUpperArm: [-1.15, 0, 0.25], BothForearm: [-1.0, 0, 0] } },
  terrified: { face: 'panik', power: 0.85, breath: 'hold', delay: 0.1, scan: 0, scanHz: 0, sway: 0.02, step: 0.25, stride: 0.5, shake: 1, hand: 0, own: 0.7,
    pose: { Spine: [0.2, 0, -0.08], Head: [0.05, 0, 0.16], BothShoulder: 0.34, BothUpperArm: [-1.35, 0, -0.3], BothForearm: [-1.95, 0, 0] } },
  panic: { face: 'panik', power: 1, breath: 'rapid', delay: 0, scan: 0.6, scanHz: 2.2, sway: 0.11, step: 0.8, stride: 1.1, shake: 0.4, hand: 0, own: 0.5,
    pose: { Spine: [-0.14, 0.12, 0], Head: [-0.14, 0, 0], BothShoulder: 0.22, BothUpperArm: [-0.8, 0, 1.15], BothForearm: [-0.8, 0, 0] } },
};
/** Pose tingkat takut digabung dengan gaya pribadi (brace/shrink/guard/gather). */
function mergePose(base, own, k) {
  if (!k) return base;
  const out = {};
  for (const key of new Set([...Object.keys(base), ...Object.keys(own)])) {
    const a = base[key], b = own[key];
    if (key === 'BothShoulder') out[key] = (a ?? 0) * (1 - k) + (b ?? a ?? 0) * k;
    else out[key] = [0, 1, 2].map((i) => (a?.[i] ?? 0) * (1 - k) + (b?.[i] ?? a?.[i] ?? 0) * k);
  }
  return out;
}
// [putaran/detik, kedalaman]
export const BREATH = { uneasy: [0.44, 1.7], normal: [0.28, 1], slow: [0.16, 1.3], deep: [0.2, 2.4], rapid: [0.85, 1.4], exhausted: [0.55, 2.8], hold: [0, 0] };

// sendi: [x,y,z]; "Both" dicerminkan. x- lengan ke depan, x+ Spine membungkuk.
export const BODY = {
  relaxed: { Spine: [-0.03, 0, 0.05], BothShoulder: -0.06, Head: [0, 0, 0.1] },
  thinking: { Head: [0.1, 0, 0.14] }, // lengan: IK ke dagu
  hesitating: { Spine: [-0.07, 0, 0.06], Head: [0.12, -0.15, 0.1], LeftUpperArm: [-0.5, 0, -0.2], LeftForearm: [-1.4, 0, 0] },
  nervous: { BothShoulder: 0.14, Spine: [0.07, 0, 0], BothUpperArm: [-0.45, 0, -0.15], BothForearm: [-1.35, 0, 0] },
  protective: { Spine: [0.08, 0, 0], Chest: [0, 0.15, 0], LeftUpperArm: [-0.4, 0, 1.2], LeftForearm: [-0.3, 0, 0] },
  defensive: { Spine: [-0.08, 0, 0], Head: [0.08, 0, 0], BothUpperArm: [-0.6, 0, -0.1], BothForearm: [-1.6, 0, 0] },
  shocked: { Spine: [-0.14, 0, 0], BothShoulder: 0.22, BothUpperArm: [-0.55, 0, 0.5], BothForearm: [-1.1, 0, 0] },
  exhausted: { Spine: [0.22, 0, 0], Head: [0.2, 0, 0.06], BothShoulder: -0.14 },
  sad: { Spine: [0.14, 0, 0], Head: [0.18, 0, 0.08], BothShoulder: -0.1 },
  angry: { Spine: [0.14, 0, 0], Head: [-0.06, 0, 0], BothShoulder: 0.14, BothUpperArm: [0, 0, 0.4], BothForearm: [-0.9, 0, 0] },
  curious: { Spine: [0.14, 0, 0], Head: [0, 0, 0.22] },
  // takut: tiap karakter punya cara sendiri
  brace: { Spine: [0.05, 0, 0], Chest: [-0.08, 0, 0], BothShoulder: 0.14, BothUpperArm: [-0.25, 0, 0.35], BothForearm: [-1.1, 0, 0] },
  shrink: { Spine: [-0.14, 0, 0.1], Head: [0.14, -0.2, 0.15], BothShoulder: 0.3, BothUpperArm: [-0.95, 0, -0.2], BothForearm: [-1.8, 0, 0] },
  guard: { Spine: [0.1, 0, 0], Chest: [0, 0.2, 0], LeftUpperArm: [-0.5, 0, 1.35], LeftForearm: [-0.2, 0, 0], RightForearm: [-0.7, 0, 0] },
  gather: { Spine: [0.1, 0, 0], Head: [0.08, 0.2, 0], BothShoulder: 0.18, BothUpperArm: [-1.0, 0, 0.5], BothForearm: [-0.7, 0, 0] },
};
// pertunjukan: [emosi, pose badan (null = bawaan), pandangan, napas]
export const SCENES = {
  strangeSound: ['suspicious', null, 'object', 'hold'], notice: ['curious', null, 'object', 'normal'], becomeNervous: ['nervous', null, 'search', 'rapid'],
  lookBehind: ['worried', null, 'behind', 'hold'], surprise: ['shocked', null, 'object', 'hold'], fear: ['scared', null, 'object', 'rapid'],
  unexpected: ['surprised', 'hesitating', 'object', 'hold'],
  protect: ['worried', 'protective', 'object', 'deep'], relief: ['smile', 'relaxed', 'down', 'deep'], happyReaction: ['happy', null, 'object', 'normal'],
};
// arah pandang relatif badan: [sudut toleh, mata y]
const GAZE = { left: [1.0, 0], right: [-1.0, 0], up: [0, 0.9], down: [0, -0.9], behind: [2.6, 0], avoid: [-0.55, -0.5] };
const UPPER_ARM = /Arm|Forearm/;

export class Personality {
  constructor(a, seed = 1) {
    this.a = a; this.name = a.ch.def.name; this.p = { ...PROFILES[this.name] };
    if (!PROFILES[this.name]) throw new Error('belum ada profil: ' + this.name);
    this.seed = seed; this.family = {}; this.stride0 = a.loco.strideScale; this.chin = new THREE.Vector3(1.25, -0.42, 1.42);
    this.reset();
  }
  reset() {
    this.rand = rng((this.seed * 7919 + this.name.length * 104729 + this.name.charCodeAt(0)) % 2147483646 + 1);
    this.t = 0; this.queue = []; this.body = null; this.shown = null; this.w = 0; this.goal = 0;
    this.smile = null; this.arms = 1; this.level = null; this.torso = 0; this.pitch = 0; this.since = 0; this.a.loco.strideScale = this.stride0; this.breath = 'normal';
    this.scene = null; habitReset(this); this.phase = this.rand(); this.gazeMode = null; this.point = null; this.glance = 0; this.next = 0.5; this.stage = 'idle';
  }
  face(preset, power, ease = this.p.ease, hold = Infinity) {
    const ch = this.a.ch, p = this.p;
    transitionExpression(ch, preset, ease, { intensity: Math.min(1, power), hold });
    const to = ch.fx.to;
    // badan diatur di sini, bukan oleh preset wajah (agar pinggul dan kaki tidak bergeser)
    to.lean = to.back = to.sh = to.raise = to.spread = to.chin = to.shake = 0;
    const laughing = preset === 'tawa' || (preset === 'senang' && this.smile?.s[5] >= 4);
    if (preset === 'yakin') { to.mw *= 1.25; to.mh *= 1.35; }
    to.ly += p.asym * power; to.open *= p.eye;
    if (preset === 'tawa') { // mulut terbuka cukup lebar untuk gigi; mata memejam penuh
      to.mw *= 1.1; to.mh *= 1.15; to.lid = 1; ch.fx.shut = 'happy'; to.open = p.eye;
    } else if (/senyum|senang/.test(preset)) {
      // Mata setengah tertutup, lirikan, dan alis timpang terbaca sebagai seringai licik.
      // Senyum: mata terbuka, lurus, alis seimbang. Hanya tawa yang memejam, dan memejam penuh.
      to.mw *= 1.1; to.ly = to.ry = 0.09; to.lt = to.rt = 0; to.gx = to.gy = 0;
      to.lid = laughing ? 1 : 0; ch.fx.shut = laughing ? 'happy' : null; to.open = p.eye;
    } to.hx *= p.head; to.hy *= p.head; to.hz *= p.head;
  }
  pose(body, weight) {
    if (body) { if (body !== this.body) { this.shown = this.body; this.sw = this.w; this.body = body; this.w = 0; } }
    this.goal = body ? weight * this.p.amp : 0;
  }
  /** Emosi langsung (tanpa tahap). */
  feel(name, { body, power = 1 } = {}) {
    const m = MOODS[name]; if (!m) return false;
    this.queue = []; this.smile = null; this.scene = null; this.mood = name;
    this.face(m[0], m[1] * this.p.power * power);
    const b = body ?? m[2];
    this.pose(b === 'fear' ? this.p.fear : b, Math.min(1, power));
    return true;
  }
  grin(kind) {
    const s = SMILES[kind]; if (!s) return false;
    const p = this.p, k = 0.5 + p.power * 0.5;
    this.queue = []; this.pose(null); this.mood = null; this.scene = null;
    this.smile = { s, t: 0, dur: s[3] * (p.hold / 2.5), amp: s[4] * p.amp };
    this.face(s[0], s[1] * k, s[2] * (0.5 + p.ease), this.smile.dur);
    this.a.ch.fx.to.mw *= p.grin; this.a.ch.fx.to.mh *= p.grin;
    if (p.grin > 1.2) this.pose('relaxed', 0.7);
    return true;
  }
  /** flee: titik ancaman; pada panic karakter lari menjauh lewat lokomosi Stage 03. */
  fear(level, { flee = null } = {}) {
    const f = FEAR[level]; if (!f) return false;
    const p = this.p, a = this.a;
    this.queue = []; this.smile = null; this.scene = null; this.mood = level; this.level = null; this.pose(null);
    this.breath = f.breath;
    this.face(f.face, f.power * p.fearFace);
    if (p.check && this.family[p.check] && f.own > 0) this.gaze(this.family[p.check]); else if (f.scan > 0.2) this.gaze('search');
    let at = this.t + p.react * 0.5 + f.delay * (p.caution + 0.4);
    this.queue.push({ at, stage: 'body', run: () => {
      this.level = f;
      this.pose(mergePose(f.pose, BODY[p.fear], f.own), 1);
      a.loco.strideScale = this.stride0 * f.stride;
      const o = a.ch.object.position, step = f.step * p.back * 1.6;
      if (flee && level === 'panic') {
        const h = Math.atan2(o.x - flee.x, o.z - flee.z);
        a.move('panic', { x: o.x + Math.sin(h) * 6, z: o.z + Math.cos(h) * 6 });
      } else if (step > 0.05 && !a.loco.busy) a.move('backWalk', { x: o.x - Math.sin(a.heading) * step, z: o.z - Math.cos(a.heading) * step });
    } });
    return true;
  }
  /** Pulih ke normal; makin tinggi tingkat takut makin lama. */
  calmDown() {
    const slow = this.level ? 1 + Object.values(FEAR).indexOf(this.level) * 0.25 : 1;
    this.queue = []; this.level = null; this.mood = null; this.smile = null; this.scene = null; this.breath = 'normal';
    this.face('netral', 1, this.p.calm * slow); this.pose(null); this.gaze(null); this.a.loco.strideScale = this.stride0;
  }
  /** pandangan: 'left'|'right'|'up'|'down'|'behind'|'avoid'|'search'|Vector3|Object3D|null */
  gaze(target) {
    if (target !== this.gazeMode) this.since = 0;
    this.gazeMode = target;
    if (!target) { this.a.look(null); setEyeDirection(this.a.ch, null); }
  }
  /** Reaksi bertahap: stimulus -> perhatian -> pengenalan -> emosi -> badan -> lanjutan -> pulih. */
  react(scene, point = null) {
    const s = SCENES[scene]; if (!s) return false;
    const [mood, body, look, breath] = s, p = this.p, m = MOODS[mood], jitter = 0.9 + this.rand() * 0.2;
    this.queue = []; this.smile = null; this.scene = scene;
    let at = this.t + p.react * jitter;
    const step = (stage, delay, run) => { this.queue.push({ at, stage, run }); at += delay; };
    this.stage = 'stimulus';
    step('attention', p.ease * 0.6, () => this.gaze(look === 'object' && point ? point : look === 'object' ? 'left' : look));
    step('recognition', p.pause * jitter, () => { this.breath = 'hold'; });
    step('emotion', p.ease * 0.5, () => { this.mood = mood; this.breath = breath; this.face(m[0], m[1] * p.power); });
    step('body', 0.6, () => {
      const b = body ?? m[2], a = this.a; this.pose(b === 'fear' ? p.fear : b, 1);
      if (habitScene(this, scene, point)) return;
      if (p.back && (scene === 'surprise' || scene === 'fear') && !a.loco.busy) { // respons gerak lewat locomotion Stage 03
        const o = a.ch.object.position, h = a.heading;
        a.move('backWalk', { x: o.x - Math.sin(h) * p.back, z: o.z - Math.cos(h) * p.back });
      }
    });
    step('follow', p.hold, () => { if (p.check && this.family[p.check]) this.gaze(this.family[p.check]); });
    step('recovery', p.calm, () => { this.scene = null; this.mood = null; this.face('netral', 1, p.calm); this.pose(null); this.breath = 'normal'; this.gaze(null); });
    step('idle', 0, () => {});
    return true;
  }
  layer(pose, dt) {
    const a = this.a, p = this.p;
    this.t += dt;
    while (this.queue.length && this.t >= this.queue[0].at) { const q = this.queue.shift(); this.stage = q.stage; q.run(); }
    this.look(dt);
    // 3. bahu dan torso menyusul, lebih lambat; hanya bila sudutnya besar
    const yaw = this.gazeMode && this.since > 0.3 + p.ease * 0.4 ? this.yaw : 0;
    const want = Math.sign(yaw) * Math.min(0.55, Math.max(0, Math.abs(yaw) - 0.45) * 0.6);
    this.torso += (want - this.torso) * Math.min(1, dt * 1.6 / p.ease * 0.6);
    this.pitch += ((this.pitchGoal ?? 0) - this.pitch) * Math.min(1, dt * 5);
    pose.add('Spine', 0, this.torso * 0.6).add('Chest', 0, this.torso * 0.4).add('Head', this.pitch);
    const L = this.level;
    const kin = L && L.own > 0 && p.check && this.family[p.check];
    if (kin) { const g = this.t % (p.shift * 1.8) < p.shift * 0.55 ? kin : null; if (g !== this.gazeMode) this.gaze(g); }
    if (L) { // pola per tingkat: toleh waspada, pindah tumpuan, gemetar
      const t = this.t;
      pose.add('Head', 0, Math.sin(t * L.scanHz * Math.PI * 2) * L.scan * p.head, 0);
      pose.add('Spine', 0, 0, Math.sin(t * 2.6 * p.rate) * L.sway);
      pose.add('Chest', Math.sin(t * 29) * 0.012 * L.shake, 0, Math.sin(t * 23) * 0.014 * L.shake);
    }
    // bobot pose dilandaikan; pose lama memudar saat pose baru masuk
    const k = Math.min(1, dt / Math.max(0.05, p.ease * 0.5));
    this.w += (this.goal - this.w) * k; if (this.sw) this.sw -= this.sw * k;
    this.arms += ((!this.a.loco.busy && !this.a.held && !this.a.book ? 1 : 0) - this.arms) * Math.min(1, 6 * dt);
    const hand = this.level?.hand ?? (['nervous', 'worried'].includes(this.mood) ? 1 : 0);
    if (hand) {
      const f = Math.sin(this.t * 7 * p.rate) * Math.max(0, Math.sin(this.t * 1.1)) * 0.2 * p.fidget * hand;
      pose.add('LeftHand', f, 0, 0).add('RightHand', -f * 0.6, 0, 0);
    }
    if (this.shown) this.apply(pose, this.shown, this.sw);
    if (this.body) this.apply(pose, this.body, this.w);
    // napas
    const [hz, depth] = BREATH[this.breath];
    this.phase += dt * hz * p.rate;
    const b = Math.sin(this.phase * Math.PI * 2) * depth;
    pose.add('Chest', b * 0.012);
    for (const s of ['Left', 'Right']) pose.move(s + 'Shoulder', 0, b * 0.016 * p.amp, 0);
    if (!this.a.loco.busy) { // penyesuaian kecil: pindah tumpuan di torso, kepala sesekali
      const w = p.amp * (this.mood === 'terrified' || this.mood === 'panic' ? 0.3 : 1), t = this.t + this.seed;
      pose.add('Spine', 0, 0, Math.sin(t * 0.47 * p.rate) * 0.025 * w);
      pose.add('Head', Math.max(0, Math.sin(t * 0.31 * p.rate)) ** 8 * 0.06 * w, 0, Math.sin(t * 0.23) * 0.02 * w);
    }
    if (this.smile) {
      const m = this.smile, [, , onset, , , freq, nod] = m.s;
      m.t += dt;
      const e = Math.max(0, Math.min(1, m.t / Math.max(0.1, onset), (m.dur - m.t) / 0.5));
      const shake = freq ? Math.abs(Math.sin(m.t * freq * Math.PI * (0.85 + p.rate * 0.15))) : 0;
      pose.add('Head', nod * e * p.head, 0, 0).add('Chest', (nod * 0.4 + shake * m.amp * 0.5) * e);
      for (const s of ['Left', 'Right']) pose.move(s + 'Shoulder', 0, shake * m.amp * e, 0);
      // mulut membuka-menutup mengikuti denyut tawa (hanya skala; dibangun ulang tiap frame oleh wajah)
      if (freq >= 4 && !this.a.ch.speech) for (const mouth of Object.values(this.a.ch.face.mouths)) if (mouth.visible) mouth.scale.y *= 1 + shake * e * 0.7;
      if (m.t >= m.dur) this.smile = null;
    }
    habitLayer(this, pose, dt);
  }
  apply(pose, name, w) {
    if (w < 0.005) return;
    // saat bergerak atau memegang benda, lengan tidak diambil alih (bobot dilandaikan)
    const aw = w * this.arms;
    for (const [key, v] of Object.entries((typeof name === 'string' ? BODY[name] : name) ?? {})) {
      const names = key.startsWith('Both') ? [['Left' + key.slice(4), 1], ['Right' + key.slice(4), -1]] : [[key, 1]];
      for (const [j, sign] of names) {
        if (key === 'BothShoulder') pose.move(j, 0, v * w, 0);
        else if (!UPPER_ARM.test(j)) pose.add(j, v[0] * w, v[1] * sign * w, v[2] * sign * w);
        else {
          const r = pose.r[j]; if (r) for (let i = 0; i < 3; i++) r[i] *= 1 - Math.min(1, aw);
          pose.add(j, v[0] * aw, v[1] * sign * aw, v[2] * sign * aw);
        }
      }
    }
    const book = this.a.ch.props.book;
    if (book && !this.a.book && this.arms > 0.01) { // buku dibawa rendah di sisi badan selama berakting
      const k = Math.min(1, aw / this.p.amp);
      for (const [j, to] of [['LeftUpperArm', [0.05, 0, 0.22]], ['LeftForearm', [-0.3, 0, 0]]]) { const r = pose.r[j] ?? [0, 0, 0]; pose.r[j] = r.map((v, i) => v + (to[i] - v) * k); }
    }
    if (name === 'thinking' && this.arms > 0.01) reachArm(pose, 'Right', this.chin, Math.min(1, aw / this.p.amp));
  }
  look(dt) {
    const a = this.a, p = this.p, o = a.ch.object;
    let g = this.gazeMode;
    this.next -= dt;
    if (this.next <= 0) { this.next = p.shift * (0.7 + this.rand() * 0.6); this.glance = (this.rand() - 0.5) * 2 * p.range; }
    if (g === 'search') { this.yaw = 0; this.pitchGoal = 0; return setEyeDirection(a.ch, [this.glance, 0]); }
    if (!g) { this.turned = false; this.yaw = 0; this.pitchGoal = 0; if (!a.loco.busy) {
      const glad = this.smile || ['happy', 'smile', 'bigSmile'].includes(this.mood); // senyum menatap lurus
      setEyeDirection(a.ch, this.mood === 'thinking' ? [p.range, 0.6] : [glad ? 0 : this.glance * 0.6, 0]);
      }
      return; }
    this.since += dt;
    const point = (this.point ??= new THREE.Vector3());
    let yaw, pitch = 0;
    if (GAZE[g]) { yaw = GAZE[g][0]; pitch = -GAZE[g][1] * 0.26; }
    else {
      if (g.isObject3D) g.getWorldPosition(point); else point.copy(g);
      const dx = point.x - o.position.x, dz = point.z - o.position.z;
      yaw = Math.atan2(dx, dz) - o.rotation.y; yaw = Math.atan2(Math.sin(yaw), Math.cos(yaw));
    }
    this.yaw = yaw; this.pitchGoal = pitch;
    // 1. mata lebih dulu
    if (this.since < 0.14 + p.ease * 0.2) return setEyeDirection(a.ch, [Math.max(-1, Math.min(1, yaw * 1.6)), GAZE[g]?.[1] ?? 0]);
    setEyeDirection(a.ch, GAZE[g] && !yaw ? [0, GAZE[g][1]] : null);
    // 4. pinggul (badan berputar) hanya untuk sudut besar
    if (Math.abs(yaw) > 2 && this.since > 0.5 + p.react && !a.loco.busy && g !== 'behind' && !Object.values(this.family).includes(g)) a.heading = o.rotation.y + yaw * 0.6;
    if (g === 'behind' && this.since > 0.5 + p.react && !this.turned && !a.loco.busy) { a.heading = o.rotation.y + 1.3; this.turned = true; }
    // 2. kepala/leher mengikuti sisa sudut setelah torso
    const h = o.rotation.y + yaw - this.torso;
    point.set(o.position.x + Math.sin(h) * 3, o.position.y + 1, o.position.z + Math.cos(h) * 3);
    a.look(point);
  }
}
