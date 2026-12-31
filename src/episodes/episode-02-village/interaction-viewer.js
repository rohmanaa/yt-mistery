// Showcase interaksi lingkungan EP02 (Stage 05E fase 1): pintu depan rumah Ari.
// Memakai Engine, createVillage, dan registry yang sama dengan tes; tidak membuat renderer baru.
import { Engine } from '../../core/Engine.js';
import { createVillage } from './environment/village.js';
import { InteractionRegistry } from './environment/interaction/registry.js';
import { registerHouseDoors } from './environment/interaction/houseDoors.js';

const $ = (s) => document.querySelector(s);
const engine = new Engine($('#stage'));
const village = createVillage('normal', { car: false });
engine.scene.add(village.group);
village.group.updateMatrixWorld(true);

const registry = new InteractionRegistry();
const events = [];
const { door, exterior, interior } = registerHouseDoors(registry, village.house, {
  onEvent: (e) => { events.push(e); renderLog(); }, // hook suara/efek: di sini dicatat
});

const SHOTS = {
  'pintu-luar': { from: [0, 1.7, 6.5], look: [0, 1.4, 0], fov: 42 },
  'pintu-dalam': { from: [0, 1.7, -4.5], look: [0, 1.4, 1], fov: 50 },
  jalan: { from: [-6, 3, 14], look: [-1, 1, 0], fov: 45 },
};
let shotName = 'pintu-luar';
function shot(name) {
  const s = SHOTS[name]; if (!s) throw new Error('bidikan tidak dikenal: ' + name);
  shotName = name;
  engine.camera.position.set(...s.from); engine.camera.fov = s.fov;
  engine.camera.updateProjectionMatrix(); engine.camera.lookAt(...s.look);
}
shot(shotName);

const act = (cmd) => {
  if (cmd === 'open') door.open();
  else if (cmd === 'close') door.close();
  else if (cmd === 'toggle') door.toggle();
  else throw new Error('perintah tidak dikenal: ' + cmd);
  renderStatus();
};

const buttons = (el, entries, onPick) => el.replaceChildren(...entries.map(([key, label]) => {
  const b = document.createElement('button'); b.textContent = label; b.onclick = () => onPick(key); return b;
}));
buttons($('#acts'), [['open', 'Buka pintu'], ['close', 'Tutup pintu'], ['toggle', 'Ganti']], act);
buttons($('#shots'), Object.keys(SHOTS).map((k) => [k, k]), (k) => shot(k));

// Pemeriksaan jangkauan dari sisi luar, menghadap pintu (yaw π), dan dari sisi yang salah (yaw 0).
const reachInfo = () => {
  const ok = registry.canUse('ari.pintu-depan', exterior, Math.PI);
  const wrong = registry.canUse('ari.pintu-depan', exterior, 0);
  return { dariLuar: ok.reason, menghadapSalah: wrong.reason, jarakKeGagang: registry.get('ari.pintu-depan').position.distanceTo(exterior).toFixed(2) };
};

function renderStatus() {
  const s = door.state();
  $('#status').textContent = `Pintu: ${s.moving ? 'bergerak' : s.value >= 0.98 ? 'terbuka' : s.value <= 0.02 ? 'tertutup' : 'setengah'} · ${Math.round(s.value * 100)}% · menghalangi: ${s.blocks ? 'ya' : 'tidak'} · jangkauan: ${JSON.stringify(reachInfo())}`;
}
function renderLog() { $('#log').textContent = events.map((e) => `${e.type} (${e.value.toFixed(2)})`).join('\n'); }

let last = performance.now();
function tick(now) {
  const dt = Math.min(0.05, (now - last) / 1000); last = now;
  door.update(dt);
  renderStatus();
  engine.render();
  requestAnimationFrame(tick);
}
requestAnimationFrame(tick);

window.api = {
  ready: true, act, shot,
  state: () => door.state(),
  /** Majukan simulasi pintu tanpa render (langkah 1/60 detik), untuk uji deterministik. */
  advance: (sec) => { for (let i = 0; i < Math.round(sec * 60); i++) door.update(1 / 60); renderStatus(); return door.state(); },
  /** Render satu frame lalu ambil kanvasnya dalam tugas yang sama (aman di headless). */
  snap: () => { engine.render(); return engine.renderer.domElement.toDataURL('image/png'); },
  reach: () => reachInfo(),
  events: () => events.slice(),
  points: () => ({ exterior: exterior.toArray(), interior: interior.toArray() }),
};
