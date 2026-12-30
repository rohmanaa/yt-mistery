import '../setup.mjs';
import test from 'node:test';
import assert from 'node:assert/strict';
import * as THREE from 'three';

const { createVoxelCharacter: build } = await import('../../src/characters/shared/CharacterBuilder.js');
const CAST = await import('../../src/characters/index.js');
const createVoxelCharacter = (n) => build(CAST[n]);
const { AnimationController } = await import('../../src/characters/shared/AnimationController.js');
const ACTIONS = Object.fromEntries(CAST.CAST.map((c) => [c.name, c.actions]));
const { REFERENCE } = await import('../../src/characters/shared/anatomy.js');
const NAMES = ['ari', 'lina', 'attendant'];
const make = (name) => new AnimationController(createVoxelCharacter(name));
const run = (a, seconds, fps = 60, each) => { for (let i = 0; i < Math.round(seconds * fps); i++) { a.update(1 / fps); each?.(i / fps); } };
const ankle = (a, side) => { a.ch.object.updateMatrixWorld(true); return a.ch.rig[side + 'Foot'].getWorldPosition(new THREE.Vector3()); };

/** Kaki yang tertanam (tidak mengayun) tidak boleh bergeser di dunia. */
function slide(a, seconds) {
  let worst = 0; const last = {};
  run(a, seconds, 60, () => a.loco.feet.forEach((f) => {
    const side = f.side > 0 ? 'Left' : 'Right', planted = !f.swing && !f.step;
    ankle(a, side); // perbarui matriks dunia
    // titik tumpu di sol: saat tumit terangkat porosnya ujung sepatu (pergelangan memang ikut bergerak)
    const toe = (f.roll ?? 0) > 0.02, p = a.ch.rig[side + 'Foot'].localToWorld(new THREE.Vector3(0, -a.ch.metrics.ANKLE, toe ? a.loco.sole.toe : 0));
    if (planted && last[side]?.toe === toe) worst = Math.max(worst, Math.hypot(p.x - last[side].p.x, p.z - last[side].p.z));
    last[side] = planted ? { p, toe } : null;
  }));
  return worst;
}

for (const name of NAMES) for (const [gait, z] of [['jalan', 6], ['lari', 12]]) test(`${name}: ${gait} tanpa kaki meluncur, sampai tujuan`, () => {
  const a = make(name);
  a.walkTo(0, z, gait);
  const worst = slide(a, 9);
  assert.ok(worst < 0.012, `geser per frame ${worst}`);
  assert.ok(Math.abs(a.ch.object.position.z - z) < 0.05);
  assert.equal(a.state, 'Idle');
  for (const s of ['Left', 'Right']) assert.ok(Math.abs(ankle(a, s).y - a.ch.metrics.ANKLE * 0.25) < 0.02, 'menapak');
});

test('lari dipercepat bertahap dan diperlambat saat berhenti', () => {
  const a = make('ari'); a.set('lari');
  run(a, 0.3); assert.ok(a.loco.speed < 0.6, 'belum penuh: ' + a.loco.speed);
  run(a, 2); assert.ok(a.loco.speed > 3.1);
  a.set('berhenti'); run(a, 0.2); assert.ok(a.loco.speed > 1, 'tidak berhenti seketika');
  run(a, 2); assert.equal(a.loco.speed, 0);
});

test('prioritas, interupsi, dan transisi halus', () => {
  const a = make('lina'); a.set('kaget'); run(a, 0.5);
  assert.equal(a.play('LookingAround'), false);
  assert.equal(a.state, 'Surprise');
  const q = () => Object.values(a.ch.rig).slice(1).map((j) => j.quaternion.clone());
  let prev = q(), worst = 0;
  let action = '', f = 0; const step = () => { const now = q(); f++; now.forEach((v, i) => { const d = v.angleTo(prev[i]); worst = Math.max(worst, d); }); prev = now; };
  for (const x of ['lari', 'takut', 'idle', 'berpikir', 'kaget', 'jalan', 'kiri', 'gemetar kuat', 'pulih']) { action = x; f = 0; a.set(x); run(a, 0.45, 60, step); }
  // Ambang 0.45 rad/frame dikalibrasi untuk Ari. Kaki yang lebih pendek mengubah sudut lutut lebih cepat untuk
  // gerak telapak yang sama, jadi ambang diskalakan dengan tinggi pinggul (acuan 2.8).
  const limit = 0.45 * REFERENCE.HIP / a.ch.metrics.HIP;
  assert.ok(worst < limit, 'lompatan sudut per frame: ' + worst + ' (batas ' + limit.toFixed(3) + ')');
});

test('gemetar: tiga tingkat, deterministik, berhenti sesuai durasi', () => {
  const amp = (level, extra) => {
    const a = make('ari'); a.set('gemetar ' + level); if (extra) a.tremble.start(level, extra);
    const xs = []; run(a, 2, 60, () => xs.push(a.ch.rig.LeftHand.rotation.x));
    return { spread: Math.max(...xs.slice(60)) - Math.min(...xs.slice(60)), xs, a };
  };
  const [m, s, k] = ['ringan', 'sedang', 'kuat'].map((l) => amp(l));
  assert.ok(m.spread < s.spread && s.spread < k.spread && k.spread < 0.5);
  assert.deepEqual(amp('kuat').xs.map((x) => x.toFixed(5)), k.xs.map((x) => x.toFixed(5)));
  assert.equal(amp('sedang', { TrembleDuration: 1 }).a.tremble.params, null);
});

test('tidak bergantung frame rate, bisa dijeda, dan setiap aksi stabil', () => {
  const pos = (fps) => { const a = make('ari'); a.walkTo(0, 8, 'jalan'); run(a, 2, fps); return a.ch.object.position.z; };
  assert.ok(Math.abs(pos(30) - pos(120)) < 0.08);
  const a = make('ari'); a.set('jalan'); run(a, 1); a.paused = true;
  const before = a.ch.rig.LeftUpperLeg.rotation.x; run(a, 1); assert.ok(Math.abs(a.ch.rig.LeftUpperLeg.rotation.x - before) < 1e-6);
  for (const name of NAMES) for (const action of ACTIONS[name]) {
    const b = make(name); b.set(action); run(b, 2.5, 30);
    b.ch.object.updateMatrixWorld(true);
    for (const j of Object.values(b.ch.rig)) assert.ok(j.matrixWorld.elements.every(Number.isFinite), `${name} ${action}`);
    const box = new THREE.Box3().setFromObject(b.ch.object);
    assert.ok(box.min.y > -0.06, `${name} ${action} menembus lantai ${box.min.y}`);
  }
});
