import '../setup.mjs';
import test from 'node:test';
import assert from 'node:assert/strict';

const { createVoxelCharacter } = await import('../../src/characters/shared/CharacterBuilder.js');
const CAST = await import('../../src/characters/index.js');
const { AnimationController } = await import('../../src/characters/shared/AnimationController.js');
const { takeContacts } = await import('../../src/systems/footsteps.js');

function count(name, gait, seconds = 4) {
  const a = new AnimationController(createVoxelCharacter(CAST[name])), last = {}, at = [];
  a.walkTo(0, 100, gait);
  for (let i = 0; i < 60; i++) a.update(1 / 60);
  a.loco.contacts?.splice(0);
  const phase = a.loco.phase;
  for (let i = 0; i < seconds * 60; i++) { a.update(1 / 60); if (takeContacts({ [name]: a }, i / 60, last).length) at.push(i / 60); }
  return { a, at, cycles: a.loco.phase - phase };
}

for (const name of ['ari', 'lina']) test(`${name}: satu bunyi per kaki menapak, berhenti saat diam, lari lebih cepat`, () => {
  const walk = count(name, 'jalan'), run = count(name, 'lari');
  assert.ok(Math.abs(walk.at.length - walk.cycles * 2) <= 1, `${walk.at.length} bunyi, ${walk.cycles} siklus`);
  assert.ok(run.at.length >= walk.at.length); // irama lari Ari nyaris sama dengan jalan: stride lari jauh lebih panjang
  walk.a.set('idle');
  for (let i = 0; i < 90; i++) walk.a.update(1 / 60);
  walk.a.loco.contacts.splice(0);
  for (let i = 0; i < 240; i++) walk.a.update(1 / 60);
  assert.equal(walk.a.loco.contacts.length, 0);
});
