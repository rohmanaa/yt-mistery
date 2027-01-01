import '../setup.mjs';
import test from 'node:test';
import assert from 'node:assert/strict';
import * as THREE from 'three';

const root = '../../src/episodes/episode-02-village/environment/interaction/physical';
const CAST = await import('../../src/characters/index.js');
const { createCharacter } = await import('../../src/characters/CharacterFactory.js');
const { palmPoint } = await import(`${root}/handleContact.js`);
const { pickAndPlace } = await import(`${root}/pickup.js`);
const { createItem } = await import(`${root}/items.js`);
const { FURNITURE, PLAN, startScenario } = await import(`${root}/pickupScenario.js`);
const V = (...a) => new THREE.Vector3(...a);
const DT = 1 / 60, CONTACT = ['CONTACTING', 'GRIPPING', 'LIFTING', 'HOLDING', 'MOVING', 'LOWERING'];
const WALK = ['APPROACHING', 'MOVING']; // telapak kaki saat berjalan milik Stage 03, diuji terpisah
const under = (node, parent) => { for (let n = node; n; n = n.parent) if (n === parent) return true; return false; };
const visible = (o) => { for (let n = o; n; n = n.parent) if (!n.visible) return false; return true; };

/** Titik uji di dalam volume benda (dikecilkan 1,5 cm). */
function samples(item) {
  const s = item.userData.size, out = [];
  for (const x of [-0.5, 0, 0.5]) for (const y of [0, 0.5, 1]) for (const z of [-0.5, 0, 0.5]) {
    const p = V(x * (s.x - 0.03), 0.015 + y * (s.y - 0.03), z * (s.z - 0.03));
    out.push(item.localToWorld(p.divide(item.getWorldScale(V()))));
  }
  return out;
}

function record(who, name) {
  const room = new THREE.Group(), a = createCharacter(CAST[who]), debug = {};
  const { item, session } = startScenario(a, room, { item: name, debug });
  const body = [];
  a.ch.object.traverse((o) => { if (o.isMesh && !under(o, item)) { o.geometry.computeBoundingBox(); body.push(o); } });
  const notes = {}, note = (k) => (notes[k] = (notes[k] ?? 0) + 1);
  const states = [], worst = {}, hits = { furniture: 0, body: 0, item: 0, floor: 0 };
  let last = null, jump = 0, minScale = Infinity, maxScale = 0;
  const world0 = item.getWorldScale(V());
  for (let i = 0; i < 2400 && session.state !== 'COMPLETE'; i++) {
    a.update(DT); session.update(DT); room.updateMatrixWorld(true);
    if (states.at(-1) !== session.state) states.push(session.state);
    const p = item.getWorldPosition(V());
    if (last && p.distanceTo(last) > jump) { jump = p.distanceTo(last); if (process.env.NOTES) notes._jump = `${session.state} ${(jump * 100).toFixed(1)}`; }
    last = p;
    const s = item.getWorldScale(V()).x / world0.x; minScale = Math.min(minScale, s); maxScale = Math.max(maxScale, s);
    if (CONTACT.includes(session.state)) worst[session.state] = Math.max(worst[session.state] ?? 0, palmPoint(a).distanceTo(debug.target));
    if (i % 4) continue;
    const q = V();
    for (const m of body) {
      if (!visible(m)) continue;
      const pos = m.geometry.attributes.position;
      for (let k = 0; k < pos.count; k++) {
        q.fromBufferAttribute(pos, k).applyMatrix4(m.matrixWorld);
        if (q.y < -0.03 && !WALK.includes(session.state)) { hits.floor++; note(`floor ${m.parent.name} ${session.state} ${q.y.toFixed(2)}`); }
        for (const [n, { box }] of Object.entries(FURNITURE)) if (box.clone().expandByScalar(-0.02).containsPoint(q)) { hits.furniture++; note(`furn ${n} ${m.parent.name} ${session.state}`); }
      }
    }
    const points = samples(item);
    for (const m of body) {
      if (!visible(m)) continue;
      const inner = m.geometry.boundingBox, local = V();
      for (const point of points) if (inner.containsPoint(m.worldToLocal(local.copy(point)))) { hits.body++; note(`body ${m.parent.name} ${session.state}`); break; }
    }
    for (const [n, { box }] of Object.entries(FURNITURE)) { const c = points.filter((point) => box.clone().expandByScalar(-0.012).containsPoint(point)).length; hits.item += c; if (c) note(`item ${n} ${session.state}`); }
  }
  if (process.env.NOTES) console.log(who, name, notes);
  return { room, a, item, session, states, worst, hits, jump, minScale, maxScale };
}

const runs = [];
for (const who of ['ari', 'lina', 'father', 'mother']) for (const name of ['ember', 'kardus']) runs.push([`${who}/${name}`, record(who, name)]);

test('langkah 2: urutan status lengkap', () => {
  for (const [id, r] of runs) assert.deepEqual(r.states, ['LOOKING', 'APPROACHING', 'PREPARING', 'REACHING', 'CONTACTING', 'GRIPPING', 'LIFTING', 'HOLDING', 'MOVING', 'LOWERING', 'RELEASING', 'RECOVERING', 'COMPLETE'], id);
});

test('langkah 2: telapak di titik genggam (<= 0,06 m) dari kontak sampai lepas', (t) => {
  for (const [id, r] of runs) {
    const max = Math.max(...Object.values(r.worst));
    t.diagnostic(`${id}: terburuk ${(max * 100).toFixed(1)} cm`);
    assert.ok(max <= 0.06, `${id} ${JSON.stringify(r.worst)}`);
  }
});

test('langkah 2: tanpa teleportasi, skala tetap, berhenti tepat di tujuan', () => {
  for (const [id, r] of runs) {
    assert.ok(r.jump < 0.05, `${id} loncatan ${r.jump}`);
    assert.ok(Math.abs(r.minScale - 1) < 1e-6 && Math.abs(r.maxScale - 1) < 1e-6, `${id} skala`);
    assert.ok(r.item.getWorldPosition(V()).distanceTo(PLAN.to) < 0.001, `${id} posisi akhir`);
    assert.equal(r.item.parent, r.room, `${id} sudah lepas`);
  }
});

for (const [kind, label] of [['body', 'benda tidak menembus badan, lengan, atau tangan'], ['furniture', 'badan dan lengan tidak menembus perabot'], ['item', 'benda tidak menembus perabot'], ['floor', 'tidak menembus lantai']]) {
  test(`langkah 2: ${label}`, () => {
    assert.deepEqual(runs.filter(([, r]) => r.hits[kind]).map(([id, r]) => `${id}:${r.hits[kind]}`), []);
  });
}

test('langkah 2: kaki di atas lantai saat berjalan (semua karakter)', { todo: 'gait Stage 03 Lina sudah tenggelam ~4 cm tanpa interaksi apa pun' }, () => {
  for (const who of ['ari', 'lina', 'father', 'mother']) {
    const a = createCharacter(CAST[who]);
    a.walkTo(0, 3);
    let min = Infinity;
    for (let i = 0; i < 300; i++) { a.update(DT); a.ch.object.updateMatrixWorld(true); for (const f of ['LeftFoot', 'RightFoot']) min = Math.min(min, new THREE.Box3().setFromObject(a.ch.rig[f]).min.y); }
    assert.ok(min >= -0.03, `${who} ${min.toFixed(3)}`);
  }
});

test('langkah 2: selesai tanpa sisa bobot tangan atau jongkok', () => {
  for (const [id, { a, session }] of runs) {
    assert.deepEqual([a.hand.w, a.hand.grip, a.body.crouch, a.body.lean, a.handsFree, session.held], [0, 0, 0, 0, false, false], id);
  }
});

for (const stop of ['REACHING', 'LIFTING', 'MOVING', 'LOWERING']) {
  test(`langkah 2: diputus saat ${stop} - benda lepas, jatuh halus, tangan netral`, () => {
    const room = new THREE.Group(), a = createCharacter(CAST.ari), { item, session } = startScenario(a, room);
    for (let i = 0; i < 2000 && session.state !== stop; i++) { a.update(DT); session.update(DT); }
    for (let i = 0; i < 10; i++) { a.update(DT); session.update(DT); }
    let last = item.getWorldPosition(V());
    a.walkTo(0, 0); // perintah lain memutus interaksi
    assert.equal(session.state, 'INTERRUPTED');
    assert.equal(item.parent, room);
    assert.ok(item.getWorldPosition(V()).distanceTo(last) < 1e-6, 'tidak meloncat saat dilepas');
    for (let i = 0; i < 180; i++) {
      a.update(DT); session.update(DT); room.updateMatrixWorld(true);
      const p = item.getWorldPosition(V());
      assert.ok(Math.hypot(p.x - last.x, p.z - last.z) < 1e-6 && p.y <= last.y + 1e-6, 'jatuh lurus');
      last = p;
    }
    assert.equal(session.falling, false);
    assert.ok(a.hand.w < 0.01 && a.body.crouch === 0 && !a.handsFree);
  });
}

test('langkah 2: benda di lantai juga terjangkau', () => {
  for (const who of ['ari', 'lina', 'father', 'mother']) {
    const room = new THREE.Group(), a = createCharacter(CAST[who]), item = createItem('ember'), debug = {};
    room.add(item, a.ch.object);
    a.ch.object.position.set(0, 0, -1.6); a.loco.last.copy(a.ch.object.position);
    const s = pickAndPlace(a, item, { to: V(2, 0.94, 2), fromYaw: 0, toYaw: Math.PI / 2, debug });
    let max = 0;
    for (let i = 0; i < 1500 && s.state !== 'HOLDING'; i++) { a.update(DT); s.update(DT); if (CONTACT.includes(s.state)) max = Math.max(max, palmPoint(a).distanceTo(debug.target)); }
    assert.ok(s.state === 'HOLDING' && max <= 0.06, `${who} ${max}`);
  }
});

test('langkah 2: benda tak dikenal ditolak', () => assert.throws(() => createItem('lemari')));
