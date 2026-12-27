// Audio Manager. Semua opsional: isi `audio` di episode.config.js (mis. 'public/assets/audio/vo.mp3').
// Tanpa file, hujan dan langkah kaki disintesis dengan WebAudio.
export const AUDIO_FILES = { voiceover: '', ambience: '', rain: '', footstep: '', door: '', interact: '', senseTone: '', senseWhisper: '', senseLow: '' };

/** Posisi sumber ketukan: daun pintu 404. */
export const KNOCK_SOURCE = [0, 2.2, -19.7];

/** Keras (jarak) dan arah (kiri/kanan kamera) untuk bunyi di `from`. Tanpa kamera: tengah, penuh. */
export function placeSound(camera, from) {
  if (!camera) return { gain: 1, pan: 0 };
  const e = camera.matrixWorld.elements, d = [from[0] - camera.position.x, from[1] - camera.position.y, from[2] - camera.position.z];
  const far = Math.hypot(...d) || 1, right = (d[0] * e[0] + d[1] * e[1] + d[2] * e[2]) / far;
  return { gain: Math.min(1, Math.max(0.45, 5 / far)), pan: Math.max(-0.6, Math.min(0.6, right * 0.6)) };
}

export class AudioManager {
  constructor({ rain = {}, files = {}, ambience = {}, voice = {}, sense = {} } = {}) { this.ambience = ambience; this.voices = voice; this.senseOn = { tone: true, whisper: true, low: true, ...sense }; this.rain = rain; this.files = { ...AUDIO_FILES, ...files }; this.on = false; this.players = {}; this.step = 0; }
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
  /** Jeda: seluruh konteks audio dan file yang berputar berhenti di tempat. */
  pause(on) {
    if (!this.ctx) return;
    if (on) { this.ctx.suspend(); this.held = Object.values(this.players).filter((p) => !p.paused); this.held.forEach((p) => p.pause()); }
    else { this.ctx.resume(); if (this.on) this.held?.forEach((p) => p.play().catch(() => {})); this.held = null; }
  }
  /** Suara dialog. Tanpa file, baris tetap tampil sebagai subtitle. */
  voice(id) {
    if (!this.on || !this.voices[id]) return false;
    const p = (this.players[`voice:${id}`] ||= new Audio(this.voices[id]));
    p.currentTime = 0;
    p.play().catch(() => {});
    return true;
  }
  /** Batalkan bunyi sekali yang sudah dijadwalkan (ketukan) saat ulang, seek, atau berhenti. */
  cancel() {
    this.shots?.forEach((n) => n.disconnect());
    for (const [key, p] of Object.entries(this.players)) if (key.startsWith('voice:')) p.pause();
    this.held = this.held?.filter((p) => !p.paused);
    this.shots = [];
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
    // ambience per lokasi dari folder episode
    for (const [key, p] of Object.entries(this.players)) if (key.startsWith('room:') && key !== `room:${id}`) p.pause();
    if (this.on && this.ambience[id]) {
      const p = (this.players[`room:${id}`] ||= new Audio(this.ambience[id]));
      p.loop = true; p.play().catch(() => {});
    }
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
  /** Tiga ketukan di balik pintu. `listener` (kamera) menentukan keras dan arah suara terhadap `from`. */
  knock(listener, from = KNOCK_SOURCE) {
    if (!this.on || !this.ctx) return;
    const c = this.ctx, { gain: near, pan } = placeSound(listener, from);
    // pintu kayu tebal meredam nada tinggi; gema lorong menyatukan ketukan dengan ruangnya
    const bus = c.createGain(), door = c.createBiquadFilter(), side = c.createStereoPanner(), wet = c.createGain();
    (this.shots ||= []).push(bus, wet);
    bus.gain.value = near; door.type = 'lowpass'; door.frequency.value = 1100; door.Q.value = 0.5; side.pan.value = pan; wet.gain.value = 0.55;
    bus.connect(door).connect(side).connect(c.destination);
    door.connect(this.corridor()).connect(wet).connect(c.destination);
    for (let i = 0; i < 3; i++) {
      const t = c.currentTime + i * 0.8, force = [1, 0.9, 1.08][i]; // tempo tetap, tenaga sedikit berbeda
      // [frekuensi, puncak, lama]: badan pintu lalu dua mode kayu
      for (const [hz, peak, len] of [[105, 0.34, 0.24], [196, 0.34, 0.15], [327, 0.22, 0.1]]) {
        const o = c.createOscillator(), g = c.createGain();
        o.frequency.setValueAtTime(hz * 1.15, t); o.frequency.exponentialRampToValueAtTime(hz * 0.85, t + len);
        g.gain.setValueAtTime(0.001, t); g.gain.exponentialRampToValueAtTime(peak * force, t + 0.004); g.gain.exponentialRampToValueAtTime(0.001, t + len);
        o.connect(g).connect(bus); o.start(t); o.stop(t + len + 0.02);
      }
      // benturan buku jari: derau pendek
      const n = c.createBufferSource(), f = c.createBiquadFilter(), g = c.createGain();
      n.buffer = this.noise; f.type = 'bandpass'; f.frequency.value = 700; f.Q.value = 0.9;
      g.gain.setValueAtTime(1.1 * force, t); g.gain.exponentialRampToValueAtTime(0.001, t + 0.035);
      n.connect(f).connect(g).connect(bus); n.start(t, i * 0.37); n.stop(t + 0.05);
    }
  }
  /** Respons ruang lorong sempit, dibuat sekali: derau meluruh yang makin redup. */
  corridor() {
    if (this.hall) return this.hall;
    const c = this.ctx, rate = c.sampleRate, buffer = c.createBuffer(2, Math.round(rate * 1.1), rate);
    let seed = 41;
    for (let ch = 0; ch < 2; ch++) {
      const d = buffer.getChannelData(ch);
      let low = 0;
      for (let i = Math.round(rate * (0.014 + ch * 0.004)); i < d.length; i++) {
        low += ((((seed = (seed * 16807) % 2147483647) / 2147483647) * 2 - 1) - low) * 0.18;
        d[i] = low * Math.exp(-i / (rate * 0.24));
      }
    }
    this.hall = c.createConvolver(); this.hall.buffer = buffer;
    return this.hall;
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
