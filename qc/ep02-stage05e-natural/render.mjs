// Bukti visual 05E fase 6 natural gait + inertialization, empat karakter: node qc/ep02-stage05e-natural/render.mjs <foto|video> <karakter...>
import http from 'node:http';
import { readFile, writeFile, mkdir, rm } from 'node:fs/promises';
import { execFileSync } from 'node:child_process';
import { extname, join } from 'node:path';
import { chromium } from 'playwright-core';

const root = new URL('../../', import.meta.url).pathname, out = new URL('./', import.meta.url).pathname;
const types = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css' };
const server = http.createServer(async (q, r) => {
  try { const p = join(root, decodeURIComponent(q.url.split('?')[0])); const body = await readFile(p); r.writeHead(200, { 'content-type': types[extname(p)] ?? 'application/octet-stream' }); r.end(body); } catch { r.writeHead(404); r.end(); }
}).listen(0);
const browser = await chromium.launch({ executablePath: process.env.CHROMIUM, args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
const page = await browser.newPage({ viewport: { width: 900, height: 760 } });
await page.route('https://cdn.jsdelivr.net/npm/three@0.160.0/**', async (route) => route.fulfill({ contentType: 'text/javascript', body: await readFile(join(root, 'node_modules/three', new URL(route.request().url()).pathname.replace('/npm/three@0.160.0/', ''))) }));
const errors = [];
page.on('pageerror', (e) => errors.push(e.message));
page.on('console', (m) => m.type() === 'error' && errors.push(m.text()));
const open = async (who, item = 'ember') => { await page.goto(`http://127.0.0.1:${server.address().port}/pickup.html?who=${who}&item=${item}`); await page.waitForFunction(() => window.qc, null, { timeout: 200000 }); };
const save = (file, url) => writeFile(file, Buffer.from(url.split(',')[1], 'base64'));
const mode = process.argv[2] ?? 'foto';
for (const who of process.argv.slice(3)) {
  if (mode === 'foto') {
    for (const item of ['ember', 'kardus']) {
      await open(who, item);
      // kardus: cukup tiga momen dari tiga perempat; ember: semua sudut
      const views = item === 'ember' ? ['depan', 'samping', 'tigaperempat', 'penuh', 'dekat', 'kaki'] : ['tigaperempat'];
      for (const view of views) for (const m of ['ambil', 'bawa', 'taruh']) await save(join(out, `${who}-${item}-${view}-${m}.jpg`), (await page.evaluate(([m, v]) => window.qc.shot(m, v), [m, view])).png);
    }
  } else {
    await open(who);
    const dir = join(out, `_f-${who}`);
    await mkdir(dir, { recursive: true });
    await page.evaluate(() => window.qc.start('tigaperempat'));
    for (let i = 0, done = 0; i < 900 && done < 10; i++) {
      const f = await page.evaluate(() => window.qc.frame(3));
      if (f.fase === 'COMPLETE') done++;
      await save(join(dir, `${String(i).padStart(4, '0')}.jpg`), f.png);
    }
    execFileSync('ffmpeg', ['-y', '-loglevel', 'error', '-framerate', '20', '-i', join(dir, '%04d.jpg'), '-vf', 'scale=trunc(iw/2)*2:trunc(ih/2)*2', '-c:v', 'libx264', '-crf', '27', '-pix_fmt', 'yuv420p', join(out, `${who}.mp4`)]);
    await rm(dir, { recursive: true });
  }
}
console.log(errors.length ? errors.slice(0, 6) : 'tanpa error konsol');
await browser.close(); server.close();
