"""Manual frame clock over a real file:// Chromium page, exact fixed-step gameplay.
No positions, cooldowns, invulnerability, or player values are injected."""
from pathlib import Path
import json,os,hashlib,base64
from playwright.sync_api import sync_playwright
from PIL import Image
base=Path(__file__).resolve().parent.parent
target=base/'deliver/烬轨_极夜护航.html'
out=base/'proof'
probe=(base/'tools/crown-chrome.py').read_text().split('probe="""')[1].split('"""')[0] % 55078
errors=[];net=[];records=[]
def snap(p,n):
    dest=out/(n+'.jpg')
    dest.write_bytes(base64.b64decode(p.evaluate("document.querySelector('canvas').toDataURL('image/jpeg',.90).split(',')[1]")))
    im=Image.open(dest);im.thumbnail((864,486));im.save(out/(n+'_sm.jpg'),quality=91)
with sync_playwright() as pw:
 b=pw.chromium.launch(headless=True,executable_path=os.environ.get('CHROMIUM_PATH') or None,ignore_default_args=['--disable-dev-shm-usage'],args=['--disable-gpu','--disable-gpu-rasterization','--disable-gpu-compositing','--disable-accelerated-2d-canvas','--disable-background-networking','--enable-low-end-device-mode','--num-raster-threads=1','--js-flags=--max-old-space-size=96 --max-semi-space-size=2 --expose-gc'])
 c=b.new_context(offline=True,viewport={'width':1280,'height':720})
 p=c.new_page()
 p.on('pageerror',lambda e:errors.append(str(e)))
 p.on('console',lambda m:errors.append(m.text) if m.type=='error' else None)
 p.on('request',lambda r: net.append(r.url) if r.url.startswith(('http://','https://')) else None)
 p.add_init_script(probe);p.set_default_timeout(120000)
 for i in range(4):
    p.goto(target.resolve().as_uri());p.wait_for_function("typeof nxt==='function'&&document.querySelector('canvas').style.visibility==='visible'",polling=80,timeout=55000)
    p.evaluate('step();step();step()')
    if i==0:snap(p,'home')
    if i==0:p.keyboard.press('m')
    p.keyboard.press('3');p.keyboard.press('Enter')
    assert p.evaluate("run.mode==='station' && run.cars.length===0")
    p.keyboard.press('2');assert p.evaluate("run.mode==='station'")
    p.evaluate('step();step();step()');p.keyboard.press('1');p.keyboard.press('1')
    assert p.evaluate("run.mode==='play'&&run.cars.length===1")
    h='d' if i%2==0 else 'a';v='s' if i<2 else 'w'
    p.keyboard.down(h);p.keyboard.down(v)
    p.evaluate('for(let n=0;n<27;n++)step(150)')
    if i==0:snap(p,'travel')
    assert p.evaluate("Math.abs(run.cam.x-942)>940&&Math.abs(run.cam.y-538)>930")
    before=p.evaluate('[run.t,run.cam.x,run.cam.y,run.recallCD]')
    p.keyboard.press('Escape');p.evaluate('step();step();step()')
    assert p.evaluate('[run.t,run.cam.x,run.cam.y,run.recallCD]')==before
    p.keyboard.press('Escape');p.keyboard.down(h);p.keyboard.down(v)
    for _ in range(12):
        z=p.evaluate("""()=>{for(let j=0;j<6;j++){
          if(run.mode==='draft'){step();step();key('Digit1')}
          if(run.mode==='play'){
           key('Key'+('DADA'[TEST]));key('Key'+('SSWW'[TEST]));step(150)
          }
        }
        return {x:run.p.x,y:run.p.y,cx:run.cam.x,cy:run.cam.y,t:run.t,mode:run.mode}
        }""".replace('TEST',str(i)))
        if z['mode']=='ended':raise ValueError(z)
        if abs(z['x']-960)==3200 and abs(z['y']-617)==1850:break
    p.keyboard.up(h);p.keyboard.up(v)
    p.evaluate("for(let j=0;j<4;j++){if(run.mode==='draft'){step();step();key('Digit1')}step(150)}")
    z=p.evaluate("({x:run.p.x,y:run.p.y,cx:run.cam.x,cy:run.cam.y,t:run.t,mode:run.mode,core:run.core.hp})")
    print('edge',i,z,flush=True)
    assert abs(z['x']-960)==3200 and abs(z['y']-617)==1850 and abs(abs(z['cx']-960)-2400)<1 and abs(abs(z['cy']-617)-1645)<1
    if i in (1,2):snap(p,'edge'+str(i))
    if i%2:p.evaluate("clickAct('recall')")
    else:p.keyboard.press('q')
    r=p.evaluate("({x:run.p.x,y:run.p.y,cx:run.cam.x,cy:run.cam.y,cd:run.recallCD,recall:run.runTech.recalls})")
    assert r['x']==942 and r['y']==498 and r['cx']==942 and r['cy']==538 and r['cd']==8
    p.keyboard.press('q');assert p.evaluate("run.runTech.recalls===1")
    records.append({'edge':z,'recall':r})
    p.evaluate("typeof gc==='function'&&gc()")
 # Follow the radar to a real supply cache by keyboard events, then return on foot.
 p.goto(target.resolve().as_uri());p.wait_for_function("typeof nxt==='function'&&document.querySelector('canvas').style.visibility==='visible'",polling=80,timeout=55000)
 p.evaluate('step();step();step()')
 p.keyboard.press('Enter');p.evaluate("step();step();step();clickAct('car0');step()")
 p.evaluate("""()=>{for(let j=0;j<100;j++){
  if(run.mode==='draft'){step();step();key('Digit1')}
  if(run.mode!=='play')throw Error(run.mode);
  let d=run.runTech.depots?{x:942,y:498}:run.depots[0];
  let dx=d.x-run.p.x,dy=d.y-run.p.y;
  key('KeyA',dx>-39);key('KeyD',dx<39);key('KeyW',dy>-39);key('KeyS',dy<39);
  if(run.runTech.depots&&Math.hypot(dx,dy)<65)break;
  step(150)
 }}""")
 depot=p.evaluate("({x:run.p.x,y:run.p.y,boxes:run.runTech.depots,recasts:run.again,recalls:run.runTech.recalls,t:run.t})")
 assert depot['boxes']==1 and depot['recasts']==3 and depot['recalls']==0 and abs(depot['x']-942)<66 and abs(depot['y']-498)<66,depot
 assert not errors and not net,(errors,net)
 result=dict(edges=records,depot=depot,errors=errors,network=net,browser=b.version,sha=hashlib.sha256(target.read_bytes()).hexdigest())
 (out/'camera.json').write_text(json.dumps(result,indent=2));print(json.dumps(result))
 b.close()
