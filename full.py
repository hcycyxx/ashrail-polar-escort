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
driver=(base/'tools/crown-chrome.py').read_text()
probe=driver.split('probe="""')[1].split('"""')[0] % 55078
script=driver.split('script="""')[1].split('"""')[0]
bot=(base/'tools/pilot.cjs').read_text()
wait="typeof nxt==='function'&&document.querySelector('canvas').style.visibility==='visible'"
with sync_playwright() as pw:
 browser=pw.chromium.launch(**launch)
 try:
  p=browser.new_page(viewport={'width':960,'height':540},has_touch=True)
  watch(p)
  p.add_init_script('if (location.pathname.endsWith("index.html")){'+probe+'}')
  p.goto(origin+'/frame')
  q=p.frames[-1]
  q.wait_for_function(wait,polling=60,timeout=120000)
  q.evaluate('step();step();step()')
  q.evaluate('()=>{'+bot+'\n'+script+'}')
  q.locator('#canvas').focus()
  p.keyboard.press('m');p.keyboard.press('2');p.keyboard.press('Enter')
  q.evaluate('step()')
  print('Start',status(),flush=True)
  assert not status()['missing']
  for i in range(740):
   a=q.evaluate('drive(7)')
   if a=='ended':break
   if a not in ('play','draft','junction','station'):
    if a in ['lesson_y','breach']:snap(p,a)
    if a=='lesson_y':
     before=q.evaluate('[run.t,run.crown.gate.left]');p.keyboard.press('Escape');q.evaluate('step();step();step()')
     assert q.evaluate('[run.t,run.crown.gate.left]')==before and q.evaluate('run.mode')=='pause'
     p.keyboard.press('Escape');q.evaluate('step()')
   if not i%5:
    q.evaluate("typeof gc==='function'&&gc()")
    print(q.evaluate('[run.t,run.stage,run.kills,run.won,performance.memory?.usedJSHeapSize]'),flush=True)
   q.evaluate("document.querySelector('canvas').getContext('2d').getImageData(80,80,1,1).width")
  r=q.evaluate("({seed:run.seed,mode:run.mode,tech:run.runTech,cars:run.inventory,won:run.won,kills:run.kills,t:run.t,stage:run.stage,aid:run.aid,gate:run.crown?.passed,phase:run.crown?.phase,meta:run.meta,stats})")
  q.evaluate("step();step()");snap(p,'victory')
  assert r['mode']=='ended' and r['won']==4 and r['phase']==2
  q.evaluate("clickAct('brief');step()");assert q.evaluate('run.mode')=='report'
  p.reload();q=p.frames[-1];q.wait_for_function(wait,polling=60,timeout=60000);q.evaluate('step();step();step()')
  r['after_reload']=q.evaluate('run.meta')
  assert r['after_reload']==r['meta']
  compare=base/'proof/crown-chrome.json'
  baseline=json.loads(compare.read_text())
  r['offline_diff']=[key for key,value in r.items() if key not in ['stats'] and baseline.get(key)!=value]
  print(json.dumps(r,ensure_ascii=False),flush=True)
  r.update(status());r['compared_to']=baseline['sha256'];(test/'full.json').write_text(json.dumps(r,ensure_ascii=False,indent=2))
  assert not errs and not unknown and not r['offline_diff']
 finally:
  print(status(),flush=True);browser.close();srv.shutdown()

