# Rekam EV-03 dari aplikasi asli (16:9, waktu nyata) -> GIF + lembar frame.
import http.server,threading,functools,io,time
from playwright.sync_api import sync_playwright
from PIL import Image,ImageDraw
class Q(http.server.SimpleHTTPRequestHandler):
    def log_message(s,*a): pass
srv=http.server.ThreadingHTTPServer(('127.0.0.1',8775),functools.partial(Q,directory='.'));threading.Thread(target=srv.serve_forever,daemon=True).start()
with sync_playwright() as p:
    b=p.chromium.launch(args=['--use-gl=swiftshader','--enable-unsafe-swiftshader']);pg=b.new_page(viewport={'width':640,'height':900});err=[]
    pg.on('pageerror',lambda e:err.append(str(e)));pg.on('console',lambda m:m.type=='error' and err.append(m.text))
    pg.route('https://cdn.jsdelivr.net/npm/three@0.160.0/**',lambda r:r.fulfill(path='node_modules/three/'+r.request.url.split('@0.160.0/')[1],content_type='text/javascript'))
    pg.goto('http://127.0.0.1:8775/index.html');pg.wait_for_function('window.studio',timeout=40000)
    pg.add_style_tag(content='#stage{position:fixed!important;left:0;top:0;width:640px!important;height:360px!important;z-index:99}')
    pg.evaluate("dispatchEvent(new Event('resize'))");pg.wait_for_timeout(3000);pg.click('#sound',force=True)
    pg.evaluate("async()=>{const {episode}=await import('/src/preview/scenes.js'); studio.story('EV-03'); window.T=0; let l=performance.now(); const f=()=>{const n=performance.now(); T+=Math.min(.05,(n-l)/1000); l=n; requestAnimationFrame(f)}; requestAnimationFrame(f)}")
    t0=time.time();F=[]
    while time.time()-t0<150:
        t=pg.evaluate('T')
        if t>52: break
        F.append((t,Image.open(io.BytesIO(pg.screenshot(clip={'x':0,'y':0,'width':640,'height':360}))).convert('RGB')));time.sleep(0.12)
    b.close()
d=[int((F[i+1][0]-F[i][0])*1000) for i in range(len(F)-1)]+[200]
F[0][1].save('qc/stage-11/ev03/ev03.gif',save_all=True,append_images=[f for _,f in F[1:]],duration=d,loop=0,optimize=True)
s=Image.new('RGB',(1600,1080))
for k,at in enumerate([1,5,9.8,10.3,13,18,21.5,24,27,30,32.1,32.6,35,38,41,44.5,46,48,49.5,51.5]):
    im=min(F,key=lambda x:abs(x[0]-at))[1].resize((400,216));ImageDraw.Draw(im).text((5,5),f'{at}s',fill='white');s.paste(im,((k%4)*400,(k//4)*216))
s.save('qc/stage-11/ev03/frames.jpg',quality=80)
print('frames',len(F),'errors',err[:3])
