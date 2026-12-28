# Pakai dari akar repo: python3 qc/continuity-v2/walkthrough.py
# 1) memutar semua event sampai selesai (cek error), 2) video walkthrough tiap sambungan (tanpa audio).
import http.server, threading, functools, base64, io, subprocess
from playwright.sync_api import sync_playwright
from PIL import Image
FPS = 10
JOINS = {'01-pintu-utama': [('EV-01', -10, 0), ('EV-02', 0, 6)], '02-pintu-307': [('EV-04', -12, 0), ('EV-05', 0, 9)], '03-rooftop': [('EV-09', 0, 10)]}
class Q(http.server.SimpleHTTPRequestHandler):
    def log_message(self, *a): pass
srv = http.server.ThreadingHTTPServer(('127.0.0.1', 0), functools.partial(Q, directory='.')); threading.Thread(target=srv.serve_forever, daemon=True).start()
err = []
with sync_playwright() as p:
    b = p.chromium.launch(args=['--use-gl=swiftshader', '--enable-unsafe-swiftshader']); pg = b.new_page(viewport={'width': 640, 'height': 360})
    pg.on('pageerror', lambda e: err.append(str(e)))
    pg.on('console', lambda m: m.type == 'error' and err.append(m.text))
    pg.route('https://cdn.jsdelivr.net/npm/three@0.160.0/**', lambda r: r.fulfill(path='node_modules/three/' + r.request.url.split('@0.160.0/')[1], content_type='text/javascript'))
    pg.goto(f'http://127.0.0.1:{srv.server_port}/qc/continuity-v2/stage.html'); pg.wait_for_function('window.qc', timeout=60000)
    events = pg.evaluate("async () => (await import('/src/preview/scenes.js')).episode.timeline.map(e => [e.id, e.duration])")
    for ev, dur in events:
        pg.evaluate('id => qc.start(id)', ev); pg.evaluate('t => qc.advance(t)', dur)
    print('diputar penuh:', len(events), 'event, total', round(sum(d for _, d in events), 1), 's')
    for name, parts in JOINS.items():
        ff = subprocess.Popen(['ffmpeg', '-loglevel', 'error', '-y', '-f', 'rawvideo', '-pix_fmt', 'rgb24', '-s', '640x360', '-r', str(FPS), '-i', '-', '-c:v', 'libx264', '-pix_fmt', 'yuv420p', '-crf', '27', f'qc/continuity-v2/{name}.mp4'], stdin=subprocess.PIPE)
        for ev, a, z in parts:
            dur = dict(events)[ev]; a, z = (dur + a, dur + z) if a < 0 else (a, z)
            pg.evaluate('id => qc.start(id)', ev)
            for i in range(int((z - a) * FPS)):
                d = pg.evaluate('t => qc.advance(t)', min(a + i / FPS, dur - 0.02))['img']
                ff.stdin.write(Image.open(io.BytesIO(base64.b64decode(d.split(',')[1]))).convert('RGB').resize((640, 360)).tobytes())
        ff.stdin.close(); ff.wait()
    b.close()
print('errors:', err[:3] or 'tidak ada')
