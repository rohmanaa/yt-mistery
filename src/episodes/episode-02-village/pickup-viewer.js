// QC ambil & taruh (05E fase 6 langkah 2): pickup.html. Skenario sama dengan test, langkah tetap 1/60 dtk.
import * as THREE from 'three';
import { Engine } from '../../core/Engine.js';
import { Builder } from '../../core/AssetManager.js';
import { createCharacter } from '../../characters/CharacterFactory.js';
import * as CAST from '../../characters/index.js';
import { buildHouseShell, furnishHouse } from './environment/house.js';
import { palmPoint } from './environment/interaction/physical/handleContact.js';
import { startScenario, PLAN } from './environment/interaction/physical/pickupScenario.js';

const $ = (s) => document.querySelector(s);
const query = new URLSearchParams(location.search);
const who = ['ari', 'lina', 'father', 'mother'].includes(query.get('who')) ? query.get('who') : 'ari';
const engine = new Engine($('#stage'));
engine.bokeh.enabled = false;
const b = new Builder(), house = buildHouseShell(b, 'normal');
furnishHouse(b);
const room = b.build();
house.roof.visible = false;
const lights = engine.applyLook({ bg: 0x0b0e14, fog: null, hemi: [0xe4ecff, 0x6a5440, 2.4], exposure: 1.15, bloom: 0.15, grade: {} });
for (const [x, z] of [[-1.6, -3], [3, -1.8]]) { const l = new THREE.PointLight(0xfff0dc, 7, 9, 1.2); l.position.set(x, 2.6, z); lights.add(l); }
engine.scene.add(room, lights);

const marker = (color, r) => { const m = new THREE.Mesh(new THREE.SphereGeometry(r, 12, 8), new THREE.MeshBasicMaterial({ color, depthTest: false })); m.renderOrder = 10; m.visible = false; engine.scene.add(m); return m; };
const marks = { palm: marker(0x33ff66, 0.018), target: marker(0xff3355, 0.024), pivot: marker(0xffdd33, 0.016), root: marker(0x33bbff, 0.04) };

let actor, item, session, debug, time = 0, view = 'tigaperempat', showDebug = false, playing = true, thing = query.get('item') === 'kardus' ? 'kardus' : 'ember';
function reset() {
  if (actor) engine.scene.remove(actor.ch.object);
  item?.removeFromParent();
  actor = createCharacter(CAST[who]);
  debug = {}; time = 0;
  ({ item, session } = startScenario(actor, engine.scene, { item: thing, debug }));
}
function step() { actor.update(1 / 60); session.update(1 / 60); engine.scene.updateMatrixWorld(true); time += 1 / 60; }

const V = (...a) => new THREE.Vector3(...a);
/** Kamera menempel pada lokasi yang sedang dikerjakan: meja sebelum dibawa, kardus sesudahnya. */
const spot = () => (['MOVING', 'LOWERING', 'RELEASING', 'RECOVERING', 'COMPLETE'].includes(session.state) ? PLAN.to : PLAN.from);
const side = () => (spot() === PLAN.from ? 1 : -1); // arah hadap: meja -z, kardus +x
/** Saat berjalan, kamera dekat mengikuti karakter. */
const follow = () => { const p = actor.ch.object.position; const from = p.clone().add(V(-0.4, 2.1, 1.9)); from.z = Math.min(from.z, -0.15); return [from, p.clone().add(V(0, 0.8, 0)), 48]; };
const at = (view) => (session.state === 'MOVING' ? follow() : view);
const VIEWS = {
  depan: () => at(side() > 0 ? [V(-0.15, 1.5, -5.75), V(-1.2, 0.95, -4.4), 46] : [V(5.2, 1.7, -0.15), V(3.6, 0.8, -0.95), 50]),
  samping: () => at(side() > 0 ? [V(1.4, 1.3, -4.35), V(-1.1, 0.85, -4.35), 38] : [V(3.6, 1.35, -3.5), V(3.65, 0.75, -0.9), 38]),
  tigaperempat: () => at(side() > 0 ? [V(0.9, 2.1, -2.5), V(-1.2, 0.85, -4.4), 42] : [V(2.7, 1.75, -0.12), V(3.8, 0.7, -1.05), 52]),
  /** Seluruh tubuh dari samping dekat karakter. */
  penuh: () => { const p = actor.ch.object.position, yaw = actor.ch.object.rotation.y; const from = p.clone().add(V(Math.cos(yaw) * 2.6, 1.5, -Math.sin(yaw) * 2.6)); from.z = Math.min(from.z, -0.15); return [from, p.clone().add(V(0, 0.75, 0)), 44]; },
  /** Badan dan kaki. */
  kaki: () => { const p = actor.ch.object.position, yaw = actor.ch.object.rotation.y; const from = p.clone().add(V(Math.cos(yaw) * 1.7 + Math.sin(yaw) * 0.5, 0.75, -Math.sin(yaw) * 1.7 + Math.cos(yaw) * 0.5)); from.z = Math.min(from.z, -0.15); return [from, p.clone().add(V(0, 0.55, 0)), 44]; },
  badan: () => [V(1.0, 8.6, -0.1), V(0.9, 0.2, -3.0), 56],
  dekat: () => { const p = item.getWorldPosition(V()); return [p.clone().add(side() > 0 ? V(-0.55, 0.45, -0.45) : V(0.25, 0.5, -0.65)), p.add(V(0, 0.08, 0)), 44]; },
};
function draw() {
  engine.scene.updateMatrixWorld(true);
  const [from, look, fov] = VIEWS[view]();
  engine.camera.position.copy(from); engine.camera.fov = fov; engine.camera.updateProjectionMatrix(); engine.camera.lookAt(look);
  const palm = palmPoint(actor);
  marks.palm.position.copy(palm); marks.target.position.copy(debug.target ?? palm); item.getWorldPosition(marks.pivot.position); marks.root.position.copy(actor.ch.object.position);
  for (const m of Object.values(marks)) m.visible = showDebug;
  engine.render();
  const info = { fase: session.state, waktu: +time.toFixed(2), jarak: debug.target ? palm.distanceTo(debug.target) : null, dipegang: session.held };
  $('#status').textContent = `${who} · ${thing} · ${info.fase} · t ${info.waktu}s · dipegang ${info.dipegang ? 'ya' : 'tidak'}`
    + (showDebug ? `\nhijau = telapak, merah = titik genggam, kuning = pivot benda, biru = akar karakter · jarak ${info.jarak === null ? '-' : (info.jarak * 100).toFixed(1) + ' cm'}` : '');
  return info;
}
const MOMENTS = {
  ambil: () => session.state === 'CONTACTING',
  angkat: () => session.state === 'HOLDING',
  bawa: () => session.state === 'MOVING' && actor.ch.object.position.x > 0.8,
  taruh: () => session.state === 'LOWERING' && actor.body.crouch >= 0 && time > 0,
  lepas: () => session.state === 'RELEASING',
  selesai: () => session.state === 'COMPLETE',
};
function moment(name) {
  playing = false; reset();
  for (let i = 0; i < 2400 && !MOMENTS[name](); i++) step();
  if (name === 'taruh') for (let i = 0; i < 90 && session.state === 'LOWERING'; i++) step();
  if (name === 'lepas') for (let i = 0; i < 12; i++) step();
  if (name === 'selesai') for (let i = 0; i < 40; i++) step();
  return draw();
}
const buttons = (el, entries) => el.replaceChildren(...entries.map(([label, fn]) => { const x = document.createElement('button'); x.textContent = label; x.onclick = fn; return x; }));
buttons($('#views'), [...Object.keys(VIEWS).map((k) => [k, () => { view = k; draw(); }]), ['debug', () => { showDebug = !showDebug; draw(); }], ['ganti benda', () => { thing = thing === 'ember' ? 'kardus' : 'ember'; reset(); playing = true; }]]);
buttons($('#moments'), [...Object.keys(MOMENTS).map((k) => [k, () => moment(k)]), ['putar', () => { reset(); playing = true; }]]);

reset();
let last = performance.now(), owed = 0;
requestAnimationFrame(function tick(now) {
  if (playing) {
    owed = Math.min(0.1, owed + (now - last) / 1000);
    for (; owed >= 1 / 60; owed -= 1 / 60) step();
    draw();
    if (time > 24) reset();
  }
  last = now;
  requestAnimationFrame(tick);
});
const png = () => engine.renderer.domElement.toDataURL('image/jpeg', 0.9);
window.qc = {
  start(name, dbg = false) { playing = false; view = name; showDebug = dbg; reset(); },
  frame(n) { for (let i = 0; i < n; i++) step(); return { ...draw(), png: png() }; },
  shot(name, v, dbg = false) { view = v; showDebug = dbg; const info = moment(name); return { ...info, png: png() }; },
};
