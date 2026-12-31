import '../setup.mjs';
import test from 'node:test';
import assert from 'node:assert/strict';

const { createVoxelCharacter } = await import('../../src/characters/shared/CharacterBuilder.js');
const CAST = await import('../../src/characters/index.js');
const { createCharacter } = await import('../../src/characters/CharacterFactory.js');
const { EMOTIONS } = await import('../../src/characters/shared/FacialExpression.js');
const { SMILES, MOODS } = await import('../../src/characters/shared/personality.js');

const WHO = ['ari', 'lina', 'father', 'mother'];
const settle = (a, sec) => { for (let i = 0; i < sec * 30; i++) a.update(1 / 30); };
const openShape = (ch) => Object.entries(ch.face.mouths).find(([, g]) => g.visible)?.[0];

test('preset tawa: mulut terbuka dan dipakai oleh grin serta mood tertawa', () => {
  assert.equal(EMOTIONS.tawa.mouth, 'laugh');
  assert.equal(EMOTIONS.tawa.shut, 'happy');
  assert.equal(SMILES.laughing[0], 'tawa');
  assert.equal(MOODS.laughing[0], 'tawa');
});

for (const who of WHO) test(`${who}: tertawa membuka mulut dan memejam mata`, () => {
  const a = createCharacter(CAST[who]).usePersonality(7);
  a.personality.grin('laughing');
  settle(a, 2);
  assert.equal(openShape(a.ch), 'lebar', 'bentuk mulut harus terbuka lebar dengan gigi, bukan senyum');
  const eyesShut = a.ch.face.eyes.every((e) => e.userData.closed.visible);
  assert.equal(eyesShut, true, 'mata memejam saat tertawa');
});

for (const who of WHO) test(`${who}: kepala berirama saat tertawa, tidak saat senyum biasa`, () => {
  const sample = (kind) => {
    const a = createCharacter(CAST[who]).usePersonality(7);
    if (kind) a.personality.grin(kind); else a.personality.feel('neutral');
    settle(a, 0.6); // tawa butuh waktu untuk naik; jendela ukur tetap di dalam durasi tawa (~2 detik)
    const xs = [];
    for (let i = 0; i < 40; i++) { a.update(1 / 30); xs.push(a.ch.head.rotation.x); }
    let turns = 0;
    for (let i = 2; i < xs.length; i++) if (Math.sign(xs[i] - xs[i - 1]) !== Math.sign(xs[i - 1] - xs[i - 2]) && xs[i] !== xs[i - 1]) turns++;
    return { range: Math.max(...xs) - Math.min(...xs), turns };
  };
  const laugh = sample('laughing');
  const calm = sample(null);
  assert.ok(laugh.range > calm.range + 0.04, `rentang kepala tawa ${laugh.range.toFixed(3)} vs netral ${calm.range.toFixed(3)}`);
  assert.ok(laugh.turns >= 4, `kepala harus naik turun berulang (balik arah ${laugh.turns}x dalam 1,3 detik)`);
});

test('kepala tertawa tetap berhingga dan tidak meledak', () => {
  for (const who of WHO) {
    const a = createCharacter(CAST[who]).usePersonality(7);
    a.personality.grin('laughing');
    for (let i = 0; i < 900; i++) {
      a.update(1 / 30);
      assert.ok(Number.isFinite(a.ch.head.rotation.x) && Math.abs(a.ch.head.rotation.x) < 1, `${who} frame ${i}`);
    }
  }
});

for (const who of WHO) test(`${who}: dada ikut berdenyut saat tertawa, tidak saat senyum biasa`, () => {
  const sample = (kind) => {
    const a = createCharacter(CAST[who]).usePersonality(7);
    if (kind) a.personality.grin(kind); else a.personality.feel('neutral');
    settle(a, 0.6);
    const xs = [];
    for (let i = 0; i < 40; i++) { a.update(1 / 30); xs.push(a.ch.rig.Chest.rotation.x); }
    return Math.max(...xs) - Math.min(...xs);
  };
  const laugh = sample('laughing');
  const calm = sample(null);
  assert.ok(laugh > calm + 0.01, `rentang dada tawa ${laugh.toFixed(3)} vs netral ${calm.toFixed(3)}`);
});
