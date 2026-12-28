import '../setup.mjs';
import test from 'node:test';
import assert from 'node:assert/strict';
import { episode } from '../../src/preview/scenes.js';

test('empat perpindahan lokasi punya jembatan yang terlihat', () => {
  const steps = (id) => episode.timeline.find((e) => e.id === id).steps;
  for (const w of ['liftCall', 'liftOpen', 'liftClose', 'liftRide', 'liftFloor3']) assert.ok(steps('EV-03').some((s) => s.world === w), w); // lift fisik menggantikan overlay
  assert.ok(steps('EV-06').some((s) => s.at === 0 && s.page?.title === 'DENAH'));
  assert.equal(steps('EV-06').filter((s) => s.page).at(-1).page.rows[0][1], '4');
  assert.ok(steps('EV-08').some((s) => s.walk) && steps('EV-08').some((s) => s.page?.white));
});
