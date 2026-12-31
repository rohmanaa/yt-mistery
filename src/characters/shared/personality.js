// EP02 Stage 04: akting per karakter. Opt-in lewat a.usePersonality(); tanpa itu tidak ada perubahan.
// Hanya sendi badan atas yang disentuh; kaki dan pinggul tetap milik locomotion.
import * as THREE from 'three';
import { transitionExpression, setEyeDirection } from './FacialExpression.js';
import './emotions.js';
import { reachArm } from './states.js';
import { rng } from '../../core/AssetManager.js';

// react: detik sebelum sadar · pause: jeda pengenalan · power: intensitas · ease: detik transisi
// hold: lama emosi · calm: detik pulih · asym: alis tak simetris · eye: bukaan mata · head: respons kepala
// shift: jeda lirikan · range: lebar lirikan · amp: amplitudo tubuh · rate: tempo napas
export const PROFILES = {
  ari: { react: 0.15, pause: 0.25, power: 0.95, ease: 0.28, hold: 2.2, calm: 1.2, asym: 0.07, eye: 1.0, head: 1.15, shift: 1.1, range: 0.9, amp: 1.0, rate: 1.05, curiosity: 0.85, confidence: 0.8, caution: 0.3, check: null, fear: 'brace', back: 0.3, fidget: 0.5 },
  lina: { react: 0.22, pause: 0.5, power: 1.0, ease: 0.36, hold: 3.0, calm: 2.4, asym: 0.02, eye: 1.12, head: 1.0, shift: 1.8, range: 0.7, amp: 0.9, rate: 1.2, curiosity: 0.9, confidence: 0.35, caution: 0.7, check: 'ari', fear: 'shrink', back: 0.6, fidget: 1.0 },
  father: { react: 0.45, pause: 0.8, power: 0.6, ease: 0.65, hold: 2.6, calm: 1.6, asym: 0.0, eye: 0.93, head: 0.6, shift: 3.4, range: 0.4, amp: 0.6, rate: 0.75, curiosity: 0.45, confidence: 0.85, caution: 0.75, check: null, fear: 'guard', back: 0, fidget: 0.15 },
  mother: { react: 0.28, pause: 0.4, power: 0.85, ease: 0.45, hold: 2.8, calm: 2.0, asym: 0.015, eye: 1.04, head: 0.85, shift: 1.6, range: 0.6, amp: 0.8, rate: 0.95, curiosity: 0.55, confidence: 0.6, caution: 0.85, check: 'children', fear: 'gather', back: 0, fidget: 0.6 },
};

// nama: [preset wajah, skala intensitas, pose badan]
export const MOODS = {
  neutral: ['netral', 1, null], happy: ['senang', 0.8, 'relaxed'], smile: ['senyum tipis', 0.8, null], bigSmile: ['e senyum', 1, 'relaxed'],
  laughing: ['senang', 1, 'relaxed'], sad: ['e sedih', 0.9, 'sad'], crying: ['e menangis', 1, 'sad'], nervous: ['khawatir', 0.8, 'nervous'],
  scared: ['takut', 0.85, 'fear'], terrified: ['panik', 1, 'fear'], shocked: ['kaget', 1, 'shocked'], angry: ['tegas', 0.9, 'angry'],
  furious: ['e murka', 1, 'angry'], thinking: ['berpikir', 1, 'thinking'], curious: ['penasaran', 1, 'curious'], suspicious: ['curiga', 1, 'defensive'],
  sleepy: ['lelah', 0.7, 'exhausted'], shy: ['e malu', 1, 'hesitating'], surprised: ['e kaget', 0.7, 'shocked'], worried: ['khawatir', 1, 'nervous'],
};
// [wajah, intensitas, mula(s), lama(s), goyang bahu, Hz, tunduk kepala(+)]
export const SMILES = {
  subtle: ['senyum tipis', 0.5, 0.8, 2, 0, 0, 0], gentle: ['senyum sopan', 0.7, 0.6, 2.5, 0, 0, 0.05], confident: ['yakin', 0.9, 0.3, 2, 0, 0, -0.08],
  nervous: ['senyum sopan', 0.6, 0.2, 1.4, 0.02, 3, 0.1], forced: ['e senyum', 0.45, 0.1, 1.2, 0, 0, 0], happy: ['senang', 0.85, 0.3, 2.5, 0.02, 2, -0.04],
  laughing: ['senang', 1, 0.2, 2.4, 0.11, 4.5, -0.16], suppressed: ['senang', 0.5, 0.4, 1.8, 0.07, 6, 0.2], awkward: ['senyum sopan', 1, 0.15, 1.6, 0.05, 3.5, 0.08],
};
// kekuatan 0..1, napas
export const FEAR = {
  uneasy: ['curiga', 0.4, 'normal'], concerned: ['khawatir', 0.6, 'normal'], nervous: ['khawatir', 0.9, 'rapid'], afraid: ['takut', 0.6, 'rapid'],
  scared: ['takut', 0.85, 'rapid'], terrified: ['panik', 0.85, 'hold'], panic: ['panik', 1, 'rapid'],
};
// [putaran/detik, kedalaman]
export const BREATH = { normal: [0.28, 1], slow: [0.16, 1.3], deep: [0.2, 2.4], rapid: [0.85, 1.4], exhausted: [0.55, 2.8], hold: [0, 0] };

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
  protect: ['worried', 'protective', 'object', 'deep'], relief: ['smile', 'relaxed', 'down', 'deep'], happyReaction: ['happy', null, 'object', 'normal'],
};
// arah pandang relatif badan: [sudut toleh, mata y]
const GAZE = { left: [1.0, 0], right: [-1.0, 0], up: [0, 0.9], down: [0, -0.9], behind: [2.6, 0], avoid: [-0.55, -0.5] };
const UPPER_ARM = /Arm|Forearm/;

export class Personality {
  constructor(a, seed = 1) {
    this.a = a; this.name = a.ch.def.name; this.p = { ...PROFILES[this.name] };
    if (!PROFILES[this.name]) throw new Error('belum ada profil: ' + this.name);
    this.seed = seed; this.family = {}; this.chin = new THREE.Vector3(1.25, -0.42, 1.42);
    this.reset();
  }
  reset() {
    this.rand = rng((this.seed * 7919 + this.name.length * 104729 + this.name.charCodeAt(0)) % 2147483646 + 1);
    this.t = 0; this.queue = []; this.body = null; this.shown = null; this.w = 0; this.goal = 0;
    this.smile = null; this.arms = 1; this.breath = 'normal'; this.phase = this.rand(); this.gazeMode = null; this.point = null; this.glance = 0; this.next = 0.5; this.stage = 'idle';
  }
  face(preset, power, ease = this.p.ease, hold = Infinity) {
    const ch = this.a.ch, p = this.p;
    transitionExpression(ch, preset, ease, { intensity: Math.min(1, power), hold });
    const to = ch.fx.to;
    // badan diatur di sini, bukan oleh preset wajah (agar pinggul dan kaki tidak bergeser)
    to.lean = to.back = to.sh = to.raise = to.spread = to.chin = to.shake = 0;
    if (/senyum|yakin|senang/.test(preset)) { to.mw *= 1.25; to.mh *= 1.35; }
    to.ly += p.asym * power; to.open *= p.eye; to.hx *= p.head; to.hy *= p.head; to.hz *= p.head;
  }
  pose(body, weight) {
    if (body) { if (body !== this.body) { this.shown = this.body; this.sw = this.w; this.body = body; this.w = 0; } }
    this.goal = body ? weight * this.p.amp : 0;
  }
  /** Emosi langsung (tanpa tahap). */
  feel(name, { body, power = 1 } = {}) {
    const m = MOODS[name]; if (!m) return false;
    this.queue = []; this.smile = null; this.mood = name;
    this.face(m[0], m[1] * this.p.power * power);
    const b = body ?? m[2];
    this.pose(b === 'fear' ? this.p.fear : b, Math.min(1, power));
    return true;
  }
  grin(kind) {
    const s = SMILES[kind]; if (!s) return false;
    const p = this.p, k = 0.5 + p.power * 0.5;
    this.queue = []; this.pose(null);
    this.smile = { s, t: 0, dur: s[3] * (p.hold / 2.5), amp: s[4] * p.amp };
    this.face(s[0], s[1] * k, s[2] * (0.5 + p.ease), this.smile.dur);
    return true;
  }
  fear(level) {
    const f = FEAR[level]; if (!f) return false;
    this.queue = []; this.smile = null; this.breath = f[2]; this.mood = level;
    // Ari menahan diri, Ayah paling tertutup
    this.face(f[0], f[1] * this.p.power * (1.1 - this.p.confidence * 0.2));
    this.pose(this.p.fear, f[1]);
    return true;
  }
  /** pandangan: 'left'|'right'|'up'|'down'|'behind'|'avoid'|'search'|Vector3|Object3D|null */
  gaze(target) {
    this.gazeMode = target;
    if (!target) { this.a.look(null); setEyeDirection(this.a.ch, null); }
  }
  /** Reaksi bertahap: stimulus -> perhatian -> pengenalan -> emosi -> badan -> lanjutan -> pulih. */
  react(scene, point = null) {
    const s = SCENES[scene]; if (!s) return false;
    const [mood, body, look, breath] = s, p = this.p, m = MOODS[mood], jitter = 0.9 + this.rand() * 0.2;
    this.queue = []; this.smile = null;
    let at = this.t + p.react * jitter;
    const step = (stage, delay, run) => { this.queue.push({ at, stage, run }); at += delay; };
    this.stage = 'stimulus';
    step('attention', p.ease * 0.6, () => this.gaze(look === 'object' && point ? point : look === 'object' ? 'left' : look));
    step('recognition', p.pause * jitter, () => { this.breath = 'hold'; });
    step('emotion', p.ease * 0.5, () => { this.mood = mood; this.breath = breath; this.face(m[0], m[1] * p.power); });
    step('body', 0.6, () => {
      const b = body ?? m[2], a = this.a; this.pose(b === 'fear' ? p.fear : b, 1);
      if (p.back && (scene === 'surprise' || scene === 'fear') && !a.loco.busy) { // respons gerak lewat locomotion Stage 03
        const o = a.ch.object.position, h = a.heading;
        a.move('backWalk', { x: o.x - Math.sin(h) * p.back, z: o.z - Math.cos(h) * p.back });
      }
    });
    step('follow', p.hold, () => { if (p.check && this.family[p.check]) this.gaze(this.family[p.check]); });
    step('recovery', p.calm, () => { this.face('netral', 1, p.calm); this.pose(null); this.breath = 'normal'; this.gaze(null); });
    step('idle', 0, () => {});
    return true;
  }
  layer(pose, dt) {
    const a = this.a, p = this.p;
    this.t += dt;
    while (this.queue.length && this.t >= this.queue[0].at) { const q = this.queue.shift(); this.stage = q.stage; q.run(); }
    this.look(dt);
    // bobot pose dilandaikan; pose lama memudar saat pose baru masuk
    const k = Math.min(1, dt / Math.max(0.05, p.ease * 0.5));
    this.w += (this.goal - this.w) * k; if (this.sw) this.sw -= this.sw * k;
    this.arms += ((!this.a.loco.busy && !this.a.held && !this.a.book ? 1 : 0) - this.arms) * Math.min(1, 6 * dt);
    // gerak tangan kecil hanya saat gugup/takut
    if (this.a.ch.rig.LeftHand && ['nervous', 'worried', 'uneasy', 'concerned', 'afraid', 'scared'].includes(this.mood)) {
      const f = Math.sin(this.t * 7 * p.rate) * Math.max(0, Math.sin(this.t * 1.1)) * 0.18 * p.fidget;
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
  }
  apply(pose, name, w) {
    if (w < 0.005) return;
    // saat bergerak atau memegang benda, lengan tidak diambil alih (bobot dilandaikan)
    const aw = w * this.arms;
    for (const [key, v] of Object.entries(BODY[name] ?? {})) {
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
    if (name === 'thinking' && this.arms > 0.01) reachArm(pose, 'Right', this.chin, Math.min(1, aw / this.p.amp));
  }
  look(dt) {
    const a = this.a, p = this.p, o = a.ch.object;
    let g = this.gazeMode;
    this.next -= dt;
    if (this.next <= 0) { this.next = p.shift * (0.7 + this.rand() * 0.6); this.glance = (this.rand() - 0.5) * 2 * p.range; }
    if (g === 'search') return setEyeDirection(a.ch, [this.glance, 0]);
    if (!g) { if (!a.loco.busy) setEyeDirection(a.ch, this.mood === 'thinking' ? [p.range, 0.6] : [this.glance * 0.6, 0]); return; }
    const point = (this.point ??= new THREE.Vector3());
    if (GAZE[g]) {
      const [yaw, y] = GAZE[g], h = o.rotation.y + yaw;
      point.set(o.position.x + Math.sin(h) * 3, o.position.y + 1, o.position.z + Math.cos(h) * 3);
      setEyeDirection(a.ch, [Math.max(-1, Math.min(1, yaw)), y]);
    } else {
      if (g.isObject3D) g.getWorldPosition(point); else point.copy(g);
      setEyeDirection(a.ch, null);
    }
    a.look(point);
  }
}
