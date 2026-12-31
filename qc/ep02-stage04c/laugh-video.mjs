// Video tawa per karakter dari acting.html sungguhan: node qc/ep02-stage04c/laugh-video.mjs <who>
import fs from 'node:fs'; import os from 'node:os'; import path from 'node:path'; import { execFileSync } from 'node:child_process';
import { open, ROOT } from '../ep02-acting/serve.mjs';
const who = process.argv[2] ?? 'ari', FPS = 15, SEC = 3;
const OUT = path.join(ROOT, 'qc/ep02-stage04c/video'); fs.mkdirSync(OUT, { recursive: true });
const { p, errors, close } = await open('manual&w=640&h=360');
await p.evaluate((w) => { document.getElementById('who').value = w; document.getElementById('cam').value = 'front'; document.getElementById('faces').checked = false; document.getElementById('vlbl').checked = false; api.run('grin', 'laughing'); }, who);
const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'laugh-')); let n = 0;
for (let f = 0; f < FPS * SEC; f += 5) {
  const shots = await p.evaluate(([c, dt]) => Array.from({ length: c }, () => { api.frame(dt); return api.shot('image/jpeg').split(',')[1]; }), [Math.min(5, FPS * SEC - f), 1 / FPS]);
  for (const s of shots) fs.writeFileSync(path.join(tmp, `${String(n++).padStart(5, '0')}.jpg`), Buffer.from(s, 'base64'));
}
const file = path.join(OUT, `laugh-${who}.mp4`);
execFileSync('ffmpeg', ['-y', '-loglevel', 'error', '-framerate', String(FPS), '-i', path.join(tmp, '%05d.jpg'), '-c:v', 'libx264', '-crf', '28', '-preset', 'veryfast', '-pix_fmt', 'yuv420p', '-movflags', '+faststart', file]);
fs.rmSync(tmp, { recursive: true });
console.log(path.relative(ROOT, file), n, 'frame errors:', JSON.stringify(errors));
await close();
