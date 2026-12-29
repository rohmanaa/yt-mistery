import { SURFACES, WALKERS } from './footsteps.js';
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
  constructor({ rain = {}, files = {}, ambience = {}, voice = {}, sense = {}, music = {}, beds = {}, mixing = {} } = {}) { this.mixing = { duck: 0.55, attack: 0.45, release: 0.45, ...mixing }; this.tracks = music; this.beds = beds; this.faders = new Map(); this.song = [null, 0]; this.room = 1; this.ducked = 0; this.ambience = ambience; this.voices = voice; this.senseOn = { tone: true, whisper: true, low: true, ...sense }; this.rain = rain; this.files = { ...AUDIO_FILES, ...files }; this.on = false; this.players = {}; this.step = 0; }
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
    if (!this.on) { Object.values(this.players).forEach((p) => p.pause()); this.droneGain?.gain.setValueAtTime(0, this.ctx.currentTime); }
    this.scene(this.current);
    this.music(...this.song);
    return this.on;
  }
  /** Jeda: seluruh konteks audio dan file yang berputar berhenti di tempat. */
  pause(on) {
    this.halted = on;
    if (!this.ctx) return;
    if (on) { this.ctx.suspend(); this.held = Object.values(this.players).filter((p) => !p.paused); this.held.forEach((p) => p.pause()); }
    else {
      this.ctx.resume();
      if (this.on) { this.held?.forEach((p) => p.play().catch(() => {})); for (const [p, f] of this.faders) if (f.to > 0 && p.paused) p.play().catch(() => {}); }
      this.held = null;
    }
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
    for (const [key, p] of Object.entries(this.players)) if (key.startsWith('voice:') || key.startsWith('fx:')) p.pause();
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
    // ambience per lokasi dari folder episode; lokasi yang berbagi file tidak memutus loop
    const [name, volume] = this.beds[id] ?? [id, 1];
    for (const [p, f] of this.faders) if (f.kind === 'bed') f.to = 0;
    if (this.on && this.ambience[name]) {
      this.fade(`bed:${name}`, this.ambience[name], volume, 'bed');
      this.rainGain.gain.setTargetAtTime(0, this.ctx.currentTime, 0.3); // hujan sintetis tidak ditumpuk di atas file
    }
  }
  /** Putar loop menuju volume tertentu; perpindahannya diatur mix(). */
  fade(key, url, volume, kind) {
    let p = this.players[key];
    if (!p) { p = this.players[key] = new Audio(url); p.loop = true; p.volume = 0; }
    this.faders.set(p, { to: volume, kind });
    if (volume > 0 && p.paused && !this.halted) p.play().catch(() => {});
  }
  /** Musik latar. name null = hening. Diingat walau suara masih mati. */
  music(name, volume = 0.3) {
    this.song = [name, volume];
    for (const [p, f] of this.faders) if (f.kind === 'music') f.to = 0;
    if (this.on && name && this.tracks[name]) this.fade(`music:${name}`, this.tracks[name], volume, 'music');
  }
  /** Bunyi sekali dari sfx/. `seconds` memotong file panjang. */
  sfx(name, volume = 0.6, seconds) {
    if (!this.on || this.halted || !this.files[name]) return false;
    const p = (this.players[`fx:${name}`] ||= new Audio(this.files[name]));
    p.currentTime = 0; p.volume = volume; p.stopAt = seconds;
    p.play().catch(() => {});
    return true;
  }
  /** Pengali volume ambience (0 = hening terarah). */
  ambienceLevel(v) { this.room = v; }
  /** Drone rendah sintetis, 0..1. */
  drone(level) {
    if (!this.ctx) return;
    const v = this.on ? level * 0.11 : 0;
    if (!this.droneGain) {
      if (v <= 0) return;
      this.droneGain = this.ctx.createGain(); this.droneGain.gain.value = 0; this.droneGain.connect(this.ctx.destination);
      for (const hz of [55, 82.6, 110.7]) { const o = this.ctx.createOscillator(); o.frequency.value = hz; o.connect(this.droneGain); o.start(); }
    }
    this.droneGain.gain.setTargetAtTime(v, this.ctx.currentTime, 0.2);
  }
  /** Musik mengalah selama ada dialog. */
  duck(seconds) { this.ducked = seconds; }
  mix(dt) {
    this.ducked = Math.max(0, this.ducked - dt);
    for (const [p, f] of this.faders) {
      const to = this.on ? f.to * (f.kind === 'bed' ? this.room : this.ducked > 0 ? this.mixing.duck : 1) : 0;
      const rate = to < p.volume ? this.mixing.attack : this.mixing.release; // volume per detik
      p.volume = Math.min(1, Math.max(0, p.volume + Math.sign(to - p.volume) * Math.min(Math.abs(to - p.volume), dt * rate)));
      if (to === 0 && p.volume === 0 && !p.paused) p.pause();
    }
    for (const [key, p] of Object.entries(this.players)) {
      if (!key.startsWith('fx:') || !p.stopAt || p.paused) continue;
      const left = p.stopAt - p.currentTime;
      if (left <= 0) p.pause(); else if (left < 1) p.volume = Math.min(p.volume, left);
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
  // lift (sintesis): tombol, motor + nada tegang rendah, pintu geser, bel
  tone(type, hz, at, len, peak, to = hz) {
    if (!this.on || !this.ctx) return;
    const c = this.ctx, o = c.createOscillator(), g = c.createGain(), t = c.currentTime + at;
    o.type = type; o.frequency.setValueAtTime(hz, t); o.frequency.linearRampToValueAtTime(to, t + len);
    g.gain.setValueAtTime(0.001, t); g.gain.exponentialRampToValueAtTime(peak, t + Math.min(0.08, len / 4)); g.gain.exponentialRampToValueAtTime(0.001, t + len);
    o.connect(g).connect(c.destination); o.start(t); o.stop(t + len + 0.02);
  }
  liftButton() { this.tone('square', 880, 0, 0.09, 0.08); }
  liftMotor() { if (this.sfx('lift-motor', 0.5)) return; this.tone('sawtooth', 62, 0, 5.8, 0.06, 74); this.tone('sine', 124, 0, 5.8, 0.05, 148); this.tone('sine', 196, 0.5, 5, 0.018, 185); }
  liftDoor() { this.tone('sawtooth', 190, 0, 1.3, 0.035, 120); this.tone('sine', 70, 1.2, 0.18, 0.14); }
  liftDing() { if (this.sfx('lift-ding', 0.45)) return; this.tone('sine', 1318, 0, 0.9, 0.14); this.tone('sine', 1760, 0.18, 0.9, 0.09); }
  /** Gesekan kertas: derau pendek tersaring. */
  pageTurn() {
    if (!this.on || !this.ctx || !this.noise) return;
    const c = this.ctx, n = c.createBufferSource(), f = c.createBiquadFilter(), g = c.createGain(), t = c.currentTime;
    n.buffer = this.noise; f.type = 'bandpass'; f.frequency.setValueAtTime(1800, t); f.frequency.linearRampToValueAtTime(4200, t + 0.35);
    g.gain.setValueAtTime(0.001, t); g.gain.exponentialRampToValueAtTime(0.09, t + 0.07); g.gain.exponentialRampToValueAtTime(0.001, t + 0.4);
    n.connect(f).connect(g).connect(c.destination); n.start(t); n.stop(t + 0.42);
  }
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
  /** Satu kaki menapak. Serangan 8 ms (tanpa klik), badan nada rendah, gesekan tersaring sesuai lantai. */
  footstep({ name, run, soft }, surface = SURFACES.lobby, distance = 5) {
    if (!this.on || !this.ctx) return;
    if (this.play('footstep')) return;
    const c = this.ctx, t = c.currentTime, who = WALKERS[name] ?? WALKERS.ari;
    const level = who.gain * (soft ? 0.5 : 1 + 0.35 * run) * Math.max(0.35, Math.min(1, 5 / distance));
    const out = c.createGain(); out.gain.value = level; out.connect(c.destination);
    if (surface.room) { const wet = c.createGain(); wet.gain.value = surface.room; out.connect(wet).connect(this.corridor()).connect(c.destination); }
    const shape = (node, peak, len) => {
      const g = c.createGain();
      g.gain.setValueAtTime(0.001, t); g.gain.exponentialRampToValueAtTime(peak, t + 0.008); g.gain.exponentialRampToValueAtTime(0.001, t + len);
      node.connect(g).connect(out); return g;
    };
    const o = c.createOscillator(), hz = surface.body * who.pitch * (0.95 + Math.random() * 0.1);
    o.frequency.setValueAtTime(hz * 1.5, t); o.frequency.exponentialRampToValueAtTime(hz * 0.75, t + 0.11);
    shape(o, 0.2, 0.14); o.start(t); o.stop(t + 0.16);
    const n = c.createBufferSource(), f = c.createBiquadFilter();
    n.buffer = this.noise; f.type = 'lowpass'; f.frequency.value = surface.lowpass * who.pitch; f.Q.value = 0.4;
    n.connect(f); shape(f, 0.22, 0.11); n.start(t, Math.random()); n.stop(t + 0.13);
  }
}
