// Preview VFX Stage 04C Fase 1: satu video per emosi, tingkat 1-7 berurutan, memakai acting.html sungguhan.
// Pemakaian: node qc/ep02-stage04c/render.mjs <emosi> [mode] [who]
import fs from 'node:fs'; import os from 'node:os'; import path from 'node:path'; import { execFileSync } from 'node:child_process';
import { open, ROOT } from '../ep02-acting/serve.mjs';
const [emo = 'anger', mode = 'expressive', who = 'ari'] = process.argv.slice(2);
const FPS = 15, SEC = 2, OUT = path.join(ROOT, 'qc/ep02-stage04c/video');
fs.mkdirSync(OUT, { recursive: true });
const { p, errors, close } = await open('manual&w=640&h=360');
const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'vfx-')); let n = 0;
await p.evaluate(([w]) => { document.getElementById('who').value = w; document.getElementById('cam').value = 'full'; document.getElementById('faces').checked = false; api.run('feel', 'neutral'); }, [who]);
for (let level = 1; level <= 7; level++) {
  await p.evaluate(([e, l, m]) => {
    const set = (id, v) => { const el = document.getElementById(id); el.value = v; el.dispatchEvent(new Event('change')); };
    set('vmode', m); set('vlvl', String(l)); set('vemo', ''); set('vemo', e);
  }, [emo, level, mode]);
  for (let f = 0; f < FPS * SEC; f += 5) {
    const shots = await p.evaluate(([count, dt]) => Array.from({ length: count }, () => { api.frame(dt); return api.shot('image/jpeg').split(',')[1]; }), [Math.min(5, FPS * SEC - f), 1 / FPS]);
    for (const s of shots) fs.writeFileSync(path.join(tmp, `${String(n++).padStart(5, '0')}.jpg`), Buffer.from(s, 'base64'));
  }
}
const file = path.join(OUT, `${who}-${emo}-${mode}.mp4`);
execFileSync('ffmpeg', ['-y', '-loglevel', 'error', '-framerate', String(FPS), '-i', path.join(tmp, '%05d.jpg'), '-c:v', 'libx264', '-crf', '28', '-preset', 'veryfast', '-pix_fmt', 'yuv420p', '-movflags', '+faststart', file]);
fs.rmSync(tmp, { recursive: true });
console.log(path.relative(ROOT, file), n, 'frame', 'errors:', JSON.stringify(errors));
await close();
