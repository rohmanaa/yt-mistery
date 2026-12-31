import '../setup.mjs';
import test from 'node:test';
import assert from 'node:assert/strict';

const THREE = await import('three');
const root = '../../src/episodes/episode-02-village';
const { PRESETS, resolve } = await import(`${root}/environment/lighting/presets.js`);
const { createLighting, QUALITY } = await import(`${root}/environment/lighting/controller.js`);
const { createLightning, flashLevel, FLASH_SECONDS } = await import(`${root}/environment/lighting/lightning.js`);
const { createRain, sheltered, RAIN_MAX } = await import(`${root}/environment/lighting/weather.js`);
const { practicalSources, pickSources } = await import(`${root}/environment/lighting/practicals.js`);
const { createVillage } = await import(`${root}/environment/village.js`);
const { materials } = await import(`${root}/environment/materials.js`);

const fakeEngine = () => ({ scene: new THREE.Scene(), renderer: {}, bloom: {}, distortion: { look() {} } });
const setup = () => { const engine = fakeEngine(), village = createVillage(); engine.scene.add(village.group); return { engine, village, light: createLighting(engine, village) }; };
const lights = (scene) => { const list = []; scene.traverse((o) => o.isLight && list.push(o)); return list; };
const signature = (group) => { const out = []; group.traverse((o) => o.isMesh && out.push([o.material.uuid, o.geometry.attributes.position.count, o.position.toArray().join()])); return JSON.stringify(out); };

test('cahaya: enam preset aktif dan menghasilkan tampilan berbeda', () => {
  const { light, engine } = setup();
  const seen = new Set();
  for (const id of Object.keys(PRESETS)) {
    light.applyPreset(id);
    assert.equal(light.state.preset, id);
    seen.add(JSON.stringify([light.sun.intensity, light.sun.color.getHex(), engine.scene.fog.color.getHex(), engine.renderer.toneMappingExposure]));
  }
  assert.equal(seen.size, 6);
  assert.throws(() => light.applyPreset('pagi'));
});

test('cahaya: berganti preset bolak-balik tidak menambah lampu atau objek', () => {
  const { light, engine } = setup();
  const count = () => { let n = 0; engine.scene.traverse(() => n++); return n; };
  const before = [count(), lights(engine.scene).length];
  for (let i = 0; i < 3; i++) for (const id of Object.keys(PRESETS)) light.applyPreset(id);
  assert.deepEqual([count(), lights(engine.scene).length], before);
});

test('cahaya: hanya satu sumber bayangan', () => {
  const { engine } = setup();
  assert.equal(lights(engine.scene).filter((l) => l.castShadow).length, 1);
});

test('cahaya: intensitas, saklar lampu jalan, dan saklar lampu rumah bekerja', () => {
  const { light } = setup();
  light.applyPreset('malam');
  const sun = light.sun.intensity;
  light.set('intensity', 0.5);
  assert.ok(Math.abs(light.sun.intensity - sun * 0.5) < 1e-6);
  const kinds = () => new Set(light.pool.filter((l) => l.intensity > 0).map((l) => light.sources.find((s) => s.id === l.userData.source).kind));
  light.set('street', false);
  assert.ok(!kinds().has('street') && kinds().size > 0);
  light.set('street', true); light.set('interior', false);
  assert.deepEqual([...kinds()], ['street']);
});

test('cahaya: siang tanpa lampu praktis, malam menyala', () => {
  const { light } = setup();
  assert.ok(light.pool.every((l) => l.intensity === 0));
  light.applyPreset('malam');
  assert.ok(light.pool.every((l) => l.intensity > 0));
  assert.ok(materials().window.emissiveIntensity > 1);
});

test('cahaya: kualitas mengatur resolusi bayangan dan jumlah lampu', () => {
  const { light } = setup();
  for (const [name, q] of Object.entries(QUALITY)) {
    light.set('quality', name);
    assert.equal(light.sun.shadow.mapSize.x, q.shadow);
    assert.equal(light.pool.length, q.pool);
  }
  assert.throws(() => light.set('quality', 'ultra'));
});

test('cahaya: kabut bisa diatur dan dimatikan, jarak menengah tetap terbaca', () => {
  const { light, engine } = setup();
  for (const id of Object.keys(PRESETS)) { light.applyPreset(id); assert.ok(engine.scene.fog.far >= 95, id); }
  const far = engine.scene.fog.far;
  light.set('fogIntensity', 2); assert.ok(engine.scene.fog.far < far);
  light.set('fog', false); assert.equal(engine.scene.fog, null); assert.equal(light.mist.object.visible, false);
});

test('cuaca: hujan aktif hanya saat hujan/badai dan lebatnya bisa diatur', () => {
  const { light } = setup();
  assert.equal(light.rain.count, 0);
  light.setWeather('rain');
  const count = light.rain.count;
  assert.ok(count > 0);
  light.set('rain', 1); assert.ok(light.rain.count > count);
  light.setWeather('clear'); assert.equal(light.rain.count, 0);
});

test('cuaca: partikel hujan memakai kolam tetap, deterministik, jatuh, dan tidak masuk rumah', () => {
  const options = { density: 1, wind: 0.5 };
  const a = createRain(), b = createRain();
  const array = a.object.geometry.attributes.position.array;
  a.update(1, [0, 0, 0], options); b.update(1, [0, 0, 0], options);
  assert.deepEqual(a.object.geometry.attributes.position.array, b.object.geometry.attributes.position.array);
  const before = array.slice();
  a.update(1.05, [0, 0, 0], options);
  assert.equal(a.object.geometry.attributes.position.array, array);
  assert.notDeepEqual(array, before);
  for (let i = 0; i < RAIN_MAX * 6; i += 6) if (array[i] > -999) assert.ok(!sheltered(array[i], array[i + 1], array[i + 2]));
});

test('petir: kilat pendek, kembali ke nol, satu sambaran pada satu waktu, jadwal bisa diulang', () => {
  assert.equal(flashLevel(FLASH_SECONDS, true), 0);
  let thunder = 0;
  const l = createLightning({ onThunder: () => thunder++ });
  assert.ok(l.trigger()); assert.ok(l.level > 0); assert.equal(l.trigger(), false);
  for (let t = 0; t < 4; t += 0.05) l.update(0.05);
  assert.equal(l.level, 0); assert.equal(thunder, 1);
  const run = () => { const s = createLightning({ seed: 9 }); s.auto = true; const hits = []; let prev = 0; for (let i = 0; i < 1200; i++) { const v = s.update(0.05); if (v > 0 && prev === 0) hits.push(i); prev = v; } return hits; };
  const hits = run();
  assert.deepEqual(hits, run());
  assert.ok(hits.length > 1);
  for (let i = 1; i < hits.length; i++) assert.ok((hits[i] - hits[i - 1]) * 0.05 >= 4.9);
});

test('petir: cahaya kembali persis, eksposur tidak berubah', () => {
  const { light, engine } = setup();
  light.applyPreset('petir'); light.set('autoLightning', false);
  const base = [light.sun.intensity, light.hemi.intensity, light.sun.color.getHex(), engine.renderer.toneMappingExposure];
  assert.ok(light.trigger()); light.update(0.02);
  assert.ok(light.sun.intensity > base[0]);
  assert.equal(engine.renderer.toneMappingExposure, base[3]);
  for (let i = 0; i < 30; i++) light.update(0.05);
  assert.deepEqual([light.sun.intensity, light.hemi.intensity, light.sun.color.getHex(), engine.renderer.toneMappingExposure], base);
});

test('regresi 05A/05B: geometri, material, dan posisi tidak berubah; basah dan bersih kembali persis', () => {
  const engine = fakeEngine(), village = createVillage();
  const surfaces = () => { const out = []; village.group.traverse((o) => o.isMesh && o.material.userData?.pbr && out.push([o.material.name, o.material.roughness, o.material.color.getHex(), !!o.material.envMap, o.material.envMapIntensity])); return out; };
  const geometry = signature(village.group), clean = surfaces();
  const light = createLighting(engine, village);
  light.applyPreset('petir');
  assert.notDeepEqual(surfaces().map((s) => s[1]), clean.map((s) => s[1]));
  light.applyPreset('siang');
  assert.deepEqual(surfaces().map((s) => s.slice(0, 4)), clean.map((s) => s.slice(0, 4)));
  light.applyPreset('hujan');
  light.dispose();
  assert.equal(signature(village.group), geometry);
  assert.deepEqual(surfaces().map((s) => s.slice(0, 4)), clean.map((s) => s.slice(0, 4)));
});

test('cahaya: dispose membersihkan dan memulihkan lampu bawaan', () => {
  const { light, engine, village } = setup();
  light.dispose();
  assert.equal(engine.scene.children.length, 1);
  assert.equal(engine.scene.fog, null);
  assert.ok(village.lamps.every((l) => l.visible));
});

test('cahaya: sumber praktis unik dan kolam memilih yang dekat fokus', () => {
  const all = practicalSources();
  assert.equal(new Set(all.map((s) => s.id)).size, all.length);
  assert.ok(pickSources(all, [-16, 0, 20], 6).some((s) => s.id === 'warung-dalam'));
});

test('cahaya: malam tidak hitam dan lebih redup dari siang', () => {
  const day = resolve('day', 'clear'), night = resolve('night', 'clear');
  assert.ok(night.sun[1] < day.sun[1] && night.hemi[2] >= 1);
});
