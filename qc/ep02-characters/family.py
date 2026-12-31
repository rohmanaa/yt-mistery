# Jalankan dari akar repo: python3 qc/ep02-characters/family.py  (CHROME=path opsional)
import http.server, threading, functools, base64, io, os
from playwright.sync_api import sync_playwright
from PIL import Image, ImageDraw
class Q(http.server.SimpleHTTPRequestHandler):
    def log_message(self, *a): pass
srv = http.server.ThreadingHTTPServer(('127.0.0.1', 0), functools.partial(Q, directory='.')); threading.Thread(target=srv.serve_forever, daemon=True).start()
CASES = [('lindungi', ['father', 'lina']), ('lindungi', ['mother', 'ari']), ('lindungi', ['ari', 'lina']), ('rangkul', ['mother', 'ari', 'lina']), ('tuntun', ['father', 'ari']), ('tuntun', ['mother', 'lina'])]
sheet = Image.new('RGB', (1920, 480 * len(CASES))); errors = []
with sync_playwright() as p:
    b = p.chromium.launch(executable_path=os.environ.get('CHROME'), args=['--no-sandbox', '--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--no-zygote', '--single-process'])
    pg = b.new_page(viewport={'width': 640, 'height': 480}); pg.on('pageerror', lambda e: errors.append(str(e)))
    pg.route('https://cdn.jsdelivr.net/npm/three@0.160.0/**', lambda r: r.fulfill(path='node_modules/three/' + r.request.url.split('@0.160.0/')[1], content_type='text/javascript'))
    pg.goto(f'http://127.0.0.1:{srv.server_port}/qc/ep02-characters/family.html'); pg.wait_for_function('!!window.shot', timeout=60000)
    for r, (kind, who) in enumerate(CASES):
        for c, yaw in enumerate((0, 0.8, 1.57)):
            url = pg.evaluate('([k,w,y])=>shot(k,w,y)', [kind, who, yaw])
            sheet.paste(Image.open(io.BytesIO(base64.b64decode(url.split(',')[1]))).convert('RGB'), (c * 640, r * 480))
        ImageDraw.Draw(sheet).text((8, r * 480 + 8), f'{kind}: {" + ".join(who)}', fill=(0, 0, 0))
    b.close()
sheet.resize((960, 240 * len(CASES))).save('qc/ep02-characters/family.jpg'); print('errors', errors[:3])
