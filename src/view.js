// Visual layer. All layout in 1920×1080 native units; pointer coordinates transform at entry.
const dark='#07121b',panel='#0d1b25',muted='#a2b6bd',glow='#dceaf1',ochre='#ffb83f';
function View(ctx,img,newCanvas){
 let C=ctx;const A=img;let game;
 function rect(x,y,w,h,c){if(w<=0||h<=0)return;C.fillStyle=c;C.fillRect(x,y,w,h)}
 function ln(x,y,u,v,c,w=2){C.strokeStyle=c;C.lineWidth=w;C.beginPath();C.moveTo(x,y);C.lineTo(u,v);C.stroke()}
 function path(pts,c,s=null,w=1){
    C.beginPath();C.moveTo(pts[0],pts[1]);for(let i=2;i<pts.length;i+=2)C.lineTo(pts[i],pts[i+1]);C.closePath();
    if(c){C.fillStyle=c;C.fill()}if(s){C.strokeStyle=s;C.lineWidth=w;C.stroke()}
 }
 function disk(x,y,r,c,s=null,w=2,a=0,z=TAU){
    C.beginPath();C.arc(x,y,r,a,z);if(c){C.fillStyle=c;C.fill()}if(s){C.strokeStyle=s;C.lineWidth=w;C.stroke()}
 }
 function el(x,y,w,h,c,s=null,n=1){
   C.beginPath();C.ellipse(x,y,w,h,0,0,TAU);if(c){C.fillStyle=c;C.fill()}if(s){C.strokeStyle=s;C.lineWidth=n;C.stroke()}
 }
 function edge(x,y,w,h,c,s=null,n=1,k=14){
   path([x+k,y,x+w,y,x+w,y+h-k,x+w-k,y+h,x,y+h,x,y+k],c,s,n)
 }
 function grad(x,y,u,v,...cols){
    let g=C.createLinearGradient(x,y,u,v);cols.forEach((c,i)=>g.addColorStop(i/(cols.length-1),c));return g
 }
 function fade(x,y,w,h,c0,c1,horiz=false){rect(x,y,w,h,grad(x,y,x+(horiz?w:0),y+(horiz?0:h),c0,c1))}
 function save(x=0,y=0,r=0,a=1){C.save();if(x||y)C.translate(x,y);if(r)C.rotate(r);if(a!==1)C.globalAlpha*=clamp(a)}
 const restore=()=>C.restore()
 function tex(t,x,y,sz,col=milk,bold=true,al='left',width=1920,narrow=false){
    C.fillStyle=col;C.textAlign=al;C.textBaseline='middle';C.font=(bold?'bold ':'')+sz+'px '+(narrow?'"DejaVu Sans Condensed","Arial Narrow",':'')+'"Noto Sans CJK SC","Microsoft YaHei","PingFang SC","SimHei","Arial",sans-serif';C.fillText(String(t),x,y,width)
 }
 const num=(t,x,y,s,c=milk,al='left',w=1920)=>tex(t,x,y,s,c,true,al,w,true)
 function pic(name,x,y,w,h,ang=0,flip=false){
    let source=typeof name==='string'?A[name]:name;
    if(ang||flip){C.save();C.translate(x,y);if(ang)C.rotate(ang);if(flip)C.scale(-1,1);C.drawImage(source,-w/2,-h/2,w,h);C.restore()}
    else C.drawImage(source,x-w/2,y-h/2,w,h)
 }
 const glows={};
 function aura(x,y,r,c=ice,a=.6){
    if(a<=.002)return;
    if(!(c in glows)){
      const q=newCanvas(170,170),u=q.getContext('2d'),g=u.createRadialGradient(85,85,0,85,85,85);
      for(const [f,o] of [[0,'fe'],[.12,'ae'],[.31,'5f'],[.58,'26'],[1,'00']])g.addColorStop(f,c+o);
      u.fillStyle=g;u.fillRect(0,0,170,170);glows[c]=q
    }let b=C.globalAlpha;C.globalAlpha*=clamp(a);C.drawImage(glows[c],x-r,y-r,r*2,r*2);C.globalAlpha=b
 }
 function bar(x,y,w,h,f,c,seg=0){
   rect(x,y,w,h,'#253640');rect(x,y,w*clamp(f),h,c);
   if(seg)for(let i=1;i<seg;i++)rect(x+i*w/seg,y,2,h,'#111b20ae')
 }
 function link(act,x,y,w,h){const p=game.cursor;game.buttons.push({act,x,y,w,h});return p.x>=x&&p.x<=x+w&&p.y>=y&&p.y<=y+h}
 function button(a,v,x,y,w,h,primary=false,badge='',fs=27){
   let over=link(a,x,y,w,h),bg=primary?(over?'#ffdd89':ochre):(over?'#314859':'#11222feb'),fc=primary?dark:milk;
   edge(x,y,w,h,bg,primary?null:over?ice:'#617785',1.5,13);
   if(primary){rect(x+9,y+14,4,h-28,dark);for(let k=0;k<3;k++)path([x+w-52+k*11,y+h-28,x+w-44+k*11,y+h-28,x+w-51+k*11,y+h-14,x+w-59+k*11,y+h-14],'#22201366')}
   if(badge&&!game.touchUI){num(badge,x+24,y+h/2,19,primary?dark:muted);tex(v,x+w/2+12,y+h/2,fs,fc,true,'center',w-97)}
   else tex(v,x+w/2,y+h/2,fs,fc,true,'center',w-26)
 }
 function hex(x,y,r,c,s=null,w=2,off=PI/6){
   let pts=[];for(let i=0;i<6;i++)pts.push(x+r*cos(i*PI/3+off),y+r*sin(i*PI/3+off));path(pts,c,s,w)
 }
 function emblem(key,x,y,size,c){
   save(x,y);C.scale(size/100,size/100);C.lineJoin='round';C.lineCap='round';
   let base=c+'26';hex(0,0,49,base,c+'92',1.7);hex(0,0,42,null,c+'39',1.4);
   let q=(p,g=c)=>path(p,g),l=(x,y,u,v,w=4)=>ln(x,y,u,v,c,w),o=(x,y,r,n=4)=>disk(x,y,r,null,c,n);
   if(key=='amp'||key=='over'){for(let k=0;k<3;k++){let z=7+k*15;q([-22,18-z,-22,28-z,0,16-z,22,28-z,22,18-z,0,5-z])}}
   if(key=='shot'){for(let k=-1;k<=1;k++){save(k*16,abs(k)*8);q([-5,17,-5,-12,0,-24,5,-12,5,17]);restore()}}
   if(key=='orbit'){o(0,0,12);for(let i=0;i<3;i++){C.rotate(TAU/3);q([-6,-14,-18,-29,14,-27,23,-14,7,-18])}}
   if(key=='wing'){for(let i=0;i<2;i++){C.scale(-1,1);q([3,-6,29,-24,24,1,7,18]);q([10,12,24,5,21,15,11,23])}disk(0,0,6,c)}
   if(key=='chain'||key=='haste'){q([-19,3,3,-28,17,-28,4,-5,23,-7,-6,28,-1,5]);if(key=='haste')o(0,0,27,2)}
   if(key=='frost'){for(let i=0;i<6;i++){C.rotate(PI/3);l(0,0,0,28);l(0,19,7,12,3);l(0,19,-7,12,3)}}
   if(key=='crit'||key=='range'){o(0,0,20,3);o(0,0,7,4);for(let i=0;i<4;i++){C.rotate(PI/2);l(0,17,0,30,4)}}
   if(key=='zone'||key=='ward'||key=='armor'){path([-23,-18,0,-27,23,-18,20,9,0,27,-20,9],null,c,4);l(0,-11,0,11,7);l(-11,0,11,0,7)}
   if(key=='nova'||key=='bloom'){C.rotate(.61);q([-20,12,-24,-1,-13,-17,-10,0,1,-31,12,-7,18,-21,22,4,12,18,-1,23]);disk(1,8,8,dark)}
   if(key=='boots'||key=='warp'||key=='rate'){for(let k=-1;k<=1;k++)q([k*16-10,-18,k*16-1,-18,k*16+11,0,k*16-1,18,k*16-10,18,k*16+1,0])}
   if(key=='leech'){q([-18,5,0,-26,18,5,12,19,0,24,-12,19]);rect(-11,3,22,5,dark);rect(-2.5,-5,5,21,dark)}
   restore()
 }
 function insignia(x,y,s,c){
    save(x,y);C.scale(s,s);
    path([0,0,26,-16,50,0,43,14,26,4,7,14],c);path([2,18,27,7,50,18,42,31,27,23,10,31],c);
    path([13,34,26,28,39,34,26,44],c);restore()
 }
 const bits=[];let rg=randgen(71);for(let i=0;i<132;i++)bits.push([rg()*2192,rg()*1374,rg(),rg()])
 function dust(t,stage=0,front=false){
    let h=[milk,sun,purple,'#8ff4d9'][stage],v=front?93:38;
    for(let i=0;i<(game?.meta?.calm?16:front?59:132);i++){
       let [u,y,k,q]=bits[i],px=(u-(v+k*123)*t+2048*1e4)%2048-64,py=(y+(stage?-1:1)*(12+q*48)*t+1250*1e4)%1250-85;
       let r=.8+k*2;
       if(front){ln(px,py,px+9+r*4,py+(stage?1:-1)*r,h+'6c',r*.61)}
       else{disk(px,py,r,h+'ad');if(i%11===0)aura(px,py,r*10,h,.29)}
    }
 }
 function title(x,y,t,size=1){
    save(x,y);C.transform(size,0,-.108*size,size,0,0);
    const c=grad(0,-95,8,96,'#fffffc','#e8ecea','#98acb3');
    tex('烬 轨',3,12,191,'#04101888',true,'left',548);tex('烬 轨',0,0,191,c,true,'left',548);
    for(let j=0;j<3;j++){let a=453+j*28;path([a,69,a+17,69,a+53,-30,a+36,-30],j===2?'#fbb43557':ochre)}
    restore()
 }
 function top(back=false){
    insignia(77,68,1,ochre);num('A S H R A I L',150,66,27,milk);
    num('EXPEDITION  /  09',150,94,13,muted);
    if(back){button('back','返 回',1663,47,174,66,false,'ESC',22);return}
    rect(1461,61,3,35,ochre);num('◆',1482,79,25,ochre);num(game.meta.token,1515,79,27,milk);
    button('daily',game.meta.daily?'每日航线  /  已锁定':'切换每日航线',933,47,266,65,game.meta.daily,'',22);
    button('log','战 绩 室',1218,47,196,65,false,'',22);
    button('settings','系统设置',1628,47,209,65,false,'',22)
 }
 function home(){
   const m=game.meta,j=m.pilot,b=blaz[j],c=b[5],t=game.clock;
   C.drawImage(A['hangar'+j],-27+cos(t*.19)*14,-22,1974,1111);
   dust(t,j);let h=1-ease(game.q/.37);
   save(1510+h*60,588+sin(t*1.6)*4,-.073,1-.69*h);
   for(let i of [0,1]){disk(0,-88,493+i*24,null,'#fff5d55c',2,-.34+sin(t)*.077,PI*1.69);disk(0,-88,533,null,'#fff5d52e',7,3.42,4.98)}
   pilotRig(game,j,0,71,1384);restore();
   let ax=1410+h*60;
   aura(ax+32,360,67,c,.43);fade(0,696,1920,384,'#08121c00','#060d15ee');
   fade(0,0,1140,1080,'#071421c9','#04132300',true);
   dust(t,j,true);top();
   num('00'+(j+1)+'   /   '+b[1],1837,190,24,'#f2f7ed','right');
   title(101,274,t,1.11);
   save(92,431);rect(0,-1,75,4,ochre);tex('极  夜  护  航',103,0,38,milk);num('THE LAST CONVOY',397,4,19,muted);restore();
   tex('零距飞行   /   12 连破吸晶，6 级觉醒专属主武器。',91,533,29,'#d4dee0',false);
   num('01   /   SELECT FRAME',94,641,17,muted);
   const how=link('signals',736,380,278,98);edge(736,380,278,98,how?'#144039f2':'#06151be8',how?milk:green+'99',1.7,17);
   emblem('wing',792,430,73,green);
   tex('极轨远征',839,417,28,milk);tex('查看玩法   ›',841,450,19,green);
   for(let i=0;i<3;i++){
      let x=90+i*247,y=679,o=link('p'+i,x,y,232,105),sel=i===j,col=blaz[i][5];
      edge(x,y,232,105,sel?'#16333ee8':o?'#293d48ed':'#091621ce',sel?col:'#45565f',sel?2:1,12);
      if(sel){rect(x,y+18,5,69,col);aura(x+49,y+47,51,col,.38)}
      pic('unit'+i,x+53,y+53,102,102);tex(blaz[i][0],x+112,y+37,29,sel?milk:'#d1dadd');
      num(blaz[i][1],x+113,y+69,14,sel?col:muted);
   }
   num(b[4],91,826,19,c);tex(b[3],244,825,23,glow,false);
   button('start','启 动 护 航',90,889,385,98,true,'ENTER',34);
   button('cycle',m.mode?'险境航线  ⇄':'标准航线  ⇄',494,889,252,98,false,'',24);
   button('lab','整备工坊',765,889,223,98,false,'',24);button('map','操作手册',1006,889,223,98,false,'',24);
   save(1790,886);num(two(j+1)+'  /  03',34,-32,18,c,'right');tex(b[2],34,7,32,milk,true,'right');num('HP  '+(b[6]+12*m.lab[0])+'   /   SPD  '+b[7],34,52,18,muted,'right');restore();
   ln(91,1027,1831,1027,'#8291a454',1);num('ASHRAIL  1.4.0     +     LOCAL  /  OFFLINE',91,1053,14,muted);
   tex('护航 '+m.runs+' 次      抵达 '+m.wins+' 次      单局最高击破 '+m.best,1830,1052,17,muted,false,'right')
 }
 function bgMenu(h,s){
   C.drawImage(A.hangar0,0,0,1920,1080);rect(0,0,1920,1080,'#040e17dc');dust(game.clock,0,true);top(true);
   tex(h,106,211,66);num(s,110,281,21,ochre)
 }
 function help(){
   const m=game.page;
   bgMenu(['驾驶手册','战斗识别','协议共鸣','失联支线','极轨远征'][m],'FIELD MANUAL   /   '+two(m+1)+' — 05');
   const rows=[
    [[game.touchUI?'拖动':'W A S D','机甲飞行','方向键也能控制。移动端按住画面左侧拖动。'],['AUTO','自动攻击','自动锁敌，6 级觉醒专武。蓝圈内可自愈并提高输出。'],[game.touchUI?'冲刺':'SPACE','矢量冲刺','突进短暂无敌，接近敌弹自动折返，前 4 发每发回能 7%。'],[game.touchUI?'共鸣':'E','共鸣爆发','击破与护航积攒能量。能量满时引爆冲击，清空敌弹。'],[game.touchUI?'暂停':'ESC','战术暂停',game.touchUI?'点右上方暂停键查看构筑。点选卡牌升级。':'暂停页可以查看本局构筑。按数字 1 / 2 / 3 选择升级。']],
    [['征程','护送火种','守住列车和机体。穿过霜降港、熔沙盆地、静海深渊。'],['讯号','威胁临近','主线每段 70 秒后首领出现，战胜后选轨并获得额外协议。'],['晶体','战场回收','拾取晶体与维修包。连破不断，每 12 次击破吸取周围晶体。'],['红环','避开落点','收缩红圈为威胁，可冲刺闪避。外扩橙弧是己方火力。'],['余烬','局外研究','结算后在工坊永久升级。险境：敌潮更强，余烬额外 48%。']],
    [['环 刃','日冕王冠','回旋刃环达到 II 级后可选。追加逆向运行的外环轨道。'],['僚 机','蜂群号令','萤火僚机 II 级后可选。僚机数量增加，触发双脉冲。'],['冰 脉','冰封纪元','零度波纹 II 级后可选。全域冰冻普通机械潮。'],['电 弧','风暴之眼','电弧跃迁 II 级后可选。连锁距离和次数翻倍。'],['流 火','星火燎原','天降流火 II 级后可选。每次命中追加三次爆破。']],
    [['1 / 2','选择岔路','前两站过关后，走主轨修复 22%，或只修复 6% 进入救援支线。'],
     ['温 室','护送温室','跟随绿箭头，留在光圈内护送温室回车。离圈暂停，计时继续。'],
     ['阵 列','双塔联机','依次点亮两座绿色信号塔。失联超时不算战败，可继续主线。'],
     ['极 冠','隐藏终站','温室或阵列接应一次即可解锁。三站后可兑现胜利或再战一关。'],
     ['绿 带','极光闸门','合拢时留在绿带会破甲；用共鸣消除闸门会失去本次破甲机会。']],
    [[game.touchUI?'点选':'1 / 2 / 3','停站编组','出发前和下一站各加挂一节。可重复选同型；只在本局有效。'],
     [game.touchUI?'回援':'Q','回援列车','点击「回援」或按 Q 回列车旁。冷却 8 秒；距离列车 30 米内不可用。'],
     ['雷 达','勘测全图','白圈为机甲，金条为列车，红点为敌人。金色菱形为可回收物资。'],
     ['物 资','远征补给','接近货箱可获得经验、共鸣、列车维修和重铸。每站四箱，只能领取一次。'],
     ['列 车','移动航区','黄黑线是航区边缘。镜头跟随机甲，离车前留意核心耐久和敌情。']]
   ][m];
   rows.forEach(([k,t,d],i)=>{
     let y=343+111*i;edge(108,y,1692,95,'#11222ddd','#344953',1);
     num(k,147,y+49,27,ice,'left',232);tex(t,429,y+48,28);tex(d,694,y+48,25,'#d3dfe2',false,'left',1038)
   });
   button('prev','上一页',109,934,199,76);button('next','下一页',329,934,199,76,true);
   tex('本地单人游戏  /  进度保存在当前浏览器，关闭页面将结束当前护航。',1801,972,22,muted,false,'right')
 }
 function records(){
    const m=game.meta;
    bgMenu('战绩室','CONVOY  /  RECORDS');
    tex('今日航线最高击破',1780,214,23,muted,false,'right');
    num(m.date===datecode()?m.rank:0,1780,270,47,sun,'right');
    marks.forEach(([t,desc,k],i)=>{
       const x=111+i%4*430,y=334+floor(i/4)*303,active=!!(m.medals&(1<<i)),h=active?sun:'#6f8995';
       edge(x,y,403,274,active?'#273238ec':'#0f202cda',h+'84',1.5,20);
       if(active)aura(x+201,y+86,145,h,.34);
       emblem(k,x+201,y+84,118,h);num('0'+(i+1),x+28,y+36,20,h);
       tex(t,x+201,y+175,30,active?milk:muted,true,'center');
       tex(desc,x+201,y+224,21,active?glow:muted,false,'center',374)
    });
    tex('护航 '+m.runs+' 次      成功抵达 '+m.wins+' 次      最高击破 '+m.best+'     /     累计接应 '+m.rescues+' 次      极冠通关 '+m.crowns+' 次      折返敌弹 '+m.parries+' 枚',115,983,24,glow,false)
 }
 function workshop(){
   const m=game.meta;bgMenu('整备工坊','BAY 09  /  PERMANENT UPGRADES');
   tex('可用余烬',1793,204,24,muted,false,'right');num('◆ '+m.token,1790,267,53,sun,'right');
   lab.forEach(([t,d,c],i)=>{
     let x=110+i*430,v=m.lab[i],k=cost(v);edge(x,349,402,517,'#0a1825f2','#405360',1.6,26);
     num('FRAME  /  0'+(i+1),x+31,394,17,c);emblem(['armor','range','haste','orbit'][i],x+201,523,159,c);
     tex(t,x+201,663,39,milk,true,'center');tex(d,x+201,723,24,muted,false,'center');
     for(let j=0;j<3;j++)rect(x+43+108*j,788,99,11,j<v?c:'#2a3d4b');
     button('b'+i,k?'升级   ◆ '+k:'改造完成',x,885,402,78,k>0&&m.token>=k)
   })
 }
 function settings(){
   bgMenu('系统设置','SYSTEM  /  DISPLAY & LOCAL SAVE');
   const m=game.meta;
   [[m.mute?'关闭':'开启','战斗音效与配乐','mute'],[m.shake?'开启':'关闭','镜头震动','shake'],[m.calm?'开启':'关闭','低刺激画面 · 减少闪光、震动与粒子','calm'],['切换','全屏显示','full']].forEach(([s,t,a],i)=>{
     const y=324+i*117;edge(112,y,1661,101,'#152535eb','#3b4c5a');
     tex(t,170,y+50,30);button(a,s,1440,y+12,293,76,true)
   });
   if(game.back==='home'){
      button('export','导出存档',112,825,293,83);
      button('import','导入存档',425,825,293,83);
      if(game.hasBackup)button('recover','还原前一份',738,825,308,83);
      tex('仅本地 JSON 文件 · 不含单局进度',1772,867,22,muted,false,'right')
    }else tex('切换机库后可在此导入或导出存档。',123,856,24,muted,false);
    tex('M  切换声音      F  切换全屏      ESC  返回',123,968,23,muted,false)
 }
 function restoreCard(g){
    bgMenu(g.fromBackup?'还原上次导入前的存档':'导入本地存档','LOCAL  /  RESTORE PROGRESS');
    const x=110;
    for(let j=0;j<2;j++){
       let m=j?g.pending:g.meta,c=j?green:muted,u=x+j*866;
       edge(u,355,813,371,'#10222ddd',c,2,21);
       tex(j?'将切换到':'当前存档',u+42,416,31,c);
       tex('抵达 '+m.wins+' 次  /  护航 '+m.runs+' 次',u+42,497,41,milk);
       tex('余烬 '+m.token+'     最高击破 '+m.best,u+42,574,28,glow,false);
       tex('整备等级    '+m.lab.join('   /   '),u+42,631,24,glow,false);
       const prefs=[blaz[m.pilot][0],m.mode?'险境':'标准',m.daily?'每日':'自由',m.mute?'静音':'有声',m.calm?'低刺激':m.shake?'震动开':'震动关'];
       tex(prefs.join('     /     '),u+42,682,22,c,true,'left',729)
    }
    tex('确认后替换进度与偏好，旧存档会在本地保留一份，方便还原。',115,763,28,glow,false);
    button('back','取 消',113,865,271,95);button('importYes','确认替换',413,865,346,95,true)
 }
