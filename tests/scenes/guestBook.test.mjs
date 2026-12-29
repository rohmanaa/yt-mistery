import '../setup.mjs';
import test from 'node:test';
import assert from 'node:assert/strict';
import { episode } from '../../src/preview/scenes.js';

test('buku tamu dibuka di adegan, bukan lewat kartu di layar', () => {
  const steps = episode.timeline.find((e) => e.id === 'EV-05').steps;
  const at = (w) => steps.find((s) => s.world === w)?.at;
  const name = steps.find((s) => s.say?.[1].startsWith('Nama kita')).at;
  assert.ok(at('bookOpen') < at('bookFlip') && at('bookFlip') < name);
  assert.ok(steps.some((s) => s.actor === 'ari' && s.trace && s.at < at('bookOpen')), 'tangan menyentuh buku');
  assert.ok(episode.timeline.every((e) => e.steps.every((s) => !s.page?.title)));
});
