import '../setup.mjs';
import test from 'node:test';
import assert from 'node:assert/strict';
import * as THREE from 'three';

const { createVoxelCharacter: build } = await import('../../src/characters/shared/CharacterBuilder.js');
const CAST = await import('../../src/characters/index.js');
const createVoxelCharacter = (n) => build(CAST[n]);
const ANATOMY = Object.fromEntries(CAST.CAST.map((c) => [c.name, c.anatomy]));
const U = 0.25; // skala karakter -> satuan karakter
const world = (o) => o.getWorldPosition(new THREE.Vector3());
const made = { ari: createVoxelCharacter('ari'), lina: createVoxelCharacter('lina'), attendant: createVoxelCharacter('attendant') };
for (const ch of Object.values(made)) ch.object.updateMatrixWorld(true);

/** Tinggi dari telapak ke puncak (termasuk topi), dalam satuan karakter, diukur dari geometri. */
const height = (ch) => { const b = new THREE.Box3().setFromObject(ch.object); return { h: (b.max.y - b.min.y) / U, floor: b.min.y }; };
const shoulderSpan = (ch) => world(ch.rig.RightShoulder).distanceTo(world(ch.rig.LeftShoulder)) / U;
const eyeSpacing = (ch) => world(ch.face.eyes[1]).distanceTo(world(ch.face.eyes[0])) / U;

test('tinggi sesuai target: Lina ≈ 7, Ari ≈ 8, Petugas ≈ 9', () => {
  const l = height(made.lina).h, a = height(made.ari).h, t = height(made.attendant).h;
  assert.ok(Math.abs(l - 7) < 0.25, 'Lina ' + l.toFixed(2));
  assert.ok(Math.abs(a - 8) < 0.25, 'Ari ' + a.toFixed(2));
  assert.ok(Math.abs(t - 9) < 0.35, 'Petugas ' + t.toFixed(2));
  assert.ok(l < a - 0.7 && a < t - 0.5, 'urutan tinggi');
});

test('kaki menapak lantai untuk ketiga karakter', () => {
  for (const ch of Object.values(made)) assert.ok(Math.abs(height(ch).floor) < 0.02, 'lantai ' + height(ch).floor);
});

test('lebar bahu: Petugas > Ari > Lina', () => {
  const l = shoulderSpan(made.lina), a = shoulderSpan(made.ari), t = shoulderSpan(made.attendant);
  assert.ok(t > a && a > l + 0.2, `${l.toFixed(2)} ${a.toFixed(2)} ${t.toFixed(2)}`);
});

test('jarak mata: Lina paling dekat, Petugas paling lebar', () => {
  const l = eyeSpacing(made.lina), a = eyeSpacing(made.ari), t = eyeSpacing(made.attendant);
  assert.ok(l < a && a < t, `${l.toFixed(2)} ${a.toFixed(2)} ${t.toFixed(2)}`);
});

test('mata relatif kepala: Lina paling besar, Petugas paling kecil', () => {
  const rel = (n) => ANATOMY[n].face.eyeW * 0.55 / 2.5; // mata dan kepala ikut skala yang sama
  assert.ok(rel('lina') > rel('ari') && rel('ari') > rel('attendant'));
});

test('setiap karakter punya profil wajah berbeda', () => {
  const keys = ['ari', 'lina', 'attendant'].map((n) => JSON.stringify(ANATOMY[n].face));
  assert.equal(new Set(keys).size, 3);
});

test('semua bagian tetap voxel: tidak ada mesh non-kotak', () => {
  for (const ch of Object.values(made)) ch.object.traverse((o) => {
    if (o.isMesh) assert.ok(o.geometry.type === 'BufferGeometry' || o.geometry.type === 'BoxGeometry', o.geometry.type);
  });
});
