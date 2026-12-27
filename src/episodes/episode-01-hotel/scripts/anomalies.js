// Sumber anomali Episode 01. Yang `active: false` hanya dinyalakan oleh kejadian cerita (scripts/timeline.js).
// Tidak ada satu pun yang memakai ability 'otherPresence': mata merah hanya lewat langkah cerita eksplisit.
export const anomalies404 = [
  { id: 'pintu-404-dekat', position: [0, 0, -19.7], intensity: 0.3, radius: 6, cooldown: 30, indicator: false,
    line: 'Ari, pelan-pelan. Pintu itu… terasa salah.' },
  { id: 'pintu-404-sentuh', position: [0, 0, -19.7], intensity: 0.55, radius: 7, cooldown: 30, indicator: false, active: false,
    line: 'Lepaskan gagangnya, Ari. Ada sesuatu di balik sana.' },
];
export const anomalies307 = [
  { id: 'kamar-307', position: [-3.9, 0, -1.6], intensity: 0.9, radius: 8, cooldown: 30, indicator: false, active: false,
    keepGaze: true, // Lina terus menatap pintu saat berbicara, tidak berpaling ke Ari
    line: 'Ari… pintu itu tadi tidak ada.' },
];
