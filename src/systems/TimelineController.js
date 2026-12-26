// Timeline Controller: daftar cue {at, run}. Dipakai untuk tes kamera; adegan episode menyusul.
export class Timeline {
  constructor() { this.cues = null; }
  play(cues, length, onEnd) { this.cues = [...cues].sort((a, b) => a.at - b.at); this.length = length; this.t = 0; this.i = 0; this.onEnd = onEnd; }
  stop() { this.cues = null; }
  update(dt) {
    if (!this.cues) return;
    this.t += dt;
    while (this.cues && this.i < this.cues.length && this.cues[this.i].at <= this.t) this.cues[this.i++].run();
    if (this.cues && this.t >= this.length) { const end = this.onEnd; this.cues = null; end?.(); }
  }
}
