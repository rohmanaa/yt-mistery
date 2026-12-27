// Menyambungkan panel kontrol HTML dengan panggung.
import { $, buttons, press } from '../ui/PlayerControls.js';
import { playEvent } from '../systems/StoryDirector.js';
import { setupSensePanel } from '../ui/SensePanel.js';
import { SCENES, episode } from '../preview/scenes.js';
import { SHOT_LABELS } from '../core/Camera.js';
import { setExpression } from '../characters/shared/CharacterBuilder.js';
import { CONFIG } from './ApplicationConfig.js';

const CHARS = new Map(episode.characters.map((c) => [c.name, c]));

export function createApp({ engine, stage: manager, director, timeline, audio }) {
  const CHARS = new Map(episode.characters.map((c) => [c.name, c]));
  let who = CONFIG.startCharacter, shotName = '';
  const sensePanel = setupSensePanel(manager, timeline);
  const io = {
    cut: (shot) => {
      if (typeof shot === 'string') return cut(shot);
      shotName = 'cerita';
      manager.setCeiling(true);
      director.cut(shot, manager.actors, 6);
    },
    say: (name, text) => sensePanel.say(CHARS.get(name).label, text),
    sound: (name) => audio[name]?.(engine.camera),
    page: (data, seconds) => sensePanel.page(data, seconds),
  };
  function story(event, then) {
    load(event.scene, () => { press($('#story'), event.id); playEvent(event, { stage: manager, timeline, io, onEnd: then }); });
  }
  const chain = (i) => episode.timeline[i] && story(episode.timeline[i], () => chain(i + 1));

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
    setTimeout(() => {
      manager.load(id);
      const names = Object.keys(manager.world.shots);
      buttons($('#shots'), names.map((n) => [n, SHOT_LABELS[n] ?? n]), (n) => { timeline.stop(); cut(n); });
      cut(names[0]);
      sensePanel.sceneLoaded();
      audio.scene(id);
      $('#extend').hidden = !manager.world.extend;
      $('#door').hidden = !manager.world.doors;
      $('#fade').style.opacity = 0;
      then?.();
    }, 250);
    press($('#scenes'), id);
  }

  function actionButtons() {
    buttons($('#actions'), CHARS.get(who).actions.map((a) => [a, a]), (a) => {
      const actor = manager.actors[who], ari = manager.actors.ari.ch.object.position;
      timeline.stop();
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
  $('#speed').onchange = (e) => actors().forEach((a) => { a.speedScale = +e.target.value; });
  $('#pause').onclick = () => { const on = !manager.actors.ari.paused; actors().forEach((a) => { a.paused = on; }); $('#pause').setAttribute('aria-pressed', on); };
  $('#replay').onclick = () => manager.actors[who].replay();
  $('#reset').onclick = () => { timeline.stop(); manager.resetActors(manager.world.shots[shotName]?.turn ?? 0); press($('#actions'), 'idle'); };
  $('#test').onclick = () => {
    manager.resetActors();
    const names = Object.keys(manager.world.shots), each = 4;
    timeline.play(names.map((n, i) => ({ at: i * each, run: () => cut(n, each) })), names.length * each, () => cut(names[0]));
  };
  $('#extend').onclick = () => manager.world.extend(4);
  $('#sound').onclick = () => { $('#sound').setAttribute('aria-pressed', audio.toggle()); };
  $('#quality').onclick = () => {
    engine.quality = engine.quality === 'high' ? 'low' : 'high';
    $('#quality').textContent = engine.quality === 'high' ? 'Kualitas: tinggi' : 'Kualitas: hemat';
    engine.bloom.enabled = engine.quality === 'high';
    engine.renderer.shadowMap.enabled = engine.quality === 'high';
    engine.scene.traverse((o) => [o.material].flat().forEach((m) => m && (m.needsUpdate = true)));
    engine.resize(); load(manager.id);
  };
  $('#clean').onclick = () => { document.body.classList.add('clean'); $('#stage').requestFullscreen?.().catch(() => {}); };
  $('#stage').onclick = () => { if (document.body.classList.contains('clean')) { document.body.classList.remove('clean'); if (document.fullscreenElement) document.exitFullscreen(); } };

  buttons($('#story'), [['all', 'Putar semua'], ...episode.timeline.map((e) => [e.id, e.title])], (id) => {
    if (id === 'all') chain(0);
    else story(episode.timeline.find((e) => e.id === id));
  });

  return {
    load, cut, story,
    get shotName() { return shotName; },
    update: (dt) => sensePanel.update(dt),
  };
}
