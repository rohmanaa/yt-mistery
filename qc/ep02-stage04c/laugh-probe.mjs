// Bidikan tawa berurutan: node qc/ep02-stage04c/laugh-probe.mjs <who> <kamera> <prefix>
import fs from 'node:fs';
import { open } from '../ep02-acting/serve.mjs';
const [who = 'lina', cam = 'face', prefix = '/tmp/laugh'] = process.argv.slice(2);
const { p, errors, close } = await open('manual&w=960&h=540');
await p.evaluate(([w, c]) => {
  document.getElementById('who').value = w; document.getElementById('cam').value = c;
  document.getElementById('faces').checked = false; document.getElementById('vlbl').checked = false;
  api.run('grin', 'laughing');
}, [who, cam]);
const frames = [0.6, 0.8, 1.0, 1.2];
let t = 0;
for (const at of frames) {
  await p.evaluate((dt) => { for (let i = 0; i < Math.round(dt * 30); i++) api.frame(1 / 30); }, at - t); t = at;
  const data = await p.evaluate(() => api.shot('image/jpeg').split(',')[1]);
  const file = `${prefix}-${who}-${String(at).replace('.', '')}.jpg`;
  fs.writeFileSync(file, Buffer.from(data, 'base64')); console.log('saved', file);
}
console.log('errors:', JSON.stringify(errors));
await close();
