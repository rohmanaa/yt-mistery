# Pakai dari akar repo: python3 qc/silhouette/stills.py <awalan>
import http.server, threading, functools, base64, io, sys
from playwright.sync_api import sync_playwright
from PIL import Image
class Q(http.server.SimpleHTTPRequestHandler):
    def log_message(self, *a): pass
srv = http.server.ThreadingHTTPServer(('127.0.0.1', 0), functools.partial(Q, directory='.')); threading.Thread(target=srv.serve_forever, daemon=True).start()
err = []
with sync_playwright() as p:
    b = p.chromium.launch(args=['--use-gl=swiftshader', '--enable-unsafe-swiftshader']); pg = b.new_page(viewport={'width': 640, 'height': 360})
    pg.on('pageerror', lambda e: err.append(str(e)))
    pg.route('https://cdn.jsdelivr.net/npm/three@0.160.0/**', lambda r: r.fulfill(path='node_modules/three/' + r.request.url.split('@0.160.0/')[1], content_type='text/javascript'))
    pg.goto(f'http://127.0.0.1:{srv.server_port}/qc/continuity-v2/stage.html'); pg.wait_for_function('window.qc', timeout=60000)
    shots = []
    for ev, times in (('EV-01', [4.5]), ('EV-09', [-9.5, -5.5, -3])):
        dur = pg.evaluate("async id => (await import('/src/preview/scenes.js')).episode.timeline.find(e => e.id === id).duration", ev)
        pg.evaluate('id => qc.start(id)', ev)
        for t in times:
            d = pg.evaluate('t => qc.advance(t)', t if t >= 0 else dur + t)['img']
            shots.append(Image.open(io.BytesIO(base64.b64decode(d.split(',')[1]))).convert('RGB').resize((480, 270)))
    b.close()
sheet = Image.new('RGB', (480 * 4, 270))
for i, im in enumerate(shots): sheet.paste(im, (i * 480, 0))
sheet.save(f'qc/silhouette/{sys.argv[1]}.jpg', quality=90)
print('errors:', err[:3] or 'tidak ada')
