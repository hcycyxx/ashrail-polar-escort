from pathlib import Path
import json,os,zipfile,sys,hashlib,threading,contextlib,urllib.parse
from http.server import ThreadingHTTPServer,BaseHTTPRequestHandler
from playwright.sync_api import sync_playwright
base=Path.cwd();test=base/'proof'
zip=next((base/'deliver').glob('*Toy*.zip'))
with zipfile.ZipFile(zip) as f:
 assert f.testzip() is None
 files={n:f.read(n) for n in f.namelist()}
requests=[];errs=[];logs=[];unknown=[];shots=[]
class Handle(BaseHTTPRequestHandler):
 def log_message(self,*a):pass
 def do_GET(self):
  p=urllib.parse.urlsplit(self.path).path
  part=p.removeprefix('/sub/into/ashrail/')
  if p in ['/frame','/sandbox']:
   attr='sandbox="allow-scripts" allow="fullscreen \x27none\x27"' if p=='/sandbox' else 'allowfullscreen'
   d=('<!doctype html><meta name="viewport" content="width=device-width,initial-scale=1,maximum-scale=1"><style>body{margin:0}iframe{display:block;border:0;width:100vw;height:100vh}</style><iframe id="toy" '+attr+' src="/sub/into/ashrail/index.html?check=1"></iframe>').encode()
   mime='text/html'
  elif part in files:
   d=files[part];mime={'webp':'image/webp','js':'text/javascript','css':'text/css','html':'text/html'}[part.split('.')[-1]]
   requests.append(part)
  elif p=='/favicon.ico':
   self.send_response(204);self.end_headers();return
  else:
   errs.append(p);self.send_error(404);return
  self.send_response(200);self.send_header('Content-Length',str(len(d)));self.send_header('Content-Type',mime+('; charset=utf-8' if mime.startswith('text') else ''));self.send_header('X-Content-Type-Options','nosniff');self.send_header('Cache-Control','no-store')
  self.end_headers();self.wfile.write(d)
class LocalServer(ThreadingHTTPServer):
 request_queue_size=64
srv=LocalServer(('127.0.0.1',0),Handle)
origin='http://127.0.0.1:'+str(srv.server_port)
threading.Thread(target=srv.serve_forever,daemon=True).start()
def guard(r):
 if r.request.url.startswith(origin+'/'):r.continue_()
 else:unknown.append(r.request.url);r.abort()
def watch(p):
 p.context.route('**/*',guard)
 p.on('console',lambda x:errs.append('console '+x.text) if x.type=='error' else logs.append(x.type+': '+x.text))
 p.on('pageerror',lambda e:errs.append('page '+str(e)))
 p.on('requestfailed',lambda r:errs.append('failed '+r.url))
 p.on('response',lambda r:errs.append('404 '+r.url) if r.status>=400 else None)
 p.set_default_timeout(120000)
 p.set_default_navigation_timeout(120000)
def snap(p,name):
 p.screenshot(path=str(test/(name+'.jpg')),quality=89,timeout=30000);shots.append(name)
def status():
 return {'browser':browser.version,'archive_sha256':hashlib.sha256(zip.read_bytes()).hexdigest(),'count':len(set(requests)),'missing':sorted(set(files)-set(requests)),'errors':errs,'external':unknown,'logs':logs[-5:],'shots':shots}
launch=dict(executable_path=os.environ.get('CHROMIUM_PATH') or None,headless=True,ignore_default_args=['--disable-dev-shm-usage'],args=['--disable-gpu','--disable-gpu-rasterization','--disable-gpu-compositing','--disable-accelerated-2d-canvas','--disable-background-networking','--disk-cache-size=1','--enable-low-end-device-mode','--num-raster-threads=1','--autoplay-policy=user-gesture-required','--js-flags=--max-old-space-size=96 --max-semi-space-size=2 --expose-gc'])
probe="""
if(location.pathname.endsWith("index.html")){
 const OrigAudio=window.AudioContext;
 window.acts=[];
 window.AudioContext=class extends OrigAudio{constructor(...args){super(...args);window.acts.push(this)}};
 document.addEventListener('DOMContentLoaded',()=>{
  const orig=ASH.Game.prototype.tick;
  ASH.Game.prototype.tick=function(){window.g=this;return orig.call(this)};
 });
}
"""
def entry(context,path):
 global p,q
 p=context.new_page();watch(p);p.add_init_script(probe)
 p.goto(origin+path);q=p.frames[-1]
 wait('home')
 assert q.evaluate('acts.length===0')
def wait(m):
 q.wait_for_function('m=>window.g&&g.mode===m&&g.buttons.length>0',arg=m,polling=50)
def xy(a):
 return q.evaluate("""a=>{
  const r=document.querySelector('canvas').getBoundingClientRect(),b=g.buttons.find(e=>e.act===a);
  if(typeof a==='string'&&!b)throw Error('Missing '+a+' in '+g.mode)
  const x=(b?b.x+b.w*.5:a[0])/1920,y=(b?b.y+b.h*.5:a[1])/1080;
  return r.width<r.height?[r.right-y*r.width,r.top+x*r.height]:[r.left+x*r.width,r.top+y*r.height]
 }""",a)
def touch(a,m=None):
 p.touchscreen.tap(*xy(a))
 if m:wait(m)
def click(a,m=None):
 p.mouse.click(*xy(a))
 if m:wait(m)
def state():return q.evaluate('g.meta')
def phone(w,h):
 c=browser.new_context(viewport={'width':w,'height':h},has_touch=True,is_mobile=True,device_scale_factor=2)
 entry(c,'/sandbox')
 assert q.evaluate("()=>{try{return !!localStorage&&false}catch(e){return e.name==='SecurityError'}}")
 touch('signals','help');q.wait_for_function("acts.length===1&&acts[0].state==='running'");touch('back','home')
 touch('p2');touch('settings','settings');touch('calm');assert state()['calm'] and state()['pilot']==2
 touch('export');assert q.evaluate("g.msg.includes('不可用')")
 touch('import');assert q.evaluate("g.msg.includes('不可用')")
 touch('full');assert q.evaluate("g.msg.includes('不支持全屏')")
 touch('back','home');touch('start','station');q.wait_for_function('g.q>.23');touch('car1','play')
 sid=c.new_cdp_session(p)
 def point(pid,a):
  x,y=xy(a);return {'id':pid,'x':x,'y':y,'radiusX':2,'radiusY':2,'force':.7}
 def move(k,*touches):
  sid.send('Input.dispatchTouchEvent',{'type':k,'touchPoints':list(touches)})
 b=point(11,[415,555]);left=point(11,[269,556]);move('touchStart',b);move('touchMove',left)
 q.wait_for_function('g.p.x<899')
 dash=point(22,'dash');move('touchStart',left,dash);q.wait_for_function('g.stats.dash===1');move('touchEnd')
 touch('pause','pause');touch('inspect','report');touch('back','pause');touch('resume','play')
 q.evaluate('window.dispatchEvent(new Event("blur"))');wait('pause');t=q.evaluate('g.t');p.wait_for_timeout(210);assert t==q.evaluate('g.t')
 touch('resume','play');p.wait_for_timeout(150);snap(p,'phone'+str(w));r=q.evaluate("""()=>{
   const b=document.querySelector('canvas').getBoundingClientRect();
   return {coarse:matchMedia('(pointer:coarse)').matches, audio:acts[0].state, canvas:[b.width,b.height],dash:g.stats.dash,x:g.p.x,pilot:g.meta.pilot,calm:g.meta.calm,t:g.t}
 }""")
 assert r['coarse'] and (r['canvas'][0]<r['canvas'][1])==(w<h) and r['x']<903
 assert r['audio']=='running' and r['dash']==1
 c.close();return r
def desktop():
 c=browser.new_context(viewport={'width':1200,'height':675});entry(c,'/sub/into/ashrail/index.html?desktop=1')
 click('p1');q.wait_for_function("acts[0].state==='running'");click('settings','settings');click('calm')
 a=state();click('export');assert q.evaluate("g.msg.includes('已更新')")
 click('shake');click('mute');b=state();assert a!=b
 click('import','restore');click('back','settings');assert state()==b
 click('import','restore');click('importYes','settings');assert state()==a
 p.reload();wait('home');assert state()==a
 click('settings','settings');click('recover','restore');click('importYes','settings');assert state()==b
 p.reload();wait('home');assert state()==b
 p.keyboard.press('Enter');wait('station');q.wait_for_function('g.q>.23');p.keyboard.press('3');wait('play');p.keyboard.down('d');q.wait_for_function("g.p.x>1010");p.keyboard.up('d');p.keyboard.press('Space');p.keyboard.press('Escape');wait('pause')
 assert q.evaluate('g.stats.dash===1');click('resume','play')
 c.close();return {'real_clock':True,'keyboard':True,'mouse':True,'gesture_audio':True,'restore_cancel':True,'restore':True,'recovery':True,'preserved_on_reload':True}
with sync_playwright() as pw:
 browser=pw.chromium.launch(**launch)
 try:
  r={'desktop':desktop()};print(r,flush=True)
  for w,h in [(844,390),(390,844)]:
   r[str(w)]=phone(w,h);print(r[str(w)],flush=True)
  r.update(status());assert not errs and not unknown and not r['missing']
  (test/'touch.json').write_text(json.dumps(r,ensure_ascii=False,indent=2))
 finally:print(status(),flush=True);browser.close();srv.shutdown()

