# Referensi storyboard: kondisi SAAT INI tiap lokasi (bukan desain usulan).
import http.server,threading,functools,io
from playwright.sync_api import sync_playwright
from PIL import Image,ImageDraw
class Q(http.server.SimpleHTTPRequestHandler):
    def log_message(s,*a): pass
srv=http.server.ThreadingHTTPServer(('127.0.0.1',8774),functools.partial(Q,directory='.'));threading.Thread(target=srv.serve_forever,daemon=True).start()
with sync_playwright() as p:
    b=p.chromium.launch(args=['--use-gl=swiftshader','--enable-unsafe-swiftshader']);pg=b.new_page(viewport={'width':430,'height':900})
    pg.route('https://cdn.jsdelivr.net/npm/three@0.160.0/**',lambda r:r.fulfill(path='node_modules/three/'+r.request.url.split('@0.160.0/')[1],content_type='text/javascript'))
    pg.goto('http://127.0.0.1:8774/index.html');pg.wait_for_function('window.studio',timeout=40000)
    ids=['exterior','lobby','lift','corridor','room307','basement','secret404','ending','rooftop'];cells=[]
    for n,i in enumerate(ids):
        for shot in (0,1):
            pg.evaluate("i=>new Promise(r=>studio.load(i,r))",i)
            pg.evaluate("k=>{const s=Object.keys(studio.manager.world.shots); studio.cut(s[Math.min(k,s.length-1)],0.01)}",shot);pg.wait_for_timeout(900)
            im=Image.open(io.BytesIO(pg.locator('#stage').screenshot())).convert('RGB').resize((400,300))
            ImageDraw.Draw(im).text((6,6),f'EV-0{n+1} {i}',fill='white');cells.append(im)
    s=Image.new('RGB',(1600,1500))
    for k,c in enumerate(cells): s.paste(c,((k%4)*400,(k//4)*300))
    s.save('qc/stage-11/current-state.jpg',quality=80);b.close()
