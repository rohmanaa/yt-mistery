import '../setup.mjs';
import test from 'node:test';
import assert from 'node:assert/strict';
import { createVoxelCharacter } from '../../src/characters/shared/CharacterBuilder.js';
import * as CAST from '../../src/characters/index.js';
import { attendant } from '../../src/episodes/episode-01-hotel/characters/attendant/attendant.config.js';
import { AnimationController } from '../../src/characters/shared/AnimationController.js';

const make = (def) => {
  const a = new AnimationController(createVoxelCharacter(def));
  const step = (s) => { for (let i = 0; i < s * 60; i++) a.update(1 / 60); };
  step(1);
  return { a, step };
};

test('reaksi bertahap saat idle -> takut: kepala sebelum kaki', () => {
  const { a, step } = make(CAST.lina);
  a.set('takut'); step(0.3);
  assert.ok(a.bodyState.w.head > 0);
  assert.equal(a.bodyState.w.leg, 0);
});

test('Lina pulih lebih lambat daripada Ari setelah takut', () => {
  const [ari, lina] = [CAST.ari, CAST.lina].map((d) => { const { a, step } = make(d); a.set('takut'); step(2); a.set('idle'); step(0.6); return a.bodyState.w.torso; });
  assert.ok(lina > ari * 2);
});

test('Attendant: alis nyaris diam dan mulut tetap netral saat takut', () => {
  const { a, step } = make(attendant);
  a.set('takut'); step(2);
  assert.ok(Math.abs(a.ch.fx.cur.lt) < 0.05);
  assert.equal(a.ch.fx.mouth, 'neutral');
});
