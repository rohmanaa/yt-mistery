// Pengendali animasi terpusat: state, prioritas, transisi, interupsi, kecepatan, jeda/reset/ulang.
// Urutan per frame: lokomosi -> pose state (crossfade) -> ekspresi -> gemetar -> sekunder -> IK kaki -> terapkan.
import * as THREE from 'three';
import { JointController, Pose } from './JointController.js';
import { Locomotion } from './LocomotionSystem.js';
import { Tremble } from './TrembleSystem.js';
import { SecondaryMotion } from './SecondaryMotion.js';
import { facialLayer } from './FacialAnimation.js';
import { STATES } from './states.js';
import { transitionExpression } from '../expression.js';

const { clamp, damp } = THREE.MathUtils;
/** Gaya per karakter: intensitas gerak, porsi ayunan lengan, pose lengan saat diam. */
export const STYLES = {
  ari: { intensity: 1, armL: 1, armR: 0.45, rest: { RightUpperArm: [-0.12, 0, -0.05], RightForearm: [-0.35, 0, 0] }, seed: 11 },
  lina: { intensity: 0.9, armL: 0.3, armR: 0.9, rest: { LeftUpperArm: [-0.2, 0, 0.05], LeftForearm: [-0.95, 0, 0] }, seed: 23 },
  attendant: { intensity: 0.6, armL: 0.6, armR: 0.6, rest: {}, seed: 41 },
};

export const ACTIONS = {
  ari: ['idle', 'jalan', 'lari', 'berhenti', 'kiri', 'kanan', 'melihat sekitar', 'angkat senter', 'buka pintu', 'ambil benda', 'kaget', 'takut', 'gemetar ringan', 'gemetar sedang', 'gemetar kuat', 'berpikir', 'pulih'],
  lina: ['idle', 'jalan', 'lari', 'berhenti', 'kiri', 'kanan', 'melihat sekitar', 'mencatat', 'menunjuk', 'angkat senter', 'buka pintu', 'ambil benda', 'kaget', 'takut', 'gemetar ringan', 'gemetar sedang', 'gemetar kuat', 'berpikir', 'menoleh ke Ari', 'pulih'],
  attendant: ['idle', 'jalan pelan', 'jalan', 'lari', 'berhenti', 'kiri', 'kanan', 'melihat sekitar', 'menoleh kamera', 'menatap Ari', 'gestur', 'angkat senter', 'buka pintu', 'ambil benda', 'kaget', 'takut', 'gemetar sedang', 'berpikir', 'pulih', 'masuk', 'menghilang'],
};

// nama tombol -> [state, argumen]
const COMMANDS = {
  idle: ['Idle'], 'melihat sekitar': ['LookingAround'], kaget: ['Surprise'], takut: ['Fear'], berpikir: ['Thinking'], pulih: ['Recovering'],
  'gemetar ringan': ['Trembling', { level: 'ringan' }], 'gemetar sedang': ['Trembling', { level: 'sedang' }], 'gemetar kuat': ['Trembling', { level: 'kuat' }],
  mencatat: ['Interacting', { kind: 'write' }], menunjuk: ['Interacting', { kind: 'point' }], gestur: ['Interacting', { kind: 'gesture' }],
  'angkat senter': ['Reaching', { kind: 'torch' }], 'buka pintu': ['OpeningDoor'], 'ambil benda': ['Reaching', { kind: 'pick' }],
  'menoleh ke Ari': ['Idle'], 'menatap Ari': ['Idle'], 'menoleh kamera': ['Idle'],
};
const GAIT = { jalan: 'walk', 'jalan pelan': 'slow', lari: 'run' };

export class AnimationController {
  constructor(ch) {
    this.ch = ch;
    this.style = STYLES[ch.name];
    this.joints = new JointController(ch.rig);
    this.loco = new Locomotion(ch.object);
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
    this.state = 'Idle'; this.args = {}; this.t = 0; this.clock = this.style.seed % 5; this.action = 'idle';
    this.bodyW = 1; this.armsW = 1;
    this.base = new Pose(); this.from = null; this.fade = 0; this.fadeTime = 0; this.lookTarget = null; this.neckYaw = 0;
    this.loco.reset(); this.tremble.stop(); this.secondary.reset();
    transitionExpression(this.ch, 'netral', 0);
  }

  /** Ganti state. Prioritas rendah tidak memotong aksi sekali-jalan berprioritas lebih tinggi kecuali force. */
  play(name, args = {}, { force = false, fade } = {}) {
    const next = STATES[name], cur = STATES[this.state];
    if (!next) throw new Error('state tidak dikenal: ' + name);
    if (!force && cur.duration && this.t < cur.duration && next.priority < cur.priority) return false;
    if (name === 'Trembling' && this.state === 'Trembling') { this.args = args; this.tremble.start(args.level); return true; }
    cur.exit?.(this, name);
    this.from = this.base.clone(); this.fade = fade ?? next.fade ?? 0.35; this.fadeTime = 0;
    this.state = name; this.args = args; this.t = 0;
    next.enter?.(this);
    return true;
  }
  /** Perintah dari tombol/naskah. */
  set(action) {
    this.lookTarget = null;
    if (action === 'kiri' || action === 'kanan') { this.heading += (action === 'kiri' ? 1 : -1) * Math.PI / 2; return this.play('Turning', {}, { force: true }); }
    if (action === 'berhenti') { this.loco.stop(); this.action = 'idle'; return this.play('Stopping', {}, { force: true }); }
    this.action = action;
    if (GAIT[action]) { this.loco.go(GAIT[action]); return this.play(action === 'lari' ? 'Running' : 'Walking', {}, { force: true }); }
    this.loco.stop();
    const [state, args] = COMMANDS[action] ?? COMMANDS.idle;
    return this.play(state, args, { force: true });
  }
  /** Ulang aksi terakhir dari awal. */
  replay() { const a = this.action; this.play('Idle', {}, { force: true, fade: 0.15 }); this.set(a); }
  /** Jalan menuju titik (x,z). */
  walkTo(x, z, action = 'jalan') { this.action = action; this.loco.go(GAIT[action] ?? 'walk', { x, z }); this.play(action === 'lari' ? 'Running' : 'Walking', {}, { force: true }); }

  update(rawDt) {
    const dt = this.paused ? 0 : Math.min(0.1, rawDt * this.speedScale);
    const c = this.ch, o = c.object, loco = this.loco;
    this.t += dt; this.clock += dt;
    loco.update(dt);
    if ((this.state === 'Walking' || this.state === 'Running') && !loco.moving) { this.action = 'idle'; this.play('Stopping', { run: this.state === 'Running' }, { force: true }); }
    let def = STATES[this.state];
    if (def.duration && this.t >= def.duration) { this.action = 'idle'; this.play(def.next ?? 'Idle', {}, { force: true }); def = STATES[this.state]; }

    const k = this.style.intensity, t = this.clock;
    const pose = new Pose();
    for (const [n, r] of Object.entries(this.style.rest)) pose.add(n, ...r);
    pose.add('LeftUpperArm', 0, 0, 0.05 + Math.sin(t * 1.8) * 0.012).add('RightUpperArm', 0, 0, -0.05 - Math.sin(t * 1.8) * 0.012);
    pose.add('Chest', Math.sin(t * 1.8) * 0.012 * k); // napas
    for (const s of ['Left', 'Right']) pose.move(s + 'Shoulder', 0, Math.sin(t * 1.8) * 0.025, 0);
    pose.add('Head', Math.sin(t * 0.9) * 0.012, 0, Math.sin(t * 0.6) * 0.014);
    if (!loco.busy) pose.move('Hips', Math.sin(t * 0.55) * 0.05 * k, -0.02, 0); // pindah tumpuan
    def.pose?.(this, pose, this.t, dt);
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
    loco.solveFeet(pose, dt);
    this.joints.apply(pose);

    const thinking = this.state === 'Thinking' || (free && x.chin > 0.5);
    if (c.props.pen) c.props.pen.visible = !thinking && !this.handsFree;
    if (c.props.torch) {
      c.props.torch.visible = !thinking && !this.handsFree;
      if (this.state !== 'Reaching') { // senter tetap mengarah ke depan-bawah
        const bend = ['RightUpperArm', 'RightForearm', 'RightHand'].reduce((s, n) => s + c.rig[n].rotation.x, 0);
        c.props.torch.rotation.set(-bend * 0.92, 0, 0);
      }
    }
  }
}
