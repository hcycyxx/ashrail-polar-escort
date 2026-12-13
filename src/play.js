
 function march(g){
   const s=g.stage,t=g.t,u=regions[s],p=g.p,b=g.boost,pos=g.dist;

   save();
   if(g.shake>0&&g.meta.shake&&!g.meta.calm){C.translate(round(sin(t*161)*g.shake),round(cos(t*211)*g.shake*.7))}
   C.translate(960,540);C.scale(ZS,ZS);C.translate(-g.cam.x,-g.cam.y);
   landscape(g);
   let dock=g.isDock(),r=g.zone(),col=g.core.hit>0?red:dock?ice:sky;
   el(960,617,r,r,col+(dock?'17':'0b'),col+(dock?'75':'39'),2);
   C.setLineDash([14,13]);C.lineDashOffset=-t*23;el(960,617,r-6,r-6,null,col+'7b',2);C.setLineDash([]);
   el(958,649,283,67,'#050e187a');el(963,642,263,50,'#061118d9');
   if(!g.cars.length)for(let i=0;i<2;i++){
      let y=599+43*i;
      aura(675,y,61,ice,.49);path([707,y-8,688,y-8,618+sin(t*49)*23,y,688,y+8,707,y+8],'#5bd8fc72');
      rect(649,y-2,54,4,milk)
   }
   locomotive(g,960,607,1,false);
   aura(956,566,76,col,.408+.12*sin(t*6));disk(956,565,7,milk);
   if(g.core.hit>0){save(0,0,0,g.core.hit);el(968,616,261,80,red);restore()}
   for(let i=0;i<7;i++){
      let x=666+((137*i-t*544)%491+491)%491;
      ln(x,656+i%3*5,x+15+i*2,653+i%3*6,sun+'aa',1.5)
   }
   trainCars(g);convoy(g);
   if(g.beacon){
      const {x,y,t:u}=g.beacon;
      aura(x,y,142,green,.6);disk(x,y,79,'#051b21b9',green+'65',2);disk(x,y,81,null,green,7,-PI/2,-PI/2+TAU*u/12.5);
      emblem('ward',x,y-12+sin(t*4)*5,84,green);
      tex('补给 '+ceil(u)+' S',x,y+43,19,milk,true,'center')
   }
   for(let l of g.loots){
      const x=l.x,y=l.y-sin(t*4+l.x)*3;
      if(abs(x-g.cam.x)>1500||abs(y-g.cam.y)>869)continue;
      let c=l.v<0?green:l.v>1?purple:ice;
      aura(x,y,25,c,.68);
      if(l.v<0){hex(x,y,16,'#122c2a',green,2);rect(x-9,y-3,18,6,green);rect(x-3,y-9,6,18,green)}
      else{path([x,y-11,x+7,y,x,y+10,x-7,y],c);path([x,y-9,x+4,y,x,y+3],milk)}
   }
   // Friendly impacts expand in four broken loops underneath all danger cues.
   for(const a of g.zones){
     if(a.harm)continue;
     const k=clamp(a.t/a.d),h=a.vent?'#ffb452':coral;
     for(let i=0;i<4;i++){
       let u=i*PI/2+g.t*.68;
       disk(a.x,a.y,a.r,null,h+'9a',3.5,u,u+1.01);
       disk(a.x,a.y,a.r*(.18+k*.82),null,h+'bc',4,u,u+.92)
     }
     if(a.vent){aura(a.x,a.y,90*(1-k)+35,h,.68);disk(a.x,a.y,9+9*k,'#ffecbf')}
     else{let y=a.y-(1-k)*680;aura(a.x,y,68,h,.92);ln(a.x-103*(1-k),y-114,a.x,y,milk,7)}
   }
   for(let a of g.zones){
      let k=a.t/a.d,c=a.harm?red:coral;
      if(!a.harm)continue;
      disk(a.x,a.y,a.r,c+'2f',c,2.5);
      disk(a.x,a.y,a.r*(1-k),null,c,3);
      for(let i=0;i<4;i++){
        let q=i*PI*.5+g.t;ln(a.x+a.r*.71*cos(q),a.y+a.r*.71*sin(q),a.x+a.r*1.1*cos(q),a.y+a.r*1.1*sin(q),c,4)
      }
      if(a.harm){
        disk(a.x,a.y,16,c);tex('!',a.x,a.y,24,dark,true,'center');
        if(a.lock)tex('核心锁定',a.x,a.y+46,21,milk,true,'center')
      }
   }
   const units=[...g.en].sort((a,b)=>a.y-b.y);
   for(let e of units){
      if(e.type===8){crownBody(g,e);continue}
      let x=e.x,y=e.y,d=e.r*2.85,elite=e.type>=5;
      if(abs(x-g.cam.x)>1640||abs(y-g.cam.y)>983){
        if(e.type<5)continue
      }
      let phase=e.spin+t*(elite?1.7:5.45);
      el(x,y+e.r*.51+d*.08,e.r*1.05,e.r*.49,'#02070ba4');
      let h=e.ice>0?sky:e.type===6?purple:red;
      if(e.type===4&&e.act<.62){ln(e.x,e.y,e.x+234*cos(e.a),e.y+234*sin(e.a),red+'7c',9)}
      if(e.ram){disk(x,y,e.r+9,null,sun,2);tex('!',x,y-e.r-23,31,sun,true,'center')}
      if(elite){
         aura(x,y,d*.87,h,.43);
         for(let i=0;i<4;i++)disk(x,y,d*.423,null,h+'b0',3,phase+i*1.571,phase+i*1.571+1.1);
         disk(x,y,d*.53,null,h+'50',2);
         d*=1.18
      }
      let angle=elite?clamp((e.x-960)*.00064,-.41,.41)+sin(phase)*.05:e.a-PI/2+sin(phase*2)*.071;
      if(elite)warden(g,e,d,angle);else skitter(g,e,d,angle);
      if(e.ice>0)disk(x,y,e.r*1.18,'#5fccff4d',sky,1.7);
      if(e.flash>0){aura(x,y,e.r*1.56,milk,e.flash*9)}
      if(!elite&&e.hp<e.max*.86)bar(x-e.r*.66,y-e.r-5,e.r*1.32,4,e.hp/e.max,h)
   }
   for(let a of g.waves){
     let f=a.t/a.d;
     save(a.x,a.y,0,1-f);disk(0,0,a.r*(1-(1-f)**2),a.c+'0c',a.c,a.n*(1-f)+1);restore()
   }
   for(let l of g.lines){
      save(0,0,0,1-l.t/l.d);C.beginPath();C.moveTo(l.x,l.y);
      for(let z of l.pts)C.lineTo(z[0],z[1]);C.lineTo(l.u,l.v);
      for(let [o,w] of [[l.c+'39',l.w*3.8],[l.c,l.w*1.5],['#ffffff',l.w*.58]]){C.strokeStyle=o;C.lineWidth=w;C.stroke()}
      restore()
   }
   fireFX(g);
   for(let z of g.shots){
      if(z.vector!=null){paintBolt(z);continue}
      const x=z.x,y=z.y,dx=cos(z.a),dy=sin(z.a);aura(x,y,24,z.c,.75);ln(x,y,x-dx*31,y-dy*31,z.c+'79',9);ln(x,y,x-dx*26,y-dy*26,milk,3)
   }
   const px=p.x,py=p.y+3*sin(t*7);
   for(let j of g.wings()){
      aura(j.x,j.y,38,ice,.52);save(j.x,j.y,j.a);path([-19,-3,8,-14,17,0,8,14,-19,3,-6,0],panel,ice,2);rect(-9,-3,20,6,ice);restore()
   }
   if(b.orbit)el(px,p.y,138,118,null,sun+'86',2);
   if(b.halo)el(px,p.y,215,185,null,sun+'86',2);
   for(let v of g.orbiters()){
      save(v.x,v.y,v.a);aura(0,0,51,sun,.63);path([-13,-34,10,-12,18,16,7,38,-3,7,-12,1,1,-9],milk,sun,3);restore()
   }
   for(let q of g.bad){aura(q.x,q.y,32,red,.65);disk(q.x,q.y,q.size+2,red,dark,2);disk(q.x,q.y,q.size*.52,'#ffebd6')}
   for(let q of g.puffs){save(0,0,0,1-q.t/q.d);ln(q.x,q.y,q.x+.043*q.dx,q.y+.043*q.dy,q.h,q.size);restore()}

   if(p.iv>0||g.charge>0){
      let c=g.charge>0?sun:ice;
      disk(px,py,65,c+'29',c,2);disk(px,py,71,null,c+'58',5)
   }
   hero(g);

   const tagY=p.y-99-lift(g);
   path([px-9,tagY-14,px+9,tagY-14,px,tagY-6],milk);rect(px-40,tagY-1,80,10,dark);bar(px-38,tagY+1,76,6,p.hp/p.max,p.hp<p.max*.3?red:g.col,5);
   for(let a of g.text){
      let y=a.y-a.t*65;save(0,0,0,min(1,2.6-a.t*3));tex(a.txt,a.x+1,y+2,a.size,dark,true,'center');tex(a.txt,a.x,y,a.size,a.c,true,'center');restore()
   }
   restore();save();
   if(g.stage===3)crownOverlay(g);
   dust(t,s,true);
   if(g.flash>0){save(0,0,0,g.flash*(g.meta.calm?.11:1));rect(0,0,1920,1080,'#fff9dc');restore()}
   if(g.hit>0){save(0,0,0,g.hit*(g.meta.calm?.5:1.8));fade(0,0,1920,211,red,'#ff334400');fade(0,906,1920,174,'#ff334400',red);restore()}
   restore()
 }
 function status(g){
   let p=g.p,core=g.core,s=g.stage,r=regions[s],b=blaz[g.id];
   fade(0,0,1920,180,'#03101bec','#06152300');fade(0,916,1920,164,'#07152200','#050e18');
   edge(33,26,472,116,'#071623e8','#62808d',1.5,17);edge(45,36,102,97,'#253d47');pic('unit'+g.id,94,86,111,111);
   tex(b[0],164,57,30);num('LV. '+two(g.level),301,58,24,ochre);
   num(ceil(p.hp)+' / '+p.max,479,58,20,milk,'right');
   bar(165,87,314,14,p.hp/p.max,p.hp<p.max*.3?red:g.col,10);
   if(g.t<4.35&&g.xp>=g.need){
     tex('同步 '+ceil(4.35-g.t)+'s',165,121,19,sun);
     bar(253,117,226,7,g.t/4.35,sun)
   }else bar(165,115,311,6,g.xp/g.need,sun);
   edge(652,24,616,92,'#06121ded','#344d5c',1.3,20);
   num(s===3?'04 / EX':'0'+(s+1)+' / 03',682,57,23,r[3]);tex(r[0],682,87,21);
   num(time(g.t),959,67,50,milk,'center');
   tex(g.boss?'镇守者拦截':ceil(max(0,g.span()-g.s))+' 秒后首领',1235,67,25,g.boss?red:glow,true,'right');
   const stretch=s===3?4:3;
   for(let i=0;i<stretch;i++)bar(665+i*(596/stretch),108,596/stretch-6,5,i<s?1:i===s?g.s/g.span():0,r[3]);
   beaconPanel(g);chainReadout(g);
   if(g.aid){
      const left=g.aid===3?'温室 + 阵列':g.aid===1?'温室跟随':'阵列跟随';
      edge(40,894,268,47,'#071623e8',green+'91',1,8);
      tex(left,55,917,22,green,true);num('+'+g.trophies,295,918,22,sun,'right')
   }
   edge(1447,27,296,86,'#0a1a25eb','#45606c');
   tex('击破',1481,71,23,muted);num(String(g.kills).padStart(4,'0'),1710,70,43,milk,'right');
   let hov=link('pause',1763,26,119,88);
   edge(1763,26,119,88,hov?'#324455':'#071623e8','#67808e');
   rect(1799,53,10,34,milk);rect(1823,53,10,34,milk);;
   if(g.boss&&g.boss.hp>0){
     let e=g.boss;
     edge(541,139,841,70,'#160f19ee',red+'93');tex(r[2],561,161,22,milk);num(ceil(e.hp)+' / '+e.max,1363,162,19,coral,'right');
     bar(559,184,804,10,e.hp/e.max,red,20)
   }
   if(g.label?.left>0){
     let a=g.label,y=g.boss?251:175;
     save(960,y,0,min(a.left*3,(a.d-a.left)*6));edge(-316,-42,632,92,'#051019da',a.c+'75',1.5,18);
     tex(a.a,0,-13,30,a.c,true,'center');tex(a.b,0,23,19,milk,false,'center');restore()
   }
   edge(36,952,425,98,'#07131ce6','#405564');insignia(60,985,.82,core.hit>0?red:ochre);
   tex('归航号',130,979,23);num(ceil(core.hp)+' / '+core.max,430,980,22,core.hp<133?red:milk,'right');
   bar(130,1010,302,12,core.hp/core.max,core.hp<133?red:sun,10);
   let keys=Object.keys(g.boost).filter(k=>g.boost[k]>0);
   if(keys.length){
     const gap=min(68,835/keys.length);
     keys.forEach((key,i)=>{
       const x=511+i*gap,k=roll[key];emblem(k.icon,x,997,gap*.91,k.h);if(g.boost[key]>1)num(g.boost[key],x+gap*.27,1018,15,milk)
     })
   }else tex((g.touchUI?'拖动飞行':'WASD 飞行')+'   /   自动射击   /   12 连破吸晶   /   6 级觉醒',920,997,g.touchUI?33:26,milk,true,'center',841);
   const controls=[['dash','冲刺','SPACE',1-max(0,p.cd)/(2.42/(1+.28*g.boost.boots)),ice],['emp','共鸣','E',g.fuel/100,sun]];
   controls.forEach(([act,name,key,val,h],i)=>{
      let x=1392+i*253,y=935,rdy=val>=1,hot=link(act,x,y,235,113);
      edge(x,y,235,113,hot?'#224358fc':'#07121cf5',rdy?h:'#50616b',rdy?2.5:1.4);
      if(rdy)aura(x+47,y+62,73,h,.16+.071*sin(g.t*5));
      emblem(i?'haste':'boots',x+48,y+52,71,rdy?h:muted);
      tex(name,x+98,y+34,g.touchUI?30:24,milk);num(rdy?(g.touchUI?'就绪':key):i?floor(g.fuel)+'%':max(0,p.cd).toFixed(1)+'s',x+98,y+70,24,rdy?h:muted);
      bar(x+15,y+98,200,5,val,h)
   });
   navigation(g);
   if(g.stick&&Number.isFinite(g.stick.x)){let {x,y,dx,dy}=g.stick,u=min(1,67/(hypot(dx,dy)||1));disk(x,y,81,'#0a182c76',milk+'7c',2);disk(x+dx*u,y+dy*u,32,milk+'8c')}
 }
 function draft(g){
    rect(0,0,1920,1080,'#020d17ca');
    num('M O D U L E     L I N K    /    '+two(g.level),960,99,23,sun,'center');
    tex(g.major?'镇守者回路已解锁':'选择强化协议',960,180,59,milk,true,'center');
    tex(g.level===6?'同步觉醒：'+mounts[g.id].name+'  ·  '+mounts[g.id].extra:g.level<6?'当前 '+g.level+' 级    /    6 级觉醒     '+mounts[g.id].name+' · '+mounts[g.id].extra:'选择一项加载至当前机体',960,248,24,g.level===6?sun:muted,false,'center');
    g.cards.forEach((card,i)=>{
        let xx=190+i*523,y=317+56*(1-ease((g.q-.05*i)/.284)),ch=card.h,x=xx,v=g.boost[card.key]+1;
        let hov=link('c'+i,xx,y,485,536);if(hov)y-=14;
        let rank=card.needs?'进化协议':card.id>=26?'补给协议':card.id>=15?'稀有协议':card.type+'协议';
        edge(x,y,485,536,grad(x,y,x,y+470,hov?'#1f3948':'#142734','#07121afc'),hov?milk:ch+'af',hov?3:1.5,28);
        rect(x+34,y,159,4,ch);num('[ 0'+(i+1)+' ]',x+36,y+42,23,ch);
        tex(rank,x+452,y+42,22,ch,true,'right');
        aura(x+242,y+168,197,ch,hov?.46:.26);
        save(x+242,y+163,sin(g.clock+i)*.057);
        emblem(card.icon,0,0,156,ch);restore();
        tex(card.name,x+242,y+298,39,milk,true,'center');tex(card.tag,x+242,y+365,25,ch,true,'center',431);
        ln(x+43,y+406,x+441,y+406,'#425865',1);
        tex(card.key==='shot'?['追加独立追踪的副弹。','附带一枚小型爆裂弹。','向侧面分出一束副棱光。'][g.id]:card.desc,x+242,y+449,21,glow,false,'center',429);
        const evo=Object.values(roll).find(e=>e.needs===card.key);
        let rankText=card.cap===1?'UNIQUE    /    01':'LV. '+two(v)+' / '+two(card.cap);
        if(evo&&!g.boost[evo.key])rankText+='    ·    '+(v<2?'II 级可进化':v===2?'解锁候选':'已入卡池')+'  '+evo.name;
        if(card.needs)rankText='进化来源    /    '+roll[card.needs].name;
        num(rankText,x+242,y+503,20,ch,'center',424)
    });
    if(g.again>0)button('recast','重铸  × '+g.again,782,917,356,81,false,'R',25);
    else tex('重铸已用尽',960,970,22,muted,false,'center')
 }
 function paused(g){
   rect(0,0,1920,1080,'#040b14db');
   if(g.mode==='confirm'){
     tex('结束本次护航？',960,405,61,milk,true,'center');
     tex('保留已获得的余烬。无法继续当前航段。',960,498,25,muted,false,'center');
     button('cancel','继续护航',610,606,325,94,true);button('end','撤离并结算',984,606,325,94);return
   }
   num('PAUSED    /    '+time(g.t),150,143,22,ochre);tex('战术暂停',145,227,68);
   tex(regions[g.stage][0]+'    ·    '+blaz[g.id][0]+'    ·    等级 '+g.level,150,323,26,muted);
   button('resume','继续护航',149,411,518,92,true,'ESC',29);button('map','操作手册',149,529,518,82);button('settings','系统设置',149,636,518,82);button('abandon','撤离并结算',149,744,518,82);
   button('inspect','查看战报',149,851,518,82);
   num('CURRENT LOADOUT',845,161,21,ochre);tex('当前构筑',840,224,45);
   let keys=Object.keys(g.boost).filter(k=>g.boost[k]>0);
   if(!keys.length)tex('回收敌方晶体后，可选择强化协议。',845,344,25,muted);
   keys.forEach((k,i)=>{let x=823+floor(i/10)*332,y=316+(i%10)*65;emblem(roll[k].icon,x+23,y,51,roll[k].h);tex(roll[k].name+'  '+g.boost[k],x+65,y,23,glow,true,'left',242)});
 }
 function ended(g){
   let c=g.win?sun:coral;
   let x=-46+23*sin(g.clock*.21);C.drawImage(A['hangar'+(g.win?0:min(2,g.stage))],x,-13,2016,1135);
   fade(0,0,1920,1080,'#050e1b','#07142044',true);
   pilotRig(g,g.id,1475,693,1302,0,-.03);dust(g.clock,g.stage);
   fade(0,682,1920,398,'#04111d00','#08131c');
   insignia(117,111,1.27,c);num('EXPEDITION   /   LOG '+two(g.meta.runs),216,126,22,c);
   tex(g.won===4?'极光归航':g.win?'穿过极夜':'护航终止',109,318,116,milk,true,'left');
   tex(g.won===4?'闸门熄灭，车队从天穹的另一端驶回黎明。':g.win?'归航号已带着城市的火种，抵达黎明。':g.result+'  ·  '+regions[g.stage][0],119,439,31,c,false);
   const items=[['护航时长',time(g.t)],['机械击破',g.kills],['镇守者',g.won+(g.stage===3?' / 4':' / 3')],['余烬结算','+'+g.earn]];
   items.forEach(([k,v],i)=>{let xx=119+i*219;rect(xx,571,181,3,'#9cb4c375');tex(k,xx,619,23,muted);num(v,xx,697,53,i===3?sun:milk)});
   if(g.newmarks?.length)tex('新勋章   /   '+g.newmarks.map(v=>v[0]).join('     '),117,787,26,ochre,true,'left',990);
   button('start','再次启航',112,878,380,98,true,'ENTER',31);button('home','返回机库',515,878,274,98);button('brief','护航战报',812,878,268,98);
   if(!g.meta.daily)button('replay','同种子重试',1103,878,283,98);
   num('SEED   /   '+g.seed+'       •       1.4.0',115,1022,18,glow);
 }
 function draw(g,opts={}){
    game=g;g.buttons=[];C.lineCap='butt';C.lineJoin='miter';C.globalAlpha=1;
    if(g.mode==='home')home();
    else if(g.mode==='station')station(g);
    else if(g.mode==='report')report(g);
    else if(g.mode==='junction')junction(g);
    else if(g.mode==='restore')restoreCard(g);
    else if(g.mode==='help')help();
    else if(g.mode==='log')records();
    else if(g.mode==='lab'){g.back='home';workshop()}
    else if(g.mode==='settings')settings();
    else if(g.mode==='ended')ended(g);
    else{
       march(g);
       if(!opts.nohud)status(g);
       if(g.mode!=='play')g.buttons=[]; if(g.mode==='draft')draft(g);
       else if(g.mode==='pause'||g.mode==='confirm')paused(g)
    }
    if(g.msgEnd>g.clock){let y=g.mode==='home'?596:g.mode==='settings'||g.mode==='restore'?193:956;edge(555,y-36,810,73,'#09192df9',ochre);tex(g.msg,960,y,24,sun,true,'center',778)}
 }
 return {draw,march,status,tex,num,emblem,insignia,title,grad,aura,edge,ln,pic,path,rect,dust,disk,fade,save,restore}
}
return {Game,View,perks,roll,lab,blaz,regions,randgen,time,valid};
})();
if(typeof module!=='undefined')module.exports=ASH;
