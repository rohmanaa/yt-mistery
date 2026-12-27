import '../setup.mjs';
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, readdirSync } from 'node:fs';
import { join, dirname } from 'node:path';
import * as THREE from 'three';

const files = readdirSync('src', { recursive: true }).filter((f) => f.endsWith('.js')).map((f) => join('src', f));
const deps = new Map(files.map((f) => [f, [...readFileSync(f, 'utf8').matchAll(/(?:from\s+|import\s*\(?\s*)['"](\.[^'"]+)['"]/g)].map((m) => join(dirname(f), m[1]))]));
const fake = () => ({ scene: new THREE.Scene(), quality: 'high', applyLook: () => new THREE.Group() });

test('core hanya mengimpor core', () => {
  for (const [f, d] of deps) if (f.startsWith('src/core/')) assert.deepEqual(d.filter((x) => !x.startsWith('src/core/')), [], f);
});
test('characters dan systems tidak mengimpor episode', () => {
  for (const [f, d] of deps) if (/^src\/(characters|systems)\//.test(f)) assert.ok(!d.some((x) => x.startsWith('src/episodes/')), f);
});
test('tidak ada circular dependency', () => {
  const state = new Map();
  const visit = (n, path) => {
    assert.notEqual(state.get(n), 1, [...path, n].join(' -> '));
    if (state.get(n)) return;
    state.set(n, 1); (deps.get(n) ?? []).forEach((m) => visit(m, [...path, n])); state.set(n, 2);
  };
  files.forEach((f) => visit(f, []));
});
test('core berjalan dengan adegan kosong dan objek uji, lalu berpindah adegan', async () => {
  const { SceneManager } = await import('../../src/core/SceneManager.js');
  let ticks = 0;
  const make = (child) => ({ build: () => { const group = new THREE.Group(); if (child) group.add(child); return { group, look: {}, update: () => { ticks++; } }; } });
  const engine = fake();
  const m = new SceneManager(engine, { kosong: make(), uji: make(new THREE.Mesh(new THREE.BoxGeometry(), new THREE.MeshBasicMaterial())) });
  m.load('kosong'); m.update(1 / 30, 0);
  m.load('uji'); m.update(1 / 30, 0);
  assert.equal(m.id, 'uji');
  assert.equal(engine.scene.children.length, 2); // dunia + lampu, adegan lama sudah dilepas
  assert.equal(ticks, 2);
  assert.throws(() => m.load('tidak-ada'), /tidak dikenal/);
  assert.equal(m.id, 'uji');
});
test('factory memuat setiap pemeran', async () => {
  const { createCharacter } = await import('../../src/characters/CharacterFactory.js');
  const { CAST } = await import('../../src/characters/index.js');
  for (const def of CAST) assert.equal(createCharacter(def).state, 'Idle');
});
