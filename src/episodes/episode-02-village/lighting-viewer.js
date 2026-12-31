// Halaman pamer cahaya EP02: satu desa, kamera tetap, hanya cahaya dan cuaca yang berganti.
import { Engine } from '../../core/Engine.js';
import { createVillage } from './environment/village.js';
import { createLighting } from './environment/lighting/controller.js';
import { PRESETS, TIMES, WEATHERS } from './environment/lighting/presets.js';
import { SCENES } from './scenes/index.js';

const $ = (s) => document.querySelector(s);
const engine = new Engine($('#stage'));
engine.bokeh.enabled = false;
const village = createVillage('normal');
engine.scene.add(village.group);
let thunderAt = 0;
const light = createLighting(engine, village, { onThunder: () => { thunderAt = performance.now(); window.dispatchEvent(new CustomEvent('ep02:thunder')); } });
// kamera pratinjau sama dengan ep02.html
const temp = SCENES.desaSiang.build();
const SHOTS = temp.shots;
temp.group.traverse((o) => o.geometry?.dispose());
const NAMES = ['pusat-desa', 'warung-bu-sari', 'rumah-ari', 'jalan', 'jalan desa', 'hutan-desa', 'pos-ronda', 'isometrik'];
let current = 'pusat-desa';

const buttons = (el, entries, onPick, active) => el.replaceChildren(...entries.map(([key, label]) => {
  const b = document.createElement('button');
  b.textContent = label;
  b.setAttribute('aria-pressed', key === active);
  b.onclick = () => { onPick(key); refresh(); };
  return b;
}));
function shot(name) {
  const s = typeof name === 'string' ? SHOTS[name] : name;
  if (typeof name === 'string') current = name;
  engine.camera.position.set(...s.from);
  engine.camera.fov = s.fov;
  engine.camera.updateProjectionMatrix();
  engine.camera.lookAt(...s.look);
  light.frame(s.from, s.look);
  if (s.noFog) engine.scene.fog = null;
}
const SLIDERS = [['intensity', 'Intensitas cahaya', 0.3, 1.8], ['fogIntensity', 'Kabut', 0, 2.5], ['rain', 'Lebat hujan', 0, 1], ['wind', 'Kekuatan angin', 0, 1]];
$('#sliders').innerHTML = SLIDERS.map(([k, label, min, max]) => `<label class="slider"><span>${label}</span><input type="range" id="s-${k}" min="${min}" max="${max}" step="0.05"></label>`).join('');
for (const [k] of SLIDERS) $(`#s-${k}`).oninput = (e) => light.set(k, Number(e.target.value));
function refresh() {
  const { preset, time, weather, settings, config } = light.state;
  buttons($('#presets'), Object.entries(PRESETS).map(([k, v]) => [k, v.label]), (k) => light.applyPreset(k), preset);
  buttons($('#shots'), NAMES.map((n) => [n, n]), shot, current);
  buttons($('#times'), Object.entries(TIMES).map(([k, v]) => [k, v.label]), (k) => light.setTime(k), time);
  buttons($('#weathers'), Object.entries(WEATHERS).map(([k, v]) => [k, v.label]), (k) => light.setWeather(k), weather);
  buttons($('#toggles'), [['street', 'Lampu jalan'], ['interior', 'Lampu rumah'], ['fog', 'Kabut'], ['shadows', 'Bayangan'], ['autoLightning', 'Petir otomatis']], (k) => light.set(k, !light.state.settings[k]), null);
  [...$('#toggles').children].forEach((b, i) => b.setAttribute('aria-pressed', settings[['street', 'interior', 'fog', 'shadows', 'autoLightning'][i]]));
  for (const [k] of SLIDERS) $(`#s-${k}`).value = settings[k] ?? config[k];
  $('#quality').value = settings.quality;
  if (SHOTS[current].noFog) engine.scene.fog = null;
}
$('#quality').onchange = (e) => { light.set('quality', e.target.value); refresh(); };
$('#strike').onclick = () => light.trigger();
$('#reset').onclick = () => { light.reset(); refresh(); };
// pengguna yang mengurangi gerak: petir otomatis mati sejak awal
if (matchMedia('(prefers-reduced-motion: reduce)').matches) light.set('autoLightning', false);
const query = new URLSearchParams(location.search);
if (PRESETS[query.get('preset')]) light.applyPreset(query.get('preset'));
shot(SHOTS[query.get('loc')] ? query.get('loc') : current);
refresh();
window.ep02light = { light, engine, shot, render: () => engine.render(), stop: false };
let last = performance.now();
requestAnimationFrame(function tick(now) {
  if (window.ep02light.stop) return;
  light.update(Math.min(0.1, (now - last) / 1000));
  last = now;
  $('#status').textContent = thunderAt && now - thunderAt < 1500 ? 'guntur' : '';
  engine.render();
  requestAnimationFrame(tick);
});
