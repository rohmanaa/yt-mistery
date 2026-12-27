import '../setup.mjs';
import test from 'node:test';
import assert from 'node:assert/strict';

const { createVoxelCharacter } = await import('../../src/characters/shared/CharacterBuilder.js');
const CAST = await import('../../src/characters/index.js');
const { AnimationController } = await import('../../src/characters/shared/AnimationController.js');
const { speak } = await import('../../src/characters/shared/speech.js');
const make = (n) => new AnimationController(createVoxelCharacter(CAST[n]));
const mouth = (a) => Object.entries(a.ch.face.mouths).filter(([, m]) => m.visible).map(([n, m]) => n + m.scale.x.toFixed(2)).join();

for (const name of ['ari', 'lina']) test(`${name}: mulut bergerak saat bicara lalu kembali diam`, () => {
  const a = make(name), other = make(name === 'ari' ? 'lina' : 'ari');
  a.update(1 / 60); other.update(1 / 60);
  const rest = mouth(a), quiet = mouth(other), seen = new Set();
  const dur = speak(a.ch, 'Ini dia, Rivermist Hotel.');
  for (let i = 0; i < dur * 60; i++) { a.update(1 / 60); other.update(1 / 60); seen.add(mouth(a)); assert.equal(mouth(other), quiet); }
  assert.ok(seen.size >= 4, [...seen].join(' '));
  for (let i = 0; i < 10; i++) a.update(1 / 60);
  assert.equal(mouth(a), rest);
});

test('lina: kepala terangkat dan rotasi leher dibatasi', () => {
  const a = make('lina');
  assert.ok(a.ch.rig.Head.position.y > 0.25);
  a.ch.acting = null; a.lookTarget = a.ch.object.position.clone().set(5, 0, -5);
  for (let i = 0; i < 120; i++) {
    a.update(1 / 60);
    const yaw = a.ch.rig.Neck.rotation.y + a.ch.rig.Head.rotation.y;
    assert.ok(Math.abs(yaw) <= 1.46, 'yaw ' + yaw);
  }
});
