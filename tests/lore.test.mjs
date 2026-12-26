import test from 'node:test';
import assert from 'node:assert/strict';
import './setup.mjs';
import { protagonists, abilityRules } from '../story/characterLore.js';
import { ACTIONS } from '../engine/animation/AnimationController.js';

test('Ari tanpa kekuatan supranatural; Lina punya lima kemampuan terbatas', () => {
  assert.equal(protagonists.ari.abilities.special, null);
  assert.equal(protagonists.ari.abilities.supernatural.length, 0);
  assert.equal(protagonists.lina.abilities.supernatural.length, 5);
  assert.ok(abilityRules.limitations.length >= 8);
});

test('aksi di arahan akting tersedia di AnimationController', () => {
  for (const [id, c] of Object.entries(protagonists))
    for (const b of Object.values(c.animation.behaviors))
      for (const a of b.actions) assert.ok(ACTIONS[id].includes(a), `${id}: ${a}`);
});
