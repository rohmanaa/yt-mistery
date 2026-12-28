# Playback sambungan antar event: python3 qc/continuity/run.py EV-01 EV-02 <detik ekor> <detik kepala>
import http.server,threading,functools,base64,io,sys,json
from playwright.sync_api import sync_playwright
from PIL import Image,ImageDraw
class Q(http.server.SimpleHTTPRequestHandler):
    def log_message(self,*a): pass
s=http.server.ThreadingHTTPServer(('127.0.0.1',0),functools.partial(Q,directory='.'));threading.Thread(target=s.serve_forever,daemon=True).start()
a,b,tail,head=sys.argv[1],sys.argv[2],float(sys.argv[3]),float(sys.argv[4]); err=[]
with sync_playwright() as p:
    br=p.chromium.launch(args=['--use-gl=swiftshader','--enable-unsafe-swiftshader']);pg=br.new_page(viewport={'width':640,'height':360})
    pg.on('pageerror',lambda e:err.append(str(e)))
    pg.route('https://cdn.jsdelivr.net/npm/three@0.160.0/**',lambda r:r.fulfill(path='node_modules/three/'+r.request.url.split('@0.160.0/')[1],content_type='text/javascript'))
    pg.goto(f'http://127.0.0.1:{s.server_port}/qc/continuity/play.html');pg.wait_for_function('!!window.ready',timeout=60000)
    dur=pg.evaluate("async id=>(await import('/src/preview/scenes.js')).episode.timeline.find(e=>e.id===id).duration",a)
    A=pg.evaluate('([i,f,t])=>play(i,f,t)',[a,dur-tail,999]); B=pg.evaluate('([i,f,t])=>play(i,f,t)',[b,0.05,head]); br.close()
img=lambda x:Image.open(io.BytesIO(base64.b64decode(x.split(',')[1]))).convert('RGB').resize((640,360))
fr=[]
for eid,R in ((a,A),(b,B)):
    for f in R['out']:
        c=img(f['img']); ImageDraw.Draw(c).text((8,8),f"{eid} {f['t']:.1f}s",fill='white'); fr.append(c)
name=f'{a}_{b}'
fr[0].save(f'qc/continuity/{name}.gif',save_all=True,append_images=fr[1:],duration=125,loop=0,optimize=True)
n=len(A['out']); picks=[int(n*k) for k in (0.05,0.3,0.55,0.72,0.9)]+[n-1,n,n+8,n+20,n+34,n+50,len(fr)-1]
sh=Image.new('RGB',(1920,1440))
for i,k in enumerate(picks): sh.paste(fr[min(k,len(fr)-1)],((i%3)*640,(i//3)*360))
sh.resize((1280,960)).save(f'qc/continuity/{name}.jpg',quality=85)
print('frames',len(fr),'errors',err[:3],'akhir',A['out'][-1]['pos'],'awal',B['out'][0]['pos'])
