import '../setup.mjs';
import test from 'node:test';
import assert from 'node:assert/strict';
import * as THREE from 'three';
const { episode, SCENES } = await import('../../src/preview/scenes.js');
const { playEvent } = await import('../../src/systems/StoryDirector.js');
const { Stage } = await import('../../src/app/Stage.js');
const { Timeline } = await import('../../src/systems/TimelineController.js');

test('buku yang dibawa Lina tidak terangkat sampai menutupi wajah (EV-03, saat diam)', () => {
  const event = episode.timeline.find((e) => e.id === 'EV-03');
  const stage = new Stage({ quality: 'high', scene: new THREE.Scene(), applyLook: () => new THREE.Group() }, SCENES, episode.characters), timeline = new Timeline();
  stage.load(event.scene);
  playEvent(event, { stage, timeline, io: { say: () => {}, sound: () => {}, cut: () => {} } });
  const rig = stage.actors.lina.ch.rig;
  for (let t = 1 / 30; t < event.duration; t += 1 / 30) {
    timeline.update(1 / 30); stage.update(1 / 30, t);
    assert.ok(rig.LeftForearm.rotation.x > -1.2, `lengan naik pada ${t.toFixed(1)} dtk: ${rig.LeftForearm.rotation.x.toFixed(2)}`);
  }
});
