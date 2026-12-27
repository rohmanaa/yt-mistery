// Warna iris. Deklaratif: tiap frame kembali meminta NORMAL, lalu state aktif boleh meminta warna lain.
// Jadi interupsi apa pun (kaget, jalan, reset) otomatis mengembalikan warna asli secara bertahap.
// Hanya warna material iris yang berubah: bentuk mata, pupil, dan kilau tidak disentuh.
import * as THREE from 'three';

export class EyeController {
  constructor(material, profile) {
    this.material = material;
    this.base = material.color.clone();
    this.colors = Object.fromEntries(Object.entries(profile.states).map(([k, v]) => [k, new THREE.Color(v)]));
    this.duration = profile.duration; this.intensity = profile.intensity; this.glow = profile.emissive;
    this.tint = new THREE.Color();
    this.reset();
  }
  reset() { this.wanted = this.mode = 'normal'; this.level = 0; this.tint.copy(this.base); this.apply(); }
  begin() { this.wanted = 'normal'; }
  request(mode) { if (this.colors[mode]) this.wanted = mode; }
  update(dt) {
    if (dt <= 0) return this.apply(); // jeda: tahan warna, tetap tanggapi intensitas
    const step = dt / Math.max(0.05, this.duration);
    if (this.wanted === 'normal') {
      this.level = Math.max(0, this.level - step);
      if (this.level === 0) { this.mode = 'normal'; this.tint.copy(this.base); }
    } else {
      this.mode = this.wanted;
      this.level = Math.min(1, this.level + step);
      this.tint.lerp(this.colors[this.mode], Math.min(1, step * 4)); // cyan <-> merah juga bertahap
    }
    this.apply();
  }
  apply() {
    const k = this.level * this.level * (3 - 2 * this.level) * this.intensity;
    this.material.color.copy(this.base).lerp(this.tint, k);
    this.material.emissive.copy(this.tint).multiplyScalar(k * this.glow);
  }
}
