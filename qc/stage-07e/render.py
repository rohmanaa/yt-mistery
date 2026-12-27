# Ancaman yang sama untuk tiga karakter, berdampingan tanpa label: Ari, Lina, Attendant.
import http.server, threading, functools, base64, io
from playwright.sync_api import sync_playwright
from PIL import Image
class Q(http.server.SimpleHTTPRequestHandler):
    def log_message(self,*a): pass
srv=http.server.ThreadingHTTPServer(('127.0.0.1',0),functools.partial(Q,directory='.'));threading.Thread(target=srv.serve_forever,daemon=True).start()
JS='''(who) => { const V=viewer,T=V.THREE,q=id=>document.getElementById(id); q('who').value=who; V.load(); const a=V.a;
 a.walkTo(0,400,'lari'); for(let i=0;i<90;i++) a.update(1/60); const out=[];
 for(let i=0;i<420;i++){ if(i===72) a.mood='takut'; if(i===192) a.mood='panik'; if(i===312) a.mood='normal';
  a.update(1/60); if(i%4) continue; a.ch.object.updateMatrixWorld(true);
  const h=a.ch.rig.Head.getWorldPosition(new T.Vector3()), z=a.ch.object.position.z;
  out.push([V.shot(0.4,[h.x,h.y+0.15,h.z],2.4), V.shot(0.85,[0,1.05,z],5)]); } return out; }'''
img=lambda u:Image.open(io.BytesIO(base64.b64decode(u.split(',')[1]))).convert('RGB').crop((180,0,460,360))
errors=[]
with sync_playwright() as p:
    b=p.chromium.launch(args=['--use-gl=swiftshader','--enable-unsafe-swiftshader']);pg=b.new_page(viewport={'width':640,'height':360})
    pg.on('pageerror',lambda e:errors.append(str(e))); pg.on('console',lambda m:m.type=='error' and errors.append(m.text))
    pg.route('https://cdn.jsdelivr.net/npm/three@0.160.0/**',lambda r:r.fulfill(path='node_modules/three/'+r.request.url.split('@0.160.0/')[1],content_type='text/javascript'))
    pg.add_init_script('window.manual=true');pg.goto(f'http://127.0.0.1:{srv.server_port}/rig.html');pg.wait_for_function('window.viewer')
    runs=[pg.evaluate(JS,w) for w in ('ari','lina','attendant')]; b.close()
frames=[]
for row in zip(*runs):
    c=Image.new('RGB',(840,720))
    for i,(face,body) in enumerate(row): c.paste(img(face),(i*280,0)); c.paste(img(body),(i*280,360))
    frames.append(c)
frames[0].save('qc/stage-07e/compare-threat.gif',save_all=True,append_images=frames[1:],duration=67,loop=0,optimize=True)
sheet=Image.new('RGB',(840*6,720))
for i,n in enumerate((10,22,40,58,82,100)): sheet.paste(frames[n],(i*840,0))
W=sheet.crop((0,0,2520,720)); X=sheet.crop((2520,0,5040,720)); out=Image.new('RGB',(2520,1440)); out.paste(W,(0,0)); out.paste(X,(0,720)); out.resize((1260,720)).save('qc/stage-07e/compare-frames.jpg',quality=85)
open('qc/stage-07e/console.log','w').write('\n'.join(errors) or 'tidak ada error'); print('errors',errors[:3])
