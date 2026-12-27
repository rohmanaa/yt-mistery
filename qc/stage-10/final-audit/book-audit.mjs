// Audit oklusi buku merah: semua kejadian, kamera asli (CameraDirector), sinar kamera → mata, hidung, mulut Lina.
// Jalankan dari akar repo: node --import ./tests/register.mjs qc/stage-10/final-audit/book-audit.mjs
import '../../../tests/setup.mjs';
const THREE = await import('three');
const { episode, SCENES } = await import('../../../src/preview/scenes.js');
const { playEvent } = await import('../../../src/systems/StoryDirector.js');
const { Stage } = await import('../../../src/app/Stage.js');
const { Timeline } = await import('../../../src/systems/TimelineController.js');
const { CameraDirector } = await import('../../../src/core/Camera.js');

const DT = 1 / 30, POINTS = { mata: [[-0.55, 1.25], [0.55, 1.25]], hidung: [[0, 0.85]], mulut: [[0, 0.5]] };
for (const event of episode.timeline) {
  const scene = new THREE.Scene(), camera = new THREE.PerspectiveCamera(45, 16 / 9, 0.1, 500);
  const engine = { scene, camera, quality: 'high', fog: null, bokeh: { enabled: false, uniforms: { focus: { value: 0 } } }, applyLook: () => new THREE.Group() };
  const stage = new Stage(engine, SCENES, episode.characters), timeline = new Timeline(), director = new CameraDirector(engine);
  stage.load(event.scene);
  let speaking = 0;
  const io = { cut: (s) => director.cut(typeof s === 'string' ? stage.world.shots[s] : s, stage.actors, 6),
    say: (who) => { speaking = who === 'lina' ? 3 : 0; }, sound: () => {} };
  playEvent(event, { stage, timeline, io });
  const lina = stage.actors.lina, book = lina.ch.props.book, head = lina.ch.head, ray = new THREE.Raycaster();
  const hits = { mata: [], hidung: [], mulut: [] }, talk = [];
  let faceFrames = 0;
  for (let i = 1; i <= event.duration / DT; i++) {
    const t = i * DT;
    timeline.update(DT); stage.update(DT, t); director.update(DT); speaking -= DT;
    if (i % 3 || !lina.ch.object.visible) continue;
    scene.updateMatrixWorld(true); lina.ch.object.updateMatrixWorld(true); camera.updateMatrixWorld(true);
    const center = head.localToWorld(new THREE.Vector3(0, 1, 0)), front = head.localToWorld(new THREE.Vector3(0, 1, 1)).sub(center).normalize();
    const toCam = camera.position.clone().sub(center).normalize(), ndc = center.clone().project(camera);
    if (front.dot(toCam) < 0.25 || Math.abs(ndc.x) > 1 || Math.abs(ndc.y) > 1 || ndc.z > 1) continue; // wajah tidak tampak
    faceFrames++;
    for (const [part, points] of Object.entries(POINTS)) {
      const covered = points.some(([x, y]) => {
        const dir = head.localToWorld(new THREE.Vector3(x, y, 1.25)).sub(camera.position), far = dir.length();
        ray.set(camera.position, dir.normalize()); ray.far = far;
        return ray.intersectObject(book, true).length > 0;
      });
      if (covered) { hits[part].push(t); if (part === 'mulut' && speaking > 0) talk.push(t); }
    }
  }
  const spans = (list) => list.reduce((out, t) => { const last = out.at(-1); if (last && t - last[1] < 0.35) last[1] = t; else out.push([t, t]); return out; }, [])
    .map(([a, b]) => `${a.toFixed(1)}–${b.toFixed(1)}`).join(', ') || '-';
  console.log(`${event.id} wajah tampak ${(faceFrames * DT * 3).toFixed(1)} dtk | mata: ${spans(hits.mata)} | hidung: ${spans(hits.hidung)} | mulut: ${spans(hits.mulut)} | saat Lina bicara: ${spans(talk)}`);
}
