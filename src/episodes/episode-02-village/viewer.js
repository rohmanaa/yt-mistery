// Pratinjau blockout EP02: pilih lokasi dan sudut kamera. Terpisah dari aplikasi EP01.
import { Engine } from '../../core/Engine.js';
import { Scene } from '../../core/Scene.js';
import { SCENES } from './scenes/index.js';

const $ = (s) => document.querySelector(s);
const engine = new Engine($('#stage'));
engine.bokeh.enabled = false;
let scene;
const buttons = (el, entries, onPick, active) => el.replaceChildren(...entries.map(([key, label]) => {
  const b = document.createElement('button');
  b.textContent = label;
  b.setAttribute('aria-pressed', key === active);
  b.onclick = () => onPick(key);
  return b;
}));
function shot(name) {
  const s = scene.world.shots[name];
  engine.camera.position.set(...s.from);
  engine.camera.fov = s.fov;
  engine.camera.updateProjectionMatrix();
  engine.camera.lookAt(...s.look);
  engine.scene.fog = s.noFog ? null : engine.fog;
  buttons($('#shots'), Object.keys(scene.world.shots).map((k) => [k, k]), shot, name);
}
function load(id, name) {
  scene?.exit(); scene?.dispose();
  scene = new Scene(id, SCENES[id]).init(engine);
  scene.enter();
  buttons($('#scenes'), Object.entries(SCENES).map(([k, v]) => [k, v.label]), load, id);
  shot(name && scene.world.shots[name] ? name : Object.keys(scene.world.shots)[0]);
}
const query = new URLSearchParams(location.search);
load(SCENES[query.get('scene')] ? query.get('scene') : 'desaSore', query.get('loc'));
window.ep02 = { load, shot, engine, render: () => engine.render() };
let last = performance.now();
requestAnimationFrame(function tick(now) {
  scene.update(Math.min(0.1, (now - last) / 1000), now / 1000);
  last = now;
  engine.render();
  requestAnimationFrame(tick);
});
