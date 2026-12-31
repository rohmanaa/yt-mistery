// Stage 03: kontak kaki, transisi, momentum, navigasi, dan determinisme lokomosi natural (diukur dari geometri).
import '../setup.mjs';
import test from 'node:test';
import assert from 'node:assert/strict';
import * as THREE from 'three';

const C = await import('../../src/characters/index.js');
const { createCharacter } = await import('../../src/characters/CharacterFactory.js');
const { MODES } = await import('../../src/characters/shared/naturalGait.js');
const { NavGrid } = await import('../../src/characters/shared/navigation.js');
const FAMILY = ['ari', 'lina', 'father', 'mother'];
const V = () => new THREE.Vector3();
const make = (n) => createCharacter(C[n]).useNatural();
const ahead = (a, mode, turn = 0) => {
  const h = a.heading + turn + (mode.startsWith('back') ? Math.PI : 0), p = a.ch.object.position;
  a.move(mode, { x: p.x + Math.sin(h) * 60, z: p.z + Math.cos(h) * 60 });
};
function lowest(joint) {
  let y = Infinity; const p = V();
  for (const m of joint.children) {
    if (!m.isMesh) continue;
    const pos = m.geometry.attributes.position;
    for (let i = 0; i < pos.count; i++) y = Math.min(y, m.localToWorld(p.fromBufferAttribute(pos, i)).y);
  }
  return y;
}
/** Jalankan n frame 60 FPS dan catat nilai terburuk. */
function measure(a, n) {
  const r = { min: 0, gap: 0, slide: 0, hip: 0, joint: 0, contacts: 0 }, prev = {};
  let hip, pose;
  for (let i = 0; i < n; i++) {
    a.update(1 / 60); a.ch.object.updateMatrixWorld(true);
    const h = a.ch.rig.Hips.getWorldPosition(V()).y;
    if (hip !== undefined) r.hip = Math.max(r.hip, Math.abs(h - hip));
    hip = h;
    const q = Object.values(a.ch.rig).map((j) => j.quaternion.clone());
    pose?.forEach((x, k) => { r.joint = Math.max(r.joint, x.angleTo(q[k])); });
    pose = q;
    for (const f of a.loco.feet) {
      const side = f.side > 0 ? 'Left' : 'Right', joint = a.ch.rig[side + 'Foot'], low = lowest(joint), roll = f.roll ?? 0;
      r.min = Math.min(r.min, low);
      const kind = roll > 0.02 ? 1 : roll < -0.02 ? -1 : 0, z = kind > 0 ? a.loco.sole.toe : kind < 0 ? a.loco.sole.heel : 0;
      const point = joint.localToWorld(V().set(0, -a.ch.metrics.ANKLE, z));
      if (!f.swing && !f.step && a.loco.air?.stage !== 'flight') {
        r.contacts++; r.gap = Math.max(r.gap, low);
        const p = prev[side];
        if (p && p.kind === kind) r.slide = Math.max(r.slide, Math.hypot(point.x - p.point.x, point.z - p.point.z));
        prev[side] = { point, kind };
      } else delete prev[side];
    }
  }
  return r;
}

for (const name of FAMILY) for (const mode of Object.keys(MODES)) test(`${name} ${mode}: kaki tertanam, tidak tembus, sendi tidak menyentak`, () => {
  const a = make(name);
  ahead(a, mode); measure(a, 90);
  const r = measure(a, 180);
  assert.ok(r.contacts > 10, 'ada fase tumpu');
  assert.ok(r.min > -0.008, `tembus ${r.min}`);
  assert.ok(r.gap < 0.02, `melayang ${r.gap}`);
  assert.ok(r.slide < 0.012, `meluncur ${r.slide}`);
  assert.ok(r.hip < 0.06, `pinggul ${r.hip}`);
  assert.ok(r.joint < 0.85, `sendi ${r.joint}`);
});

test('transisi antargait, berhenti, belok, dan lompat tetap utuh', () => {
  const plan = ['slow', 'walk', 'run', 'sprint', 'run', 'walk', 'stop', 'sneak', 'walk', 'run', 'panic', 'run', 'stop', 'walk', 'backWalk', 'backRun', 'walk', 'turn', 'jump', 'stop', 'jump', 'run', 'jump', 'run', 'stop'];
  for (const name of FAMILY) {
    const a = make(name);
    for (const step of plan) {
      if (step === 'stop') a.set('berhenti'); else if (step === 'jump') a.jump(); else if (step === 'turn') ahead(a, 'walk', 2.4); else ahead(a, step);
      const r = measure(a, 120), at = `${name}/${step}`;
      assert.ok(r.min > -0.01, `${at} tembus ${r.min}`);
      assert.ok(r.gap < 0.09, `${at} melayang ${r.gap}`);
      assert.ok(r.slide < 0.04, `${at} meluncur ${r.slide}`);
      assert.ok(r.hip < 0.1, `${at} pinggul ${r.hip}`);
      assert.ok(r.joint < 1.2, `${at} sendi ${r.joint}`);
    }
  }
});

test('percepatan dan pengereman bertahap; berhenti tepat di target', () => {
  const a = make('father');
  a.move('run', { x: 0, z: 8 });
  let top = 0, jerk = 0, last = 0, t = 0;
  for (; t < 600 && a.loco.busy; t++) { a.update(1 / 60); const v = a.loco.speed; if (t === 18) assert.ok(v < 1, 'tidak langsung kencang'); jerk = Math.max(jerk, Math.abs(v - last)); top = Math.max(top, v); last = v; }
  assert.ok(top > 2.5); assert.ok(jerk < 0.2, `lonjakan ${jerk}`);
  assert.ok(Math.abs(a.ch.object.position.z - 8) < 0.15, `${a.ch.object.position.z}`);
});

test('lompat: benar-benar lepas dari lantai lalu mendarat', () => {
  const a = make('ari'); a.jump();
  let high = 0;
  for (let i = 0; i < 90; i++) { a.update(1 / 60); a.ch.object.updateMatrixWorld(true); high = Math.max(high, Math.min(lowest(a.ch.rig.LeftFoot), lowest(a.ch.rig.RightFoot))); }
  assert.ok(high > 0.2, `${high}`); assert.equal(a.loco.air, null);
});

test('navigasi memutari penghalang tanpa menembus, dan menolak tujuan terkurung', () => {
  for (const name of FAMILY) for (const mode of ['walk', 'run', 'panic', 'sneak', 'backWalk']) {
    const nav = new NavGrid([-6, -2, 6, 10]).addBox(-1.5, 3, 1.5, 4);
    const a = make(name); a.loco.nav = nav;
    assert.ok(a.move(mode, { x: 0, z: 7 }));
    for (let i = 0; i < 1500 && a.loco.busy; i++) { a.update(1 / 60); const p = a.ch.object.position; assert.ok(!nav.hits(p.x, p.z), `${name} ${mode} menembus di ${p.x},${p.z}`); }
    const p = a.ch.object.position;
    assert.ok(Math.hypot(p.x, p.z - 7) < 0.35, `${name} ${mode} tidak sampai ${p.x},${p.z}`);
  }
  const shut = new NavGrid([-6, -2, 6, 10]).addBox(-6, 3, 6, 4);
  const a = make('mother'); a.loco.nav = shut;
  assert.equal(a.move('walk', { x: 0, z: 7 }), false);
});

test('deterministik, berbeda antar karakter, dan Locomotion lama tidak berubah tanpa useNatural', () => {
  const run = (name) => { const a = make(name); ahead(a, 'panic'); for (let i = 0; i < 200; i++) a.update(1 / 60); return [a.ch.object.position.z, a.ch.rig.Head.rotation.y, a.ch.rig.LeftUpperArm.rotation.x, a.loco.speed]; };
  for (const n of FAMILY) assert.deepEqual(run(n), run(n));
  assert.equal(new Set(FAMILY.map((n) => run(n)[3].toFixed(3))).size, 4);
  assert.equal(createCharacter(C.ari).loco.constructor.name, 'Locomotion');
});
