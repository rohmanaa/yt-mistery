import '../setup.mjs';
import test from 'node:test';
import assert from 'node:assert/strict';
import * as THREE from 'three';
import { episode, SCENES } from '../../src/preview/scenes.js';
import { Stage } from '../../src/app/Stage.js';
import { Timeline } from '../../src/systems/TimelineController.js';
import { playEvent } from '../../src/systems/StoryDirector.js';

const stage = new Stage({ quality: 'low', scene: new THREE.Scene(), applyLook: () => new THREE.Group() }, SCENES, episode.characters);

test('tokoh tidak pernah berpindah mendadak tanpa pergantian kamera; Ari tetap menghadap pintu saat mengintip', () => {
  const bad = [];
  for (const e of episode.timeline) {
    const timeline = new Timeline();
    stage.load(e.scene);
    playEvent(e, { stage, timeline, io: { say() {}, sound() {}, cut() {}, page() {} } });
    const last = {};
    for (let i = 1; i <= e.duration * 30; i++) {
      const t = i / 30;
      timeline.update(1 / 30); stage.update(1 / 30, t);
      for (const n of ['ari', 'lina']) {
        const o = stage.actors[n].ch.object;
        if (i > 2 && o.visible && last[n] && o.position.distanceTo(last[n]) > 0.6
          && !e.steps.some((s) => (s.shot || s.page) && Math.abs(s.at - t) < 0.25)) bad.push(`${e.id} ${t.toFixed(1)} ${n}`);
        last[n] = o.position.clone();
      }
      if (e.id === 'EV-07' && Math.abs(t - 71.4) < 0.02) {
        const ari = stage.actors.ari.ch.object;
        assert.ok(Math.cos(ari.rotation.y - Math.PI) > 0.8, 'Ari membelakangi pintu: ' + ari.rotation.y.toFixed(2));
      }
    }
  }
  assert.deepEqual(bad, []);
});
