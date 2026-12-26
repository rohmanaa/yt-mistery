// Animation System: tiap aksi menghasilkan pose target; sendi diinterpolasi halus.
import * as THREE from 'three';
import { updateExpression } from './expression.js';

// Arah lengan kanan dari bahu ke dagu (pose "berpikir").
const CHIN = new THREE.Euler().setFromQuaternion(new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, -1, 0), new THREE.Vector3(1.62, -0.12, 1.5).normalize()));

export const ACTIONS = {
  ari: ['idle', 'jalan', 'lari', 'kiri', 'kanan', 'melihat sekitar', 'angkat senter', 'buka pintu', 'kaget'],
  lina: ['idle', 'jalan', 'melihat sekitar', 'mencatat', 'menunjuk', 'kaget', 'menoleh ke Ari'],
  attendant: ['idle', 'jalan pelan', 'menoleh kamera', 'menatap Ari', 'gestur', 'masuk', 'menghilang'],
};

const zero = () => ({ armL: [0, 0, 0.04], armR: [0, 0, -0.04], legL: [0, 0, 0], legR: [0, 0, 0], head: [0, 0, 0], torso: [0, 0, 0], bob: 0, breath: 0 });

function pose(ch, action, t) {
  const p = zero();
  p.breath = Math.sin(t * 1.8) * 0.012;
  p.armL[2] += Math.sin(t * 1.8) * 0.015; p.armR[2] -= Math.sin(t * 1.8) * 0.015;
  if (ch.name === 'ari') p.armR[0] = -0.25;
  if (ch.name === 'lina') p.armL[0] = -0.45;
  const gait = (speed, amp) => {
    const s = Math.sin(t * speed);
    p.legL[0] = s * amp; p.legR[0] = -s * amp; p.armL[0] += -s * amp * 0.8; p.armR[0] += s * amp * (ch.name === 'ari' ? 0.35 : 0.8);
    p.bob = Math.abs(Math.cos(t * speed)) * 0.16 * amp;
  };
  switch (action) {
    case 'jalan': gait(6, 0.6); break;
    case 'jalan pelan': gait(3.4, 0.38); break;
    case 'lari': gait(10, 1.05); p.torso[0] = 0.2; break;
    case 'melihat sekitar': p.head[1] = Math.sin(t * 1.1) * 0.95; p.head[0] = Math.sin(t * 0.7) * 0.15; p.torso[1] = Math.sin(t * 1.1) * 0.15; break;
    case 'angkat senter': p.armR = [-1.5, 0, 0]; p.head[1] = Math.sin(t * 0.8) * 0.2; break;
    case 'buka pintu': { const k = (t % 3) / 3; p.armL = [-1.45 + Math.max(0, k - 0.45) * 1.4, 0, 0]; p.torso[1] = k > 0.45 ? (k - 0.45) * 0.5 : 0; break; }
    case 'kaget': { const k = Math.min(1, (t % 2.8) * 5); p.armL = [-0.9 * k, 0, 0.7 * k]; p.armR = [-0.9 * k, 0, -0.7 * k]; p.torso[0] = -0.18 * k; p.head[0] = -0.1 * k; p.legR[0] = 0.25 * k; break; }
    case 'mencatat': p.armL = [-1.15, 0.35, 0]; p.armR = [-1.05 + Math.sin(t * 9) * 0.05, -0.55 + Math.sin(t * 7) * 0.08, 0]; p.head[0] = 0.32; break;
    case 'menunjuk': p.armR = [-1.57, -0.12, 0]; p.head[1] = -0.12; break;
    case 'gestur': p.armR = [-0.9 + Math.sin(t * 2) * 0.12, 0, -0.3]; p.head[2] = Math.sin(t * 1.3) * 0.08; break;
  }
  return p;
}

const damp = THREE.MathUtils.damp;
export class Actor {
  constructor(ch) { this.ch = ch; this.action = 'idle'; this.time = Math.random() * 5; this.heading = ch.object.rotation.y; this.lookTarget = null; this.path = null; }
  set(action) {
    this.action = action; this.time = 0; this.lookTarget = null;
    if (action === 'kiri') { this.heading += Math.PI / 2; this.action = 'idle'; }
    if (action === 'kanan') { this.heading -= Math.PI / 2; this.action = 'idle'; }
  }
  /** Jalan menuju titik (x,z). Dipakai Timeline Controller. */
  walkTo(x, z, action = 'jalan', speed = 1.6) { this.path = { x, z, speed }; this.action = action; }
  update(dt) {
    const c = this.ch, o = c.object;
    this.time += dt;
    if (this.path) {
      const dx = this.path.x - o.position.x, dz = this.path.z - o.position.z, d = Math.hypot(dx, dz);
      if (d < 0.05) { this.path = null; this.action = 'idle'; }
      else { const step = Math.min(d, this.path.speed * dt); o.position.x += dx / d * step; o.position.z += dz / d * step; this.heading = Math.atan2(dx, dz); }
    }
    const diff = Math.atan2(Math.sin(this.heading - o.rotation.y), Math.cos(this.heading - o.rotation.y));
    o.rotation.y += diff * (1 - Math.exp(-7 * dt));
    const p = pose(c, this.action, this.time);
    if (this.lookTarget) {
      const t = this.lookTarget;
      const yaw = Math.atan2(t.x - o.position.x, t.z - o.position.z) - o.rotation.y;
      p.head[1] = THREE.MathUtils.clamp(Math.atan2(Math.sin(yaw), Math.cos(yaw)), -1.1, 1.1);
    }
    // bahasa tubuh ekspresi ditumpuk di atas pose aksi
    let lookYaw = null;
    if (this.lookTarget) { const y = Math.atan2(this.lookTarget.x - o.position.x, this.lookTarget.z - o.position.z) - o.rotation.y - c.head.rotation.y; lookYaw = Math.atan2(Math.sin(y), Math.cos(y)); }
    const x = updateExpression(c, dt, lookYaw);
    const still = this.action === 'idle' || this.action === 'melihat sekitar';
    const thinking = still && x.chin > 0.5;
    p.head[0] += x.hx + Math.sin(this.time * 0.9) * 0.015; p.head[1] += x.hy; p.head[2] += x.hz + Math.sin(this.time * 0.6) * 0.018;
    p.torso[0] += x.lean * (still ? 1 : 0.5);
    if (still) {
      const jitter = Math.sin(this.time * 17) * 0.12 * x.shake;
      p.armL[0] -= x.raise + jitter; p.armR[0] -= x.raise - jitter; p.armL[2] += x.spread; p.armR[2] -= x.spread;
      p.head[1] += Math.sin(this.time * 9) * 0.2 * x.shake;
      [CHIN.x, CHIN.y, CHIN.z].forEach((v, i) => { p.armR[i] += (v - p.armR[i]) * x.chin; });
    }
    for (const k of ['Left', 'Right']) c.rig[k + 'Shoulder'].position.y = 1.8 + x.sh + p.breath * 3; // bernapas tanpa menskalakan badan
    c.root.position.z = -x.back * (still ? 1 : 0);
    for (const key of ['armL', 'armR', 'legL', 'legR', 'head', 'torso']) {
      const r = c[key].rotation, v = p[key];
      r.x = damp(r.x, v[0], 12, dt); r.y = damp(r.y, v[1], 9, dt); r.z = damp(r.z, v[2], 12, dt);
    }
    c.root.position.y = damp(c.root.position.y, p.bob, 20, dt);
    for (const k of ['torch', 'pen']) if (c.props[k]) c.props[k].visible = !thinking; // tangan kosong saat berpikir
    if (c.props.torch) c.props.torch.rotation.x = -c.armR.rotation.x; // senter tetap mengarah ke depan
  }
}
