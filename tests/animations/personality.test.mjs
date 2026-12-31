// Stage 04: akting per karakter berbeda, deterministik, pulih, dan tidak mengganggu kaki.
import '../setup.mjs';
import test from 'node:test';
import assert from 'node:assert/strict';
const C = await import('../../src/characters/index.js');
const { createCharacter } = await import('../../src/characters/CharacterFactory.js');
const P = await import('../../src/characters/shared/personality.js');
const FAMILY = ['ari', 'lina', 'father', 'mother'];
const make = (n) => createCharacter(C[n]).useNatural().usePersonality(7);
const run = (a, s) => { for (let i = 0; i < s * 60; i++) a.update(1 / 60); };
const snap = (a, joints = Object.keys(a.ch.rig)) => joints.flatMap((j) => a.ch.rig[j].quaternion.toArray());

test('waktu reaksi berbeda untuk tiap karakter', () => {
  const at = FAMILY.map((n) => { const a = make(n); a.personality.react('fear'); let i = 0; while (a.personality.stage !== 'emotion' && i < 600) { a.update(1 / 60); i++; } return i; });
  assert.equal(new Set(at).size, 4, String(at));
});
test('takut: pose keempatnya berbeda', () => {
  const poses = FAMILY.map((n) => { const a = make(n); a.personality.fear('scared'); run(a, 2); return snap(a, ['Spine', 'LeftUpperArm', 'RightUpperArm', 'Head']).map((x) => x.toFixed(1)).join(); });
  assert.equal(new Set(poses).size, 4);
});
test('seed sama menghasilkan gerak sama', () => {
  const go = () => { const a = make('lina'); a.personality.react('strangeSound'); run(a, 3); return snap(a); };
  assert.deepEqual(go(), go());
});
test('semua emosi, senyum, takut, dan adegan jalan tanpa NaN dan tanpa lompatan pose', () => {
  for (const n of FAMILY) {
    const a = make(n), s = a.personality;
    let prev;
    const calls = [['feel', P.MOODS], ['grin', P.SMILES], ['fear', P.FEAR], ['react', P.SCENES]].flatMap(([f, list]) => Object.keys(list).map((k) => [f, k]));
    for (const [f, k] of calls) {
      assert.notEqual(s[f](k), false, k);
      for (let i = 0; i < 40; i++) {
        a.update(1 / 60);
        const q = Object.values(a.ch.rig).map((j) => j.quaternion.clone());
        assert.ok(q.every((x) => Number.isFinite(x.w)), `${n} ${f} ${k}`);
        prev?.forEach((x, j) => assert.ok(x.angleTo(q[j]) < 0.6, `${n} ${f} ${k} lompat`));
        prev = q;
      }
    }
  }
});
test('reaksi kembali netral', () => {
  for (const n of FAMILY) { const a = make(n); a.personality.react('surprise'); run(a, 12); assert.equal(a.personality.stage, 'idle'); assert.equal(a.ch.expression, 'netral'); assert.ok(a.personality.w < 0.02); }
});
test('kaki identik dengan dan tanpa kepribadian saat berjalan', () => {
  const legs = ['Hips', 'LeftUpperLeg', 'LeftLowerLeg', 'LeftFoot', 'RightUpperLeg', 'RightLowerLeg', 'RightFoot'];
  for (const n of FAMILY) {
    const go = (on) => { const a = createCharacter(C[n]).useNatural(); if (on) { a.usePersonality(); a.personality.feel('angry'); } a.move('slow'); run(a, 2); return snap(a, legs.filter((j) => a.ch.rig[j])); };
    go(true).forEach((x, i) => assert.ok(Math.abs(x - go(false)[i]) < 1e-6, n));
  }
});
test('kaget: Lina mundur, Ayah tetap di tempat, tanpa lompatan pose selama reaksi penuh', () => {
  const moved = {};
  for (const n of FAMILY) {
    const a = make(n); a.personality.react('surprise'); let prev;
    for (let i = 0; i < 600; i++) {
      a.update(1 / 60);
      const q = Object.values(a.ch.rig).map((j) => j.quaternion.clone());
      prev?.forEach((x, j) => assert.ok(x.angleTo(q[j]) < 0.6, `${n} frame ${i}`));
      prev = q;
    }
    moved[n] = a.ch.object.position.length();
  }
  assert.ok(moved.lina > 0.3, String(moved.lina)); assert.ok(moved.father < 0.01);
});
const THREE = await import('three');
const at = (a, j) => { a.ch.object.updateMatrixWorld(true); return a.ch.rig[j].getWorldPosition(new THREE.Vector3()); };
test('tujuh tingkat takut: pose berbeda satu sama lain untuk tiap karakter', () => {
  for (const n of FAMILY) {
    const poses = Object.keys(P.FEAR).map((k) => { const a = make(n); a.personality.fear(k); run(a, 3); return snap(a, ['Spine', 'Head', 'LeftUpperArm', 'RightUpperArm', 'RightForearm']); });
    for (let i = 0; i < 7; i++) for (let j = i + 1; j < 7; j++) assert.ok(Math.hypot(...poses[i].map((v, k) => v - poses[j][k])) > 0.12, `${n} ${i}/${j}`);
  }
});
test('tatapan ke samping: mata dulu, torso menyusul bertahap', () => {
  const a = make('father'); a.personality.gaze('left'); run(a, 0.2); const early = a.personality.torso; run(a, 2);
  assert.ok(Math.abs(early) < 0.02); assert.ok(a.personality.torso > 0.2);
});
test('buku Lina tetap di bawah dagu dan tidak menutup wajah', () => {
  const a = make('lina'), s = a.personality;
  for (const [f, k] of [...Object.keys(P.FEAR).map((k) => ['fear', k]), ...['thinking', 'nervous', 'scared', 'surprised'].map((k) => ['feel', k])]) {
    s.reset(); s[f](k); run(a, 2);
    const book = a.ch.props.book.getWorldPosition(new THREE.Vector3());
    assert.ok(book.y < at(a, 'Head').y - 0.15, `${k} ${book.y} ${at(a, 'Head').y}`);
  }
});
test('senyum Ayah lebih lebar dan calmDown memulihkan langkah', () => {
  const a = make('father'); a.personality.grin('warm'); assert.ok(a.ch.fx.to.mw > 1.6, String(a.ch.fx.to.mw));
  const base = a.loco.strideScale; a.personality.fear('terrified'); run(a, 3); assert.ok(a.loco.strideScale < base);
  a.personality.calmDown(); assert.equal(a.loco.strideScale, base);
});
test('panic dengan ancaman membuat karakter lari menjauh', () => {
  const a = make('ari'); a.personality.fear('panic', { flee: { x: 0, z: 3 } }); run(a, 2); assert.ok(a.ch.object.position.z < -0.8);
});
test('takut mengubah gait tanpa membuat kaki menembus lantai', () => {
  for (const n of FAMILY) {
    const a = make(n); a.personality.fear('nervous'); run(a, 2); a.move('walk');
    for (let i = 0; i < 180; i++) {
      a.update(1 / 60); a.ch.object.updateMatrixWorld(true);
      for (const j of ['LeftFoot', 'RightFoot']) assert.ok(new THREE.Box3().setFromObject(a.ch.rig[j]).min.y > -0.08, `${n} ${j} ${i}`);
    }
  }
});
