import '../setup.mjs';
import test from 'node:test';
import assert from 'node:assert/strict';

const { createVoxelCharacter } = await import('../../src/characters/shared/CharacterBuilder.js');
const CAST = await import('../../src/characters/index.js');
const { AnimationController } = await import('../../src/characters/shared/AnimationController.js');
const { EMOTION_NAMES } = await import('../../src/characters/shared/emotions.js');
const snap = (a) => Object.values(a.ch.rig).flatMap((j) => [j.rotation.x, j.rotation.y, j.rotation.z]);

for (const who of ['ari', 'lina', 'father', 'mother']) test(`${who}: semua emosi sah, mengubah badan, dan kembali normal`, () => {
  assert.ok(CAST[who], 'karakter ada');
  for (const name of EMOTION_NAMES) {
    const a = new AnimationController(createVoxelCharacter(CAST[who]));
    for (let i = 0; i < 60; i++) a.update(1 / 30);
    const rest = snap(a);
    a.emotion = name;
    for (let i = 0; i < 60; i++) a.update(1 / 30);
    const posed = snap(a);
    assert.ok(posed.every(Number.isFinite), name);
    if (name !== 'e datar') assert.ok(posed.some((v, i) => Math.abs(v - rest[i]) > 0.1), name + ' tidak mengubah badan');
    a.emotion = null;
    for (let i = 0; i < 90; i++) a.update(1 / 30);
    assert.equal(a.emo.w < 0.01, true, name);
  }
});
