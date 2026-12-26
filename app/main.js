import { Engine } from '../engine/renderer.js';
import { SceneManager } from '../engine/scene/SceneManager.js';
import { SCENES } from './scenes.js';
import { CameraDirector, SHOT_LABELS } from '../engine/camera/camera.js';
import { Timeline } from '../engine/scene/timeline.js';
import { AudioManager } from '../engine/core/audio.js';
import { ACTIONS } from '../engine/animation/AnimationController.js';
import { setExpression, CHARACTER_EXPRESSIONS } from '../engine/character/builder.js';

const $ = (s) => document.querySelector(s);
const engine = new Engine($('#stage'));
const manager = new SceneManager(engine, SCENES);
const director = new CameraDirector(engine);
const timeline = new Timeline();
const audio = new AudioManager();
let who = 'ari', shotName = '';

function buttons(host, entries, onClick, current) {
  host.replaceChildren(...entries.map(([key, label]) => {
    const b = document.createElement('button');
    b.textContent = label; b.dataset.key = key;
    b.setAttribute('aria-pressed', key === current);
    b.onclick = () => { onClick(key); };
    return b;
  }));
}
const press = (host, key) => host.querySelectorAll('button').forEach((b) => b.setAttribute('aria-pressed', b.dataset.key === key));

function cut(name, dur) {
  shotName = name;
  const shot = manager.world.shots[name];
  if (manager.id === 'studio') manager.resetActors(shot.turn ?? 0);
  manager.setCeiling(!shot.hideCeiling);
  director.cut(shot, manager.actors, dur);
  if (shot.follow && !timeline.cues) {
    const a = manager.actors[shot.follow], p = a.ch.object.position;
    const dest = { exterior: [0, 21], corridor: [-0.5, -34], lobby: [-1, -5], lift: [-0.6, -3], secret404: [-0.3, -17], room307: [0, -0.2], basement: [-1, -6], rooftop: [-1, -7] }[manager.id];
    if (dest) { manager.resetActors(); a.walkTo(dest[0], dest[1]); }
  }
  press($('#shots'), name);
}

function load(id) {
  timeline.stop();
  $('#fade').style.opacity = 1;
  setTimeout(() => {
    manager.load(id);
    const names = Object.keys(manager.world.shots);
    buttons($('#shots'), names.map((n) => [n, SHOT_LABELS[n] ?? n]), (n) => { timeline.stop(); cut(n); });
    cut(names[0]);
    audio.scene(id);
    $('#extend').hidden = !manager.world.extend;
    $('#door').hidden = !manager.world.doors;
    $('#fade').style.opacity = 0;
  }, 250);
  press($('#scenes'), id);
}

function actionButtons() {
  buttons($('#actions'), ACTIONS[who].map((a) => [a, a]), (a) => {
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

buttons($('#scenes'), Object.entries(SCENES).map(([k, v]) => [k, v[0]]), load);
buttons($('#who'), [['ari', 'Ari'], ['lina', 'Lina'], ['attendant', 'Petugas']], (k) => { who = k; press($('#who'), k); actionButtons(); expressionOptions(); }, who);
actionButtons();
function expressionOptions() {
  $('#expr').replaceChildren(...CHARACTER_EXPRESSIONS[who].map((k) => new Option(k, k)));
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

// Loop 30 FPS
let last = performance.now(), clock = 0;
function frame(now) {
  requestAnimationFrame(frame);
  if (now - last < 1000 / 30 - 2) return;
  const dt = Math.min(0.05, (now - last) / 1000);
  last = now; clock += dt;
  if (!manager.world) return;
  timeline.update(dt);
  manager.update(dt, clock);
  director.update(dt);
  audio.footsteps(dt, Object.values(manager.actors).some((a) => a.action.startsWith('jalan') || a.action === 'lari'));
  engine.render();
  $('#status').textContent = `${SCENES[manager.id][0]} · ${SHOT_LABELS[shotName] ?? shotName}`;
}
load('studio');
requestAnimationFrame(frame);
window.studio = { load, cut, manager };
