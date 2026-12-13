"""Offline bundle builder: embedded resources, no CDN, no network dependencies."""
from pathlib import Path
from base64 import b64encode
import json
base=Path(__file__).resolve().parent.parent
def get(name):return (base/'src'/name).read_text('utf8')
for name in ['deliver','build','proof']:(base/name).mkdir(exist_ok=True)
resources={f.stem:'data:image/webp;base64,'+b64encode(f.read_bytes()).decode('ascii') for f in sorted((base/'art').glob('*.webp')) if not f.stem.startswith(('pilot','ark','enemy'))}
engine='\n'.join(get(f) for f in ['game.js','crown.js','range.js','view.js','dispatch.js','crown-view.js','range-view.js','joints.js','motion.js','play.js'])
(base/'build/sim.cjs').write_text(engine,'utf8')
out=get('index.html').replace('/*ENGINE*/',engine).replace('/*AUDIO*/',get('sound.js')).replace('/*BOOT*/',get('entry.js')).replace('/*ART*/',json.dumps(resources))
(base/'deliver/烬轨_极夜护航.html').write_text(out,'utf8',newline='\n')
print('Offline single file:',len(resources),'embedded sprites;',len(out.encode('utf8')),'B')
