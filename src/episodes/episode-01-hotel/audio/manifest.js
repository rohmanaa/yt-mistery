// Dibuat oleh tools/audio-manifest.mjs (npm run audio). Jangan diedit manual.
const url = (path) => new URL(path, import.meta.url).href;
export const voice = {
  "ev00_01_lina": url("voice/ev00_01_lina.mp3"),
  "ev01_02_lina": url("voice/ev01_02_lina.mp3"),
  "ev01_04_lina": url("voice/ev01_04_lina.mp3"),
  "ev01_06_lina": url("voice/ev01_06_lina.mp3"),
  "ev02_02_lina": url("voice/ev02_02_lina.mp3"),
  "ev02_05_lina": url("voice/ev02_05_lina.mp3"),
  "ev03_02_lina": url("voice/ev03_02_lina.mp3"),
  "ev03_04_lina": url("voice/ev03_04_lina.mp3"),
  "ev04_02_lina": url("voice/ev04_02_lina.mp3"),
  "ev04_04_lina": url("voice/ev04_04_lina.mp3"),
  "ev05_05_lina": url("voice/ev05_05_lina.mp3"),
  "ev05_07_lina": url("voice/ev05_07_lina.mp3"),
  "ev05_09_lina": url("voice/ev05_09_lina.mp3"),
  "ev05_11_lina": url("voice/ev05_11_lina.mp3"),
  "ev05_14_lina": url("voice/ev05_14_lina.mp3"),
  "ev05_17_lina": url("voice/ev05_17_lina.mp3"),
  "ev06_02_lina": url("voice/ev06_02_lina.mp3"),
  "ev06_04_lina": url("voice/ev06_04_lina.mp3"),
  "ev06_07_lina": url("voice/ev06_07_lina.mp3"),
  "ev07_05_lina": url("voice/ev07_05_lina.mp3"),
  "ev07_07_lina": url("voice/ev07_07_lina.mp3"),
  "ev07_08_lina": url("voice/ev07_08_lina.mp3"),
  "ev08_02_lina": url("voice/ev08_02_lina.mp3"),
  "ev08_04_lina": url("voice/ev08_04_lina.mp3"),
  "ev08_06_lina": url("voice/ev08_06_lina.mp3"),
  "ev09_02_lina": url("voice/ev09_02_lina.mp3"),
};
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
  "freesound_community-elevator-interaction-87012": url("sfx/freesound_community-elevator-interaction-87012.mp3"),
  "freesound_community-large-metal-lift-door-openingwav-14459": url("sfx/freesound_community-large-metal-lift-door-openingwav-14459.mp3"),
  "lift-ding": url("sfx/lift-ding.mp3"),
  "lift-door": url("sfx/lift-door.mp3"),
  "lift-motor": url("sfx/lift-motor.mp3"),
  "senseWhisper": url("sfx/senseWhisper.mp3"),
  "stinger": url("sfx/stinger.mp3"),
  "wind-gust": url("sfx/wind-gust.mp3"),
};

// kapan dan sekeras apa tiap file diputar: lihat cues.js di folder ini (bila ada)
export default { voice, ambience, files: sfx, music };
