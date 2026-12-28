// Pemutar cerita deterministik di atas Timeline Controller: langkah waktu tetap, jeda, seek, dan ulang.
// Seek = muat ulang event lalu simulasikan lagi, karena aksi tokoh bersifat perintah dan menyimpan state.
import { playEvent } from '../systems/StoryDirector.js';

export const DT = 1 / 30;

export class StoryPlayer {
  /** load(sceneId) sinkron dengan tokoh baru · frame(dt) = kamera dan UI · onEvent(event) */
  constructor({ stage, timeline, io, load, frame = () => {}, onEvent = () => {}, onPause = () => {}, onCancel = () => {}, cine = null }) {
    Object.assign(this, { stage, timeline, io, load, frame, onEvent, onPause, onCancel, cine });
    this.events = []; this.index = 0; this.cues = null; this.speed = 1; this.paused = false; this.acc = 0; this.muted = false;
  }
  /** Aktif selama Timeline masih memegang cue milik pemutar ini (kontrol lain cukup memanggil timeline.stop). */
  get playing() { return !!this.cues && this.timeline.cues === this.cues; }
  get duration() { return this.events.reduce((s, e) => s + e.duration, 0); }
  get position() { return this.events.slice(0, this.index).reduce((s, e) => s + e.duration, 0) + this.time; }

  play(events) { this.events = events; this.setPaused(false); this.open(0); }
  replay() { this.seek(0); }
  stop() { if (this.playing) this.timeline.stop(); this.cues = null; this.setPaused(false); this.onCancel(); this.io.music?.(null); this.cine?.reset(); }
  setPaused(on) { this.paused = on; this.onPause(on); }

  open(index) {
    const event = this.events[index];
    this.index = index; this.time = 0; this.acc = 0; this.ended = false;
    this.onCancel(); // bunyi yang terjadwal dari putaran sebelumnya tidak ikut terbawa
    this.timeline.stop();
    this.load(event.scene);
    this.cine?.load(event, this.stage.world);
    // musik adalah keadaan, jadi tetap dicatat saat seek; bunyi sekali tidak
    const io = { ...this.io, sfx: (...a) => { if (!this.muted) this.io.sfx?.(...a); }, sound: (name) => { if (!this.muted) this.io.sound?.(name); },
      say: (who, text, line) => { this.io.say(who, text); if (!this.muted) this.io.voice?.(line); } };
    playEvent(event, { stage: this.stage, timeline: this.timeline, io, onEnd: () => { this.ended = true; } });
    this.cues = this.timeline.cues;
    this.onEvent(event);
    this.step(0); // cue detik 0 langsung berlaku
  }
  step(dt) {
    this.time += dt;
    this.timeline.update(dt);
    this.cine?.apply(this.time); // sebelum stage.update, supaya lampu adegan langsung memakai nilainya
    this.stage.update(dt, this.time); // jam adegan = waktu event, bukan jam aplikasi
    this.frame(dt);
  }
  /** Satu langkah tetap; pindah ke event berikutnya bila selesai. */
  tick() {
    this.step(DT);
    if (this.ended && this.index + 1 < this.events.length) this.open(this.index + 1);
    else if (this.ended) { this.cues = null; this.io.music?.(null); this.cine?.reset(); }
  }
  update(real) {
    if (!this.playing || this.paused) return;
    for (this.acc += real * this.speed; this.acc >= DT - 1e-9 && this.cues; this.acc -= DT) this.tick();
  }
  /** Lompat ke detik ke-`seconds` dari seluruh daftar event. */
  seek(seconds) {
    if (!this.events.length) return;
    let rest = Math.max(0, Math.min(seconds, this.duration - DT)), index = 0;
    while (index < this.events.length - 1 && rest >= this.events[index].duration) rest -= this.events[index++].duration;
    this.muted = true;
    this.open(index);
    for (let i = Math.round(rest / DT); i > 0 && !this.ended; i--) this.step(DT);
    this.muted = false;
  }
}
