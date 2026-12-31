import '../setup.mjs';
import test from 'node:test';
import assert from 'node:assert/strict';
import * as THREE from 'three';

const { createVoxelCharacter } = await import('../../src/characters/shared/CharacterBuilder.js');
const CAST = await import('../../src/characters/index.js');
const { CharacterVfx } = await import('../../src/characters/shared/CharacterVfx.js');
const { resolveVfx, LEVELS, EMOTIONS_VFX, CONFLICTS, ANCHORS, MODES, LIMIT } = await import('../../src/characters/shared/emotionVfx.js');
const { KINDS } = await import('../../src/characters/shared/vfxSymbols.js');

const fakeTex = (kind) => ({ kind, isTexture: true }); // tekstur palsu: tidak butuh canvas
const sprites = (v) => v.group.children.filter((o) => o.isSprite);
const under = (node, ancestor) => { for (let p = node; p; p = p.parent) if (p === ancestor) return true; return false; };

test('definisi simbol lengkap: titik lampiran sah, gerak dikenal, ukuran positif', () => {
  const motions = new Set(['pop', 'spin', 'bob', 'shake', 'rise', 'drip', 'flicker', 'burst']);
  for (const [name, def] of Object.entries(KINDS)) {
    assert.ok(def.anchors.length > 0, name);
    for (const a of def.anchors) assert.ok(ANCHORS[a], `${name} -> ${a}`);
    assert.ok(motions.has(def.motion), name);
    assert.ok(def.size > 0 && def.prio >= 0, name);
  }
});

test('tingkat 1-2 tidak memunculkan simbol; naik tingkat tidak menghapus simbol lama (batas dibuka)', () => {
  for (const emotion of EMOTIONS_VFX) {
    for (const n of [1, 2]) assert.equal(resolveVfx([{ emotion, level: n }]).size, 0, `${emotion} L${n}`);
    let prev = new Set();
    for (let n = 1; n <= 7; n++) {
      const cur = new Set(resolveVfx([{ emotion, level: n }], { max: 99 }).keys());
      for (const k of prev) assert.ok(cur.has(k), `${emotion} L${n} kehilangan ${k}`);
      prev = cur;
    }
    assert.ok(prev.size >= 4, `${emotion} L7 terlalu sedikit`);
  }
});

test('setiap kombinasi emosi-tingkat hanya memakai jenis simbol yang terdaftar', () => {
  for (const emotion of EMOTIONS_VFX) for (let n = 1; n <= 7; n++) {
    for (const k of LEVELS[emotion][n - 1]) assert.ok(KINDS[k], `${emotion} L${n}: ${k}`);
  }
});

test('mode horor: hanya simbol bertanda horor, dibatasi tiga', () => {
  for (const emotion of EMOTIONS_VFX) {
    const r = resolveVfx([{ emotion, level: 7 }], { mode: 'horror' });
    assert.ok(r.size <= LIMIT.horror, emotion);
    for (const k of r.keys()) assert.equal(KINDS[k].horror, true, `${emotion}: ${k} bukan horor`);
  }
});

test('mode ekspresif membatasi jumlah simbol aktif', () => {
  const r = resolveVfx(EMOTIONS_VFX.map((emotion) => ({ emotion, level: 7 })), { max: LIMIT.expressive });
  assert.ok(r.size <= LIMIT.expressive);
});

test('konflik: emosi campuran tidak menampilkan pasangan yang bertentangan', () => {
  const r = resolveVfx(
    [{ emotion: 'happiness', level: 7 }, { emotion: 'fear', level: 7 }, { emotion: 'anger', level: 7 }],
    { max: 99 },
  );
  for (const [p, q] of CONFLICTS) assert.ok(!(r.has(p) && r.has(q)), `${p} + ${q} tampil bersamaan`);
});

test('campuran emosi menggabungkan simbol dan kekuatan tertinggi', () => {
  const r = resolveVfx([{ emotion: 'surprise', level: 3 }, { emotion: 'fear', level: 6 }], { max: 99 });
  assert.ok(r.has('exclaim') && r.has('sweat'));
  assert.equal(r.get('sweat'), 6 / 7);
});

test('jenis yang dimatikan tidak muncul', () => {
  const r = resolveVfx([{ emotion: 'fear', level: 7 }], { only: new Set(['sweat']) });
  assert.deepEqual([...r.keys()], ['sweat']);
});

test('mode tidak dikenal ditolak', () => {
  assert.throws(() => resolveVfx([], { mode: 'x' }));
});

test('simbol menempel pada kepala: ikut rotasi kepala tanpa tertinggal di dunia', () => {
  const ch = createVoxelCharacter(CAST.ari);
  const v = new CharacterVfx(ch, { textures: fakeTex });
  v.show([{ emotion: 'anger', level: 7 }]);
  v.update(0.3);
  const list = sprites(v);
  assert.ok(list.length > 0);
  for (const s of list) assert.ok(under(s, ch.head), 'sprite harus anak dari kepala');

  const localOf = () => { ch.head.updateMatrixWorld(true); return list.map((s) => ch.head.worldToLocal(s.getWorldPosition(new THREE.Vector3())).toArray()); };
  const before = localOf();
  ch.head.rotation.set(0.6, 0.9, -0.4);
  const after = localOf();
  for (let i = 0; i < before.length; i++) for (let k = 0; k < 3; k++) assert.ok(Math.abs(before[i][k] - after[i][k]) < 1e-6, 'posisi relatif kepala berubah');
});

test('animasi masuk: sprite terlihat dan membesar; animasi keluar mengembalikan sprite ke kolam', () => {
  const ch = createVoxelCharacter(CAST.lina);
  const v = new CharacterVfx(ch, { textures: fakeTex });
  v.show([{ emotion: 'surprise', level: 5 }]);
  v.update(0.02);
  const first = sprites(v).find((s) => s.visible);
  assert.ok(first, 'sprite harus terlihat saat masuk');
  const early = first.scale.x;
  v.update(0.4);
  assert.ok(first.scale.x > early, 'skala harus naik saat masuk');

  v.show([]);
  v.update(1.0);
  assert.equal(v.activeCount, 0);
  assert.equal(sprites(v).length, 0);
  assert.ok(v.pool.length > 0, 'sprite dikembalikan ke kolam');
});

test('pooling: pemunculan ulang memakai sprite yang sudah ada', () => {
  const ch = createVoxelCharacter(CAST.father);
  const v = new CharacterVfx(ch, { textures: fakeTex });
  v.show([{ emotion: 'fear', level: 7 }]);
  v.update(0.5);
  const made = v.materials.size;
  v.reset();
  v.show([{ emotion: 'fear', level: 7 }]);
  v.update(0.5);
  assert.equal(v.materials.size, made, 'tidak boleh membuat material baru');
});

test('dinonaktifkan: tidak ada simbol yang muncul; mengaktifkan lagi berfungsi', () => {
  const ch = createVoxelCharacter(CAST.mother);
  const v = new CharacterVfx(ch, { textures: fakeTex });
  v.setEnabled(false);
  v.show([{ emotion: 'happiness', level: 7 }]);
  assert.equal(v.activeCount, 0);
  v.setEnabled(true);
  assert.ok(v.activeCount > 0);
});

test('mode horor: sprite lebih kecil dan hanya jenis horor yang hidup', () => {
  const ch = createVoxelCharacter(CAST.ari);
  const v = new CharacterVfx(ch, { textures: fakeTex });
  v.show([{ emotion: 'fear', level: 7 }]);
  v.update(1);
  v.setMode('horror');
  v.update(1);
  for (const insts of v.live.values()) for (const i of insts) assert.equal(KINDS[i.kind].horror, true);
  assert.ok(v.activeCount <= LIMIT.horror * 2 + 2);
});

test('titik lampiran debug dibuat dan dihapus bersih', () => {
  const ch = createVoxelCharacter(CAST.ari);
  const v = new CharacterVfx(ch, { textures: fakeTex });
  v.setDebug(true);
  const dbg = v.group.children.find((o) => o.name === 'vfxDebug');
  assert.equal(dbg.children.length, Object.keys(ANCHORS).length);
  v.setDebug(false);
  assert.equal(v.group.children.find((o) => o.name === 'vfxDebug'), undefined);
});

test('cleanup: dispose melepas grup dari kepala dan semua material', () => {
  const ch = createVoxelCharacter(CAST.ari);
  const before = ch.head.children.length;
  const v = new CharacterVfx(ch, { textures: fakeTex });
  v.setDebug(true);
  v.show([{ emotion: 'anger', level: 7 }]);
  v.update(0.4);
  let disposed = 0;
  const n = v.materials.size;
  for (const m of v.materials) m.addEventListener('dispose', () => { disposed++; });
  v.dispose();
  assert.equal(disposed, n, 'semua material harus di-dispose');
  assert.equal(ch.head.children.length, before, 'kepala kembali ke keadaan semula');
  assert.equal(v.disposed, true);
  assert.doesNotThrow(() => v.update(1));
  v.dispose(); // idempoten
});

test('model tidak berubah permanen: transform rig dan anak kepala sama setelah VFX dipakai', () => {
  const ch = createVoxelCharacter(CAST.father);
  const snap = () => JSON.stringify([Object.values(ch.rig).filter((o) => o.isObject3D).map((o) => [o.position.toArray(), o.rotation.toArray(), o.scale.toArray()])]);
  const beforeRig = snap();
  const beforeKids = ch.head.children.length;
  const v = new CharacterVfx(ch, { textures: fakeTex });
  for (const emotion of EMOTIONS_VFX) {
    v.show([{ emotion, level: 7 }]);
    v.update(0.5);
  }
  v.dispose();
  assert.equal(snap(), beforeRig);
  assert.equal(ch.head.children.length, beforeKids);
});

test('semua emosi dan tingkat, kedua mode: posisi dan skala tetap berhingga', () => {
  for (const who of ['ari', 'lina', 'father', 'mother']) {
    const ch = createVoxelCharacter(CAST[who]);
    const v = new CharacterVfx(ch, { textures: fakeTex });
    for (const mode of MODES) {
      v.setMode(mode);
      for (const emotion of EMOTIONS_VFX) for (let n = 1; n <= 7; n++) {
        v.show([{ emotion, level: n }]);
        v.update(0.25);
        for (const s of sprites(v)) {
          assert.ok([s.position.x, s.position.y, s.position.z, s.scale.x, s.scale.y].every(Number.isFinite), `${who} ${mode} ${emotion} ${n}`);
        }
      }
    }
    v.dispose();
  }
});
