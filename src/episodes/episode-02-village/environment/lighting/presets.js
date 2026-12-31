// EP02 cinematic lighting: data saja. Waktu (4) x cuaca (3); enam preset utama adalah kombinasi bernama.
export const TIMES = {
  day: {
    label: 'Siang', sky: { top: 0x4f93dc, horizon: 0xbfdcf2 }, hemi: [0xd6eaff, 0x9c8a6c, 2.25],
    sun: [0xfff0d8, 2.7, [-35, 55, 30]], fill: [0xcfdcff, 0.75], fog: { color: 0xbcd6ea, near: 55, far: 330 },
    exposure: 0.98, bloom: 0.08, lamps: 0, grade: { tint: [1, 1, 1], saturation: 1, contrast: 1.04 },
  },
  golden: {
    label: 'Sore', sky: { top: 0x6f93c4, horizon: 0xf2c38c }, hemi: [0xd8ddf5, 0x7d5e42, 1.7],
    sun: [0xffbd73, 3.0, [-60, 20, 26]], fill: [0x9db4ee, 0.6], fog: { color: 0xdcb894, near: 42, far: 270 },
    exposure: 1.02, bloom: 0.18, lamps: 0.25, grade: { tint: [1.03, 1, 0.96], saturation: 1.02, contrast: 1.06 },
  },
  twilight: {
    label: 'Senja', sky: { top: 0x2b2a5e, horizon: 0xd9805f }, hemi: [0x9a9ad8, 0x3c3044, 1.55],
    sun: [0xff8a5c, 1.25, [-60, 11, 22]], fill: [0x6f7fd0, 0.65], fog: { color: 0x6b5678, near: 30, far: 220 },
    exposure: 1.1, bloom: 0.3, lamps: 0.8, grade: { tint: [0.99, 0.97, 1.04], saturation: 1, contrast: 1.08 },
  },
  night: {
    label: 'Malam', sky: { top: 0x070d22, horizon: 0x1d2f55 }, hemi: [0x7f9fe0, 0x1e1c2a, 1.35],
    sun: [0x9dbcff, 1.15, [-30, 45, -25]], fill: [0x45598f, 0.55], fog: { color: 0x14213e, near: 24, far: 200 },
    exposure: 1.22, bloom: 0.35, lamps: 1, grade: { tint: [0.95, 0.98, 1.07], saturation: 0.92, contrast: 1.07 },
  },
};

/** Pengali terhadap waktu dasar; `cloud` = seberapa jauh warna ditarik ke abu-abu awan. */
export const WEATHERS = {
  clear: { label: 'Cerah', cloud: 0, sun: 1, hemi: 1, fill: 1, near: 1, far: 1, rain: 0, wind: 0.15, wet: 0, lamps: 0, saturation: 1, contrast: 0, exposure: 1, mist: 0, lightning: false },
  rain: { label: 'Hujan', cloud: 0.8, cloudColor: 0x7d8b9a, sun: 0.28, hemi: 0.95, fill: 0.9, near: 0.45, far: 0.55, rain: 0.6, wind: 0.3, wet: 0.8, lamps: 0.35, saturation: 0.85, contrast: 0.01, exposure: 0.98, mist: 0.45, lightning: false },
  storm: { label: 'Badai petir', cloud: 0.92, cloudColor: 0x2c3645, sun: 0.16, hemi: 0.52, fill: 0.6, near: 0.4, far: 0.5, rain: 1, wind: 0.75, wet: 1, lamps: 0.6, saturation: 0.75, contrast: 0.08, exposure: 1, mist: 0.6, lightning: true },
};

export const PRESETS = {
  siang: { label: 'Siang', time: 'day', weather: 'clear' },
  sore: { label: 'Sore', time: 'golden', weather: 'clear' },
  senja: { label: 'Senja', time: 'twilight', weather: 'clear' },
  malam: { label: 'Malam', time: 'night', weather: 'clear' },
  hujan: { label: 'Hujan', time: 'day', weather: 'rain' },
  petir: { label: 'Petir', time: 'day', weather: 'storm' },
};

const channels = (hex) => [hex >> 16 & 255, hex >> 8 & 255, hex & 255];
/** Campur dua warna hex (ruang sRGB, cukup untuk warna langit/awan). */
export const mix = (a, b, t) => channels(a).map((v, i) => Math.round(v + (channels(b)[i] - v) * t)).reduce((n, v) => n * 256 + v, 0);

/** Konfigurasi akhir untuk satu kombinasi waktu dan cuaca. */
export function resolve(time, weather) {
  const t = TIMES[time], w = WEATHERS[weather];
  if (!t || !w) throw new Error(`preset cahaya tidak dikenal: ${time}/${weather}`);
  const dark = time === 'night' ? 0.45 : time === 'twilight' ? 0.7 : 1; // awan ikut gelap saat malam
  const cloudColor = mix(0x000000, w.cloudColor ?? 0, dark);
  const cloud = (hex) => mix(hex, cloudColor, w.cloud);
  return {
    time, weather,
    sky: { top: cloud(t.sky.top), horizon: cloud(t.sky.horizon) },
    hemi: [mix(t.hemi[0], 0xb4c4d8, w.cloud * 0.7), t.hemi[1], t.hemi[2] * w.hemi],
    sun: [mix(t.sun[0], 0xaebfd6, w.cloud), t.sun[1] * w.sun, t.sun[2]],
    fill: [t.fill[0], t.fill[1] * w.fill],
    fog: { color: cloud(t.fog.color), near: t.fog.near * w.near, far: t.fog.far * w.far },
    exposure: t.exposure * w.exposure,
    bloom: t.bloom,
    grade: { tint: t.grade.tint, saturation: t.grade.saturation * w.saturation, contrast: t.grade.contrast + w.contrast },
    lamps: Math.max(t.lamps, w.lamps),
    rain: w.rain, wind: w.wind, wet: w.wet, mist: Math.max(w.mist, time === 'night' ? 0.3 : time === 'twilight' ? 0.2 : 0.08),
    lightning: w.lightning, moon: time === 'night' && w.cloud === 0,
  };
}
