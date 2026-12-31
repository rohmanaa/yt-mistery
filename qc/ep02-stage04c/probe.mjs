// Probe satu bidikan: node qc/ep02-stage04c/probe.mjs <who> <emo> <level> <mode> <cam> <out>
import fs from 'node:fs';
import { open } from '../ep02-acting/serve.mjs';
const [who = 'ari', emo = 'anger', level = '7', mode = 'expressive', cam = 'face', out = '/tmp/probe.jpg'] = process.argv.slice(2);
const { p, errors, close } = await open('manual&w=960&h=540');
await p.evaluate(([w, c]) => {
  document.getElementById('who').value = w;
  document.getElementById('cam').value = c;
  document.getElementById('faces').checked = false;
  api.run('feel', 'neutral');           // memuat ulang karakter sesuai pilihan
}, [who, cam]);
await p.evaluate(([e, l, m]) => {
  const set = (id, v) => { const el = document.getElementById(id); if (el.type === 'checkbox') el.checked = v; else el.value = v; el.dispatchEvent(new Event('change')); };
  set('vlbl', false); set('vmode', m); set('vlvl', l); set('vemo', e);
}, [emo, level, mode]);
await p.evaluate(() => { for (let i = 0; i < 90; i++) api.frame(1 / 30); });
const data = await p.evaluate(() => api.shot('image/jpeg').split(',')[1]);
fs.writeFileSync(out, Buffer.from(data, 'base64'));
console.log('saved', out, 'cast', await p.evaluate(() => api.cast.length), 'errors:', JSON.stringify(errors));
await close();
