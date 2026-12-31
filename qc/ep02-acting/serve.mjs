// Server statis + Chrome headless untuk merender acting.html (three diambil dari node_modules).
import http from 'node:http'; import fs from 'node:fs'; import path from 'node:path'; import { fileURLToPath } from 'node:url';
import { chromium } from 'playwright-core';
export const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..');
export async function open(query = 'manual', page = 'acting.html') {
  const srv = http.createServer((req, res) => {
    const f = path.join(ROOT, decodeURIComponent(req.url.split('?')[0]));
    if (!f.startsWith(ROOT)) return res.writeHead(403).end();
    fs.readFile(f, (e, d) => { if (e) return res.writeHead(404).end(); res.writeHead(200, { 'content-type': { '.html': 'text/html', '.js': 'text/javascript' }[path.extname(f)] ?? 'application/octet-stream' }); res.end(d); });
  }).listen(0, '127.0.0.1');
  const exe = process.env.CHROME ?? '/usr/bin/google-chrome';
  const b = await chromium.launch({ executablePath: fs.existsSync(exe) ? exe : undefined, args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
  const p = await b.newPage({ viewport: { width: 1280, height: 900 } });
  const errors = []; p.on('pageerror', (e) => errors.push(e.message)); p.on('console', (m) => m.type() === 'error' && errors.push(m.text()));
  await p.route('https://cdn.jsdelivr.net/npm/three@0.160.0/**', (r) => r.fulfill({ contentType: 'text/javascript', body: fs.readFileSync(path.join(ROOT, 'node_modules/three', r.request().url().split('three@0.160.0/')[1])) }));
  await p.goto(`http://127.0.0.1:${srv.address().port}/${page}?${query}`);
  await p.waitForFunction(() => window.api, null, { timeout: 90000 });
  return { p, errors, close: async () => { await b.close(); srv.close(); } };
}
