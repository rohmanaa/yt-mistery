// Pratinjau Stage 05D (sebelum/sesudah dressing): node qc/ep02-stage05d/render.mjs [awalan-nama...]  (CHROMIUM=path)
import http from 'node:http';
import { readFile, writeFile, mkdir } from 'node:fs/promises';
import { extname, join } from 'node:path';
import { chromium } from 'playwright-core';

const root = new URL('../../', import.meta.url).pathname;
const out = new URL('./', import.meta.url).pathname;
await mkdir(join(out, 'sebelum'), { recursive: true });
const types = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css' };
const server = http.createServer(async (q, r) => {
  try { const p = join(root, decodeURIComponent(q.url.split('?')[0])); const body = await readFile(p); r.writeHead(200, { 'content-type': types[extname(p)] ?? 'application/octet-stream' }); r.end(body); } catch { r.writeHead(404); r.end(); }
}).listen(0);
const cam = (from, look, fov = 46) => ({ from, look, fov });
// [nama, adegan, kamera pratinjau | {from, look, fov}]
const SHOTS = [
  ['01-desa-keseluruhan', 'desaSiang', 'isometrik'],
  ['02-pusat-desa', 'desaSiang', cam([10.5, 4.2, 31], [-1, -0.6, 21], 52)],
  ['03-warung-bu-sari', 'desaSiang', 'warung-bu-sari'],
  ['04-rumah-ari', 'desaSiang', 'rumah-ari'],
  ['05-jalan-permukiman', 'desaSiang', cam([-19, 4.5, 14], [-31, -1.5, 25], 54)],
  ['06-pos-ronda', 'desaSoreTerang', 'pos-ronda'],
  ['07-sawah', 'desaSiang', 'sawah-kebun'],
  ['08-tepi-sungai', 'desaSiang', cam([34, 3.4, 33], [44, -2.8, 18], 50)],
  ['09-jalur-hutan', 'desaSiang', cam([-12.6, 0.4, -26], [-9, -1.8, -42], 58)],
  ['10-sinematik-jalan', 'desaSore', 'jalan'],
  ['11-malam', 'desaMalam', 'isometrik'],
  ['13-halaman-dekat', 'desaSiang', cam([-19.5, 2.2, 14], [-30, -1.6, 7], 52)],
  ['14-warung-belakang', 'desaSiang', cam([-25, 3.2, 14.5], [-19, -1.6, 20], 52)],
];
const only = process.argv.slice(2);
const browser = await chromium.launch({ executablePath: process.env.CHROMIUM, args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
const errors = [], stats = {};
async function open(dressed) {
  const page = await browser.newPage({ viewport: { width: 1280, height: 900 } });
  await page.route('https://cdn.jsdelivr.net/npm/three@0.160.0/**', async (route) => {
    const path = new URL(route.request().url()).pathname.replace('/npm/three@0.160.0/', '');
    route.fulfill({ contentType: 'text/javascript', body: await readFile(join(root, 'node_modules/three', path)) });
  });
  if (!dressed) await page.route('**/environment/village.js', async (route) => {
    const body = (await readFile(join(root, 'src/episodes/episode-02-village/environment/village.js'), 'utf8')).replace('dressing = true', 'dressing = false');
    route.fulfill({ contentType: 'text/javascript', body });
  });
  page.on('pageerror', (e) => errors.push(e.message));
  page.on('console', (m) => m.type() === 'error' && errors.push(m.text()));
  await page.goto(`http://127.0.0.1:${server.address().port}/ep02.html`);
  await page.waitForFunction(() => window.ep02, null, { timeout: 180000 });
  return page;
}
for (const dressed of [false, true]) {
  const page = await open(dressed);
  let loaded = '';
  for (const [name, scene, shot] of SHOTS) {
    if (only.length && !only.some((o) => name.startsWith(o))) continue;
    const r = await page.evaluate(([scene, shot, reload]) => {
      window.requestAnimationFrame = () => 0;
      const id = typeof shot === 'string' ? shot : undefined;
      if (reload) window.ep02.load(scene, id); else if (id) window.ep02.shot(id);
      const { engine } = window.ep02;
      if (!id) { const c = engine.camera; c.position.set(...shot.from); c.fov = shot.fov; c.updateProjectionMatrix(); c.lookAt(...shot.look); }
      engine.renderer.info.autoReset = false; engine.renderer.info.reset();
      window.ep02.render();
      const info = engine.renderer.info;
      return { png: engine.renderer.domElement.toDataURL('image/jpeg', 0.88), calls: info.render.calls, triangles: info.render.triangles, geometries: info.memory.geometries, textures: info.memory.textures };
    }, [scene, shot, loaded !== scene]);
    loaded = scene;
    const { png, ...s } = r;
    (stats[name] ??= {})[dressed ? 'sesudah' : 'sebelum'] = s;
    await writeFile(join(out, dressed ? '' : 'sebelum', `${name}.jpg`), Buffer.from(png.split(',')[1], 'base64'));
    console.log(dressed ? 'sesudah' : 'sebelum', name, JSON.stringify(s));
  }
  // 12: papan pustaka prop
  if (dressed && (!only.length || only.includes('12'))) {
    const png = await page.evaluate(async () => {
      const THREE = await import('three');
      const base = '/src/episodes/episode-02-village/environment/';
      const { DRESSING_REGISTRY, footprint } = await import(base + 'dressing/props.js');
      const { kit } = await import(base + 'assets.js');
      const { materials, weather, setReflections } = await import(base + 'materials.js');
      const { Builder, rng } = await import('/src/core/AssetManager.js');
      window.ep02.load('desaSiang', 'atas');
      const e = window.ep02.engine, b = new Builder(), names = Object.keys(DRESSING_REGISTRY), cols = 6, gx = 3, gz = 3.4, rand = rng(3);
      names.forEach((n, i) => {
        const x = (i % cols) * gx, z = Math.floor(i / cols) * gz, f = footprint(n), s = Math.min(1, 2.2 / Math.max(f.x1 - f.x0, f.y1 - f.y0));
        b.box(materials().stone, 2.7, 0.2, 2.6, x, 299.9, z);
        const k = kit(b, x - (f.x0 + f.x1) / 2 * s, 300, z, 0);
        DRESSING_REGISTRY[n].build(s === 1 ? k : { box: (m, w, h, d, a, c, q, t) => k.box(m, w * s, h * s, d * s, a * s, c * s, q * s, t), sign: k.sign }, 1, rand, ['SAWAH >', '< KEBUN']);
      });
      e.scene.traverse((o) => { if (o.isMesh) o.visible = false; });
      e.scene.add(weather(b.build())); setReflections(0); e.scene.fog = null;
      const rows = Math.ceil(names.length / cols), cx = (cols - 1) * gx / 2, cz = (rows - 1) * gz / 2;
      e.camera.position.set(cx, 312, cz + 14); e.camera.fov = 44; e.camera.updateProjectionMatrix(); e.camera.lookAt(cx, 300, cz + 2);
      window.ep02.render();
      const src = e.renderer.domElement, c = document.createElement('canvas'); c.width = src.width; c.height = src.height;
      const g = c.getContext('2d'); g.drawImage(src, 0, 0); g.font = `${Math.round(src.width / 75)}px monospace`; g.textAlign = 'center';
      names.forEach((n, i) => {
        const p = new THREE.Vector3((i % cols) * gx, 300, Math.floor(i / cols) * gz + 1.35).project(e.camera), x = (p.x + 1) / 2 * src.width, y = (1 - p.y) / 2 * src.height + 8;
        const label = `${n}${DRESSING_REGISTRY[n].source === 'baru' ? ' *' : ''}`;
        g.fillStyle = '#000c'; g.fillRect(x - label.length * src.width / 260, y - src.width / 85, label.length * src.width / 130, src.width / 60);
        g.fillStyle = '#fff'; g.fillText(label, x, y);
      });
      return c.toDataURL('image/jpeg', 0.9);
    });
    await writeFile(join(out, '12-pustaka-prop.jpg'), Buffer.from(png.split(',')[1], 'base64'));
  }
  await page.close();
}
if (!only.length) await writeFile(join(out, 'metrics.json'), JSON.stringify({ renderer: 'SwiftShader (bukan FPS perangkat)', errors, stats }, null, 2));
console.log(errors.length ? errors.slice(0, 8) : 'tanpa error konsol');
await browser.close(); server.close();
