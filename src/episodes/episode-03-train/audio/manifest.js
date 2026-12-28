// Dibuat oleh tools/audio-manifest.mjs (npm run audio). Jangan diedit manual.
const url = (path) => new URL(path, import.meta.url).href;
export const voice = {};
export const music = {};
export const ambience = {};
export const sfx = {};

// kapan dan sekeras apa tiap file diputar: lihat cues.js di folder ini (bila ada)
export default { voice, ambience, files: sfx, music };
