// Video Ari masuk lewat pintu depan yang terbuka, dari interaction.html sungguhan: node qc/ep02-stage05e/walk-video.mjs
// Render village ~16 s per frame di SwiftShader: klip singkat. Frame disimpan dulu, lalu dienkode dengan ffmpeg.
// Kanvas bisa lebih besar dari w/h di URL (1264x711), dan libx264 butuh dimensi genap: dipaksa lewat scale.
import fs from 'node:fs'; import path from 'node:path'; import { execFileSync } from 'node:child_process';
import { open, ROOT } from '../ep02-acting/serve.mjs';
const OUT = path.join(ROOT, 'qc/ep02-stage05e/video');
const FRAMES_DIR = path.join(ROOT, 'qc/ep02-stage05e/walk-frames');
fs.mkdirSync(OUT, { recursive: true }); fs.rmSync(FRAMES_DIR, { recursive: true, force: true }); fs.mkdirSync(FRAMES_DIR, { recursive: true });
const FPS = 3, FRAMES = 8, STEP = 0.35;
const { p, errors, close } = await open('manual&w=320&h=180', 'interaction.html');
await p.evaluate(() => { api.pause(true); api.act('open'); api.advance(3); api.shot('pintu-luar'); api.spawnWalker('ari'); });
const pts = await p.evaluate(() => api.points());
await p.evaluate(([x, z]) => api.walkTo({ x, z }), [pts.interior[0], pts.interior[2]]);
const trail = [];
for (let i = 0; i < FRAMES; i++) {
  trail.push(await p.evaluate((dt) => { api.stepWalk(dt); return api.walkerPos(); }, STEP));
  const d = await p.evaluate(() => api.snap());
  fs.writeFileSync(path.join(FRAMES_DIR, `f${String(i).padStart(3, '0')}.png`), Buffer.from(d.split(',')[1], 'base64'));
  console.log('frame', i, JSON.stringify(trail[trail.length - 1]));
}
await close();
const file = path.join(OUT, 'walk-ari-pintu-depan.mp4');
execFileSync('ffmpeg', ['-y', '-loglevel', 'error', '-framerate', String(FPS), '-start_number', '0', '-i', path.join(FRAMES_DIR, 'f%03d.png'), '-vf', 'scale=trunc(iw/2)*2:trunc(ih/2)*2', '-c:v', 'libx264', '-pix_fmt', 'yuv420p', '-movflags', '+faststart', file], { stdio: 'inherit' });
console.log(path.relative(ROOT, file), 'bytes', fs.statSync(file).size, 'errors', errors.length);
