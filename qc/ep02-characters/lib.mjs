// Peluncur Playwright untuk panggung QC karakter (server statis internal, Three.js dari node_modules).
import { createServer } from 'node:http';
import { readFile, writeFile } from 'node:fs/promises';
import { extname, join, resolve } from 'node:path';
import { createRequire } from 'node:module';

const { chromium } = createRequire(import.meta.url)('playwright');

const ROOT = resolve(import.meta.dirname, '../..');
const TYPE = { '.html': 'text/html', '.js': 'text/javascript', '.mjs': 'text/javascript', '.css': 'text/css' };

export async function open() {
  const server = createServer(async (req, res) => {
    try {
      const p = join(ROOT, decodeURIComponent(req.url.split('?')[0]));
      res.writeHead(200, { 'content-type': TYPE[extname(p)] ?? 'application/octet-stream' }); res.end(await readFile(p));
    } catch { res.writeHead(404); res.end(); }
  });
  await new Promise((r) => server.listen(0, r));
  const browser = await chromium.launch({ args: ['--use-gl=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
  const page = await browser.newPage({ viewport: { width: 1280, height: 720 } });
  const errors = [];
  page.on('pageerror', (e) => errors.push(e.message));
  page.on('console', (m) => { if (m.type() === 'error') errors.push(m.text()); });
  await page.route('https://cdn.jsdelivr.net/npm/three@0.160.0/**', async (route) => {
    const rel = route.request().url().split('three@0.160.0/')[1];
    route.fulfill({ contentType: 'text/javascript', body: await readFile(join(ROOT, 'node_modules/three', rel)) });
  });
  await page.goto(`http://localhost:${server.address().port}/qc/ep02-characters/stage.html`);
  try { await page.waitForFunction(() => window.qc, null, { timeout: 60000 }); } catch (e) { console.error(errors); throw e; }
  const save = async (file, dataUrl) => writeFile(file, Buffer.from(dataUrl.split(',')[1], 'base64'));
  const close = async () => { await browser.close(); server.close(); };
  return { page, errors, save, close };
}
