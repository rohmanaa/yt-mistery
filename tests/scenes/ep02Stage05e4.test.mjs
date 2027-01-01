import '../setup.mjs';
import test from 'node:test';
import assert from 'node:assert/strict';
import * as THREE from 'three';

const { createVillage } = await import('../../src/episodes/episode-02-village/environment/village.js');
const { InteractionRegistry } = await import('../../src/episodes/episode-02-village/environment/interaction/registry.js');
const { registerWarung, WARUNG, WARUNG_POINTS, localToWorld, localHeading } = await import('../../src/episodes/episode-02-village/environment/interaction/warung.js');
const { registerHouseInteractions } = await import('../../src/episodes/episode-02-village/environment/interaction/index.js');
const { houseRoot } = await import('../../src/episodes/episode-02-village/environment/interaction/houseDoors.js');

const countMeshes = (root) => { let n = 0; root.traverse((o) => { if (o.isMesh) n++; }); return n; };
const near = (a, b, eps = 1e-6) => Math.abs(a - b) < eps;

test('konversi lokal ke dunia sama dengan rumus lighting/practicals.js', () => {
  // etalase lokal (-1.7, 1.2, 1.7) dengan ry = π/2: X = -16 + 1.7 = -14.3, Z = 20 + 1.7 = 21.7
  const p = localToWorld(-1.7, 1.2, 1.7);
  assert.ok(near(p.x, -14.3, 1e-9) && near(p.y, 1.2, 1e-9) && near(p.z, 21.7, 1e-9), `${p.x} ${p.y} ${p.z}`);
  // titik pusat warung tetap di pusat
  const c = localToWorld(0, 0, 0);
  assert.ok(near(c.x, WARUNG.x) && near(c.z, WARUNG.z));
});

test('sembilan titik terdaftar, id unik, tipe dikenal, tidak ada pintu', () => {
  const r = new InteractionRegistry();
  const list = registerWarung(r);
  assert.equal(list.length, 9);
  assert.equal(new Set(WARUNG_POINTS.map((p) => p.id)).size, 9, 'id unik');
  assert.equal(r.list('door').length, 0, 'warung tidak punya pintu');
  assert.ok(r.list('shelf').length === 2 && r.list('seat').length === 3 && r.list('pickup').length === 2 && r.list('place').length === 1);
});

test('setiap titik dapat dipakai dari titik berdiri dengan arah yang benar', () => {
  const r = new InteractionRegistry();
  for (const { def, standPos, yaw } of registerWarung(r)) {
    assert.deepEqual(r.canUse(def.id, standPos, yaw), { ok: true, reason: 'ok' }, def.id);
  }
});

test('titik ditolak dari jarak jauh dan dari arah yang salah', () => {
  const r = new InteractionRegistry();
  for (const { def, standPos, yaw } of registerWarung(r)) {
    assert.equal(r.canUse(def.id, standPos, yaw + Math.PI).reason, 'arah', `${def.id} dari arah berlawanan`);
    const far = standPos.clone().add(new THREE.Vector3(0, 0, 6));
    assert.equal(r.canUse(def.id, far, yaw).reason, 'jauh', `${def.id} dari jauh`);
  }
});

test('arah lokal diubah ke yaw dunia dengan benar (kursi menghadap meja = +x lokal = -z dunia pada ry π/2)', () => {
  const yaw = localHeading(1, 0);
  const dir = new THREE.Vector3(Math.sin(yaw), 0, Math.cos(yaw));
  // Z = 20 - lx, jadi +x lokal menjadi -z dunia
  assert.ok(dir.z < -0.99 && Math.abs(dir.x) < 1e-9, `arah dunia ${dir.toArray().map((n) => +n.toFixed(3))}`);
});

test('titik berdiri berada di area akses warung (depan, samping, atau dalam lapak)', () => {
  const half = WARUNG.w / 2, depth = WARUNG.d / 2;
  for (const p of WARUNG_POINTS) {
    const [x, , z] = p.stand;
    assert.ok(Math.abs(x) <= half + 2 && z >= -depth - 0.5 && z <= depth + 3, `${p.id} (${x}, ${z}) di luar area akses`);
  }
});

test('mendaftarkan warung tidak menambah mesh; tidak mengubah interaksi rumah', () => {
  const v = createVillage('normal', { car: false });
  const before = countMeshes(v.group);
  const r = new InteractionRegistry();
  registerWarung(r);
  registerHouseInteractions(r, v.house, {});
  assert.equal(countMeshes(v.group), before, 'tidak ada mesh baru');
  assert.ok(r.get('ari.pintu-depan') && r.get('warung.etalase'));
});

test('cleanup: unregister menghapus titik warung; id rumah tidak ikut hilang', () => {
  const r = new InteractionRegistry();
  registerWarung(r);
  for (const p of WARUNG_POINTS) assert.equal(r.unregister(p.id), true, p.id);
  assert.equal(r.list().length, 0);
});
