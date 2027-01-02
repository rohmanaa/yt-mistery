import { reachArm } from './states.js';
// Pengendali animasi terpusat: state, prioritas, transisi, interupsi, kecepatan, jeda/reset/ulang.
// Urutan per frame: lokomosi -> pose state (crossfade) -> ekspresi -> gemetar -> sekunder -> IK kaki -> terapkan.
import * as THREE from 'three';
import { JointController, Pose } from './JointController.js';
import { Locomotion } from './Locomotion.js';
import { NaturalLocomotion, MODES } from './naturalGait.js';
import { Tremble } from './TrembleSystem.js';
import { SecondaryMotion } from './SecondaryMotion.js';
import { postureLayer } from './posture.js';
import { familyLayer, familyContacts } from './family.js';
import { emotionLayer } from './emotions.js';
import { runMood } from './runMood.js';
import { runArm } from './runArm.js';
import { Personality } from './personality.js';
import { armGuard } from './collision.js';
import { bodyLanguage } from './bodyLanguage.js';
import { senseRun } from './senseRun.js';
import { facialLayer } from './facialLayer.js';
import { STATES } from './states.js';
import { transitionExpression } from './FacialExpression.js';
import { EyeController } from './EyeController.js';
import { solveArm } from './JointController.js';
import { setBook, releaseBook, applyBook } from './bookHold.js';
import { otherPresenceArgs, beginReturn } from './otherPresenceState.js';
import { setProp, clearProps, applyProps } from './pocketProps.js';
import { openDoor, closeDoor, tryDoor, pickUp, aimTorch } from './Interaction.js';

const { clamp, damp } = THREE.MathUtils;
/** Gaya per karakter: intensitas gerak, porsi ayunan lengan, pose lengan saat diam. */
// nama tombol -> [state, argumen]
const COMMANDS = {
  idle: ['Idle'], 'melihat sekitar': ['LookingAround'], kaget: ['Surprise'], takut: ['Fear'], berpikir: ['Thinking'], pulih: ['Recovering'],
  'gemetar ringan': ['Trembling', { level: 'ringan' }], 'gemetar sedang': ['Trembling', { level: 'sedang' }], 'gemetar kuat': ['Trembling', { level: 'kuat' }],
  mencatat: ['Interacting', { kind: 'write' }], menunjuk: ['Interacting', { kind: 'point' }], gestur: ['Interacting', { kind: 'gesture' }],
  'angkat senter': ['Reaching', { kind: 'torch' }], 'buka pintu': ['OpeningDoor'], 'ambil benda': ['Reaching', { kind: 'pick' }],
  'tutup pintu': ['ClosingDoor'], 'menoleh ke Ari': ['Idle'], 'menatap Ari': ['Idle'], 'menoleh kamera': ['Idle'],
};
const GAIT = { jalan: 'walk', 'jalan pelan': 'slow', lari: 'run' };

const CARRY_LIMIT = [['LeftUpperArm', -0.25], ['LeftForearm', -1.05]];

export class AnimationController {
  constructor(ch) {
    this.ch = ch;
    this.style = ch.def.style;
    this.joints = new JointController(ch.rig);
    this.loco = new Locomotion(ch.object, ch.metrics);
    this.loco.strideScale = this.style.posture?.stride ?? 1;
    this.loco.sole = soleOf(ch);
    this.tremble = new Tremble(this.style.seed);
    this.secondary = new SecondaryMotion(ch.accessory);
    this.secondary.hair = ch.object.getObjectByName('HairSwing');
    this.speedScale = 1; this.paused = false;
    this.eyes = ch.def.eyes ? new EyeController(ch.face.irisMat, ch.def.eyes) : null; // null = mata tidak pernah berubah
    this.commands = 0; // bertambah tiap perintah baru; dipakai untuk mendeteksi interupsi
    const acting = this.style.acting ?? {};
    ch.acting = { face: acting.face ?? 0.06, mask: this.style.body?.mask, blink: this.style.body?.blink };
    this.reset();
  }
  /** EP02: ganti ke lokomosi natural (10 mode, profil per karakter, navigasi opsional). */
  useNatural(nav = null) {
    const old = this.loco, loco = new NaturalLocomotion(this.ch.object, this.ch.metrics, this.ch.name);
    loco.strideScale = old.strideScale; loco.sole = old.sole; loco.nav = nav;
    this.loco = loco;
    return this;
  }
  /** Bergerak dengan mode tertentu; target opsional {x,z}. Hanya setelah useNatural(). */
  move(mode, target = null) {
    this.commands++; this.cancel(); this.lookTarget = null;
    if (!this.loco.go(mode, target)) return false;
    this.action = mode;
    return this.play(MODES[mode]?.speed > 1.8 ? 'Running' : 'Walking', {}, { force: true });
  }
  /** EP02 Stage 04: kepribadian dan akting; seed sama = hasil sama. */
  usePersonality(seed = 1) { this.personality = new Personality(this, seed); return this; }
  jump() { this.loco.jump?.(); return this; }

  get heading() { return this.loco.heading; }
  set heading(v) { this.loco.heading = v; }
  get path() { return this.loco.target; }
  set path(v) { if (!v) this.loco.stop(); }

  reset() {
    this.commands++;
    this.senseFlags = null; this.moodState = null; this.bodyState = null; this.senseRun = null;
    this.cancel();
    this.personality?.reset();
    this.drop();
    releaseBook(this);
    clearProps(this);
    this.climb = null;
    this.eyes?.reset();
    this.hand = { point: new THREE.Vector3(), w: 0, grip: 0, twist: 0 };
    this.body = { crouch: 0, lean: 0 };
    this.cur = { crouch: 0, lean: 0 };
    this.state = 'Idle'; this.args = {}; this.t = 0; this.clock = this.style.seed % 5; this.action = 'idle';
    this.bodyW = 1; this.armsW = 1; this.mouthClear = 0;
    this.base = new Pose(this.ch.metrics); this.from = null; this.fade = 0; this.fadeTime = 0; this.lookTarget = null; this.neckYaw = 0;
    this.loco.reset(); this.tremble.stop(); this.secondary.reset();
    transitionExpression(this.ch, 'netral', 0);
  }

  // ---------- interaksi ----------
  /** Jalankan interaksi (generator); menggantikan interaksi yang sedang berjalan. */
  perform(state, task) {
    this.commands++;
    this.cancel();
    this.play(state, {}, { force: true });
    this.task = task;
    task.next();
  }
  openDoor(door, opts) { this.action = 'buka pintu'; this.perform('OpeningDoor', openDoor(this, door, opts)); }
  closeDoor(door) { this.action = 'tutup pintu'; this.perform('ClosingDoor', closeDoor(this, door)); }
  tryDoor(door) { this.action = 'buka pintu'; this.perform('OpeningDoor', tryDoor(this, door)); }
  pickUp(item) { this.action = 'ambil benda'; this.perform('Reaching', pickUp(this, item)); }
  aimTorch(target) { this.action = 'angkat senter'; this.perform('Reaching', aimTorch(this, target)); }
  /** Interupsi: tangan dan badan dilepas dengan halus. */
  cancel() {
    const hook = this.onCancel; this.onCancel = null; hook?.(); // interaksi berbenda membereskan diri
    this.task = null; this.releasing = true; this.aim = null; this.torchRaised = false; this.handsFree = false;
    if (this.body) this.body.crouch = this.body.lean = 0;
    const torch = this.ch.props.torch;
    if (torch?.userData.borrowed) torch.visible = false;
  }
  /** Pegang buku catatan dengan dua tangan: 'read' | 'hold' | 'clutch'. */
  holdBook(mode) { return setBook(this, mode); }
  look(point) { this.lookTarget = point ? (this.lookTarget ?? new THREE.Vector3()).copy(point) : null; }
  attach(item) {
    this.held = item; this.heldFrom = { parent: item.parent, position: item.position.clone(), quaternion: item.quaternion.clone(), scale: item.scale.clone() };
    this.ch.object.updateMatrixWorld(true);
    this.ch.rig.RightHand.attach(item);
    item.scale.multiplyScalar(0.55); // seukuran buku di tangan, bukan sebesar kepala
  }
  drop() {
    if (!this.held) return;
    const { parent, position, quaternion, scale } = this.heldFrom;
    parent.add(this.held);
    this.held.position.copy(position); this.held.quaternion.copy(quaternion); this.held.scale.copy(scale);
    this.held = null;
  }

  /** Berkas senter mengikuti orientasinya: ke target, atau ke depan-bawah. */
  orientTorch(torch) {
    const o = this.ch.object;
    o.updateMatrixWorld(true);
    const from = torch.getWorldPosition(new THREE.Vector3());
    const dir = this.aim && this.torchRaised ? this.aim.clone().sub(from)
      : new THREE.Vector3(Math.sin(o.rotation.y), -0.1, Math.cos(o.rotation.y));
    const world = new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 0, 1), dir.normalize());
    torch.quaternion.copy(torch.parent.getWorldQuaternion(new THREE.Quaternion()).invert().multiply(world));
  }

  /** IK tangan kanan diterapkan setelah pose badan, jadi tepat tanpa jeda satu frame. */
  solveHand(dt) {
    const h = this.hand, rig = this.ch.rig;
    if (this.releasing && !this.task) { h.w = damp(h.w, 0, 8, dt); h.grip = damp(h.grip, 0, 8, dt); h.twist = damp(h.twist, 0, 8, dt); }
    if (h.w < 0.001) return;
    rig.CharacterRoot.parent.updateMatrixWorld(true);
    const target = rig.Chest.worldToLocal(h.point.clone()).sub(rig.RightShoulder.position);
    const s = solveArm(target, this.ch.metrics?.ARM), q = new THREE.Quaternion();
    q.setFromEuler(new THREE.Euler(...s.upper));
    if (h.pole) swivelElbow(q, target, h.pole.clone().applyQuaternion(rig.Chest.getWorldQuaternion(new THREE.Quaternion()).invert()), this.ch.metrics.ARM.upper); // opsional
    rig.RightUpperArm.quaternion.slerp(q, h.w);
    rig.RightForearm.quaternion.slerp(q.setFromEuler(new THREE.Euler(s.fore, 0, 0)), h.w);
    rig.RightHand.quaternion.slerp(q.setFromEuler(new THREE.Euler(0, h.twist, 0)), h.w);
  }

  /** Ganti state. Prioritas rendah tidak memotong aksi sekali-jalan berprioritas lebih tinggi kecuali force. */
  play(name, args = {}, { force = false, fade } = {}) {
    const next = STATES[name], cur = STATES[this.state];
    if (!next) throw new Error('state tidak dikenal: ' + name);
    if (!force && cur.duration && this.t < cur.duration && next.priority < cur.priority) return false;
    if (name === 'Trembling' && this.state === 'Trembling') { this.args = args; this.tremble.start(args.level); return true; }
    if (this.task && next.priority >= 3 && name !== this.state) this.cancel();
    cur.exit?.(this, name);
    this.from = this.base.clone(); this.fade = fade ?? next.fade ?? 0.35; this.fadeTime = 0;
    this.state = name; this.args = args; this.t = 0;
    next.enter?.(this);
    return true;
  }
  /** Perintah dari tombol/naskah. */
  set(action) {
    this.commands++;
    this.cancel();
    this.lookTarget = null;
    if (action === 'kiri' || action === 'kanan') { this.heading += (action === 'kiri' ? 1 : -1) * Math.PI / 2; return this.play('Turning', {}, { force: true }); }
    if (action === 'berhenti') { this.loco.stop(); this.action = 'idle'; return this.play('Stopping', {}, { force: true }); }
    this.action = action;
    if (GAIT[action]) { this.loco.go(GAIT[action]); return this.play(action === 'lari' ? 'Running' : 'Walking', {}, { force: true }); }
    this.loco.stop();
    if (action === 'angkat senter') { this.aimTorch(null); return true; }
    const [state, args] = COMMANDS[action] ?? COMMANDS.idle;
    return this.play(state, args, { force: true });
  }
  /** Kejadian cerita: pengaruh asing. Hanya untuk karakter yang punya keadaan mata tersebut. */
  otherPresence(opts = {}) {
    if (!this.eyes) return false;
    this.commands++; this.cancel(); this.lookTarget = null; this.senseRun = null;
    this.loco.stop(); this.action = 'other presence';
    return this.play('OtherPresence', { ...otherPresenceArgs(this.eyes.duration), ...opts }, { force: true });
  }
  /** Akhiri fenomena lebih awal: Other Presence loncat ke fase pulih, Indra Keenam kembali diam. */
  returnToNormal() {
    if (this.state === 'OtherPresence') return beginReturn(this);
    if (this.state === 'Sensing') this.set('idle');
    if (this.senseRun) this.senseRun.release = true;
  }
  /** Ulang aksi terakhir dari awal. */
  replay() { const a = this.action; this.play('Idle', {}, { force: true, fade: 0.15 }); if (a === 'other presence') this.otherPresence(); else this.set(a); }
  /** Jalan menuju titik (x,z). */
  walkTo(x, z, action = 'jalan') { this.commands++; this.cancel(); this.action = action; this.loco.go(GAIT[action] ?? 'walk', { x, z }); this.play(action === 'lari' ? 'Running' : 'Walking', {}, { force: true }); }

  /** Tekan tombol dengan tangan kiri (IK), lalu turunkan lagi. */
  press([x, y, z, hold = 1.1]) { this.pressing = { point: this.ch.object.position.clone().set(x, y, z), t: 0, hold }; }
  /** Telusuri garis dengan tangan kiri: titik-titik dunia dilalui dalam `seconds`. */
  trace({ path, seconds }) { this.press([...path[0], seconds]); this.pressing.path = path.map((p) => this.pressing.point.clone().set(...p)); }
  setProp(name, where) { setProp(this, name, where); }
  /** Kartu kunci 307 di tangan kiri. */
  holdCard() {
    const hand = this.ch.rig.LeftHand;
    if (hand.getObjectByName('Card307')) return;
    // ukuran lokal; tokoh diskalakan 0,25, jadi di dunia sekitar 22 x 15 cm agar terbaca di kamera
    const card = new THREE.Mesh(new THREE.BoxGeometry(0.1, 0.62, 0.9), new THREE.MeshStandardMaterial({ color: 0xf2ead2, emissive: 0x6a6248 }));
    const stripe = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.16, 0.9), new THREE.MeshStandardMaterial({ color: 0xb3121d, emissive: 0x4a0508 }));
    stripe.position.y = 0.12; card.add(stripe);
    card.name = 'Card307'; card.position.set(0, -0.52, 0.42); hand.add(card);
  }

  dropCard() { const card = this.ch.rig.LeftHand.getObjectByName('Card307'); card?.removeFromParent(); }

  update(rawDt) {
    const dt = this.paused ? 0 : Math.min(0.1, rawDt * this.speedScale);
    const c = this.ch, o = c.object, loco = this.loco;
    this.t += dt; this.clock += dt;
    this.mouthClear = damp(this.mouthClear, c.speech ? 1 : 0, 7, dt);
    if (this.task && dt > 0 && this.task.next(dt).done) { this.task = null; this.releasing = true; this.handsFree = false; this.action = 'idle'; if (this.state !== 'HoldingObject') this.play('Idle', {}, { force: true }); }
    loco.update(dt);
    if ((this.state === 'Walking' || this.state === 'Running') && !loco.moving) { this.action = 'idle'; this.play('Stopping', { run: this.state === 'Running' }, { force: true }); }
    let def = STATES[this.state];
    if (def.duration && !this.task && this.t >= (this.args.length ?? def.duration)) { this.action = 'idle'; this.play(def.next ?? 'Idle', {}, { force: true }); def = STATES[this.state]; }

    const k = this.style.intensity, t = this.clock;
    const pose = new Pose(this.ch.metrics);
    for (const [n, r] of Object.entries(this.style.rest)) pose.add(n, ...r);
    pose.add('LeftUpperArm', 0, 0, 0.05 + Math.sin(t * 1.8) * 0.012).add('RightUpperArm', 0, 0, -0.05 - Math.sin(t * 1.8) * 0.012);
    pose.add('Chest', Math.sin(t * 1.8) * 0.012 * k); // napas
    for (const s of ['Left', 'Right']) pose.move(s + 'Shoulder', 0, Math.sin(t * 1.8) * 0.025, 0);
    if ((this.style.body?.amp ?? 1) === 1) pose.add('Head', Math.sin(t * 0.9) * 0.012, 0, Math.sin(t * 0.6) * 0.014);
    // postur khas: tegak/menunduk, bahu, jarak lengan, dan lirikan waspada saat diam
    const P = this.style.posture ?? {};
    pose.add('Spine', P.spine ?? 0).add('Neck', -(P.spine ?? 0) * 0.7);
    for (const [s, sign] of [['Left', 1], ['Right', -1]]) pose.move(s + 'Shoulder', 0, P.shoulder ?? 0, 0).add(s + 'UpperArm', 0, 0, sign * (P.arms ?? 0));
    if (!loco.busy && this.state === 'Idle') pose.add('Neck', 0, (P.glance ?? 0) * Math.sin(t * 1.3) ** 5);
    if (!loco.busy) pose.move('Hips', Math.sin(t * 0.55) * 0.05 * k, -0.02, 0); // pindah tumpuan
    const before = pose.clone(), amp = this.style.body?.amp ?? 1;
    this.eyes?.begin(); // tiap frame mulai dari NORMAL; state yang aktif harus memintanya lagi
    if (!this.task) def.pose?.(this, pose, this.t, dt);
    // karakter tertutup: gerak reaksi dari state diperkecil, bukan dihapus
    if (amp < 1 && ['Surprise', 'Fear', 'Trembling', 'Sensing', 'Recovering'].includes(this.state)) pose.blendFrom(before, amp);
    if (this.held) pose.add('RightForearm', -0.5);
    if (this.from && this.fadeTime < this.fade) {
      this.fadeTime += dt;
      const x = clamp(this.fadeTime / this.fade, 0, 1);
      pose.blendFrom(this.from, x * x * (3 - 2 * x));
    }
    this.base = pose.clone(); // pose dasar (tanpa lapisan tambahan) untuk transisi berikutnya
    loco.upper(pose, this.style);

    let yaw = 0, lookYaw = null;
    if (this.lookTarget) {
      yaw = Math.atan2(this.lookTarget.x - o.position.x, this.lookTarget.z - o.position.z) - o.rotation.y;
      yaw = Math.atan2(Math.sin(yaw), Math.cos(yaw));
      lookYaw = yaw - this.neckYaw;
    }
    this.neckYaw = damp(this.neckYaw, clamp(yaw, -1.1, 1.1), 7, dt);
    pose.add('Neck', 0, this.neckYaw, 0);

    const free = this.state === 'Idle' && !loco.busy;
    this.bodyW = damp(this.bodyW, def.ownsBody ? 0 : (loco.busy ? 0.4 : 1), 8, dt); // bobot dilandaikan agar tidak melompat
    this.armsW = damp(this.armsW, free ? 1 : 0, 6, dt);
    const x = facialLayer(c, pose, dt, lookYaw, { body: this.bodyW * amp, arms: this.armsW * amp });
    if (free && x.chin > 0.01) def.chin(this, pose, x.chin);
    if (x.shake > 0.05 && !this.tremble.params) this.tremble.start('kuat', { fromFace: true });
    else if (x.shake <= 0.05 && this.tremble.params?.fromFace) this.tremble.stop(true);
    runMood(this, pose, dt);
    emotionLayer(this, pose, dt);
    familyLayer(this, pose, dt);
    if (this.pressing) pressLayer(this, pose, dt);
    senseRun(this, pose, dt);
    bodyLanguage(this, pose, dt);
    this.personality?.layer(pose, dt);
    this.eyes?.update(dt);
    this.tremble.apply(pose, dt, k * amp);
    runArm(pose, this.style.runArm, loco.run);
    limitHead(pose, c.metrics.NECK?.limit);
    this.secondary.apply(pose, dt, loco);
    for (const key of ['crouch', 'lean']) this.cur[key] = damp(this.cur[key], this.body[key], 14, dt);
    const { crouch, lean } = this.cur;
    // tangan yang memegang benda tetap di depan dada: gerak dagu/reaksi tidak boleh membawa benda menembus kepala
    if (this.held && !this.task && this.hand.w < 0.01) {
      reachArm(pose, 'Right', new THREE.Vector3(0.25, -1.55, 1.1));
      pose.set('RightHand');
    }
    // buku yang sekadar dibawa tidak boleh naik menutupi wajah: batasi tinggi lengan pembawanya
    if (c.props.book && !this.book && !this.task) {
      for (const [joint, lowest] of CARRY_LIMIT) { const r = pose.r[joint]; if (r) r[0] = Math.max(r[0], lowest); }
    }
    applyBook(this, pose, dt);
    applyProps(this, pose);
    pose.add('Spine', 0.95 * crouch + lean).add('Neck', -0.35 * crouch).move('Hips', 0, -1.2 * crouch, -0.3 * crouch);
    this.bodyLayer?.(pose, dt); // lapisan badan interaksi; diterapkan sebelum IK kaki agar telapak tetap menapak
    loco.solveFeet(pose, dt);
    postureLayer(this, pose, dt);
    clearChin(pose, c);
    this.joints.apply(pose);
    this.solveHand(dt);
    familyContacts(this);
    if (this.personality) armGuard(this, dt);
    if (this.held && !this.task) { // benda tetap mendatar mengikuti arah badan, tidak ikut miring bersama pergelangan
      const hand = this.ch.rig.RightHand;
      hand.updateWorldMatrix(true, false);
      this.held.quaternion.copy(hand.getWorldQuaternion(new THREE.Quaternion()).invert()).multiply(o.getWorldQuaternion(new THREE.Quaternion()));
    }

    const thinking = this.state === 'Thinking' || (free && x.chin > 0.5);
    if (c.props.pen) c.props.pen.visible = !this.book && !thinking && !this.handsFree && !this.torchRaised && !this.held;
    const torch = c.props.torch;
    if (torch && !torch.userData.borrowed) torch.visible = !thinking && !this.handsFree && !this.held;
    if (torch?.visible) this.orientTorch(torch);
  }
}

/** Ujung depan dan belakang sol (ruang Foot), dari geometri sepatu karakter itu sendiri. */
function soleOf(ch) {
  const box = new THREE.Box3(), part = new THREE.Box3();
  for (const m of ch.rig.LeftFoot.children) {
    if (!m.isMesh) continue;
    m.geometry.computeBoundingBox(); m.updateMatrix();
    box.union(part.copy(m.geometry.boundingBox).applyMatrix4(m.matrix));
  }
  return { toe: box.max.z, heel: box.min.z };
}

/**
 * Pivot kepala tepat di bidang atas torso, jadi menunduk/miring mendorong sudut dagu masuk ke dada.
 * Kepala diangkat sebesar sudut terendah kepala berada di bawah bidang itu (nol saat tegak).
 */
const cQ = new THREE.Quaternion(), cQ2 = new THREE.Quaternion(), cE = new THREE.Euler(), cV = new THREE.Vector3();
function clearChin(pose, ch) {
  const P = ch.profile, hx = 1.25 * P.face.jaw * P.head.sx, hz = 1.25 * P.head.sz, lift = ch.metrics.NECK?.lift ?? 0;
  cQ.setFromEuler(cE.set(...(pose.r.Neck ?? [0, 0, 0]), 'YXZ')).multiply(cQ2.setFromEuler(cE.set(...(pose.r.Head ?? [0, 0, 0]), 'YXZ')));
  let low = 0;
  for (const x of [-hx, hx]) for (const z of [-hz, hz]) low = Math.min(low, lift + cV.set(x, 0, z).applyQuaternion(cQ).y);
  if (low < 0) { cV.set(0, -low, 0).applyQuaternion(cQ.setFromEuler(cE.set(...(pose.r.Neck ?? [0, 0, 0]), 'YXZ')).invert()); pose.move('Head', cV.x, cV.y, cV.z); }
}

/** Batasi total rotasi leher+kepala agar kepala tidak masuk ke bahu/torso. */
function limitHead(pose, limit) {
  if (!limit) return;
  const head = (pose.r.Head ??= [0, 0, 0]), neck = pose.r.Neck ?? [0, 0, 0];
  [[-limit.up, limit.down], [-limit.yaw, limit.yaw], [-limit.roll, limit.roll]].forEach(([lo, hi], i) => {
    const sum = head[i] + neck[i];
    head[i] += Math.max(lo, Math.min(hi, sum)) - sum;
  });
}

/** Putar lengan atas pada garis bahu-target sampai siku mengarah ke `pole`; ujung lengan tidak berpindah. Ruang dada. */
function swivelElbow(upper, target, pole, length) {
  const axis = target.clone().normalize(), now = new THREE.Vector3(0, -length, 0).applyQuaternion(upper);
  now.addScaledVector(axis, -now.dot(axis));
  pole.addScaledVector(axis, -pole.dot(axis));
  if (now.lengthSq() < 1e-6 || pole.lengthSq() < 1e-6) return;
  const angle = Math.atan2(axis.dot(new THREE.Vector3().crossVectors(now, pole)), now.dot(pole));
  upper.premultiply(new THREE.Quaternion().setFromAxisAngle(axis, angle));
}

function pressLayer(a, pose, dt) {
  const p = a.pressing, rig = a.ch.rig;
  p.t += dt;
  if (p.path) { // bergerak menyusuri titik-titik setelah tangan sampai di titik pertama
    const k = Math.max(0, Math.min(0.999, (p.t - 0.5) / (p.hold - 0.5))) * (p.path.length - 1), i = Math.floor(k);
    p.point.lerpVectors(p.path[i], p.path[i + 1], k - i);
  }
  const ease = (k) => { k = Math.max(0, Math.min(1, k)); return k * k * (3 - 2 * k); };
  const w = ease(p.t / 0.5) * (1 - ease((p.t - p.hold) / 0.5));
  const target = rig.LeftShoulder.worldToLocal(p.point.clone()).sub(rig.LeftUpperArm.position);
  reachArm(pose, 'Left', target, w);
  if (p.t > p.hold + 0.5) a.pressing = null;
}
