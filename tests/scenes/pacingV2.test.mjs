import '../setup.mjs';
import test from 'node:test';
import assert from 'node:assert/strict';

const { episode } = await import('../../src/preview/scenes.js');

test('tidak ada shot kilatan (kurang dari 0,35 detik)', () => {
  const bad = [];
  for (const e of episode.timeline) {
    const shots = e.steps.filter((s) => s.shot);
    shots.forEach((s, i) => { if (i + 1 < shots.length && shots[i + 1].at - s.at < 0.35) bad.push(`${e.id} ${s.at.toFixed(2)}`); });
  }
  assert.deepEqual(bad, []);
});
