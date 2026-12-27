import '../setup.mjs';
import test from 'node:test';
import assert from 'node:assert/strict';
import { createVoxelCharacter } from '../../src/characters/shared/CharacterBuilder.js';
import { lina, ari } from '../../src/characters/index.js';
import { AnimationController } from '../../src/characters/shared/AnimationController.js';

const run = (def) => { const a = new AnimationController(createVoxelCharacter(def)); a.set('lari'); const step = (s) => { for (let i = 0; i < s * 60; i++) a.update(1 / 60); }; step(1.5); return { a, step }; };

test('mata bereaksi sebelum bahu', () => {
  const { a, step } = run(lina);
  const open = a.ch.fx.cur.open;
  a.mood = 'takut'; step(0.15);
  assert.ok(a.ch.fx.cur.open > open);
  assert.ok((a.moodState.w.shoulder.takut ?? 0) < 0.01);
});

test('Lina pulih lebih lambat daripada Ari', () => {
  const rest = [lina, ari].map((def) => { const { a, step } = run(def); a.mood = 'panik'; step(2); a.mood = 'normal'; step(0.5); return a.moodState.w.shoulder.panik; });
  assert.ok(rest[0] > rest[1] * 2, String(rest));
});
