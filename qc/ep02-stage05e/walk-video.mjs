// Video Ari masuk lewat pintu depan yang terbuka, dari interaction.html sungguhan: node qc/ep02-stage05e/walk-video.mjs
import fs from 'node:fs'; import os from 'node:os'; import path from 'node:path'; import { execFileSync } from 'node:child_process';
import { open, ROOT } from '../ep02-acting/serve.mjs';
const OUT = path.join(ROOT, 'qc/ep02-stage05e/video'); fs.mkdirSync(OUT, { recursive: true });
const FPS = 3, FRAMES = 8; // render village ~16 s per frame di SwiftShader: klip singkat, bukan animasi halus
const { p, errors, close } = await open('manual&w=320&h=180', 'interaction.html');
await p.evaluate(() => { api.pause(true); api.act('open'); api.advance(3); api.shot('pintu-luar'); api.spawnWalker('ari'); });
const pts = await p.evaluate(() => api.points());
await p.evaluate(([x, z]) => api.walkTo({ x, z }), [pts.interior[0], pts.interior[2]]);
const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'walk-')); const trail = [];
for (let i = 0; i < FRAMES; i++) {
  const st = await p.evaluate((dt) => { api.stepWalk(dt); return api.walkerPos(); }, 0.35);
  trail.push(st);
  const d = await p.evaluate(() => api.snap());
  fs.writeFileSync(path.join(tmp, `${String(i).padStart(4, '0')}.png`), Buffer.from(d.split(',')[1], 'base64'));
}
const file = path.join(OUT, 'walk-ari-pintu-depan.mp4');
console.log('frames written', fs.readdirSync(tmp).length);
execFileSync('ffmpeg', ['-y', '-loglevel', 'error', '-framerate', String(FPS), '-i', path.join(tmp, '%04d.png'), '-c:v', 'libx264', '-crf', '30', '-preset', 'veryfast', '-pix_fmt', 'yuv420p', '-movflags', '+faststart', file]);
fs.rmSync(tmp, { recursive: true });

const last = trail[trail.length - 1];
console.log(path.relative(ROOT, file), 'frames', FRAMES, 'end', JSON.stringify(last), 'errors', errors.length);
fs.writeFileSync(path.join(OUT, 'walk-ari-trail.json'), JSON.stringify(trail.map((t) => [+t.x.toFixed(3), +t.z.toFixed(3), t.blocked]), null, 0));
await close();
