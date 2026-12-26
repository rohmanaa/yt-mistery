import '../setup.mjs';
import test from 'node:test';
import assert from 'node:assert/strict';
import * as THREE from 'three';

const { createVoxelCharacter: build } = await import('../../src/characters/shared/CharacterBuilder.js');
const CAST = await import('../../src/characters/index.js');
const createVoxelCharacter = (n) => build(CAST[n]);
const { JOINTS, ANKLE_HEIGHT, HIP_HEIGHT } = await import('../../src/characters/shared/CharacterRig.js');
const { JointController, Pose, solveLeg, solveArm } = await import('../../src/characters/shared/JointController.js');
const NAMES = ['ari', 'lina', 'attendant'];
const world = (o) => o.getWorldPosition(new THREE.Vector3());

for (const name of NAMES) test(`rig ${name}: 20 sendi, hierarki, dan pivot`, () => {
  const ch = createVoxelCharacter(name), r = ch.rig;
  ch.object.updateMatrixWorld(true);
  assert.equal(JOINTS.length, 20);
  for (const n of JOINTS) assert.equal(r[n]?.name, n, n);
  const chain = (...n) => n.reduce((a, b) => (assert.equal(r[b].parent, r[a], `${a} > ${b}`), b));
  chain('CharacterRoot', 'Hips', 'Spine', 'Chest', 'Neck', 'Head');
  for (const s of ['Left', 'Right']) {
    chain('Chest', s + 'Shoulder', s + 'UpperArm', s + 'Forearm', s + 'Hand');
    chain('Hips', s + 'UpperLeg', s + 'LowerLeg', s + 'Foot');
  }
  const box = new THREE.Box3().setFromObject(ch.object);
  assert.ok(Math.abs(box.min.y) < 0.02, 'sol menapak lantai: ' + box.min.y);
  assert.ok(world(r.LeftHand).x > 0 && world(r.RightHand).x < 0);
  if (name === 'ari') assert.equal(ch.accessory.parent, r.Chest);
  if (name !== 'attendant') assert.ok(ch.accessory.children.length);
});

test('IK kaki menempatkan pergelangan tepat di target', () => {
  const ch = createVoxelCharacter('ari'), jc = new JointController(ch.rig);
  for (const [dz, lift] of [[0, 0.3], [0.8, 0], [-0.8, 0], [0.5, 0.9]]) {
    const hip = HIP_HEIGHT - 0.3, s = solveLeg(0, ANKLE_HEIGHT + lift - hip, dz), pose = new Pose().move('Hips', 0, -0.3, 0);
    pose.set('LeftUpperLeg', s.hip, 0, s.roll).set('LeftLowerLeg', s.knee);
    jc.apply(pose); ch.object.updateMatrixWorld(true);
    const p = ch.object.worldToLocal(world(ch.rig.LeftFoot));
    assert.ok(Math.abs(p.y - ANKLE_HEIGHT - lift) < 0.01 && Math.abs(p.z - dz) < 0.01, `${dz},${lift}: ${p.toArray()}`);
  }
});

test('IK lengan menempatkan telapak tepat di target', () => {
  const ch = createVoxelCharacter('lina'), jc = new JointController(ch.rig);
  for (const t of [[0, 0, 1.8], [-0.4, -1, 1], [-0.2, 0.6, 1.5], [0, -1.6, 0.2]]) {
    const target = new THREE.Vector3(...t), s = solveArm(target, ch.metrics.ARM);
    jc.apply(new Pose().set('RightUpperArm', ...s.upper).set('RightForearm', s.fore));
    ch.object.updateMatrixWorld(true);
    const palm = ch.rig.RightHand.localToWorld(new THREE.Vector3(0, -ch.metrics.ARM.grip, 0));
    const local = ch.rig.Chest.worldToLocal(palm).sub(ch.rig.RightShoulder.position);
    assert.ok(local.distanceTo(target) < 0.01, `${t}: ${local.toArray()}`);
  }
});
