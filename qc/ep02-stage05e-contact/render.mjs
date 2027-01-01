// node qc/ep02-stage05e-contact/render.mjs shots | video <kamera>   (CHROMIUM=path, butuh ffmpeg untuk video)
import http from 'node:http';
import { readFile, writeFile, mkdir, rm } from 'node:fs/promises';
import { execFileSync } from 'node:child_process';
import { extname, join } from 'node:path';
import { chromium } from 'playwright-core';

const root = new URL('../../', import.meta.url).pathname, out = new URL('./', import.meta.url).pathname;
const [mode = 'shots', camera = 'tigaperempat'] = process.argv.slice(2);
const types = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css' };
const server = http.createServer(async (q, r) => {
  try { const p = join(root, decodeURIComponent(q.url.split('?')[0])); const body = await readFile(p); r.writeHead(200, { 'content-type': types[extname(p)] ?? 'application/octet-stream' }); r.end(body); } catch { r.writeHead(404); r.end(); }
}).listen(0);
const browser = await chromium.launch({ executablePath: process.env.CHROMIUM, args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
const page = await browser.newPage({ viewport: { width: mode === 'video' ? 760 : 1200, height: 900 } });
await page.route('https://cdn.jsdelivr.net/npm/three@0.160.0/**', async (route) => {
  const path = new URL(route.request().url()).pathname.replace('/npm/three@0.160.0/', '');
  route.fulfill({ contentType: 'text/javascript', body: await readFile(join(root, 'node_modules/three', path)) });
});
const errors = [];
page.on('pageerror', (e) => errors.push(e.message));
page.on('console', (m) => m.type() === 'error' && errors.push(m.text()));
await page.goto(`http://127.0.0.1:${server.address().port}/contact.html`);
await page.waitForFunction(() => window.qc, null, { timeout: 120000 });
const save = (file, r) => writeFile(file, Buffer.from(r.png.split(',')[1], 'base64'));
if (mode === 'shots') {
  for (const view of ['depan', 'samping', 'tigaperempat', 'badan']) for (const m of ['tertutup', 'mulai-buka', 'setengah', 'penuh', 'melepas']) {
    const r = await page.evaluate(([v, m]) => { window.qc.setView(v); return window.qc.shot(m); }, [view, m]);
    await save(join(out, `${view}-${m}.jpg`), r);
    console.log(view, m, `${(r.jarak * 100).toFixed(1)} cm`, `${r.sudut.toFixed(0)} deg`);
  }
  for (const view of ['depan', 'samping']) {
    await save(join(out, `debug-${view}-setengah.jpg`), await page.evaluate((v) => { window.qc.setView(v, true); return window.qc.shot('setengah'); }, view));
  }
} else {
  const tmp = join(out, `_frames-${camera}`);
  await mkdir(tmp, { recursive: true });
  await page.evaluate((v) => { window.qc.setView(v); window.qc.start(); }, camera);
  for (let i = 0; i < 200; i++) await save(join(tmp, `${String(i).padStart(4, '0')}.jpg`), await page.evaluate(() => window.qc.frame(2)));
  execFileSync('ffmpeg', ['-y', '-loglevel', 'error', '-framerate', '30', '-i', join(tmp, '%04d.jpg'), '-vf', 'pad=ceil(iw/2)*2:ceil(ih/2)*2', '-c:v', 'libx264', '-pix_fmt', 'yuv420p', '-crf', '24', join(out, `${camera}.mp4`)]);
  await rm(tmp, { recursive: true });
  console.log('video', camera);
}
console.log(errors.length ? errors.slice(0, 5) : 'tanpa error konsol');
await browser.close(); server.close();
