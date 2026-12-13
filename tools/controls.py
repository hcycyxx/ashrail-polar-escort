"""Mobile viewport, local export/import and legacy-profile regression of the bundled game.
Use ASHRAIL_OLD_HTML to check the SHA-verified original 1.3.0 alongside this build.
The source profile is simulated, with copies under an isolated file URL; no real saves are read."""
import hashlib,json,os,shutil,tempfile
from pathlib import Path
from playwright.sync_api import sync_playwright
from accept import probe,out,D,file,photo
new=D/'deliver/烬轨_极夜护航.html'
legacy='435c2e8ad0168876b3523d348d21092208dc7e2ebf4323c966f868c521417d9a'
def digest(path): return hashlib.sha256(path.read_bytes()).hexdigest()
errors=[]; web=[]
def setup(context,url):
 q=context.new_page()
 q.on('pageerror',lambda e: errors.append(str(e)))
 q.on('request',lambda r: web.append(r.url) if r.url.startswith(('http://','https://')) else None)
 q.add_init_script(probe);q.set_default_timeout(120000);q.goto(url);wait(q,'home')
 return q
def wait(q,mode):
 q.wait_for_function('m=>window.gameUnderTest && gameUnderTest.mode===m && gameUnderTest.buttons.length>0',arg=mode)
def xy(q,act):
 return q.evaluate("""a=>{
   const b=document.getElementById('canvas').getBoundingClientRect(),v=gameUnderTest.buttons.find(t=>t.act===a);
   if(!Array.isArray(a)&&!v)throw Error('missing: '+a);
   const x=(v?v.x+v.w/2:a[0])/1920,y=(v?v.y+v.h/2:a[1])/1080;
   return b.width<b.height?[b.right-y*b.width,b.top+x*b.height]:[b.left+x*b.width,b.top+y*b.height];
 }""",act)
def tap(q,act,to=''):
 q.touchscreen.tap(*xy(q,act))
 if to:wait(q,to)
def click(q,act,to=''):
 q.mouse.click(*xy(q,act))
 if to:wait(q,to)
def data(q): return q.evaluate("gameUnderTest.meta")
def phone(b,w,h):
 c=b.new_context(offline=True,viewport={'width':w,'height':h},has_touch=True,is_mobile=True,device_scale_factor=2)
 q=setup(c,file); tap(q,'signals','help')
 assert q.evaluate("gameUnderTest.page===4");tap(q,'back','home')
 width,height,coarse=q.evaluate("()=>{let r=canvas.getBoundingClientRect();return [r.width,r.height,matchMedia('(pointer:coarse)').matches]}")
 assert coarse and ((width<height)==(w<h)) and min(width,height)>380
 tap(q,'p2');assert data(q)['pilot']==2
 tap(q,'settings','settings');tap(q,'calm');assert data(q)['calm']
 tap(q,'back','home');tap(q,'start','station');q.wait_for_function('gameUnderTest.q>.24');tap(q,'car2','play')
 # Pointer drag on the rotated CSS canvas, with a second touch tapping the action.
 q.mouse.move(*xy(q,[433,580]));q.mouse.down();q.mouse.move(*xy(q,[278,580]),steps=4)
 q.wait_for_function('gameUnderTest.p.x<502')
 tap(q,'dash');q.mouse.up()
 assert q.evaluate('gameUnderTest.stats.dash===1 && gameUnderTest.p.dx<0 && gameUnderTest.cam.x<650')
 tap(q,'recall')
 assert q.evaluate('gameUnderTest.runTech.recalls===1 && gameUnderTest.p.x===942 && gameUnderTest.cam.x===942')
 tap(q,'pause','pause');tap(q,'inspect','report');tap(q,'back','pause')
 tap(q,'settings','settings')
 assert not q.evaluate("gameUnderTest.buttons.some(b=>['import','export','recover'].includes(b.act))")
 tap(q,'back','pause');tap(q,'resume','play')
 q.evaluate("window.dispatchEvent(new Event('blur'))");wait(q,'pause')
 t=q.evaluate('gameUnderTest.t');q.wait_for_timeout(210)
 assert t==q.evaluate('gameUnderTest.t')
 tap(q,'resume','play');q.wait_for_timeout(200)
 q.screenshot(path=str(out/('phone-%s.png'%w)))
 result={'viewport':[w,h],'canvas':[width,height],'coarse':coarse,'pilot':data(q)['pilot'],'lowMotion':data(q)['calm'],
         'recall':q.evaluate('gameUnderTest.runTech.recalls'),'x_after_recall':q.evaluate('gameUnderTest.p.x'),'dash':q.evaluate('gameUnderTest.stats.dash'),'blur_paused':True}
 q.reload();wait(q,'home');assert data(q)['pilot']==2 and data(q)['calm']
 c.close()
 return result
def profile(b):
 c=b.new_context(offline=True,viewport={'width':1280,'height':720},accept_downloads=True)
 old=os.getenv('ASHRAIL_OLD_HTML')
 with tempfile.TemporaryDirectory(dir=out) as d:
  active=Path(d)/new.name
  if old:
   assert digest(Path(old))==legacy,'unexpected baseline'
   shutil.copyfile(old,active)
   q=setup(c,active.as_uri())
   click(q,'p1');click(q,'cycle');click(q,'daily');click(q,'settings','settings');click(q,'mute');click(q,'shake');click(q,'back','home')
   q.keyboard.press('Enter');wait(q,'station');q.wait_for_function('gameUnderTest.q>.23');q.keyboard.press('3');wait(q,'play');q.wait_for_timeout(300)
   q.keyboard.press('Escape');wait(q,'pause');click(q,'abandon','confirm');click(q,'end','ended')
   previous=data(q);assert previous['runs']==1 and previous['pilot']==1 and previous['mode']==1 and previous['daily']
   assert previous['mute'] and not previous['shake']
   q.close()
   shutil.copyfile(new,active)
   q=setup(c,active.as_uri())
   assert all(data(q)[k]==v for k,v in previous.items()),(data(q),previous)
   assert all(data(q)[k]==0 for k in ('rescues','crowns','parries')) and not data(q)['calm']
   result={'migrated_sha256':legacy,'fields_preserved':len(previous)}
  else:
   q=setup(c,file);result={'migration':'not checked: ASHRAIL_OLD_HTML unset'}
  click(q,'settings','settings');click(q,'calm')
  s1=data(q)
  with q.expect_download() as dl:click(q,'export')
  blob=dl.value.path().read_bytes()
  assert json.loads(blob)['progress']==s1
  click(q,'mute');click(q,'shake');s2=data(q)
  def load(buf):
   with q.expect_file_chooser() as ch:click(q,'import')
   ch.value.set_files({'name':'slot.json','mimeType':'application/json','buffer':buf})
  invalid=[b'{', b'0'*8200, b'{}', json.dumps({'format':'ASHRAIL','schema':1,'progress':dict(s1,lab=[-1,0,0,0])}).encode(),
           json.dumps({'format':'ASHRAIL','schema':1,'progress':dict(s1,wins=990)}).encode()]
  for i,f in enumerate(invalid):
   load(f);q.wait_for_timeout(140)
   assert data(q)==s2 and q.evaluate("gameUnderTest.mode==='settings'"),i
  load(blob);wait(q,'restore');assert data(q)==s2 and q.evaluate('gameUnderTest.msgEnd<=gameUnderTest.clock')
  photo(q,'browser_restore');click(q,'back','settings');assert data(q)==s2
  load(blob);wait(q,'restore');click(q,'importYes','settings');assert data(q)==s1
  q.reload();wait(q,'home');assert data(q)==s1
  click(q,'settings','settings');click(q,'recover','restore');click(q,'importYes','settings');assert data(q)==s2
  q.reload();wait(q,'home');assert data(q)==s2
  result.update({'export_preview_cancel_restore':True,'invalid_rejected':len(invalid),'backup_reload':True})
  c.close()
 return result
if __name__=='__main__':
 with sync_playwright() as p:
  b=p.chromium.launch(headless=True,executable_path=os.environ.get('CHROMIUM_PATH') or None,
    ignore_default_args=['--disable-dev-shm-usage'],args=['--disable-gpu','--disable-gpu-rasterization','--disable-gpu-compositing','--disable-accelerated-2d-canvas','--disable-background-networking','--enable-low-end-device-mode','--num-raster-threads=1'])
  result={'browser':b.version,'sha256':digest(new)}
  for w,h in [(844,390),(390,844)]:
   result[str(w)]=phone(b,w,h);print(result[str(w)],flush=True)
  result['save']=profile(b);print(result['save'],flush=True)
  b.close()
 result.update(errors=errors,external_requests=web)
 assert not errors and not web,(errors,web)
 (out/'controls.json').write_text(json.dumps(result,indent=2,ensure_ascii=False),'utf8')
