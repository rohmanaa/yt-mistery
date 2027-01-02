// 05E fase 6 langkah 2A: kualitas gerak ambil/taruh untuk keempat karakter.
import '../setup.mjs';
import test from 'node:test';
import assert from 'node:assert/strict';
import * as THREE from 'three';

const root = '../../src/episodes/episode-02-village/environment/interaction/physical';
const CAST = await import('../../src/characters/index.js');
const { createCharacter } = await import('../../src/characters/CharacterFactory.js');
const { MANNERS } = await import(`${root}/pickup.js`);
const { startScenario } = await import(`${root}/pickupScenario.js`);
const V = () => new THREE.Vector3(), Q = () => new THREE.Quaternion(), DEG = 180 / Math.PI;
const WHO = ['ari', 'lina', 'father', 'mother'], JOINTS = ['Hips', 'Spine', 'Chest', 'Neck', 'RightUpperArm', 'RightForearm', 'RightHand'];

function measure(who, name) {
  const room = new THREE.Group(), a = createCharacter(CAST[who]), debug = {};
  const { item, session } = startScenario(a, room, { item: name, debug });
  const r = a.ch.rig, at = {}, times = {};
  let previous, turn = 0, feet, drift = 0, tilt = 0, relative = null, wobble = 0;
  const world = (n) => r[n].getWorldPosition(V());
  for (let i = 0; i < 3000 && session.state !== 'COMPLETE'; i++) {
    a.update(1 / 60); session.update(1 / 60); room.updateMatrixWorld(true);
    const s = session.state;
    times[s] = (times[s] ?? 0) + 1 / 60;
    const now = JOINTS.map((n) => r[n].quaternion.clone());
    if (previous) now.forEach((q, k) => (turn = Math.max(turn, q.angleTo(previous[k]) * DEG)));
    previous = now;
    if (['REACHING', 'CONTACTING', 'GRIPPING', 'LIFTING'].includes(s)) {
      feet ??= [world('LeftFoot'), world('RightFoot')];
      drift = Math.max(drift, world('LeftFoot').distanceTo(feet[0]), world('RightFoot').distanceTo(feet[1]));
    }
    if (['CONTACTING', 'LOWERING'].includes(s)) {
      const up = V().set(0, 1, 0).applyQuaternion(r.Chest.getWorldQuaternion(Q()));
      at[s] = { torso: up.angleTo(V().set(0, 1, 0)) * DEG, elbow: -r.RightForearm.rotation.x * DEG, elbowDrop: world('RightShoulder').y - world('RightForearm').y, hips: world('Hips').y };
    }
    if (['CONTACTING', 'GRIPPING', 'LIFTING', 'HOLDING', 'MOVING'].includes(s)) tilt = Math.max(tilt, Math.asin(Math.abs(V().set(1, 0, 0).transformDirection(r.RightHand.matrixWorld).y)) * DEG);
    if (s === 'MOVING') { // benda diam terhadap tangan selama dibawa
      const p = r.RightHand.worldToLocal(item.getWorldPosition(V()));
      if (relative) wobble = Math.max(wobble, p.distanceTo(relative) * a.ch.object.scale.x);
      relative = p;
    }
  }
  const idle = createCharacter(CAST[who]);
  for (let i = 0; i < 60; i++) idle.update(1 / 60);
  idle.ch.object.updateMatrixWorld(true);
  return { session, at, times, turn, drift, tilt, wobble, standing: idle.ch.rig.Hips.getWorldPosition(V()).y, a };
}
const runs = Object.fromEntries(WHO.flatMap((who) => ['ember', 'kardus'].map((item) => [`${who}/${item}`, measure(who, item)])));
const each = (fn) => () => { for (const [id, r] of Object.entries(runs)) fn(id, r); };

test('2A: selesai untuk semua karakter dan benda', each((id, r) => assert.equal(r.session.state, 'COMPLETE', id)));
test('2A: batang tubuh membungkuk saat meraih (>= 14 derajat) dan menaruh (>= 25 derajat)', each((id, r) => {
  assert.ok(r.at.CONTACTING.torso >= 14, `${id} ${r.at.CONTACTING.torso}`);
  assert.ok(r.at.LOWERING.torso >= 25, `${id} ${r.at.LOWERING.torso}`);
}));
test('2A: panggul turun saat menaruh di tempat rendah (>= 3 cm)', each((id, r) => assert.ok(r.standing - r.at.LOWERING.hips >= 0.03, `${id} ${r.standing - r.at.LOWERING.hips}`)));
test('2A: siku menekuk (25-135 derajat) dan berada di bawah bahu', each((id, r) => {
  for (const s of ['CONTACTING', 'LOWERING']) {
    assert.ok(r.at[s].elbow >= 25 && r.at[s].elbow <= 135, `${id} ${s} ${r.at[s].elbow}`);
    assert.ok(r.at[s].elbowDrop > 0.02, `${id} ${s} siku ${r.at[s].elbowDrop}`);
  }
}));
test('2A: telapak tegak sejajar sisi benda (miring <= 8 derajat)', each((id, r) => assert.ok(r.tilt <= 8, `${id} ${r.tilt}`)));
test('2A: kaki terkunci selama meraih dan mengangkat (<= 1,5 cm)', each((id, r) => assert.ok(r.drift <= 0.015, `${id} ${r.drift}`)));
test('2A: tidak ada sendi yang melompat (<= 25 derajat per frame)', each((id, r) => assert.ok(r.turn <= 25, `${id} ${r.turn}`)));
test('2A: benda stabil di tangan saat dibawa (<= 1 cm per frame)', each((id, r) => assert.ok(r.wobble <= 0.01, `${id} ${r.wobble}`)));
test('2A: gaya tiap karakter berbeda dalam waktu dan postur', () => {
  assert.equal(new Set(WHO.map((w) => JSON.stringify(MANNERS[w]))).size, 4);
  assert.equal(new Set(WHO.map((w) => (runs[`${w}/ember`].times.LOOKING + runs[`${w}/ember`].times.REACHING).toFixed(1))).size, 4);
});
test('2A: lapisan badan dan arah siku dilepas setelah selesai', each((id, r) => assert.deepEqual([r.a.bodyLayer, r.a.hand.pole], [null, null], id)));
