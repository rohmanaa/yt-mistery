// Lokomosi: percepatan/perlambatan, belok, dan penanaman kaki di koordinat dunia (IK), sehingga tidak meluncur.
import * as THREE from 'three';
import { DEFAULT_METRICS } from './CharacterRig.js';
import { REFERENCE } from './anatomy.js';
import { solveLeg } from './JointController.js';

const { clamp, lerp, smoothstep, damp } = THREE.MathUtils;
const q1 = new THREE.Vector3(), e1 = new THREE.Euler(), footQ = new THREE.Quaternion(), kneeQ = new THREE.Quaternion();
const wrap = (a) => Math.atan2(Math.sin(a), Math.cos(a));
const frac = (x) => x - Math.floor(x);
/** speed: unit dunia/detik · stride: langkah (satuan karakter) · duty: porsi fase menapak */
export const GAITS = {
  walk: { speed: 1.3, stride: 2.3, duty: 0.6, lift: 0.62, accel: 2.6 },
  slow: { speed: 0.75, stride: 2.0, duty: 0.66, lift: 0.42, accel: 1.6 },
  run: { speed: 3.2, stride: 2.9, duty: 0.32, lift: 1.45, accel: 2.8 },
};
const STANCE_X = 0.56, ANTICIPATION = 0.2, TURN_RATE = 6;

export class Locomotion {
  constructor(object, M = DEFAULT_METRICS) {
    this.M = M;
    // langkah dan tinggi angkat mengikuti panjang kaki karakter agar kaki tidak melewati jangkauan IK
    this.legScale = (M.LEG.thigh + M.LEG.shin) / REFERENCE.LEG_SUM;
    this.object = object;
    this.S = object.scale.x;
    this.heading = object.rotation.y;
    this.reset();
  }
  reset() {
    Object.assign(this, { speed: 0, accel: 0, gait: 'walk', target: null, inPlace: false, wait: 0, hold: false, phase: 0, moving: false, run: 0, hipY: this.M.HIP, turnRate: 0 });
    this.treadmill = new THREE.Vector3();
    this.last = this.object.position.clone();
    this.feet = [1, -1].map((side) => ({ side, offset: side > 0 ? 0 : 0.5, pos: null, from: new THREE.Vector3(), yaw: 0, fromYaw: 0, y: 0, swing: false, k0: 0, step: 0, pitch: 0 }));
  }
  /** target {x,z}; tanpa target = bergerak di tempat (pratinjau). */
  go(gait, target = null) {
    if (!this.moving && this.speed < 0.05) this.wait = ANTICIPATION;
    this.gait = gait; this.target = target; this.inPlace = !target; this.moving = true;
  }
  stop() { this.moving = false; this.target = null; }
  get busy() { return this.moving || this.speed > 0.02; }

  /** Posisi "dunia virtual": saat bergerak di tempat, lantai dianggap berjalan seperti treadmill. */
  virtual(out = new THREE.Vector3()) { return out.copy(this.object.position).add(this.treadmill); }
  rest(side, ahead = 0, out = new THREE.Vector3()) {
    const y = this.object.rotation.y, x = side * STANCE_X * this.S, z = ahead * this.S;
    return this.virtual(out).add({ x: Math.cos(y) * x + Math.sin(y) * z, y: 0, z: -Math.sin(y) * x + Math.cos(y) * z });
  }

  update(dt) {
    const o = this.object;
    if (o.position.distanceTo(this.last) > 0.6) this.reset(); // teleportasi: tanam ulang kaki
    let g = GAITS[this.gait], want = 0, remaining = Infinity;
    if (this.moving) {
      want = g.speed;
      if (this.target) {
        const dx = this.target.x - o.position.x, dz = this.target.z - o.position.z;
        remaining = Math.hypot(dx, dz);
        if (remaining > 0.05) this.heading = Math.atan2(dx, dz);
        want = Math.min(want, Math.sqrt(2 * g.accel * remaining) + 0.12);
      }
    }
    // belokan tajam: berporos di tempat dulu, baru melangkah maju
    if (Math.abs(wrap(this.heading - o.rotation.y)) > 1) { want = 0; this.speed = Math.max(Math.min(this.speed, 0.1), this.speed - 9 * dt); }
    const before = this.speed;
    if (this.wait > 0) this.wait -= dt;
    else this.speed = before < want ? Math.min(want, before + g.accel * dt) : Math.max(want, before - g.accel * 1.5 * dt);
    this.accel = damp(this.accel, dt > 0 ? clamp((this.speed - before) / dt, -4, 4) : 0, 12, dt);

    const diff = wrap(this.heading - o.rotation.y);
    const turn = clamp(diff * (1 - Math.exp(-8 * dt)), -TURN_RATE * dt, TURN_RATE * dt);
    o.rotation.y += turn; this.turnRate = dt > 0 ? turn / dt : 0;

    let step = this.speed * dt;
    if (this.target) {
      step = Math.min(step, remaining);
      if (remaining > 0.02) { o.position.x += (this.target.x - o.position.x) / remaining * step; o.position.z += (this.target.z - o.position.z) / remaining * step; }
      if (remaining - step <= 0.03) this.stop();
    } else if (this.inPlace) this.treadmill.add({ x: Math.sin(o.rotation.y) * step, y: 0, z: Math.cos(o.rotation.y) * step });
    this.last.copy(o.position);
    // jalan -> lari dicampur menurut kecepatan, bukan loncat
    this.run = smoothstep(this.speed, GAITS.walk.speed, GAITS.run.speed);
    const base = this.gait === 'slow' ? GAITS.slow : GAITS.walk;
    this.params = { stride: lerp(base.stride, GAITS.run.stride, this.run) * this.legScale * (this.strideScale ?? 1), duty: lerp(base.duty, GAITS.run.duty, this.run), lift: lerp(base.lift, GAITS.run.lift, this.run) * this.legScale };
    this.feet.forEach((f) => { f.pos ??= this.rest(f.side); });
    if (this.speed > 0.12) this.walkFeet(step); else this.standFeet(dt);
    return this;
  }

  /** Kaki menapak: satu-satunya sumber bunyi langkah. */
  contact(f, soft = false) {
    const q = (this.contacts ??= []);
    q.push({ side: f.side, run: this.run ?? 0, soft });
    if (q.length > 8) q.shift();
  }
  walkFeet(dist) {
    const { stride, duty, lift } = this.params, cycle = stride / duty, o = this.object;
    if (!this.walking) { this.walking = true; this.phase = duty; this.feet.forEach((f) => { f.lag = true; f.swing = false; f.step = 0; f.goal = f.dur = null; }); }
    this.phase += dist / (cycle * this.S);
    const fwd = { x: Math.sin(o.rotation.y), y: 0, z: Math.cos(o.rotation.y) }, landing = new THREE.Vector3();
    for (const f of this.feet) {
      const u = frac(this.phase + f.offset);
      if (u >= duty) {
        const k = (u - duty) / (1 - duty);
        if (!f.swing) { f.swing = true; f.k0 = Math.min(k, 0.9); f.from.copy(f.pos); f.fromYaw = f.yaw; }
        const p = clamp((k - f.k0) / (1 - f.k0), 0, 1), e = p * p * (3 - 2 * p);
        // titik mendarat: setengah langkah di depan posisi badan saat kaki menyentuh lantai
        this.rest(f.side, 0, landing).addScaledVector(fwd, (cycle * (1 - u) + stride / 2) * this.S);
        f.pos.lerpVectors(f.from, landing, e);
        f.y = Math.sin(Math.PI * p ** (1 - 0.3 * this.run)) * lift;
        f.yaw = f.fromYaw + wrap(o.rotation.y - f.fromYaw) * e;
        f.pitch = Math.sin(Math.PI * 2 * p) * (0.25 + 0.35 * this.run);
      } else {
        if (f.swing) { f.swing = false; f.y = 0; this.contact(f); }
        f.y = 0;
        // dorongan: di akhir tumpuan lari, tumit naik dan ujung kaki mendorong
        f.pitch = 0.5 * this.run * smoothstep(u / duty, 0.6, 1);
      }
    }
  }

  /** Berdiri: kaki tetap tertanam; bila badan bergeser/berputar, satu kaki melangkah pendek. */
  standFeet(dt) {
    const o = this.object, rest = new THREE.Vector3();
    if (this.walking) { this.walking = false; this.feet.forEach((f) => { if (f.swing) this.beginStep(f); f.swing = false; }); }
    for (const f of this.feet) {
      this.rest(f.side, 0, rest);
      if (f.step > 0) {
        if (f.goal) rest.copy(f.goal);
        f.step = Math.min(1, f.step + dt / (f.dur ?? 0.28));
        const e = f.step * f.step * (3 - 2 * f.step);
        f.pos.lerpVectors(f.from, rest, e);
        f.y = f.startY * (1 - e) + Math.sin(Math.PI * f.step) * 0.2;
        f.yaw = f.fromYaw + wrap(o.rotation.y - f.fromYaw) * e;
        if (f.step >= 1) { f.step = 0; f.y = 0; f.goal = f.dur = null; this.contact(f, true); }
      } else if (this.hold) { // koreografi memegang pijakan: tidak ada langkah otomatis
      } else if (f.pos.distanceTo(rest) > 1 * this.S) this.beginStep(f); // tertinggal jauh: jangan tunggu kaki satunya
      else if (!this.feet.some((other) => other.step > 0 && other.step < 0.7)) {
        if (f.pos.distanceTo(rest) > 0.4 * this.S || Math.abs(wrap(o.rotation.y - f.yaw)) > 0.5) this.beginStep(f);
      }
      f.pitch = 0;
    }
  }
  /** Langkah terarah (mis. menopang tubuh saat mundur). back/out dalam satuan karakter. */
  stepBack(i, back, dur) {
    const f = this.feet[i], y = this.object.rotation.y, d = back * this.S;
    f.pos ??= this.rest(f.side);
    this.beginStep(f); f.dur = dur; f.soft = true;
    f.goal = this.rest(f.side).add({ x: -Math.sin(y) * d, y: 0, z: -Math.cos(y) * d });
  }
  beginStep(f) { f.goal = f.dur = null; f.step = 1e-3; f.startY = f.y; f.from.copy(f.pos); f.fromYaw = f.yaw; }

  /** Posisi pergelangan kaki dalam ruang karakter. */
  local(f, v = this.virtual()) {
    const y = this.object.rotation.y, dx = (f.pos.x - v.x) / this.S, dz = (f.pos.z - v.z) / this.S;
    return new THREE.Vector3(dx * Math.cos(y) - dz * Math.sin(y), this.M.ANKLE + f.y, dx * Math.sin(y) + dz * Math.cos(y));
  }

  /**
   * Gulingan telapak: bila kaki miring (tumit naik / ujung naik), poros putarnya ujung sepatu atau tumit,
   * bukan pergelangan. Kaki yang tertinggal jauh di belakang badan mengangkat tumit (dorongan alami),
   * sehingga tetap terjangkau tanpa terseret. Semuanya fungsi posisi, jadi tidak pernah meloncat.
   * this.sole = { toe, heel } diukur dari geometri sepatu karakter (ruang Foot).
   */
  rollFoot(f, t) {
    const s = this.sole, behind = -t.z / (this.M.LEG.thigh + this.M.LEG.shin);
    f.roll = clamp(f.pitch + 0.6 * smoothstep(behind, 0.22, 0.55), -0.7, 0.8);
    const p = f.roll;
    if (!s || Math.abs(p) < 1e-4) return t;
    const A = this.M.ANKLE, z = p > 0 ? s.toe : s.heel;
    t.y = Math.max(t.y, A * Math.cos(p) + z * Math.sin(p));
    t.z += z * (1 - Math.cos(p)) + A * Math.sin(p); // titik tumpu tetap di tempat: tidak meluncur
    return t;
  }

  /** Dipanggil setelah semua lapisan mengisi pinggul: turunkan pinggul seperlunya lalu selesaikan IK. */
  solveFeet(pose, dt) {
    const move = pose.p.Hips ?? [0, 0, 0], rot = pose.r.Hips ?? [0, 0, 0];
    const q = new THREE.Quaternion().setFromEuler(new THREE.Euler(...rot)), inv = q.clone().invert();
    const feet = this.feet.map((f) => ({ f, t: this.rollFoot(f, this.local(f)), hip: new THREE.Vector3(f.side * STANCE_X, 0, 0).applyQuaternion(q) }));
    const L = this.M.LEG.thigh + this.M.LEG.shin - 0.015; // lutut tidak pernah terkunci lurus (hindari sentakan IK)
    let max = this.M.HIP + move[1];
    for (const { f, t, hip } of feet) {
      // antisipasi pendaratan: kaki ayun yang sudah di depan dihitung makin mendekati tinggi lantai, supaya pinggul turun bertahap
      const y = f.swing && t.z > -0.6 ? this.M.ANKLE + f.y * (1 - smoothstep(t.z, -0.6, 1.2)) : t.y;
      if (f.step > 0 || (f.swing && t.z <= -0.6)) continue;
      const flat = (t.x - move[0] - hip.x) ** 2 + (t.z - move[2] - hip.z) ** 2;
      max = Math.min(max, y - hip.y + Math.sqrt(Math.max(1, L * L - flat)));
    }
    this.hipY = this.speed > 2.4 && max < this.hipY ? max : damp(this.hipY, max, max < this.hipY ? (this.speed > 2 ? 60 : 30) : 14, dt); // turun cepat, naik halus
    this.hipY = Math.min(this.hipY, max + 0.015); // kaki tumpu harus tetap dalam jangkauan, supaya tidak bergeser atau melayang
    pose.p.Hips = [move[0], this.hipY - this.M.HIP, move[2]];
    for (const { f, t, hip } of feet) {
      // kaki yang mengayun dibatasi lajunya agar lutut tidak menyentak saat arah/gaya berubah mendadak
      if (f.swing || f.step > 0) f.lag = true;
      if (f.lag && f.ankle) {
        const d = t.clone().sub(f.ankle), limit = (f.soft ? 8 : 11 + this.speed * 9) * dt;
        if (d.length() > limit) t.copy(f.ankle).addScaledVector(d.normalize(), limit);
        else if (!f.swing && !f.step) f.lag = f.soft = false;
      }
      if (this.sole) t.y = Math.max(t.y, this.M.ANKLE * Math.cos(f.roll) + (f.roll > 0 ? this.sole.toe : this.sole.heel) * Math.sin(f.roll));
      f.ankle = t.clone();
      const low = t.y;
      const d = t.sub(hip).sub(new THREE.Vector3(move[0], this.hipY, move[2])).applyQuaternion(inv);
      const s = solveLeg(d.x, d.y, d.z, this.M.LEG), side = f.side > 0 ? 'Left' : 'Right';
      // dekat lutut lurus, IK sangat peka: batasi laju tekuk pada kaki yang tidak menapak
      if (f.lag && f.knee !== undefined) {
        const exact = s.knee;
        s.knee = f.knee + clamp(s.knee - f.knee, -24 * dt, 24 * dt);
        // batas laju tidak boleh mendorong pergelangan di bawah tinggi lantai
        const height = (knee) => this.hipY + hip.y + q1.set(0, -this.M.LEG.thigh - this.M.LEG.shin * Math.cos(knee), -this.M.LEG.shin * Math.sin(knee))
          .applyEuler(e1.set(s.hip, 0, s.roll, 'ZXY')).applyQuaternion(q).y;
        for (let i = 0; i < 6 && height(s.knee) < (this.keepLift ? low : Math.min(low, this.M.ANKLE)) - 0.01; i++) s.knee = (s.knee + exact) / 2;
      }
      f.knee = s.knee;
      const yaw = clamp(wrap(f.yaw - this.object.rotation.y), -0.8, 0.8) - rot[1];
      // telapak diarahkan tepat (hanya jinjit dan hadap): selisih sudut Euler menyisakan miring samping yang menusuk lantai
      footQ.setFromEuler(e1.set(s.hip, 0, s.roll, 'ZXY')).multiply(kneeQ.setFromEuler(e1.set(s.knee, 0, 0))).invert()
        .multiply(inv).multiply(kneeQ.setFromEuler(e1.set(f.roll, yaw + rot[1], 0, 'YXZ')));
      const foot = e1.setFromQuaternion(footQ, 'ZXY');
      pose.set(side + 'UpperLeg', s.hip, 0, s.roll).set(side + 'LowerLeg', s.knee).set(side + 'Foot', foot.x, foot.y, foot.z);
    }
  }

  /** Badan atas saat bergerak; bobot mengikuti kecepatan sehingga mulai/berhenti halus. */
  upper(pose, style) {
    const w = smoothstep(this.speed, 0, 0.7), run = this.run;
    if (this.moving && this.wait > 0) { // antisipasi sebelum melangkah
      const a = Math.sin(Math.PI * clamp(1 - this.wait / ANTICIPATION, 0, 1));
      pose.add('Spine', -0.07 * a).move('Hips', 0, -0.1 * a, -0.08 * a);
    }
    pose.add('Spine', clamp(this.accel * 0.05, -0.16, 0.12)); // condong saat mempercepat/mengerem
    if (w <= 0) return;
    const [l, r] = this.feet.map((f) => this.local(f).z), diff = (r - l) * w; // + = kaki kanan di depan
    const amp = lerp(0.26, 0.55, run);
    for (const [side, sign, swing] of [['Left', 1, style.armL], ['Right', -1, style.armR]]) {
      const x = -sign * diff * amp * swing;
      pose.add(side + 'UpperArm', x - 0.15 * run * w, 0, sign * 0.08 * run * w);
      pose.add(side + 'Forearm', (-0.18 - 1.25 * run) * w * swing + Math.min(0, x) * 0.45);
      pose.add(side + 'Hand', -x * 0.15);
    }
    const bounce = Math.abs(Math.sin(this.phase * Math.PI * 2)) * w;
    pose.add('Spine', 0.05 * w + 0.26 * run * w);
    pose.add('Hips', 0, -diff * (0.05 + 0.05 * run), Math.sin(this.phase * Math.PI * 2) * 0.035 * w);
    pose.add('Chest', 0, diff * (0.065 + 0.05 * run), -Math.sin(this.phase * Math.PI * 2) * 0.025 * w);
    pose.add('Neck', -0.2 * run * w, -diff * 0.04, 0); // kepala distabilkan
    pose.add('Head', (bounce - 0.6 * w) * 0.035);
    pose.move('Hips', Math.sin(this.phase * Math.PI * 2) * 0.09 * w * (1 - run), (0.5 - 0.5 * Math.cos(4 * Math.PI * (this.phase - this.params.duty / 2))) * 0.42 * run * w - 0.04 * w - 0.4 * run, 0);
  }
}
