# Lembar emosi 4 karakter + GIF gerak, dari rig asli (rig.html).
import http.server,threading,functools,base64,io
from playwright.sync_api import sync_playwright
from PIL import Image,ImageDraw
class Q(http.server.SimpleHTTPRequestHandler):
    def log_message(s,*a): pass
srv=http.server.ThreadingHTTPServer(('127.0.0.1',8783),functools.partial(Q,directory='.'));threading.Thread(target=srv.serve_forever,daemon=True).start()
JS='''async([who,names])=>{ const V=viewer,T=V.THREE,q=id=>document.getElementById(id); V.door(''); q('who').value=who; V.load(); const a=V.a;
 for(let i=0;i<30;i++)a.update(1/30); const H=new T.Box3().setFromObject(a.ch.object).max.y, still=[], move=[];
 const shot=()=>{a.ch.object.updateMatrixWorld(true); return V.shot(0.35,[0,H*0.62,0],H*1.75)};
 for(const n of names){ a.emotion=n; for(let i=0;i<50;i++){a.update(1/30); if(who==='ari'&&i%3===0) move.push([n,shot()]);} still.push(shot()); }
 return {still,move,label:names.map(n=>n)}; }'''
img=lambda u:Image.open(io.BytesIO(base64.b64decode(u.split(',')[1]))).convert('RGB').crop((160,0,480,360))
names=['datar','senyum','murka','sedih','menangis','malu','kesal','kaget','takut','bingung','halo','girang','suka','benci','tunduk','dominan']
with sync_playwright() as p:
    b=p.chromium.launch(args=['--use-gl=swiftshader','--enable-unsafe-swiftshader']);pg=b.new_page(viewport={'width':640,'height':360});err=[]
    pg.on('pageerror',lambda e:err.append(str(e)))
    pg.route('https://cdn.jsdelivr.net/npm/three@0.160.0/**',lambda r:r.fulfill(path='node_modules/three/'+r.request.url.split('@0.160.0/')[1],content_type='text/javascript'))
    pg.add_init_script('window.manual=true');pg.goto('http://127.0.0.1:8783/rig.html');pg.wait_for_function('window.viewer')
    for who in ['ari','lina','father','mother']:
        r=pg.evaluate(JS,[who,['e '+n for n in names]])
        s=Image.new('RGB',(320*8,720))
        for i,u in enumerate(r['still']):
            c=img(u);ImageDraw.Draw(c).text((8,8),names[i],fill='white');s.paste(c,((i%8)*320,(i//8)*360))
        s.resize((1792,504)).save(f'qc/ep02-humanity/emosi-{who}.jpg',quality=85)
        if r['move']:
            f=[]
            for n,u in r['move']:
                c=img(u);ImageDraw.Draw(c).text((8,8),n[2:],fill='white');f.append(c)
            f[0].save('qc/ep02-humanity/emosi-ari.gif',save_all=True,append_images=f[1:],duration=100,loop=0,optimize=True)
    b.close()
print('errors',err[:3])
