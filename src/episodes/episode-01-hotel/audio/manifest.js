// Dibuat oleh tools/audio-manifest.mjs (npm run audio). Jangan diedit manual.
const url = (path) => new URL(path, import.meta.url).href;
export const voice = {};
export const music = {
  "ending": url("music/ending.mp3"),
  "explore": url("music/explore.mp3"),
  "presence": url("music/presence.mp3"),
  "tension": url("music/tension.mp3"),
  "theme": url("music/theme.mp3"),
};
export const ambience = {
  "basement": url("ambience/basement.mp3"),
  "corridor": url("ambience/corridor.mp3"),
  "exterior": url("ambience/exterior.mp3"),
  "lift": url("ambience/lift.mp3"),
  "secret404": url("ambience/secret404.mp3"),
};
export const sfx = {
  "apparition": url("sfx/apparition.mp3"),
  "bell": url("sfx/bell.mp3"),
  "door-creak": url("sfx/door-creak.mp3"),
  "door-handle": url("sfx/door-handle.mp3"),
  "elevator-door": url("sfx/elevator-door.mp3"),
  "senseWhisper": url("sfx/senseWhisper.mp3"),
  "stinger": url("sfx/stinger.mp3"),
  "wind-gust": url("sfx/wind-gust.mp3"),
};

// kapan dan sekeras apa tiap file diputar: lihat cues.js di folder ini (bila ada)
export default { voice, ambience, files: sfx, music };
