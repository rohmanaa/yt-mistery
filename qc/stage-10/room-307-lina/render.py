# Pakai dari akar repo (setelah npm install):
#   python3 qc/stage-10/room-307-lina/render.py stills <folder>   -> frame pada timestamp tetap
#   python3 qc/stage-10/room-307-lina/render.py gifs <folder>     -> klip GIF EV-05
# Versi "sebelum" dirender dengan skrip yang sama dari worktree commit 9d65e2e.
import sys, io, os, base64, threading, functools, http.server
from PIL import Image
from playwright.sync_api import sync_playwright
STILLS = [8.6, 17.1, 25.6, 43.0, 48.5, 54.5, 71.5, 92.5, 102.5, 118.5, 121.5]
CLIPS = {'01-membaca': (7, 10), '02-anomali': (17, 27), '03-bertanya': (68, 73), '04-khawatir': (89.5, 93.5), '05-jawab-ari': (117, 122.4)}
mode, out = sys.argv[1], sys.argv[2]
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
    pg.evaluate("qc.start('EV-05')")
    grab = lambda t: Image.open(io.BytesIO(base64.b64decode(pg.evaluate('t => qc.advance(t)', t)['img'].split(',')[1]))).convert('RGB')
    if mode == 'stills':
        for t in STILLS: grab(t).save(f'{out}/t{t:05.1f}.png')
    else:
        for name, (a, z) in CLIPS.items():
            frames = [grab(a + i / 8).resize((400, 225)) for i in range(int((z - a) * 8))]
            frames[0].save(f'{out}/{name}.gif', save_all=True, append_images=frames[1:], duration=125, loop=0, optimize=True)
    b.close()
print('console:', log or 'bersih')
