// Pengendali animasi terpusat: state, prioritas, transisi, interupsi, kecepatan, jeda/reset/ulang.
// Urutan per frame: lokomosi -> pose state (crossfade) -> ekspresi -> gemetar -> sekunder -> IK kaki -> terapkan.
import * as THREE from 'three';
import { JointController, Pose } from './JointController.js';
import { Locomotion } from './LocomotionSystem.js';
import { Tremble } from './TrembleSystem.js';
import { SecondaryMotion } from './SecondaryMotion.js';
import { facialLayer } from './FacialAnimation.js';
import { STATES } from './states.js';
import { transitionExpression } from '../character/expression.js';
import { solveArm } from './JointController.js';
import { openDoor, closeDoor, pickUp, aimTorch } from './InteractionAnimation.js';

const { clamp, damp } = THREE.MathUtils;
/** Gaya per karakter: intensitas gerak, porsi ayunan lengan, pose lengan saat diam. */
export const STYLES = {
  ari: { intensity: 1, armL: 1, armR: 0.45, rest: { RightUpperArm: [-0.12, 0, -0.05], RightForearm: [-0.35, 0, 0] }, seed: 11 },
  lina: { intensity: 0.9, armL: 0.3, armR: 0.9, rest: { LeftUpperArm: [-0.2, 0, 0.05], LeftForearm: [-0.95, 0, 0] }, seed: 23 },
  attendant: { intensity: 0.6, armL: 0.6, armR: 0.6, rest: {}, seed: 41 },
};

export const ACTIONS = {
  ari: ['idle', 'jalan', 'lari', 'berhenti', 'kiri', 'kanan', 'melihat sekitar', 'angkat senter', 'buka pintu', 'tutup pintu', 'ambil benda', 'kaget', 'takut', 'gemetar ringan', 'gemetar sedang', 'gemetar kuat', 'berpikir', 'pulih'],
  lina: ['idle', 'jalan', 'lari', 'berhenti', 'kiri', 'kanan', 'melihat sekitar', 'mencatat', 'menunjuk', 'angkat senter', 'buka pintu', 'tutup pintu', 'ambil benda', 'kaget', 'takut', 'gemetar ringan', 'gemetar sedang', 'gemetar kuat', 'berpikir', 'menoleh ke Ari', 'pulih'],
  attendant: ['idle', 'jalan pelan', 'jalan', 'lari', 'berhenti', 'kiri', 'kanan', 'melihat sekitar', 'menoleh kamera', 'menatap Ari', 'gestur', 'angkat senter', 'buka pintu', 'tutup pintu', 'ambil benda', 'kaget', 'takut', 'gemetar sedang', 'berpikir', 'pulih', 'masuk', 'menghilang'],
};

// nama tombol -> [state, argumen]
const COMMANDS = {
  idle: ['Idle'], 'melihat sekitar': ['LookingAround'], kaget: ['Surprise'], takut: ['Fear'], berpikir: ['Thinking'], pulih: ['Recovering'],
  'gemetar ringan': ['Trembling', { level: 'ringan' }], 'gemetar sedang': ['Trembling', { level: 'sedang' }], 'gemetar kuat': ['Trembling', { level: 'kuat' }],
  mencatat: ['Interacting', { kind: 'write' }], menunjuk: ['Interacting', { kind: 'point' }], gestur: ['Interacting', { kind: 'gesture' }],
  'angkat senter': ['Reaching', { kind: 'torch' }], 'buka pintu': ['OpeningDoor'], 'ambil benda': ['Reaching', { kind: 'pick' }],
  'tutup pintu': ['ClosingDoor'], 'menoleh ke Ari': ['Idle'], 'menatap Ari': ['Idle'], 'menoleh kamera': ['Idle'],
};
const GAIT = { jalan: 'walk', 'jalan pelan': 'slow', lari: 'run' };

export class AnimationController {
  constructor(ch) {
    this.ch = ch;
    this.style = STYLES[ch.name];
    this.joints = new JointController(ch.rig);
    this.loco = new Locomotion(ch.object, ch.metrics);
    this.tremble = new Tremble(this.style.seed);
    this.secondary = new SecondaryMotion(ch.accessory);
    this.speedScale = 1; this.paused = false;
    this.reset();
  }
  get heading() { return this.loco.heading; }
  set heading(v) { this.loco.heading = v; }
  get path() { return this.loco.target; }
  set path(v) { if (!v) this.loco.stop(); }

  reset() {
    this.cancel();
    this.drop();
    this.hand = { point: new THREE.Vector3(), w: 0, grip: 0, twist: 0 };
    this.body = { crouch: 0, lean: 0 };
    this.cur = { crouch: 0, lean: 0 };
    this.state = 'Idle'; this.args = {}; this.t = 0; this.clock = this.style.seed % 5; this.action = 'idle';
    this.bodyW = 1; this.armsW = 1;
    this.base = new Pose(this.ch.metrics); this.from = null; this.fade = 0; this.fadeTime = 0; this.lookTarget = null; this.neckYaw = 0;
    this.loco.reset(); this.tremble.stop(); this.secondary.reset();
    transitionExpression(this.ch, 'netral', 0);
  }

  // ---------- interaksi ----------
  /** Jalankan interaksi (generator); menggantikan interaksi yang sedang berjalan. */
  perform(state, task) {
    this.cancel();
    this.play(state, {}, { force: true });
    this.task = task;
    task.next();
  }
  openDoor(door, opts) { this.action = 'buka pintu'; this.perform('OpeningDoor', openDoor(this, door, opts)); }
  closeDoor(door) { this.action = 'tutup pintu'; this.perform('ClosingDoor', closeDoor(this, door)); }
  pickUp(item) { this.action = 'ambil benda'; this.perform('Reaching', pickUp(this, item)); }
  aimTorch(target) { this.action = 'angkat senter'; this.perform('Reaching', aimTorch(this, target)); }
  /** Interupsi: tangan dan badan dilepas dengan halus. */
  cancel() {
    this.task = null; this.releasing = true; this.aim = null; this.torchRaised = false; this.handsFree = false;
    if (this.body) this.body.crouch = this.body.lean = 0;
    const torch = this.ch.props.torch;
    if (torch?.userData.borrowed) torch.visible = false;
  }
  look(point) { this.lookTarget = point ? (this.lookTarget ?? new THREE.Vector3()).copy(point) : null; }
  attach(item) {
    this.held = item; this.heldFrom = { parent: item.parent, position: item.position.clone(), quaternion: item.quaternion.clone(), scale: item.scale.clone() };
    this.ch.object.updateMatrixWorld(true);
    this.ch.rig.RightHand.attach(item);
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
    rig.RightUpperArm.quaternion.slerp(q.setFromEuler(new THREE.Euler(...s.upper)), h.w);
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
  /** Ulang aksi terakhir dari awal. */
  replay() { const a = this.action; this.play('Idle', {}, { force: true, fade: 0.15 }); this.set(a); }
  /** Jalan menuju titik (x,z). */
  walkTo(x, z, action = 'jalan') { this.cancel(); this.action = action; this.loco.go(GAIT[action] ?? 'walk', { x, z }); this.play(action === 'lari' ? 'Running' : 'Walking', {}, { force: true }); }

  update(rawDt) {
    const dt = this.paused ? 0 : Math.min(0.1, rawDt * this.speedScale);
    const c = this.ch, o = c.object, loco = this.loco;
    this.t += dt; this.clock += dt;
    if (this.task && dt > 0 && this.task.next(dt).done) { this.task = null; this.releasing = true; this.handsFree = false; this.action = 'idle'; if (this.state !== 'HoldingObject') this.play('Idle', {}, { force: true }); }
    loco.update(dt);
    if ((this.state === 'Walking' || this.state === 'Running') && !loco.moving) { this.action = 'idle'; this.play('Stopping', { run: this.state === 'Running' }, { force: true }); }
    let def = STATES[this.state];
    if (def.duration && !this.task && this.t >= def.duration) { this.action = 'idle'; this.play(def.next ?? 'Idle', {}, { force: true }); def = STATES[this.state]; }

    const k = this.style.intensity, t = this.clock;
    const pose = new Pose(this.ch.metrics);
    for (const [n, r] of Object.entries(this.style.rest)) pose.add(n, ...r);
    pose.add('LeftUpperArm', 0, 0, 0.05 + Math.sin(t * 1.8) * 0.012).add('RightUpperArm', 0, 0, -0.05 - Math.sin(t * 1.8) * 0.012);
    pose.add('Chest', Math.sin(t * 1.8) * 0.012 * k); // napas
    for (const s of ['Left', 'Right']) pose.move(s + 'Shoulder', 0, Math.sin(t * 1.8) * 0.025, 0);
    pose.add('Head', Math.sin(t * 0.9) * 0.012, 0, Math.sin(t * 0.6) * 0.014);
    if (!loco.busy) pose.move('Hips', Math.sin(t * 0.55) * 0.05 * k, -0.02, 0); // pindah tumpuan
    if (!this.task) def.pose?.(this, pose, this.t, dt);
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
    const x = facialLayer(c, pose, dt, lookYaw, { body: this.bodyW, arms: this.armsW });
    if (free && x.chin > 0.01) def.chin(this, pose, x.chin);
    if (x.shake > 0.05 && !this.tremble.params) this.tremble.start('kuat', { fromFace: true });
    else if (x.shake <= 0.05 && this.tremble.params?.fromFace) this.tremble.stop(true);
    this.tremble.apply(pose, dt, k);
    this.secondary.apply(pose, dt, loco);
    for (const key of ['crouch', 'lean']) this.cur[key] = damp(this.cur[key], this.body[key], 14, dt);
    const { crouch, lean } = this.cur;
    pose.add('Spine', 0.95 * crouch + lean).add('Neck', -0.35 * crouch).move('Hips', 0, -1.2 * crouch, -0.3 * crouch);
    loco.solveFeet(pose, dt);
    this.joints.apply(pose);
    this.solveHand(dt);

    const thinking = this.state === 'Thinking' || (free && x.chin > 0.5);
    if (c.props.pen) c.props.pen.visible = !thinking && !this.handsFree && !this.torchRaised && !this.held;
    const torch = c.props.torch;
    if (torch && !torch.userData.borrowed) torch.visible = !thinking && !this.handsFree && !this.held;
    if (torch?.visible) this.orientTorch(torch);
  }
}
