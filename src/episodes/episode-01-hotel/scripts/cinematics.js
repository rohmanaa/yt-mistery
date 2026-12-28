// Arahan sinematik Episode 01 (nilai kontinu per event). Kamera: scripts/*.js · musik dan SFX: audio/cues.js.
export const cinematics = [
  { id: 'EV04_WATCHER', event: 'EV-04', tracks: {
    // lorong meredup saat Lina merasakan sesuatu; sosok muncul dan hilang tanpa penanda cahaya
    'light.hall':     [[13, 1], [16, 0.55], [20, 0.55], [27, 0.85], [45, 1]],
    'light.end':      [[11, 0], [12.7, 1], [24, 1], [31, 0]],
    // hening sebelum "Tunggu", lalu ruang pelan-pelan kembali
    'audio.ambience': [[13.5, 1], [15.8, 0.06], [20, 0.06], [25, 1]],
    'audio.drone':    [[12.8, 0], [16, 1], [21, 0.45], [33, 0]],
    'post.vignette':  [[12, 0.15], [16, 0.6], [23, 0.35], [34, 0.15]],
    'post.grain':     [[0, 0.025], [13, 0.025], [16, 0.05], [30, 0.025]],
  } },
];
