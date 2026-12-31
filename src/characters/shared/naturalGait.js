// EP02 Stage 03: lokomosi natural. Turunan Locomotion: IK, penguncian kaki, dan gulingan telapak tetap milik kelas dasar.
// Opt-in lewat AnimationController.useNatural(); Episode 01 tetap memakai Locomotion lama.
import * as THREE from 'three';
import { Locomotion } from './Locomotion.js';

const { clamp, lerp, smoothstep, damp } = THREE.MathUtils;
const wrap = (a) => Math.atan2(Math.sin(a), Math.cos(a));
const frac = (x) => x - Math.floor(x);
const STANCE_X = 0.56, ANTICIPATION = 0.2;
export const JUMP = { crouch: 0.22, flight: 0.5, land: 0.38, height: 2.1 };

/**
 * speed: unit dunia/detik · stride: satuan karakter · duty: porsi menapak · lift: angkat kaki
 * lean: condong badan · arm: ayunan · elbow: tekuk siku · bob: + tertinggi saat tumpu (jalan), - terendah (lari)
 * sway/roll: pindah berat dan miring pinggul · strike/push: sudut telapak saat mendarat/mendorong (+ tumit naik)
 */
const G = (speed, stride, duty, lift, lean, arm, elbow, bob, sway, roll, strike, push, crouch = 0) =>
  ({ speed, stride, duty, lift, lean, arm, elbow, bob, sway, roll, strike, push, crouch });
export const MODES = {
  slow: G(0.75, 1.9, 0.66, 0.4, 0.03, 0.22, 0.14, 0.05, 0.11, 0.045, -0.16, 0.34),
  walk: G(1.3, 2.3, 0.6, 0.58, 0.06, 0.36, 0.24, 0.075, 0.09, 0.04, -0.24, 0.48),
  run: G(3.2, 2.5, 0.3, 1.05, 0.25, 0.75, 1.35, -0.2, 0.03, 0.03, -0.08, 0.55),
  sprint: G(4.4, 2.3, 0.23, 1.1, 0.4, 1.05, 1.5, -0.17, 0.02, 0.025, 0.1, 0.65),
  sneak: G(0.65, 1.7, 0.72, 0.62, 0.34, 0.1, 0.85, 0.02, 0.14, 0.03, 0.18, 0.2, 0.42),
  backWalk: G(0.9, 1.7, 0.64, 0.45, -0.03, 0.2, 0.25, 0.04, 0.09, 0.035, 0.3, -0.1),
  backRun: G(2.1, 1.9, 0.42, 0.8, -0.02, 0.42, 1.1, -0.13, 0.05, 0.03, 0.32, -0.05),
  panic: G(3.9, 2.1, 0.27, 1.05, 0.34, 0.8, 0.9, -0.24, 0.07, 0.07, 0.05, 0.6),
};
const ACCEL = { slow: 1.6, walk: 2.6, run: 3.4, sprint: 5, sneak: 1.4, backWalk: 2, backRun: 2.8, panic: 7 };
export const BACKWARD = new Set(['backWalk', 'backRun']);

/** Gerak khas tiap karakter. Hanya parameter animasi; model tidak diubah. */
export const PROFILES = {
  ari:    { stride: 1.02, speed: 1.04, run: 1.06, arm: 1.15, lean: 1.1,  head: 0.7,  accel: 1.2,  turn: 1.2,  bob: 1.15, seed: 11 },
  lina:   { stride: 0.95, speed: 0.93, run: 0.95, arm: 0.8,  lean: 0.9,  head: 0.88, accel: 0.9,  turn: 0.95, bob: 0.85, seed: 23 },
  father: { stride: 1.04, speed: 1.0,  run: 0.97, arm: 0.92, lean: 0.95, head: 0.82, accel: 0.75, turn: 0.75, bob: 1.05, seed: 53 },
  mother: { stride: 0.93, speed: 0.95, run: 0.92, arm: 0.85, lean: 0.88, head: 0.85, accel: 0.95, turn: 1.0,  bob: 0.9,  seed: 67 },
};
const DEFAULT_PROFILE = PROFILES.ari;

const mix = (a, b, k) => { const o = {}; for (const key in a) o[key] = lerp(a[key], b[key], k); return o; };
/** Campur sepanjang tangga gait menurut kecepatan, sehingga jalan -> lari -> sprint tidak pernah meloncat. */
function ladder(v, names) {
  let a = MODES[names[0]];
  for (const n of names.slice(1)) {
    const b = MODES[n];
    if (v <= b.speed) return mix(a, b, smoothstep(v, a.speed, b.speed));
    a = b;
  }
  return { ...a };
}
/** Derau halus deterministik: sama untuk benih dan waktu yang sama. */
export const noise = (seed, t) => (Math.sin(t * 1.31 + seed) + Math.sin(t * 2.17 + seed * 1.7) * 0.6 + Math.sin(t * 0.53 + seed * 2.9) * 0.8) / 2.4;

export class NaturalLocomotion extends Locomotion {
  constructor(object, M, name) {
    super(object, M);
    this.profile = PROFILES[name] ?? DEFAULT_PROFILE;
    this.keepLift = true; // batas laju lutut tidak boleh menurunkan ujung sepatu ke bawah lantai
    this.nav = null;
  }
  reset() {
    super.reset();
    Object.assign(this, { v: 0, a: 0, mode: 'walk', time: 0, omega: 0, sneakW: 0, panicW: 0, air: null, path: null, leanX: 0, leanV: 0, blocked: false, g: { ...MODES.walk } });
  }
  /** mode: kunci MODES. target {x,z}; tanpa target = bergerak di tempat. Mengembalikan false bila tidak ada jalur. */
  go(mode, target = null) {
    if (!MODES[mode]) mode = 'walk';
    let path = null;
    if (target && this.nav) {
      path = this.nav.findPath(this.object.position, target);
      if (!path) { this.blocked = true; this.stop(); return false; }
      target = path[path.length - 1];
    }
    if (!this.moving && this.speed < 0.05) this.wait = mode === 'panic' ? 0.08 : ANTICIPATION;
    Object.assign(this, { mode, gait: mode, target: target && { x: target.x, z: target.z }, path, inPlace: !target, moving: true, blocked: false, retries: 0 });
    return true;
  }
  stop() { super.stop(); this.path = null; }
  jump() { if (!this.air) this.air = { t: 0, stage: 'crouch' }; return this; }
  get busy() { return this.moving || this.speed > 0.02 || !!this.air; }

  update(dt) {
    const o = this.object, P = this.profile;
    if (o.position.distanceTo(this.last) > 0.6) this.reset();
    this.time += dt;
    const back = BACKWARD.has(this.mode), m = MODES[this.mode];
    const paceScale = lerp(1, this.legScale, 0.5);
    let want = 0, remaining = Infinity, aim = null;
    if (this.moving) {
      const running = m.speed > 1.8;
      want = m.speed * (running ? P.run : P.speed) * paceScale * (back ? -1 : 1);
      if (this.target) {
        const list = this.path;
        // pindah ke titik berikutnya hanya bila dari sini garisnya sudah bebas (tidak memotong sudut)
        while (list?.length > 1) {
          const d = Math.hypot(list[0].x - o.position.x, list[0].z - o.position.z);
          if (d >= 0.35 || (d > 0.08 && !this.nav.clear(o.position, list[1], this.nav.build().body))) break;
          list.shift();
        }
        aim = list?.[0] ?? this.target;
        remaining = Math.hypot(aim.x - o.position.x, aim.z - o.position.z);
        if (list) for (let i = 1; i < list.length; i++) remaining += Math.hypot(list[i].x - list[i - 1].x, list[i].z - list[i - 1].z);
        const travel = Math.atan2(aim.x - o.position.x, aim.z - o.position.z);
        this.heading = back ? wrap(travel + Math.PI) : travel;
        const brake = Math.sqrt(2 * ACCEL[this.mode] * P.accel * 0.6 * remaining) + 0.1;
        want = Math.sign(want) * Math.min(Math.abs(want), brake);
      }
    }
    // belok: kecepatan sudut dengan percepatan sudut terbatas (momentum), melambat di tikungan tajam
    const diff = wrap(this.heading - o.rotation.y), v0 = Math.abs(this.v);
    const near = remaining < 1 ? 1.8 : 1;
    // hampir diam: putar tidak lebih cepat daripada kaki bisa berpindah, agar betis tidak bersilangan
    const maxOmega = Math.min((7 - Math.min(v0, 4.4)) * P.turn * near, 1.7 + v0 * 1.8);
    const wantOmega = clamp(diff * 6 * P.turn, -maxOmega, maxOmega);
    this.omega += clamp(wantOmega - this.omega, -30 * P.turn * dt, 30 * P.turn * dt);
    let turn = this.omega * dt;
    if (Math.abs(turn) > Math.abs(diff) && Math.sign(turn) === Math.sign(diff)) { turn = diff; this.omega = 0; }
    o.rotation.y += turn; this.turnRate = dt > 0 ? turn / dt : 0;
    if (this.moving && this.target) want *= 1 - 0.92 * smoothstep(Math.abs(diff), 0.35, 1.5);

    // percepatan dengan sentakan terbatas; maju <-> mundur selalu melewati nol
    const before = this.v;
    if (this.wait > 0) this.wait -= dt;
    else if (!this.air || this.air.stage === 'crouch') {
      const gaining = Math.abs(want) > Math.abs(this.v) && want * this.v >= 0;
      const limit = ACCEL[this.mode] * P.accel * (gaining ? 1 : 1.4);
      const goal = clamp((want - this.v) * 6, -limit, limit);
      this.a += clamp(goal - this.a, -28 * dt, 28 * dt);
      this.v += this.a * dt;
      if ((want - this.v) * (want - before) <= 0 || Math.abs(want - this.v) < 0.015) { this.v = want; this.a = 0; }
    }
    this.speed = Math.abs(this.v);
    this.accel = damp(this.accel, dt > 0 ? clamp((this.speed - Math.abs(before)) / dt, -6, 6) : 0, 12, dt);

    let step = this.speed * dt;
    if (step > 0) {
      const travel = o.rotation.y + (this.v < 0 ? Math.PI : 0);
      let dx = Math.sin(travel), dz = Math.cos(travel);
      if (this.inPlace) this.treadmill.add({ x: dx * step, y: 0, z: dz * step });
      else { // termasuk sisa momentum setelah perintah berhenti: badan benar-benar pindah, bukan treadmill
        const ax = aim ? aim.x - o.position.x : 0, az = aim ? aim.z - o.position.z : 0, d = Math.hypot(ax, az) || 1;
        if (aim) { step = Math.min(step, remaining); if (remaining < 0.6) { dx = ax / d; dz = az / d; } }
        let x = o.position.x + dx * step, z = o.position.z + dz * step;
        if (this.nav?.hits(x, z)) { // busur belok terlalu lebar: ambil arah lurus ke titik jalur, kalau tetap kena, berhenti
          if (aim) { x = o.position.x + ax / d * step; z = o.position.z + az / d * step; }
          if (this.nav.hits(x, z)) { // tetap kena: berhenti sebelum menabrak, cari jalur baru beberapa kali
            x = o.position.x; z = o.position.z; this.v = this.a = this.speed = step = 0;
            const again = this.target && this.retries++ < 4 && this.nav.findPath(o.position, this.target);
            if (again) this.path = again; else { this.blocked = true; this.stop(); }
          }
        }
        o.position.x = x; o.position.z = z;
        if (this.target && Math.hypot(this.target.x - x, this.target.z - z) <= 0.06) this.stop();
      }
    }
    this.last.copy(o.position);

    this.sneakW = damp(this.sneakW, this.mode === 'sneak' ? 1 : 0, 5, dt);
    this.panicW = damp(this.panicW, this.mode === 'panic' && this.moving ? 1 : 0, 6, dt);
    let g = this.v < 0 ? ladder(this.speed, ['backWalk', 'backRun']) : ladder(this.speed, ['slow', 'walk', 'run', 'sprint']);
    if (this.sneakW > 0.001) g = mix(g, MODES.sneak, this.sneakW);
    if (this.panicW > 0.001) g = mix(g, MODES.panic, this.panicW * smoothstep(this.speed, 1.2, 3));
    this.g = g;
    this.run = smoothstep(this.speed, MODES.walk.speed, MODES.run.speed);
    this.params = { stride: g.stride * this.legScale * P.stride * (this.strideScale ?? 1), duty: g.duty, lift: g.lift * this.legScale };
    this.feet.forEach((f) => { f.pos ??= this.rest(f.side); });
    if (this.air && this.jumpStep(dt)) return this;
    const settling = !this.walking && this.speed < 0.4 && this.feet.some((f) => f.step > 0 && f.y > 0.04); // turunkan kaki dulu sebelum melangkah lagi
    // putaran tajam di tempat: berpindah satu kaki per satu kaki, bukan gait jalan (yang menyilangkan betis)
    const pivot = Math.abs(diff) > 0.7 && this.speed < 1;
    this.widen = damp(this.widen ?? 0, pivot || this.panicW > 0.3 ? 1 : 0, 8, dt);
    if (this.speed > 0.12 && !settling && !pivot) this.walkFeet(step); else this.standFeet(dt);
    return this;
  }

  /** Saat berputar tajam atau panik pijakan sedikit dilebarkan supaya sepatu tidak saling menimpa. */
  rest(side, ahead = 0, out) {
    const p = super.rest(side, ahead, out), y = this.object.rotation.y, x = side * STANCE_X * 0.45 * (this.widen ?? 0) * this.S;
    p.x += Math.cos(y) * x; p.z -= Math.sin(y) * x;
    return p;
  }

  /** Lompat: ancang-ancang -> melayang (kaki ditekuk) -> mendarat dan menyerap. true = kaki diurus di sini. */
  jumpStep(dt) {
    const j = this.air;
    j.t += dt;
    if (j.stage === 'crouch' && j.t >= JUMP.crouch) {
      j.stage = 'flight'; j.t -= JUMP.crouch; this.walking = false;
      for (const f of this.feet) { j[f.side] = { off: f.pos.clone().sub(this.rest(f.side)), y: f.y, pitch: f.pitch }; f.swing = false; f.step = 0; }
    }
    if (j.stage === 'flight') {
      const k = Math.min(1, j.t / JUMP.flight), e = 1 - smoothstep(k, 0, 0.6);
      for (const f of this.feet) {
        const from = j[f.side];
        f.pos.copy(this.rest(f.side)).addScaledVector(from.off, e);
        f.y = Math.sin(Math.PI * k) * 0.55 * this.legScale + from.y * e;
        f.pitch = lerp(0.35 * (1 - k) - 0.12 * k, from.pitch, e); f.yaw = this.object.rotation.y; f.swing = k < 1; f.lag = true;
      }
      if (k >= 1) {
        j.stage = 'land'; j.t -= JUMP.flight;
        for (const f of this.feet) { f.swing = false; f.y = 0; f.pitch = 0; this.contact(f); }
      }
      return true;
    }
    if (j.stage === 'land' && j.t >= JUMP.land) this.air = null;
    return false;
  }

  walkFeet(dist) {
    const { stride, duty } = this.params, lift = this.params.lift * (this.air ? 0.35 : 1), o = this.object, g = this.g, cycle = stride / duty;
    if (!this.walking) { this.walking = true; this.phase = duty + (this.feet[1].y > this.feet[0].y ? 0.5 : 0); this.prevPhase = duty; this.feet.forEach((f) => { f.lag = true; f.swing = false; f.step = 0; f.goal = f.dur = null; f.u = null; }); }
    // variasi irama langkah kecil, deterministik
    this.phase += dist / (cycle * this.S) * (1 + 0.035 * noise(this.profile.seed, this.phase * 2.3) + 0.09 * this.panicW * noise(this.profile.seed + 4, this.phase * 5));
    const travel = o.rotation.y + (this.v < 0 ? Math.PI : 0);
    const fwd = { x: Math.sin(travel), y: 0, z: Math.cos(travel) }, landing = new THREE.Vector3();
    for (const f of this.feet) {
      const u = frac(this.phase + f.offset), wrapped = f.u !== null && f.u !== undefined && u < f.u - 0.5;
      f.u = u;
      // fase dikunci per langkah: perubahan duty saat transisi tidak memutus ayunan di tengah udara
      if (f.swing && wrapped) { f.swing = false; f.y = 0; this.contact(f); }
      else if (!f.swing && u >= duty) { f.swing = true; f.d = duty; f.k0 = Math.min((u - duty) / (1 - duty), 0.9); f.from.copy(f.pos); f.fromYaw = f.yaw; f.pitch0 = f.pitch; f.lag = true; }
      if (f.swing) {
        const k = clamp((u - f.d) / (1 - f.d), 0, 1);
        const p = clamp((k - f.k0) / (1 - f.k0), 0, 1), e = p * p * (3 - 2 * p);
        this.rest(f.side, 0, landing).addScaledVector(fwd, (cycle * (1 - u) + stride / 2) * this.S);
        f.pos.lerpVectors(f.from, landing, e);
        f.y = Math.sin(Math.PI * p ** (1 - 0.3 * this.run)) * lift;
        f.yaw = f.fromYaw + wrap(o.rotation.y - f.fromYaw) * e;
        f.pitch = lerp(f.pitch0, g.strike, e) + Math.sin(Math.PI * p) * 0.35 * this.run;
      } else {
        const x = clamp(u / duty, 0, 1);
        f.y = 0; // tumit/ujung mendarat -> telapak rata -> mendorong
        f.pitch = g.strike * (1 - smoothstep(x, 0, 0.2)) + g.push * smoothstep(x, 0.64, 1);
      }
    }
  }

  standFeet(dt) {
    super.standFeet(dt);
    for (const f of this.feet) f.u = null;
  }

  /** Badan atas dan pinggul: semua diturunkan dari fase langkah, kecepatan, percepatan, dan belokan. */
  upper(pose, style) {
    const P = this.profile, g = this.g, t = this.time, seed = P.seed;
    const w = smoothstep(this.speed, 0, 0.7), run = this.run, panic = this.panicW, sneak = this.sneakW;
    const still = 1 - w;
    // diam: napas dan pindah tumpuan
    pose.add('Chest', Math.sin(t * 1.7 + seed) * 0.012 * still);
    pose.move('Hips', noise(seed, t * 0.45) * 0.07 * still, -0.015 * still, 0);
    pose.add('Spine', 0, 0, -noise(seed, t * 0.45) * 0.012 * still);
    if (this.moving && this.wait > 0) {
      const a = Math.sin(Math.PI * clamp(1 - this.wait / ANTICIPATION, 0, 1));
      pose.add('Spine', (BACKWARD.has(this.mode) ? 0.07 : -0.07) * a).move('Hips', 0, -0.12 * a, 0);
    }
    // condong oleh percepatan: pegas teredam, jadi saat berhenti badan menyusul lalu menyeimbangkan diri
    const dt = Math.max(0, Math.min(0.05, t - (this.prevTime ?? t))); this.prevTime = t;
    for (let left = dt; left > 1e-6; left -= 1 / 120) {
      const h = Math.min(left, 1 / 120);
      this.leanV += ((clamp(this.accel * 0.045, -0.2, 0.16) * Math.sign(this.v || 1) - this.leanX) * 70 - this.leanV * 10) * h;
      this.leanX += this.leanV * h;
    }
    const bank = clamp(-this.speed * this.turnRate * 0.028, -0.2, 0.2);
    const look = clamp(wrap(this.heading - this.object.rotation.y), -1, 1);
    pose.add('Spine', this.leanX + g.lean * P.lean * Math.max(w, sneak), 0, bank);
    pose.add('Chest', 0, look * 0.18, bank * 0.3);
    pose.add('Neck', -(g.lean * P.lean * Math.max(w, sneak) + this.leanX * 0.6) * P.head, look * 0.45, -bank * P.head);
    pose.move('Hips', 0, -g.crouch * this.legScale * Math.max(sneak, w), -0.3 * g.crouch);

    if (w > 0) {
      const c = 2 * Math.PI * (this.phase - this.params.duty / 2);
      const [l, r] = this.feet.map((f) => this.local(f).z), n = clamp((r - l) / this.params.stride, -1.2, 1.2) * w;
      pose.move('Hips', Math.cos(c) * g.sway * w, (Math.cos(2 * c) * g.bob * P.bob - 0.05 - 0.3 * run) * w * this.legScale ** 2, 0);
      pose.add('Hips', 0, -n * 0.1, Math.cos(c) * g.roll * w);
      pose.add('Chest', 0, n * (0.17 + 0.06 * run), -Math.cos(c) * g.roll * 0.8 * w); // bahu berputar berlawanan pinggul
      pose.add('Neck', 0, -n * 0.07 * P.head, 0);
      pose.add('Head', Math.cos(2 * c) * 0.025 * (1 - P.head) * 4 * w);
      for (const [side, sign, share] of [['Left', 1, style.armL], ['Right', -1, style.armR]]) {
        const vary = 1 + 0.12 * noise(seed + sign, t * 1.1), carry = lerp(share, 1, Math.max(run * 0.5, panic));
        const x = -sign * n * g.arm * P.arm * carry * vary;
        pose.add(side + 'UpperArm', x - 0.16 * run * w + 0.25 * sneak, 0, sign * (0.07 * run + 0.06 * sneak) * w);
        pose.add(side + 'Forearm', -g.elbow * Math.max(w, sneak) * carry + Math.min(0, x) * 0.4);
        pose.add(side + 'Hand', -x * 0.14);
      }
    }
    if (panic > 0.001) { // bukan lari yang dipercepat: lengan liar, menengok ke belakang, badan goyah
      for (const [side, sign] of [['Left', 1], ['Right', -1]]) {
        const flail = noise(seed + 9 * sign, t * 5.5);
        pose.add(side + 'UpperArm', (-0.45 + flail * 0.5) * panic, 0, sign * (0.34 + flail * 0.18) * panic);
        pose.add(side + 'Forearm', (0.15 + noise(seed + 3 * sign, t * 6.5) * 0.45) * panic);
        pose.move(side + 'Shoulder', 0, 0.14 * panic, 0);
      }
      const cycle = frac(t / 2.3 + seed * 0.13), glance = smoothstep(cycle, 0.55, 0.66) * (1 - smoothstep(cycle, 0.82, 0.93));
      const side = Math.floor(t / 2.3 + seed * 0.13) % 2 ? 1 : -1;
      pose.add('Chest', 0, side * glance * 0.34 * panic, noise(seed + 1, t * 3.1) * 0.08 * panic);
      pose.add('Neck', 0, side * glance * 0.85 * panic, 0);
      pose.add('Spine', noise(seed + 2, t * 2.6) * 0.09 * panic);
    }
    if (this.air) this.jumpPose(pose);
  }

  jumpPose(pose) {
    const j = this.air, s = this.legScale;
    let crouch = 0, lift = 0, arm = 0, lean = 0;
    if (j.stage === 'crouch') { const k = smoothstep(j.t / JUMP.crouch, 0, 1); crouch = 0.55 * k; arm = 0.7 * k; lean = 0.22 * k; }
    else if (j.stage === 'flight') {
      const k = clamp(j.t / JUMP.flight, 0, 1);
      lift = 4 * k * (1 - k) * JUMP.height * s;
      crouch = 0.55 * (1 - smoothstep(k, 0, 0.25));
      arm = lerp(0.7, -1.6, smoothstep(k, 0, 0.35)) + smoothstep(k, 0.55, 1) * 1.1;
      lean = lerp(0.22, 0.05, k);
    } else {
      const k = clamp(j.t / JUMP.land, 0, 1), dip = k < 0.3 ? smoothstep(k / 0.3, 0, 1) : 1 - smoothstep(k, 0.3, 1);
      crouch = 0.62 * dip; arm = -0.5 * (1 - k); lean = 0.05 + 0.24 * dip;
    }
    pose.move('CharacterRoot', 0, lift, 0).move('Hips', 0, -crouch * s, -0.2 * crouch);
    pose.add('Spine', lean).add('Neck', -lean * 0.7);
    for (const [side, sign] of [['Left', 1], ['Right', -1]]) pose.add(side + 'UpperArm', arm, 0, sign * 0.12).add(side + 'Forearm', -0.35);
  }
}
