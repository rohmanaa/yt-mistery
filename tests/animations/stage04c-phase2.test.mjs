import '../setup.mjs';
import test from 'node:test';
import assert from 'node:assert/strict';
import * as THREE from 'three';

const { createVoxelCharacter } = await import('../../src/characters/shared/CharacterBuilder.js');
const CAST = await import('../../src/characters/index.js');
const { AnimationController } = await import('../../src/characters/shared/AnimationController.js');
const { CharacterVfx, anchorsFor } = await import('../../src/characters/shared/CharacterVfx.js');
const { ANCHORS, resolveVfx, scaleLevel, PERSONALITY_VFX, EMOTIONS_VFX, LEVELS } = await import('../../src/characters/shared/emotionVfx.js');
const { KINDS } = await import('../../src/characters/shared/vfxSymbols.js');
const { FacialDynamics, dynamicsFor } = await import('../../src/characters/shared/facialDynamics.js');
const fakeTex = (kind) => ({ kind, isTexture: true });
const WHO = ['ari', 'lina', 'father', 'mother'];

test('titik lampiran dihitung per karakter: terbatas, di luar kepala, dan berbeda antar karakter', () => {
  const sigs = new Set();
  for (const who of WHO) {
    const ch = createVoxelCharacter(CAST[who]);
    const a = anchorsFor(ch.head);
    assert.deepEqual(Object.keys(a).sort(), Object.keys(ANCHORS).sort(), who);
    for (const [k, v] of Object.entries(a)) assert.ok(v.every(Number.isFinite), `${who} ${k}`);
    assert.ok(a.above[1] > a.forehead[1], `${who}: di atas harus lebih tinggi dari dahi`);
    assert.ok(Math.abs(a.beside_l[0]) > Math.abs(a.cheek_l[0]), `${who}: sisi di luar pipi`);
    sigs.add(JSON.stringify(a));
  }
  assert.equal(sigs.size, WHO.length, 'setiap karakter punya titik sendiri');
});

test('semua jenis simbol baru terdaftar dan titik lampirannya ada', () => {
  for (const k of ['tear', 'zed', 'bubble']) {
    assert.ok(KINDS[k], k);
    for (const a of KINDS[k].anchors) assert.ok(ANCHORS[a], `${k} -> ${a}`);
  }
});

test('emosi baru: sedih, mengantuk, berpikir, malu menampilkan simbolnya pada tingkat tinggi', () => {
  for (const e of ['sadness', 'sleepy', 'thinking', 'embarrassed']) {
    assert.ok(EMOTIONS_VFX.includes(e), e);
    assert.equal(resolveVfx([{ emotion: e, level: 1 }]).size, 0, e + ' L1');
    assert.ok(resolveVfx([{ emotion: e, level: 7 }], { max: 99 }).size >= 2, e + ' L7');
  }
  assert.ok(resolveVfx([{ emotion: 'sadness', level: 3 }]).has('tear'));
  assert.ok(resolveVfx([{ emotion: 'sleepy', level: 4 }]).has('zed'));
  assert.ok(resolveVfx([{ emotion: 'thinking', level: 3 }]).has('bubble'));
  assert.ok(resolveVfx([{ emotion: 'embarrassed', level: 3 }]).has('blush'));
});

test('kepribadian: Lina lebih ekspresif, Ayah lebih terkendali pada emosi yang sama', () => {
  assert.equal(scaleLevel('fear', 5, 'lina') > scaleLevel('fear', 5, 'father'), true);
  assert.equal(scaleLevel('fear', 5, 'ari') < scaleLevel('fear', 5, 'lina'), true);
  assert.equal(scaleLevel('fear', 7, 'lina'), 7, 'batas atas tetap 7');
  assert.equal(scaleLevel('fear', 5, null), 5, 'tanpa karakter = tanpa penyesuaian');
  const lina = resolveVfx([{ emotion: 'fear', level: 5 }], { character: 'lina', max: 99 });
  const father = resolveVfx([{ emotion: 'fear', level: 5 }], { character: 'father', max: 99 });
  const sum = (m) => [...m.values()].reduce((a, b) => a + b, 0);
  assert.ok(sum(lina) > sum(father), 'kekuatan total Lina lebih besar');
  for (const who of Object.keys(PERSONALITY_VFX)) for (const e of Object.keys(PERSONALITY_VFX[who])) assert.ok(LEVELS[e], `${who}.${e}`);
});

test('CharacterVfx memakai titik per karakter, bukan konstanta', () => {
  const ch = createVoxelCharacter(CAST.lina);
  const v = new CharacterVfx(ch, { textures: fakeTex, character: 'lina' });
  assert.deepEqual(v.anchors, anchorsFor(ch.head));
  v.dispose();
});

test('bounds debug: kotak dibuat, diperbarui, dan dibersihkan', () => {
  const ch = createVoxelCharacter(CAST.ari);
  const before = ch.head.children.length;
  const v = new CharacterVfx(ch, { textures: fakeTex });
  v.setBounds(true);
  v.show([{ emotion: 'surprise', level: 6 }]);
  v.update(0.4);
  assert.equal(v.bounds.visible, true);
  assert.ok(v.bounds.geometry.attributes.position.count > 0);
  v.show([]);
  v.update(2);
  assert.equal(v.bounds.visible, false, 'kotak disembunyikan saat tidak ada simbol');
  v.dispose();
  assert.equal(ch.head.children.length, before);
});

test('dinamika wajah: pupil mengecil sesuai tingkat, kembali normal saat dimatikan', () => {
  const ch = createVoxelCharacter(CAST.lina);
  const a = new AnimationController(ch);
  const dyn = new FacialDynamics(ch);
  for (let i = 0; i < 30; i++) a.update(1 / 30);
  const base = ch.face.pupils.map((p) => p.scale.x);
  dyn.show([{ emotion: 'fear', level: 7 }]);
  for (let i = 0; i < 30; i++) { a.update(1 / 30); dyn.update(1 / 30); }
  for (const p of ch.face.pupils) assert.ok(p.scale.x < base[0] - 0.2, 'pupil harus mengecil');
  dyn.show([]);
  for (let i = 0; i < 3; i++) { a.update(1 / 30); dyn.update(1 / 30); }
  for (const p of ch.face.pupils) assert.ok(Math.abs(p.scale.x - 1) < 1e-9, 'pupil kembali penuh');
  dyn.dispose();
});

test('dinamika wajah: tidak menumpuk saat dijalankan berulang (tanpa drift)', () => {
  const ch = createVoxelCharacter(CAST.father);
  const a = new AnimationController(ch);
  const dyn = new FacialDynamics(ch).show([{ emotion: 'fear', level: 7 }]);
  const eye0 = ch.face.eyes[0].position.clone();
  for (let i = 0; i < 600; i++) { a.update(1 / 30); dyn.update(1 / 30); }
  const maxOff = 0.035 + 0.025 + 1e-6;
  const off = ch.face.eyes[0].position.clone().sub(eye0);
  assert.ok(Math.abs(off.x) <= maxOff && Math.abs(off.y) <= maxOff, 'offset mata terbatas');
  assert.ok(ch.face.pupils.every((p) => Number.isFinite(p.scale.y) && p.scale.y > 0));
  dyn.dispose();
  assert.ok(ch.face.eyes[0].position.distanceTo(eye0) < 1e-9, 'mata kembali ke posisi semula');
});

test('dinamika wajah: mode horor memperkuat pupil dan melemahkan gemetar', () => {
  const exp = dynamicsFor([{ emotion: 'fear', level: 6 }], { mode: 'expressive' });
  const hor = dynamicsFor([{ emotion: 'fear', level: 6 }], { mode: 'horror' });
  assert.ok(hor.shrink >= exp.shrink);
  assert.ok(hor.tremble < exp.tremble);
  assert.equal(dynamicsFor([]).shrink, 0);
});

test('dinamika wajah: nilai selalu 0..1 untuk semua emosi dan tingkat', () => {
  for (const emotion of ['fear', 'surprise', 'anger', 'happiness', 'sadness']) for (let n = 1; n <= 7; n++) {
    const d = dynamicsFor([{ emotion, level: n }], { mode: 'horror', character: 'lina' });
    for (const v of Object.values(d)) assert.ok(v >= 0 && v <= 1, `${emotion} ${n}`);
  }
});

test('dinamika wajah: dimatikan lewat setEnabled mengembalikan mata seketika', () => {
  const ch = createVoxelCharacter(CAST.mother);
  const a = new AnimationController(ch);
  const dyn = new FacialDynamics(ch).show([{ emotion: 'fear', level: 7 }]);
  const eye0 = ch.face.eyes[1].position.clone();
  for (let i = 0; i < 20; i++) { a.update(1 / 30); dyn.update(1 / 30); }
  dyn.setEnabled(false);
  a.update(1 / 30); dyn.update(1 / 30);
  assert.ok(ch.face.eyes[1].position.distanceTo(eye0) < 1e-9);
  dyn.dispose();
});

test('dinamika wajah: menolak wajah yang tidak lengkap', () => {
  assert.throws(() => new FacialDynamics({ face: {} }));
});
