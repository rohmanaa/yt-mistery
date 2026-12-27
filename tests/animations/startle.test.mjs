import '../setup.mjs';
import test from 'node:test';
import assert from 'node:assert/strict';
import * as THREE from 'three';

const { createVoxelCharacter } = await import('../../src/characters/shared/CharacterBuilder.js');
const CAST = await import('../../src/characters/index.js');
const { AnimationController } = await import('../../src/characters/shared/AnimationController.js');
const make = (n) => new AnimationController(createVoxelCharacter(CAST[n]));
const ankle = (a, s) => { a.ch.object.updateMatrixWorld(true); return a.ch.rig[s + 'Foot'].getWorldPosition(new THREE.Vector3()); };
const run = (a, sec, each) => { for (let i = 0; i < sec * 60; i++) { a.update(1 / 60); each?.(); } };

for (const name of ['ari', 'lina', 'attendant']) for (const walking of [false, true]) test(`${name}: kaget ${walking ? 'saat berjalan' : 'saat berdiri'} mundur dengan langkah, tanpa meluncur`, () => {
  const a = make(name);
  if (walking) { a.set('jalan'); run(a, 1.5); } else run(a, 0.5);
  a.set('kaget');
  run(a, walking ? 0.6 : 0.2);
  const z0 = a.ch.object.position.z, floor = Math.min(ankle(a, 'Left').y, ankle(a, 'Right').y);
  let slide = 0, low = Infinity; const last = {};
  run(a, 3, () => a.loco.feet.forEach((f) => {
    const s = f.side > 0 ? 'Left' : 'Right', p = ankle(a, s), planted = !f.swing && !f.step && !f.lag && !a.loco.busy;
    low = Math.min(low, p.y);
    if (planted && last[s]) slide = Math.max(slide, Math.hypot(p.x - last[s].x, p.z - last[s].z));
    last[s] = planted ? p : null;
  }));
  assert.ok(a.ch.object.position.z < z0 - 0.02, 'badan mundur');
  assert.ok(slide < 0.02, 'kaki tumpu meluncur ' + slide);
  assert.ok(low > floor - 0.02, 'kaki menembus lantai ' + low);
  assert.equal(a.loco.hold, false);
});

test('kaget yang dipotong melepas pegangan kaki', () => {
  const a = make('lina'); a.set('kaget'); run(a, 0.5); a.set('idle'); run(a, 1);
  assert.equal(a.loco.hold, false);
});
