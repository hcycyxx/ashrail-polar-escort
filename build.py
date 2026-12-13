from pathlib import Path
import hashlib,base64,json,zipfile,re,mimetypes,sys
source=Path(__file__).resolve().parent
td=source/'deliver'
archive=td/'烬轨_极夜护航_零距飞行_v1.4.0_Toy上传包.zip'
load=lambda x:(source/'src'/x).read_text(encoding='utf-8')
sha=lambda b:hashlib.sha256(b).hexdigest()
offline=(source/'deliver/烬轨_极夜护航.html').read_bytes()
art={f.stem:f.read_bytes() for f in sorted((source/'art').glob('*.webp')) if not f.stem.startswith(('pilot','ark','enemy'))}
engine='\n'.join(load(f) for f in ['game.js','crown.js','range.js','view.js','dispatch.js','crown-view.js','range-view.js','joints.js','motion.js','play.js'])
index=load('index.html')
entry=load('entry.js')
sound=load('sound.js')
assert index.replace('/*ENGINE*/',engine).replace('/*AUDIO*/',sound).replace('/*BOOT*/',entry).replace('/*ART*/',json.dumps({n:'data:image/webp;base64,'+base64.b64encode(d).decode('ascii') for n,d in art.items()})).encode()==offline
def alter(s,a,b):
 assert s.count(a)==1,a
 return s.replace(a,b)
assert len(art)==27
css=re.search('<style>(.*?)</style>',index,re.S)[1].strip()+'\n'
html=re.sub('<style>.*?</style>','<link rel="stylesheet" href="./css/game.css">\n<link rel="icon" type="image/webp" href="./art/unit0.webp">\n',index,flags=re.S)
html=html[:html.index('<input type')]+'''<script defer src="./js/game.js"></script>
<script defer src="./js/sound.js"></script>
<script defer src="./js/boot.js"></script>
</body></html>
'''
# UI and supported persistence only. Keep original safe schema parser, preview and confirmation.
engine=alter(engine,"if(act=='full'){if(typeof document!=='undefined'){try{", "if(act=='full'){if(typeof document!=='undefined'){if(document.fullscreenEnabled===false){this.tip('当前窗口不支持全屏');return}try{")
for a,b in [("'导出存档'","'备份存档'"),('导入存档','读取备份'),('还原上次导入前的存档','还原上次读取前的存档'),('导入本地存档','读取本地备份'),('仅本地 JSON 文件 · 不含单局进度','仅设备本地 · 不含单局进度'),('切换机库后可在此导入或导出存档。','返回机库后可在此备份或还原存档。'),('本地单人游戏  /  进度保存在当前浏览器，关闭页面将结束当前护航。','本地单人游戏  /  存档依赖浏览器本地存储，关闭页面将结束当前护航。')]:engine=alter(engine,a,b)
engine=alter(engine,"if(typeof module!=='undefined')module.exports=ASH;","")
entry=alter(entry,"const input=document.getElementById('saveFile'),safeKey=key+'.backup';","const safeKey=key+'.backup',slotKey=key+'.manual';")
entry=entry[:entry.index(" input.addEventListener('change'")]+entry[entry.index(" function transfer(act)"):]
entry=entry[:entry.index("   if(act==='export')")]+"""   if(act==='export'){
     try{
       localStorage.setItem(slotKey,wrap(g.meta));
       g.tip('本地备份已更新 · 不含单局进度')
     }catch{g.tip('浏览器存储不可用 · 无法建立备份')}
     return true
   }
   if(act==='import'){
     try{
       const raw=localStorage.getItem(slotKey);
       if(raw)openRestore(raw,false);else g.tip('暂无备份 · 请先备份存档')
     }catch{g.tip('浏览器存储不可用 · 无法读取备份')}
     return true
   }
"""+entry[entry.index("   if(act==='recover')"):]
entry=alter(entry,'素材未完整加载，请用新版 Chrome 或 Edge 重新打开原始 HTML。','素材未完整加载，请刷新页面。')
entry='const RESOURCES='+json.dumps({n:'./art/'+n+'.webp' for n in art},indent=1)+';\n'+entry
# Hash only the final post-adaptation bytes. Stable CSS and art URLs keep their published cache identity.
scripts={}
for stem,code in [('game',engine),('boot',entry),('sound',sound)]:
 raw=code.encode('utf-8')
 path='js/'+stem+'-'+sha(raw)[:16]+'.js'
 scripts[path]=raw
 html=alter(html,'./js/'+stem+'.js','./'+path)
files={'index.html':html.encode(),'css/game.css':css.encode(),**scripts}
for n,d in art.items():files['art/'+n+'.webp']=d
for n,d in files.items():
 assert re.fullmatch('[a-z0-9./-]+',n) and '..' not in n and not n.startswith('/')
 if n.endswith('webp'):continue
 assert not re.search(r'https?://|//cdn|fetch\(|XMLHttpRequest|WebSocket|data:image|\.download[ =]|<input|<iframe|sendBeacon|\.blob:|URL.createObjectURL|\beval\(',d.decode())
refs=set(re.findall(r'"[.]/([a-z0-9./-]+)"',html+'\n'+entry))
assert refs==set(files)-{'index.html'},(refs,set(files))
assert len(files['index.html'])<10000 and sum(map(len,files.values()))<50000000
with zipfile.ZipFile(archive,'w',zipfile.ZIP_DEFLATED,compresslevel=9) as z:
 for n,d in files.items():
  i=zipfile.ZipInfo(n,(2026,12,13,0,0,0))
  i.compress_type=zipfile.ZIP_DEFLATED
  i.external_attr=0o100644<<16
  z.writestr(i,d)
with zipfile.ZipFile(archive) as z:
 assert z.testzip() is None and z.namelist()==list(files)
 assert all(z.read(n)==d for n,d in files.items())
 print(json.dumps({'archive':str(archive),'bytes':archive.stat().st_size,'unpacked':sum(map(len,files.values())),'sha':sha(archive.read_bytes()),'count':len(files),'head':{k:len(v) for k,v in list(files.items())[:5]},'original':len(offline),'webps':len(art)},ensure_ascii=False))
