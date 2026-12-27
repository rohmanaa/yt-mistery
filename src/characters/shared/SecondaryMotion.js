// Gerak sekunder: pegas teredam untuk ransel/tas, susulan kepala, dan tangan yang "mendarat".
class Spring {
  constructor(stiffness, damping) { this.k = stiffness; this.c = damping; this.x = 0; this.v = 0; }
  step(target, dt) {
    for (let left = dt; left > 1e-6; left -= 1 / 120) {
      const h = Math.min(left, 1 / 120);
      this.v += ((target - this.x) * this.k - this.v * this.c) * h;
      this.x += this.v * h;
    }
    return this.x;
  }
  reset(x = 0) { this.x = x; this.v = 0; }
}
const clamp = (v, m) => Math.max(-m, Math.min(m, v));

export class SecondaryMotion {
  constructor(accessory) {
    this.accessory = accessory;
    this.pack = new Spring(90, 8); this.head = new Spring(140, 13);
    this.hands = [new Spring(160, 12), new Spring(160, 12)];
    this.hairYaw = new Spring(70, 9); this.hairBack = new Spring(60, 7);
    this.reset();
  }
  reset() { this.prev = null; [this.pack, this.head, this.hairYaw, this.hairBack, ...this.hands].forEach((s) => s.reset());
    this.hair?.rotation.set(0, 0, 0); if (this.accessory) this.accessory.rotation.set(0, 0, 0); }
  apply(pose, dt, loco) {
    if (dt <= 0) return this.write(pose);
    const hipY = loco.hipY, lean = (pose.r.Spine?.[0] ?? 0) + (pose.r.Chest?.[0] ?? 0);
    const arms = ['Left', 'Right'].map((s) => pose.r[s + 'UpperArm']?.[0] ?? 0);
    const p = this.prev ?? { hipY, lean, arms, vy: 0 };
    const vy = (hipY - p.hipY) / dt;
    this.pack.step(clamp(-(vy - p.vy) * 0.004 + loco.speed * 0.045 + loco.run * 0.1 * Math.sin(loco.phase * Math.PI * 4), 0.32), dt);
    this.head.step(lean, dt);
    this.hands.forEach((s, i) => s.step(arms[i], dt));
    this.out = { head: clamp((this.head.x - lean) * 0.5, 0.12), hands: this.hands.map((s, i) => clamp((s.x - arms[i]) * 0.6, 0.35)) };
    this.prev = { hipY, lean, arms, vy };
    this.write(pose, loco);
    if (this.hair) { // ujung rambut tertinggal dari kepala; dibatasi agar tidak menembus bahu
      const yaw = (pose.r.Neck?.[1] ?? 0) + (pose.r.Head?.[1] ?? 0) + (pose.r.Chest?.[1] ?? 0);
      const lag = clamp(this.hairYaw.step(yaw, dt) - yaw, 0.22);
      const back = this.hairBack.step((loco.run ?? 0) * 0.16 + loco.speed * 0.025, dt);
      const bounce = this.pack.x * 0.3;
      this.hair.rotation.set(Math.max(-0.02, Math.min(0.42, back + bounce + Math.abs(lag) * 0.25)), lag, lag * 0.45);
    }
  }
  write(pose, loco) {
    if (!this.out) return;
    pose.add('Head', this.out.head);
    pose.add('LeftHand', this.out.hands[0]); pose.add('RightHand', this.out.hands[1]);
    if (this.accessory && loco) {
      const satchel = this.accessory.name === 'Satchel';
      this.accessory.rotation.x = satchel ? this.pack.x * 0.8 : this.pack.x * 0.55;
      this.accessory.rotation.z = satchel ? Math.abs(Math.sin(loco.phase * Math.PI * 2)) * 0.1 * Math.min(1, loco.speed) : 0;
    }
  }
}
