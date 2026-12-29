import '../setup.mjs';
import test from 'node:test';
import assert from 'node:assert/strict';

const { episode } = await import('../../src/preview/scenes.js');
const { trim } = await import('../../src/episodes/episode-01-hotel/scripts/finalCut.js');
const steps = (id) => episode.timeline.find((e) => e.id === id).steps;

test('keluar Kamar 307 hanya diperlihatkan sekali', () => {
  assert.ok(steps('EV-05').some((s) => s.world === 'doorClose'));
  assert.ok(!steps('EV-06').some((s) => s.world === 'room307Open'), 'EV-06 mulai setelah mereka di luar');
  const first = steps('EV-06').filter((s) => s.at === 0);
  assert.ok(first.some((s) => s.shot) && first.some((s) => s.actor === 'ari' && s.place));
});

test('potongan menggeser langkah sesudahnya, menyimpan keadaan, dan menolak membuang dialog', () => {
  const event = { id: 'X', duration: 10, steps: [{ at: 1, visible: ['a', false] }, { at: 2, actor: 'ari', walk: [0, 0] }, { at: 6, shot: {} }] };
  const out = trim(event, 0, 4);
  assert.equal(out.duration, 6);
  assert.deepEqual(out.steps.map((s) => s.at), [0, 2]);
  assert.throws(() => trim({ ...event, steps: [{ at: 1, say: ['a', 'b'] }] }, 0, 4));
});

test('keluar 307: keduanya lewat bukaan pintu, tidak menembus lemari, pintu menutup sesudahnya', async () => {
  const THREE = await import('three');
  const { Stage } = await import('../../src/app/Stage.js');
  const { SCENES } = await import('../../src/preview/scenes.js');
  const { Timeline } = await import('../../src/systems/TimelineController.js');
  const { playEvent } = await import('../../src/systems/StoryDirector.js');
  const e = episode.timeline.find((x) => x.id === 'EV-05');
  const stage = new Stage({ quality: 'low', scene: new THREE.Scene(), applyLook: () => new THREE.Group() }, SCENES, episode.characters), tl = new Timeline();
  stage.load(e.scene);
  playEvent(e, { stage, timeline: tl, io: { cut() {}, say() {}, sound() {}, page() {}, music() {}, sfx() {} } });
  const close = e.steps.findLast((s) => s.world === 'doorClose').at, out = new Set();
  for (let t = 0; t < e.duration; t += 1 / 30) {
    tl.update(1 / 30); stage.update(1 / 30, t);
    if (t < e.duration - 10.6) continue;
    for (const n of ['ari', 'lina']) {
      const p = stage.actors[n].ch.object.position;
      assert.ok(!(p.x > -3.85 && p.x < -2.95 && p.z > 0.45 && p.z < 2.35), `${n} di dalam lemari @${t.toFixed(1)}`);
      if (p.x < -4.15) { assert.ok(Math.abs(p.z - 3) < 0.5, `${n} lewat di luar pintu z=${p.z.toFixed(2)}`); out.add(n); }
    }
    if (t >= close) assert.equal(out.size, 2, 'pintu menutup sebelum keduanya keluar');
  }
  assert.equal(out.size, 2);
});
