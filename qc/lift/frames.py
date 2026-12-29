# Frame pada detik tertentu. Pakai dari akar repo: python3 qc/lift/frames.py '[["EV-03",[1,2]]]' keluar.jpg
import http.server,threading,functools,base64,io,sys,json
from playwright.sync_api import sync_playwright
from PIL import Image,ImageDraw,ImageStat
class Q(http.server.SimpleHTTPRequestHandler):
    def log_message(self,*a): pass
s=http.server.ThreadingHTTPServer(('127.0.0.1',0),functools.partial(Q,directory='.'));threading.Thread(target=s.serve_forever,daemon=True).start()
err=[]
with sync_playwright() as p:
    b=p.chromium.launch(args=['--use-gl=swiftshader','--enable-unsafe-swiftshader']);pg=b.new_page(viewport={'width':640,'height':360})
    pg.on('pageerror',lambda e:err.append(str(e)));pg.on('console',lambda m:m.type=='error' and err.append(m.text));pg.route('https://cdn.jsdelivr.net/npm/three@0.160.0/**',lambda r:r.fulfill(path='node_modules/three/'+r.request.url.split('@0.160.0/')[1],content_type='text/javascript'))
    pg.goto(f'http://127.0.0.1:{s.server_port}/index.html');pg.wait_for_function('window.studio?.manager.world',timeout=90000)
    pg.evaluate("()=>{studio.offline=true;const e=document.getElementById('stage');document.body.classList.add('clean');e.style.cssText='position:fixed;left:0;top:0;width:640px;height:360px;z-index:99';studio.engine.resize()}")
    want=json.loads(sys.argv[1]);ims=[]
    for eid,times in want:
        pg.evaluate("id=>{studio.story(id);studio.player.setPaused(true);window.T=0}",eid);pg.wait_for_timeout(500)
        for t in times:
            u=pg.evaluate("t=>{while(T<t){studio.player.tick();T+=1/30}studio.engine.render();return studio.engine.renderer.domElement.toDataURL('image/jpeg',.9)}",t)
            im=Image.open(io.BytesIO(base64.b64decode(u.split(',')[1]))).convert('RGB').resize((320,180));ImageDraw.Draw(im).text((4,3),f'{eid} {t}s',fill='yellow');ims.append(im)
    b.close()
sh=Image.new('RGB',(1280,180*((len(ims)+3)//4)))
for i,im in enumerate(ims): sh.paste(im,((i%4)*320,(i//4)*180))
sh.save(sys.argv[2],quality=88);print('errors',err[:4])
