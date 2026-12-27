# Bukti visual Stage 07F. Jalankan dari akar repo: python3 qc/stage-07f/render.py (CHROME=path opsional)
import sys, http.server, threading, functools, base64, io, os
from playwright.sync_api import sync_playwright
from PIL import Image, ImageDraw
class Q(http.server.SimpleHTTPRequestHandler):
    def log_message(self,*a): pass
srv=http.server.ThreadingHTTPServer(('127.0.0.1',0),functools.partial(Q,directory='.'));threading.Thread(target=srv.serve_forever,daemon=True).start()
JS='''([who,script,sil,face]) => { const V=viewer,T=V.THREE,q=id=>document.getElementById(id); q('who').value=who; V.door(''); V.load();
 let a=V.a, sys=null; if(sil) V.silhouette(); a.update(1/60); a.ch.object.updateMatrixWorld(true);
 const H=new T.Box3().setFromObject(a.ch.object).max.y, out=[]; let n=0;
 for(const [label,cmd,sec,sense] of script){
  if(cmd){ if(cmd.startsWith('mood:')) a.mood=cmd.slice(5); else if(cmd.includes('pintu')){ V.door(cmd); V.lab.group.visible=false; a=V.a; if(sil) V.silhouette(); } else a.set(cmd); }
  if(sense) sys=new V.SixthSenseSystem({sensor:a,anomalies:[{id:label,position:[a.ch.object.position.x+2,0,a.ch.object.position.z+2],intensity:sense,radius:20}]});
  for(let i=0;i<sec*60;i++,n++){ sys&&sys.update(1/60); a.update(1/60); if(sil){ if(a.ch.accessory) a.ch.accessory.visible=false; for(const p of Object.values(a.ch.props)) if(p) p.visible=false; }
   if(n%6) continue; a.ch.object.updateMatrixWorld(true); const o=a.ch.object.position, h=a.ch.rig.Head.getWorldPosition(new T.Vector3()), y=a.ch.object.rotation.y;
   out.push([label,[0,Math.PI/2,Math.PI/4].map(v=>face?V.shot(v*0.8+y,[h.x,h.y+0.12,h.z],1.9):V.shot(v+y,[o.x,H*0.5,o.z],H*2.35))]); } }
 return out; }'''
BODY=[('idle','idle',2.5,0),('walk','jalan',2,0),('run','lari',2,0),('fear','takut',2.5,0),('shock','kaget',2,0),('recovery','pulih',2.5,0)]
TRANS=[('idle > fear','takut',2.2,0),('recovery','pulih',2,0),('walk','jalan',1.5,0),('walk > shock','kaget',2,0),('run','lari',1.5,0),('run > panic','mood:panik',2,0),('recovery','mood:normal',1.5,0),('stop','idle',1.5,0)]
SENSE=[('idle weak','idle',3,0.2),('walk medium','jalan',3,0.55),('run medium','lari',3.5,0.55),('door strong','buka pintu',5,0.9),('fear strong','takut',3,0.9)]
FACE=[('neutral','idle',4,0),('fear','takut',3,0),('shock','kaget',2,0),('sense strong','idle',3,0.9),('recovery','pulih',4,0)]
def img(u): return Image.open(io.BytesIO(base64.b64decode(u.split(',')[1]))).convert('RGB').crop((200,0,440,360))
def save(name,rows,titles,cols=None):
    frames=[]
    for i in range(min(map(len,rows))):
        c=Image.new('RGB',(720,len(rows)*360))
        for r,row in enumerate(rows):
            for j,u in enumerate(row[i][1]): c.paste(img(u),(j*240,r*360))
            d=ImageDraw.Draw(c); d.rectangle((0,r*360,190,r*360+16),fill=(0,0,0)); d.text((4,r*360+3),f'{titles[r]}  {row[i][0]}',fill=(255,255,255))
        frames.append(c)
    frames[0].save(f'qc/stage-07f/{name}.gif',save_all=True,append_images=frames[1:],duration=100,loop=0,optimize=True)
    # lembar tinjauan: satu frame menjelang akhir tiap segmen
    last={}
    for i,(label,_) in enumerate(rows[0][:len(frames)]): last.setdefault(label,[]).append(i)
    picks=[frames[v[int(len(v)*.8)]] for v in last.values()]
    sheet=Image.new('RGB',(720*len(picks),len(rows)*360))
    for i,f in enumerate(picks): sheet.paste(f,(i*720,0))
    sheet.save(f'qc/stage-07f/{name}.jpg',quality=85)
errors=[]
with sync_playwright() as p:
    b=p.chromium.launch(executable_path=os.environ.get('CHROME'),args=['--no-sandbox','--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--no-zygote','--single-process']);pg=b.new_page(viewport={'width':640,'height':360})
    pg.on('pageerror',lambda e:errors.append(str(e))); pg.on('console',lambda m:m.type=='error' and errors.append(m.text))
    pg.route('https://cdn.jsdelivr.net/npm/three@0.160.0/**',lambda r:r.fulfill(path='node_modules/three/'+r.request.url.split('@0.160.0/')[1],content_type='text/javascript'))
    pg.add_init_script('window.manual=true');pg.goto(f'http://127.0.0.1:{srv.server_port}/rig.html');pg.wait_for_function('window.viewer')
    run=lambda who,s,sil=False,face=False: pg.evaluate(JS,[who,s,sil,face])
    C=('ari','lina','attendant'); only=sys.argv[1:]
    def want(n): return not only or n in only
    if want('silhouette'): save('character-silhouette-comparison',[run(w,BODY,True) for w in C],C)
    for w in C:
        if want(w): save(f'{w}-body-language',[run(w,BODY)],[w])
    if want('transition'): save('universal-reaction-transition',[run(w,TRANS) for w in C],C)
    if want('sense'): save('lina-sixthsense-body-language',[run('lina',SENSE)],['lina'])
    if want('face'): save('attendant-unreadable-expression',[run('attendant',FACE,False,True)],['attendant'])
    b.close()
open(f"qc/stage-07f/console{'-'+only[0] if only else ''}.log",'w').write('\n'.join(errors) or 'tidak ada error'); print('errors',errors[:5])
