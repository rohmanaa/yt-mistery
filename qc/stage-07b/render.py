# Render GIF dari rig dan animasi asli (rig.html). Jalankan dari akar repo setelah npm install.
import http.server, threading, functools, base64, io, json
from playwright.sync_api import sync_playwright
from PIL import Image
class Q(http.server.SimpleHTTPRequestHandler):
    def log_message(self,*a): pass
srv=http.server.ThreadingHTTPServer(('127.0.0.1',8766),functools.partial(Q,directory='.'));threading.Thread(target=srv.serve_forever,daemon=True).start()
JS='''([name,yawOff]) => {
 const V=viewer, T=V.THREE, q=id=>document.getElementById(id);
 const who = name.startsWith('ari')?'ari':name.startsWith('attendant')?'attendant':'lina';
 V.door(''); q('who').value=who; V.load(); let a=V.a; const o=a.ch.object;
 let ev=[], end=4, z0=0, z1=0, isDoor=name==='lina-door-interaction';
 if (name.endsWith('walking')) { ev=[[0,()=>a.walkTo(0,5,'jalan')]]; end=4.5; z1=5; }
 if (name==='ari-walking-running') { ev=[[0,()=>a.walkTo(0,30,'jalan')],[2,()=>a.walkTo(0,30,'lari')],[4.5,()=>a.set('berhenti')]]; end=6; z1=11; }
 if (name==='ari-shock-reaction') { ev=[[0.7,()=>a.set('kaget')]]; end=4.2; z1=-1.2; }
 if (name==='lina-backward-step') { ev=[[0.7,()=>a.set('kaget')]]; end=4; z1=-1; }
 if (name==='lina-shock-reaction') { const r={...V.CAST.lina.sense.reactions.strong};
   ev=[[0,()=>a.walkTo(0,8,'jalan')],[1.8,()=>a.play('Sensing',{reaction:r,target:new T.Vector3(2,1.5,o.position.z+3),ally:null},{force:true})],[1.8+r.total,()=>a.set('idle')]]; end=3+r.total; z1=2.5; }
 if (isDoor) { V.door('buka pintu'); a=V.a; V.ghostDoor(V.lab.doors[0]); { let r=V.lab.doors[0].handle; while (r.parent!==V.lab.group) r=r.parent; V.lab.group.children.forEach(k=>k.visible=k===r); } end=14; }
 a.ch.object.updateMatrixWorld(true);
 const H=new T.Box3().setFromObject(a.ch.object).max.y;
 let c=[0,H*0.5,(z0+z1)/2], d=Math.max(H*2.6,(Math.abs(z1-z0)+H)/0.9), base=0;
 if (isDoor) { const h=V.lab.doors[0].handle.getWorldPosition(new T.Vector3()); c=[h.x,H*0.5,h.z+0.6]; d=H*2.7; base=Math.PI; }
 const frames=[]; let t=0, gap=[], done=0;
 for (let i=0;i<end*60;i++) {
  while (ev.length && t>=ev[0][0]) ev.shift()[1]();
  a.update(1/60); t+=1/60;
  if (isDoor && a.hand.grip>0.95) { a.ch.object.updateMatrixWorld(true); const p=a.ch.rig.RightHand.localToWorld(new T.Vector3(0,-a.ch.metrics.ARM.grip,0)); gap.push(p.distanceTo(V.lab.doors[0].handle.getWorldPosition(new T.Vector3()))); }
  if (i%4===0) frames.push(V.shot(base+yawOff,c,d));
  if (isDoor && !a.task && ++done>60) break;
 }
 return {frames, gap: gap.length?[Math.min(...gap),Math.max(...gap),gap.length]:null, H};
}'''
NAMES=['ari-shock-reaction','lina-shock-reaction','lina-backward-step','ari-walking-running','lina-walking','attendant-walking','lina-door-interaction']
log=[];stats={};walk={}
with sync_playwright() as p:
    b=p.chromium.launch(args=['--use-gl=swiftshader','--enable-unsafe-swiftshader']);pg=b.new_page(viewport={'width':640,'height':360})
    pg.on('console',lambda m:log.append(f'{m.type}: {m.text}'));pg.on('pageerror',lambda e:log.append(f'pageerror: {e}'))
    pg.route('https://cdn.jsdelivr.net/npm/three@0.160.0/**',lambda r:r.fulfill(path='node_modules/three/'+r.request.url.split('@0.160.0/')[1],content_type='text/javascript'))
    pg.add_init_script('window.manual=true');pg.goto('http://127.0.0.1:8766/rig.html');pg.wait_for_function('window.viewer')
    for n in NAMES:
        # 3/4 dan samping; pintu dilihat dari sisi kanan karakter (tangan yang memegang)
        yaws={'three-quarter':0.75,'side':-1.5708}
        if n=='lina-door-interaction': yaws={'three-quarter':2.25-3.1416,'side':1.5708+3.1416,'front':0}
        for view,y in yaws.items():
            r=pg.evaluate(JS,[n,y]); f=[Image.open(io.BytesIO(base64.b64decode(u.split(',')[1]))).convert('RGB') for u in r['frames']]
            suffix='' if view=='three-quarter' else '-'+view
            f[0].save(f'qc/stage-07b/gifs/{n}{suffix}.gif',save_all=True,append_images=f[1:],duration=[70,70,60]*(len(f)//3)+[70]*(len(f)%3),loop=0,optimize=True)
            f[len(f)//2].save(f'qc/stage-07b/png/{n}-{view}.png')
            if r['gap']: stats['door_gap_min_max_samples']=r['gap'];stats['height']=r['H']
            if n.endswith('walking') and n!='ari-walking-running' or n=='ari-walking-running': walk[(n.split('-')[0],view)]=f[:66]
    b.close()
for view in ['three-quarter','side']:
    sets=[walk[(w,view)] for w in ['ari','lina','attendant']]
    out=[]
    for i in range(min(map(len,sets))):
        c=Image.new('RGB',(1920,360))
        for k,s in enumerate(sets): c.paste(s[i],(640*k,0))
        out.append(c.resize((1280,240)))
    if view=='side': out[30].save('qc/stage-07b/png/compare-side.png')
    else: out[30].save('qc/stage-07b/png/compare-three-quarter.png')
open('qc/stage-07b/console.log','w').write('\n'.join(log) or '(kosong)')
print(json.dumps(stats),'errors:',sum(not l.startswith('warning') for l in log))
