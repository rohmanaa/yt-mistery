import '../setup.mjs';
import test from 'node:test';
import assert from 'node:assert/strict';
import * as THREE from 'three';

const CAST = await import('../../src/characters/index.js');
const { createCharacter } = await import('../../src/characters/CharacterFactory.js');
const { createVillage } = await import('../../src/episodes/episode-02-village/environment/village.js');
const { HOUSE } = await import('../../src/episodes/episode-02-village/environment/layout.js');
const { InteractionRegistry } = await import('../../src/episodes/episode-02-village/environment/interaction/registry.js');
const { registerHouseInteractions } = await import('../../src/episodes/episode-02-village/environment/interaction/index.js');
const { handleContact, handleTarget, palmPoint, contactStance } = await import('../../src/episodes/episode-02-village/environment/interaction/physical/handleContact.js');

const V = (...a) => new THREE.Vector3(...a);
const hd = HOUSE.hiddenDoor, X = HOUSE.w / 2;
const KARDUS = new THREE.Box3(V(-5.3, 0.02, -9.5), V(-4.5, 0.64, -8.7)); // kardus pindahan di furnishHouse
const LIMIT = 0.15;

function setup() {
  const v = createVillage('normal', { car: false }); v.group.updateMatrixWorld(true);
  const api = registerHouseInteractions(new InteractionRegistry(), v.house, {});
  const a = createCharacter(CAST.ari), door = api.basement, s = contactStance(door);
  a.ch.object.position.copy(s.position); a.loco.last.copy(s.position);
  a.ch.object.rotation.y = s.yaw;
  v.group.add(a.ch.object);
  return { v, a, door };
}
const visible = (o) => { for (let n = o; n; n = n.parent) if (!n.visible) return false; return true; };

/** Satu kali jalan 60 fps; semua ukuran diambil dari rig yang benar-benar tergambar. */
function record() {
  const s = setup(), { a, door, v } = s, rig = a.ch.rig, debug = {}, frames = [];
  const meshes = [];
  a.ch.object.traverse((o) => o.isMesh && meshes.push(o));
  a.perform('OpeningDoor', handleContact(a, door, { debug }));
  const p = new THREE.Vector3();
  for (let i = 0; i < 9 * 60; i++) {
    door.update(1 / 60); a.update(1 / 60); v.group.updateMatrixWorld(true);
    const inv = door.pivot.matrixWorld.clone().invert();
    let leaf = Infinity, wall = Infinity, box = 0;
    if (i % 3 === 0) for (const m of meshes) {
      if (!visible(m)) continue;
      const pos = m.geometry.attributes.position;
      for (let k = 0; k < pos.count; k++) {
        p.fromBufferAttribute(pos, k).applyMatrix4(m.matrixWorld);
        const doorway = p.z > hd.z - hd.w / 2 && p.z < hd.z + hd.w / 2 && p.y < hd.h;
        if (!doorway) wall = Math.min(wall, p.x - (-X + 0.15), p.z - (-HOUSE.d + 0.15));
        if (KARDUS.containsPoint(p)) box++;
        p.applyMatrix4(inv);
        if (p.z > 0 && p.z < hd.w && Math.abs(p.y) < hd.h / 2) leaf = Math.min(leaf, p.x - 0.06);
      }
    }
    const at = (n) => rig[n].getWorldPosition(new THREE.Vector3());
    const palm = palmPoint(a), shoulder = at('RightUpperArm'), elbow = at('RightForearm'), wrist = at('RightHand');
    frames.push({
      phase: debug.phase ?? 'siap', distance: palm.distanceTo(handleTarget(door)), palm, elbow, upper: shoulder.distanceTo(elbow), fore: elbow.distanceTo(wrist), bend: rig.RightForearm.rotation.x,
      // relatif badan: gerak mundur bersama daun tidak dihitung sebagai sentakan
      palmLocal: a.ch.object.worldToLocal(palm.clone()).multiplyScalar(a.ch.object.scale.x),
      door: door.value, w: a.hand.w, leaf, wall, box,
      feet: ['LeftFoot', 'RightFoot'].map(at),
    });
  }
  return { ...s, frames, debug };
}
const run = record();
const phase = (...names) => run.frames.filter((f) => names.includes(f.phase));
const worst = (list) => Math.max(...list.map((f) => f.distance));

test('kontak statis: permukaan telapak di gagang saat daun tertutup (<= 0,15 m)', (t) => {
  const list = phase('kontak');
  assert.ok(list.length > 15, `sampel ${list.length}`);
  assert.ok(list.every((f) => f.door === 0));
  t.diagnostic(`terburuk ${worst(list).toFixed(4)} m, terbaik ${Math.min(...list.map((f) => f.distance)).toFixed(4)} m`);
  assert.ok(worst(list) <= LIMIT, `terburuk ${worst(list).toFixed(3)} m`);
});

test('kontak bergerak: telapak mengikuti gagang dari tertutup sampai terbuka penuh (<= 0,15 m)', (t) => {
  const list = phase('membuka');
  assert.ok(list.length > 100, `sampel ${list.length}`);
  assert.ok(list.at(0).door < 0.05 && list.at(-1).door >= 0.96, `pintu ${list.at(0).door}..${list.at(-1).door}`);
  assert.ok(list.every((f) => f.w === 1));
  t.diagnostic(`terburuk ${worst(list).toFixed(4)} m, terbaik ${Math.min(...list.map((f) => f.distance)).toFixed(4)} m`);
  assert.ok(worst(list) <= LIMIT, `terburuk ${worst(list).toFixed(3)} m`);
});

test('tangan stabil: tanpa loncatan antar-frame, tulang tidak meregang, siku tidak terbalik', () => {
  const upper = [], fore = [];
  for (let i = 1; i < run.frames.length; i++) {
    const now = run.frames[i], before = run.frames[i - 1];
    assert.ok(now.palmLocal.distanceTo(before.palmLocal) < 0.06, `loncatan telapak di frame ${i}`);
    assert.ok(now.elbow.distanceTo(before.elbow) < 0.05, `loncatan siku di frame ${i}`);
    upper.push(now.upper); fore.push(now.fore);
    assert.ok(now.bend <= 1e-6 && now.bend >= -2.6, `siku ${now.bend.toFixed(2)}`);
  }
  for (const list of [upper, fore]) assert.ok(Math.max(...list) - Math.min(...list) < 0.002, 'panjang tulang berubah');
});

test('tidak menembus daun, dinding, atau kardus sepanjang interaksi', () => {
  const list = run.frames.filter((f) => f.leaf !== Infinity);
  assert.ok(Math.min(...list.map((f) => f.leaf)) > -0.01, `daun ${Math.min(...list.map((f) => f.leaf)).toFixed(3)}`);
  assert.ok(Math.min(...list.map((f) => f.wall)) > -0.01, `dinding ${Math.min(...list.map((f) => f.wall)).toFixed(3)}`);
  assert.equal(list.reduce((n, f) => n + f.box, 0), 0, 'kardus');
});

test('kaki melangkah saat mundur, tidak diseret', () => {
  const list = phase('membuka');
  for (const i of [0, 1]) {
    // frame kaki menapak (rendah dan diam) harus ada, dan kaki harus berpindah jauh secara keseluruhan
    const planted = list.filter((f, k) => k && f.feet[i].distanceTo(list[k - 1].feet[i]) < 0.002).length;
    assert.ok(planted > list.length * 0.2, `kaki ${i} menapak ${planted}/${list.length}`);
    assert.ok(list.at(0).feet[i].distanceTo(list.at(-1).feet[i]) > 0.5);
  }
});

test('lepas halus: bobot kembali nol, lengan netral, badan tegak lagi', () => {
  const release = phase('lepas');
  for (let i = 1; i < release.length; i++) assert.ok(release[i].w <= release[i - 1].w + 1e-6);
  assert.equal(run.a.hand.w, 0);
  assert.equal(run.a.body.crouch, 0);
  assert.equal(run.a.body.lean, 0);
  assert.equal(run.a.handsFree, false);
  assert.equal(run.a.task, null, 'generator selesai');
  assert.ok(run.frames.at(-1).distance > 0.25, 'tangan sudah jauh dari gagang');
});

test('pintu basement tetap terbuka penuh, tidak menghalangi, dan bisa ditutup lagi', () => {
  assert.equal(run.door.value, 1);
  assert.equal(run.door.state().blocks, false);
  assert.equal(run.door.dir, -1, 'dir pintu tidak ditimpa');
  run.door.close();
  for (let i = 0; i < 300; i++) run.door.update(1 / 60);
  assert.equal(run.door.value, 0);
});

test('generator menolak karakter yang belum berada di titik berdiri', () => {
  const s = setup();
  s.a.ch.object.position.x += 1;
  assert.throws(() => handleContact(s.a, s.door).next(), /titik berdiri/);
});
