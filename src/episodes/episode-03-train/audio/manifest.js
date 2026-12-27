// Dibuat oleh tools/audio-manifest.mjs (npm run audio). Jangan diedit manual.
const url = (path) => new URL(path, import.meta.url).href;
export const voice = {};
export const music = {};
export const ambience = {};
export const sfx = {};

// ambience dinamai menurut lokasi (corridor.mp3); sfx yang dikenal: rain, footstep, door, senseTone, senseWhisper, senseLow
export default { voice, ambience, files: sfx, music };
