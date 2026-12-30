import '../setup.mjs';
import test from 'node:test';
import assert from 'node:assert/strict';
import * as THREE from 'three';

const CHARS = await import('../../src/characters/index.js');
const { createCharacter } = await import('../../src/characters/CharacterFactory.js');
const { createVoxelHair } = await import('../../src/characters/shared/hair.js');
const { JOINTS } = await import('../../src/characters/shared/CharacterRig.js');
const FAMILY = ['ari', 'lina', 'father', 'mother'];

const bounds = (a) => { a.ch.object.updateMatrixWorld(true); return new THREE.Box3().setFromObject(a.ch.object); };

test('daftar keluarga terpisah: CAST Episode 01 tidak berubah', () => {
  assert.deepEqual(CHARS.CAST.map((c) => c.name), ['ari', 'lina', 'attendant']);
  assert.deepEqual(CHARS.FAMILY.map((c) => c.name), FAMILY);
});

test('skala keluarga mengikuti referensi: Ayah > Ibu > Ari > Lina, kaki menapak', () => {
  const h = {};
  for (const n of FAMILY) {
    const b = bounds(createCharacter(CHARS[n]));
    assert.ok(Math.abs(b.min.y) < 0.01, `${n} lantai ${b.min.y}`);
    h[n] = b.max.y;
  }
  assert.ok(h.father > h.mother && h.mother > h.ari && h.ari > h.lina, JSON.stringify(h));
  assert.ok(Math.abs(h.father / h.ari - 1.75 / 1.6) < 0.05 && Math.abs(h.mother / h.ari - 1.65 / 1.6) < 0.05, JSON.stringify(h));
});

test('Ayah dan Ibu memakai rig yang sama (semua sendi ada)', () => {
  for (const n of ['father', 'mother']) {
    const { ch } = createCharacter(CHARS[n]);
    for (const j of JOINTS) assert.ok(ch.rig[j], `${n} ${j}`);
  }
});

test('semua aksi anggota keluarga berjalan tanpa angka rusak dan kembali menapak', () => {
  for (const n of FAMILY) for (const action of CHARS[n].actions) {
    const a = createCharacter(CHARS[n]);
    a.set(action);
    for (let i = 0; i < 90; i++) a.update(1 / 30);
    const b = bounds(a);
    assert.ok([b.min.x, b.min.y, b.max.y, b.max.z].every(Number.isFinite), `${n} ${action}`);
    assert.ok(b.min.y > -0.1, `${n} ${action} menembus lantai ${b.min.y}`);
  }
});

test('rambut Ayah dan Ibu tidak melayang: setiap balok tersambung ke kepala', () => {
  for (const n of ['father', 'mother']) {
    const head = new THREE.Group();
    createVoxelHair(head, CHARS[n].design);
    const boxOf = (m) => new THREE.Box3().setFromCenterAndSize(m.position, m.scale).expandByScalar(0.02);
    const linked = [new THREE.Box3(new THREE.Vector3(-1.25, 0, -1.2), new THREE.Vector3(1.25, 2.6, 1.2))];
    let rest = head.children.map(boxOf);
    for (let grew = true; grew;) {
      grew = false;
      rest = rest.filter((b) => { if (!linked.some((l) => l.intersectsBox(b))) return true; linked.push(b); grew = true; return false; });
    }
    assert.equal(rest.length, 0, `${n}: ${rest.length} balok melayang`);
  }
});

test('leher Ibu dan Ayah membatasi tolehan supaya kepala tidak masuk bahu', () => {
  for (const n of ['father', 'mother']) assert.ok(CHARS[n].anatomy.neck.limit.yaw <= 1.45);
});
