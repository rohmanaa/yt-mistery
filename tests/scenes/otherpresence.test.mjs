import '../setup.mjs';
import test from 'node:test';
import assert from 'node:assert/strict';
import * as THREE from 'three';

const { Stage } = await import('../../src/app/Stage.js');
const { SCENES, episode } = await import('../../src/preview/scenes.js');
const { SENSE_PATH } = await import('../../src/preview/sense.js');

const DT = 1 / 30;
function setup(patch = { active: false }) {
  const engine = { quality: 'high', scene: new THREE.Scene(), applyLook: () => new THREE.Group() };
  const m = new Stage(engine, SCENES, episode.characters), events = [], modes = new Set();
  m.onSense = (type, data) => events.push({ type, ...data });
  m.load('sense');
  m.sense.configure('pintu-tua', patch);
  const { lina, ari } = m.actors;
  let clock = 0;
  const run = (s, each) => { for (let i = 0; i < s / DT; i++) { m.update(DT, clock += DT); modes.add(lina.eyes.mode); each?.(); } };
  return { m, lina, ari, events, modes, run };
}
const hex = (a) => a.ch.face.irisMat.color.getHex();
const BROWN = 0x4a2b1f;
const isBase = (a) => { assert.equal(hex(a), BROWN); assert.equal(a.ch.face.irisMat.emissive.getHex(), 0); };

test('hanya Lina yang punya keadaan mata; material iris tidak dibagi', () => {
  const s = setup();
  assert.equal(s.ari.eyes, null);
  assert.equal(s.ari.otherPresence(), false);
  assert.notEqual(s.lina.ch.face.irisMat, s.ari.ch.face.irisMat);
  isBase(s.lina);
});

test('Sixth Sense biasa (juga intensitas kuat): cyan, tidak pernah merah, lalu kembali', () => {
  for (const intensity of [0.25, 0.55, 0.9]) {
    const s = setup({ active: true, intensity });
    s.lina.walkTo(...SENSE_PATH.near); s.run(12);
    assert.ok(s.modes.has('sixthSense'), String(intensity));
    assert.ok(!s.modes.has('otherPresence'));
    isBase(s.lina);
  }
});

test('anomali otherPresence: bertahap ke marun, pulih, Ari melihat, baris lupa muncul', () => {
  const s = setup({ active: true, ability: 'otherPresence' });
  s.lina.walkTo(...SENSE_PATH.near);
  let last = null, maxStep = 0, red = 0;
  s.run(14, () => {
    const c = s.lina.ch.face.irisMat.color.clone();
    if (last) maxStep = Math.max(maxStep, Math.abs(c.r - last.r));
    last = c; red = Math.max(red, s.lina.eyes.level);
  });
  assert.equal(red, 1);
  assert.ok(maxStep < 0.06, 'tidak ada lompatan warna: ' + maxStep);
  assert.ok(s.events.some((e) => e.type === 'ally' && e.step === 'witness'));
  assert.match(s.events.find((e) => e.type === 'warn').line, /ngapain/);
  assert.equal(s.events.find((e) => e.type === 'end').reason, 'done');
  assert.equal(s.lina.state, 'Idle');
  isBase(s.lina);
});

test('kejadian cerita saat berlari; anomali lain tidak mengambil alih', () => {
  const s = setup();
  s.lina.walkTo(0, 0, 'lari'); s.run(0.5);
  assert.equal(s.m.sense.triggerOtherPresence(), true);
  assert.equal(s.m.sense.triggerOtherPresence(), false);
  s.m.sense.configure('pintu-tua', { active: true, intensity: 0.9 });
  s.run(3);
  assert.equal(s.lina.state, 'OtherPresence');
  assert.equal(s.lina.eyes.mode, 'otherPresence');
});

test('interupsi, Return to Normal, dan reset selalu memulihkan warna', () => {
  const s = setup();
  for (const stop of ['kaget', 'jalan', 'takut']) {
    s.lina.otherPresence(); s.run(3); s.lina.set(stop); s.run(2); isBase(s.lina);
  }
  s.lina.otherPresence(); s.run(3); s.lina.returnToNormal(); s.run(3.2);
  assert.equal(s.lina.state, 'Idle'); isBase(s.lina);
  s.lina.otherPresence(); s.run(3); s.lina.reset(); isBase(s.lina);
});

test('transisi panjang tetap mencapai warna penuh; intensitas 0 tidak mengubah warna', () => {
  const s = setup();
  s.lina.eyes.duration = 2.5; s.lina.otherPresence();
  let peak = 0; s.run(10, () => { peak = Math.max(peak, s.lina.eyes.level); });
  assert.equal(peak, 1);
  s.lina.eyes.intensity = 0; s.lina.otherPresence(); s.run(4, () => assert.equal(hex(s.lina), BROWN));
});

test('ekspresi tetap bekerja di atas semua keadaan mata', () => {
  const s = setup();
  for (const mood of ['takut', 'panik', 'lelah', 'waspada']) {
    s.lina.mood = mood; s.lina.moodAnyState = true;
    s.lina.otherPresence(); s.run(4);
    assert.equal(s.lina.eyes.mode, 'otherPresence', mood);
    assert.ok(Object.values(s.lina.ch.fx.cur).every(Number.isFinite));
    s.lina.set('idle'); s.run(2); isBase(s.lina);
  }
});
