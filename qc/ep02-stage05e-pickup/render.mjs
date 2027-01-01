// Bukti visual 05E fase 6 langkah 2: node qc/ep02-stage05e-pickup/render.mjs [foto|video]
// Video dirender langkah tetap (bukan rekam layar), 20 fps dari simulasi 60 fps.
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
await page.goto(`http://127.0.0.1:${server.address().port}/pickup.html`);
await page.waitForFunction(() => window.qc, null, { timeout: 200000 });
const save = (file, url) => writeFile(file, Buffer.from(url.split(',')[1], 'base64'));
const mode = process.argv[2] ?? 'foto';
if (mode === 'foto') {
  const shots = [];
  for (const view of ['depan', 'samping', 'tigaperempat', 'badan']) shots.push([view, 'ambil']);
  for (const m of ['angkat', 'bawa', 'taruh', 'selesai']) shots.push(['tigaperempat', m]);
  shots.push(['dekat', 'ambil'], ['dekat', 'lepas'], ['samping', 'taruh'], ['badan', 'bawa']);
  for (const [view, m] of shots) await save(join(out, `${view}-${m}.jpg`), (await page.evaluate(([m, v]) => window.qc.shot(m, v), [m, view])).png);
  for (const view of ['depan', 'samping']) await save(join(out, `debug-${view}-ambil.jpg`), (await page.evaluate(([v]) => window.qc.shot('ambil', v, true), [view])).png);
} else {
  for (const view of process.argv.slice(3)) {
    const dir = join(out, `_f-${view}`);
    await mkdir(dir, { recursive: true });
    await page.evaluate((v) => window.qc.start(v), view);
    for (let i = 0, done = 0; i < 900 && done < 10; i++) {
      const f = await page.evaluate(() => window.qc.frame(3));
      if (f.fase === 'COMPLETE') done++;
      await save(join(dir, `${String(i).padStart(4, '0')}.jpg`), f.png);
    }
    execFileSync('ffmpeg', ['-y', '-loglevel', 'error', '-framerate', '20', '-i', join(dir, '%04d.jpg'), '-vf', 'scale=trunc(iw/2)*2:trunc(ih/2)*2', '-c:v', 'libx264', '-crf', '26', '-pix_fmt', 'yuv420p', join(out, `${view}.mp4`)]);
    await rm(dir, { recursive: true });
  }
}
console.log(errors.length ? errors.slice(0, 6) : 'tanpa error konsol');
await browser.close(); server.close();
