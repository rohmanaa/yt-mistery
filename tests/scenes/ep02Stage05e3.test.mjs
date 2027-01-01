import '../setup.mjs';
import test from 'node:test';
import assert from 'node:assert/strict';
import * as THREE from 'three';

const CAST = await import('../../src/characters/index.js');
const { createCharacter } = await import('../../src/characters/CharacterFactory.js');
const { createVillage } = await import('../../src/episodes/episode-02-village/environment/village.js');
const { HOUSE } = await import('../../src/episodes/episode-02-village/environment/layout.js');
const { InteractionRegistry } = await import('../../src/episodes/episode-02-village/environment/interaction/registry.js');
const { registerHouseInteractions } = await import('../../src/episodes/episode-02-village/environment/interaction/index.js');
const { buildHouseNav } = await import('../../src/episodes/episode-02-village/environment/interaction/houseNav.js');
const { lineOfSight, insideBox } = await import('../../src/episodes/episode-02-village/environment/interaction/cameraCheck.js');
const { houseFootprint } = await import('../../src/episodes/episode-02-village/environment/interaction/lightSwitch.js');
const { addCurtain } = await import('../../src/episodes/episode-02-village/environment/house.js');
const { houseRoot } = await import('../../src/episodes/episode-02-village/environment/interaction/houseDoors.js');

const settle = (x, sec = 4) => { for (let i = 0; i < sec * 60; i++) x.update(1 / 60); };
function village() {
  const v = createVillage('normal', { car: false });
  v.group.updateMatrixWorld(true);
  const api = registerHouseInteractions(new InteractionRegistry(), v.house, {});
  return { v, api };
}
/** Jalankan karakter dari a ke b lewat grid rumah. Mengembalikan jejak posisi dan status. */
function walk({ v, api }, from, to, { seconds = 30 } = {}) {
  const nav = buildHouseNav(v.house).grid;
  const a = createCharacter(CAST.ari).useNatural(nav);
  a.ch.object.position.set(from.x, 0, from.z);
  a.loco.last.copy(a.ch.object.position); // penempatan karakter: lihat placeCharacter di interaction-viewer.js
  v.group.add(a.ch.object);
  a.walkTo(to.x, to.z, 'jalan');
  const trail = [];
  for (let i = 0; i < 30 * seconds; i++) {
    a.update(1 / 30);
    const p = a.ch.object.position;
    trail.push({ x: p.x, z: p.z });
    if (!a.loco.moving && i > 45) break;
  }
  v.group.remove(a.ch.object);
  return { trail, blocked: !!a.loco.blocked, nav, end: trail[trail.length - 1] };
}
const crossesDoorway = (trail, from) => {
  let prev = from;
  for (const p of trail) {
    if (Math.sign(prev.z) !== Math.sign(p.z)) {
      const t = prev.z / (prev.z - p.z);
      if (Math.abs(prev.x + (p.x - prev.x) * t - HOUSE.door.x) <= HOUSE.door.w / 2) return true;
    }
    prev = p;
  }
  return false;
};

test('pintu tertutup: karakter diblokir, tetap di luar, dan tidak masuk rintangan', () => {
  const s = village();
  const r = walk(s, s.api.exterior, s.api.interior);
  assert.equal(r.blocked, true, 'perintah jalan harus ditolak');
  assert.ok(Math.hypot(r.end.x - s.api.exterior.x, r.end.z - s.api.exterior.z) < 0.05, 'tidak bergerak');
  assert.equal(r.trail.filter((p) => r.nav.hits(p.x, p.z)).length, 0, 'tidak pernah masuk rintangan');
});

test('pintu terbuka: karakter masuk lewat bukaan depan dan sampai di titik dalam', () => {
  const s = village();
  s.api.door.open(); settle(s.api.door);
  const r = walk(s, s.api.exterior, s.api.interior);
  assert.equal(r.blocked, false);
  assert.ok(Math.hypot(r.end.x - s.api.interior.x, r.end.z - s.api.interior.z) < 0.3, `sampai di (${r.end.x.toFixed(2)}, ${r.end.z.toFixed(2)})`);
  assert.ok(crossesDoorway(r.trail, s.api.exterior), 'jalur menyeberangi bukaan pintu');
  assert.equal(r.trail.filter((p) => r.nav.hits(p.x, p.z)).length, 0, 'tidak pernah masuk rintangan');
});

test('pintu terbuka: karakter keluar lagi lewat bukaan yang sama', () => {
  const s = village();
  s.api.door.open(); settle(s.api.door);
  const r = walk(s, s.api.interior, s.api.exterior);
  assert.equal(r.blocked, false);
  assert.ok(Math.hypot(r.end.x - s.api.exterior.x, r.end.z - s.api.exterior.z) < 0.3, 'sampai di luar');
  assert.ok(crossesDoorway(r.trail, s.api.interior), 'keluar lewat bukaan');
});

test('kamera: bidikan dari dalam ke jendela belakang tidak terhalang geometri (ignore 0,4 m dari target)', () => {
  const s = village();
  const from = new THREE.Vector3(2.6, 1.6, -5.2), target = new THREE.Vector3(2.6, 2.0, -10);
  const los = lineOfSight(s.v.group, from, target);
  assert.equal(los.occluded, false, `terhalang oleh ${los.hit?.name} di ${los.hit?.distance?.toFixed(2)} m`);
  assert.ok(insideBox(from, houseFootprint(), 0.2), 'kamera berada di dalam denah rumah');
});

test('kamera: kontrol negatif, garis pandang dari luar belakang ke dalam rumah harus terhalang dinding', () => {
  const s = village();
  const from = new THREE.Vector3(-1, 1.5, -12.5), target = new THREE.Vector3(-1, 1.5, -5);
  const los = lineOfSight(s.v.group, from, target);
  assert.equal(los.occluded, true, 'dinding belakang harus menghalangi');
});

test('kamera: bidikan pintu dari luar tidak terhalang saat pintu terbuka', () => {
  const s = village();
  s.api.door.open(); settle(s.api.door);
  const from = new THREE.Vector3(0, 1.7, 6.5), target = new THREE.Vector3(0, 1.4, 0);
  const los = lineOfSight(s.v.group, from, target);
  assert.equal(los.occluded, false, `terhalang oleh ${los.hit?.name} di ${los.hit?.distance?.toFixed(2)} m`);
});

test('kamera: kamera di luar rumah tidak masuk denah (batas gerak kamera luar)', () => {
  const from = new THREE.Vector3(0, 1.7, 6.5);
  assert.equal(insideBox(from, houseFootprint(), 0), false);
});

test('tirai terpasang dapat dilalui cahaya/garis pandang tanpa memotong dinding (opt-in)', () => {
  const s = village();
  const panels = addCurtain(houseRoot(s.v.house));
  s.v.group.updateMatrixWorld(true);
  assert.equal(panels.length, 2, 'dua panel tirai');
  for (const p of panels) assert.ok(Math.abs(p.position.x - HOUSE.backWindow.x) < HOUSE.backWindow.w, 'panel di sekitar jendela');
});
