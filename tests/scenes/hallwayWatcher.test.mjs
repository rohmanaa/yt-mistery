import '../setup.mjs';
import test from 'node:test';
import assert from 'node:assert/strict';
import * as THREE from 'three';
const { episode, SCENES } = await import('../../src/preview/scenes.js');
const { playEvent } = await import('../../src/systems/StoryDirector.js');
const { Stage } = await import('../../src/app/Stage.js');
const { Timeline } = await import('../../src/systems/TimelineController.js');
const DT = 1 / 30;
import { LEAD } from '../../src/episodes/episode-01-hotel/scripts/corridorEntry.js';
import { EXIT } from '../../src/episodes/episode-01-hotel/scripts/doorEntry.js';
const event = episode.timeline.find((e) => e.id === 'EV-04');

test('EV-04: durasi dan dialog tidak berubah', () => {
  assert.equal(event.duration + event.squeezed, 51.5 + EXIT + LEAD); // +keluar lift dan berjalan ke pintu 307
  assert.deepEqual(event.steps.filter((s) => s.say).map((s) => s.say[1]), ['Lukisan itu sudah kita lewati.', 'Tunggu.', 'Ada apa?',
    'Udaranya berubah. Seperti ada yang menahan napas.', 'Aku senteri ujungnya.', 'Cuma lorong. Tapi panjangnya tidak cocok dengan denah.', 'Kamar 307 ada di sini. Tetap di belakangku.']);
});

test('Hallway Watcher: tampil singkat, Lina menoleh lebih dulu, hilang sebelum Ari melihat', () => {
  const stage = new Stage({ quality: 'high', scene: new THREE.Scene(), applyLook: () => new THREE.Group() }, SCENES, episode.characters), timeline = new Timeline();
  stage.load(event.scene);
  let now = 0;
  playEvent(event, { stage, timeline, io: { say: () => {}, sound: () => {}, cut: () => {} } });
  const watcher = stage.world.watcher.group, { ari, lina } = stage.actors;
  const facingEnd = (a) => Math.cos(a.heading - Math.atan2(watcher.position.x - a.ch.object.position.x, watcher.position.z - a.ch.object.position.z)) > 0.9;
  let shown = null, hidden = null, linaLooks = null, ariLooks = null;
  for (now = DT; now < event.duration; now += DT) {
    timeline.update(DT); stage.update(DT, now);
    if (watcher.visible) { shown ??= now; assert.equal(hidden, null, 'tidak muncul lagi'); }
    else if (shown !== null) hidden ??= now;
    if (now > 14 + LEAD && facingEnd(lina)) linaLooks ??= now;
    if (now > 14 + LEAD && facingEnd(ari)) ariLooks ??= now;
  }
  assert.ok(hidden - shown > 3 && hidden - shown < 6, `tampil ${(hidden - shown).toFixed(1)} dtk`);
  assert.ok(linaLooks > shown && linaLooks < hidden, 'Lina melihat saat sosok masih ada');
  assert.ok(ariLooks > hidden, 'Ari baru melihat setelah sosok hilang');
  const box = new THREE.Box3().setFromObject(watcher);
  assert.ok(Math.abs(box.min.y - watcher.position.y) < 0.02, 'menapak lantai');
  assert.ok(box.max.y > 2.7 && box.max.x < 1.9 && box.min.x > -1.9, 'tinggi dan di dalam lorong');
});
