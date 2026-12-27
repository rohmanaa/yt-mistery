import '../setup.mjs';
import test from 'node:test';
import assert from 'node:assert/strict';
import { episode } from '../../src/preview/scenes.js';

test('sosok yang sama muncul dalam 5 detik pertama kedatangan dan di penutup atap', () => {
  const step = (id, name) => episode.timeline.find((e) => e.id === id).steps.find((s) => s.world === name);
  assert.ok(step('EV-01', 'silhouetteShow').at <= 5);
  assert.ok(step('EV-09', 'silhouetteShow'));
  const end = episode.timeline.at(-1);
  assert.ok(end.steps.some((s) => s.page?.black && s.at < end.duration));
  for (const id of ['exterior', 'rooftop']) {
    const world = episode.scenes[id].build({ quality: 'low' });
    const figure = world.group.getObjectByName('siluet');
    assert.equal(figure.visible, false, id);
    world.story.silhouetteShow();
    assert.equal(figure.visible, true, id);
  }
});

test('Petugas hanya terlihat di lobi', () => {
  for (const e of episode.timeline.filter((x) => x.scene !== 'lobby')) {
    assert.ok(e.steps.some((s) => s.at === 0 && s.visible?.[0] === 'attendant' && s.visible[1] === false), e.id);
  }
});
