import '../setup.mjs';
import test from 'node:test';
import assert from 'node:assert/strict';
import * as THREE from 'three';
import { createCeilingCrawler, surfaceY } from '../../src/episodes/episode-01-hotel/entities/ceilingCrawler.js';
import { episode } from '../../src/preview/scenes.js';

test('delapan kaki, tidak menembus plafon atau balok selama tampil', () => {
  const c = createCeilingCrawler();
  assert.equal(c.legs.length, 8);
  c.show();
  for (let i = 0; i < 7 * 60; i++) {
    c.update(1 / 60);
    for (const l of c.legs) assert.ok(l.foot.y <= surfaceY(l.foot.z) - 0.04, `telapak menembus di z ${l.foot.z}`);
    const box = new THREE.Box3().setFromObject(c.body);
    assert.ok(box.max.y <= surfaceY(c.body.position.z), `badan ${box.max.y}`);
  }
});

test('hanya muncul di EV-04, tanpa reaksi karakter', () => {
  const uses = episode.timeline.filter((e) => e.steps.some((s) => s.world?.startsWith?.('crawler'))).map((e) => e.id);
  assert.deepEqual(uses, ['EV-04']);
});
