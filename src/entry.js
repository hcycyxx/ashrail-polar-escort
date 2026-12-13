async function play(){
 const cv=document.querySelector('#canvas'),ctx=cv.getContext('2d',{alpha:false}),img={},load=document.querySelector('#s'),status=load.querySelector('span');
 let done=0,res=Object.entries(RESOURCES);
 await Promise.all(res.map(([name,data])=>new Promise((resolve,reject)=>{
    let o=new Image();o.onload=()=>{img[name]=o;load.querySelector('i').style.width=(++done/res.length*100)+'%';status.textContent='正在载入机库  /  '+done+' · '+res.length;delete RESOURCES[name];resolve()};o.onerror=reject;o.src=data
 })));
 const key='ashrail.1.meta';let saved,ok=true;
 try{saved=JSON.parse(localStorage.getItem(key))}catch{ok=false}
 const a=Device(),view=ASH.View(ctx,img,(w,h)=>{const a=document.createElement('canvas');a.width=w;a.height=h;return a});
 function write(m){try{localStorage.setItem(key,JSON.stringify(m));ok=true}catch{if(ok)g.tip('本次进度只保留至关闭游戏');ok=false}}
 const g=new ASH.Game(saved,write,a.sound);
 g.touchUI=typeof matchMedia==='function'&&matchMedia('(pointer: coarse)').matches;

// The game state only contains scalar metadata: never execute files or import a live run.
 const input=document.getElementById('saveFile'),safeKey=key+'.backup';
 const wrap=value=>JSON.stringify({format:'ASHRAIL',schema:1,progress:value},null,2);
 const restore=raw=>{
    if(typeof raw!=='string'||raw.length>8192)throw Error('size');
    const file=JSON.parse(raw);
    if(file?.format!=='ASHRAIL'||file?.schema!==1)throw Error('format');
    const m=file.progress,def=ASH.valid(null);
    if(!m||!Array.isArray(m.lab)||m.lab.length!==4||!m.lab.every(n=>Number.isInteger(n)&&n>=0&&n<=3))throw Error('lab');
    for(let k of Object.keys(def)){
      if(k==='lab')continue;
      if(typeof m[k]!==typeof def[k])throw Error('bad field');
      if(typeof def[k]==='number'&&(!Number.isSafeInteger(m[k])||m[k]<0||m[k]>999999999))throw Error('field');
    }
    if(m.wins>m.runs||m.mode>1||m.pilot>2||m.medals>255||m.veteran>7||m.crowns>m.wins)throw Error('stats');
    return ASH.valid(m)
 };
 try{g.hasBackup=!!restore(localStorage.getItem(safeKey))}catch{g.hasBackup=false}
 function openRestore(data,backup){
  if(g.mode!=='settings'||g.back!=='home')return;
  try{
    g.pending=restore(data);g.msgEnd=0;g.fromBackup=backup;g.set('restore');paint()
  }catch{g.tip('无法识别存档 · 请使用游戏导出的 JSON 文件')}
 }
 input.addEventListener('change',async()=>{
    const f=input.files?.[0];input.value='';if(!f)return;
    if(f.size>8192){g.tip('文件过大 · 请选择游戏存档');return}
    try{openRestore(await f.text(),false)}catch{g.tip('未能读取存档')}
 });
 function transfer(act){
   if(g.mode==='restore'){
     if(act==='back'){g.pending=null;g.set('settings')}
     if(act==='importYes'&&g.pending){
       try{
        const old=wrap(g.meta),state=g.pending;
        localStorage.setItem(safeKey,old);g.hasBackup=true;
        localStorage.setItem(key,JSON.stringify(state));
        g.meta=state;ok=true;g.pending=null;g.set('settings');g.sfx('link');g.tip('已切换存档，原进度可还原')
       }catch{g.tip('浏览器存储不可用 · 未替换进度')}
     }
     return true
   }
   if(g.mode!=='settings'||g.back!=='home')return false;
   if(act==='export'){
     const link=document.createElement('a'),url=URL.createObjectURL(new Blob([wrap(g.meta)],{type:'application/json'}));
     link.href=url;link.download='烬轨_存档_'+g.meta.runs+'.json';document.body.appendChild(link);
     try{link.click()}finally{link.remove();setTimeout(()=>URL.revokeObjectURL(url),60000)}
     return true
   }
   if(act==='import'){input.click();return true}
   if(act==='recover'){try{openRestore(localStorage.getItem(safeKey),true)}catch{g.tip('本地备份不可用')}return true}
   return false
 }

 let prev=null,buf=0,held={},drag=0;
 const setButton=p=>g.buttons.find(b=>p.x>=b.x&&p.x<=b.x+b.w&&p.y>=b.y&&p.y<=b.y+b.h)?.act;
 const xy=e=>{const b=cv.getBoundingClientRect();return b.width<b.height?{x:(e.clientY-b.top)*1920/b.height,y:(b.right-e.clientX)*1080/b.width}:{x:(e.clientX-b.left)*1920/b.width,y:(e.clientY-b.top)*1080/b.height}};
 const wake=()=>{a.wake();a.tick(g)};
 const exec=act=>{if(!act)return;let mode=g.mode;if(!transfer(act))g.do(act);if(g.mode!=='play'){drag=0;g.stick=null;held={}}a.tick(g);if(mode!==g.mode)paint()};
 cv.addEventListener('pointerdown',e=>{
    if(e.button!==0&&e.pointerType!=='touch')return;
    g.touchUI=e.pointerType==='touch'||e.pointerType==='pen';
    e.preventDefault();cv.focus({preventScroll:true});wake();g.cursor=xy(e);
    const act=setButton(g.cursor);
    if(act){exec(act);return}
    if(g.mode==='play'&&!g.stick){
       drag=e.pointerId;g.stick={...g.cursor,dx:0,dy:0};try{cv.setPointerCapture(drag)}catch{}
    }
 });
 cv.addEventListener('pointermove',e=>{
    g.cursor=xy(e);
    if(g.stick&&drag===e.pointerId){let j=g.stick;j.dx=g.cursor.x-j.x;j.dy=g.cursor.y-j.y;if(Math.hypot(j.dx,j.dy)<13)j.dx=j.dy=0}
 });
 const release=e=>{if(e.pointerId===drag){g.stick=null;drag=0}if(e.pointerType==='touch')g.cursor={x:-1,y:-1}};
 for(let k of ['pointerup','pointercancel','lostpointercapture'])cv.addEventListener(k,release);
 cv.addEventListener('pointerleave',e=>{if(!g.stick)g.cursor={x:-1,y:-1}});
 cv.oncontextmenu=e=>e.preventDefault();
 const bind={KeyW:'w',KeyA:'a',KeyS:'s',KeyD:'d',ArrowLeft:'a',ArrowRight:'d',ArrowUp:'w',ArrowDown:'s'};
 const update=()=>{g.keys={};for(const code in held)if(held[code])g.keys[bind[code]]=true};
 addEventListener('keyup',e=>{if(bind[e.code]){delete held[e.code];update()}});
 addEventListener('keydown',e=>{
   if(e.altKey||e.metaKey||e.ctrlKey)return;
   let c=e.code, act='',mode=g.mode;
   if(c==='Escape'||c==='KeyP'){
     act=({play:'pause',pause:'resume',confirm:'cancel',settings:'back',lab:'back',log:'back',help:'back',report:'back',restore:'back'})[mode]
   }else if(c==='KeyF')act='full';else if(c==='KeyM')act='mute';
   else if(c==='Enter'&&(mode==='home'||mode==='ended'))act='start';
   else if(mode==='station'&&/^(Digit|Numpad)[123]$/.test(c))act='car'+(+c.slice(-1)-1);
   else if(mode==='junction'&&/^(Digit|Numpad)[12]$/.test(c))act='route'+(+c.slice(-1)-1);
   else if(/^(Digit|Numpad)[123]$/.test(c)&&(mode==='home'||mode==='draft'))act=(mode==='home'?'p':'c')+(+c.slice(-1)-1);
   else if(mode==='play')act=({KeyQ:'recall',KeyE:'emp',Space:'dash',ShiftLeft:'dash',ShiftRight:'dash'})[c];
   else if(mode==='draft'&&c==='KeyR')act='recast';
   else if(mode==='help')act=({ArrowRight:'next',ArrowLeft:'prev'})[c];
   if(!act&&!bind[c])return;g.touchUI=false;e.preventDefault();if(e.repeat)return;wake();
   if(act){if(mode==='play')update();exec(act)}else if(mode==='play'){held[c]=true;update()}
 });
 function stop(){if(g.mode==='play')exec('pause');a.nap();held={};g.keys={};drag=0;g.stick=null;prev=null;buf=0}
 addEventListener('blur',stop);addEventListener('orientationchange',stop);document.addEventListener('visibilitychange',()=>{if(document.hidden)stop()});
 const paint=()=>{view.draw(g);let s=setButton(g.cursor)?'pointer':g.mode==='play'?'crosshair':'default';if(cv.style.cursor!==s)cv.style.cursor=s};
 function frame(now){
   const d=prev===null?0:Math.min(.15,Math.max(0,(now-prev)/1000));prev=now;buf+=d;
   let dirty=false;
   while(buf+1e-8>=1/60){
     if(g.mode==='play')update();
     g.tick();buf-=1/60;dirty=true
   }
   if(dirty){paint();a.tick(g)}
   requestAnimationFrame(frame)
 }
 if(!ok)g.tip('浏览器本地存储不可用 · 关闭后进度不保留');
 paint();load.remove();cv.style.visibility='visible';requestAnimationFrame(frame);
}
play().catch(e=>{console.error(e);const s=document.querySelector('#s span');if(s)s.textContent='素材未完整加载，请用新版 Chrome 或 Edge 重新打开原始 HTML。'});
