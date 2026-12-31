// Dinamika wajah tambahan: pupil mengecil, mata/alis/mulut gemetar. Lapisan PASIF.
// Wajib dipanggil SETELAH AnimationController.update() pada frame yang sama, karena updateExpression
// mengatur ulang posisi alis dan skala pupil setiap frame. Tidak mengubah geometri, rig, atau engine ekspresi.
import { scaleLevel } from './emotionVfx.js';

const clamp01 = (v) => Math.min(1, Math.max(0, v));
const ZERO = { tremble: 0, shrink: 0, brow: 0, mouth: 0 };

/** Kekuatan tiap dinamika (0..1) dari daftar emosi. Tingkat dibaca setelah penyesuaian kepribadian. */
export function dynamicsFor(requests = [], { mode = 'expressive', character = null } = {}) {
  const d = { ...ZERO };
  const up = (k, v) => { d[k] = Math.max(d[k], v); };
  for (const { emotion, level } of requests) {
    const n = scaleLevel(emotion, level, character);
    if (emotion === 'fear') {
      up('tremble', n >= 4 ? (n - 3) / 4 : 0);
      up('shrink', n >= 5 ? (n - 4) / 3 : 0);
      up('brow', n >= 6 ? 0.6 : 0);
      up('mouth', n >= 6 ? (n - 5) / 2 : 0);
    } else if (emotion === 'surprise') {
      up('shrink', n >= 4 ? 0.6 : 0);
      up('brow', n >= 6 ? 0.4 : 0);
    } else if (emotion === 'anger') {
      up('mouth', n >= 6 ? 0.15 : 0);
    }
  }
  if (mode === 'horror') { // horor: pupil lebih menyusut, gemetar dibuat lebih halus
    d.shrink = clamp01(d.shrink * 1.2);
    d.tremble *= 0.6;
  }
  for (const k of Object.keys(d)) d[k] = clamp01(d[k]);
  return d;
}

export class FacialDynamics {
  constructor(ch) {
    const face = ch?.face;
    if (!face?.eyes?.length || !face.brows?.length || !face.pupils?.length) throw new Error('FacialDynamics: wajah tidak lengkap');
    this.face = face;
    this.enabled = true;
    this.d = { ...ZERO };
    this.t = 0;
    this.eyeLast = face.eyes.map(() => ({ x: 0, y: 0 }));   // offset mata yang sedang diterapkan
    this.disposed = false;
  }

  show(requests = [], opts = {}) { this.d = dynamicsFor(requests, opts); return this; }

  setEnabled(on) { this.enabled = !!on; if (!this.enabled) this._restoreEyes(); }

  update(dt) {
    if (this.disposed) return;
    this.t += dt;
    const d = this.enabled ? this.d : ZERO;
    const jit = (k) => 0.5 * Math.sin(this.t * 37 + k * 1.3) + 0.5 * Math.sin(this.t * 23 + k * 2.1);
    // mata: posisi grup mata tidak diatur updateExpression, jadi offset diterapkan sebagai selisih
    this.face.eyes.forEach((eye, i) => {
      const last = this.eyeLast[i];
      const ox = jit(i) * d.tremble * 0.035, oy = jit(i + 5) * d.tremble * 0.025;
      eye.position.x += ox - last.x; eye.position.y += oy - last.y;
      last.x = ox; last.y = oy;
    });
    // alis: updateExpression mengatur ulang posisi tiap frame, jadi cukup ditambahkan
    this.face.brows.forEach((b, i) => { b.position.y += jit(i + 9) * d.brow * 0.05; });
    // pupil: skala Y diatur ulang tiap frame oleh updateExpression, skala X tidak
    const k = 1 - 0.5 * d.shrink;
    for (const p of this.face.pupils) { p.scale.x = k; p.scale.y *= k; }
    // mulut: skala visibel diatur ulang tiap frame oleh updateExpression
    for (const m of Object.values(this.face.mouths)) {
      if (!m.visible) continue;
      const j = 1 + jit(3) * d.mouth * 0.06;
      m.scale.x *= j; m.scale.y *= j;
    }
  }

  _restoreEyes() {
    this.face.eyes.forEach((eye, i) => {
      const last = this.eyeLast[i];
      eye.position.x -= last.x; eye.position.y -= last.y; last.x = 0; last.y = 0;
    });
  }

  /** Kembalikan mata ke posisi semula dan hentikan lapisan. Setelah itu update() tidak melakukan apa-apa. */
  dispose() {
    if (this.disposed) return;
    this._restoreEyes();
    for (const p of this.face.pupils) p.scale.x = 1;
    this.disposed = true;
  }
}
