import '../setup.mjs';
import test from 'node:test';
import assert from 'node:assert/strict';
import { episode } from '../../src/preview/scenes.js';

test('empat perpindahan lokasi punya jembatan yang terlihat', () => {
  const steps = (id) => episode.timeline.find((e) => e.id === id).steps;
  for (const w of ['liftCall', 'liftOpen', 'liftClose', 'liftRide', 'liftFloor3']) assert.ok(steps('EV-03').some((s) => s.world === w), w); // lift fisik menggantikan overlay
  assert.ok(steps('EV-05').some((s) => s.world === 'doorOpen')); // keluar 307 diperlihatkan di EV-05, tidak diulang
  for (const w of ['cabOpen', 'atBasement', 'floorB1', 'floor4']) assert.ok(steps('EV-06').some((s) => s.world === w), w);
  for (const w of ['floor4', 'cabOpen']) assert.ok(steps('EV-07').some((s) => s.world === w), w);
  assert.ok(!steps('EV-06').some((s) => s.page), 'tanpa kartu teks');
  assert.ok(steps('EV-08').some((s) => s.walk) && steps('EV-08').some((s) => s.page?.white));
});
