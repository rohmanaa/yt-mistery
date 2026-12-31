# Jalankan dari akar repo: python3 qc/ep02-locomotion/render.py  (CHROME=path opsional)
import http.server, threading, functools, base64, io, os, subprocess
from playwright.sync_api import sync_playwright
from PIL import Image, ImageDraw
class Q(http.server.SimpleHTTPRequestHandler):
    def log_message(self, *a): pass
srv = http.server.ThreadingHTTPServer(('127.0.0.1', 0), functools.partial(Q, directory='.')); threading.Thread(target=srv.serve_forever, daemon=True).start()
OUT = 'qc/ep02-locomotion/'; W, H = 640, 360; errors = []
with sync_playwright() as p:
    b = p.chromium.launch(executable_path=os.environ.get('CHROME'), args=['--no-sandbox', '--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'])
    pg = b.new_page(viewport={'width': W, 'height': H}); pg.on('pageerror', lambda e: errors.append(str(e)))
    pg.route('https://cdn.jsdelivr.net/npm/three@0.160.0/**', lambda r: r.fulfill(path='node_modules/three/' + r.request.url.split('@0.160.0/')[1], content_type='text/javascript'))
    pg.goto(f'http://127.0.0.1:{srv.server_port}/locomotion.html?manual=1&w={W}&h={H}'); pg.wait_for_function('!!window.api', timeout=60000)
    run = lambda n, dt=1/60: pg.evaluate('([n,d])=>{for(let i=0;i<n;i++)api.frame(d)}', [n, dt])
    def grab(label):
        im = Image.open(io.BytesIO(base64.b64decode(pg.evaluate('api.shot()').split(',')[1]))).convert('RGB')
        ImageDraw.Draw(im).text((8, 8), label, fill=(0, 0, 0)); return im
    def sheet(name, rows):
        s = Image.new('RGB', (W * len(rows[0]), H * len(rows)))
        for r, row in enumerate(rows):
            for c, im in enumerate(row): s.paste(im, (c * W, r * H))
        s.resize((s.width // 2, s.height // 2)).save(OUT + name, quality=85)
    def setup(who, action, view, warm):
        pg.evaluate('([w,v])=>{api.load(w);api.setView(v)}', [who, view]); pg.evaluate('a=>api.play(a)', action); run(warm)
    # tampilan: 10 mode, depan / samping / belakang
    modes = ['idle', 'slow', 'walk', 'run', 'sprint', 'sneak', 'backWalk', 'backRun', 'panic']
    rows = []
    for m in modes:
        row = []
        for v in ('front', 'side', 'back', 'full'):
            setup('all', m, v, 100); row.append(grab(f'{m} {v}'))
        rows.append(row)
    sheet('mode-empat-karakter.jpg', rows)
    if os.environ.get('ONLY'): b.close(); print('errors', errors[:5]); raise SystemExit
    # urutan fase: samping dan close-up kaki per karakter
    for view, name in (('side', 'fase-samping.jpg'), ('feet', 'fase-kaki.jpg')):
        rows = []
        for who in ('ari', 'lina', 'father', 'mother'):
            for m in ('walk', 'run'):
                setup(who, m, view, 90); row = []
                for i in range(6): run(7 if m == 'walk' else 4); row.append(grab(f'{who} {m} {i + 1}'))
                rows.append(row)
        sheet(name, rows)
    rows = []
    for who in ('ari', 'lina', 'father', 'mother'):
        setup(who, 'idle', 'side', 30); pg.evaluate("api.play('jump')"); row = []
        for i in range(6): run(11); row.append(grab(f'{who} lompat {i + 1}'))
        rows.append(row)
    sheet('lompat.jpg', rows)
    # video 30 FPS: transisi antarkecepatan, lalu rintangan
    ff = subprocess.Popen(['ffmpeg', '-y', '-loglevel', 'error', '-f', 'image2pipe', '-r', '30', '-i', '-', '-c:v', 'libx264', '-pix_fmt', 'yuv420p', '-crf', '28', OUT + 'showcase.mp4'], stdin=subprocess.PIPE)
    def film(label, seconds):
        for i in range(int(seconds * 30)):
            run(1, 1/30); grab(label).save(ff.stdin, 'PNG')
    pg.evaluate("api.load('all');api.setView('full')")
    for action, sec in (('idle', 1), ('slow', 1.5), ('walk', 2), ('run', 2), ('sprint', 2), ('walk', 1.5), ('decel', 1.2), ('sneak', 2), ('walk', 1.2), ('run', 1.5), ('panic', 2.5), ('decel', 1.2), ('backWalk', 2), ('backRun', 2), ('walk', 1.5), ('jump', 1.5), ('turn', 2), ('decel', 1.2)):
        pg.evaluate('a=>api.play(a)', action); film(action, sec)
    pg.evaluate("api.load('ari');api.setView('full');api.play('avoid')"); film('hindari rintangan', 7)
    pg.evaluate("api.load('father');api.setView('feet');api.play('walk')"); film('kaki: jalan', 2); pg.evaluate("api.play('run')"); film('kaki: lari', 2)
    ff.stdin.close(); ff.wait()
    b.close()
print('errors', errors[:5])
