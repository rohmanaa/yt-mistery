// Sutradara sinematik: nilai kontinu (lampu, ambience, drone, grade) sebagai fungsi waktu event,
// sehingga jeda, seek, dan ulang selalu memberi hasil yang sama. Kamera dan bunyi sekali tetap lewat Timeline.
// Cue: { id, event, tracks: { '<channel>': [[detik, nilai], ...] } }
// channels: { '<nama>': { set(nilai), rest } } dari aplikasi dan dari world.channels adegan.

const smooth = (k) => k * k * (3 - 2 * k);

/** Nilai track pada detik t; di luar rentang memakai kunci terdekat. */
export function sample(keys, t) {
  if (t <= keys[0][0]) return keys[0][1];
  for (let i = 1; i < keys.length; i++) {
    const [at, v] = keys[i], [from, u] = keys[i - 1];
    if (t <= at) return u + (v - u) * smooth((t - from) / (at - from || 1));
  }
  return keys.at(-1)[1];
}

/** Daftar masalah sebuah cue; kosong = sah. */
export function validateCue(cue, duration = Infinity) {
  const errors = [], tracks = Object.entries(cue.tracks ?? {});
  if (!cue.id || !cue.event) errors.push('cue tanpa id atau event');
  if (!tracks.length) errors.push(`${cue.id}: tidak punya track`);
  for (const [name, keys] of tracks) {
    if (!Array.isArray(keys) || !keys.length) { errors.push(`${cue.id} ${name}: track kosong`); continue; }
    keys.forEach(([at, v], i) => {
      if (!Number.isFinite(at) || !Number.isFinite(v)) errors.push(`${cue.id} ${name}: nilai tidak sah`);
      else if (at < 0 || at > duration) errors.push(`${cue.id} ${name}: detik ${at} di luar event`);
      else if (i && at <= keys[i - 1][0]) errors.push(`${cue.id} ${name}: waktu harus naik`);
    });
  }
  return errors;
}

export class CinematicDirector {
  constructor({ cues = [], channels = {}, warn = console.warn } = {}) {
    Object.assign(this, { cues, base: channels, warn, active: [], channels: {}, missing: new Set() });
  }
  load(event, world = {}) {
    this.reset();
    this.channels = { ...this.base, ...world.channels };
    this.active = this.cues.filter((c) => c.event === event.id).filter((c) => {
      const errors = validateCue(c, event.duration);
      errors.forEach((e) => this.warn(`cue ditolak: ${e}`));
      return !errors.length;
    });
  }
  apply(t) {
    for (const cue of this.active) for (const [name, keys] of Object.entries(cue.tracks)) {
      const channel = this.channels[name];
      if (channel) channel.set(sample(keys, t), t);
      else if (!this.missing.has(name)) { this.missing.add(name); this.warn(`${cue.id}: channel '${name}' tidak ada di adegan ini, dilewati`); }
    }
  }
  /** Kembalikan semua channel ke nilai normal. */
  reset() {
    for (const channel of Object.values(this.channels)) channel.set(channel.rest, 0);
    this.active = [];
  }
}
