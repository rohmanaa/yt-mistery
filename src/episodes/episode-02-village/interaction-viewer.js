// Showcase interaksi lingkungan EP02 (Stage 05E fase 1): pintu depan rumah Ari.
// Memakai Engine, createVillage, dan registry yang sama dengan tes; tidak membuat renderer baru.
import { Engine } from '../../core/Engine.js';
import { createVillage } from './environment/village.js';
import { InteractionRegistry } from './environment/interaction/registry.js';
import { registerHouseInteractions } from './environment/interaction/index.js';
import { houseRoot } from './environment/interaction/houseDoors.js';
import { addCurtain } from './environment/house.js';
import { buildHouseNav } from './environment/interaction/houseNav.js';
import { createCharacter } from '../../characters/CharacterFactory.js';
import { registerWarung } from './environment/interaction/warung.js';
import * as THREE_ from 'three';
import * as CAST from '../../characters/index.js';

const $ = (s) => document.querySelector(s);
const engine = new Engine($('#stage'));
const village = createVillage('normal', { car: false });
engine.scene.add(village.group);
village.group.updateMatrixWorld(true);

const registry = new InteractionRegistry();
const events = [];
// Tirai hanya di showcase (opt-in): addCurtain tidak dipakai di adegan desa utama.
const house = registerHouseInteractions(registry, village.house, {
  onEvent: (e) => { events.push(e); renderLog(); }, // hook suara/efek: di sini dicatat
  curtainPanels: addCurtain(houseRoot(village.house)),
});
const { door, exterior, interior, windows, curtains } = house;

const SHOTS = {
  'pintu-luar': { from: [0, 1.7, 6.5], look: [0, 1.4, 0], fov: 42 },
  'pintu-dalam': { from: [0, 1.7, -4.5], look: [0, 1.4, 1], fov: 50 },
  'jendela-dalam': { from: [2.6, 1.6, -5.2], look: [2.6, 2.0, -10], fov: 55 },
  warung: { from: [-7, 2.2, 20], look: [-16, 1.3, 20], fov: 50 },
  basement: { from: [-4.3, 1.5, -5.2], look: [-6, 0.9, -7.8], fov: 55 },
  'warung-atas': { from: [-16, 13, 20.4], look: [-16, 0.5, 20], fov: 60 },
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
  if (cmd === 'basement-open') house.basement.open();
  else if (cmd === 'basement-close') house.basement.close();
  else if (cmd === 'open') door.open();
  else if (cmd === 'close') door.close();
  else if (cmd === 'toggle') door.toggle();
  else throw new Error('perintah tidak dikenal: ' + cmd);
  renderStatus();
};
const actWindows = (open) => { for (const w of windows) (open ? w.open() : w.close()); };
const actCurtains = (open) => { for (const c of curtains) (open ? c.open() : c.close()); };
const actLight = (on) => house.light.set(on);

const buttons = (el, entries, onPick) => el.replaceChildren(...entries.map(([key, label]) => {
  const b = document.createElement('button'); b.textContent = label; b.onclick = () => onPick(key); return b;
}));
buttons($('#acts'), [['open', 'Buka pintu'], ['close', 'Tutup pintu'], ['toggle', 'Ganti'], ['basement-open', 'Buka basement'], ['basement-close', 'Tutup basement']], act);
buttons($('#more'), [['w-open', 'Buka jendela'], ['w-close', 'Tutup jendela'], ['c-open', 'Buka tirai'], ['c-close', 'Tutup tirai'], ['l-on', 'Nyalakan lampu'], ['l-off', 'Matikan lampu']], (k) => ({
  'w-open': () => actWindows(true), 'w-close': () => actWindows(false),
  'c-open': () => actCurtains(true), 'c-close': () => actCurtains(false),
  'l-on': () => actLight(true), 'l-off': () => actLight(false),
})[k]());
buttons($('#shots'), Object.keys(SHOTS).map((k) => [k, k]), (k) => shot(k));

// Pemeriksaan jangkauan dari sisi luar, menghadap pintu (yaw π), dan dari sisi yang salah (yaw 0).
const reachInfo = () => {
  const ok = registry.canUse('ari.pintu-depan', exterior, Math.PI);
  const wrong = registry.canUse('ari.pintu-depan', exterior, 0);
  return { dariLuar: ok.reason, menghadapSalah: wrong.reason, jarakKeGagang: registry.get('ari.pintu-depan').position.distanceTo(exterior).toFixed(2) };
};

const pct = (v) => `${Math.round(v * 100)}%`;
function renderStatus() {
  const s = door.state();
  const win = windows.map((w) => pct(w.value)).join(' / ');
  const bs = house.basement.state();
  const cur = curtains.map((c) => pct(c.value)).join(' / ');
  const nav = buildHouseNav(village.house);
  const route = nav.grid.findPath(exterior, interior) ? 'ada' : 'tidak ada';
  $('#status').textContent = `Pintu: ${s.moving ? 'bergerak' : s.value >= 0.98 ? 'terbuka' : s.value <= 0.02 ? 'tertutup' : 'setengah'} (${pct(s.value)}) · menghalangi: ${s.blocks ? 'ya' : 'tidak'}\nJendela kiri/kanan: ${win} · Tirai kiri/kanan: ${cur} · Lampu: ${house.light.on ? 'nyala' : 'mati'}\nBasement: ${pct(bs.value)} ${bs.blocks ? 'menghalangi' : 'terbuka'} · Jalur luar→dalam: ${route} · jangkauan: ${JSON.stringify(reachInfo())}`;
}
function renderLog() { $('#log').textContent = events.map((e) => `${e.id}: ${e.type}${e.value !== undefined ? ` (${e.value.toFixed(2)})` : ''}`).join('\n'); }

let last = performance.now();
let paused = false; // saat merekam, render otomatis dimatikan agar snap tidak menunggu
function tick(now) {
  const dt = Math.min(0.05, (now - last) / 1000); last = now;
  door.update(dt);
  house.basement.update(dt);
  for (const w of windows) w.update(dt);
  for (const c of curtains) c.update(dt);
  renderStatus();
  if (!paused) engine.render();
  requestAnimationFrame(tick);
}
requestAnimationFrame(tick);

// Karakter uji: berjalan dari luar ke dalam rumah lewat grid navigasi rumah (lokomosi natural).
// Penempatan karakter: lompatan posisi > 0,6 m dianggap teleportasi oleh locomotion (kaki ditanam ulang),
// jadi posisi baru harus disalin ke loco.last agar perintah jalan tidak dihapus.
export function placeCharacter(a, x, z, yaw = 0) {
  a.ch.object.position.set(x, 0, z);
  a.ch.object.rotation.y = yaw;
  a.loco.last.copy(a.ch.object.position);
}
let walker = null;
function spawnWalker(who = 'ari') {
  if (walker) { engine.scene.remove(walker.ch.object); }
  walker = createCharacter(CAST[who]).useNatural(buildHouseNav(village.house).grid);
  placeCharacter(walker, exterior.x, exterior.z, Math.PI);
  engine.scene.add(walker.ch.object);
  return walker;
}
function walkTo(point) { walker.walkTo(point.x, point.z, 'jalan'); return walker.loco.blocked !== true; }
function stepWalk(sec) { for (let i = 0; i < Math.round(sec * 30); i++) walker.update(1 / 30); return walkerPos(); }
const walkerPos = () => (walker ? { x: walker.ch.object.position.x, z: walker.ch.object.position.z, blocked: !!walker.loco.blocked, moving: !!walker.loco.moving } : null);

// Warung Bu Sari: titik interaksi didaftarkan; penanda debug (kotak merah = objek, hijau = titik berdiri).
const warungPoints = registerWarung(registry);
let warungMarks = null;
function markWarung(on) {
  if (!on && warungMarks) { engine.scene.remove(warungMarks); warungMarks = null; return; }
  if (!on || warungMarks) return;
  warungMarks = new THREE_.Group();
  const box = new THREE_.BoxGeometry(0.16, 0.16, 0.16);
  const red = new THREE_.MeshBasicMaterial({ color: 0xff3355, depthTest: false });
  const green = new THREE_.MeshBasicMaterial({ color: 0x33ff66, depthTest: false });
  for (const { def, item, standPos } of warungPoints) {
    const a = new THREE_.Mesh(box, red); a.position.copy(item.position); a.name = def.id; warungMarks.add(a);
    const b = new THREE_.Mesh(box, green); b.position.set(standPos.x, 0.08, standPos.z); warungMarks.add(b);
  }
  // cahaya ambient hanya untuk pemeriksaan debug; dilepas lagi saat penanda dimatikan
  warungMarks.add(new THREE_.AmbientLight(0xffffff, 1.6));
  engine.scene.add(warungMarks);
}

window.api = {
  markWarung,
  warungCanUse: (id, side) => { const w = warungPoints.find((x) => x.def.id === id); return w ? registry.canUse(id, w.standPos, w.yaw + (side ? 0 : Math.PI)).reason : null; },
  spawnWalker, walkTo, stepWalk, walkerPos,
  walkerCharacter: () => walker,
  ready: true, act, shot, pause: (on) => { paused = !!on; }, actWindows, actCurtains, actLight,
  windows: () => windows.map((w) => w.state()), curtains: () => curtains.map((c) => c.state()), light: () => ({ on: house.light.on }),
  route: () => !!buildHouseNav(village.house).grid.findPath(exterior, interior),
  state: () => door.state(),
  /** Majukan simulasi pintu tanpa render (langkah 1/60 detik), untuk uji deterministik. */
  advance: (sec) => { for (let i = 0; i < Math.round(sec * 60); i++) { door.update(1 / 60); house.basement.update(1 / 60); for (const w of windows) w.update(1 / 60); for (const c of curtains) c.update(1 / 60); } renderStatus(); return door.state(); },
  /** Render satu frame lalu ambil kanvasnya dalam tugas yang sama (aman di headless). */
  snap: () => { engine.render(); return engine.renderer.domElement.toDataURL('image/png'); },
  reach: () => reachInfo(),
  events: () => events.slice(),
  points: () => ({ exterior: exterior.toArray(), interior: interior.toArray() }),
};
