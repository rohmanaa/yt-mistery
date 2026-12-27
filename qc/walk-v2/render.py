# GIF jalan/lari dengan kamera tetap. Pakai: python3 qc/walk-v2/render.py <folder-keluaran>
import http.server, threading, functools, base64, io, sys, json
from playwright.sync_api import sync_playwright
from PIL import Image
class Q(http.server.SimpleHTTPRequestHandler):
    def log_message(self,*a): pass
srv=http.server.ThreadingHTTPServer(('127.0.0.1',8767),functools.partial(Q,directory='.'));threading.Thread(target=srv.serve_forever,daemon=True).start()
JS='''([who,gait,yaw,dist,sec]) => {
 const V=viewer,q=id=>document.getElementById(id); V.door(''); q('who').value=who; V.load(); const a=V.a, T=V.THREE;
 a.walkTo(0,dist+4,gait); for(let i=0;i<60;i++) a.update(1/60);  // lewati fase mulai
 const z0=a.ch.object.position.z, frames=[]; let sep=0, lift=0, floor=null, t0=a.loco.phase;
 for(let i=0;i<sec*60;i++){ a.update(1/60); a.ch.object.updateMatrixWorld(true);
  const [l,r]=['Left','Right'].map(s=>a.ch.rig[s+'Foot'].getWorldPosition(new T.Vector3()));
  floor=Math.min(floor??9,l.y,r.y); sep=Math.max(sep,Math.abs(l.z-r.z)); lift=Math.max(lift,l.y,r.y);
  if(i%4===0) frames.push(null), frames[frames.length-1]=[l,r,a.ch.object.position.z]; }
 return {z0, z1:a.ch.object.position.z, sep, lift:lift-floor, cycles:a.loco.phase-t0, legs:(a.ch.metrics.LEG.thigh+a.ch.metrics.LEG.shin)*a.ch.object.scale.x};
}'''
CASES={'ari-walking':('ari','jalan',0.75,4),'ari-walking-side':('ari','jalan',-1.5708,4),'lina-walking':('lina','jalan',0.75,4),'lina-walking-side':('lina','jalan',-1.5708,4),'attendant-walking':('attendant','jalan',0.75,4),'ari-running':('ari','lari',-1.5708,3)}
SHOOT='''([who,gait,yaw,dist,sec,z0,z1]) => {
 const V=viewer,q=id=>document.getElementById(id); V.door(''); q('who').value=who; V.load(); const a=V.a;
 a.walkTo(0,dist+4,gait); for(let i=0;i<60;i++) a.update(1/60);
 const len=z1-z0, d=Math.max(5,(len+1.6)/0.95), out=[];
 for(let i=0;i<sec*60;i++){ a.update(1/60); if(i%4===0) out.push(V.shot(yaw,[0,0.9,(z0+z1)/2],d)); }
 return out; }'''
out=sys.argv[1]; stats={}; errors=[]
with sync_playwright() as p:
    b=p.chromium.launch(args=['--use-gl=swiftshader','--enable-unsafe-swiftshader']);pg=b.new_page(viewport={'width':640,'height':360})
    pg.on('pageerror',lambda e:errors.append(str(e))); pg.on('console',lambda m:m.type=='error' and errors.append(m.text))
    pg.route('https://cdn.jsdelivr.net/npm/three@0.160.0/**',lambda r:r.fulfill(path='node_modules/three/'+r.request.url.split('@0.160.0/')[1],content_type='text/javascript'))
    pg.add_init_script('window.manual=true');pg.goto('http://127.0.0.1:8767/rig.html');pg.wait_for_function('window.viewer')
    for n,(who,gait,yaw,sec) in CASES.items():
        dist=40; s=pg.evaluate(JS,[who,gait,yaw,dist,sec])
        u=pg.evaluate(SHOOT,[who,gait,yaw,dist,sec,s['z0'],s['z1']])
        f=[Image.open(io.BytesIO(base64.b64decode(x.split(',')[1]))).convert('RGB') for x in u]
        f[0].save(f'{out}/{n}-v2.gif',save_all=True,append_images=f[1:],duration=[70,70,60]*(len(f)//3)+[70]*(len(f)%3),loop=0,optimize=True)
        stats[n]={'cycles':round(s['cycles'],1),'step/leg':round(s['sep']/s['legs'],2),'lift/leg':round(s['lift']/s['legs'],2)}
    b.close()
print(json.dumps(stats)); print('errors',errors[:3])
