// Pintu basement tertutup dan terbuka dari dalam rumah: node qc/ep02-stage05e/basement-probe.mjs
import fs from 'node:fs'; import path from 'node:path';
import { open, ROOT } from '../ep02-acting/serve.mjs';
const OUT = path.join(ROOT, 'qc/ep02-stage05e'); fs.mkdirSync(OUT, { recursive: true });
const { p, errors, close } = await open('manual', 'interaction.html');
const snap = async (f) => { const d = await p.evaluate(() => api.snap()); fs.writeFileSync(path.join(OUT, f), Buffer.from(d.split(',')[1], 'base64')); };
await p.evaluate(() => { api.pause(true); api.act('basement-close'); api.shot('basement'); api.advance(3); });
await snap('05-basement-tertutup.png');
await p.evaluate(() => { api.act('basement-open'); api.advance(3); });
await snap('06-basement-terbuka.png');
const st = await p.evaluate(() => api.state());
console.log(JSON.stringify({ basementAfterOpen: st, errors: errors.length }));
await close();
