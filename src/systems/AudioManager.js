// Audio Manager. Semua opsional: isi `audio` di episode.config.js (mis. 'public/assets/audio/vo.mp3').
// Tanpa file, hujan dan langkah kaki disintesis dengan WebAudio.
export const AUDIO_FILES = { voiceover: '', ambience: '', rain: '', footstep: '', door: '', interact: '', senseTone: '', senseWhisper: '', senseLow: '' };

export class AudioManager {
  constructor({ rain = {}, files = {}, sense = {} } = {}) { this.senseOn = { tone: true, whisper: true, low: true, ...sense }; this.rain = rain; this.files = { ...AUDIO_FILES, ...files }; this.on = false; this.players = {}; this.step = 0; }
  toggle() {
    this.on = !this.on;
    if (!this.ctx) {
      this.ctx = new AudioContext();
      const len = this.ctx.sampleRate * 2;
      this.noise = this.ctx.createBuffer(1, len, this.ctx.sampleRate);
      const d = this.noise.getChannelData(0);
      for (let i = 0; i < len; i++) d[i] = Math.random() * 2 - 1;
      this.rainGain = this.ctx.createGain(); this.rainGain.gain.value = 0;
      const src = this.ctx.createBufferSource(), f = this.ctx.createBiquadFilter();
      src.buffer = this.noise; src.loop = true; f.type = 'lowpass'; f.frequency.value = 2200;
      src.connect(f).connect(this.rainGain).connect(this.ctx.destination); src.start();
    }
    this.ctx.resume();
    if (!this.on) Object.values(this.players).forEach((p) => p.pause());
    this.scene(this.current);
    return this.on;
  }
  play(name, loop = false) {
    if (!this.on || !this.files[name]) return false;
    const p = (this.players[name] ||= new Audio(this.files[name]));
    p.loop = loop; if (!loop) p.currentTime = 0;
    p.play().catch(() => {});
    return true;
  }
  scene(id) {
    this.current = id;
    if (!this.ctx) return;
    const rain = this.rain[id] ?? 0;
    const file = this.play('rain', true);
    this.rainGain.gain.setTargetAtTime(this.on && !file ? rain : 0, this.ctx.currentTime, 0.3);
    this.play('ambience', true);
  }
  /** Lapisan indra keenam. level 0..1; tiap lapisan bisa dimatikan atau diganti file. */
  sense(level) {
    if (!this.ctx) return;
    const k = this.on ? level : 0;
    if (!this.layers) {
      if (k <= 0) return;
      const c = this.ctx, gain = () => { const g = c.createGain(); g.gain.value = 0; g.connect(c.destination); return g; };
      const osc = (hz) => { const o = c.createOscillator(), g = gain(); o.frequency.value = hz; o.connect(g); o.start(); return g; };
      const whisper = gain(), src = c.createBufferSource(), f = c.createBiquadFilter();
      src.buffer = this.noise; src.loop = true; f.type = 'bandpass'; f.frequency.value = 1800; f.Q.value = 6; src.connect(f).connect(whisper); src.start();
      this.layers = { tone: osc(233), low: osc(52), whisper, filter: f };
    }
    const t = this.ctx.currentTime;
    for (const [name, file, volume] of [['tone', 'senseTone', 0.035], ['low', 'senseLow', 0.12], ['whisper', 'senseWhisper', k > 0.3 ? 0.09 * Math.max(0, Math.sin(t * 3.1) * Math.sin(t * 1.3)) : 0]]) {
      const on = this.senseOn[name] && k > 0.01;
      let custom = false;
      if (this.files[file]) {
        const p = (this.players[file] ||= new Audio(this.files[file]));
        p.loop = true; p.volume = Math.min(1, k);
        if (on) { custom = true; if (p.paused) p.play().catch(() => {}); } else p.pause();
      }
      this.layers[name].gain.setTargetAtTime(on && !custom ? volume * k : 0, t, 0.25);
    }
    this.layers.filter.frequency.setTargetAtTime(1500 + 600 * Math.sin(t * 2.3), t, 0.1);
  }
  /** Tiga ketukan rendah. */
  knock() {
    if (!this.on || !this.ctx) return;
    for (let i = 0; i < 3; i++) {
      const o = this.ctx.createOscillator(), g = this.ctx.createGain(), t = this.ctx.currentTime + i * 0.8;
      o.frequency.setValueAtTime(110, t); o.frequency.exponentialRampToValueAtTime(45, t + 0.15);
      g.gain.setValueAtTime(0.5, t); g.gain.exponentialRampToValueAtTime(0.001, t + 0.22);
      o.connect(g).connect(this.ctx.destination); o.start(t); o.stop(t + 0.25);
    }
  }
  footsteps(dt, walking) {
    if (!this.on || !walking) return;
    if ((this.step -= dt) > 0) return;
    this.step = 0.48;
    if (this.play('footstep')) return;
    const s = this.ctx.createBufferSource(), g = this.ctx.createGain(), f = this.ctx.createBiquadFilter(), t = this.ctx.currentTime;
    s.buffer = this.noise; f.type = 'lowpass'; f.frequency.value = 500;
    g.gain.setValueAtTime(0.35, t); g.gain.exponentialRampToValueAtTime(0.001, t + 0.1);
    s.connect(f).connect(g).connect(this.ctx.destination); s.start(t, Math.random()); s.stop(t + 0.12);
  }
}
