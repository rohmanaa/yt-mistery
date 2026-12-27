import '../setup.mjs';
import test from 'node:test';
import assert from 'node:assert/strict';
import { episode } from '../../src/preview/scenes.js';

test('halaman buku tamu diperlihatkan di cold open dan Kamar 307, memuat nama mereka', () => {
  for (const id of ['EV-00', 'EV-05']) {
    const event = episode.timeline.find((e) => e.id === id);
    const step = event.steps.find((s) => s.page);
    assert.ok(step && step.for >= 3 && step.at + step.for <= event.duration, id);
    assert.ok(step.page.rows.some(([, n]) => n === 'Ari & Lina'), id);
  }
});
