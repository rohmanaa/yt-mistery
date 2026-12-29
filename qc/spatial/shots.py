# Gambar audit spasial: python3 qc/spatial/shots.py <before|after>
import http.server,threading,functools,base64,io,sys
from playwright.sync_api import sync_playwright
from PIL import Image,ImageDraw
class Q(http.server.SimpleHTTPRequestHandler):
    def log_message(self,*a): pass
s=http.server.ThreadingHTTPServer(('127.0.0.1',0),functools.partial(Q,directory='.'));threading.Thread(target=s.serve_forever,daemon=True).start()
V={ # nama: (event, detik, dari, ke, fov, buka pintu)
 '1 pintu utama dari luar':('EV-01',1,[0,3,26],[0,2.4,8],40,True),
 '1 pintu utama dari dalam':('EV-02',0.1,[0,3,2],[0,1.8,20],50,True),
 '1 denah atas lorong':('EV-01',1,[14,34,20],[0,0,2],50,True),
 '2 koridor ke kamar':('EV-04',0.5,[0.9,2.3,-23],[-6,1.4,-23],60,True),
 '2 kamar ke koridor':('EV-05',0.1,[0,2.3,3],[-8,1.6,3],60,True),
 '2 denah atas kamar':('EV-05',0.1,[-3,19,3.1],[-3,0,3],55,True),
 '3 atap dari luar':('EV-09',1,[52,6,62],[0,-10,-8],50,False),
 '3 atap dari tepi':('EV-09',1,[24,9,27],[0,-12,-14],55,False),
 '3 atap komposisi':('EV-09',1,[8,3.5,11],[-2,2,-4],48,False)}
with sync_playwright() as p:
    br=p.chromium.launch(args=['--use-gl=swiftshader','--enable-unsafe-swiftshader']);pg=br.new_page(viewport={'width':640,'height':360});err=[]
    pg.on('pageerror',lambda e:err.append(str(e)));pg.on('console',lambda m:m.type=='error' and err.append(m.text))
    pg.route('https://cdn.jsdelivr.net/npm/three@0.160.0/**',lambda r:r.fulfill(path='node_modules/three/'+r.request.url.split('@0.160.0/')[1],content_type='text/javascript'))
    pg.goto(f'http://127.0.0.1:{s.server_port}/qc/spatial/view.html');pg.wait_for_function('!!window.ready',timeout=60000)
    sheet=Image.new('RGB',(1920,1080))
    for i,(n,a) in enumerate(V.items()):
        im=Image.open(io.BytesIO(base64.b64decode(pg.evaluate('a=>view(...a)',list(a)).split(',')[1]))).convert('RGB').resize((640,360))
        ImageDraw.Draw(im).text((8,8),n,fill='white'); sheet.paste(im,((i%3)*640,(i//3)*360))
    sheet.resize((1500,844)).save(f'qc/spatial/{sys.argv[1]}.jpg',quality=85); br.close()
print('errors',err[:4])
