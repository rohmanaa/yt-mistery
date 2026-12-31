// Ukur beban render desa: node qc/ep02-village/perf.mjs  (CHROMIUM=path)
// Catatan: waktu dari SwiftShader (CPU) hanya untuk perbandingan relatif, bukan FPS perangkat.
import http from 'node:http';
import { readFile } from 'node:fs/promises';
import { extname, join } from 'node:path';
import { chromium } from 'playwright-core';

const root = new URL('../../', import.meta.url).pathname;
const types = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css' };
const server = http.createServer(async (q, r) => {
  try { const p = join(root, decodeURIComponent(q.url.split('?')[0])); const body = await readFile(p); r.writeHead(200, { 'content-type': types[extname(p)] ?? 'application/octet-stream' }); r.end(body); } catch { r.writeHead(404); r.end(); }
}).listen(0);
const browser = await chromium.launch({ executablePath: process.env.CHROMIUM, args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
const page = await browser.newPage({ viewport: { width: 1280, height: 900 } });
await page.route('https://cdn.jsdelivr.net/npm/three@0.160.0/**', async (route) => {
  const path = new URL(route.request().url()).pathname.replace('/npm/three@0.160.0/', '');
  route.fulfill({ contentType: 'text/javascript', body: await readFile(join(root, 'node_modules/three', path)) });
});
await page.goto(`http://127.0.0.1:${server.address().port}/ep02.html`);
await page.waitForFunction(() => window.ep02, null, { timeout: 180000 });
for (const shot of ['isometrik', 'jalan', 'pusat-desa', 'hutan-desa']) {
  console.log(shot, await page.evaluate((shot) => {
    window.requestAnimationFrame = () => 0;
    window.ep02.load('desaSiang', shot);
    const { renderer } = window.ep02.engine, gl = renderer.getContext(), px = new Uint8Array(4), times = [];
    renderer.info.autoReset = false;
    for (let i = 0; i < 6; i++) {
      renderer.info.reset();
      const t = performance.now(); window.ep02.render(); gl.readPixels(0, 0, 1, 1, gl.RGBA, gl.UNSIGNED_BYTE, px); times.push(performance.now() - t);
    }
    times.sort((a, b) => a - b);
    return JSON.stringify({ calls: renderer.info.render.calls, segitiga: renderer.info.render.triangles, msMedian: Math.round(times[3]) });
  }, shot));
}
await browser.close(); server.close();
