# Lembar kontak cut dari aplikasi asli: frame tepat sebelum dan sesudah tiap pergantian shot.
#   python3 tools/cut-sheet.py /folder/keluaran EV-05 EV-06   (dari akar repo)
import http.server, threading, functools, sys, base64, io, json
from playwright.sync_api import sync_playwright
from PIL import Image, ImageDraw
class Q(http.server.SimpleHTTPRequestHandler):
    def log_message(self,*a): pass
srv=http.server.ThreadingHTTPServer(('127.0.0.1',0),functools.partial(Q,directory='.'));threading.Thread(target=srv.serve_forever,daemon=True).start()
out,ids=sys.argv[1],sys.argv[2:]
JS='''(id)=>{const S=studio,P=S.player; S.story(id); P.setPaused(true); const e=P.events[0];
 const cuts=[...new Set(e.steps.filter(s=>s.shot||s.page?.black).map(s=>s.at))].sort((a,b)=>a-b);
 const small=document.createElement('canvas'); small.width=384; small.height=216; const g=small.getContext('2d');
 const grab=()=>{S.engine.render(); g.drawImage(S.engine.renderer.domElement,0,0,384,216); return small.toDataURL('image/jpeg',0.85);};
 const want=[]; for(const c of cuts){ if(c>0.2) want.push([c-0.1,'sebelum',c]); want.push([Math.min(e.duration-0.05,c+0.15),'sesudah',c]); } want.push([e.duration-0.1,'akhir',e.duration]);
 want.sort((a,b)=>a[0]-b[0]);
 const res=[]; for(const [t,tag,c] of want){ let guard=0; while(P.time<t-1e-3 && guard++<9000){P.tick(); if(!P.playing)break;} res.push([tag,c,S.manager.id,grab()]); }
 return res;}'''
errors=[]
with sync_playwright() as p:
    b=p.chromium.launch(args=['--no-sandbox','--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']);pg=b.new_page(viewport={'width':800,'height':1000})
    pg.set_default_timeout(280000)
    pg.on('pageerror',lambda e:errors.append(str(e))); pg.on('console',lambda m:m.type=='error' and errors.append(m.text))
    pg.route('https://cdn.jsdelivr.net/npm/three@0.160.0/**',lambda r:r.fulfill(path='node_modules/three/'+r.request.url.split('@0.160.0/')[1],content_type='text/javascript'))
    pg.route('**/favicon.ico',lambda r:r.fulfill(status=204))
    pg.goto(f'http://127.0.0.1:{srv.server_port}/index.html'); pg.wait_for_function('window.studio && studio.manager.world',timeout=60000); pg.wait_for_timeout(1500)
    for eid in ids:
        rows=pg.evaluate(JS,eid)
        cols=4; W,H=384,216; sheet=Image.new('RGB',(W*cols,H*((len(rows)+cols-1)//cols)))
        for i,(tag,c,scene,u) in enumerate(rows):
            im=Image.open(io.BytesIO(base64.b64decode(u.split(',')[1]))).convert('RGB'); d=ImageDraw.Draw(im)
            d.rectangle((0,0,230,13),fill=(0,0,0)); d.text((3,1),f'{eid} {tag} cut {c:.1f}s {scene}',fill=(255,255,0))
            sheet.paste(im,(W*(i%cols),H*(i//cols)))
        sheet.save(f'{out}/{eid}.jpg',quality=88); print(eid,len(rows))
    b.close()
print('errors',errors[:5])
