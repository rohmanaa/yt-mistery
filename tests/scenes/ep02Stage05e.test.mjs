import '../setup.mjs';
import test from 'node:test';
import assert from 'node:assert/strict';
import * as THREE from 'three';

const { createVillage } = await import('../../src/episodes/episode-02-village/environment/village.js');
const { HOUSE } = await import('../../src/episodes/episode-02-village/environment/layout.js');
const { wrapDoor, DEFAULT_OPEN_ANGLE } = await import('../../src/episodes/episode-02-village/environment/interaction/doors.js');
const { InteractionRegistry } = await import('../../src/episodes/episode-02-village/environment/interaction/registry.js');
const { registerHouseDoors } = await import('../../src/episodes/episode-02-village/environment/interaction/houseDoors.js');

const settle = (door, sec = 4) => { for (let i = 0; i < sec * 60; i++) door.update(1 / 60); };
const countMeshes = (root) => { let n = 0; root.traverse((o) => { if (o.isMesh) n++; }); return n; };

function houseFixture(opts = {}) {
  const v = createVillage('normal', { car: false });
  v.group.updateMatrixWorld(true);
  const events = [];
  const registry = new InteractionRegistry();
  const reg = registerHouseDoors(registry, v.house, { onEvent: (e) => events.push(e), ...opts });
  return { v, registry, events, ...reg };
}

test('engsel tetap: origin pivot tidak bergerak, tepi bebas daun pintu ikut berayun', () => {
  const { v, door } = houseFixture();
  const hinge0 = door.pivot.getWorldPosition(new THREE.Vector3());
  const free = new THREE.Vector3(HOUSE.door.w, 0, 0);
  const tip0 = door.pivot.localToWorld(free.clone());
  door.open(); settle(door);
  door.pivot.updateWorldMatrix(true, false);
  const hinge1 = door.pivot.getWorldPosition(new THREE.Vector3());
  const tip1 = door.pivot.localToWorld(free.clone());
  assert.ok(hinge0.distanceTo(hinge1) < 1e-9, 'engsel harus tetap di tempatnya');
  assert.ok(Math.abs(tip1.z - tip0.z) > HOUSE.door.w * 0.5, 'tepi bebas harus bergerak keluar bidang');
  assert.ok(v.house.doors.front.parent, 'pivot tetap menempel pada rumah');
});

test('sudut buka sesuai konfigurasi dan kembali ke 0 saat ditutup', () => {
  const { door } = houseFixture({ openAngle: 1.1 });
  door.open(); settle(door);
  assert.ok(Math.abs(door.pivot.rotation.y + 1.1) < 1e-3, `sudut buka ${door.pivot.rotation.y}`);
  door.close(); settle(door);
  assert.ok(Math.abs(door.pivot.rotation.y) < 1e-3, 'kembali tertutup');
});

test('sudut buka default dipakai bila tidak dikonfigurasi, dan sudut tidak valid ditolak', () => {
  const { door } = houseFixture();
  assert.equal(door.openAngle, DEFAULT_OPEN_ANGLE);
  const pivot = new THREE.Group();
  assert.throws(() => wrapDoor(pivot, { width: 1, height: 2, frameObj: new THREE.Object3D(), handleLocal: new THREE.Vector3(), openAngle: 0 }));
  assert.throws(() => wrapDoor(pivot, { width: 1, height: 2, frameObj: new THREE.Object3D(), handleLocal: new THREE.Vector3(), openAngle: 4 }));
});

test('gerak pintu monoton menuju target dan selesai tepat di target', () => {
  const { door } = houseFixture();
  door.open();
  let prev = door.value;
  for (let i = 0; i < 300; i++) {
    door.update(1 / 60);
    assert.ok(door.value >= prev - 1e-12, 'nilai tidak boleh mundur saat membuka');
    prev = door.value;
  }
  assert.equal(door.value, 1);
  assert.equal(door.moving, false);
});

test('status collision: menghalangi sampai terbuka penuh', () => {
  const { door } = houseFixture();
  assert.equal(door.state().blocks, true, 'tertutup menghalangi');
  door.open();
  door.value = 0.4; door.apply(0.4);
  assert.equal(door.state().blocks, true, 'setengah terbuka tetap menghalangi');
  settle(door);
  assert.equal(door.state().blocks, false, 'terbuka penuh tidak menghalangi');
});

test('hook suara: mulai dan selesai hanya sekali per gerakan, tidak per frame', () => {
  const { door, events } = houseFixture();
  door.open(); door.open(); door.open();
  settle(door);
  door.close(); door.close(); settle(door);
  const types = events.map((e) => e.type);
  assert.deepEqual(types, ['mulai-buka', 'terbuka', 'mulai-tutup', 'tertutup']);
});

test('kontrak Door kompatibel dengan Interaction.js (value, target, dir, frame, handle, apply)', () => {
  const { door } = houseFixture();
  for (const k of ['value', 'target', 'dir', 'width', 'height', 'passable']) assert.notEqual(door[k], undefined, k);
  assert.equal(typeof door.apply, 'function');
  assert.ok(door.frame.pivot.isObject3D, 'frame.pivot harus Object3D');
  assert.ok(door.handle.isObject3D, 'handle harus Object3D');
  assert.equal(door.passable, true);
});

test('registry: id ganda, tipe salah, dan reach tidak valid ditolak', () => {
  const r = new InteractionRegistry();
  r.register({ id: 'a', type: 'door', position: [0, 0, 0], yaw: 0, reach: 1 });
  assert.throws(() => r.register({ id: 'a', type: 'door', position: [0, 0, 0], yaw: 0, reach: 1 }));
  assert.throws(() => r.register({ id: 'b', type: 'pintu', position: [0, 0, 0], yaw: 0, reach: 1 }));
  assert.throws(() => r.register({ id: 'c', type: 'door', position: [0, 0, 0], yaw: 0, reach: 0 }));
  assert.throws(() => r.register({ id: 'd', type: 'door', position: [NaN, 0, 0], yaw: 0, reach: 1 }));
});

test('registry: nearest hanya mengembalikan item dalam jangkauan', () => {
  const r = new InteractionRegistry();
  r.register({ id: 'kursi', type: 'seat', position: [0, 0, 0], yaw: 0, reach: 1 });
  assert.equal(r.nearest(new THREE.Vector3(0.5, 0, 0)).item.id, 'kursi');
  assert.equal(r.nearest(new THREE.Vector3(2, 0, 0)), null);
  assert.equal(r.nearest(new THREE.Vector3(0.5, 0, 0), { type: 'door' }), null, 'filter tipe');
});

test('registry: canUse memeriksa jarak dan orientasi', () => {
  const { registry, handle } = (() => { const f = houseFixture(); return { registry: f.registry, handle: f.door.handle }; })();
  const at = handle.getWorldPosition(new THREE.Vector3()).add(new THREE.Vector3(0, 0, 0.6));
  assert.deepEqual(registry.canUse('ari.pintu-depan', at, Math.PI), { ok: true, reason: 'ok' });
  assert.equal(registry.canUse('ari.pintu-depan', at, 0).reason, 'arah', 'menghadap salah');
  const far = handle.getWorldPosition(new THREE.Vector3()).add(new THREE.Vector3(0, 0, 5));
  assert.equal(registry.canUse('ari.pintu-depan', far, Math.PI).reason, 'jauh');
  assert.equal(registry.canUse('tidak-ada', at, 0).reason, 'tidak-ada');
});

test('registry: posisi yang terikat objek diperbarui saat sync()', () => {
  const { registry, door } = houseFixture();
  const before = registry.get('ari.pintu-depan').position.clone();
  door.pivot.position.x += 0.5;
  door.pivot.updateWorldMatrix(true, true);
  registry.sync();
  assert.ok(registry.get('ari.pintu-depan').position.distanceTo(before) > 0.4);
});

test('konektivitas interior-exterior: titik luar di jalan, titik dalam di dalam rumah', () => {
  const { exterior, interior } = houseFixture();
  assert.ok(exterior.z > 0, 'luar di sisi jalan (+z)');
  assert.ok(interior.z < 0, 'dalam di dalam rumah (-z)');
  assert.ok(Math.abs(interior.x) <= HOUSE.w / 2 && interior.z >= -HOUSE.d && interior.z <= 0, 'titik dalam berada di dalam denah rumah');
  assert.ok(Math.abs(exterior.x - interior.x) < 1e-9, 'kedua titik segaris melalui pintu');
});

test('gagang berada di ketinggian tangan (sekitar 46% tinggi pintu dari lantai)', () => {
  const { door, v } = houseFixture();
  const world = door.handle.getWorldPosition(new THREE.Vector3());
  const floorY = 0;
  assert.ok(Math.abs(world.y - floorY - HOUSE.door.h * 0.46) < 0.05, `tinggi gagang ${world.y.toFixed(2)} m`);
  assert.ok(world.y < HOUSE.door.h * 0.7, 'gagang tidak boleh di ketinggian kepala');
  assert.ok(v.house.doors.front, 'rumah tetap ada');
});

test('tidak ada geometri baru yang terlihat dari pendaftaran dan pintu', () => {
  const v = createVillage('normal', { car: false });
  v.group.updateMatrixWorld(true);
  const before = countMeshes(v.house.doors.front);
  const registry = new InteractionRegistry();
  const { door } = registerHouseDoors(registry, v.house, {});
  assert.equal(countMeshes(v.house.doors.front), before, 'jumlah mesh pintu tidak berubah');
  assert.equal(door.handle.children.length, 0, 'gagang hanya titik, bukan mesh');
});

test('cleanup: dispose melepas gagang dan registry kosong setelah dispose', () => {
  const { registry, door, v } = houseFixture();
  const kids = door.pivot.children.length;
  door.open(); settle(door);
  door.dispose();
  assert.equal(door.pivot.children.length, kids - 1, 'gagang dilepas');
  assert.equal(door.pivot.rotation.y, 0, 'pintu kembali tertutup');
  registry.dispose();
  assert.equal(registry.list().length, 0);
  assert.ok(v.house.doors.front, 'rumah tetap utuh');
});
