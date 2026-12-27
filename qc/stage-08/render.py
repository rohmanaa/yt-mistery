# Bukti visual Stage 08. Jalankan dari akar repo: python3 qc/stage-08/render.py (CHROME=path opsional)
# Panel kiri: close-up wajah. Panel kanan: seluruh tubuh pada resolusi asli (tanpa pembesaran).
import http.server, threading, functools, base64, io, os
from playwright.sync_api import sync_playwright
from PIL import Image, ImageDraw
class Q(http.server.SimpleHTTPRequestHandler):
    def log_message(self,*a): pass
srv=http.server.ThreadingHTTPServer(('127.0.0.1',0),functools.partial(Q,directory='.'));threading.Thread(target=srv.serve_forever,daemon=True).start()
JS='''([kind,sec]) => { const V=viewer,T=V.THREE,q=id=>document.getElementById(id); V.door(''); q('who').value='lina'; V.load(); const a=V.a, o=a.ch.object;
 for(let i=0;i<60;i++) a.update(1/60);
 let sys=null; const anomaly=(ability,intensity)=>new V.SixthSenseSystem({sensor:a,anomalies:[{id:'qc',ability,intensity,radius:20,position:[o.position.x+1,0,o.position.z+2]}]});
 if(kind==='sense') sys=anomaly('anomalySense',0.2);
 if(kind==='other') a.otherPresence();
 if(kind==='return'){ a.otherPresence(); for(let i=0;i<260;i++) a.update(1/60); }
 if(kind==='full') a.set('jalan');
 const out=[];
 for(let i=0;i<sec*60;i++){
  if(kind==='full'&&i===90) sys=anomaly('otherPresence',0.9);
  if(kind==='return'&&i===60) a.returnToNormal();
  sys&&sys.update(1/60); a.update(1/60); if(i%6) continue;
  o.updateMatrixWorld(true); const h=a.ch.rig.Head.getWorldPosition(new T.Vector3()), p=o.position;
  out.push([a.state, a.eyes.mode, a.eyes.level.toFixed(2), V.shot(0.22,[h.x,h.y+0.16,h.z],1.85), V.shot(0.45,[p.x,0.95,p.z],4.3)]); }
 return out; }'''
CASES={'lina-eye-normal':('normal',3),'lina-eye-sixth-sense':('sense',5),'lina-eye-other-presence':('other',9),'lina-other-presence-full-body':('full',11),'lina-return-to-normal':('return',4.5)}
img=lambda u:Image.open(io.BytesIO(base64.b64decode(u.split(',')[1]))).convert('RGB')
errors=[];notes=[]
with sync_playwright() as p:
    b=p.chromium.launch(executable_path=os.environ.get('CHROME'),args=['--no-sandbox','--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']);pg=b.new_page(viewport={'width':640,'height':360})
    pg.on('pageerror',lambda e:errors.append(str(e))); pg.on('console',lambda m:m.type=='error' and errors.append(m.text))
    pg.route('https://cdn.jsdelivr.net/npm/three@0.160.0/**',lambda r:r.fulfill(path='node_modules/three/'+r.request.url.split('@0.160.0/')[1],content_type='text/javascript'))
    pg.add_init_script('window.manual=true');pg.goto(f'http://127.0.0.1:{srv.server_port}/rig.html');pg.wait_for_function('window.viewer')
    for name,(kind,sec) in CASES.items():
        frames=[]
        for state,mode,level,face,body in pg.evaluate(JS,[kind,sec]):
            c=Image.new('RGB',(720,360)); c.paste(img(face).crop((140,0,500,360)),(0,0)); c.paste(img(body).crop((140,0,500,360)),(360,0))
            d=ImageDraw.Draw(c); d.rectangle((0,0,260,16),fill=(0,0,0)); d.text((4,3),f'{state}  mata: {mode} {level}',fill=(255,255,255))
            frames.append(c)
        frames[0].save(f'qc/stage-08/{name}.gif',save_all=True,append_images=frames[1:],duration=100,loop=0)
        notes.append((name,len(frames)))
        n=len(frames); sheet=Image.new('RGB',(720*3,360*2))
        for i in range(6): sheet.paste(frames[min(n-1,int(n*(i+0.5)/6))],(720*(i%3),360*(i//3)))
        sheet.save(f'/tmp/{name}.jpg',quality=92)
    b.close()
open('qc/stage-08/console.log','w').write('\n'.join(errors) or 'tidak ada error'); print(notes,'errors',errors[:5])
