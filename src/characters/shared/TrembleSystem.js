// Gemetar emosional: osilasi berlapis + noise halus ber-seed. Deterministik, tanpa acak per frame.
import { rng } from '../../../engine/core/assets.js';

export const TREMBLE_LEVELS = {
  ringan: { TrembleIntensity: 0.3, TrembleFrequency: 6.5, TrembleDuration: Infinity, TrembleDecay: 0, TrembleRandomness: 0.25 },
  sedang: { TrembleIntensity: 0.6, TrembleFrequency: 8.5, TrembleDuration: Infinity, TrembleDecay: 0, TrembleRandomness: 0.35 },
  kuat: { TrembleIntensity: 1, TrembleFrequency: 10, TrembleDuration: Infinity, TrembleDecay: 0, TrembleRandomness: 0.45 },
};

export class Tremble {
  constructor(seed = 7) {
    const r = rng(seed);
    this.phase = Array.from({ length: 16 }, () => r() * Math.PI * 2);
    this.table = Array.from({ length: 64 }, () => r() * 2 - 1);
    this.stop();
  }
  start(level = 'sedang', overrides = {}) {
    const params = { ...TREMBLE_LEVELS[level], ...overrides };
    if (this.params) this.params = params; else { this.params = params; this.t = 0; this.gain = 0; }
    this.releasing = false;
  }
  stop(soft = false) { if (soft) this.releasing = true; else { this.params = null; this.t = 0; this.gain = 0; } }
  noise(x) { const i = Math.floor(x), k = x - i, s = k * k * (3 - 2 * k), n = this.table.length; return this.table[((i % n) + n) % n] * (1 - s) + this.table[(((i + 1) % n) + n) % n] * s; }
  wave(ch, rate = 1) {
    const p = this.params, t = this.t * p.TrembleFrequency * rate;
    return Math.sin(t * Math.PI * 2 + this.phase[ch]) * (1 - p.TrembleRandomness) + this.noise(t * 2 + ch * 7.3) * p.TrembleRandomness;
  }
  apply(pose, dt, scale = 1) {
    const p = this.params;
    if (!p) return 0;
    this.t += dt;
    this.gain = Math.max(0, Math.min(1, this.gain + (this.releasing ? -dt / 0.6 : dt / 0.25)));
    const k = p.TrembleIntensity * Math.exp(-p.TrembleDecay * this.t) * this.gain * scale;
    if (this.t >= p.TrembleDuration || (this.releasing && this.gain === 0)) { this.stop(); return 0; }
    pose.add('Head', this.wave(0) * 0.022 * k, this.wave(1, 0.8) * 0.035 * k, this.wave(2) * 0.018 * k);
    for (const [side, s, c] of [['Left', 1, 3], ['Right', -1, 8]]) {
      pose.move(side + 'Shoulder', 0, this.wave(c, 1.1) * 0.035 * k, 0);
      pose.add(side + 'UpperArm', this.wave(c + 1) * 0.025 * k, 0, -s * 0.05 * k); // lengan tegang merapat
      pose.add(side + 'Forearm', -0.18 * k + this.wave(c + 2) * 0.05 * k);
      pose.add(side + 'Hand', this.wave(c + 3, 1.15) * 0.16 * k, 0, this.wave(c + 4, 0.9) * 0.09 * k);
    }
    pose.add('Chest', Math.sin(this.t * 2 * Math.PI * (1 + p.TrembleIntensity)) * 0.025 * k, this.wave(13, 0.7) * 0.014 * k, 0); // napas
    pose.move('Hips', this.wave(14, 0.45) * 0.035 * k, -(0.07 + Math.abs(this.wave(15, 0.35)) * 0.1) * k, 0); // lutut goyah
    return k;
  }
}
