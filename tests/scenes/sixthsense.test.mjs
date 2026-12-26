import '../setup.mjs';
import test from 'node:test';
import assert from 'node:assert/strict';
import * as THREE from 'three';

const { SceneManager } = await import('../../src/core/SceneManager.js');
const { SCENES, episode } = await import('../../src/preview/scenes.js');
const { SENSE_PRESETS, SENSE_PATH } = await import('../../src/preview/sense.js');
const { levelOf } = await import('../../src/systems/SixthSenseSystem.js');

const DT = 1 / 30;
function setup(level = 'medium') {
  const scene = new THREE.Scene();
  const engine = { quality: 'high', scene, applyLook: () => new THREE.Group() };
  const m = new SceneManager(engine, SCENES, episode.characters), events = [];
  m.onSense = (type, data) => events.push({ type, ...data });
  m.load('sense');
  m.sense.configure('pintu-tua', { active: level !== 'none', intensity: SENSE_PRESETS[level] });
  const { lina, ari } = m.actors;
  let clock = 0;
  const run = (seconds, each) => { for (let i = 0; i < seconds / DT; i++) { m.update(DT, clock += DT); each?.(); } };
  const count = (type) => events.filter((e) => e.type === type).length;
  return { m, lina, ari, events, run, count, engine };
}
const finite = (actor) => Object.values(actor.ch.rig).every((j) => [...j.position, ...j.rotation.toArray().slice(0, 3)].every(Number.isFinite));

test('tanpa anomali: tidak ada reaksi dan tidak ada efek', () => {
  const s = setup('none');
  s.lina.walkTo(...SENSE_PATH.near); s.run(8);
  assert.equal(s.events.length, 0);
  assert.equal(s.m.sense.strength, 0);
  assert.equal(s.m.effects.group, null);
  assert.ok(s.lina.ch.object.position.z < -1.4, 'Lina sampai tujuan tanpa berhenti');
});

test('lemah, sedang, kuat: tingkat reaksi berbeda', () => {
  const got = {};
  for (const level of ['weak', 'medium', 'strong']) {
    const s = setup(level);
    assert.equal(levelOf(s.lina.ch.def.sense, SENSE_PRESETS[level]), level);
    s.lina.walkTo(...SENSE_PATH.near);
    let head = 0, peak = 0, backed = 0, closest = 99;
    s.run(11, () => {
      assert.ok(finite(s.lina) && finite(s.ari), level);
      if (s.lina.state === 'Sensing') {
        const z = s.lina.ch.object.position.z; closest = Math.min(closest, z); backed = Math.max(backed, z - closest);
        if (s.lina.senseFlags.eyes) head = 1;
      }
      peak = Math.max(peak, s.m.sense.strength);
    });
    assert.equal(s.events[0].level, level);
    assert.equal(s.count('warn'), 1, level);
    got[level] = { backed, peak, head };
  }
  assert.ok(got.weak.backed < 0.02, 'lemah tidak mundur');
  assert.ok(got.medium.backed > 0.12 && got.strong.backed > got.medium.backed, JSON.stringify(got));
  assert.ok(got.weak.peak < got.medium.peak && got.medium.peak < got.strong.peak);
  assert.equal(got.medium.head, 0); assert.equal(got.strong.head, 1);
});

test('masuk jangkauan: berhenti bertahap, menoleh, ekspresi berubah', () => {
  const s = setup();
  s.lina.walkTo(...SENSE_PATH.near);
  while (!s.count('detect')) s.run(DT);
  const speeds = [s.lina.loco.speed];
  s.run(1.2, () => speeds.push(s.lina.loco.speed));
  assert.ok(speeds[0] > 0.8 && speeds.at(-1) < 0.02);
  assert.ok(speeds.some((v) => v > 0.2 && v < 0.9), 'melambat, bukan berhenti seketika');
  assert.equal(s.lina.ch.expression, 'khawatir');
  assert.equal(s.lina.state, 'Sensing');
});

test('Ari merespons: menoleh ke Lina, mengikuti pandangan, lalu memeriksa', () => {
  const s = setup();
  const from = s.ari.ch.object.position.z;
  s.lina.walkTo(...SENSE_PATH.near); s.run(12);
  assert.deepEqual(s.events.filter((e) => e.type === 'ally').map((e) => e.step), ['notice', 'follow-gaze', 'investigate']);
  assert.ok(s.ari.ch.object.position.z < from - 1, 'Ari mendekati sumber');
  assert.ok(s.ari.ch.object.position.z > SENSE_PATH.source[1] + 1, 'tetapi berhenti sebelum sampai');
});

test('keluar jangkauan dan cooldown', () => {
  const s = setup();
  s.lina.walkTo(...SENSE_PATH.near); s.run(10);
  assert.equal(s.count('detect'), 1);
  s.run(8); // tetap di dalam: tidak memicu ulang walau cooldown habis
  assert.equal(s.count('detect'), 1);
  s.m.resetActors(); s.lina.walkTo(...SENSE_PATH.near); s.run(3);
  assert.equal(s.count('detect'), 2);
  const a = s.m.sense.get('pintu-tua');
  a.radius = 1; s.run(0.2); // sumber jadi di luar jangkauan
  assert.equal(s.events.at(-1).reason, 'left');
  assert.equal(s.lina.state, 'Idle');
  a.radius = 4.5; s.run(2); // di dalam lagi tetapi masih cooldown
  assert.equal(s.count('detect'), 2);
  assert.equal(s.m.sense.state, 'cooldown');
  s.run(6);
  assert.equal(s.count('detect'), 3);
});

test('interupsi: perintah lain selalu menang, sisa reaksi dibersihkan', () => {
  for (const action of ['kaget', 'jalan', 'lari', 'buka pintu', 'berhenti']) {
    const s = setup('strong');
    s.lina.walkTo(...SENSE_PATH.near);
    while (!s.count('detect')) s.run(DT);
    s.run(2.5); s.lina.set(action); s.run(0.3, () => assert.ok(finite(s.lina), action));
    assert.equal(s.events.find((e) => e.type === 'end').reason, 'interrupted', action);
    assert.notEqual(s.lina.state, 'Sensing', action);
    assert.equal(s.lina.senseFlags, null, action);
    assert.equal(s.count('detect'), 1, action);
  }
});

test('berlari juga berhenti, dan perintah pada Ari tidak ditimpa', () => {
  const s = setup();
  s.lina.walkTo(...SENSE_PATH.near, 'lari'); s.run(3.5);
  assert.equal(s.count('detect'), 1);
  assert.ok(s.lina.loco.speed < 0.02);
  s.ari.walkTo(-2, 5); s.run(4);
  assert.ok(['idle', 'jalan'].includes(s.ari.action), s.ari.action + ' ' + s.ari.state);
  assert.ok(s.ari.ch.object.position.z > 4, 'Ari mengikuti perintah barunya');
});

test('jeda membekukan deteksi; pindah adegan membersihkan efek', () => {
  const s = setup('strong');
  s.lina.walkTo(...SENSE_PATH.near); s.run(3);
  assert.ok(s.m.effects.group);
  const t = s.lina.t; s.lina.paused = true; s.run(3);
  assert.equal(s.lina.t, t);
  s.lina.paused = false;
  s.m.load('lobby');
  assert.equal(s.m.effects.group, null);
  assert.equal(s.m.sense.anomalies.length, 0);
});

test('kuat: telapak kanan naik ke sisi kepala', () => {
  const s = setup('strong');
  s.lina.walkTo(...SENSE_PATH.near);
  while (!(s.lina.state === 'Sensing' && s.lina.t > 3)) s.run(DT);
  s.lina.ch.object.updateMatrixWorld(true);
  const { Head, RightHand } = s.lina.ch.rig;
  const p = Head.worldToLocal(RightHand.localToWorld(new THREE.Vector3(0, -0.28, 0)));
  assert.ok(p.x < -0.9 && p.x > -2.1 && p.y > 1 && p.y < 2.8, p.toArray().join());
});

test('anomali lebih kuat mengambil alih; yang lebih lemah tidak', () => {
  const s = setup('weak');
  const SixthSenseSystem = s.m.sense.constructor;
  const ends = [];
  s.m.sense = new SixthSenseSystem({
    sensor: s.lina, ally: s.ari, onEvent: (type, d) => type !== 'ally' && ends.push([type, d.id, d.reason ?? d.level]),
    anomalies: [{ id: 'a', position: [0, 0, 3], intensity: 0.3 }, { id: 'b', position: [1, 0, 3], intensity: 0.9, active: false }, { id: 'c', position: [0, 0, 3], intensity: 0.1, active: false }],
  });
  s.run(1); s.m.sense.configure('c', { active: true }); s.run(0.2);
  s.m.sense.configure('b', { active: true }); s.run(0.2);
  assert.deepEqual(ends, [['detect', 'a', 'weak'], ['end', 'a', 'preempted'], ['detect', 'b', 'strong']]);
});
