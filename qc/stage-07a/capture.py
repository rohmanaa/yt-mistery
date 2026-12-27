# Ambil bukti visual Rig Viewer. Jalankan dari akar repo setelah npm install.
import http.server, threading, functools
from playwright.sync_api import sync_playwright
from PIL import Image
class Q(http.server.SimpleHTTPRequestHandler):
    def log_message(self, *a): pass
srv = http.server.ThreadingHTTPServer(('127.0.0.1', 8765), functools.partial(Q, directory='.')); threading.Thread(target=srv.serve_forever, daemon=True).start()
log = []
CASES = [('lina','kaget',[0.35,0.55,0.9]), ('lina','gemetar kuat',[1.0,1.3]), ('ari','jalan',[1.5]), ('lina','jalan',[1.5]), ('attendant','jalan',[1.5]), ('ari','lari',[1.5,1.7]), ('lina','buka pintu',[2.5,4,5.5])]
with sync_playwright() as p:
    b = p.chromium.launch(args=['--use-gl=swiftshader','--enable-unsafe-swiftshader']); pg = b.new_page(viewport={'width':1200,'height':420})
    pg.on('console', lambda m: log.append(f'{m.type}: {m.text}')); pg.on('pageerror', lambda e: log.append(f'pageerror: {e}'))
    # CDN diganti salinan lokal three@0.160.0
    pg.route('https://cdn.jsdelivr.net/npm/three@0.160.0/**', lambda r: r.fulfill(path='node_modules/three/' + r.request.url.split('@0.160.0/')[1], content_type='text/javascript'))
    pg.add_init_script('window.manual = true'); pg.goto('http://127.0.0.1:8765/rig.html'); pg.wait_for_function('window.viewer')
    for who, act, times in CASES:
        pg.select_option('#who', who); pg.select_option('#act', act); t = 0; shots = []
        for i, at in enumerate(times):
            pg.evaluate('n => { for (let i=0;i<n;i++) viewer.a.update(1/60); viewer.draw(); }', round((at - t) * 60)); t = at
            pg.screenshot(path='/tmp/s.png'); shots.append(Image.open('/tmp/s.png').convert('RGB').crop((0,70,1200,420)))
        sheet = Image.new('RGB', (1200, 350 * len(shots)))
        for i, s in enumerate(shots): sheet.paste(s, (0, 350 * i))
        sheet.save(f'qc/stage-07a/{who}-{act.replace(" ", "-")}.jpg', quality=75)
    b.close()
open('qc/stage-07a/console.log','w').write('\n'.join(log) or '(tidak ada pesan console)')
print('\n'.join(log[:8]) or 'console bersih')
