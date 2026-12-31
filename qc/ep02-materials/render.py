# Sebelum/sesudah material dan lampu tepi EP02. Jalankan dari akar repo: python3 qc/ep02-materials/render.py
import http.server, threading, functools, base64, io, json
from playwright.sync_api import sync_playwright
from PIL import Image, ImageDraw, ImageFilter, ImageChops
class Q(http.server.SimpleHTTPRequestHandler):
    extensions_map={**http.server.SimpleHTTPRequestHandler.extensions_map,'.js':'text/javascript'}
    def log_message(self,*a): pass
srv=http.server.ThreadingHTTPServer(('127.0.0.1',0),functools.partial(Q,directory='.'));threading.Thread(target=srv.serve_forever,daemon=True).start()
img=lambda u:Image.open(io.BytesIO(base64.b64decode(u.split(',')[1]))).convert('RGB')
errors=[]
def contrast(pic, ids):
    """Beda luminans rata-rata antara tepi luar bagian gelap dan latar tepat di sebelahnya."""
    L=pic.convert('L'); r,g,b=ids.split(); out={}
    sat=lambda c:Image.eval(c,lambda v:255 if v>200 else 0)
    black=Image.eval(Image.merge('RGB',(r,g,b)).convert('L'),lambda v:255 if v<30 else 0)
    back=ImageChops.lighter(sat(ImageChops.subtract(b,r)),black) # latar biru + lantai hitam
    for name,ch in (('rambut',ImageChops.subtract(r,g)),('celana',ImageChops.subtract(g,r))):
        part=Image.eval(ch,lambda v:255 if v>200 else 0)
        inner=ImageChops.multiply(part,back.filter(ImageFilter.MaxFilter(9)))
        outer=ImageChops.multiply(back,part.filter(ImageFilter.MaxFilter(9)))
        mean=lambda m:(lambda h:sum(i*n for i,n in enumerate(h))/max(1,sum(h)))(L.histogram(mask=m))
        out[name]=round(abs(mean(inner)-mean(outer)),1)
    return out
with sync_playwright() as p:
    br=p.chromium.launch(args=['--no-sandbox','--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']);pg=br.new_page(viewport={'width':1280,'height':720})
    pg.on('pageerror',lambda e:errors.append(str(e))); pg.on('console',lambda m:m.type in ('error','warning') and 'WebGL' in m.text and errors.append(m.text))
    pg.route('https://cdn.jsdelivr.net/npm/three@0.160.0/**',lambda r:r.fulfill(path='node_modules/three/'+r.request.url.split('@0.160.0/')[1],content_type='text/javascript'))
    pg.goto(f'http://127.0.0.1:{srv.server_port}/qc/ep02-materials/stage.html'); pg.wait_for_function('window.ready',timeout=60000)
    views={'depan':{},'serong':{'yaw':0.7},'dekat':{'dist':4.2,'x':0.65,'y':1.3}}
    report={}
    rows=[]
    for name,v in views.items():
        a,b,ids=(img(pg.evaluate('(o)=>shot(o)',{**v,**k})) for k in ({'after':False},{'after':True},{'ids':True}))
        report[name]={'sebelum':contrast(a,ids),'sesudah':contrast(b,ids)}
        row=Image.new('RGB',(1280,360))
        for k,(im,t) in enumerate(((a,'SEBELUM'),(b,'SESUDAH'))):
            s=im.resize((640,360)); d=ImageDraw.Draw(s); d.rectangle((0,0,90,14),fill=(0,0,0)); d.text((4,2),f'{t} {name}',fill=(255,255,0)); row.paste(s,(640*k,0))
        rows.append(row)
    sheet=Image.new('RGB',(1280,1080))
    for i,r in enumerate(rows): sheet.paste(r,(0,360*i))
    sheet.save('qc/ep02-materials/sebelum-sesudah.jpg',quality=92)
    br.close()
json.dump({'kontras_tepi_0_255':report,'galat':errors},open('qc/ep02-materials/metrics.json','w'),indent=1)
print(json.dumps(report),'errors',errors[:4])
