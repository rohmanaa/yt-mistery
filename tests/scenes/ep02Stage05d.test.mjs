import '../setup.mjs';
import test from 'node:test';
import assert from 'node:assert/strict';

const THREE = await import('three');
const L = await import('../../src/episodes/episode-02-village/environment/layout.js');
const { createVillage } = await import('../../src/episodes/episode-02-village/environment/village.js');
const { materials } = await import('../../src/episodes/episode-02-village/environment/materials.js');
const { DRESSING_REGISTRY, NEW_PROPS, footprint } = await import('../../src/episodes/episode-02-village/environment/dressing/props.js');
const { Occupancy, invalid, worldBox, blocksCamera, KEEP_CLEAR } = await import('../../src/episodes/episode-02-village/environment/dressing/placement.js');
const { PROPS, FLORA } = await import('../../src/episodes/episode-02-village/environment/assets.js');
const { disposeScene } = await import('../../src/core/AssetManager.js');

const before = createVillage('normal', { dressing: false }), after = createVillage('normal');
const report = after.group.userData.dressing;
const meshesOf = (v) => { const out = []; v.group.traverse((o) => o.isMesh && out.push(o)); return out; };
const overlap = (a, b, m = 0.04) => a.x0 + m < b.x1 && a.x1 - m > b.x0 && a.z0 + m < b.z1 && a.z1 - m > b.z0 && a.y0 + 0.07 < b.y1 && a.y1 > b.y0 + 0.07;

test('05D: registry berisi prop baru dan prop lama yang dipakai ulang, tanpa duplikat', () => {
  for (const name of Object.keys(NEW_PROPS)) assert.ok(!PROPS[name] && !FLORA[name], `duplikat ${name}`);
  for (const name of ['peti', 'tong', 'kayu', 'jemuran', 'pot', 'batu', 'tunggul']) assert.equal(DRESSING_REGISTRY[name].source, 'reuse', name);
  for (const name of ['kardus', 'keranjang', 'gerobakDorong', 'papanArah', 'kotakSurat', 'jerami', 'alatTani']) assert.equal(DRESSING_REGISTRY[name].source, 'baru', name);
});

test('05D: skala dan pivot prop konsisten (alas di y=0, tidak raksasa)', () => {
  for (const name of Object.keys(DRESSING_REGISTRY)) {
    const f = footprint(name, 0, 1, ['A >', '< B']);
    assert.ok(f.y0 > -0.1 && f.y0 < 0.2, `${name} alas ${f.y0}`);
    assert.ok(f.y1 < 2.6 && f.x1 - f.x0 < (name === 'tunggul' ? 4.5 : 3.5) && f.z1 - f.z0 < 3.5, `${name} terlalu besar`);
    if (name !== 'tunggul') assert.ok(Math.abs((f.x0 + f.x1) / 2) < 0.7 && Math.abs((f.z0 + f.z1) / 2) < 0.7, `${name} pivot`);
  }
});

test('05D: setiap area penting didressing', () => {
  const count = {};
  for (const p of report.placed) count[p.area] = (count[p.area] ?? 0) + 1;
  const minimum = { halaman: 40, 'rumah-ari': 15, warung: 18, 'pusat-desa': 15, jalan: 10, 'pos-ronda': 7, sawah: 20, sungai: 20, hutan: 8 };
  for (const [area, n] of Object.entries(minimum)) assert.ok(count[area] >= n, `${area}: ${count[area]}`);
  for (const area of ['jalan', 'pusat-desa', 'halaman', 'sawah', 'sungai', 'hutan', 'bunga']) assert.ok(report.counts[area] > 150, `detail ${area}: ${report.counts[area]}`);
  assert.ok(report.skipped.length < report.placed.length * 0.2, `ditolak ${report.skipped.length}`);
});

test('05D: prop tidak menembus benda lama atau sesama prop', () => {
  for (const [i, p] of report.placed.entries()) {
    if (p.lift && !p.porch) continue; // meja di atas tikar
    if (p.porch && p.lift > 1) continue; // barang di atas etalase
    const b = { ...p.box, x0: p.box.x0 + 0.04, x1: p.box.x1 - 0.04, z0: p.box.z0 + 0.04, z1: p.box.z1 - 0.04, y0: p.box.y0 + 0.07 };
    assert.equal(report.existing.overlaps(b), null, `${p.area}/${p.name} @ ${p.x},${p.z}`);
    for (const q of report.placed.slice(i + 1)) if (!q.lift) assert.ok(!overlap(p.box, q.box), `${p.name} x ${q.name} @ ${p.x},${p.z}`);
  }
});

test('05D: tidak menutup jalan, sungai, bangunan, pintu, atau kamera; tidak melayang', () => {
  for (const p of report.placed) {
    const tag = `${p.area}/${p.name} @ ${p.x.toFixed(1)},${p.z.toFixed(1)}`, cx = (p.box.x0 + p.box.x1) / 2, cz = (p.box.z0 + p.box.z1) / 2;
    if (!p.road) assert.ok(!L.roadAt(cx, cz), `${tag} di jalan ${JSON.stringify(p)}`);
    assert.ok(!L.isRiver(cx, cz), `${tag} di sungai`);
    if (p.box.y1 - p.y > 0.45) assert.equal(blocksCamera({ ...p.box, x0: p.box.x0 + 0.03, x1: p.box.x1 - 0.03, z0: p.box.z0 + 0.03, z1: p.box.z1 - 0.03, y0: p.box.y0 + 0.06 }), null, `${tag} menutup kamera`);
    if (p.box.y1 - p.y > 0.2 && !p.porch) for (const k of KEEP_CLEAR.filter((r) => r.id.startsWith('pintu') || r.id === 'halaman-belakang-ari')) assert.ok(!(cx > k.x0 && cx < k.x1 && cz > k.z0 && cz < k.z1), `${tag} di ${k.id}`);
    if (!p.porch && !p.lift) assert.ok(p.y <= L.groundY(p.x, p.z) + 0.01, `${tag} melayang`);
  }
});

test('05D: aturan penempatan menolak posisi yang salah', () => {
  const occ = new Occupancy(), f = footprint('peti');
  const at = (x, z, y = L.groundY(x, z), opts) => invalid(worldBox(f, x, y, z, 0), y, occ, opts);
  assert.equal(at(0, 40), 'jalan');
  assert.equal(at(L.riverX(0), 0, L.groundY(L.riverX(0), 0)), 'sungai');
  assert.equal(at(-30, 6), 'bangunan');
  assert.equal(at(70, 0, 0), 'luar-dunia');
  assert.equal(at(-20, -20, L.groundY(-20, -20) + 1), 'tanah-tidak-rata');
  assert.equal(at(0, 3, undefined, { road: true }), 'pintu-rumah-ari');
  assert.equal(at(3.6, 0.9, -0.3 + 0.9, { porch: true }), 'jendela');
  occ.add(worldBox(f, -20, L.groundY(-20, -20), -20, 0));
  assert.equal(at(-20, -20), 'tabrakan');
  assert.ok(blocksCamera({ x0: 8.2, x1: 9.2, y0: 0, y1: 3, z0: 11.6, z1: 12.6 }), 'kotak di depan lensa rumah-ari');
});

test('05D: detail kecil tidak masuk rumah, halaman belakang, atau menghalangi jalan', () => {
  const m = new THREE.Matrix4(), p = new THREE.Vector3(), q = new THREE.Quaternion(), s = new THREE.Vector3();
  const back = KEEP_CLEAR.find((k) => k.id === 'halaman-belakang-ari');
  for (const mesh of meshesOf(after).filter((o) => o.isInstancedMesh)) for (let i = 0; i < mesh.count; i++) {
    mesh.getMatrixAt(i, m); m.decompose(p, q, s);
    assert.ok(!(p.x > -6 && p.x < 6 && p.z > -10 && p.z < 0), 'di dalam rumah Ari');
    assert.ok(!(p.x > back.x0 && p.x < back.x1 && p.z > back.z0 && p.z < back.z1), 'jejak belakang rumah tertutup');
    if (L.roadAt(p.x, p.z) && p.x > L.BOUNDS.x0) assert.ok(p.y - L.walkY(p.x, p.z) < 0.12, `tinggi di jalan ${p.x},${p.z}`);
  }
});

test('05D: tidak ada geometri Stage 05A-05C yang hilang atau bergeser; lampu dan material tetap', () => {
  const vertices = (v) => {
    const set = new Set();
    for (const o of meshesOf(v)) if (!o.isInstancedMesh) { o.updateWorldMatrix(true, false); const a = o.geometry.attributes.position, p = new THREE.Vector3(); for (let i = 0; i < a.count; i++) { p.fromBufferAttribute(a, i).applyMatrix4(o.matrixWorld); set.add(`${p.x.toFixed(2)},${p.y.toFixed(2)},${p.z.toFixed(2)}`); } }
    return set;
  };
  const now = vertices(after);
  for (const k of vertices(before)) assert.ok(now.has(k), `verteks hilang ${k}`);
  assert.equal(after.lamps.length, before.lamps.length);
  const library = new Set(Object.values(materials()));
  for (const o of meshesOf(after)) if (o.isInstancedMesh) assert.ok(library.has(o.material));
});

test('05D: anggaran mesh/segitiga dan reuse geometri', () => {
  const meshes = meshesOf(after), instanced = meshes.filter((o) => o.isInstancedMesh);
  assert.ok(meshes.length <= 90, `mesh ${meshes.length}`);
  assert.equal(instanced.length, 2);
  for (const o of instanced) assert.equal(o.geometry.attributes.position.count, 24);
  const triangles = meshes.reduce((n, o) => n + (o.geometry.index?.count ?? o.geometry.attributes.position.count) / 3 * (o.isInstancedMesh ? o.count : 1), 0);
  assert.ok(triangles <= 480000, `segitiga ${triangles}`);
});

test('05D: hasil deterministik, versi rusak tidak disentuh, dan resource bisa dibuang', () => {
  const again = createVillage('normal');
  assert.deepEqual(again.group.userData.dressing.placed, report.placed);
  assert.equal(createVillage('ruined').group.userData.dressing, undefined);
  let disposed = 0;
  for (const o of meshesOf(again)) if (o.isInstancedMesh) o.geometry.addEventListener('dispose', () => disposed++);
  disposeScene(again.group);
  assert.equal(disposed, 2);
});
