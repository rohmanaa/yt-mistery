import '../setup.mjs';
import test from 'node:test';
import assert from 'node:assert/strict';
import * as THREE from 'three';

const { createVoxelCharacter: build } = await import('../../src/characters/shared/CharacterBuilder.js');
const CAST = await import('../../src/characters/index.js');
const createVoxelCharacter = (n) => build(CAST[n]);
const { AnimationController } = await import('../../src/characters/shared/AnimationController.js');
const { buildLab } = await import('../../src/preview/lab.js');
const NAMES = ['ari', 'lina', 'attendant', 'father', 'mother'];
const V = (...a) => new THREE.Vector3(...a);

function setup(name) {
  const world = buildLab(), a = new AnimationController(createVoxelCharacter(name));
  const scene = new THREE.Scene(); scene.add(world.group, a.ch.object);
  a.ch.object.position.set(...world.spawn[name].slice(0, 3)); a.loco.reset();
  return { world, a, scene, door: world.doors[0] };
}
function run(s, seconds, each) {
  for (let i = 0; i < seconds * 60; i++) { s.a.update(1 / 60); s.world.doors[0].update(1 / 60); s.scene.updateMatrixWorld(true); each?.(); }
}
const palm = (a) => a.ch.rig.RightHand.localToWorld(V(0, -0.3, 0));
/** Seberapa dalam titik-titik lengan kanan masuk ke daun pintu (0 = tidak tembus). */
function penetration(s) {
  let worst = 0;
  const d = s.door, p = V();
  for (const n of ['RightForearm', 'RightHand']) s.a.ch.rig[n].children.filter((m) => m.isMesh).forEach((m) => {
    const pos = m.geometry.attributes.position;
    for (let i = 0; i < pos.count; i++) {
      d.pivot.worldToLocal(m.localToWorld(p.fromBufferAttribute(pos, i)));
      if (p.x > 0 && p.x < d.width && p.y < d.height && p.z < 0.07 && p.z > -0.07) worst = Math.max(worst, 0.07 - p.z);
    }
  });
  return worst;
}

for (const name of NAMES) test(`${name}: buka lalu tutup pintu, tangan menempel dan tidak tembus`, () => {
  const s = setup(name);
  let contact = 0, worstGap = 0, worstPen = 0;
  const check = () => {
    worstPen = Math.max(worstPen, penetration(s));
    if (s.a.hand.w > 0.999 && s.a.task) { contact++; worstGap = Math.max(worstGap, palm(s.a).distanceTo(s.a.hand.point)); }
  };
  s.a.openDoor(s.door); run(s, 14, check);
  assert.equal(s.a.task, null, 'urutan selesai');
  assert.ok(s.door.value > 0.95, 'pintu terbuka');
  assert.ok(s.a.ch.object.position.z < -2, 'karakter masuk: z=' + s.a.ch.object.position.z);
  s.a.closeDoor(s.door); run(s, 14, check);
  assert.equal(s.a.task, null);
  assert.ok(s.door.value < 0.02, 'pintu tertutup');
  assert.ok(contact > 100 && worstGap < 0.04, `kontak ${contact} frame, celah ${worstGap}`);
  assert.ok(worstPen < 0.01, 'tembus ' + worstPen);
});

for (const name of NAMES) test(`${name}: ambil benda`, () => {
  const s = setup(name), item = s.world.item;
  s.a.pickUp(item);
  let grab = null, before = item.getWorldPosition(V());
  let body = 0; const crate = new THREE.Box3(V(2.31, 0, -0.49), V(3.29, 0.48, 0.49)), legs = ['LeftLowerLeg', 'RightLowerLeg', 'LeftFoot', 'RightFoot'];
  run(s, 12, () => { for (const n of legs) for (const m of s.a.ch.rig[n].children) if (m.isMesh) { const c = new THREE.Box3().setFromObject(m).intersect(crate); if (!c.isEmpty()) body = Math.max(body, Math.min(...c.getSize(V()).toArray())); }
    if (s.a.held && grab === null) grab = palm(s.a).distanceTo(before.clone().add(V(0, 0.12, 0))); });
  assert.ok(grab !== null && grab < 0.08, 'tangan sampai ke benda: ' + grab);
  assert.ok(body < 0.06, 'kaki menembus peti ' + body);
  assert.equal(item.parent, s.a.ch.rig.RightHand);
  assert.equal(s.a.state, 'HoldingObject');
  for (const prop of ['torch', 'pen']) assert.ok(!s.a.ch.props[prop]?.visible, prop + ' tidak menumpuk dengan benda');
  s.a.reset();
  assert.equal(item.parent, s.world.group);
});

for (const name of NAMES) test(`${name}: senter mengarah ke sasaran`, () => {
  const s = setup(name);
  s.a.aimTorch(s.world.target); run(s, 4);
  const torch = s.a.ch.props.torch;
  const dir = V(0, 0, 1).applyQuaternion(torch.getWorldQuaternion(new THREE.Quaternion()));
  const want = s.world.target.clone().sub(torch.getWorldPosition(V()));
  assert.ok(torch.visible && dir.angleTo(want) < 0.05, 'sudut ' + dir.angleTo(want));
});

test('interupsi di tengah membuka pintu melepas tangan dengan halus', () => {
  const s = setup('ari');
  s.a.openDoor(s.door); run(s, 14, () => { if (s.door.value > 0.1 && s.a.task) s.a.set('kaget'); });
  assert.equal(s.a.task, null);
  assert.ok(s.a.hand.w < 0.01);
  assert.equal(s.a.state, 'Idle');
});
