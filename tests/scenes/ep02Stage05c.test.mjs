import '../setup.mjs';
import test from 'node:test';
import assert from 'node:assert/strict';

const L = await import('../../src/episodes/episode-02-village/environment/layout.js');
const { createVillage } = await import('../../src/episodes/episode-02-village/environment/village.js');
const { materials } = await import('../../src/episodes/episode-02-village/environment/materials.js');
const { SCENES } = await import('../../src/episodes/episode-02-village/scenes/index.js');

const village = createVillage('normal');
const meshes = [];
village.group.traverse((o) => o.isMesh && meshes.push(o));

test('05C: material per bagian terpisah dan terpakai di desa', () => {
  const M = materials(), used = new Set(meshes.map((m) => m.material));
  for (const name of ['gentengRed', 'gentengBrown', 'gentengDark', 'kusen', 'daunJendela', 'engsel', 'selokan', 'airSelokan', 'papanJembatan', 'balokJembatan']) assert.ok(used.has(M[name]), name);
});

test('05C: anggaran geometri desa (mesh dan segitiga), tanpa dressing 05D', () => {
  // anggaran dressing diuji terpisah di ep02Stage05d.test.mjs
  const meshes = [];
  createVillage('normal', { dressing: false }).group.traverse((o) => o.isMesh && meshes.push(o));
  const triangles = meshes.reduce((n, m) => n + (m.geometry.index?.count ?? m.geometry.attributes.position.count) / 3, 0);
  assert.ok(meshes.length <= 80, `mesh ${meshes.length}`);
  assert.ok(triangles <= 360000, `segitiga ${triangles}`);
});

test('05C: kamera samping, belakang, dan interior tersedia', () => {
  const { shots } = SCENES.desaSiang.build();
  for (const { id } of L.DETAIL_SHOTS) assert.ok(shots[id], id);
  assert.equal(L.DETAIL_SHOTS.length, 5);
});

test('05C: versi rusak tetap bisa dibangun', () => {
  assert.doesNotThrow(() => createVillage('ruined'));
});
