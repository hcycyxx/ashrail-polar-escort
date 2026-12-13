"""Actual offline browser run of the hidden branch, using only DOM input.
Driver presses to steer and pick; the manual RAF clock batches unaltered physics ticks.
No in-run state, damage, drops, progress or stats are injected.
"""
import os,json,sys,hashlib
from pathlib import Path
from PIL import Image
from playwright.sync_api import sync_playwright
base=Path(__file__).resolve().parent.parent
out=base/'proof';out.mkdir(exist_ok=True)
target=base/'deliver/烬轨_极夜护航.html'
pilot=int(os.getenv('CROWN_MECH','2'))
assert pilot in (1,2,3)
seed=int(os.getenv('CROWN_SEED','55078' if pilot==2 else '55082'))
prefix='crown' if pilot==2 else ('pilot'+str(pilot))
probe="""
Date.now=()=>%d;
document.addEventListener('DOMContentLoaded',()=>{
 const old=ASH.Game.prototype.tick;
 ASH.Game.prototype.tick=function(){window.run=this;return old.call(this)};
});
let now=0;
window.requestAnimationFrame=f=>{window.nxt=f;return 1};
window.step=(ms=117)=>{now+=ms;nxt(now)};
window.key=(code,up=false)=>dispatchEvent(new KeyboardEvent(up?'keyup':'keydown',{code,bubbles:true,cancelable:true}));
window.ptr=(phase,x,y)=>{
 const c=document.querySelector('canvas'),r=c.getBoundingClientRect();
 c.dispatchEvent(new PointerEvent('pointer'+phase,{pointerType:'touch',pointerId:7,bubbles:true,
   cancelable:true,button:0,buttons:1,clientX:r.left+x*r.width/1920,clientY:r.top+y*r.height/1080}));
};
window.clickAct=act=>{
 const b=run.buttons.find(v=>v.act===act);
 if(!b)throw Error(act+' not present in '+JSON.stringify(run.buttons.map(z=>z.act)));
 const x=b.x+b.w*.5,y=b.y+b.h*.5;ptr('down',x,y);ptr('up',x,y);
};
""" % seed
script="""
window.stats={cars:[],stages:[],snapshots:[],rolls:0,swipes:0,bursts:0,dash:0,gate:[],routes:[],tutorial:false};
window.drive=(n=24)=>{
 const g=run,S=stats;
 const take=name=>{if(S.snapshots.includes(name))return false;S.snapshots.push(name);return true};
 for(let j=0;j<n;j++){
   if(g.mode==='ended')return 'ended';
   if(g.mode==='station'){
     step();step();step();
     if(take('station'+g.stage))return S.snapshots.at(-1);
     const i=[2,1,0,2][g.stage],hp=g.core.hp,cap=g.core.max;
     if(g.stage%2)clickAct('car'+i);else key('Digit'+(i+1));
     if(g.cars.length!==g.stage+1||g.cars.at(-1)?.type!==i||g.core.max!==cap+(i===2?120:0))throw Error('attachment failed');
     if(g.stage&&g.mode!=='draft')throw Error('lost boss reward');
     S.cars.push([g.stage,i,g.core.max,Math.ceil(g.core.hp)]);step();continue
   }
   if(g.mode==='junction'){
     step();step();step();
     S.routes.push([g.stage,g.aid]);clickAct('route1');step();continue
   }
   if(g.mode==='draft'){
     step();step();
     let i=bot(g,3).i;
     if(S.rolls++%2)clickAct('c'+i);else key('Digit'+(i+1));
     step();continue
   }
   if(g.mode!=='play')throw Error('unexpected '+g.mode);
   if(g.s>4&&take('battle'+g.stage))return S.snapshots.at(-1);
   if(!S.stages.includes(g.stage))S.stages.push(g.stage);
   let u=bot(g,3);
   if(g.relay){
     let dx=g.relay.x-g.p.x,dy=g.relay.y-g.p.y;
     u.dx=Math.hypot(dx,dy)>32?dx:0;u.dy=Math.hypot(dx,dy)>32?dy:0;u.dash=false
   }
   if(g.stage===3){
     let c=g.crown,a=c.gate;
     if(a){
       let delta=a.mid-g.p[a.axis];
       let v=a.axis==='x'?'dy':'dx';
       u['d'+a.axis]=Math.abs(delta)>26?delta:0;u[v]=Math.sign(u[v])*Math.min(72,Math.abs(u[v]));
       u.dash=u.emp=false;
       if(!S.gate.some(q=>q[0]===c.seen))S.gate.push([c.seen,a.axis,a.r,a.mid,g.s]);
       if(a.lesson&&a.left<a.d-.48&&take('lesson_'+a.axis))return S.snapshots.at(-1)
       if(!a.lesson&&a.left<1.5&&take('duel_'+a.axis))return S.snapshots.at(-1)
     }
     if(c.phase===1&&g.boss.age>1.26&&take('guardian'))return S.snapshots.at(-1)
     if(c.phase===2&&g.boss.hp>0&&c.fan&&take('fan'))return S.snapshots.at(-1)
     if(c.weak>1.8&&g.boss.hp>0&&take('breach'))return S.snapshots.at(-1)
   }
   const norm=Math.hypot(u.dx,u.dy)||1;
   if(!g.stick)ptr('down',395,552);ptr('move',395+75*u.dx/norm,552+75*u.dy/norm);
   if(u.dash){key('Space');S.dash++}
   if(u.emp){key('KeyE');S.bursts++}
   step();S.swipes++;
 }
 return g.mode
}
"""
def shot(p,n):
    dest=out/f'{prefix}_{n}.jpg'
    import base64
    dest.write_bytes(base64.b64decode(p.evaluate("document.querySelector('canvas').toDataURL('image/jpeg',.90).split(',')[1]")))
    im=Image.open(dest);im.thumbnail((864,486));im.save(out/f'{prefix}_{n}_sm.jpg',quality=91)
with sync_playwright() as pw:
    browser=pw.chromium.launch(headless=True,executable_path=os.environ.get('CHROMIUM_PATH') or None,
        ignore_default_args=['--disable-dev-shm-usage'],args=['--disable-gpu','--disable-gpu-rasterization','--disable-gpu-compositing','--disable-accelerated-2d-canvas','--disable-background-networking','--enable-low-end-device-mode','--num-raster-threads=1','--js-flags=--max-old-space-size=96 --max-semi-space-size=2 --expose-gc'])
    q=browser.new_page(offline=True,has_touch=True,viewport={'width':960,'height':540})
    errors=[];q.on('pageerror',lambda e:errors.append(str(e)));q.on('console',lambda e:errors.append(e.text) if e.type=='error' else None)
    q.add_init_script(probe)
    q.set_default_navigation_timeout(120000);q.goto(target.resolve().as_uri())
    wait="typeof nxt==='function'&&document.querySelector('canvas').style.visibility==='visible'"
    q.wait_for_function(wait,polling=60,timeout=65000)
    q.evaluate('step();step();step()')
    q.add_script_tag(content=(base/'tools/pilot.cjs').read_text('utf8'))
    q.add_script_tag(content=script)
    q.keyboard.press("m");q.keyboard.press(str(pilot));q.keyboard.press("Enter")
    q.evaluate('step()')
    for i in range(740):
        a=q.evaluate('drive(7)')
        if a=='ended':break
        if a not in ('play','draft','junction','station'):
            shot(q,a)
            if a=='lesson_y':
                before=q.evaluate('[run.t,run.crown.gate.left]');q.keyboard.press('Escape')
                q.evaluate('step();step();step()');assert q.evaluate('[run.t,run.crown.gate.left]')==before
                assert q.evaluate('run.mode')=='pause';q.keyboard.press('Escape');q.evaluate('step()')
        if not i%5: 
            q.evaluate("typeof gc==='function'&&gc()")
            print(q.evaluate('[run.t,run.stage,run.kills,run.won,performance.memory?.usedJSHeapSize]'),flush=True)
        q.evaluate("document.querySelector('canvas').getContext('2d').getImageData(80,80,1,1).width")
    result=q.evaluate("({seed:run.seed,mode:run.mode,tech:run.runTech,cars:run.inventory,won:run.won,kills:run.kills,t:run.t,stage:run.stage,aid:run.aid,gate:run.crown?.passed,phase:run.crown?.phase,meta:run.meta,stats})")
    result.update(browser=browser.version,errors=errors,sha256=hashlib.sha256(target.read_bytes()).hexdigest())
    q.evaluate('step();step()');shot(q,'end')
    if result['mode']=='ended':
        q.evaluate("clickAct('brief');step()");assert q.evaluate("run.mode==='report'");shot(q,'report')
        q.reload();q.wait_for_function(wait,polling=60,timeout=65000);q.evaluate("step();step();step()")
        result['after_reload']=q.evaluate('run.meta')
    print(json.dumps(result,ensure_ascii=False),flush=True)
    (out/f'{prefix}-chrome.json').write_text(json.dumps(result,ensure_ascii=False,indent=2),'utf8')
    assert result['meta']['pilot']==pilot-1
    assert result['mode']=='ended' and result['won']==4 and result['phase']==2
    assert result['after_reload']['crowns']==1 and result['after_reload']['wins']==1
    assert not errors
    browser.close()
