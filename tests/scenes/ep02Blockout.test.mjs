import '../setup.mjs';
import test from 'node:test';
import assert from 'node:assert/strict';

const { SCENES } = await import('../../src/episodes/episode-02-village/scenes/index.js');
const { Scene } = await import('../../src/core/Scene.js');
const { HOUSE, NEIGHBOURS, WATCH_SPOTS } = await import('../../src/episodes/episode-02-village/environment/layout.js');

const engine = { quality: 'high', applyLook: () => ({ traverse() {} }), scene: { add() {}, remove() {} } };

test('EP02: semua lokasi blockout bisa dibangun dan dibuang', () => {
  for (const [id, def] of Object.entries(SCENES)) {
    const s = new Scene(id, def).init(engine);
    s.enter(); s.update(1 / 30, 1);
    assert.ok(Object.keys(s.world.shots).length, id);
    s.exit(); s.dispose();
  }
});

test('EP02: desa rusak dan normal memakai posisi pintu dan jendela yang sama', () => {
  const at = (id) => {
    const h = new Scene(id, SCENES[id]).init(engine).world.house;
    return [h.doors.front, h.doors.hidden, ...h.shutters].map((o) => o.position.toArray());
  };
  assert.deepEqual(at('desaRusak'), at('desaSore'));
  assert.deepEqual(at('rumah'), at('desaSore'));
});

test('EP02: warga pengintai tidak berdiri di dalam bangunan', () => {
  for (const [x, z] of WATCH_SPOTS) {
    assert.ok(z > 2.4, `${x},${z} di teras/rumah`);
    for (const [nx, nz, w, d] of NEIGHBOURS) assert.ok(Math.abs(x - nx) > d / 2 || Math.abs(z - nz) > w / 2, `${x},${z}`);
  }
  assert.ok(Math.abs(HOUSE.backWindow.x) + HOUSE.backWindow.w / 2 < HOUSE.w / 2);
});
