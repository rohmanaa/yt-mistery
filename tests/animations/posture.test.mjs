import '../setup.mjs';
import test from 'node:test';
import assert from 'node:assert/strict';
import * as THREE from 'three';

const { createVoxelCharacter } = await import('../../src/characters/shared/CharacterBuilder.js');
const CAST = await import('../../src/characters/index.js');
const { AnimationController } = await import('../../src/characters/shared/AnimationController.js');
const { POSTURES } = await import('../../src/characters/shared/posture.js');
const run = (a, n) => { for (let i = 0; i < n; i++) a.update(1 / 30); a.ch.object.updateMatrixWorld(true); };
const low = (a) => Math.min(...['Left', 'Right'].map((s) => new THREE.Box3().setFromObject(a.ch.rig[s + 'Foot']).min.y));

for (const who of ['ari', 'lina', 'father', 'mother']) test(`${who}: duduk, jongkok, berlutut, berbaring lalu berdiri lagi`, () => {
  for (const name of Object.keys(POSTURES)) {
    const a = new AnimationController(createVoxelCharacter(CAST[who]));
    run(a, 30);
    const head = () => a.ch.rig.Head.getWorldPosition(new THREE.Vector3()).y, hips = () => a.ch.rig.Hips.getWorldPosition(new THREE.Vector3()).y;
    const standing = head(), stand = hips();
    a.posture = name; run(a, 60);
    assert.ok(hips() < stand - 0.03, name + ' pinggul turun');
    if (!POSTURES[name].lie) assert.ok(low(a) > -0.06, name + ' kaki tembus ' + low(a));
    a.posture = null; run(a, 90);
    assert.ok(Math.abs(head() - standing) < 0.06, name + ' kembali berdiri');
  }
});
