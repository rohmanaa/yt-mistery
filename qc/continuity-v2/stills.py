# Pakai dari akar repo: python3 qc/continuity-v2/stills.py <folder>
# Frame pada titik sambungan (waktu dalam detik; negatif = dihitung dari akhir event) dan tampak luar/dalam tiap sambungan.
import http.server, threading, functools, base64, io, sys, os
from playwright.sync_api import sync_playwright
from PIL import Image
EVENTS = {'EV-01': [-9, -5, -1], 'EV-02': [1, 4], 'EV-04': [-3, -0.2], 'EV-05': [0.2, 1.6, 3.0, 4.2, 5.4, 7.0], 'EV-09': [1, 8]}
VIEWS = {  # adegan: (dari, lihat, fov) — tampak "cutaway" dari luar dan dari dalam
    'corridor': [('koridor-ke-307', [0.6, 2.2, -23], [-6, 1.3, -23], 60), ('denah-307', [-3, 17, -22.9], [-3, 0, -23], 45)],
    'room307': [('kamar-ke-koridor', [0.5, 2.3, 2.6], [-7, 1.3, 3], 55), ('denah', [-4, 17, 2.9], [-4, 0, 3], 45)],
    'exterior': [('pintu-utama', [0, 2.6, 27], [0, 2.2, 0], 40), ('interior', [-6, 6, 2], [0, 1.5, -10], 60)],
    'rooftop': [('gedung-luar', [62, -2, 62], [0, -12, 0], 46), ('dari-depan', [0, 4, 78], [0, -12, 0], 45)],
}
out = sys.argv[1]; os.makedirs(out, exist_ok=True)
class Q(http.server.SimpleHTTPRequestHandler):
    def log_message(self, *a): pass
srv = http.server.ThreadingHTTPServer(('127.0.0.1', 0), functools.partial(Q, directory='.')); threading.Thread(target=srv.serve_forever, daemon=True).start()
err = []
img = lambda d: Image.open(io.BytesIO(base64.b64decode(d.split(',')[1]))).convert('RGB').resize((480, 270))
with sync_playwright() as p:
    b = p.chromium.launch(args=['--use-gl=swiftshader', '--enable-unsafe-swiftshader']); pg = b.new_page(viewport={'width': 640, 'height': 360})
    pg.on('pageerror', lambda e: err.append(str(e)))
    pg.route('https://cdn.jsdelivr.net/npm/three@0.160.0/**', lambda r: r.fulfill(path='node_modules/three/' + r.request.url.split('@0.160.0/')[1], content_type='text/javascript'))
    pg.goto(f'http://127.0.0.1:{srv.server_port}/qc/continuity-v2/stage.html'); pg.wait_for_function('window.qc', timeout=60000)
    for ev, times in EVENTS.items():
        dur = pg.evaluate("async id => (await import('/src/preview/scenes.js')).episode.timeline.find(e => e.id === id).duration", ev)
        pg.evaluate('id => qc.start(id)', ev)
        for t in times:
            at = t if t >= 0 else dur + t
            img(pg.evaluate('t => qc.advance(t)', at)['img']).save(f'{out}/{ev}_{"akhir" if t < 0 else "t"}{abs(t)}.png')
    for scene, views in VIEWS.items():
        ev = {'corridor': 'EV-04', 'room307': 'EV-05', 'exterior': 'EV-01', 'rooftop': 'EV-09'}[scene]
        pg.evaluate('id => qc.start(id)', ev)
        dur = pg.evaluate("async id => (await import('/src/preview/scenes.js')).episode.timeline.find(e => e.id === id).duration", ev)
        pg.evaluate('t => qc.advance(t)', dur - 0.3 if scene in ('corridor', 'exterior') else 2.5)
        if scene == 'exterior': pg.evaluate('qc.advance(%f)' % 0)
        for name, a, c, fov in views:
            img(pg.evaluate('o => qc.view(o)', {'from': a, 'look': c, 'fov': fov, 'fill': [0xffffff, 0.6], 'hideCeiling': name.startswith('denah')})).save(f'{out}/view_{scene}_{name}.png')
    b.close()
print('errors:', err[:3] or 'tidak ada')
