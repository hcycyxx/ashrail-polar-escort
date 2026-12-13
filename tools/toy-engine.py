"""Play test cases against the exact engine in this game's own Toy archive.
Run only on an archive you built from this project; no external packages are used."""
from pathlib import Path as P
import zipfile, hashlib, shutil, subprocess, tempfile, json
base=P(__file__).resolve().parent.parent
archive=base/'deliver/烬轨_极夜护航_零距飞行_v1.4.0_Toy上传包.zip'
with zipfile.ZipFile(archive) as z:
    assert z.testzip() is None and len(z.namelist())==32
    assert z.namelist()[0]=='index.html' and z.getinfo('index.html').file_size<1000000
    for stem in ('game','boot','sound'):
        names=[n for n in z.namelist() if n.startswith('js/'+stem+'-')]
        assert len(names)==1
        name=names[0];raw=z.read(name)
        assert name=='js/'+stem+'-'+hashlib.sha256(raw).hexdigest()[:16]+'.js'
        assert ('./'+name).encode() in z.read('index.html')
        if stem=='game':js=raw
    assert z.read(name)==(base/'src/sound.js').read_bytes()
    for f in (base/'art').glob('*.webp'):
        if not f.stem.startswith(('pilot','ark','enemy')):assert f.read_bytes()==z.read('art/'+f.name)
    refs={x.filename:x.file_size for x in z.infolist()}
# Verify that the embedding package has the generated game's own code, except for
# the UI wording/local fullscreen check and the omission of the Node module export.
src=(base/'build/sim.cjs').read_text('utf8')
txt=js.decode()
for a,b in [("if(document.fullscreenEnabled===false){this.tip('当前窗口不支持全屏');return}",""),("'备份存档'","'导出存档'"),("读取备份","导入存档"),("还原上次读取前的存档","还原上次导入前的存档"),("读取本地备份","导入本地存档"),("仅设备本地 · 不含单局进度","仅本地 JSON 文件 · 不含单局进度"),("返回机库后可在此备份或还原存档。","切换机库后可在此导入或导出存档。"),("本地单人游戏  /  存档依赖浏览器本地存储，关闭页面将结束当前护航。","本地单人游戏  /  进度保存在当前浏览器，关闭页面将结束当前护航。")]:
    assert a in txt,a
    txt=txt.replace(a,b)
assert txt==src.replace("if(typeof module!=='undefined')module.exports=ASH;","")
with tempfile.TemporaryDirectory(dir=base/'proof') as d:
    work=P(d);(work/'build').mkdir();(work/'tools').mkdir()
    (work/'build/sim.cjs').write_bytes(js+b'\nmodule.exports=ASH;\n')
    for p in (base/'tools').glob('*.cjs'):shutil.copyfile(p,work/'tools'/p.name)
    result={'archive_sha256':hashlib.sha256(archive.read_bytes()).hexdigest(),'engine_sha256':hashlib.sha256(js).hexdigest(),'files':refs,'no_logic_changes':True}
    for k in ['convoy-check','crown-check','routes']:
        r=subprocess.run(['node',str(work/'tools'/(k+'.cjs'))],capture_output=True,check=True).stdout.decode()
        result[k]=r.splitlines()[-1]
        if k=='routes':result['campaign_results']=[json.loads(x) for x in r.splitlines() if x.startswith('{')]
        print(k,result[k],flush=True)
    (base/'proof/toy-engine.json').write_text(json.dumps(result,ensure_ascii=False,indent=2),'utf8')
