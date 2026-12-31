# Jalankan dari akar repo setelah `npm i`: python3 qc/ep02-acting/render.py
import base64, functools, http.server, pathlib, subprocess, threading, tempfile, os
from playwright.sync_api import sync_playwright
H = functools.partial(http.server.SimpleHTTPRequestHandler, directory='.')
H.log_message = lambda *a: None
srv = http.server.ThreadingHTTPServer(('127.0.0.1', 8765), H); threading.Thread(target=srv.serve_forever, daemon=True).start()
out = pathlib.Path('qc/ep02-acting')
with sync_playwright() as p:
    exe = '/opt/pw-browsers/chromium'
    b = p.chromium.launch(executable_path=exe if os.path.isfile(exe) else None, args=['--use-gl=swiftshader', '--enable-unsafe-swiftshader'])
    pg = b.new_page()
    pg.route('https://cdn.jsdelivr.net/npm/three@0.160.0/**', lambda r: r.fulfill(path='node_modules/three/' + r.request.url.split('three@0.160.0/')[1], content_type='text/javascript'))
    errors = []; pg.on('pageerror', lambda e: errors.append(str(e)))
    pg.goto('http://127.0.0.1:8765/acting.html?manual&w=960&h=420'); pg.wait_for_function('window.api')
    def step(n): pg.evaluate(f'for(let i=0;i<{n};i++)api.frame(1/30)')
    def save(path): pathlib.Path(path).write_bytes(base64.b64decode(pg.evaluate('api.shot()').split(',')[1]))
    for key in ['feel:smile', 'grin:laughing', 'grin:warm', 'fear:scared', 'feel:thinking', 'feel:angry', 'scene:strangeSound', 'scene:surprise', 'scene:notice', 'scene:protect', 'scene:relief', 'feel:happy', 'feel:nervous'] + ['fear:' + k for k in ['uneasy', 'concerned', 'nervous', 'afraid', 'terrified', 'panic']]:
        pg.evaluate(f'api.play("{key}")'); step(75); save(out / (key.replace(':', '-') + '.png'))
    for who in ['ari', 'lina', 'father', 'mother']:
        pg.evaluate(f'api.load("{who}"); api.play("fear:scared")'); step(45); save(out / f'{who}.png')
    tmp = pathlib.Path(tempfile.mkdtemp()); pg.evaluate('api.load("all")'); n = 0
    for key in ['scene:strangeSound', 'scene:surprise', 'grin:laughing']:
        pg.evaluate(f'api.play("{key}")')
        for _ in range(48): step(2); save(tmp / f'{n:04}.png'); n += 1
    print('errors', errors); b.close()
ff = 'node_modules/ffmpeg-static/ffmpeg'
subprocess.run([ff, '-y', '-loglevel', 'error', '-framerate', '15', '-i', str(tmp / '%04d.png'), '-pix_fmt', 'yuv420p', str(out / 'preview.mp4')], check=True)
srv.shutdown()
