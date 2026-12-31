import '../setup.mjs';
import test from 'node:test';
import assert from 'node:assert/strict';
import * as THREE from 'three';
import { father, mother, ari, lina } from '../../src/characters/index.js';
import { createCharacter } from '../../src/characters/CharacterFactory.js';
import { FORMATIONS, moveTogether, width } from '../../src/characters/shared/family.js';

const step = (all, seconds) => { for (let i = 0; i < seconds * 30; i++) for (const a of all) a.update(1 / 30); };
const torso = (a) => { a.ch.object.updateMatrixWorld(true); return a.ch.rig.Chest.getWorldPosition(new THREE.Vector3()); };
const CASES = [['lindungi', father, lina], ['lindungi', mother, ari], ['lindungi', ari, lina], ['rangkul', mother, ari, lina], ['tuntun', father, ari], ['tuntun', mother, lina]];

for (const [kind, ...defs] of CASES) {
  test(`${kind} ${defs.map((d) => d.name).join('+')}: tangan menyentuh pasangan, badan tidak saling menembus`, () => {
    const all = defs.map(createCharacter);
    step(all, 0.5);
    FORMATIONS[kind](...all);
    step(all, 2);
    for (const a of all) {
      a.ch.object.updateMatrixWorld(true);
      for (const [side, target] of Object.entries(a.family.hands ?? {})) {
        const hand = a.ch.rig[side + 'Hand'].localToWorld(new THREE.Vector3(0, -a.ch.metrics.ARM.grip, 0));
        const gap = hand.distanceTo(target()) / width(a);
        assert.ok(gap < 0.3, `${a.ch.object.name || ''} tangan ${side} berjarak ${gap.toFixed(2)} lebar bahu`);
      }
    }
    for (let i = 0; i < all.length; i++) for (let j = i + 1; j < all.length; j++) {
      const p = torso(all[i]), q = torso(all[j]), gap = Math.hypot(p.x - q.x, p.z - q.z) / ((width(all[i]) + width(all[j])) / 2);
      assert.ok(gap > 0.75, `badan terlalu rapat: ${gap.toFixed(2)}`);
    }
  });
}
test('keluarga berjalan bersama tanpa merenggang atau bertabrakan', () => {
  const all = [father, mother, ari, lina].map(createCharacter);
  all.forEach((a, i) => a.ch.object.position.set((i - 1.5) * 4, 0, i % 2 * -2));
  step(all, 0.5);
  const gaps = () => all.slice(1).map((a) => torso(a).distanceTo(torso(all[0])));
  const before = gaps();
  moveTogether(all[0], all.slice(1), all[0].ch.object.position.x, 8);
  step(all, 3);
  gaps().forEach((g, i) => assert.ok(Math.abs(g - before[i]) < 1.2, `jarak berubah ${before[i].toFixed(1)} -> ${g.toFixed(1)}`));
});
