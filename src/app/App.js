// Menyambungkan panel kontrol HTML dengan panggung.
import { $, buttons, press } from '../ui/PlayerControls.js';
import { CinematicDirector } from '../cinematic/CinematicDirector.js';
import { StoryPlayer } from '../cinematic/StoryPlayer.js';
import { setupSensePanel } from '../ui/SensePanel.js';
import { senseVoiceId } from '../systems/StoryDirector.js';
import { SCENES, episode } from '../preview/scenes.js';
import { SHOT_LABELS } from '../core/Camera.js';
import { setExpression } from '../characters/shared/CharacterBuilder.js';
import { CONFIG } from './ApplicationConfig.js';

const CHARS = new Map(episode.characters.map((c) => [c.name, c]));

export function createApp({ engine, stage: manager, director, timeline, audio }) {
  const CHARS = new Map(episode.characters.map((c) => [c.name, c]));
  let who = CONFIG.startCharacter, shotName = '';
  const sensePanel = setupSensePanel(manager, timeline, {
    onLine: ({ id, line }) => { audio.voice(senseVoiceId(id)); audio.duck(1.4 + line.length * 0.065); },
  });
  const io = {
    cut: (shot, hold = 6) => {
      if (typeof shot === 'string') return cut(shot, hold);
      shotName = 'cerita';
      manager.setCeiling(true);
      director.cut(shot, manager.actors, hold);
    },
    say: (name, text) => { sensePanel.say(CHARS.get(name).label, text); audio.duck(1.4 + text.length * 0.065); },
    music: (name, volume) => audio.music(name, volume),
    sfx: (name, volume, seconds) => audio.sfx(name, volume, seconds),
    sound: (name) => audio[name]?.(engine.camera),
    voice: (line) => audio.voice(line),
    page: (data, seconds) => sensePanel.page(data, seconds),
  };
  const grade = (key) => ({ rest: 0, set: (v, t) => engine.quality === 'high' ? engine.distortion.grade(key, v, t) : engine.distortion.grade(key, 0) });
  const cine = new CinematicDirector({ cues: episode.cinematics, channels: {
    'audio.ambience': { rest: 1, set: (v) => audio.ambienceLevel(v) },
    'audio.drone': { rest: 0, set: (v) => audio.drone(v) },
    'post.vignette': grade('vignette'),
    'post.grain': grade('grain'),
  } });
  const player = new StoryPlayer({
    cine,
    stage: manager, timeline, io,
    load: (id) => show(id, { fresh: true }),
    frame: (dt) => { director.update(dt); sensePanel.update(dt); },
    onEvent: (event) => press($('#story'), event.id),
    onPause: (on) => { audio.pause(on); $('#story-pause').setAttribute('aria-pressed', on); },
    onCancel: () => audio.cancel(),
  });
  const story = (id) => player.play(id === 'all' ? episode.timeline : [episode.timeline.find((e) => e.id === id)]);

  function cut(name, dur) {
    shotName = name;
    const shot = manager.world.shots[name];
    if (manager.id === 'studio') manager.resetActors(shot.turn ?? 0);
    manager.setCeiling(!shot.hideCeiling);
    director.cut(shot, manager.actors, dur);
    if (shot.follow && !timeline.cues) {
      const a = manager.actors[shot.follow], p = a.ch.object.position;
      const dest = SCENES[manager.id].followTo;
      if (dest) { manager.resetActors(); a.walkTo(dest[0], dest[1]); }
    }
    press($('#shots'), name);
  }

  function load(id, then) {
    timeline.stop();
    $('#fade').style.opacity = 1;
    player?.stop();
    setTimeout(() => { show(id); $('#fade').style.opacity = 0; then?.(); }, 250);
    press($('#scenes'), id);
  }

  /** Pindah adegan seketika (tombol lewat load(), cerita lewat pemutar). */
  function show(id, options) {
      manager.load(id, options);
      const names = Object.keys(manager.world.shots);
      buttons($('#shots'), names.map((n) => [n, SHOT_LABELS[n] ?? n]), (n) => { player.stop(); timeline.stop(); cut(n); });
      cut(names[0]);
      sensePanel.sceneLoaded();
      audio.scene(id);
      $('#extend').hidden = !manager.world.extend;
      $('#door').hidden = !manager.world.doors;
      press($('#scenes'), id);
  }

  function actionButtons() {
    buttons($('#actions'), CHARS.get(who).actions.map((a) => [a, a]), (a) => {
      const actor = manager.actors[who], ari = manager.actors.ari.ch.object.position;
      player.stop(); timeline.stop();
      press($('#actions'), a);
      if (a === 'masuk' || a === 'menghilang') { // transisi adegan biasa: fade, lalu muncul/hilang
        $('#fade').style.opacity = 1;
        setTimeout(() => { actor.ch.object.visible = a === 'masuk'; actor.set('idle'); $('#fade').style.opacity = 0; }, 550);
        return;
      }
      actor.set(a);
      const door = manager.world.doors?.find((d) => d.handle), item = manager.world.item;
      if (a === 'buka pintu') { if (door) actor.openDoor(door); else manager.world.doors?.forEach((d) => setTimeout(() => { d.target = 1; }, 800)); }
      if (a === 'tutup pintu' && door) actor.closeDoor(door);
      if (a === 'ambil benda' && item) actor.pickUp(item);
      if (a === 'angkat senter' && manager.world.target) actor.aimTorch(manager.world.target);
      if (a === 'menoleh ke Ari' || a === 'menatap Ari') actor.lookTarget = ari;
      if (a === 'menoleh kamera') actor.heading = Math.atan2(engine.camera.position.x - actor.ch.object.position.x, engine.camera.position.z - actor.ch.object.position.z);
    }, 'idle');
  }

  buttons($('#scenes'), Object.entries(SCENES).map(([k, v]) => [k, v.label]), load);
  buttons($('#who'), episode.characters.map((c) => [c.name, c.label]), (k) => { who = k; press($('#who'), k); actionButtons(); expressionOptions(); }, who);
  actionButtons();
  function expressionOptions() {
    $('#expr').replaceChildren(...CHARS.get(who).expressions.map((k) => new Option(k, k)));
    $('#expr').value = manager.actors[who].ch.expression;
  }
  expressionOptions();
  $('#door').onclick = () => manager.world.doors?.forEach((d) => d.toggle());
  $('#expr').onchange = (e) => setExpression(manager.actors[who].ch, e.target.value);
  const actors = () => Object.values(manager.actors);
  $('#speed').onchange = (e) => { player.speed = +e.target.value; if (!player.playing) actors().forEach((a) => { a.speedScale = player.speed; }); };
  $('#pause').onclick = () => { if (player.playing) return player.setPaused(!player.paused); const on = !manager.actors.ari.paused; actors().forEach((a) => { a.paused = on; }); $('#pause').setAttribute('aria-pressed', on); };
  $('#replay').onclick = () => manager.actors[who].replay();
  $('#reset').onclick = () => { player.stop(); timeline.stop(); manager.resetActors(manager.world.shots[shotName]?.turn ?? 0); press($('#actions'), 'idle'); };
  $('#test').onclick = () => {
    manager.resetActors();
    const names = Object.keys(manager.world.shots), each = 4;
    timeline.play(names.map((n, i) => ({ at: i * each, run: () => cut(n, each) })), names.length * each, () => cut(names[0]));
  };
  $('#extend').onclick = () => manager.world.extend(4);
  $('#sound').onclick = () => { $('#sound').setAttribute('aria-pressed', audio.toggle()); };
  $('#quality').onclick = () => {
    engine.quality = { high: 'medium', medium: 'low', low: 'high' }[engine.quality];
    $('#quality').textContent = `Kualitas: ${{ high: 'tinggi', medium: 'sedang', low: 'hemat' }[engine.quality]}`;
    engine.bloom.enabled = engine.quality !== 'low';
    engine.renderer.shadowMap.enabled = engine.quality !== 'low';
    engine.scene.traverse((o) => [o.material].flat().forEach((m) => m && (m.needsUpdate = true)));
    engine.resize(); load(manager.id);
  };
  $('#clean').onclick = () => { document.body.classList.add('clean'); $('#stage').requestFullscreen?.().catch(() => {}); };
  $('#stage').onclick = () => { if (document.body.classList.contains('clean')) { document.body.classList.remove('clean'); if (document.fullscreenElement) document.exitFullscreen(); } };

  buttons($('#story'), [['all', 'Putar semua'], ...episode.timeline.map((e) => [e.id, e.title])], (id) => {
    if (!audio.ctx) $('#sound').click(); // cerita tidak boleh bisu karena tombol Suara belum pernah ditekan
    story(id);
  });
  $('#story-pause').onclick = () => { if (player.playing) player.setPaused(!player.paused); };
  $('#story-replay').onclick = () => { player.setPaused(false); player.replay(); };
  $('#story-seek').oninput = (e) => player.seek(e.target.value / 1000 * player.duration);

  return {
    load, cut, story, player,
    get shotName() { return shotName; },
    update: (dt) => sensePanel.update(dt),
    progress() {
      if (!player.events.length) return;
      const time = (s) => `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, '0')}`;
      if (document.activeElement !== $('#story-seek')) $('#story-seek').value = Math.round(player.position / player.duration * 1000);
      $('#story-time').textContent = `${time(player.position)} / ${time(player.duration)}`;
    },
  };
}
