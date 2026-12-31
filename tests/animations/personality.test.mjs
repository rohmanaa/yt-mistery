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
    const go = (on) => { const a = createCharacter(C[n]).useNatural(); if (on) { a.usePersonality(); a.personality.fear('panic'); } a.move('slow'); run(a, 2); return snap(a, legs.filter((j) => a.ch.rig[j])); };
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
