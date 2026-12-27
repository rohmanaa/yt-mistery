# GIF dan lembar sudut pandang dari rig.html. Pakai: python3 qc/stage-07d/render.py [nama...] | arms <file.png>
import http.server, threading, functools, base64, io, sys
from playwright.sync_api import sync_playwright
from PIL import Image, ImageDraw
class Q(http.server.SimpleHTTPRequestHandler):
    def log_message(self,*a): pass
srv=http.server.ThreadingHTTPServer(('127.0.0.1',0),functools.partial(Q,directory='.'));threading.Thread(target=srv.serve_forever,daemon=True).start()
# tiga panel: wajah, seluruh tubuh 3/4, seluruh tubuh sudut kedua
JS='''([who,c]) => {
 const V=viewer,T=V.THREE,q=id=>document.getElementById(id); V.door(''); q('who').value=who; V.load(); const a=V.a;
 a.mood=c.mood; a.walkTo(0,400,'lari'); for(let i=0;i<60;i++) a.update(1/60);
 let sys=null;
 if(c.sense){ const z=a.ch.object.position.z; sys=new V.SixthSenseSystem({sensor:a,anomalies:[{id:'x',position:[3,0,z+22],intensity:c.sense,radius:60}]}); }
 const out=[];
 for(let i=0;i<c.sec*60;i++){ const t=i/60;
  for(const [at,what] of c.script??[]) if(i===Math.round(at*60)) { if(what==='stop') a.set('berhenti'); else if(what==='run') a.walkTo(0,400,'lari'); else a.mood=what; }
  if(sys&&i>30) sys.update(1/60); a.update(1/60); if(i%4) continue; a.ch.object.updateMatrixWorld(true);
  const h=a.ch.rig.Head.getWorldPosition(new T.Vector3()), z=a.ch.object.position.z;
  out.push([V.shot(0.45,[h.x,h.y+0.16,h.z],2.0), V.shot(c.y1??0.75,[0,0.95,z],4.6), V.shot(c.y2??1.57,[0,0.95,z],4.6)]); }
 return out; }'''
# siklus lari Lina dari depan, samping, 3/4: 8 fase
ARMS='''() => { const V=viewer,q=id=>document.getElementById(id); q('who').value='lina'; V.load(); const a=V.a; a.mood='takut';
 a.walkTo(0,400,'lari'); for(let i=0;i<90;i++) a.update(1/60); const out=[];
 for(let i=0;i<8;i++){ for(let j=0;j<5;j++) a.update(1/60); const z=a.ch.object.position.z; out.push([0,1.57,0.75].map(y=>V.shot(y,[0,1.1,z],3.4))); } return out; }'''
S=dict(sec=4.8,mood='normal')
CASES={
 'ari-running-panic':('ari',dict(S,mood='panik')),
 'lina-running-panic':('lina',dict(S,mood='panik')),
 'attendant-running':('attendant',dict(S,mood='waspada')),
 'lina-running-sixthsense-weak':('lina',dict(S,sec=6,sense=0.2)),
 'lina-running-sixthsense-medium':('lina',dict(S,sec=6,sense=0.55)),
 'lina-running-sixthsense-strong':('lina',dict(S,sec=6,sense=0.9)),
 'lina-running-hair-motion':('lina',dict(S,sec=6,mood='takut',y1=2.45,y2=3.14159,script=[[3.5,'stop'],[4.8,'run']])),
 'lina-running-expression-transition':('lina',dict(S,sec=8,script=[[1.6,'takut'],[3.2,'panik'],[4.8,'lelah'],[6.4,'waspada']])),
}
errors=[]
img=lambda u:Image.open(io.BytesIO(base64.b64decode(u.split(',')[1]))).convert('RGB')
with sync_playwright() as p:
    b=p.chromium.launch(args=['--use-gl=swiftshader','--enable-unsafe-swiftshader']);pg=b.new_page(viewport={'width':640,'height':360})
    pg.on('pageerror',lambda e:errors.append(str(e))); pg.on('console',lambda m:m.type=='error' and errors.append(m.text))
    pg.route('https://cdn.jsdelivr.net/npm/three@0.160.0/**',lambda r:r.fulfill(path='node_modules/three/'+r.request.url.split('@0.160.0/')[1],content_type='text/javascript'))
    pg.add_init_script('window.manual=true');pg.goto(f'http://127.0.0.1:{srv.server_port}/rig.html');pg.wait_for_function('window.viewer')
    if sys.argv[1:2]==['arms']:
        rows=pg.evaluate(ARMS); c=Image.new('RGB',(8*240,3*360))
        for i,r in enumerate(rows):
            for j,u in enumerate(r): c.paste(img(u).crop((200,0,440,360)),(i*240,j*360))
        c.save(sys.argv[2])
    else:
        for n,(who,cfg) in CASES.items():
            if sys.argv[1:] and n not in sys.argv[1:]: continue
            f=[]
            for face,a1,a2 in pg.evaluate(JS,[who,cfg]):
                c=Image.new('RGB',(840,360)); c.paste(img(face).crop((180,0,460,360)),(0,0))
                c.paste(img(a1).crop((180,0,460,360)),(280,0)); c.paste(img(a2).crop((180,0,460,360)),(560,0))
                ImageDraw.Draw(c).text((6,6),f'{n}  t={len(f)/15:.1f}s',fill='white'); f.append(c)
            f[0].save(f'qc/stage-07d/gifs/{n}.gif',save_all=True,append_images=f[1:],duration=[70,70,60]*(len(f)//3)+[70]*(len(f)%3),loop=0,optimize=True)
            sh=Image.new('RGB',(2520,1440))
            for i in range(12): sh.paste(f[i*len(f)//12],((i%3)*840,(i//3)*360))
            sh.resize((1260,720)).save(f'qc/stage-07d/frames/{n}.jpg',quality=80)
        open('qc/stage-07d/console.log','w').write('\n'.join(errors) or 'tidak ada error')
    b.close()
print('errors',errors[:3])
