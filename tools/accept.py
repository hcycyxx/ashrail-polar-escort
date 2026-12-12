"""Acceptance run against the actual offline HTML. Sustained play steers by real key/pointer events.
The manual test clock advances nine unaltered physics ticks per screen update; no health or XP edits."""
import json,sys,time,os
from pathlib import Path
from playwright.sync_api import sync_playwright
from PIL import Image
D=Path(__file__).resolve().parent.parent
file=(D/'deliver/烬轨_极夜护航.html').as_uri()
out=D/'proof'
out.mkdir(exist_ok=True)
probe="""
Date.now=()=>55071;
document.addEventListener("DOMContentLoaded",()=>{
 const t=ASH.Game.prototype.tick;
 ASH.Game.prototype.tick=function(){window.gameUnderTest=this;return t.call(this)}
});
window.countRAF=0;
"""
over="""
let tNow=0;
window.requestAnimationFrame=fn=>{window.nextStep=fn;return 1};
window.advance=(ms=150)=>{tNow+=ms;window.nextStep(tNow)};
window.clickA=act=>{
  let b=gameUnderTest.buttons.find(v=>v.act===act);
  if(!b)throw Error('button not present: '+act+': '+JSON.stringify(gameUnderTest.buttons.map(v=>v.act)));
  ptr('down',b.x+b.w/2,b.y+b.h/2);ptr('up',b.x+b.w/2,b.y+b.h/2)
};
window.ptr=(what,x,y,id=1)=>{
 let q=document.querySelector('canvas'),r=q.getBoundingClientRect();
 q.dispatchEvent(new PointerEvent('pointer'+what,{pointerType:'touch',pointerId:id,button:0,buttons:1,bubbles:true,cancelable:true,clientX:r.left+x*r.width/1920,clientY:r.top+y*r.height/1080}))
};
window.keyA=(code,up=false)=>{window.dispatchEvent(new KeyboardEvent(up?'keyup':'keydown',{code,bubbles:true,cancelable:true}))};
"""
def photo(page,name):
 page.screenshot(path=str(out/(name+'.jpg')),type='jpeg',quality=92,timeout=12000)
 im=Image.open(out/(name+'.jpg'))
 im.thumbnail((800,450));im.save(out/(name+'_sm.jpg'),quality=88)
def run():
 errors=[];res={}
 with sync_playwright() as p:
  b=p.chromium.launch(headless=True,executable_path=os.environ.get('CHROMIUM_PATH','/usr/bin/chromium'),args=['--disable-gpu','--disable-dev-shm-usage','--disable-background-timer-throttling','--disable-default-apps','--disable-component-update','--disable-sync','--disable-background-networking'])
  c=b.new_context(offline=True,viewport={'width':1280,'height':720},has_touch=True)
  q=c.new_page()
  q.on('pageerror',lambda e:errors.append(str(e)))
  q.add_init_script(probe)
  q.goto(file)
  q.wait_for_function('window.gameUnderTest&&gameUnderTest.mode==="home"',timeout=12000)
  q.wait_for_timeout(450);photo(q,'browser_home')
  assert q.evaluate("gameUnderTest.meta.runs") == 0
  print('screen',q.evaluate("(()=>{let c=document.querySelector('canvas');return [c.getBoundingClientRect().toJSON(),getComputedStyle(c).visibility,document.body.getBoundingClientRect().toJSON(),document.elementFromPoint(412,484)?.id,Array.from(c.getContext('2d').getImageData(515,255,1,1).data),gameUnderTest.buttons.map(v=>v.act)]})()"),errors,flush=True)
  q.mouse.click(412,484)
  q.wait_for_timeout(480)
  print(q.evaluate("[gameUnderTest.cursor,gameUnderTest.meta.pilot]"),errors,flush=True)
  assert q.evaluate("gameUnderTest.meta.pilot") == 2
  q.keyboard.press('1');q.keyboard.press('Enter');q.keyboard.down('a');q.wait_for_timeout(450);q.keyboard.up('a')
  assert q.evaluate('gameUnderTest.p.x<900')
  q.keyboard.press('Space');q.wait_for_timeout(100)
  assert q.evaluate('gameUnderTest.p.cd>0')
  res['realFrames']=q.evaluate('''()=>new Promise(resolve=>{let start=performance.now(),t=gameUnderTest.t,n=0;function sample(){n++;if(performance.now()-start>2600)resolve({rAF_Hz:1000*n/(performance.now()-start),game_s:gameUnderTest.t-t,active:gameUnderTest.mode});else requestAnimationFrame(sample)}requestAnimationFrame(sample)})''')
  q.keyboard.press('Escape');assert q.evaluate("gameUnderTest.mode==='pause'")
  q.wait_for_function("gameUnderTest.buttons.some(v=>v.act==='map')",timeout=2500);q.mouse.click(277,387);q.wait_for_timeout(130);assert q.evaluate("gameUnderTest.mode==='help'")
  q.keyboard.press('ArrowRight');q.keyboard.press('ArrowRight');assert q.evaluate("gameUnderTest.page===2")
  q.keyboard.press('Escape');q.wait_for_timeout(110);q.mouse.click(207,516);q.wait_for_timeout(80)
  assert q.evaluate("gameUnderTest.mode==='confirm'")
  q.mouse.click(766,421);q.wait_for_timeout(100);assert q.evaluate("gameUnderTest.mode==='ended'")
  q.keyboard.press('Enter');q.wait_for_timeout(400)
  assert q.evaluate('gameUnderTest.t>0')
  print('real-time keys, mouse, pause, help, abandon, restart',res,errors,flush=True)
  q.close();c.clear_cookies();c.close()
  c=b.new_context(offline=True,viewport={'width':1280,'height':720},has_touch=True)
  q=c.new_page();q.on('pageerror',lambda e:errors.append(str(e)))
  q.add_init_script(probe+over)
  q.goto(file)
  q.wait_for_function("typeof nextStep==='function'&&document.querySelector('canvas').style.visibility==='visible'",polling=90,timeout=17000)
  q.evaluate("advance();advance();advance();advance();advance()")
  q.add_script_tag(content=(D/'tools/pilot.cjs').read_text('utf8'))
  q.evaluate("""()=>{
   for(let a of ['log','back','settings','mute','shake','shake','back','lab','back','map','next','next','prev','back','cycle','cycle','daily','daily','p1','p2','p0','start'])
      {clickA(a);advance()}
   window.samples={stages:[0],rolls:0,dashes:0,pulses:0,hits:0,first:true};
   window.drive=(times=40)=>{
    let g=gameUnderTest,L=samples;
    for(let f=0;f<times;f++){
      if(g.mode==='ended')break;
      if(g.mode==='draft'){
        if(L.first){L.first=false;advance();advance();return 'draft'}
        advance();advance();let i=bot(g).i;
        if(L.rolls%2)clickA('c'+i);else keyA('Digit'+(i+1));
        L.rolls++;advance();continue
      }
      if(g.mode!=='play')throw new Error('unexpected '+g.mode);
      if(!L.stages.includes(g.stage)){L.stages.push(g.stage);return 'new-'+g.stage}
      let u=bot(g),r=Math.hypot(u.dx,u.dy)||1;
      if(!g.stick)ptr('down',395,552);
      ptr('move',395+75*u.dx/r,552+75*u.dy/r);
      if(u.dash){keyA('Space');L.dashes++}
      if(u.emp){keyA('KeyE');L.pulses++}
      advance(128)
    }
    return g.mode
   }
  }""")
  for i in range(110):
   v=q.evaluate('drive(60)')
   if v=='ended':break
   if v=='draft':
    photo(q,'browser_draft')
    q.evaluate("keyA('KeyR');advance()")
    assert q.evaluate('gameUnderTest.again===1')
   if v.startswith('new-') or i in (3,12,33):photo(q,'browser_'+str(i))
   if not i%9: print('full play',q.evaluate('[gameUnderTest.mode,gameUnderTest.t,gameUnderTest.kills]'),flush=True)
  res['complete']=q.evaluate("(()=>{let g=gameUnderTest;return {mode:g.mode,result:g.result,kills:g.kills,time:g.t,meta:g.meta,level:g.level,won:g.won,input:samples}})()")
  print('complete',res['complete'],errors,flush=True)
  assert res['complete']['mode']=='ended' and res['complete']['won']==3
  q.evaluate("advance();advance();advance()");photo(q,'browser_victory')
  q.evaluate("clickA('home');advance();clickA('lab');advance();clickA('b0');advance()")
  assert q.evaluate("gameUnderTest.meta.lab[0]===1")
  q.reload();q.wait_for_function("typeof nextStep==='function'&&document.querySelector('canvas').style.visibility==='visible'",polling=90)
  q.evaluate("advance();advance();advance()")
  res['persist']=q.evaluate("gameUnderTest.meta")
  assert res['persist']['lab'][0]==1 and res['persist']['wins']==1
  q.evaluate("clickA('cycle');advance();clickA('p1');advance();clickA('start');advance()")
  for i in range(25):
   l=q.evaluate("""()=>{for(let i=0;i<90;i++){if(gameUnderTest.mode==='ended')break;if(gameUnderTest.mode==='draft')keyA('Digit1');advance()}return gameUnderTest.mode}""")
   if l=='ended':break
  res['loss']=q.evaluate("({result:gameUnderTest.result,time:gameUnderTest.t})")
  print('idle',res['loss'],flush=True)
  assert res['loss']['result'] in ('列车失守','机体损毁')
  q.evaluate("clickA('start');advance();advance()");assert q.evaluate('gameUnderTest.core.hp===430 && gameUnderTest.level===1 && gameUnderTest.p.max===201')
  b.close()
 res['errors']=errors
 print('errors',errors)
 (out/'acceptance.json').write_text(json.dumps(res,ensure_ascii=False,indent=2))
 assert not errors
if __name__=='__main__':run()

