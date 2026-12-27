# GIF jalan/lari dengan kamera tetap. Pakai: python3 qc/walk-v2/render.py <folder-keluaran>
import http.server, threading, functools, base64, io, sys, json
from playwright.sync_api import sync_playwright
from PIL import Image
class Q(http.server.SimpleHTTPRequestHandler):
    def log_message(self,*a): pass
srv=http.server.ThreadingHTTPServer(('127.0.0.1',8768),functools.partial(Q,directory='.'));threading.Thread(target=srv.serve_forever,daemon=True).start()
# wajah (kiri) + seluruh tubuh (kanan), kamera mengikuti karakter
JS='''([who,mood,yaw]) => {
 const V=viewer,T=V.THREE,q=id=>document.getElementById(id); V.door(''); q('who').value=who; V.load(); const a=V.a;
 a.mood=mood; a.walkTo(0,200,'lari'); for(let i=0;i<40;i++) a.update(1/60);
 const out=[];
 for(let i=0;i<288;i++){ a.update(1/60); if(i%4) continue; a.ch.object.updateMatrixWorld(true);
  const h=a.ch.rig.Head.getWorldPosition(new T.Vector3()), z=a.ch.object.position.z;
  out.push([V.shot(0.45,[h.x,h.y+0.16,h.z],2.0), V.shot(yaw,[0,0.95,z],4.6)]); }
 return out; }'''
CASES={'ari-running-normal-expression':('ari','normal',-1.1),'ari-running-fear-expression':('ari','takut',-1.1),'ari-running-exhausted-expression':('ari','lelah',-1.1),'ari-running-looking-back':('ari','takut',-2.3),'lina-running-fear-expression':('lina','takut',-1.1),'attendant-running-expression':('attendant','waspada',-1.1)}
errors=[]
img=lambda u:Image.open(io.BytesIO(base64.b64decode(u.split(',')[1]))).convert('RGB')
with sync_playwright() as p:
    b=p.chromium.launch(args=['--use-gl=swiftshader','--enable-unsafe-swiftshader']);pg=b.new_page(viewport={'width':640,'height':360})
    pg.on('pageerror',lambda e:errors.append(str(e))); pg.on('console',lambda m:m.type=='error' and errors.append(m.text))
    pg.route('https://cdn.jsdelivr.net/npm/three@0.160.0/**',lambda r:r.fulfill(path='node_modules/three/'+r.request.url.split('@0.160.0/')[1],content_type='text/javascript'))
    pg.add_init_script('window.manual=true');pg.goto('http://127.0.0.1:8768/rig.html');pg.wait_for_function('window.viewer')
    for n,arg in CASES.items():
        f=[]
        for face,body in pg.evaluate(JS,list(arg)):
            c=Image.new('RGB',(960,360)); c.paste(img(face).crop((140,0,500,360)),(0,0)); c.paste(img(body).crop((20,0,620,360)),(360,0)); f.append(c)
        f[0].save(f'qc/stage-07c/{n}.gif',save_all=True,append_images=f[1:],duration=67,loop=0,optimize=True)
        f[18].save(f'qc/stage-07c/{n}.png')
    b.close()
open('qc/stage-07c/console.log','w').write('\n'.join(errors) or 'tidak ada error')
print('errors',errors[:3])
