// Video pratinjau (gerbang -> alun-alun -> warung -> rumah Ari, siang lalu malam): node qc/ep02-village/video.mjs
// Memakai render.mjs --frames lalu ffmpeg (FFMPEG=path).
import { writeFileSync } from 'node:fs';
import { execFileSync } from 'node:child_process';

const out = new URL('./', import.meta.url).pathname;
const KEYS = [[[0, 2.0, 63], [0, 1.6, 45]], [[0, 1.6, 49], [0, 1.2, 25]], [[-3, 2.2, 36], [-12, 0.8, 21]], [[-7, 2.4, 28], [-16, 0.6, 20]], [[9, 4, 27], [0, 1.5, 6]], [[4, 2.6, 12], [0, 1.8, 0]]];
const lerp = (a, b, t) => a.map((v, i) => +(v + (b[i] - v) * t).toFixed(3));
const frames = [];
for (const scene of ['desaSiang', 'desaMalam']) for (let s = 0; s < KEYS.length - 1; s++) for (let f = 0; f < 24; f++) {
  const t = f / 24, k = t * t * (3 - 2 * t);
  frames.push({ scene, from: lerp(KEYS[s][0], KEYS[s + 1][0], k), look: lerp(KEYS[s][1], KEYS[s + 1][1], k) });
}
writeFileSync('/tmp/ep02-frames.json', JSON.stringify(frames));
execFileSync('node', [out + 'render.mjs', '--frames', '/tmp/ep02-frames.json'], { stdio: 'inherit' });
execFileSync(process.env.FFMPEG ?? 'ffmpeg', ['-y', '-framerate', '12', '-i', '/tmp/ep02-frame-%04d.jpg', '-vf', 'scale=960:540', '-c:v', 'libx264', '-pix_fmt', 'yuv420p', '-crf', '26', out + 'walkthrough.mp4'], { stdio: 'ignore' });
