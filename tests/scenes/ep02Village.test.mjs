import '../setup.mjs';
import test from 'node:test';
import assert from 'node:assert/strict';

const THREE = await import('three');
const L = await import('../../src/episodes/episode-02-village/environment/layout.js');
const { createVillage, LAMPS } = await import('../../src/episodes/episode-02-village/environment/village.js');
const { SCENES } = await import('../../src/episodes/episode-02-village/scenes/index.js');
const { Scene } = await import('../../src/core/Scene.js');

/** Flood fill sel jalan + alun-alun dari gerbang. */
function reachable() {
  const walk = (x, z) => L.roadAt(x, z) || (x >= L.PLAZA.x0 && x <= L.PLAZA.x1 && z >= L.PLAZA.z0 && z <= L.PLAZA.z1);
  const key = (x, z) => `${x},${z}`, seen = new Set([key(0, L.GATE_Z)]), queue = [[0, L.GATE_Z]];
  while (queue.length) {
    const [x, z] = queue.pop();
    for (const [i, j] of [[0.5, 0], [-0.5, 0], [0, 0.5], [0, -0.5]]) {
      const n = [x + i, z + j];
      if (!seen.has(key(...n)) && walk(...n)) { seen.add(key(...n)); queue.push(n); }
    }
  }
  return (x, z) => seen.has(key(Math.round(x * 2) / 2, Math.round(z * 2) / 2));
}

test('desa: 20 lokasi punya id unik dan bisa dicapai lewat jalan dari gerbang', () => {
  assert.equal(new Set(L.LOCATIONS.map((l) => l.id)).size, 20);
  assert.equal(L.getLocation('warung-bu-sari').no, 2);
  const ok = reachable();
  for (const l of L.LOCATIONS) assert.ok(ok(...l.access), l.id);
});

test('desa: bangunan tidak bertabrakan satu sama lain, dengan jalan, atau sungai', () => {
  const boxes = [{ id: 'rumah-ari', x0: -6, x1: 9, z0: -10, z1: 2.4 }, ...L.BUILDINGS.map((b) => ({ id: b.id, ...L.aabb(b) }))];
  for (const [i, a] of boxes.entries()) {
    for (const b of boxes.slice(i + 1)) assert.ok(a.x1 <= b.x0 || b.x1 <= a.x0 || a.z1 <= b.z0 || b.z1 <= a.z0, `${a.id} x ${b.id}`);
    for (let x = a.x0 + 0.25; x < a.x1; x += 0.25) for (let z = a.z0 + 0.25; z < a.z1; z += 0.25) {
      assert.ok(!L.roadAt(x, z), `jalan menembus ${a.id} di ${x},${z}`);
      assert.ok(!L.isRiver(x, z), `${a.id} di sungai`);
    }
  }
});

test('desa: tanah rata di bawah tiap bangunan (tidak melayang)', () => {
  for (const b of L.BUILDINGS) {
    const a = L.aabb(b);
    for (const x of [a.x0, b.x, a.x1]) for (const z of [a.z0, b.z, a.z1]) assert.equal(L.groundY(x, z), L.baseY(b), `${b.id} ${x},${z}`);
  }
});

test('desa: semua jalur jalan bisa dilalui karakter/kamera (beda tinggi per meter <= 0,75)', () => {
  for (const r of L.ROADS) {
    const p = L.roadPath(r.id);
    for (let i = 1; i < p.length; i++) assert.ok(Math.abs(p[i][1] - p[i - 1][1]) <= 0.75, `${r.id} ${p[i]} dari ${p[i - 1]}`);
  }
});

test('desa: lampu jalan tidak berdiri di tengah jalan bagian dalam bangunan', () => {
  for (const [x, z] of LAMPS) for (const b of L.BUILDINGS) {
    const a = L.aabb(b);
    assert.ok(x < a.x0 || x > a.x1 || z < a.z0 || z > a.z1, `lampu ${x},${z} di ${b.id}`);
  }
});

test('desa: geometri identik untuk semua waktu, hanya cahaya berbeda', () => {
  const sig = (group) => { let n = 0, v = 0; group.traverse((o) => { if (o.isMesh) { n++; v += o.geometry.attributes.position.count; } }); return [n, v, new THREE.Box3().setFromObject(group).getSize(new THREE.Vector3()).toArray()]; };
  const engine = { quality: 'high', applyLook: () => ({ traverse() {} }) };
  const all = ['desaSiang', 'desaSoreTerang', 'desaSore', 'desaMalam', 'desaMisteri'].map((id) => sig(new Scene(id, SCENES[id]).init(engine).world.group));
  for (const s of all) assert.deepEqual(s, all[0]);
});

test('desa: lampu mati di siang hari dan menyala di malam hari', () => {
  const v = createVillage('normal');
  v.setTime(0); assert.ok(v.lamps.every((l) => l.intensity === 0));
  v.setTime(1); assert.ok(v.lamps.every((l) => l.intensity > 0));
  assert.ok(v.lamps.length <= 16);
});
