import '../setup.mjs';
import test from 'node:test';
import assert from 'node:assert/strict';
import * as THREE from 'three';
const { episode, SCENES } = await import('../../src/preview/scenes.js');
const { playEvent } = await import('../../src/systems/StoryDirector.js');
const { Stage } = await import('../../src/app/Stage.js');
const { Timeline } = await import('../../src/systems/TimelineController.js');
const DT = 1 / 30;
import { ENTER } from '../../src/episodes/episode-01-hotel/scripts/doorEntry.js';
const event = episode.timeline.find((e) => e.id === 'EV-05');

test('EV-05: durasi dan dialog tidak berubah', () => {
  assert.ok(Math.abs(event.duration + event.squeezed - (122.5 + ENTER + 8 + 2.6)) < 1e-6); // keluar kamar disunting ulang // +adegan masuk dan keluar kamar
  const says = event.steps.filter((s) => s.say);
  assert.equal(says.length, 17);
  assert.equal(says[0].at, 10 + ENTER);
  assert.equal(says.at(-1).say[1], 'Mungkin. Aku ikut.');
});

test('EV-05: buku Lina tidak menutupi mata atau mulut pada shot wajahnya, dan dilepas saat reset', () => {
  const stage = new Stage({ quality: 'high', scene: new THREE.Scene(), applyLook: () => new THREE.Group() }, SCENES, episode.characters), timeline = new Timeline();
  stage.load(event.scene);
  let shot = null, age = 0;
  playEvent(event, { stage, timeline, io: { say: () => {}, sound: () => {}, cut: (s) => { shot = s; age = 0; } } });
  const lina = stage.actors.lina, book = lina.ch.props.book, parent = book.parent, bad = new Set();
  const ray = new THREE.Raycaster();
  let checked = 0;
  for (let t = 0; t < event.duration; t += DT) {
    timeline.update(DT); stage.update(DT, t); age += DT;
    if (!lina.book || shot?.head !== 'lina' || age < 1) continue;
    lina.ch.object.updateMatrixWorld(true);
    const head = lina.ch.head, center = head.localToWorld(new THREE.Vector3(0, 1.3, 0));
    const eye = center.clone().add(new THREE.Vector3(...shot.offset));
    for (const [x, y] of [[-0.55, 1.25], [0.55, 1.25], [0, 0.5]]) {
      const point = head.localToWorld(new THREE.Vector3(x, y, 1.25)), dir = point.sub(eye), far = dir.length();
      ray.set(eye, dir.normalize()); ray.far = far; checked++;
      if (ray.intersectObject(book, true).length) bad.add(t.toFixed(0));
    }
  }
  assert.ok(checked > 300, 'sampel ' + checked);
  assert.deepEqual([...bad], []);
  stage.resetActors();
  assert.equal(book.parent, parent);
});

test('EV-05: saat indra keenam memperingatkan (21,5-23,8 dtk), pandangan Lina tetap ke pintu', () => {
  const stage = new Stage({ quality: 'high', scene: new THREE.Scene(), applyLook: () => new THREE.Group() }, SCENES, episode.characters), timeline = new Timeline();
  stage.load(event.scene);
  playEvent(event, { stage, timeline, io: { say: () => {}, sound: () => {}, cut: () => {} } });
  const lina = stage.actors.lina;
  let worst = 0;
  for (let t = DT; t < 23.8 + ENTER; t += DT) {
    timeline.update(DT); stage.update(DT, t);
    if (t < 21.8 + ENTER) continue;
    lina.ch.object.updateMatrixWorld(true);
    const head = lina.ch.head, a = head.localToWorld(new THREE.Vector3(0, 1.3, 0)), f = head.localToWorld(new THREE.Vector3(0, 1.3, 1)).sub(a), p = lina.ch.object.position;
    const d = Math.atan2(f.x, f.z) - Math.atan2(-3.9 - p.x, -1.6 - p.z);
    worst = Math.max(worst, Math.abs(Math.atan2(Math.sin(d), Math.cos(d))));
  }
  assert.ok(worst < 0.7, 'simpangan ' + worst.toFixed(2) + ' rad');
});
