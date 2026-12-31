import '../setup.mjs';
import test from 'node:test';
import assert from 'node:assert/strict';

const CHARS = await import('../../src/characters/index.js');
const { createCharacter } = await import('../../src/characters/CharacterFactory.js');
const { dress, rimFor, surfaceMap } = await import('../../src/characters/shared/surfaces.js');

const materials = (ch) => { const out = []; ch.object.traverse((o) => { if (o.isMesh) out.push(o.material); }); return out; };

test('dress: detail hanya pada tokoh itu, warna desain tetap, aman dipanggil dua kali', () => {
  for (const who of ['ari', 'lina', 'father', 'mother']) {
    const plain = createCharacter(CHARS[who]), dressed = createCharacter(CHARS[who]);
    const before = materials(dressed.ch).map((m) => m.color.getHex());
    assert.ok(dress(dressed.ch) >= 4, who);
    assert.deepEqual(materials(dressed.ch).map((m) => m.color.getHex()), before, who);
    const kinds = new Set(materials(dressed.ch).map((m) => m.userData.surface));
    for (const k of ['hair', 'pants', 'shoe']) assert.ok(kinds.has(k), `${who} ${k}`);
    assert.ok(materials(plain.ch).every((m) => !m.userData.surface), 'material bersama (dipakai EP01) tidak berubah');
    assert.equal(dress(dressed.ch), 0);
    assert.ok(surfaceMap(dressed.ch.def.design).size > 0);
  }
});

test('rimFor memutar arah cahaya belakang bersama kamera', () => {
  assert.deepEqual(rimFor(0), [-3, 2.5, -2]);
  const [x, , z] = rimFor(Math.PI / 2);
  assert.ok(Math.abs(x + 2) < 1e-9 && Math.abs(z - 3) < 1e-9);
});
