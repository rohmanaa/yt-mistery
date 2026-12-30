import '../setup.mjs';
import test from 'node:test';
import assert from 'node:assert/strict';
import * as THREE from 'three';

const { Stage } = await import('../../src/app/Stage.js');
const { SCENES, episode } = await import('../../src/preview/scenes.js');
const { Timeline } = await import('../../src/systems/TimelineController.js');
const { playEvent, OPS, faceYaw } = await import('../../src/systems/StoryDirector.js');

const { ARRIVE } = await import('../../src/episodes/episode-01-hotel/scripts/liftTrips.js');
const DT = 1 / 30;
function play(id) {
  const event = episode.timeline.find((e) => e.id === id);
  const engine = { quality: 'high', scene: new THREE.Scene(), applyLook: () => new THREE.Group() };
  const stage = new Stage(engine, SCENES, episode.characters), timeline = new Timeline();
  const log = [], modes = [];
  let t = 0;
  stage.load(event.scene);
  stage.onSense = (type, d) => log.push({ t, type, ...d });
  const io = { cut: (s) => { if (typeof s === 'string') assert.ok(stage.world.shots[s], `${id}: shot ${s}`); }, say: () => {}, sound: () => {} };
  playEvent(event, { stage, timeline, io });
  for (; t < event.duration; t += DT) {
    timeline.update(DT);
    stage.update(DT, t);
    modes.push([t, stage.actors.lina.eyes.mode]);
    for (const a of Object.values(stage.actors)) assert.ok(a.ch.object.position.toArray().every(Number.isFinite), id);
  }
  return { event, stage, log, modes };
}

test('jumlah shot per adegan tidak berubah', () => {
  const counts = Object.fromEntries(Object.entries(SCENES).map(([id, d]) => [id, Object.keys(d.build({ quality: 'high' }).shots).length]));
  assert.deepEqual(counts, { studio: 7, lab: 5, exterior: 9, lobby: 9, corridor: 9, lift: 5, secret404: 4, ending: 3, room307: 9, basement: 9, rooftop: 9, sense: 4, assets: 10 });
});

test('timeline memakai adegan, langkah, dan urutan yang sah', () => {
  for (const e of episode.timeline) {
    assert.ok(episode.storyEvents.find((s) => s.id === e.sc).scenes.includes(e.scene), e.id);
    for (const s of e.steps) {
      assert.ok(s.at < e.duration, e.id);
      assert.ok(Object.keys(s).some((k) => OPS.includes(k)), e.id);
    }
  }
});

test('kejadian tanpa otherPresence tidak pernah membuat mata merah', () => {
  for (const e of episode.timeline.filter((x) => !x.steps.some((s) => s.otherPresence))) {
    assert.ok(!play(e.id).modes.some(([, m]) => m === 'otherPresence'), e.id);
  }
});

test('404: deteksi lemah, sedang, lalu Other Presence hanya setelah langkahnya', () => {
  const r = play('EV-07');
  const IN = ARRIVE - 2.4; // meja editing memangkas 2,4 dtk indikator lift di awal (finalCut.js)
  const got = r.log.filter((x) => x.type === 'detect').map((x) => [x.id, x.level]);
  assert.deepEqual(got, [['pintu-404-dekat', 'weak'], ['pintu-404-sentuh', 'medium'], ['story:otherPresence', 'strong']]);
  assert.ok(r.log[0].t < IN + 13, 'Lina merasakan sebelum Ari menyentuh pintu');
  const red = r.modes.filter(([, m]) => m === 'otherPresence');
  assert.ok(red.length && red[0][0] >= IN + 34 - 2.6); // pacingV2 memangkas 2,6 dtk hening sebelum ketukan
  assert.equal(r.modes.at(-1)[1], 'normal');
  assert.equal(r.stage.world.doors[0].value, 0, 'pintu tetap tertutup');
});

test('307: buku di meja, pintu kedua muncul, reaksi kuat', () => {
  const r = play('EV-05');
  assert.ok(!r.stage.actors.ari.held, 'buku tetap di meja, dibuka di tempat');
  assert.ok(r.stage.world.group.getObjectByName('pintu-307-kedua').visible);
  assert.deepEqual(r.log.filter((x) => x.type === 'detect').map((x) => x.level), ['strong']);
});

test('stage 10: durasi 8–12 menit dan semua kejadian bisa diputar berurutan', () => {
  const total = episode.timeline.reduce((s, e) => s + e.duration, 0);
  assert.ok(total >= 480 && total <= 720, `total ${total}`);
  for (const e of episode.timeline) play(e.id);
});

test('stage 10: close-up cerita berada di depan wajah, bukan di belakang kepala', () => {
  for (const e of episode.timeline.filter((x) => x.id !== 'EV-08')) {
    const engine = { quality: 'high', scene: new THREE.Scene(), applyLook: () => new THREE.Group() };
    const stage = new Stage(engine, SCENES, episode.characters), timeline = new Timeline();
    stage.load(e.scene);
    const bad = [];
    let t = 0;
    const io = { say: () => {}, sound: () => {}, cut: (s) => {
      if (typeof s === 'string' || !s.head) return;
      const yaw = faceYaw(stage.actors[s.head]), [x, , z] = s.offset;
      if ((x * Math.sin(yaw) + z * Math.cos(yaw)) / Math.hypot(x, z) < 0.4) bad.push([t.toFixed(1), s.head]);
    } };
    playEvent(e, { stage, timeline, io });
    for (; t < e.duration; t += DT) { timeline.update(DT); stage.update(DT, t); }
    assert.deepEqual(bad, [], e.id);
  }
});

test('307: tidak ada tokoh di dalam kasur dan buku tidak menembus kepala', () => {
  const event = episode.timeline.find((e) => e.id === 'EV-05');
  const stage = new Stage({ quality: 'high', scene: new THREE.Scene(), applyLook: () => new THREE.Group() }, SCENES, episode.characters), timeline = new Timeline();
  stage.load(event.scene);
  playEvent(event, { stage, timeline, io: { cut: () => {}, say: () => {}, sound: () => {} } });
  const bad = new Set();
  for (let t = 0; t < event.duration; t += DT) {
    timeline.update(DT);
    stage.update(DT, t);
    // kasur kamar 307: pusat (-1.2, -1.9), ukuran 2,8 x 3,8; 0,3 = setengah badan
    for (const n of ['ari', 'lina']) {
      const p = stage.actors[n].ch.object.position;
      if (p.x > -2.9 && p.x < 0.5 && p.z > -4.1 && p.z < 0.3) bad.add(`${n} di kasur t=${Math.floor(t)}`);
    }
    const a = stage.actors.ari;
    if (a.held && t > 25) {
      a.ch.object.updateMatrixWorld(true);
      const head = new THREE.Box3().setFromObject(a.ch.head).expandByScalar(-0.08);
      if (head.intersectsBox(new THREE.Box3().setFromObject(a.held))) bad.add(`buku di kepala t=${Math.floor(t)}`);
    }
  }
  assert.deepEqual([...bad].slice(0, 6), []);
});

test('ketukan 404: keras mengikuti jarak, arah mengikuti posisi pintu di layar', async () => {
  const { placeSound, KNOCK_SOURCE } = await import('../../src/systems/AudioManager.js');
  const camera = new THREE.PerspectiveCamera();
  camera.position.set(0, 2.5, -16.4); camera.lookAt(0, 2.5, -20); camera.updateMatrixWorld();
  const near = placeSound(camera, KNOCK_SOURCE);
  assert.equal(near.gain, 1); assert.ok(Math.abs(near.pan) < 0.05);
  camera.position.set(6, 2.5, -2); camera.lookAt(6, 2.5, -20); camera.updateMatrixWorld();
  const far = placeSound(camera, KNOCK_SOURCE);
  assert.ok(far.gain < 0.5 && far.pan < -0.1);
});

test('baris indra keenam punya id suara dan tercantum di daftar rekaman', async () => {
  const { senseList, voiceList } = await import('../../tools/voice-list.mjs');
  const rows = senseList(), list = voiceList();
  assert.equal(rows.length, 4);
  for (const [id, line] of rows) assert.ok(list.includes(`| \`${id}.mp3\` | lina | ${line} |`), id);
});
