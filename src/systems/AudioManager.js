// Audio Manager. Semua opsional: isi `audio` di episode.config.js (mis. 'public/assets/audio/vo.mp3').
// Tanpa file, hujan dan langkah kaki disintesis dengan WebAudio.
export const AUDIO_FILES = { voiceover: '', ambience: '', rain: '', footstep: '', door: '', interact: '' };

export class AudioManager {
  constructor({ rain = {}, files = {} } = {}) { this.rain = rain; this.files = { ...AUDIO_FILES, ...files }; this.on = false; this.players = {}; this.step = 0; }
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
