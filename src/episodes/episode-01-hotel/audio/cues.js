// Lembar spotting Episode 01: ambience tiap lokasi serta musik dan SFX tiap event. Data saja.
// Volume 0..1. File di music/ diratakan ke -20 LUFS, ambience ke -28 LUFS.

/** lokasi -> [file di ambience/, volume]. Beberapa lokasi berbagi satu file. */
export const beds = {
  exterior: ['exterior', 0.9], lobby: ['lift', 0.3], lift: ['lift', 0.55], corridor: ['corridor', 0.6],
  room307: ['exterior', 0.22], basement: ['basement', 0.8], secret404: ['secret404', 0.5],
  ending: ['lift', 0.2], rooftop: ['exterior', 1],
};

const music = (at, name, volume = 0.3) => ({ at, music: [name, volume] }); // name null = hening
const sfx = (at, name, volume = 0.6, seconds) => ({ at, sfx: [name, volume, seconds] });

export const cues = {
  'EV-00': [music(0, null), music(4.8, 'presence', 0.35)],
  'EV-01': [music(0, 'theme', 0.55), sfx(3, 'apparition', 0.35), music(6.8, 'theme', 0.25), music(36.8, null), sfx(37.6, 'wind-gust', 0.3, 5), music(42.8, 'theme', 0.2)],
  'EV-02': [music(0, 'explore', 0.3), sfx(28.5, 'bell', 0.35), music(32, 'tension', 0.22), music(51.3, 'tension', 0.32)],
  'EV-03': [music(0, null), music(15.8, 'explore', 0.2), sfx(17.2, 'elevator-door', 0.45, 3), sfx(33.4, 'elevator-door', 0.45, 3), music(36, 'tension', 0.22), sfx(44, 'elevator-door', 0.45, 3)],
  'EV-04': [music(0, 'explore', 0.28), music(12.8, null), // penampakan sunyi: musik berhenti, tanpa stinger
    music(23.3, 'tension', 0.28)],
  // pintu kedua muncul dalam hening, baru musik menyusul
  'EV-05': [music(0, null), music(8, 'tension', 0.2), music(15, null), sfx(16.5, 'door-creak', 0.7), sfx(17.6, 'stinger', 0.3, 6),
    music(24, 'tension', 0.35), music(68, null), music(84.5, 'presence', 0.3), music(99.8, 'explore', 0.2)],
  'EV-06': [music(0, null), music(12.3, 'explore', 0.2), music(32.8, 'tension', 0.35), sfx(39, 'elevator-door', 0.25, 4)],
  // hening total 2,5 detik sebelum ketukan
  'EV-07': [music(0, 'presence', 0.3), sfx(14.2, 'door-handle', 0.7), music(19, 'presence', 0.45), music(26.5, null),
    music(34.5, 'presence', 0.45), sfx(34.4, 'apparition', 0.5), music(54.3, 'presence', 0.25), music(69, null)],
  'EV-08': [music(0, null), music(5, 'ending', 0.22), sfx(28.5, 'door-creak', 0.35)],
  'EV-09': [music(0, null), sfx(9, 'wind-gust', 0.3, 6), music(23.8, 'ending', 0.35), music(35, 'theme', 0.45), sfx(44, 'apparition', 0.35), sfx(47.6, 'stinger', 0.45, 2.4)],
};

export const withAudio = (event) => ({ ...event, steps: [...event.steps, ...(cues[event.id] ?? [])] });
