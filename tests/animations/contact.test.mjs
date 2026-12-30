// Kontak kaki (jalan pelan, jalan, lari; beberapa arah) dan dagu terhadap dada, diukur dari titik sudut geometri.
import '../setup.mjs';
import test from 'node:test';
import assert from 'node:assert/strict';
import * as THREE from 'three';

const CHARS = await import('../../src/characters/index.js');
const { createCharacter } = await import('../../src/characters/CharacterFactory.js');
const FAMILY = ['ari', 'lina', 'father', 'mother'];
const V = () => new THREE.Vector3();

/** Titik terendah (dunia) dari mesh milik satu sendi kaki. */
function lowest(joint) {
  let y = Infinity; const p = V();
  for (const m of joint.children) {
    if (!m.isMesh) continue;
    const pos = m.geometry.attributes.position;
    for (let i = 0; i < pos.count; i++) y = Math.min(y, m.localToWorld(p.fromBufferAttribute(pos, i)).y);
  }
  return y;
}
function feet(name, action, heading, seconds = 4) {
  const a = createCharacter(CHARS[name]);
  const far = 40;
  a.ch.object.rotation.y = a.heading = heading; a.loco.reset();
  a.walkTo(Math.sin(heading) * far, Math.cos(heading) * far, action);
  const r = { min: 0, maxStanceGap: 0, slide: 0, hipStep: 0, stance: 0 };
  const prev = {}; let hip;
  for (let i = 0; i < seconds * 60; i++) {
    a.update(1 / 60); a.ch.object.updateMatrixWorld(true);
    if (i < 60) continue;
    const h = a.ch.rig.Hips.getWorldPosition(V()).y;
    if (hip !== undefined) r.hipStep = Math.max(r.hipStep, Math.abs(h - hip));
    hip = h;
    for (const f of a.loco.feet) {
      const side = f.side > 0 ? 'Left' : 'Right', joint = a.ch.rig[side + 'Foot'], low = lowest(joint);
      r.min = Math.min(r.min, low);
      const planted = !f.swing && !f.step;
      // titik tumpu: ujung sepatu saat tumit naik, tengah telapak saat rata
      const z = (f.roll ?? 0) > 0.02 ? a.loco.sole.toe : 0, point = joint.localToWorld(V().set(0, -a.ch.metrics.ANKLE, z));
      if (planted) {
        r.stance++;
        r.maxStanceGap = Math.max(r.maxStanceGap, low);
        const p = prev[side];
        if (p && (p.pitch > 0.02) === ((f.roll ?? 0) > 0.02)) r.slide = Math.max(r.slide, Math.hypot(point.x - p.point.x, point.z - p.point.z));
        prev[side] = { point, pitch: f.roll ?? 0 };
      } else delete prev[side];
    }
  }
  return r;
}
for (const name of FAMILY) for (const action of ['jalan pelan', 'jalan', 'lari']) {
  test(`${name} ${action}: sol tidak menembus lantai, kaki tumpu tidak melayang atau meluncur`, () => {
    for (const heading of [0, Math.PI / 2, -2.4]) {
      const r = feet(name, CHARS[name].actions.includes(action) ? action : 'jalan', heading);
      assert.ok(r.stance > 20, 'ada fase tumpu');
      assert.ok(r.min > -0.008, `tembus ${r.min}`);
      assert.ok(r.maxStanceGap < 0.02, `melayang ${r.maxStanceGap}`);
      assert.ok(r.slide < 0.012, `meluncur ${r.slide}`);
      assert.ok(r.hipStep < (action === 'lari' ? 0.045 : 0.031), `pinggul menyentak ${r.hipStep}`);
    }
  });
}

/** Kedalaman sudut bawah tengkorak di bawah bidang atas torso (dunia). */
function chin(a) {
  a.ch.object.updateMatrixWorld(true);
  const P = a.ch.profile, top = 2.5 * P.torso.k - 0.5, v = V();
  let deep = 0;
  for (const x of [-1.25 * P.face.jaw, 0, 1.25 * P.face.jaw]) for (const z of [-1.2, 0, 1.2]) {
    a.ch.rig.Chest.worldToLocal(a.ch.head.localToWorld(v.set(x, 0, z)));
    if (Math.abs(v.x) < 1.1 * P.torso.w && Math.abs(v.z) < 0.625 * P.torso.d) deep = Math.max(deep, top - v.y);
  }
  return deep * 0.25;
}
for (const name of FAMILY) test(`${name}: dagu tidak masuk dada di semua aksi dan peralihannya`, () => {
  const a = createCharacter(CHARS[name]);
  let worst = 0, where;
  for (const action of [...CHARS[name].actions, 'takut', 'berpikir', 'gemetar sedang', 'idle']) {
    a.set(action);
    for (let i = 0; i < 90; i++) { a.update(1 / 30); const d = chin(a); if (d > worst) { worst = d; where = action; } }
  }
  assert.ok(worst < 0.004, `${where}: ${worst}`);
});
