// Alat bersama produksi: server statis, browser, dan ffmpeg.
import http from 'node:http';
import { readFile } from 'node:fs/promises';
import { spawn, spawnSync } from 'node:child_process';
import { createRequire } from 'node:module';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

export const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const require = createRequire(import.meta.url);
const TYPES = { '.js': 'text/javascript', '.mjs': 'text/javascript', '.html': 'text/html', '.css': 'text/css', '.json': 'application/json', '.mp3': 'audio/mpeg', '.ogg': 'audio/ogg', '.png': 'image/png', '.jpg': 'image/jpeg' };

export async function serve() {
  const server = http.createServer(async (req, res) => {
    const file = path.join(ROOT, decodeURIComponent(req.url.split('?')[0]));
    try {
      if (!file.startsWith(ROOT)) throw new Error('di luar repo');
      const body = await readFile(file);
      res.setHeader('content-type', TYPES[path.extname(file)] ?? 'application/octet-stream');
      res.end(body);
    } catch { res.statusCode = 404; res.end(); }
  });
  await new Promise((r) => server.listen(0, '127.0.0.1', r));
  return { url: `http://127.0.0.1:${server.address().port}`, close: () => server.close() };
}

/** Chrome atau Edge terpasang (pakai GPU); kalau tidak ada, Chromium bawaan Playwright. */
export async function openBrowser() {
  const { chromium } = require('playwright-core');
  const software = process.env.PRODUCE_SOFTWARE_GL === '1';
  const args = software ? ['--use-gl=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] : ['--ignore-gpu-blocklist', '--enable-gpu'];
  // CHROME_PATH: pakai browser tertentu bila disetel
  const tries = process.env.CHROME_PATH ? [{ executablePath: process.env.CHROME_PATH }] : software ? [{}] : [{ channel: 'chrome' }, { channel: 'msedge' }, {}];
  let failure;
  for (const option of tries) {
    try { return await chromium.launch({ ...option, args }); } catch (e) { failure = e; }
  }
  throw new Error(`Browser tidak ditemukan. Pasang Google Chrome, atau jalankan: npx playwright-core install chromium\n${failure.message}`);
}

export async function openPage(browser, url, { width, height }, log) {
  const page = await browser.newPage({ viewport: { width, height }, deviceScaleFactor: 1 });
  page.setDefaultTimeout(600000);
  page.on('pageerror', (e) => log.push(`pageerror: ${e.message}`));
  page.on('console', (m) => { if (['error', 'warning'].includes(m.type()) && !m.text().includes('GPU stall')) log.push(`${m.type()}: ${m.text()}`); });
  // Three.js diambil dari node_modules, jadi produksi tidak bergantung pada internet
  await page.route('https://cdn.jsdelivr.net/npm/three@0.160.0/**', (route) => route.fulfill({ path: path.join(ROOT, 'node_modules/three', route.request().url().split('@0.160.0/')[1]), contentType: 'text/javascript' }));
  await page.goto(url);
  return page;
}

function find(name) {
  if (spawnSync(name, ['-version']).status === 0) return name;
  if (name === 'ffmpeg') { try { return require('ffmpeg-static'); } catch { /* tidak terpasang */ } }
  return null;
}
export const FFMPEG = find('ffmpeg');

/** Jalankan ffmpeg; kembalikan stderr (tempat hasil pengukuran). */
export function ffmpeg(args, { input } = {}) {
  return new Promise((resolve, reject) => {
    const child = spawn(FFMPEG, ['-hide_banner', ...args], { stdio: [input ? 'pipe' : 'ignore', 'ignore', 'pipe'] });
    let err = '';
    child.stderr.on('data', (d) => { err = (err + d).slice(-2_000_000); });
    child.on('error', reject);
    child.on('close', (code) => (code === 0 ? resolve(err) : reject(new Error(`ffmpeg gagal (${code}): ${err.slice(-1500)}`))));
    if (input) input(child.stdin);
  });
}
