import '../setup.mjs';
import test from 'node:test';
import assert from 'node:assert/strict';

const { EPISODES } = await import('../../src/episodes/EpisodeRegistry.js');
const { SCENES } = await import('../../src/preview/scenes.js');
const { Scene } = await import('../../src/core/Scene.js');

test('setiap episode punya konfigurasi lengkap dan memakai Ari dan Lina', () => {
  assert.equal(new Set(EPISODES.map((e) => e.id)).size, EPISODES.length);
  for (const e of EPISODES) {
    for (const k of ['id', 'title', 'characters', 'environment', 'scenes', 'audio', 'timeline', 'storyEvents']) assert.ok(k in e, `${e.id}.${k}`);
    for (const n of ['ari', 'lina']) assert.ok(e.characters.some((c) => c.name === n), `${e.id}: ${n}`);
    for (const ev of e.storyEvents) for (const s of ev.scenes) assert.ok(e.scenes[s], `${ev.id}: ${s}`);
  }
});

test('semua adegan: init, enter, update, exit, dispose', () => {
  const added = new Set();
  const engine = { quality: 'high', applyLook: () => ({ traverse() {} }), scene: { add: (...o) => o.forEach((x) => added.add(x)), remove: (...o) => o.forEach((x) => added.delete(x)) } };
  for (const [id, def] of Object.entries(SCENES)) {
    const s = new Scene(id, def).init(engine);
    s.enter();
    s.update(1 / 30, 1);
    assert.ok(Object.keys(s.world.shots).length, id);
    s.exit();
    s.dispose();
    assert.equal(added.size, 0, id);
    assert.equal(s.world, null);
  }
});
