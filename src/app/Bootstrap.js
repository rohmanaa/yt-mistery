import { takeContacts, SURFACES } from '../systems/footsteps.js';
// Titik masuk: membuat engine dan layanan, lalu menjalankan loop.
import { Engine } from '../core/Engine.js';
import { CameraDirector, SHOT_LABELS } from '../core/Camera.js';
import { Timeline } from '../systems/TimelineController.js';
import { AudioManager } from '../systems/AudioManager.js';
import { SCENES, episode } from '../preview/scenes.js';
import { $ } from '../ui/PlayerControls.js';
import { Stage } from './Stage.js';
import { createApp } from './App.js';
import { CONFIG } from './ApplicationConfig.js';

const engine = new Engine($('#stage'));
const stage = new Stage(engine, SCENES, episode.characters);
const director = new CameraDirector(engine);
const timeline = new Timeline();
const audio = new AudioManager({
  rain: Object.fromEntries(Object.entries(SCENES).map(([id, s]) => [id, s.rain])),
  ...episode.audio,
  beds: episode.beds,
});
const app = createApp({ engine, stage, director, timeline, audio });

// ?render: produksi offline. Tidak ada loop waktu nyata; production/ memajukan bingkai satu per satu.
const offline = new URLSearchParams(location.search).has('render');

let last = performance.now(), clock = 0;
let stepClock = 0;
const lastStep = {};
/** Satu bingkai tanpa menggambar. step = false bila pemutar cerita sudah dimajukan lewat tick(). */
function advance(dt, step = true) {
  if (!stage.world) return;
  const lead = stage.actors.lina;
  if (app.player.playing) { if (step) app.player.update(dt); } // cerita: langkah tetap, jam dari timeline
  else if (step) {
    clock += dt;
    timeline.update(lead.paused ? 0 : dt * lead.speedScale);
    stage.update(dt, clock);
    director.update(dt);
    app.update(lead.paused ? 0 : dt * lead.speedScale);
  }
  app.progress();
  const held = app.player.playing && app.player.paused;
  audio.mix(held ? 0 : dt);
  audio.sense(held ? 0 : stage.sense.strength);
  stepClock += dt;
  for (const c of takeContacts(stage.actors, stepClock, lastStep)) if (!held) audio.footstep(c, SURFACES[stage.id], engine.camera.position.distanceTo(c.at));
}
function frame(now) {
  requestAnimationFrame(frame);
  if (now - last < 1000 / CONFIG.fps - 2) return;
  const dt = Math.min(0.05, (now - last) / 1000);
  last = now;
  if (!stage.world) return;
  advance(dt);
  engine.render();
  $('#status').textContent = `${SCENES[stage.id].label} · ${SHOT_LABELS[app.shotName] ?? app.shotName}`;
}
app.load(CONFIG.startScene);
if (!offline) requestAnimationFrame(frame);
window.studio = { load: app.load, story: app.story, player: app.player, cut: app.cut, manager: stage, engine, audio, advance, episode };
