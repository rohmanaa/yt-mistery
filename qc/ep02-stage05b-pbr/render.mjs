// Pratinjau material Stage 05B: node qc/ep02-stage05b-pbr/render.mjs [folder-keluaran]  (CHROMIUM=path)
import http from 'node:http';
import { readFile, writeFile, mkdir } from 'node:fs/promises';
import { extname, join, resolve } from 'node:path';
import { chromium } from 'playwright-core';

const root = new URL('../../', import.meta.url).pathname;
const out = resolve(process.argv[2] ?? new URL('./', import.meta.url).pathname);
await mkdir(out, { recursive: true });
const types = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css' };
const server = http.createServer(async (q, r) => {
  try { const p = join(root, decodeURIComponent(q.url.split('?')[0])); const body = await readFile(p); r.writeHead(200, { 'content-type': types[extname(p)] ?? 'application/octet-stream' }); r.end(body); } catch { r.writeHead(404); r.end(); }
}).listen(0);

// [nama, scene, kamera pratinjau | {from, look, fov}]
const cam = (from, look, fov = 40) => ({ from, look, fov });
const SHOTS = [
  ['01-rumah-ari-exterior', 'desaSiang', 'rumah-ari'],
  ['02-rumah-ari-interior', 'desaSiang', 'rumah-ari-interior'],
  ['03-warung-exterior', 'desaSiang', 'warung-bu-sari'],
  ['04-warung-interior', 'desaSiang', 'warung-interior'],
  ['05-rumah-penduduk', 'desaSiang', 'rumah-03-depan'],
  ['06-pos-ronda', 'desaSoreTerang', 'pos-ronda'],
  ['07-jalan-desa', 'desaSiang', 'jalan'],
  ['08-pusat-desa', 'desaSiang', 'pusat-desa'],
  ['09-sungai', 'desaSiang', 'sungai-air-terjun'],
  ['10-vegetasi', 'desaSiang', 'hutan-desa'],
  ['12-desa-overview', 'desaSiang', 'isometrik'],
  ['13-closeup-kayu-genteng', 'desaSiang', cam([3.6, 2.6, 6], [3.6, 2.6, 0])],
  ['14-closeup-batu-tanah', 'desaSiang', cam([4, 1.2, 30], [6, -1.2, 26], 45)],
  ['15-closeup-jembatan-air', 'desaSiang', cam([37, 1.5, 28], [44, -2.6, 22], 45)],
  ['16-closeup-terbengkalai', 'desaSoreTerang', 'rumah-terbengkalai'],
  ['17-interior-malam-ruang-tengah', 'rumah', 'ruang tengah'],
  ['18-warung-malam', 'desaMalam', 'warung-bu-sari'],
];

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
const scenes = await page.evaluate(async () => Object.keys((await import('/src/episodes/episode-02-village/scenes/index.js')).SCENES));
let loaded = '';
for (const [name, wanted, shot] of process.env.BOARD_ONLY ? [] : SHOTS) {
  const scene = scenes.includes(wanted) ? wanted : scenes.find((s) => !s.startsWith('desa'));
  const png = await page.evaluate(([scene, shot, reload]) => {
    window.requestAnimationFrame = () => 0;
    const id = typeof shot === 'string' ? shot : undefined;
    if (reload) window.ep02.load(scene, id); else if (id) window.ep02.shot(id);
    if (!id) { const c = window.ep02.engine.camera; c.position.set(...shot.from); c.fov = shot.fov; c.updateProjectionMatrix(); c.lookAt(...shot.look); }
    window.ep02.render();
    return window.ep02.engine.renderer.domElement.toDataURL('image/jpeg', 0.9);
  }, [scene, shot, loaded !== scene]);
  loaded = scene;
  await writeFile(join(out, `${name}.jpg`), Buffer.from(png.split(',')[1], 'base64'));
  console.log(name);
}
// 11: papan perbandingan seluruh library (kubus + lantai), diurutkan sesuai LIBRARY
const board = await page.evaluate(async () => {
  const THREE = await import('three');
  const { LIBRARY, materials, weather, setReflections } = await import('/src/episodes/episode-02-village/environment/materials.js');
  const { Builder } = await import('/src/core/AssetManager.js');
  window.ep02.load('desaSiang', 'atas');
  const e = window.ep02.engine, b = new Builder(), M = materials(), names = Object.keys(LIBRARY), cols = 8;
  names.forEach((n, i) => b.box(M[n], 1.7, 1.7, 1.7, (i % cols) * 3, 300, Math.floor(i / cols) * 3));
  e.scene.traverse((o) => { if (o.isMesh) o.visible = false; }); e.scene.add(weather(b.build())); setReflections(0); e.scene.fog = null;
  const cx = (cols - 1) * 1.5, cz = (Math.ceil(names.length / cols) - 1) * 1.5;
  e.camera.position.set(cx, 327, cz + 12); e.camera.fov = 40; e.camera.updateProjectionMatrix(); e.camera.lookAt(cx, 300, cz);
  window.ep02.render();
  const out = document.createElement('canvas'), src = e.renderer.domElement;
  out.width = src.width; out.height = src.height;
  const g = out.getContext('2d'); g.drawImage(src, 0, 0);
  g.font = `${Math.round(src.width / 80)}px monospace`; g.textAlign = 'center';
  names.forEach((n, i) => {
    const p = new THREE.Vector3((i % cols) * 3, 299.2, Math.floor(i / cols) * 3 + 1.2).project(e.camera);
    const x = (p.x + 1) / 2 * src.width, y = (1 - p.y) / 2 * src.height + 8;
    g.fillStyle = '#000c'; g.fillRect(x - n.length * src.width / 270, y - src.width / 90, n.length * src.width / 135, src.width / 65);
    g.fillStyle = '#fff'; g.fillText(n, x, y);
  });
  return out.toDataURL('image/jpeg', 0.92);
});
await writeFile(join(out, '11-perbandingan-material.jpg'), Buffer.from(board.split(',')[1], 'base64'));
console.log('11-perbandingan-material');
console.log(errors.length ? errors.slice(0, 8) : 'tanpa error konsol');
await browser.close(); server.close();
