import '../setup.mjs';
import test from 'node:test';
import assert from 'node:assert/strict';
import * as THREE from 'three';

const { createVillage } = await import('../../src/episodes/episode-02-village/environment/village.js');
const { HOUSE } = await import('../../src/episodes/episode-02-village/environment/layout.js');
const { addCurtain } = await import('../../src/episodes/episode-02-village/environment/house.js');
const { InteractionRegistry } = await import('../../src/episodes/episode-02-village/environment/interaction/registry.js');
const { registerHouseInteractions, SWITCH } = await import('../../src/episodes/episode-02-village/environment/interaction/index.js');
const { interiorLights } = await import('../../src/episodes/episode-02-village/environment/interaction/lightSwitch.js');
const { curtainDistances, panelWidth } = await import('../../src/episodes/episode-02-village/environment/interaction/curtains.js');
const { houseRoot } = await import('../../src/episodes/episode-02-village/environment/interaction/houseDoors.js');
const { buildHouseNav } = await import('../../src/episodes/episode-02-village/environment/interaction/houseNav.js');

const settle = (x, sec = 4) => { for (let i = 0; i < sec * 60; i++) x.update(1 / 60); };
const countMeshes = (root) => { let n = 0; root.traverse((o) => { if (o.isMesh) n++; }); return n; };
function fixture({ curtains = false } = {}) {
  const v = createVillage('normal', { car: false });
  v.group.updateMatrixWorld(true);
  const events = [];
  const registry = new InteractionRegistry();
  const panels = curtains ? addCurtain(houseRoot(v.house)) : null;
  const api = registerHouseInteractions(registry, v.house, { onEvent: (e) => events.push(e), curtainPanels: panels });
  return { v, registry, events, api, panels };
}

test('kedua shutter jendela belakang berayun keluar (menjauh dari rumah) dan simetris', () => {
  const { api } = fixture();
  const bw = HOUSE.backWindow;
  const tips = api.windows.map((w, i) => {
    const s = i === 0 ? -1 : 1;
    const tipLocal = new THREE.Vector3(-s * bw.w / 2, 0, 0);
    const z0 = w.pivot.localToWorld(tipLocal.clone()).z;
    w.open(); settle(w);
    const z1 = w.pivot.localToWorld(tipLocal.clone()).z;
    return { z0, z1, angle: w.pivot.rotation.y };
  });
  for (const t of tips) {
    assert.ok(Math.abs(t.z0 + HOUSE.d) < 1e-6, 'tepi awal di bidang dinding');
    assert.ok(t.z1 < t.z0 - 1.0, `tepi bebas harus keluar ke -z (z ${t.z1.toFixed(2)})`);
  }
  assert.ok(Math.abs(Math.abs(tips[0].angle) - Math.abs(tips[1].angle)) < 1e-9, 'sudut kedua shutter sama besar');
  assert.ok(Math.sign(tips[0].angle) !== Math.sign(tips[1].angle), 'arah berayun berlawanan tanda sesuai sisi');
});

test('jendela terdaftar sebagai tipe window dengan jangkauan dari muka luar', () => {
  const { registry, api } = fixture();
  const left = registry.get('ari.jendela-belakang-kiri'), right = registry.get('ari.jendela-belakang-kanan');
  assert.equal(left.type, 'window'); assert.equal(right.type, 'window');
  assert.deepEqual(registry.canUse('ari.jendela-belakang-kanan', api.windowStand, 0), { ok: true, reason: 'ok' });
  assert.equal(registry.canUse('ari.jendela-belakang-kanan', api.windowStand, Math.PI).reason, 'arah', 'menghadap rumah dari dalam tidak boleh');
  const far = api.windowStand.clone().add(new THREE.Vector3(0, 0, -5));
  assert.equal(registry.canUse('ari.jendela-belakang-kiri', far, 0).reason, 'jauh');
});

test('tirai: tertutup di bukaan, terbuka penuh tidak menutupi jendela dan tetap di dalam dinding', () => {
  const bw = HOUSE.backWindow;
  const { closed, open } = curtainDistances(bw);
  const pw = panelWidth(bw);
  assert.ok(open > closed);
  for (const s of [-1, 1]) {
    const outer = bw.x + s * (open + pw / 2);
    const inner = bw.x + s * (open - pw / 2);
    assert.ok(Math.abs(outer) <= HOUSE.w / 2 - 0.2, `tirai ${s} tidak menembus dinding (x=${outer.toFixed(2)})`);
    const winEdge = bw.x + s * bw.w / 2;
    assert.ok((s > 0 ? inner > winEdge : inner < winEdge), `tirai ${s} harus berada di luar tepi jendela saat terbuka`);
  }
});

test('tirai bergerak sepanjang rel (sumbu x) dan kembali ke posisi tertutup', () => {
  const { api, panels } = fixture({ curtains: true });
  const [left, right] = api.curtains;
  left.open(); right.open(); settle(left); settle(right);
  const { open } = curtainDistances(HOUSE.backWindow);
  assert.ok(Math.abs(panels[1].position.x - (HOUSE.backWindow.x + open)) < 1e-6, 'panel kanan di posisi terbuka');
  assert.ok(Math.abs(panels[0].position.x - (HOUSE.backWindow.x - open)) < 1e-6, 'panel kiri di posisi terbuka');
  left.close(); right.close(); settle(left); settle(right);
  const { closed } = curtainDistances(HOUSE.backWindow);
  assert.ok(Math.abs(panels[1].position.x - (HOUSE.backWindow.x + closed)) < 1e-6);
  assert.ok(Math.abs(panels[0].position.x - (HOUSE.backWindow.x - closed)) < 1e-6);
});

test('tirai tidak ada secara default; tanpa addCurtain jumlah mesh rumah tidak berubah', () => {
  const v = createVillage('normal', { car: false });
  const before = countMeshes(houseRoot(v.house));
  registerHouseInteractions(new InteractionRegistry(), v.house, {});
  assert.equal(countMeshes(houseRoot(v.house)), before, 'interaksi tidak menambah mesh');
});

test('sakelar: lampu interior terdeteksi; nyala dan mati mengatur visibilitas lampu, tidak menyentuh intensitas', () => {
  const { api, events, v } = fixture();
  const lights = interiorLights(v.house);
  assert.ok(lights.length >= 1, 'ada lampu di dalam denah rumah');
  const intensity = lights.map((l) => l.intensity);
  api.light.set(true);
  assert.ok(lights.every((l) => l.visible), 'nyala: lampu tampak');
  api.light.set(false);
  assert.ok(lights.every((l) => !l.visible), 'mati: lampu tidak tampak');
  assert.deepEqual(lights.map((l) => l.intensity), intensity, 'intensitas tidak diubah sakelar');
  assert.deepEqual(events.filter((e) => e.id === 'ari.sakelar-lampu').map((e) => e.type), ['nyala', 'mati']);
});

test('lampu interior: hanya lampu di dalam denah, lampu jalan desa tidak ikut', () => {
  const { v } = fixture();
  const lights = interiorLights(v.house);
  const { HOUSE: H } = { HOUSE };
  for (const l of lights) {
    const p = l.getWorldPosition(new THREE.Vector3());
    assert.ok(Math.abs(p.x) <= H.w / 2 + 0.1 && p.z >= -H.d - 0.1 && p.z <= 0.1, `lampu di (${p.x.toFixed(1)}, ${p.z.toFixed(1)}) di luar denah`);
  }
  assert.ok(lights.length < 5, 'tidak mengambil lampu jalan desa');
});

test('sakelar: idempoten (set yang sama tidak mengirim event lagi)', () => {
  const { api, events } = fixture();
  api.light.set(true); api.light.set(true); api.light.set(true);
  assert.equal(events.filter((e) => e.type === 'nyala').length, 1);
});

test('sakelar terjangkau dari dalam rumah, menghadap dinding (yaw 0)', () => {
  const { registry, api } = fixture();
  const stand = new THREE.Vector3(...SWITCH.stand);
  assert.deepEqual(registry.canUse('ari.sakelar-lampu', stand, 0), { ok: true, reason: 'ok' });
  assert.equal(registry.canUse('ari.sakelar-lampu', stand, Math.PI).reason, 'arah');
  assert.ok(api.light.standPos.z < 0, 'berdiri di dalam (z < 0)');
});

test('navigasi: pintu tertutup tidak menyediakan jalur; pintu terbuka melewati bukaan depan', () => {
  const { v, api } = fixture();
  const closed = buildHouseNav(v.house).grid.findPath(api.exterior, api.interior);
  assert.equal(closed, null, 'rumah tertutup tidak punya jalur');
  api.door.open(); settle(api.door);
  const { grid, doorClosed } = buildHouseNav(v.house);
  assert.equal(doorClosed, false);
  const path = grid.findPath(api.exterior, api.interior);
  assert.ok(path && path.length > 0, 'ada jalur saat pintu terbuka');
  const crossesDoor = path.some((p, i) => {
    const prev = i === 0 ? api.exterior : path[i - 1];
    if (Math.sign(prev.z) === Math.sign(p.z)) return false;
    const t = prev.z / (prev.z - p.z);
    const x = prev.x + (p.x - prev.x) * t;
    return Math.abs(x - HOUSE.door.x) <= HOUSE.door.w / 2;
  });
  assert.ok(crossesDoor, 'jalur melewati bukaan pintu depan');
});

test('navigasi: titik awal dan akhir di luar rintangan', () => {
  const { v, api } = fixture();
  api.door.open(); settle(api.door);
  const { grid } = buildHouseNav(v.house);
  assert.equal(grid.hits(api.exterior.x, api.exterior.z), false, 'titik luar bebas');
  assert.equal(grid.hits(api.interior.x, api.interior.z), false, 'titik dalam bebas');
});

test('cleanup: dispose mengembalikan visibilitas lampu dan mengosongkan registry interaksi rumah', () => {
  const { v, registry, api } = fixture();
  const lights = interiorLights(v.house);
  const vis = lights.map((l) => l.visible);
  api.light.set(true); api.light.set(false); api.light.set(true);
  api.dispose();
  lights.forEach((l, i) => assert.equal(l.visible, vis[i], 'visibilitas kembali'));
  for (const id of ['ari.pintu-depan', 'ari.jendela-belakang-kiri', 'ari.sakelar-lampu']) assert.equal(registry.get(id), null, id);
});
