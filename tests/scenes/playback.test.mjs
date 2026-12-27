import '../setup.mjs';
import test from 'node:test';
import assert from 'node:assert/strict';
import * as THREE from 'three';

const { Stage } = await import('../../src/app/Stage.js');
const { SCENES, episode } = await import('../../src/preview/scenes.js');
const { Timeline } = await import('../../src/systems/TimelineController.js');
const { CameraDirector } = await import('../../src/core/Camera.js');
const { StoryPlayer, DT } = await import('../../src/cinematic/StoryPlayer.js');

function setup() {
  const engine = {
    quality: 'low', scene: new THREE.Scene(), camera: new THREE.PerspectiveCamera(),
    bokeh: { enabled: false, uniforms: { focus: { value: 0 } } }, applyLook: () => new THREE.Group(),
  };
  const stage = new Stage(engine, SCENES, episode.characters), timeline = new Timeline(), director = new CameraDirector(engine);
  const sounds = [], said = [];
  const player = new StoryPlayer({
    stage, timeline, load: (id) => stage.load(id, { fresh: true }), frame: (dt) => director.update(dt),
    io: { cut: (s, d) => director.cut(typeof s === 'string' ? stage.world.shots[s] : s, stage.actors, d ?? 6), say: (...a) => said.push(a), sound: (n) => sounds.push(n), page() {} },
  });
  return { engine, stage, timeline, player, sounds };
}
const round = (v) => Math.round(v * 1e4) / 1e4;
function snapshot({ engine, stage }) {
  const out = [...engine.camera.position.toArray(), engine.camera.fov];
  for (const a of Object.values(stage.actors)) {
    a.ch.object.updateMatrixWorld(true);
    a.ch.object.traverse((o) => { if (o.isGroup) out.push(...o.matrixWorld.elements); });
    if (a.ch.face.irisMat) out.push(...a.ch.face.irisMat.color.toArray());
  }
  stage.world.group.traverse((o) => { if (o.isLight) out.push(o.intensity); });
  return out.map(round);
}
const ev = (id) => [episode.timeline.find((e) => e.id === id)];
const run = (s, seconds) => { for (let i = Math.round(seconds / DT); i > 0; i--) s.player.tick(); };

test('dua putaran dan seek menghasilkan keadaan yang sama (EV-07)', () => {
  const a = setup(); a.player.play(ev('EV-07')); run(a, 36);
  const first = snapshot(a);
  a.player.replay(); run(a, 36);
  assert.deepEqual(snapshot(a), first, 'ulang');
  a.player.seek(36);
  assert.deepEqual(snapshot(a), first, 'seek maju/mundur');
  const b = setup(); b.player.play(ev('EV-07'));
  for (let i = 0; i < 36 * 60; i++) b.player.update(1 / 60); // frame rate lain
  b.player.seek(36);
  assert.deepEqual(snapshot(b), first, 'frame rate lain');
});

test('jeda membekukan; kecepatan tidak mengubah hasil', () => {
  const a = setup(); a.player.play(ev('EV-04')); run(a, 14);
  const at = snapshot(a);
  a.player.setPaused(true); for (let i = 0; i < 100; i++) a.player.update(0.05);
  assert.deepEqual(snapshot(a), at);
});

test('seek tidak membunyikan efek; pindah antar event; timeline.stop menghentikan pemutar', () => {
  const s = setup(); s.player.play(episode.timeline);
  const total = episode.timeline.reduce((n, e) => n + e.duration, 0);
  assert.equal(s.player.duration, total);
  s.sounds.length = 0;
  s.player.seek(total - 5);
  assert.equal(s.stage.id, 'rooftop');
  assert.equal(s.sounds.length, 0);
  s.player.seek(episode.timeline[0].duration - 0.1); run(s, 0.3);
  assert.equal(s.stage.id, 'exterior');
  s.timeline.stop();
  assert.equal(s.player.playing, false);
});

test('gerak kamera selesai tepat saat shot berakhir', async () => {
  const { shotLength } = await import('../../src/systems/StoryDirector.js');
  for (const e of episode.timeline) {
    const cuts = e.steps.filter((s) => s.shot);
    for (const s of cuts) assert.ok(shotLength(e, s) >= 0, e.id);
    const last = cuts.reduce((a, b) => (b.at > a.at ? b : a));
    assert.equal(shotLength(e, last), e.duration - last.at, e.id);
  }
  const s = setup(); s.player.play(ev('EV-00')); // dolly 0 -> 1,8 dtk
  run(s, 1.7);
  const shot = s.stage.world.shots.dolly;
  assert.ok(Math.abs(s.engine.camera.position.z - shot.to[2]) < 0.2, String(s.engine.camera.position.z));
});
