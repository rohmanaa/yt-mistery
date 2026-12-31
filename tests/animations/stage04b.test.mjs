// Stage 04B: tabrakan sendi, 12 skenario x 4 karakter, uneasy vs netral, pembeda karakter, lokomosi.
import '../setup.mjs';
import test from 'node:test';
import assert from 'node:assert/strict';
const THREE = await import('three');
const C = await import('../../src/characters/index.js');
const { createCharacter } = await import('../../src/characters/CharacterFactory.js');
const { SCENARIOS, NAMES, CALM, bond, director } = await import('../../src/characters/shared/scenarios.js');
const { collisionSet, inspect, penetration, severity } = await import('../../src/characters/shared/collision.js');
const { RIGS } = await import('../../src/characters/shared/lighting.js');

// Laju kaki saat lari sudah sampai 1,03 rad/frame (30 fps) di lokomosi Stage 03 sebelum 04B; badan atas jauh lebih pelan.
const LEG = /Leg|Foot/;
const jump = (name) => (LEG.test(name) ? 1.2 : 0.75);
const make = (n) => createCharacter(C[n]).useNatural().usePersonality(7);
const pos = (a, j) => a.ch.rig[j].getWorldPosition(new THREE.Vector3());

test('detektor tabrakan benar-benar memeriksa geometri (kontrol positif dan negatif)', () => {
  const a = make('ari'), set = collisionSet(a.ch);
  a.ch.object.updateMatrixWorld(true);
  assert.equal(inspect(a.ch, set).length, 0, 'pose diam harus bersih');
  a.ch.rig.LeftUpperArm.rotation.z = -0.9; // lengan kiri dipaksa masuk ke dada
  assert.ok(inspect(a.ch, set).some((h) => /LeftForearm|LeftHand|LeftUpperArm/.test(h.type)), 'lengan menembus torso harus terdeteksi');
  a.ch.rig.LeftUpperArm.rotation.z = 0; a.ch.object.position.y = -0.2;
  assert.ok(inspect(a.ch, set).some((h) => h.type.includes('lantai')), 'kaki di bawah lantai harus terdeteksi');
  const hand = set.proxies.find((p) => p.name === 'LeftHand'), foot = set.proxies.find((p) => p.name === 'RightFoot');
  assert.equal(penetration(hand, foot), 0);
});

// Batas per kejadian (balok, di atas kontak sengaja). 0.3 ≈ 7,5 cm; sisa terbesar: sepatu Ayah saat berputar panik.
const LIMIT = 0.3;
for (const n of NAMES) for (const id of Object.keys(SCENARIOS)) {
  test(`skenario ${id} / ${n}: bereaksi, tanpa sentakan, tanpa tembus, lalu pulih`, () => {
    const a = make(n), set = collisionSet(a.ch); bond([a]);
    const step = director([a], id), joints = Object.values(a.ch.rig);
    const rest = () => joints.flatMap((j) => j.quaternion.toArray());
    let prev, base, moved = 0, bad = [];
    for (let i = 0; i < (SCENARIOS[id].length + CALM) * 30; i++) {
      step(i / 30); a.update(1 / 30);
      if (i === 20) base = rest();
      if (base) moved = Math.max(moved, Math.hypot(...rest().map((v, k) => v - base[k])));
      const q = joints.map((j) => j.quaternion.clone());
      assert.ok(q.every((x) => Number.isFinite(x.w)));
      prev?.forEach((x, k) => assert.ok(x.angleTo(q[k]) < jump(joints[k].name), `frame ${i} ${joints[k].name} ${x.angleTo(q[k]).toFixed(2)}`));
      prev = q;
      if (i % 3 === 0) bad.push(...inspect(a.ch, set).filter((h) => h.excess > LIMIT).map((h) => `${h.type} ${h.excess.toFixed(2)} @${(i / 30).toFixed(1)}s`));
    }
    assert.ok(moved > 0.15, `badan nyaris tidak bergerak ${moved}`);
    assert.deepEqual(bad, []);
  });
}

/** Ukuran perilaku selama `sec` detik: seberapa banyak kepala, pinggul, tangan, bahu berubah. */
function behaviour(n, setup, sec = 7) {
  const a = make(n); bond([a]); setup(a.personality);
  const yaw = [], hips = [], hands = [], sh = [], eyes = [];
  for (let i = 0; i < sec * 30; i++) {
    a.update(1 / 30);
    if (i < 45) continue;
    a.ch.object.updateMatrixWorld(true);
    const f = new THREE.Vector3(0, 0, 1).applyQuaternion(a.ch.rig.Head.getWorldQuaternion(new THREE.Quaternion()));
    yaw.push(Math.atan2(f.x, f.z)); hips.push(pos(a, 'Hips').x); hands.push([pos(a, 'LeftHand'), pos(a, 'RightHand')]);
    sh.push(a.ch.rig.LeftShoulder.position.y); eyes.push(a.ch.fx.ex);
  }
  const range = (v) => Math.max(...v) - Math.min(...v), mean = (v) => v.reduce((s, x) => s + x, 0) / v.length;
  return { yaw: range(yaw), hips: range(hips), eyes: range(eyes), shoulder: mean(sh), hands: [0, 1].map((k) => hands.reduce((s, h) => s.add(h[k]), new THREE.Vector3()).divideScalar(hands.length)) };
}
for (const n of NAMES) test(`uneasy jelas berbeda dari netral: ${n}`, () => {
  const calm = behaviour(n, (s) => s.feel('neutral')), bad = behaviour(n, (s) => s.fear('uneasy'));
  assert.ok(bad.yaw > calm.yaw + 0.25, `toleh ${calm.yaw} -> ${bad.yaw}`);
  assert.ok(bad.hips > calm.hips + 0.01, `tumpuan ${calm.hips} -> ${bad.hips}`);
  assert.ok(bad.shoulder > calm.shoulder + 0.1, `bahu ${calm.shoulder} -> ${bad.shoulder}`);
  assert.ok(Math.max(...bad.hands.map((h, k) => h.distanceTo(calm.hands[k]))) > 0.04, 'tangan tidak berubah');
});

test('keempat karakter berakting berbeda pada tiap stimulus', () => {
  for (const id of Object.keys(SCENARIOS)) {
    const sig = NAMES.map((n) => {
      const a = make(n); bond([a]); const step = director([a], id), out = [];
      for (let i = 0; i < 4 * 30; i++) { step(i / 30); a.update(1 / 30); if (i % 10 === 0) for (const j of ['Spine', 'Head', 'LeftUpperArm', 'RightUpperArm', 'LeftForearm']) out.push(a.ch.rig[j].rotation.x, a.ch.rig[j].rotation.z); }
      return out;
    });
    for (let i = 0; i < 4; i++) for (let j = i + 1; j < 4; j++) assert.ok(Math.hypot(...sig[i].map((v, k) => v - sig[j][k])) > 0.3, `${id} ${NAMES[i]}/${NAMES[j]}`);
  }
});

test('seed berbeda memberi irama berbeda (tidak selalu sama)', () => {
  const go = (seed) => { const a = createCharacter(C.ari).useNatural().usePersonality(seed); a.personality.fear('uneasy'); const out = []; for (let i = 0; i < 200; i++) { a.update(1 / 30); out.push(a.ch.rig.Neck.rotation.y); } return out.join(); };
  assert.notEqual(go(1), go(2)); assert.equal(go(3), go(3));
});

const WALKS = { neutral: null, uneasy: 'uneasy', nervous: 'nervous', fear: 'scared', panic: 'panic', recovery: 'scared' };
for (const [label, fear] of Object.entries(WALKS)) test(`lokomosi ${label}: kaki di atas lantai, tidak meluncur, tidak menyentak`, () => {
  for (const n of NAMES) {
    const a = make(n), set = collisionSet(a.ch); bond([a]);
    if (fear) a.personality.fear(fear);
    a.move(label === 'panic' ? 'panic' : 'walk', { x: 0, z: 40 });
    let prev, last = {}, slide = 0, planted = 0;
    for (let i = 0; i < 6 * 30; i++) {
      if (label === 'recovery' && i === 90) { a.personality.calmDown(); a.move('walk', { x: 0, z: 40 }); }
      a.update(1 / 30); a.ch.object.updateMatrixWorld(true);
      assert.ok(inspect(a.ch, set).every((h) => !h.type.includes('lantai') || h.excess < 0.1), `${n} tembus lantai frame ${i}`);
      for (const f of a.loco.feet) {
        // telapak rata dan menapak di dua frame: titik tumpunya tidak boleh berpindah
        const flat = !f.swing && !f.step && f.y === 0 && Math.abs(f.roll ?? 0) < 0.01;
        const p = pos(a, (f.side > 0 ? 'Left' : 'Right') + 'Foot');
        if (flat && last[f.side]) { slide += Math.hypot(p.x - last[f.side].x, p.z - last[f.side].z); planted++; }
        last[f.side] = flat ? p : null;
      }
      const joints = Object.values(a.ch.rig), q = joints.map((j) => j.quaternion.clone());
      prev?.forEach((x, k) => assert.ok(x.angleTo(q[k]) < jump(joints[k].name), `${n} sentakan frame ${i}`));
      prev = q;
    }
    assert.ok(planted > 15, `${n} hampir tidak pernah menapak ${planted}`);
    assert.ok(slide / planted < 0.008, `${n} luncur rata-rata ${(slide / planted).toFixed(4)}`);
    assert.ok(a.ch.object.position.z > 2, `${n} root tidak maju`);
  }
});

test('enam rig cahaya tersedia tanpa emissive atau bloom', () => {
  assert.deepEqual(Object.keys(RIGS), ['netral', 'hangat', 'dingin', 'horor', 'belakang', 'samping']);
  for (const r of Object.values(RIGS)) assert.ok(r.fill[1] > 0 && r.fill[1] <= 0.4);
});

test('senyum tidak terbaca sebagai seringai: mata terbuka, lurus, alis seimbang; tawa memejam penuh', () => {
  for (const n of NAMES) for (const [fn, arg] of [['feel', 'happy'], ['feel', 'smile'], ['feel', 'bigSmile'], ['grin', 'gentle'], ['grin', 'warm']]) {
    const a = make(n); a.personality[fn](arg); for (let i = 0; i < 45; i++) a.update(1 / 30);
    const v = a.ch.fx.cur;
    assert.ok(v.lid < 0.05, `${n} ${arg} kelopak ${v.lid}`);
    assert.ok(Math.abs(a.ch.fx.ex) < 0.1, `${n} ${arg} melirik ${a.ch.fx.ex}`);
    assert.ok(Math.abs(v.ly - v.ry) < 0.01, `${n} ${arg} alis timpang`);
  }
  for (const n of NAMES) {
    const a = make(n); a.personality.grin('laughing'); for (let i = 0; i < 30; i++) a.update(1 / 30);
    assert.ok(a.ch.fx.cur.lid > 0.95 && a.ch.fx.shut === 'happy', n);
  }
});
