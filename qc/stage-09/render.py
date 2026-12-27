# Pakai (dari akar repo): python3 qc/stage-09/render.py
import http.server, threading, functools, base64, io
from playwright.sync_api import sync_playwright
from PIL import Image, ImageDraw
class Q(http.server.SimpleHTTPRequestHandler):
    def log_message(self, *a): pass
srv = http.server.ThreadingHTTPServer(('127.0.0.1', 0), functools.partial(Q, directory='.'))
threading.Thread(target=srv.serve_forever, daemon=True).start()
base = f'http://127.0.0.1:{srv.server_port}'
OUT = 'qc/stage-09'
img = lambda u: Image.open(io.BytesIO(base64.b64decode(u.split(',')[1]))).convert('RGB')
log = []
def watch(pg, name):
    pg.on('pageerror', lambda e: log.append(f'[{name}] {e}'))
    pg.on('console', lambda m: m.type in ('error', 'warning') and 'GPU stall' not in m.text and log.append(f'[{name}] {m.type}: {m.text}'))
    pg.route('https://cdn.jsdelivr.net/npm/three@0.160.0/**', lambda r: r.fulfill(path='node_modules/three/' + r.request.url.split('@0.160.0/')[1], content_type='text/javascript'))
# nama: (kejadian, mulai, selesai)
GIFS = {
    'door-404-discovery': ('EV-07', 3, 13), 'door-404-sixthsense': ('EV-07', 13, 28),
    'door-404-other-presence': ('EV-07', 33, 45), 'ari-lina-character-reaction': ('EV-07', 28, 34),
    'room-307-investigation': ('EV-05', 1, 15), 'room-307-anomaly': ('EV-05', 15, 34),
}
def label(f, text):
    d = ImageDraw.Draw(f)
    if text: d.rectangle((0, f.height - 22, f.width, f.height), fill=(0, 0, 0)); d.text((8, f.height - 17), text.replace('…', '...'), fill='white')
    return f
with sync_playwright() as p:
    b = p.chromium.launch(args=['--use-gl=swiftshader', '--enable-unsafe-swiftshader'])
    pg = b.new_page(viewport={'width': 640, 'height': 360}); watch(pg, 'qc')
    pg.goto(f'{base}/{OUT}/stage.html'); pg.wait_for_function('window.qc')
    for name, (ev, a, z) in GIFS.items():
        pg.evaluate('id => qc.start(id)', ev); frames = []
        for i in range(int((z - a) * 5)):
            r = pg.evaluate('t => qc.advance(t)', a + i / 5)
            frames.append(label(img(r['img']).resize((480, 270)), r['line']))
        frames[0].save(f'{OUT}/gifs/{name}.gif', save_all=True, append_images=frames[1:], duration=200, loop=0, optimize=True)
        sheet = Image.new('RGB', (1440, 1080))
        for i in range(12): sheet.paste(frames[i * len(frames) // 12], ((i % 3) * 480, (i // 3) * 270))
        sheet.save(f'/tmp/{name}.jpg')
        print('ok', name, flush=True)
    def save(u, n): img(u).save(f'{OUT}/png/{n}.png')
    pg.evaluate('() => qc.start("EV-07")'); pg.evaluate('() => qc.advance(1)')
    save(pg.evaluate('() => qc.view({from:[0,1.9,-15],look:[0,1.7,-19.6],fov:42})'), 'door-404-front')
    save(pg.evaluate('() => qc.view({from:[2.1,2.2,-16],look:[-0.2,1.6,-19.6],fov:44})'), 'door-404-three-quarter')
    pg.evaluate('() => qc.start("EV-05")'); pg.evaluate('() => qc.advance(1)')
    save(pg.evaluate('() => qc.view("establishing")'), 'room-307-overview')
    save(pg.evaluate('() => qc.view({from:[3.4,2.1,1.5],look:[3.4,1.2,0],fov:30})'), 'book-307-closeup')
    save(pg.evaluate('() => qc.view({from:[1.6,2.3,0.3],look:[3.94,2.2,0.3],fov:42})'), 'room-307-plan')
    # mata: dua keadaan di adegan studio (cahaya netral), kamera sama
    face = '() => qc.view({follow:"lina",offset:[-0.25,0.05,1.3],fov:30})'
    pg.evaluate('() => qc.studio()'); pg.evaluate('() => qc.advance(1.4)'); save(pg.evaluate(face), 'lina-eyes-normal')
    pg.evaluate('() => qc.other()'); pg.evaluate('() => qc.advance(5.4)'); save(pg.evaluate(face), 'lina-eyes-other-presence')
    # aplikasi asli: muat halaman, mainkan kejadian lewat UI, periksa konsol
    app = b.new_page(viewport={'width': 900, 'height': 1100}); watch(app, 'app')
    app.goto(f'{base}/index.html'); app.wait_for_function('window.studio?.manager.world', timeout=60000)
    for label_ in ['Pintu merah 404', 'Kamar 307']:
        app.click(f'#story button:has-text("{label_}")'); app.wait_for_timeout(9000)
    app.screenshot(path=f'{OUT}/png/app-story-ui.png')
    b.close()
open(f'{OUT}/console.log', 'w').write('\n'.join(log) or 'tidak ada error atau warning\n')
print('console:', log[:10])
