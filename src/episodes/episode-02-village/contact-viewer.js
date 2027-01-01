// QC kontak tangan (05E fase 6): contact.html. Engine, cangkang rumah, dan generator yang sama dengan test.
// Simulasi langkah tetap 1/60 dtk, jadi setiap saat bisa diulang persis.
import * as THREE from 'three';
import { Engine } from '../../core/Engine.js';
import { Builder } from '../../core/AssetManager.js';
import { createCharacter } from '../../characters/CharacterFactory.js';
import * as CAST from '../../characters/index.js';
import { buildHouseShell, furnishHouse } from './environment/house.js';
import { InteractionRegistry } from './environment/interaction/registry.js';
import { registerBasementDoor } from './environment/interaction/basement.js';
import { handleContact, handleTarget, palmPoint, contactStance } from './environment/interaction/physical/handleContact.js';

const $ = (s) => document.querySelector(s);
const engine = new Engine($('#stage'));
engine.bokeh.enabled = false;
const b = new Builder(), house = buildHouseShell(b, 'normal');
furnishHouse(b);
const room = b.build();
house.roof.visible = false;
const lights = engine.applyLook({ bg: 0x0b0e14, fog: null, hemi: [0xe4ecff, 0x6a5440, 2.4], exposure: 1.15, bloom: 0.15, grade: {} });
const key = new THREE.PointLight(0xfff0dc, 7, 9, 1.2);
key.position.set(-3.6, 2.4, -6.4);
lights.add(key);
engine.scene.add(room, lights);

const marker = (color, r) => { const m = new THREE.Mesh(new THREE.SphereGeometry(r, 12, 8), new THREE.MeshBasicMaterial({ color, depthTest: false })); m.renderOrder = 10; m.visible = false; engine.scene.add(m); return m; };
const marks = { palm: marker(0x33ff66, 0.018), target: marker(0xff3355, 0.024), solver: marker(0x33bbff, 0.016) };

let door, actor, debug, time = 0, view = 'tigaperempat', showDebug = false, playing = true;
function reset() {
  door?.dispose();
  if (actor) engine.scene.remove(actor.ch.object);
  door = registerBasementDoor(new InteractionRegistry(), house).door;
  actor = createCharacter(CAST.ari);
  const s = contactStance(door);
  actor.ch.object.position.copy(s.position); actor.ch.object.rotation.y = s.yaw; actor.loco.last.copy(s.position);
  engine.scene.add(actor.ch.object);
  debug = {}; time = 0;
  actor.perform('OpeningDoor', handleContact(actor, door, { debug }));
  step();
}
function step() { door.update(1 / 60); actor.update(1 / 60); engine.scene.updateMatrixWorld(true); time += 1 / 60; }

/** Kamera dekat mengikuti bingkai daun (gagang tetap di tengah); kamera lebar diam di ruangan. */
const local = (x, y, z) => door.pivot.localToWorld(new THREE.Vector3(x, y, z));
const VIEWS = {
  depan: () => [local(0.42, 0.1, 0.25), local(0.1, -0.02, 0.98), 40],
  samping: () => [local(0.2, 0.9, 1.0), local(0.2, -0.05, 1.05), 44],
  tigaperempat: () => [new THREE.Vector3(-2.3, 2.1, -4.9), new THREE.Vector3(-5.2, 0.65, -7.8), 44],
  badan: () => [new THREE.Vector3(-0.9, 1.2, -7.3), new THREE.Vector3(-5.2, 0.75, -7.8), 38],
};
function draw() {
  engine.scene.updateMatrixWorld(true);
  const [from, look, fov] = VIEWS[view]();
  engine.camera.position.copy(from); engine.camera.fov = fov; engine.camera.updateProjectionMatrix(); engine.camera.lookAt(look);
  const palm = palmPoint(actor), target = handleTarget(door);
  marks.palm.position.copy(palm); marks.target.position.copy(target); marks.solver.position.copy(actor.hand.point);
  for (const m of Object.values(marks)) m.visible = showDebug;
  engine.render();
  const info = { fase: debug.phase ?? 'siap', waktu: +time.toFixed(2), jarak: palm.distanceTo(target), sudut: door.value * door.openAngle * 180 / Math.PI, bobot: actor.hand.w };
  $('#status').textContent = `${info.fase} · t ${info.waktu}s · daun ${info.sudut.toFixed(0)}° · bobot tangan ${info.bobot.toFixed(2)} · telapak→gagang ${(info.jarak * 100).toFixed(1)} cm`
    + (showDebug ? '\nhijau = telapak, merah = target gagang, biru = target solver' : '');
  return info;
}
/** Ulang dari awal sampai kondisi terpenuhi. */
const MOMENTS = {
  tertutup: () => debug.phase === 'kontak' && time > 1.15,
  'mulai-buka': () => debug.phase === 'membuka' && door.value > 0.12,
  setengah: () => door.value >= 0.5,
  penuh: () => debug.phase === 'membuka' && door.value >= 0.969,
  melepas: () => debug.phase === 'lepas' && actor.hand.w < 0.55,
};
function moment(name) { playing = false; reset(); for (let i = 0; i < 900 && !MOMENTS[name](); i++) step(); return draw(); }
const buttons = (el, entries) => el.replaceChildren(...entries.map(([label, fn]) => { const x = document.createElement('button'); x.textContent = label; x.onclick = fn; return x; }));
buttons($('#views'), [...Object.keys(VIEWS).map((k) => [k, () => { view = k; draw(); }]), ['debug', () => { showDebug = !showDebug; draw(); }]]);
buttons($('#moments'), [...Object.keys(MOMENTS).map((k) => [k, () => moment(k)]), ['putar', () => { reset(); playing = true; }]]);

reset();
let last = performance.now(), owed = 0;
requestAnimationFrame(function tick(now) {
  if (playing) {
    owed = Math.min(0.1, owed + (now - last) / 1000);
    for (; owed >= 1 / 60; owed -= 1 / 60) step();
    draw();
    if (time > 7.5) reset();
  }
  last = now;
  requestAnimationFrame(tick);
});
window.qc = {
  moment,
  setView(name, dbg = false) { view = name; showDebug = dbg; },
  start() { playing = false; reset(); },
  /** Maju n langkah 1/60 lalu gambar. */
  frame(n = 2) { for (let i = 0; i < n; i++) step(); const info = draw(); return { ...info, png: engine.renderer.domElement.toDataURL('image/jpeg', 0.92) }; },
  shot(name) { const info = moment(name); return { ...info, png: engine.renderer.domElement.toDataURL('image/jpeg', 0.92) }; },
};
