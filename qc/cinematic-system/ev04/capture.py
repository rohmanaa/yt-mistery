# Rekam EV-04 dari aplikasi asli. Pakai dari akar repo: python3 qc/cinematic-system/ev04/capture.py <label>
import sys, base64, io, http.server, threading, functools
from playwright.sync_api import sync_playwright
from PIL import Image
class Q(http.server.SimpleHTTPRequestHandler):
    def log_message(self, *a): pass
srv = http.server.ThreadingHTTPServer(('127.0.0.1', 0), functools.partial(Q, directory='.'))
threading.Thread(target=srv.serve_forever, daemon=True).start()
label, out, log = sys.argv[1], 'qc/cinematic-system/ev04', []
with sync_playwright() as p:
    b = p.chromium.launch(args=['--use-gl=swiftshader', '--enable-unsafe-swiftshader'])
    pg = b.new_page(viewport={'width': 640, 'height': 800})
    pg.on('pageerror', lambda e: log.append(str(e)))
    pg.on('console', lambda m: m.type in ('error', 'warning') and 'GPU stall' not in m.text and log.append(m.text))
    pg.route('https://cdn.jsdelivr.net/npm/three@0.160.0/**', lambda r: r.fulfill(path='node_modules/three/' + r.request.url.split('@0.160.0/')[1], content_type='text/javascript'))
    pg.goto(f'http://127.0.0.1:{srv.server_port}/index.html')
    pg.wait_for_function('window.studio?.manager.world', timeout=90000); pg.wait_for_timeout(800)
    pg.evaluate("() => { studio.story('EV-04'); studio.player.setPaused(true); window.T = 0; }")
    grab = '''to => { while (T < to - 1e-6) { studio.player.tick(); T += 1/30; } studio.engine.render(); return studio.engine.renderer.domElement.toDataURL('image/jpeg', 0.9) }'''
    frames = []
    for i in range(int((33 - 9.5) * 5)):
        u = pg.evaluate(grab, 9.5 + i / 5)
        frames.append(Image.open(io.BytesIO(base64.b64decode(u.split(',')[1]))).convert('RGB').resize((384, 216)))
    b.close()
frames[0].save(f'{out}/{label}.gif', save_all=True, append_images=frames[1:], duration=200, loop=0, optimize=True)
pick = [1, 12, 18, 26, 34, 42, 56, 68, 80, 95, 108, 116]
sheet = Image.new('RGB', (1152, 864))
for i, k in enumerate(pick): sheet.paste(frames[k], ((i % 3) * 384, (i // 3) * 216))
sheet.save(f'{out}/{label}.jpg', quality=85)
print(label, len(frames), 'console', log[:5])
