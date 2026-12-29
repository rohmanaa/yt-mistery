# Frame EV-05 (denah + buku) dan akhir EV-00, lewat pemutar asli.
import http.server,threading,functools,io
from playwright.sync_api import sync_playwright
from PIL import Image,ImageDraw
class Q(http.server.SimpleHTTPRequestHandler):
    def log_message(s,*a): pass
srv=http.server.ThreadingHTTPServer(('127.0.0.1',8778),functools.partial(Q,directory='.'));threading.Thread(target=srv.serve_forever,daemon=True).start()
with sync_playwright() as p:
    b=p.chromium.launch(args=['--use-gl=swiftshader','--enable-unsafe-swiftshader']);pg=b.new_page(viewport={'width':640,'height':900});err=[]
    pg.on('pageerror',lambda e:err.append(str(e)))
    pg.route('https://cdn.jsdelivr.net/npm/three@0.160.0/**',lambda r:r.fulfill(path='node_modules/three/'+r.request.url.split('@0.160.0/')[1],content_type='text/javascript'))
    pg.goto('http://127.0.0.1:8778/index.html');pg.wait_for_function('window.studio',timeout=40000);pg.wait_for_timeout(3000)
    pg.add_style_tag(content='#stage{position:fixed!important;left:0;top:0;width:640px!important;height:360px!important;z-index:99}');pg.evaluate("dispatchEvent(new Event('resize'))")
    cells=[]
    for ev,times in (('EV-05',[23.5,80,84.2,85.3,86.6,88.8,91,94,97.5]),('EV-00',[7,10])):
        pg.evaluate("i=>{studio.story(i)}",ev);pg.wait_for_timeout(900);pg.evaluate("studio.player.setPaused(true)")
        for t in times:
            pg.evaluate("t=>{const P=studio.player; while(P.time<t) P.step(1/30)}",t);pg.wait_for_timeout(500)
            im=Image.open(io.BytesIO(pg.screenshot(clip={'x':0,'y':0,'width':640,'height':360}))).convert('RGB').resize((480,270))
            ImageDraw.Draw(im).text((6,6),f'{ev} {t}s',fill='white');cells.append(im)
    s=Image.new('RGB',(1440,270*4))
    for k,c in enumerate(cells): s.paste(c,((k%3)*480,(k//3)*270))
    s.save('qc/prop-continuity/book-sequence.jpg',quality=82);print('errors',err[:3]);b.close()
