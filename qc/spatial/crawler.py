# Playback awal EV-04 (kemunculan Ceiling Crawler): GIF dan lembar frame.
import http.server,threading,functools,base64,io
from playwright.sync_api import sync_playwright
from PIL import Image
class Q(http.server.SimpleHTTPRequestHandler):
    def log_message(self,*a): pass
s=http.server.ThreadingHTTPServer(('127.0.0.1',0),functools.partial(Q,directory='.'));threading.Thread(target=s.serve_forever,daemon=True).start()
with sync_playwright() as p:
    br=p.chromium.launch(args=['--use-gl=swiftshader','--enable-unsafe-swiftshader']);pg=br.new_page(viewport={'width':960,'height':540});err=[]
    pg.on('pageerror',lambda e:err.append(str(e)));pg.on('console',lambda m:m.type=='error' and err.append(m.text))
    pg.route('https://cdn.jsdelivr.net/npm/three@0.160.0/**',lambda r:r.fulfill(path='node_modules/three/'+r.request.url.split('@0.160.0/')[1],content_type='text/javascript'))
    pg.goto(f'http://127.0.0.1:{s.server_port}/qc/spatial/view.html');pg.wait_for_function('!!window.ready',timeout=60000)
    R=pg.evaluate("()=>play('EV-04',0.05,7.6,6)");br.close()
f=[Image.open(io.BytesIO(base64.b64decode(x['img'].split(',')[1]))).convert('RGB') for x in R['out']]
g=[i.resize((640,360)) for i in f]
g[0].save('/mnt/user-data/outputs/EV-04_ceiling-crawler.gif',save_all=True,append_images=g[1:],duration=167,loop=0,optimize=True)
sh=Image.new('RGB',(1920,1080))
for i,k in enumerate((3,14,26,36)): sh.paste(f[min(k,len(f)-1)],((i%2)*960,(i//2)*540))
sh.save('qc/spatial/crawler.jpg',quality=85); print('frames',len(f),'errors',err[:3])
