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
 let prev=null,buf=0,held={},drag=0;
 const setButton=p=>g.buttons.find(b=>p.x>=b.x&&p.x<=b.x+b.w&&p.y>=b.y&&p.y<=b.y+b.h)?.act;
 const xy=e=>{const b=cv.getBoundingClientRect();return {x:(e.clientX-b.left)*1920/b.width,y:(e.clientY-b.top)*1080/b.height}};
 const wake=()=>{a.wake();a.tick(g)};
 const exec=act=>{if(!act)return;let mode=g.mode;g.do(act);if(g.mode!=='play'){drag=0;g.stick=null;held={}}a.tick(g);if(mode!==g.mode)paint()};
 cv.addEventListener('pointerdown',e=>{
    if(e.button!==0&&e.pointerType!=='touch')return;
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
     act=({play:'pause',pause:'resume',confirm:'cancel',settings:'back',lab:'back',log:'back',help:'back'})[mode]
   }else if(c==='KeyF')act='full';else if(c==='KeyM')act='mute';
   else if(c==='Enter'&&(mode==='home'||mode==='ended'))act='start';
   else if(/^(Digit|Numpad)[123]$/.test(c)&&(mode==='home'||mode==='draft'))act=(mode==='home'?'p':'c')+(+c.slice(-1)-1);
   else if(mode==='play')act=({KeyE:'emp',Space:'dash',ShiftLeft:'dash',ShiftRight:'dash'})[c];
   else if(mode==='draft'&&c==='KeyR')act='recast';
   else if(mode==='help')act=({ArrowRight:'next',ArrowLeft:'prev'})[c];
   if(!act&&!bind[c])return;e.preventDefault();if(e.repeat)return;wake();
   if(act)exec(act);else if(mode==='play'){held[c]=true;update()}
 });
 function stop(){if(g.mode==='play')exec('pause');a.nap();held={};g.keys={};drag=0;g.stick=null;prev=null;buf=0}
 addEventListener('blur',stop);document.addEventListener('visibilitychange',()=>{if(document.hidden)stop()});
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
