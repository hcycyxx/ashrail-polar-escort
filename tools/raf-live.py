from pathlib import Path
from playwright.sync_api import sync_playwright
import os, json, statistics, hashlib
base=Path(__file__).resolve().parent.parent;root=base/'proof'
old=Path(os.environ['ASHRAIL_OLD_HTML'])
new=base/'deliver/烬轨_极夜护航.html'
probe="""
Date.now=()=>55078;
document.addEventListener('DOMContentLoaded',()=>{
 const f=ASH.Game.prototype.tick;
 ASH.Game.prototype.tick=function(){window.run=this;return f.call(this)};
});
"""
sample="""lim=>new Promise(resolve=>{
  let active=[],prev=0,drops=0,maxCount=0,start=performance.now(),state='';
  const key=(k,up=false)=>dispatchEvent(new KeyboardEvent(up?'keyup':'keydown',{code:k,bubbles:true,cancelable:true}));
  function go(t){
    let g=run;if(!g){requestAnimationFrame(go);return}
    if(t-start>lim*1900||g.mode==='ended'||g.t>lim){
      if(state)key(state,true);
      resolve({age:g.t,kills:g.kills,level:g.level,mode:g.mode,peak:maxCount,spans:active});return
    }
    if(g.mode==='play'){
      if(prev>0&&g.t>.4)active.push(t-prev);
      prev=t;maxCount=Math.max(g.en.length,maxCount);let want='Key'+'DSAW'[Math.floor(g.t/1.35)%4];
      if(state!==want){if(state)key(state,true);key(want);state=want}
    }else{
      prev=0;if(state){key(state,true);state=''}
      if(g.mode==='draft'||g.mode==='station'){key('Digit3');key('Digit3',true)}
    }
    requestAnimationFrame(go)
  }
  requestAnimationFrame(go)
})"""
results={}
with sync_playwright() as pw:
 b=pw.chromium.launch(headless=True,executable_path=os.environ.get('CHROMIUM_PATH') or None,args=['--disable-background-networking'])
 for k,html in [('new',new),('old',old)]:
  q=b.new_page(offline=True,viewport={'width':1920,'height':1080})
  err=[];q.on('pageerror',lambda m:err.append(str(m)))
  q.add_init_script(probe)
  q.goto(html.resolve().as_uri());q.wait_for_function("window.run&&run.mode==='home'")
  q.keyboard.press('m');q.keyboard.press('2');q.keyboard.press('Enter')
  q.wait_for_function("run.mode==='station'")
  data=q.evaluate(sample,20);s=data.pop('spans')
  data.update(count=len(s),median_ms=round(statistics.median(s),3),p95_ms=round(sorted(s)[int(.95*len(s))],3),mean_RAF_Hz=round(len(s)*1000/sum(s),2),sha256=hashlib.sha256(html.read_bytes()).hexdigest(),errors=err,browser=b.version)
  print(k,data,flush=True);results[k]=data
  assert not err and data['age']>=19.95
  q.context.close()
 b.close()
(root/'raf-live.json').write_text(json.dumps(results,indent=2))
