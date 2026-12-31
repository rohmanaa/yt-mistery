// Pratinjau cahaya EP02: node qc/ep02-lighting/render.mjs [nama...]  (CHROMIUM=path bila perlu)
import http from 'node:http';
import { readFile, writeFile } from 'node:fs/promises';
import { extname, join } from 'node:path';
import { chromium } from 'playwright-core';

const root = new URL('../../', import.meta.url).pathname;
const out = new URL('./', import.meta.url).pathname;
const types = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css' };
const server = http.createServer(async (q, r) => {
  try { const p = join(root, decodeURIComponent(q.url.split('?')[0])); const body = await readFile(p); r.writeHead(200, { 'content-type': types[extname(p)] ?? 'application/octet-stream' }); r.end(body); } catch { r.writeHead(404); r.end(); }
}).listen(0);
const shot = (from, look, fov = 46) => ({ from, look, fov });
const WARUNG = 'warung-bu-sari', ARI = 'rumah-ari';
// [nama, preset, kamera]. Enam yang pertama memakai satu kamera yang sama.
const SHOTS = [
  ...['siang', 'sore', 'senja', 'malam', 'hujan', 'petir'].map((p, i) => [`0${i + 1}-${p}`, p, 'pusat-desa']),
  ['07-warung-siang', 'siang', WARUNG], ['08-warung-malam', 'malam', WARUNG],
  ['09-rumah-ari-siang', 'siang', ARI], ['10-rumah-ari-malam', 'malam', ARI],
  ['11-pusat-desa-dekat-malam', 'malam', shot([9, 2.6, 33], [0, 0.5, 21], 50)],
  ['12-jalan-hujan', 'hujan', 'jalan'],
  ['13-hutan-kabut', 'hujan', 'hutan-desa'],
  ['14-desa-petir-kilat', 'petir', 'isometrik'],
];
const only = process.argv.slice(2);
const browser = await chromium.launch({ executablePath: process.env.CHROMIUM, args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
const page = await browser.newPage({ viewport: { width: 1140, height: 900 } });
await page.route('https://cdn.jsdelivr.net/npm/three@0.160.0/**', async (route) => {
  const path = new URL(route.request().url()).pathname.replace('/npm/three@0.160.0/', '');
  route.fulfill({ contentType: 'text/javascript', body: await readFile(join(root, 'node_modules/three', path)) });
});
const errors = [];
page.on('pageerror', (e) => errors.push(e.message));
page.on('console', (m) => ['error', 'warning'].includes(m.type()) && !/GPU stall|GroupMarkerNotSet/.test(m.text()) && errors.push(m.text()));
await page.goto(`http://127.0.0.1:${server.address().port}/lighting.html`);
await page.waitForFunction(() => window.ep02light, null, { timeout: 280000 });
await page.evaluate(() => { window.ep02light.stop = true; });
const stats = {};
for (const [name, preset, cam] of SHOTS) {
  if (only.length && !only.some((o) => name.startsWith(o))) continue;
  const result = await page.evaluate(([name, preset, cam]) => {
    const { light, engine, shot, render } = window.ep02light;
    light.set('autoLightning', false);
    light.applyPreset(preset);
    shot(cam);
    light.update(2);
    if (name.includes('kilat')) { light.trigger(); light.update(0.01); }
    const info = engine.renderer.info;
    info.autoReset = false; info.reset();
    render();
    const out = { calls: info.render.calls, triangles: info.render.triangles };
    return { ...out, image: engine.renderer.domElement.toDataURL('image/jpeg', 0.88) };
  }, [name, preset, cam]);
  await writeFile(join(out, `${name}.jpg`), Buffer.from(result.image.split(',')[1], 'base64'));
  stats[name] = { calls: result.calls, triangles: result.triangles };
  console.log(name, result.calls, result.triangles);
}
if (!only.length) await writeFile(join(out, 'metrics.json'), JSON.stringify({ renderer: 'SwiftShader', stats, errors }, null, 2));
console.log(errors.length ? errors.slice(0, 8) : 'tanpa error konsol');
await browser.close(); server.close();
