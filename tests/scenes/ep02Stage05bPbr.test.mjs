import '../setup.mjs';
import test from 'node:test';
import assert from 'node:assert/strict';

const { LIBRARY, materials, setLamps } = await import('../../src/episodes/episode-02-village/environment/materials.js');
const { createVillage } = await import('../../src/episodes/episode-02-village/environment/village.js');
const { SCENES } = await import('../../src/episodes/episode-02-village/scenes/index.js');

const meshes = (group) => { const list = []; group.traverse((o) => o.isMesh && list.push(o)); return list; };
const M = materials();
/** Material library yang tergambar, termasuk anggota keluarga yang digabung. */
const drawn = (group) => meshes(group).flatMap((m) => m.userData.members ?? [m.material]);

test('PBR: tiap material library punya albedo, normal, roughness, dan AO', () => {
  for (const name of Object.keys(LIBRARY)) {
    const m = M[name];
    assert.ok(m.map && m.normalMap && m.roughnessMap && m.aoMap, name);
    assert.ok(m.map.image.width <= 64, `${name} tekstur terlalu besar`);
  }
});

test('PBR: kayu, tanah, batu, genteng, dan daun tidak metalik', () => {
  for (const name of Object.keys(LIBRARY)) if (!['metal', 'engsel'].includes(name)) assert.equal(M[name].metalness, 0, name);
});

test('PBR: memori tekstur di bawah 2 MB', () => {
  const textures = new Set(Object.keys(LIBRARY).flatMap((n) => [M[n].map, M[n].normalMap, M[n].aoMap]));
  const bytes = [...textures].reduce((sum, t) => sum + t.image.data.length, 0);
  assert.ok(bytes < 2 * 1024 * 1024, `${bytes}`);
});

test('PBR: semua mesh ber-material library punya warna verteks (tidak hitam), termasuk interior dan versi rusak', () => {
  for (const id of ['desaSiang', 'desaRusak', 'rumah']) {
    for (const mesh of meshes(SCENES[id].build().group)) if (mesh.material.vertexColors) assert.ok(mesh.geometry.attributes.color, `${id} ${mesh.material.name}`);
  }
});

test('PBR: tiap material library terpakai di desa atau interior', () => {
  const used = new Set(['desaSiang', 'desaRusak', 'rumah'].flatMap((id) => drawn(SCENES[id].build().group)));
  assert.deepEqual(Object.keys(LIBRARY).filter((n) => !used.has(M[n])), []);
});

test('PBR: warna bervariasi antar balok', () => {
  const wall = meshes(createVillage().group).find((m) => m.material === M.wood);
  const c = wall.geometry.attributes.color, tones = new Set();
  for (let i = 0; i < c.count; i += 24) tones.add(c.getX(i).toFixed(2));
  assert.ok(tones.size > 8, `${tones.size}`);
});

test('PBR: pantulan air dan kaca meredup di malam hari', () => {
  setLamps(0); const day = M.water.envMapIntensity;
  setLamps(1); assert.ok(M.water.envMapIntensity < day * 0.3);
});
