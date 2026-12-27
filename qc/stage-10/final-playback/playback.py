# Pakai: python3 qc/stage-10/final-playback/playback.py A|B  (A = tombol "Putar semua" EV-01..05, B = EV-06..09; 2x)
import http.server,threading,functools,time,sys,json,io
from playwright.sync_api import sync_playwright
from PIL import Image,ImageStat
part=sys.argv[1]; O='qc/stage-10/final-playback'
class Q(http.server.SimpleHTTPRequestHandler):
    def log_message(s,*a): pass
srv=http.server.ThreadingHTTPServer(('127.0.0.1',8769),functools.partial(Q,directory='.'));threading.Thread(target=srv.serve_forever,daemon=True).start()
with sync_playwright() as p:
    b=p.chromium.launch(args=['--use-gl=swiftshader','--enable-unsafe-swiftshader','--autoplay-policy=no-user-gesture-required']);pg=b.new_page(viewport={'width':390,'height':844})
    con=[];net=[]
    pg.on('console',lambda m:m.type in('error','warning') and con.append(f'{m.type}: {m.text[:200]}'));pg.on('pageerror',lambda e:con.append('pageerror: '+str(e)))
    pg.on('requestfailed',lambda r:net.append('FAILED '+r.url));pg.on('response',lambda r:r.status>=400 and net.append(f'{r.status} {r.url}'))
    pg.route('https://cdn.jsdelivr.net/npm/three@0.160.0/**',lambda r:r.fulfill(path='node_modules/three/'+r.request.url.split('@0.160.0/')[1],content_type='text/javascript'))
    pg.goto('http://127.0.0.1:8769/index.html');pg.wait_for_function('window.studio',timeout=40000);pg.wait_for_timeout(1500)
    pg.click('#sound'); pg.select_option('#speed','2')
    pg.evaluate('''async(part)=>{
      const {episode}=await import('/src/preview/scenes.js'); const S=window.log={events:[],captions:[],vis:[],fps:0,done:false};
      let last=performance.now(),t=0,ev='',cap='',vis={},n=0; const start=last;
      const f=()=>{const now=performance.now(); t+=Math.min(.05,(now-last)/1000)*2; last=now; n++; S.fps=n/(now-start)*1000;
        const e=document.querySelector('#story [aria-pressed="true"]')?.textContent||'';
        if(e!==ev){ev=e;S.events.push([+t.toFixed(1),e,studio.manager.id]);}
        const c=document.querySelector('#caption').textContent; if(c!==cap){cap=c;S.captions.push([+t.toFixed(1),ev,c]);}
        for(const [k,a] of Object.entries(studio.manager.actors||{})){const v=a.ch.object.visible; if(vis[k]!==undefined&&vis[k]!==v) S.vis.push([+t.toFixed(1),ev,studio.manager.id,k,v]); vis[k]=v;}
        requestAnimationFrame(f)}; requestAnimationFrame(f);
      const T=episode.timeline;
      if(part==='A') [...document.querySelectorAll('#story button')][0].click();
      else { const go=i=>T[i]?studio.story(T[i],()=>go(i+1)):(S.done=true); go(5); }
      S.titles=T.map(e=>e.title);
    }''',part)
    shots=[];t0=time.time();dark=[]
    while time.time()-t0<240:
        s=pg.evaluate('({done:log.done,n:log.events.filter(e=>e[1]).length,last:log.events.at(-1)?.[1],title:log.titles?.[5]})')
        if part=='B' and s['done']: break
        if part=='A' and s['last']==s['title']: break
        im=Image.open(io.BytesIO(pg.locator('#stage').screenshot())).convert('RGB')
        m=sum(ImageStat.Stat(im).mean)/3; shots.append((s['last'],im.resize((130,int(130*im.height/im.width)))))
        if m<12: dark.append([round(time.time()-t0,1),s['last'],round(m,1)])
        pg.wait_for_timeout(2500)
    res=pg.evaluate('log'); res.update(dark=dark,console=con,network=net,wall=round(time.time()-t0))
    b.close()
json.dump(res,open(f'{O}/playback-{part}.json','w'),ensure_ascii=False,indent=1)
w,h=shots[0][1].size;sheet=Image.new('RGB',(w*10,h*((len(shots)+9)//10)))
for i,(_,im) in enumerate(shots): sheet.paste(im,((i%10)*w,(i//10)*h))
sheet.save(f'{O}/frames-{part}.jpg',quality=70)
print(part,'wall',res['wall'],'fps',round(res['fps']),'events',res['events'],'\ncaptions',len([c for c in res['captions'] if c[2]]),'vis',res['vis'],'\ndark',dark[:8],'\nnet',net[:4],'\nconsole',[c for c in con if 'ReadPixels' not in c][:4],len(con))
