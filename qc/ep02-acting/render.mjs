// Rekam video dari acting.html (hasil aktual): node qc/ep02-acting/render.mjs [skenario|karakter|cahaya|nvu|jalan]
import fs from 'node:fs'; import os from 'node:os'; import path from 'node:path'; import { execFileSync } from 'node:child_process';
import { open, ROOT } from './serve.mjs';
const FPS = 15, OUT = path.join(ROOT, 'qc/ep02-acting/video');
const { SCENARIOS, CALM, NAMES } = await import('../../src/characters/shared/scenarios.js');
const what = new Set(process.argv.slice(2).length ? process.argv.slice(2) : ['skenario', 'karakter', 'cahaya', 'nvu', 'jalan']);
for (const d of ['skenario', 'karakter']) fs.mkdirSync(path.join(OUT, d), { recursive: true });
const { p, errors, close } = await open('manual&w=960&h=540');

/** clips: [{set, kind, id, seconds}] -> satu mp4 */
async function record(file, clips) {
  const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'akting-')); let n = 0;
  for (const { set, kind, id, seconds } of clips) {
    await p.evaluate(([s, k, i]) => { api.set(s); api.run(k, i); }, [{ who: 'all', cam: 'full', light: 'netral', fill: true, faces: true, ...set }, kind, id]);
    const frames = Math.round(seconds * FPS);
    for (let at = 0; at < frames; at += 10) {
      const shots = await p.evaluate(([count, dt]) => Array.from({ length: count }, () => { api.frame(dt / 2); api.frame(dt / 2); return api.shot('image/jpeg').split(',')[1]; }), [Math.min(10, frames - at), 1 / FPS]);
      for (const s of shots) fs.writeFileSync(path.join(tmp, `${String(n++).padStart(5, '0')}.jpg`), Buffer.from(s, 'base64'));
    }
  }
  execFileSync('ffmpeg', ['-y', '-loglevel', 'error', '-framerate', String(FPS), '-i', path.join(tmp, '%05d.jpg'), '-c:v', 'libx264', '-crf', '27', '-preset', 'slow', '-pix_fmt', 'yuv420p', '-movflags', '+faststart', file]);
  fs.rmSync(tmp, { recursive: true });
  console.log(path.relative(ROOT, file), n, 'frame');
}
const ids = Object.keys(SCENARIOS), len = (id) => SCENARIOS[id].length + CALM;
if (what.has('skenario')) for (const [i, id] of ids.entries()) if (!process.env.ONLY || process.env.ONLY.split(',').includes(id)) await record(path.join(OUT, 'skenario', `${String(i + 1).padStart(2, '0')}-${id}.mp4`), [{ kind: 'scene', id, seconds: len(id) }]);
if (what.has('karakter')) for (const who of NAMES) await record(path.join(OUT, 'karakter', `${who}.mp4`), ids.map((id) => ({ set: { who }, kind: 'scene', id, seconds: len(id) })));
const RIG = ['netral', 'hangat', 'dingin', 'horor', 'belakang', 'samping'];
if (what.has('cahaya')) await record(path.join(OUT, 'cahaya-horor.mp4'), RIG.flatMap((light) => [false, true].map((fill) => ({ set: { light, fill, cam: 'front' }, kind: 'fear', id: 'scared', seconds: 3 }))));
if (what.has('nvu')) await record(path.join(OUT, 'netral-vs-uneasy.mp4'), [{ set: { cam: 'front' }, kind: 'nvu', id: '', seconds: 10 }, { set: { cam: 'full' }, kind: 'nvu', id: '', seconds: 7 }]);
if (what.has('jalan')) await record(path.join(OUT, 'lokomosi.mp4'), ['netral|walk', 'uneasy|walk', 'nervous|walk', 'scared|walk', 'panic|panic', 'pulih|walk'].map((id) => ({ set: { faces: false }, kind: 'walk', id, seconds: id.startsWith('pulih') ? 8 : 5 })));
console.log('galat halaman:', errors); await close();
