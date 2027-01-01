// Penanda titik interaksi warung di atas adegan sungguhan: node qc/ep02-stage05e/warung-probe.mjs
import fs from 'node:fs'; import path from 'node:path';
import { open, ROOT } from '../ep02-acting/serve.mjs';
const OUT = path.join(ROOT, 'qc/ep02-stage05e'); fs.mkdirSync(OUT, { recursive: true });
const { p, errors, close } = await open('manual', 'interaction.html');
await p.evaluate(() => { api.pause(true); api.shot('warung-atas'); api.markWarung(true); });
const ok = await p.evaluate(() => ['warung.etalase', 'warung.kursi-1', 'warung.meja-kasir', 'warung.karung'].map((id) => [id, api.warungCanUse(id, true), api.warungCanUse(id, false)]));
const d = await p.evaluate(() => api.snap());
fs.writeFileSync(path.join(OUT, 'warung-markers-atas.png'), Buffer.from(d.split(',')[1], 'base64'));
console.log(JSON.stringify({ ok, errors: errors.length }));
await close();
