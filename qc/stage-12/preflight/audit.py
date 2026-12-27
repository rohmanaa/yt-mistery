import http.server,threading,functools,json
from playwright.sync_api import sync_playwright
class Q(http.server.SimpleHTTPRequestHandler):
    def log_message(self,*a): pass
s=http.server.ThreadingHTTPServer(('127.0.0.1',0),functools.partial(Q,directory='.'));threading.Thread(target=s.serve_forever,daemon=True).start()
with sync_playwright() as p:
    b=p.chromium.launch(args=['--use-gl=swiftshader','--enable-unsafe-swiftshader']);pg=b.new_page();err=[]
    pg.on('pageerror',lambda e:err.append(str(e)))
    pg.route('https://cdn.jsdelivr.net/npm/three@0.160.0/**',lambda r:r.fulfill(path='node_modules/three/'+r.request.url.split('@0.160.0/')[1],content_type='text/javascript'))
    pg.goto(f'http://127.0.0.1:{s.server_port}/qc/stage-12/preflight/lipsync.html');pg.wait_for_function('!!window.audit')
    out={f'EV-0{i}':pg.evaluate('(i)=>audit(i)',f'EV-0{i}') for i in range(1,10)}
    json.dump(out,open('qc/stage-12/preflight/lipsync.json','w'),ensure_ascii=False,indent=1)
    for k,v in out.items():
        print(k,'baris',len(v),'| mulut bergerak',sum(x['shapes']>=3 for x in v),'| terlihat >=70%',sum(x['seen']>=.7 for x in v),'| terlihat <30%',sum(x['seen']<.3 for x in v))
    print('errors',err[:3]); b.close()
