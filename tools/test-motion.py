"""File:// acceptance. Real keyboard motion plus isolated stress fixtures for joint and frame tests.
ASHRAIL_OLD_HTML must be the untouched v1.3.0 single-file release. No network access.
"""
from pathlib import Path
from playwright.sync_api import sync_playwright
from PIL import Image
import base64,hashlib,json,os,statistics
base=Path(__file__).resolve().parents[1]
out=base/'proof'
D=json.loads((base/'src/joints.js').read_text().split('const models=')[1].strip(';\n'))
known={}
for i,rig in enumerate(D):
    for key,point in rig['part'].items():
        known[f'rig{i}:{point[4]}:{point[5]}']=f'{i}/{key}'
new=base/'deliver/烬轨_极夜护航.html'
old=Path(os.environ['ASHRAIL_OLD_HTML'])
sha=lambda p:hashlib.sha256(p.read_bytes()).hexdigest()
assert sha(old)=='435c2e8ad0168876b3523d348d21092208dc7e2ebf4323c966f868c521417d9a'
probe=(base/'tools/crown-chrome.py').read_text().split('probe="""')[1].split('"""')[0] % 55078
probe+="""
window.capture=null;
window.watchParts=function(index){
  const fn=CanvasRenderingContext2D.prototype.drawImage;
  // Indexed by image identity: two creatures share the same atlas dimensions.
  const sheetName=new WeakMap(Object.entries(imgs).map(([key,img])=>[img,key]));
  CanvasRenderingContext2D.prototype.drawImage=function(o,...a){
    if(capture&&this.canvas.id==='canvas'){
      if(a.length===8){
        const id=index[[sheetName.get(o),a[0],a[1]].join(':')];
        if(id)capture[id]=Array.from(this.getTransform().toFloat64Array()).filter((_,i)=>[0,1,4,5,12,13].includes(i));
      }else if(o.width===116&&o.height===116)capture.wheel=this.getTransform().toFloat64Array().slice(0,2);
    }
    return fn.call(this,o,...a);
  }
};
window.imgs={};window.NativeImage=window.Image;
window.Image=class extends NativeImage{
  constructor(...args){super(...args);window.imgs[Object.keys(RESOURCES)[Object.keys(window.imgs).length]]=this}
};
window.dump=(x,y,w,h)=>{
 const a=document.createElement('canvas');a.width=w;a.height=h;a.getContext('2d').drawImage(canvas,x,y,w,h,0,0,w,h);
 return a.toDataURL('image/png').split(',')[1]
};
window.heroBox=()=>dump(960+.66*(run.p.x-run.cam.x)-117,540+.66*(run.p.y-run.cam.y)-112,234,224);
window.convoyBox=()=>dump(960+.66*(960-run.cam.x)-306,540+.66*(607-run.cam.y)-60,500,121);
window.sampler=()=>{
 const l=[],m=[],ctx=canvas.getContext('2d');
 for(let k=0;k<154;k++){
   if(k===28)key('KeyD');
   if(k===90)key('KeyD',true);
   if(k===110)key('Space');
   let s=performance.now();step(1000/60);let n=performance.now();
   ctx.getImageData(480,531,1,1);const z=performance.now();
   if(k>=14){l.push(n-s);m.push(z-s)}
 }
 return [l,m,run.p.x,run.seed,run.stats.dash,run.t,run.en.length,run.kills];
};
window.forgeStage=(density)=>{
 // Separate QA fixture only. Uses the actual bundled engine, view, atlas & real timers.
 const g=new ASH.Game({pilot:0,mute:true},()=>{},()=>{});
 g.start(55078);g.q=1;g.do('car0');g.s=2;
 const view=ASH.View(canvas.getContext('2d',{alpha:false}),imgs,(w,h)=>{let c=document.createElement('canvas');c.width=w;c.height=h;return c});
 const ctx=canvas.getContext('2d');
 if(density){
   // Same seeded crowd composition on both sides. Suppress random spawns and kills.
   g.count=2;g.en=[];g.core.shot=1e5;g.cars[0].cd=1e5;

   for(let i=0;i<80;i++)g.foe(i%5,0,((i%16)-7.5)*140+960,100+Math.floor(i/16)*212);
   const t=[],m=[];
   for(let j=0;j<74;j++){
     let start=performance.now();g.t+=1/60;g.s+=1/60;g.hostiles();view.draw(g);let now=performance.now();
     ctx.getImageData(123,789,1,1);const end=performance.now();
     if(j>=10){t.push(now-start);m.push(end-start)}
   }
   return [t,m,g.t,g.seed,g.kills,g.en.length]
 }
 view.draw(g); // As in play.js, initialize current Game before the world-only pass.
 const ents=[];
 for(let i=0;i<5;i++)ents.push(g.foe(i,0,200+i*336,1051));
 for(let i=5;i<9;i++)ents.push(g.foe(i,0,55+(i-5)*574,170));
 g.crown={weak:0,phase:1,gate:null,fan:null};
 g.label=null;g.waves=[];g.core.hit=0;
 let f=0;
 window.sequence=()=>{
  f++;g.t+=1/60;g.s+=1/60;g.dist+=215/60;
  for(let i=0;i<9;i++){
   let e=ents[i];e.age+=1/60;e.y+=1.32;e.a=Math.PI*.5;
   if(i===8){g.crown.phase=f>=59?2:1;g.crown.weak=f>=75?2:0;g.crown.gate=f<42?{d:.7,left:.7-e.age,axis:'x',mid:960,r:220}:null;continue}
   if(i===4)e.lunge=f>42&&f<70?(70-f)/60:0;
   e.act=f<42?(42-f)/60:2.6-(f-42)/60;
   if(i>=5)e.phase=f<42?0:1;
   if(i===2&&f>=42)e.act=2.69-(f-42)/60
  }
  capture={};view.march(g);
  let p=capture;capture=null;return p
 };
 window.sceneBox=(i)=>{
   const q=ents[i],x=960+.66*(q.x-g.cam.x),y=540+.66*(q.y-g.cam.y),
   w=i>=5?324:100;return dump(x-w/2,y-w/2,w,w)
 }
};
window.manual=()=>{
 const logs=[],hero=[],train=[];
 for(let k=0;k<115;k++){
  if(k===8)key('KeyD');
  if(k===64)key('KeyD',true);
  if(k===86)key('Space');
  capture={};step(1000/60);
  const p=run.p;
  logs.push({k,thrust:p.thrust,drive:p.drive,slip:p.slip,tilt:p.tilt,lean:p.leanX,focus:p.focus,emit:p.emit,flare:p.flare,bearing:p.bearing,dash:run.p.dash,x:run.p.x,j:capture});
  capture=null;
  if([2,6,10,19,25,39,47,58,73,88,98,113].includes(k))hero.push(heroBox());
  if([0,4,8,12,16,20].includes(k))train.push(convoyBox());
 }
 return {logs,hero,train};
}
"""
import io,math
def save(q,path,expr):
 data=base64.b64decode(q.evaluate(expr))
 (out/path).write_bytes(data)
 return data
def crops(ds,rows,cols,label,k=1):
 imgs=[Image.open(io.BytesIO(base64.b64decode(d))).convert('RGB') for d in ds];w,h=imgs[0].size
 result=Image.new('RGB',(w*cols,h*rows))
 for j,im in enumerate(imgs):
    result.paste(im,(w*(j%cols),h*(j//cols)))
 if k!=1:result=result.resize((round(result.width*k),round(result.height*k)))
 result.save(out/(label+'.jpg'),quality=95)
def perf(a):
 return {'n':len(a[0]),'submit_ms':round(statistics.median(a[0]),2),'readback_ms':round(statistics.median(a[1]),2),'p95_ms':round(sorted(a[1])[int(len(a[1])*.95)],2),'sim':a[2:]}
def angle(d):
 return math.atan2(d[1],d[0])
def span(samples,left,right):
 vals=[math.degrees(math.remainder(angle(x[left])-angle(x[right]),math.tau)) for x in samples]
 return round(max(vals)-min(vals),2)
def linear(samples,p,n):
 a=[x[p][5]-x[n][5] for x in samples]
 return round(max(a)-min(a),2)
def run(path,code):
 c=b.new_context(offline=True,viewport={'width':1280,'height':720});q=c.new_page();q.add_init_script(probe)
 q.on('pageerror',lambda e:errors.append(str(e)))
 q.on('console',lambda e:errors.append(e.text) if e.type=='error' else None)
 q.on('request',lambda r:web.append(r.url) if r.url.startswith(('http:','https:')) else None)
 def reset(k):
  q.goto(path.resolve().as_uri(),timeout=65000)
  q.wait_for_function("typeof nxt==='function'&&document.querySelector('canvas').style.visibility==='visible'",polling=45,timeout=45000)
  q.evaluate('step();step();step()');q.keyboard.press(str(k));q.evaluate('step();step();step();step()')
  assert q.evaluate('run.meta.pilot')==k-1
  q.keyboard.press('Enter');q.evaluate('step();step();step()');q.keyboard.press('3');q.evaluate('step()')
  assert q.evaluate('run.mode')=='play'
 reset(2)
 data={'sha256':sha(path),'normal':perf(q.evaluate('sampler()')),'crowded':perf(q.evaluate('forgeStage(true)'))}
 print(code,data,flush=True)
 gallery=[]
 for i in (1,2,3):
   reset(i);q.evaluate('watchParts',known)
   samples=q.evaluate("manual()");gallery.extend(samples['hero'])
   if i==2:crops(samples['train'],3,2,'bogies-'+code)
   if code=='new':
      parts=[x['j'] for x in samples['logs']];k=str(i-1)+'/'
      data['unit'+str(i)]={'stride_deg':span(parts[18:62],k+'thighl',k+'thighr'),'forearm_deg':span(parts,k+'handr',k+'armr'),'flight_frames':sum(x['x']>942 and x['k']<64 for x in samples['logs']),'recoil_frames':sum(x['thrust']>0 for x in samples['logs']),'dash_frames':sum(x['dash']>0 for x in samples['logs'])}
      rpt=data['unit'+str(i)]
      logs=samples['logs']
      # Legs may mirror as the pilot turns; absolute opposed-gait difference must stay fixed.
      a=[abs(math.degrees(math.remainder(angle(v[k+'thighl'])-angle(v[k+'thighr']),math.tau))) for v in parts]
      rpt.update(pair_spread_deg=round(max(a)-min(a),3),max_bank_deg=round(max(abs(x['tilt']) for x in logs)*180/math.pi,3),releases=logs[-1]['emit'],max_focus=max(x['focus'] for x in logs),flare_frames=sum(x['flare']>0 for x in logs),boost=max(x['slip'] for x in logs),settled=logs[82]['drive'])
      del rpt['stride_deg']
      assert rpt['pair_spread_deg']<.05 and rpt['max_bank_deg']>10 and rpt['boost']>.85 and rpt['dash_frames']>0 and rpt['settled']<.05
      assert rpt['releases']>=2 and rpt['flare_frames']>1
      if i>1:assert rpt['max_focus']>.7
      if i==2:
        data['suspension_px']=linear(parts,'12/pod0','12/frame')
        data['wheel_rotation_states']=len({tuple(round(x['wheel'][j],3)for j in (0,1)) for x in parts})
   if code=='new':
     q.goto(path.resolve().as_uri(),timeout=65000)
     q.wait_for_function("typeof nxt==='function'&&document.querySelector('canvas').style.visibility==='visible'",polling=45,timeout=45000)
     q.evaluate('step();step();step()');q.keyboard.press(str(i));q.evaluate('step();step();step();step()')
     q.screenshot(path=str(out/('hangar%d.jpg'%i)),quality=89)
 crops(gallery,6,6,'flight-'+code,.75)
 c.close()
 return data
errors=[];web=[]
with sync_playwright() as pw:
 b=pw.chromium.launch(executable_path=os.environ.get('CHROMIUM_PATH') or None,headless=True,ignore_default_args=['--disable-dev-shm-usage'],args=['--disable-gpu','--disable-gpu-rasterization','--disable-gpu-compositing','--disable-accelerated-2d-canvas','--disable-background-networking','--enable-low-end-device-mode','--num-raster-threads=1','--js-flags=--max-old-space-size=96 --max-semi-space-size=2'])
 data={'browser':b.version,'old':run(old,'old'),'new':run(new,'new'),'errors':errors,'network':web}
 # Different weapons and waves: compare actual submission costs and CPU forced-readback costs.
 assert not errors and not web,(errors,web)
 print(json.dumps(data,ensure_ascii=False))
 (out/'motion.json').write_text(json.dumps(data,indent=2,ensure_ascii=False))
 b.close()
