# Pakai (dari akar repo, setelah npm install): python3 qc/stage-10/lighting-comparison/render.py <folder-keluaran> [EV-07,...]
# Satu frame 1,6 detik setelah tiap potongan kamera. Untuk versi A, jalankan dari worktree commit 6e611f5.
import sys, os, base64, threading, functools, http.server
from playwright.sync_api import sync_playwright
out = sys.argv[1]; only = sys.argv[2].split(',') if len(sys.argv) > 2 else None
os.makedirs(out, exist_ok=True)
class Q(http.server.SimpleHTTPRequestHandler):
    def log_message(self, *a): pass
srv = http.server.ThreadingHTTPServer(('127.0.0.1', 0), functools.partial(Q, directory='.'))
threading.Thread(target=srv.serve_forever, daemon=True).start()
log = []
with sync_playwright() as p:
    b = p.chromium.launch(args=['--use-gl=swiftshader', '--enable-unsafe-swiftshader'])
    pg = b.new_page(viewport={'width': 640, 'height': 360})
    pg.on('pageerror', lambda e: log.append(str(e)))
    pg.on('console', lambda m: m.type in ('error', 'warning') and 'GPU stall' not in m.text and log.append(m.text))
    pg.route('https://cdn.jsdelivr.net/npm/three@0.160.0/**', lambda r: r.fulfill(path='node_modules/three/' + r.request.url.split('@0.160.0/')[1], content_type='text/javascript'))
    pg.goto(f'http://127.0.0.1:{srv.server_port}/qc/stage-09/stage.html'); pg.wait_for_function('window.qc', timeout=60000)
    events = pg.evaluate('''async () => (await import('../../src/preview/scenes.js')).episode.timeline
      .map(e => ({ id: e.id, duration: e.duration, cuts: e.steps.filter(s => s.shot).map(s => s.at).sort((a, b) => a - b) }))''')
    for e in events:
        if only and e['id'] not in only: continue
        pg.evaluate('id => qc.start(id)', e['id'])
        for i, at in enumerate(e['cuts']):
            nxt = e['cuts'][i + 1] if i + 1 < len(e['cuts']) else e['duration']
            t = min(at + 1.6, max(at + 0.05, nxt - 0.1))
            r = pg.evaluate('t => qc.advance(t)', t)
            open(f"{out}/{e['id']}_t{t:06.1f}.png", 'wb').write(base64.b64decode(r['img'].split(',')[1]))
    b.close()
print('console:', log or 'bersih')
