import test from 'node:test';
import assert from 'node:assert/strict';
import '../setup.mjs';
import { createVoxelCharacter } from '../../src/characters/shared/CharacterBuilder.js';
import { lina } from '../../src/characters/index.js';
import { AnimationController } from '../../src/characters/shared/AnimationController.js';
import { SixthSenseSystem } from '../../src/systems/SixthSenseSystem.js';

function scene(intensity, action) {
  const a = new AnimationController(createVoxelCharacter(lina));
  a.set(action);
  for (let i = 0; i < 60; i++) a.update(1 / 60);
  const sys = new SixthSenseSystem({ sensor: a, anomalies: [{ id: 'x', position: [2, 0, 2], intensity, radius: 20 }] });
  const step = (s) => { for (let i = 0; i < s * 60; i++) { sys.update(1 / 60); a.update(1 / 60); } };
  return { a, sys, step };
}

for (const [level, v] of [['weak', 0.2], ['medium', 0.55]]) test(`sense ${level} saat lari: tetap berlari`, () => {
  const { a, step } = scene(v, 'lari');
  step(2);
  assert.equal(a.state, 'Running');
  assert.equal(a.senseRun.level, level);
  step(8);
  assert.equal(a.state, 'Running');
  assert.equal(a.senseRun, null);
  assert.equal(a.ch.expression, 'lari fokus');
});

test('sense strong saat lari: bereaksi dulu, lalu berhenti', () => {
  const { a, step } = scene(0.9, 'lari');
  step(0.5);
  assert.equal(a.state, 'Running');
  step(1.5);
  assert.equal(a.state, 'Sensing');
  assert.equal(a.loco.moving, false);
});

for (const action of ['idle', 'jalan']) test(`sense saat ${action}: perilaku lama`, () => {
  const { a, step } = scene(0.55, action);
  step(0.2);
  assert.equal(a.state, 'Sensing');
});

test('perintah baru melepas lapisan sense', () => {
  const { a, sys, step } = scene(0.55, 'lari');
  step(1);
  a.set('idle');
  step(1.5);
  assert.equal(sys.current, null);
  assert.equal(a.senseRun, null);
});
