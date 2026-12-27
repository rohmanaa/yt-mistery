# Pakai: render.py before|after
import http.server,threading,functools,base64,io,sys
from playwright.sync_api import sync_playwright
from PIL import Image,ImageDraw
O='qc/stage-10/character-animation'; mode=sys.argv[1]
class Q(http.server.SimpleHTTPRequestHandler):
    def log_message(s,*a): pass
srv=http.server.ThreadingHTTPServer(('127.0.0.1',8772),functools.partial(Q,directory='.'));threading.Thread(target=srv.serve_forever,daemon=True).start()
# rotasi kepala: [detik, tunduk, toleh] dalam radian
SETUP='''async()=>{ const V=viewer,T=V.THREE,q=id=>document.getElementById(id);
 window.pick=(w)=>{V.door('');q('who').value=w;V.load();for(let i=0;i<60;i++)V.a.update(1/60);};
 window.head=(yaw,pitch,view,who)=>{const r=V.a.ch.rig; r.Neck.rotation.y=yaw*.6; r.Head.rotation.y=yaw*.4; r.Head.rotation.x=pitch; V.a.ch.object.updateMatrixWorld(true);
   const h=r.Head.getWorldPosition(new T.Vector3()); return V.shot(view,[h.x,h.y-0.05,h.z],2.3);}; }'''
TALK='''async([lines,turn])=>{ const {speak}=await import('/src/characters/shared/speech.js'); const V=viewer,T=V.THREE;
 const chars={}; const {createVoxelCharacter}=await import('/src/characters/shared/CharacterBuilder.js'); const {AnimationController}=await import('/src/characters/shared/AnimationController.js');
 V.door(''); document.getElementById('who').value='ari'; V.load(); chars.ari=V.a; chars.lina=new AnimationController(createVoxelCharacter(V.CAST.lina)); V.scene.add(chars.lina.ch.object);
 chars.ari.ch.object.position.x=-0.7; chars.lina.ch.object.position.x=0.7;
 const out=[]; let t=0,k=0,next=0.3,end=0;
 while(k<lines.length||t<end){ if(k<lines.length&&t>=next){const [w,s]=lines[k++]; const d=speak(chars[w].ch,s); end=t+d+0.6; next=end;
     if(turn){const o=w==='ari'?chars.lina:chars.ari; chars[w].look(o.ch.object.position.clone().setY(1.4)); }}
   for(const a of Object.values(chars)) a.update(1/60); t+=1/60;
   if(Math.round(t*60)%4===0){ for(const a of Object.values(chars)) a.ch.object.updateMatrixWorld(true); out.push(V.shot(0,[0,1.3,0],3.6)); } }
 V.scene.remove(chars.lina.ch.object); return out; }'''
img=lambda u:Image.open(io.BytesIO(base64.b64decode(u.split(',')[1]))).convert('RGB')
def gif(n,f): f[0].save(f'{O}/{n}.gif',save_all=True,append_images=f[1:],duration=67,loop=0,optimize=True)
with sync_playwright() as p:
    b=p.chromium.launch(args=['--use-gl=swiftshader','--enable-unsafe-swiftshader']);pg=b.new_page(viewport={'width':640,'height':360});err=[]
    pg.on('pageerror',lambda e:err.append(str(e)));pg.on('console',lambda m:m.type=='error' and err.append(m.text))
    pg.route('https://cdn.jsdelivr.net/npm/three@0.160.0/**',lambda r:r.fulfill(path='node_modules/three/'+r.request.url.split('@0.160.0/')[1],content_type='text/javascript'))
    pg.add_init_script('window.manual=true');pg.goto('http://127.0.0.1:8772/rig.html');pg.wait_for_function('window.viewer');pg.evaluate(SETUP)
    pg.evaluate("pick('lina')")
    crop=lambda u:img(u).crop((140,0,500,360))
    rows=[[crop(pg.evaluate(f'head(0,0,{v})')) for v in (0,1.5708,0.75,3.1416)], [crop(pg.evaluate(f'head({y},{x},0)')) for y,x in ((1.1,0),(-1.1,0),(0,.3),(0,-.3))]]
    s=Image.new('RGB',(1440,720))
    for r,row in enumerate(rows):
        for i,c in enumerate(row): s.paste(c,(360*i,360*r))
    s.save(f'{O}/lina-head-{mode}.png')
    if mode=='after':
        seq=[]
        for y,x in [(1.1,0),(-1.1,0),(0,-.3),(0,.3)]:
            for i in list(range(0,11))+list(range(9,-1,-1)): seq.append(crop(pg.evaluate(f'head({y*i/10},{x*i/10},0.35)')))
        gif('lina-head-rotation',seq)
        A='Ini dia, Rivermist Hotel.'; B='Lampunya menyala. Katanya sudah lama kosong.'
        for n,l,turn in (('lipsync-ari',[['ari',A]],False),('lipsync-lina',[['lina',B]],False),('combined',[['lina',B],['ari',A]],True)):
            gif(n,[img(u) for u in pg.evaluate(TALK,[l,turn])])
    b.close()
print(mode,'errors',err[:3])
