import '../setup.mjs';
import test from 'node:test';
import assert from 'node:assert/strict';
import * as THREE from 'three';
import { episode, SCENES } from '../../src/preview/scenes.js';
import { Stage } from '../../src/app/Stage.js';
import { Timeline } from '../../src/systems/TimelineController.js';
import { playEvent } from '../../src/systems/StoryDirector.js';

const { toRoom307 } = await import('../../src/episodes/episode-01-hotel/environment/hotelPlan.js');
const DT = 1 / 30;
const run = (id) => {
  const e = episode.timeline.find((x) => x.id === id);
  const stage = new Stage({ quality: 'low', scene: new THREE.Scene(), applyLook: () => new THREE.Group() }, SCENES, episode.characters), timeline = new Timeline();
  stage.load(e.scene);
  playEvent(e, { stage, timeline, io: { say() {}, sound() {}, cut() {} } });
  return { e, step: (to, from = 0) => { for (let t = from + DT; t < to; t += DT) { timeline.update(DT); stage.update(DT, t); } }, at: (n) => stage.actors[n].ch.object.position };
};

test('EV-04 berakhir di ambang pintu 307 dan EV-05 meneruskan dari titik yang sama persis', () => {
  const a = run('EV-04');
  a.step(a.e.duration);
  const b = run('EV-05');
  b.step(1 / 20);
  for (const n of ['ari', 'lina']) {
    const [x, z] = toRoom307(a.at(n).x, a.at(n).z);
    assert.ok(Math.hypot(x - b.at(n).x, z - b.at(n).z) < 0.25, `${n}: ${a.at(n).toArray()} vs ${b.at(n).toArray()}`);
  }
});
test('EV-05 dibuka dengan keduanya datang dari balik pintu ke posisi awal adegan', () => {
  const r = run('EV-05');
  r.step(0.2);
  for (const n of ['ari', 'lina']) assert.ok(r.at(n).x < -4.3, n + ' mulai di luar kamar');
  r.step(9, 0.2);
  assert.ok(r.at('ari').distanceTo(new THREE.Vector3(1.1, 0, 1.4)) < 0.4, 'ari ' + r.at('ari').toArray());
  assert.ok(r.at('lina').distanceTo(new THREE.Vector3(-0.8, 0, 2)) < 0.4, 'lina ' + r.at('lina').toArray());
});

test('EV-03 -> EV-04: keluar lift dan berjalan dalam satu adegan, tanpa berhenti sampai lukisan', () => {
  const lift = episode.timeline.find((e) => e.id === 'EV-03');
  assert.ok(!lift.steps.some((s) => s.world === 'liftOpen' && s.at > 40), 'pintu di lantai 3 baru terbuka di EV-04');
  const r = run('EV-04');
  r.step(0.1);
  for (const n of ['ari', 'lina']) assert.ok(r.at(n).z > 4.2, n + ' mulai di dalam kabin');
  let from = 0.1, last = { ari: r.at('ari').z, lina: r.at('lina').z };
  for (let t = 3; t <= 16; t += 1) {
    r.step(t, from); from = t;
    for (const n of ['ari', 'lina']) {
      if (t > 3) assert.ok(last[n] - r.at(n).z > 1, `${n} berhenti atau melompat di detik ${t}`);
      assert.ok(t === 3 || last[n] - r.at(n).z < 1.6, `${n} melompat di detik ${t}`);
      last[n] = r.at(n).z;
    }
  }
});
