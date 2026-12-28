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

test('sayap seberang: jendela menyala satu per satu, terakhir merah, sosok di tiap jendela menyala', async () => {
  const { LIT, STEP } = await import('../../src/episodes/episode-01-hotel/environment/oppositeWing.js');
  const world = episode.scenes.rooftop.build({ quality: 'low' });
  const rooms = world.group.children.filter((c) => c.name === 'kamar-seberang');
  const lit = () => rooms.filter((r) => r.visible).length;
  assert.equal(rooms.length, LIT.length);
  world.update(1, 1); assert.equal(lit(), 0);
  world.story.wingLights(); assert.equal(lit(), 1);
  world.update(STEP, 2); assert.equal(lit(), 2);
  for (let i = 0; i < 20; i++) world.update(STEP, 3);
  assert.equal(lit(), LIT.length);
  assert.ok(rooms.every((r) => r.getObjectByName('siluet')?.visible));
  const red = rooms.at(-1).children[0].material.color;
  assert.ok(red.r > red.g * 4);
  const end = episode.timeline.at(-1);
  assert.ok(end.steps.some((s) => s.world === 'wingLights'));
});
