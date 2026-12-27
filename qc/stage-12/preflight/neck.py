import http.server,threading,functools,base64,io
from playwright.sync_api import sync_playwright
from PIL import Image
class Q(http.server.SimpleHTTPRequestHandler):
    def log_message(self,*a): pass
s=http.server.ThreadingHTTPServer(('127.0.0.1',0),functools.partial(Q,directory='.'));threading.Thread(target=s.serve_forever,daemon=True).start()
JS='''()=>{const V=viewer,q=i=>document.getElementById(i);q('who').value='lina';V.load();const a=V.a;const out=[];
 for(const act of ['idle','jalan','lari','takut']){ if(act==='jalan'||act==='lari') a.walkTo(0,400,act); else a.set(act); for(let i=0;i<100;i++)a.update(1/60);
  const p=a.ch.object.position; out.push([0,0.8,1.57].map(y=>V.shot(y,[p.x,1.2,p.z],3.4))); } return out;}'''
with sync_playwright() as p:
    b=p.chromium.launch(args=['--use-gl=swiftshader','--enable-unsafe-swiftshader']);pg=b.new_page(viewport={'width':640,'height':360})
    pg.route('https://cdn.jsdelivr.net/npm/three@0.160.0/**',lambda r:r.fulfill(path='node_modules/three/'+r.request.url.split('@0.160.0/')[1],content_type='text/javascript'))
    pg.add_init_script('window.manual=true');pg.goto(f'http://127.0.0.1:{s.server_port}/rig.html');pg.wait_for_function('window.viewer')
    c=Image.new('RGB',(960,960))
    for r,row in enumerate(pg.evaluate(JS)):
        for i,u in enumerate(row): c.paste(Image.open(io.BytesIO(base64.b64decode(u.split(',')[1]))).crop((160,60,480,300)),(i*320,r*240))
    c.save('qc/stage-12/preflight/lina-neck.png'); b.close()
