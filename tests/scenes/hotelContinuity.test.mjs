import '../setup.mjs';
import test from 'node:test';
import assert from 'node:assert/strict';
import * as THREE from 'three';
const { episode, SCENES } = await import('../../src/preview/scenes.js');
const { toRoom307, toLobby, ROOF_DROP } = await import('../../src/episodes/episode-01-hotel/environment/hotelPlan.js');

const engine = { quality: 'low' };
const world = (id, story = []) => {
  const w = SCENES[id].build(engine);
  story.forEach((s) => w.story[s]());
  w.update?.(5, 0);
  w.group.updateMatrixWorld(true);
  return w;
};
/** Benda padat pertama yang terkena sinar (kaca, hujan, dan bidang transparan diabaikan). */
const hit = (w, from, to) => {
  const dir = new THREE.Vector3(...to).sub(new THREE.Vector3(...from)), ray = new THREE.Raycaster(new THREE.Vector3(...from), dir.clone().normalize(), 0.05, dir.length());
  const solid = [];
  w.group.traverseVisible((o) => { if (o.isMesh && !o.isInstancedMesh && !o.isReflector && !o.material.transparent) solid.push(o); });
  return ray.intersectObjects(solid, false)[0];
};

test('pintu 307: satu rencana, dan lewat bukaannya terlihat geometri tetangga yang asli', () => {
  const [x, z] = toRoom307(-2, -23);
  assert.ok(Math.abs(x - -3.99) < 0.5 && Math.abs(z - 3) < 0.01, `${x} ${z}`);
  const corridor = world('corridor', ['doorOpen']);
  for (const y of [0.6, 1.5, 2.4]) {
    const h = hit(corridor, [1, y, -22.7], [-12, y, -22.7]);
    assert.ok(!h || h.distance > 4, `lorong: tertutup pada ${h?.distance} (y ${y})`);
  }
  assert.ok(corridor.group.getObjectByName('kamar-307-di-balik-pintu'));
  const room = world('room307', ['doorOpen']);
  const far = hit(room, [-2, 1.5, 2.7], [-12, 1.5, 2.7]);
  assert.ok(far && far.point.x < -8, 'kamar: di balik pintu harus sampai ke dinding seberang lorong, kena di ' + far?.point.x);
});

test('pintu utama: dari luar gedung, bukaan tembus sampai ke dalam lobi', () => {
  const ext = world('exterior', ['doorOpen']);
  for (const [x, y] of [[0, 1.8], [-0.8, 2.6], [0.8, 3.2]]) {
    const h = hit(ext, [x, y, 24], [x, y, -30]);
    assert.ok(h && h.point.z < -8, `terhalang di z=${h?.point.z} (x ${x}, y ${y})`);
  }
  assert.ok(ext.group.getObjectByName('lobi-di-dalam'));
  assert.deepEqual(toLobby(0, 16), [0, 22.3], 'pintu depan sama di kedua koordinat');
});

test('rooftop berdiri di atas gedung Rivermist sampai ke tanah', () => {
  const roof = world('rooftop');
  assert.ok(roof.group.getObjectByName('gedung-hotel'));
  for (const y of [-3, -8, -14, -20, -ROOF_DROP + 2]) for (const x of [-9, -4, 4, 9]) {
    const h = hit(roof, [x, y, 60], [x, y, -5]);
    assert.ok(h && h.point.z > 5, `fasad hilang pada x ${x}, y ${y}`);
  }
  const floor = hit(roof, [0, 3, 2], [0, -5, 2]);
  assert.ok(Math.abs(floor.point.y) < 0.1, 'lantai atap di y=0');
});

test('sambungan antar-event: posisi akhir dan posisi awal sama', () => {
  const places = (id) => Object.fromEntries(episode.timeline.find((e) => e.id === id).steps.filter((s) => s.place && s.at === 0).map((s) => [s.actor, s.place.slice(0, 2)]));
  assert.deepEqual(places('EV-02').ari, toLobby(0.6, 8));
  assert.deepEqual(places('EV-02').lina, toLobby(-0.6, 9.5));
});

test('lift: ruang di depannya adalah lobi yang sama, seberangnya pintu masuk, bukan meja resepsionis', () => {
  const lift = world('lift', ['liftOpen']);
  lift.doors[0].apply(1); lift.group.updateMatrixWorld(true);
  const lobby = world('lobby');
  // pintu dalam lobi ada di z +11,95; dilihat dari set lift ia jauh di depan bukaan (z +18,7)
  const front = hit(lift, [-5.8, 1.5, -2], [-5.8, 1.5, 40]);
  assert.ok(front && front.point.z > 17, `pintu masuk di seberang, kena di ${front?.point.z}`);
  // di lobi, dinding belakang berbukaan tepat di posisi lift
  const behind = hit(lobby, [5.8 - 1.2, 3, -9], [5.8 - 1.2, 3, -14]);
  assert.ok(behind && behind.point.z < -12, 'pintu lift lobi ada di dinding belakang');
});

test('EV-03: bayangan hanya muncul saat Lina berkata "Seakan kita sudah ditunggu"', () => {
  const event = episode.timeline.find((e) => e.id === 'EV-03');
  const line = event.steps.find((s) => s.say?.[1] === 'Seakan kita sudah ditunggu.');
  const show = event.steps.find((s) => s.world === 'liftShadowShow'), hide = event.steps.filter((s) => s.world === 'liftShadowHide').at(-1);
  assert.ok(show.at > line.at && show.at < line.at + 1 && hide.at - show.at > 2 && hide.at - show.at < 4);
});

test('pintu putih: pintu sungguhan di ujung lorong, jauh dari lift, tertutup sampai dipicu', () => {
  const light = (w) => { const found = []; w.group.traverse((o) => { if (o.isPointLight && o.color.getHex() === 0xcfe0ff) found.push(o); }); return found[0]; };
  const w = SCENES.secret404.build(engine);
  const lamp = light(w), p = new THREE.Vector3();
  w.group.updateMatrixWorld(true);
  assert.ok(lamp.getWorldPosition(p).z > 17, 'ujung lorong harus jauh di belakang lift (z=1)');
  assert.equal(lamp.intensity, 0);
  w.story.whiteGlow();
  w.update(0.5, 0.5);
  const early = lamp.intensity;
  for (let i = 0; i < 100; i++) w.update(0.1, i);
  assert.ok(early < 1 && lamp.intensity > 6, 'cahaya muncul bertahap');
});

test('"Ada cahaya putih" diucapkan sesudah pintunya mulai terbuka', () => {
  const steps = episode.timeline.find((e) => e.id === 'EV-07').steps;
  const glow = steps.find((s) => s.world === 'whiteGlow').at;
  const click = steps.find((s) => s.sfx?.[0] === 'door-handle' && s.at > 60).at;
  const line = steps.find((s) => s.say?.[1] === 'Ada cahaya putih di ujung sana.').at;
  assert.ok(click < glow && glow < line);
});

test('brosur punya asal: diambil di resepsionis, disimpan, lalu dibandingkan dengan denah 307', () => {
  const of = (id) => episode.timeline.find((e) => e.id === id).steps;
  const places = (id) => of(id).filter((s) => s.prop?.[1] === 'brochure').map((s) => s.prop[2]);
  assert.equal(places('EV-02')[0], 'hand');
  assert.ok(of('EV-02').some((s) => s.world === 'takeBrochure'));
  for (const id of ['EV-03', 'EV-04', 'EV-06', 'EV-07', 'EV-08', 'EV-09']) assert.deepEqual(places(id), ['pocket'], id);
  const open = of('EV-05').find((s) => s.prop?.[2] === 'hand').at, trace = of('EV-05').find((s) => s.trace && s.at > 100).at;
  assert.ok(open < trace, 'brosur dibandingkan dulu, baru denah ditelusuri');
});

test('pintu putih menuju tangga: mereka menaikinya sebelum kilatan putih', () => {
  const steps = episode.timeline.find((e) => e.id === 'EV-08').steps;
  const climb = steps.find((s) => s.climb).at, flash = steps.find((s) => s.page?.white).at;
  assert.ok(steps.find((s) => s.world === 'whiteOpen').at <= climb && climb + 4 < flash);
});

test('cold open: buku tamu yang disebut Lina benar-benar ada di depan kamera sisipan', () => {
  const w = SCENES.secret404.build(engine);
  const book = w.group.getObjectByName('buku-cold-open');
  assert.ok(book, 'buku cold open hilang dari adegan');
  const insert = episode.timeline.find((e) => e.id === 'EV-00').steps.find((s) => s.shot?.look?.[0] > 20);
  assert.ok(insert && Math.abs(insert.shot.look[0] - book.position.x) < 0.5);
});
