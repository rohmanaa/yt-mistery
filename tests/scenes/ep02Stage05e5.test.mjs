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
const { houseRoot } = await import('../../src/episodes/episode-02-village/environment/interaction/houseDoors.js');

const settle = (d, sec = 4) => { for (let i = 0; i < sec * 60; i++) d.update(1 / 60); };
const countMeshes = (root) => { let n = 0; root.traverse((o) => { if (o.isMesh) n++; }); return n; };
function fixture() {
  const v = createVillage('normal', { car: false });
  v.group.updateMatrixWorld(true);
  const registry = new InteractionRegistry();
  const api = registerHouseInteractions(registry, v.house, {});
  return { v, registry, api };
}

test('engsel pintu basement tetap di tempat; daun bergerak ke dalam rumah (+x) saat terbuka', () => {
  const { api, v } = fixture();
  const hinge0 = api.basement.pivot.getWorldPosition(new THREE.Vector3());
  const tip0 = api.basement.pivot.localToWorld(new THREE.Vector3(0, 0, HOUSE.hiddenDoor.w));
  api.basement.open(); settle(api.basement);
  const hinge1 = api.basement.pivot.getWorldPosition(new THREE.Vector3());
  const tip1 = api.basement.pivot.localToWorld(new THREE.Vector3(0, 0, HOUSE.hiddenDoor.w));
  assert.ok(hinge0.distanceTo(hinge1) < 1e-9, 'engsel tidak bergerak');
  assert.ok(Math.abs(hinge0.x + HOUSE.w / 2) < 1e-6 && Math.abs(hinge0.z - (HOUSE.hiddenDoor.z - HOUSE.hiddenDoor.w / 2)) < 1e-6, `engsel di (${hinge0.x}, ${hinge0.z})`);
  assert.ok(tip1.x > tip0.x + 0.5, `tepi bebas harus masuk rumah (x ${tip0.x.toFixed(2)} -> ${tip1.x.toFixed(2)})`);
  assert.ok(tip1.x <= -HOUSE.w / 2 + HOUSE.hiddenDoor.w + 0.05, 'daun tidak melewati panjang daunnya');
  assert.ok(v.house.doors.hidden, 'pivot asli tetap');
});

test('status collision: pintu basement tertutup menghalangi; terbuka penuh tidak', () => {
  const { api } = fixture();
  assert.equal(api.basement.state().blocks, true);
  api.basement.open(); settle(api.basement);
  assert.equal(api.basement.state().blocks, false);
  api.basement.close(); settle(api.basement);
  assert.equal(api.basement.state().blocks, true);
});

test('pintu basement terdaftar: tipe door, jangkauan dari dalam rumah, arah yang benar', () => {
  const { api, registry } = fixture();
  assert.equal(registry.get('ari.pintu-basement').type, 'door');
  assert.deepEqual(registry.canUse('ari.pintu-basement', api.basementStand, api.basementStand.x < 0 ? -Math.PI / 2 : 0), { ok: true, reason: 'ok' });
  assert.equal(registry.canUse('ari.pintu-basement', api.basementStand, Math.PI / 2).reason, 'arah', 'menghadap salah');
  assert.equal(registry.canUse('ari.pintu-basement', api.basementStand.clone().add(new THREE.Vector3(0, 0, 6)), -Math.PI / 2).reason, 'jauh');
});

test('navigasi: pintu basement tertutup menutup lubang; terbuka membuka jalur ke luar rumah', () => {
  const { v, api } = fixture();
  const inside = new THREE.Vector3(-4.6, 0, HOUSE.hiddenDoor.z);
  const outside = new THREE.Vector3(-7.0, 0, HOUSE.hiddenDoor.z);
  assert.equal(buildHouseNav(v.house).grid.findPath(inside, outside), null, 'tertutup: tidak ada jalur');
  api.basement.open(); settle(api.basement);
  const { grid, basementClosed } = buildHouseNav(v.house);
  assert.equal(basementClosed, false);
  const path = grid.findPath(inside, outside);
  assert.ok(path && path.length > 0, 'terbuka: ada jalur');
  const cross = path.some((p) => p.x < -HOUSE.w / 2 && Math.abs(p.z - HOUSE.hiddenDoor.z) < HOUSE.hiddenDoor.w);
  assert.ok(cross, 'jalur melewati lubang basement');
});

test('locomotion Ari: tertutup menghalangi; terbuka bisa dilewati tanpa menembus daun', () => {
  const { v, api } = fixture();
  const walk = (from, to) => {
    const nav = buildHouseNav(v.house).grid;
    const a = createCharacter(CAST.ari).useNatural(nav);
    a.ch.object.position.set(from.x, 0, from.z); a.loco.last.copy(a.ch.object.position);
    v.group.add(a.ch.object);
    a.walkTo(to.x, to.z, 'jalan');
    let inside = 0;
    for (let i = 0; i < 30 * 25; i++) {
      a.update(1 / 30);
      if (nav.hits(a.ch.object.position.x, a.ch.object.position.z)) inside++;
      if (!a.loco.moving && i > 45) break;
    }
    const end = a.ch.object.position.clone();
    v.group.remove(a.ch.object);
    return { blocked: !!a.loco.blocked, end, inside };
  };
  const from = new THREE.Vector3(-4.6, 0, HOUSE.hiddenDoor.z), to = new THREE.Vector3(-7.0, 0, HOUSE.hiddenDoor.z);
  const closed = walk(from, to);
  assert.equal(closed.blocked, true);
  assert.ok(Math.abs(closed.end.x - from.x) < 0.1, 'tidak bergerak');
  assert.equal(closed.inside, 0, 'tidak masuk rintangan');
  api.basement.open(); settle(api.basement);
  const open = walk(from, to);
  assert.equal(open.blocked, false);
  assert.ok(open.end.x < -HOUSE.w / 2, `sampai di luar (x ${open.end.x.toFixed(2)})`);
  assert.equal(open.inside, 0, 'tidak menembus rintangan');
});

test('tidak ada geometri baru dari pendaftaran; rumah tidak berubah', () => {
  const v = createVillage('normal', { car: false });
  const before = countMeshes(houseRoot(v.house));
  registerHouseInteractions(new InteractionRegistry(), v.house, {});
  assert.equal(countMeshes(houseRoot(v.house)), before);
});

test('cleanup: dispose mengembalikan pintu basement tertutup dan menghapus id-nya', () => {
  const { api, registry } = fixture();
  api.basement.open(); settle(api.basement);
  api.dispose();
  assert.equal(api.basement.pivot.rotation.y, 0);
  assert.equal(registry.get('ari.pintu-basement'), null);
});
