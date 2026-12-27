# Render offline ketukan 404 dan hujan dari AudioManager asli, lalu ukur.
import http.server,threading,functools,json
from playwright.sync_api import sync_playwright
class Q(http.server.SimpleHTTPRequestHandler):
    def log_message(s,*a): pass
srv=http.server.ThreadingHTTPServer(('127.0.0.1',8770),functools.partial(Q,directory='.'));threading.Thread(target=srv.serve_forever,daemon=True).start()
JS='''async()=>{
 const {AudioManager}=await import('/src/systems/AudioManager.js'); const R=48000;
 const run=async(far,rain)=>{ console.log('run',far,rain); const c=new OfflineAudioContext(2,R*4,R); const a=new AudioManager(); a.ctx=c; a.on=true;
  a.noise=c.createBuffer(1,R*2,R); const d=a.noise.getChannelData(0); let s=7; for(let i=0;i<d.length;i++) d[i]=((s=(s*16807)%2147483647)/2147483647)*2-1;
  if(rain){const n=c.createBufferSource(),f=c.createBiquadFilter(),g=c.createGain(); n.buffer=a.noise;n.loop=true;f.type='lowpass';f.frequency.value=2200;g.gain.value=rain;n.connect(f).connect(g).connect(c.destination);n.start();}
  else a.knock(far?{matrixWorld:{elements:[1,0,0]},position:{x:0,y:2.2,z:20}}:null);
  console.log('render'); const buf=await c.startRendering(); console.log('done'); return buf.getChannelData(0); };
 const db=v=>+(20*Math.log10(v||1e-9)).toFixed(1);
 const peak=x=>x.reduce((m,v)=>Math.max(m,Math.abs(v)),0), rms=x=>Math.sqrt(x.reduce((m,v)=>m+v*v,0)/x.length);
 const hp=x=>{const k=Math.exp(-2*Math.PI*300/R);let y=0,p=0;return x.map(v=>{y=k*(y+v-p);p=v;return y})};
 const out={rainLevel:0};
 for(const [n,far] of [['dekat',0],['jauh',1]]){ const x=await run(far);
  const on=[]; let lastT=-1; const th=peak(x)*.3; for(let i=0;i<x.length;i++) if(Math.abs(x[i])>th && i/R-lastT>.5){lastT=i/R;on.push(+lastT.toFixed(3));}
  out[n]={peakDb:db(peak(x)),onsets:on,rms150ms:db(rms(x.slice(0,R*.15))),speakerHP300:db(peak(hp(x)))}; }
 const r=await run(false,out.rainLevel||0); out.rain={rmsDb:db(rms(r)),peakDb:db(peak(r))}; return out; }'''
with sync_playwright() as p:
    b=p.chromium.launch();pg=b.new_page();pg.on('console',lambda m:print(m.text,flush=True));pg.goto('http://127.0.0.1:8770/package.json')
    r=pg.evaluate(JS);b.close()
json.dump(r,open('qc/stage-10/final-playback/audio.json','w'),indent=1);print(json.dumps(r))
