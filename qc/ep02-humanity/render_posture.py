# Lembar postur 4 karakter dan GIF transisi (rig asli).
exec(open('qc/ep02-humanity/render.py').read().split("JS='''")[0].replace('8783','8784'))
JS='''async([who,names,film])=>{ const V=viewer,T=V.THREE,q=id=>document.getElementById(id); V.door(''); q('who').value=who; V.load(); const a=V.a;
 for(let i=0;i<30;i++)a.update(1/30); const H=new T.Box3().setFromObject(a.ch.object).max.y, still=[], move=[];
 const S=a.ch.object.scale.x, M=a.ch.metrics;
 const seat=new T.Mesh(new T.BoxGeometry(2.6*S,0.3*S,2.2*S),new T.MeshStandardMaterial({color:0x6b4a32})); seat.position.set(0,(M.ANKLE+M.LEG.shin-0.55)*S,-M.LEG.thigh*S); V.scene.add(seat);
 const shot=()=>{a.ch.object.updateMatrixWorld(true); return V.shot(1.55,[0,H*0.4,0],H*2.6)};
 for(const n of names){ a.posture=n; seat.visible=n==='duduk'; for(let i=0;i<50;i++){a.update(1/30); if(film&&i%3===0)move.push([n,shot()]);} still.push(shot());
   a.posture=null; for(let i=0;i<50;i++){a.update(1/30); if(film&&i%3===0)move.push(['berdiri',shot()]);} }
 V.scene.remove(seat); return {still,move}; }'''
img=lambda u:Image.open(io.BytesIO(base64.b64decode(u.split(',')[1]))).convert('RGB')
names=['duduk','jongkok','berlutut','telentang','miring']
with sync_playwright() as p:
    b=p.chromium.launch(args=['--use-gl=swiftshader','--enable-unsafe-swiftshader']);pg=b.new_page(viewport={'width':640,'height':360});err=[]
    pg.on('pageerror',lambda e:err.append(str(e)))
    pg.route('https://cdn.jsdelivr.net/npm/three@0.160.0/**',lambda r:r.fulfill(path='node_modules/three/'+r.request.url.split('@0.160.0/')[1],content_type='text/javascript'))
    pg.add_init_script('window.manual=true');pg.goto('http://127.0.0.1:8784/rig.html');pg.wait_for_function('window.viewer')
    sheet=Image.new('RGB',(1600,720))
    for row,who in enumerate(['ari','lina','father','mother']):
        r=pg.evaluate(JS,[who,names,who=='ari'])
        for i,u in enumerate(r['still']):
            c=img(u).crop((160,0,480,360));ImageDraw.Draw(c).text((8,8),who+' '+names[i],fill='white');sheet.paste(c.resize((320,360)),(i*320,row*360%720)) if row<2 else None
        if row>=2:
            if row==2: sheet2=Image.new('RGB',(1600,720))
            for i,u in enumerate(r['still']):
                c=img(u).crop((160,0,480,360));ImageDraw.Draw(c).text((8,8),who+' '+names[i],fill='white');sheet2.paste(c,(i*320,(row-2)*360))
        if r['move']:
            f=[]
            for n,u in r['move']:
                c=img(u);ImageDraw.Draw(c).text((8,8),n,fill='white');f.append(c)
            f[0].save('qc/ep02-humanity/postur-ari.gif',save_all=True,append_images=f[1:],duration=100,loop=0,optimize=True)
    sheet.save('qc/ep02-humanity/postur-anak.jpg',quality=85);sheet2.save('qc/ep02-humanity/postur-orangtua.jpg',quality=85);b.close()
print('errors',err[:3])
