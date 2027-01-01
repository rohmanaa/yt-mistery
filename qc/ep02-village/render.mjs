// Render pratinjau desa: node qc/ep02-village/render.mjs [scene:kamera ...]
// Butuh devDependencies (three, playwright-core) dan Chromium (CHROMIUM=path).
import http from 'node:http';
import { readFile } from 'node:fs/promises';
import { extname, join } from 'node:path';
import { chromium } from 'playwright-core';

const root = new URL('../../', import.meta.url).pathname, out = process.env.OUT ? `${process.env.OUT}/` : new URL('./', import.meta.url).pathname;
const types = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json' };
const server = http.createServer(async (q, r) => {
  try { const p = join(root, decodeURIComponent(q.url.split('?')[0])); const body = await readFile(p); r.writeHead(200, { 'content-type': types[extname(p)] ?? 'application/octet-stream' }); r.end(body); } catch { r.writeHead(404); r.end(); }
}).listen(0);
const DEFAULT = [
  'desaSiang:atas', 'desaSiang:isometrik', 'desaSiang:jalan', 'desaSiang:warung-bu-sari', 'desaSiang:rumah-ari', 'desaSiang:permukiman',
  'desaSoreTerang:pos-ronda', 'desaSiang:sawah-kebun', 'desaSiang:hutan-desa', 'desaSiang:sungai-air-terjun', 'desaSoreTerang:rumah-terbengkalai',
  'desaSiang:gerbang-desa', 'desaSiang:pusat-desa', 'desaSiang:jalan desa', 'desaSore:warung-bu-sari', 'desaSore:jalan', 'desaMalam:isometrik', 'desaMalam:rumah-ari', 'desaMalam:warung-bu-sari', 'desaMisteri:punden',
  'desaSiang:rumah-03-depan', 'desaSiang:rumah-03-samping', 'desaSiang:rumah-03-belakang', 'desaSiang:rumah-ari-interior', 'desaSiang:warung-interior', 'desaSiang:jembatan-kayu', 'desaRusak:jalan',
];
const wanted = process.argv.slice(2).length ? process.argv.slice(2) : DEFAULT;
const browser = await chromium.launch({ executablePath: process.env.CHROMIUM, args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
const page = await browser.newPage({ viewport: { width: 1280, height: 900 } });
await page.route('https://cdn.jsdelivr.net/npm/three@0.160.0/**', async (route) => {
  const path = new URL(route.request().url()).pathname.replace('/npm/three@0.160.0/', '');
  route.fulfill({ contentType: 'text/javascript', body: await readFile(join(root, 'node_modules/three', path)) });
});
const errors = [];
page.on('pageerror', (e) => errors.push(e.message));
page.on('console', (m) => m.type() === 'error' && errors.push(m.text()));
await page.goto(`http://127.0.0.1:${server.address().port}/ep02.html`);
await page.waitForFunction(() => window.ep02, null, { timeout: 180000 });
let loaded = '';
if (wanted[0] === '--frames') {
  const { writeFile } = await import('node:fs/promises');
  const frames = JSON.parse(await readFile(wanted[1], 'utf8'));
  for (const [i, f] of frames.entries()) {
    const png = await page.evaluate(([f, reload]) => {
      window.requestAnimationFrame = () => 0;
      if (reload) window.ep02.load(f.scene);
      const e = window.ep02.engine;
      e.camera.position.set(...f.from); e.camera.fov = 52; e.camera.updateProjectionMatrix(); e.camera.lookAt(...f.look);
      window.ep02.render();
      return e.renderer.domElement.toDataURL('image/jpeg', 0.9);
    }, [f, loaded !== f.scene]);
    loaded = f.scene;
    await writeFile(`/tmp/ep02-frame-${String(i).padStart(4, '0')}.jpg`, Buffer.from(png.split(',')[1], 'base64'));
  }
  wanted.length = 0;
}
for (const item of wanted) {
  const [scene, shot] = item.split(':');
  const data = await page.evaluate(([scene, shot, reload]) => {
    window.requestAnimationFrame = () => 0; // hentikan loop; render hanya saat diminta
    if (reload) window.ep02.load(scene, shot); else window.ep02.shot(shot);
    window.ep02.render();
    const e = window.ep02.engine, i = e.renderer.info;
    return { png: e.renderer.domElement.toDataURL('image/jpeg', 0.9), geometries: i.memory.geometries };
  }, [scene, shot, loaded !== scene]);
  loaded = scene;
  const name = `${scene}-${shot.replaceAll(' ', '-')}.jpg`;
  await (await import('node:fs/promises')).writeFile(out + name, Buffer.from(data.png.split(',')[1], 'base64'));
  console.log(name);
}
console.log(errors.length ? errors.slice(0, 8) : 'tanpa error konsol');
await browser.close(); server.close();
