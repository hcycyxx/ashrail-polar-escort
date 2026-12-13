// Far-field view · all gameplay coordinates are in the moving train's reference frame.
// The guideway underneath the train scrolls independently; the survey grid stays stable.
function landscape(g){
  const p=g.cam,n=g.stage,deck=A['deck'+n],skyArt=A['sky'+n],u=regions[n],h=u[3],t=g.t;
  const x0=p.x-1535,x1=p.x+1535,y0=p.y-883,y1=p.y+883;
  const repeat=(w,offset,fn)=>{for(let x=floor((x0-offset)/w)*w+offset;x<x1;x+=w)fn(x)};
  // The opaque deck and the two gantries cover the whole inner field. Paint the
  // distant panorama only at a border; this avoids three redundant full-canvas passes.
  if(x0<=FIELD.l||x1>=FIELD.r||y0<=FIELD.t||y1>=FIELD.b){
    rect(x0,y0,3070,1766,'#101d2a');
    repeat(4200,p.x*.51-g.dist*.084,x=>C.drawImage(skyArt,x,y0,4201,1766));
    rect(x0,y0,3070,1766,'#04132185');
  }
  save();C.beginPath();C.rect(FIELD.l-40,FIELD.t-40,6480,3780);C.clip();
  // Broad iron flanks over the valley, with sky showing through the rail cut.
  for(const sign of [-1,1]){
    const y=ark.y+sign*405;
    save(0,y);C.scale(1,sign);
    rect(x0,0,3070,1490,'#102736');
    for(let row=0;row<6;row++){
      const yf=y+sign*(75+row*239);
      if(yf+239<y0||yf-239>y1)continue;
      const z=75+row*239;
      repeat(2048,(row%2)*549,x=>{
        C.drawImage(deck,900,124,1100,105,x,z,2049,239);
        rect(x,z,2049,239,row%2?'#091621a4':'#0f1c28a4')
      });
      ln(x0,z,x1,z,'#071823',5);ln(x0,z+5,x1,z+5,'#64747850',3);
      repeat(512,(row%2)*256,x=>{
        ln(x,z,x,z+239,'#061219b3',4);ln(x+5,z,x+5,z+239,'#70869d48',2);
        rect(x+13,z+14,13,4,h+'52');rect(x+13,z+22,13,4,h+'32');
        rect(x+450,z+218,43,5,'#070f16')
      })
    }
    restore();
    // Suspended maintenance bridges, anchored to traversable gantries.
    const gap=sign<0?y-90:y-34;
    repeat(2400,p.x*.37-g.dist*.033,x=>C.drawImage(skyArt,x,gap-65,2401,229));
    rect(x0,gap-65,3070,229,'#07131b72');
    repeat(245,0,x=>{
      const y2=sign<0?gap+120:gap+104;
      path([x,gap-50,x+32,gap-50,x+212,y2+30,x+174,y2+30],'#0e222f','#385162',3);
      rect(x+12,gap-32,17,152,'#152733');ln(x+16,gap-32,x+16,gap+120,'#80929d',2)
    });
    rect(x0,gap-43,3070,182,'#10263764');
    for(let r of [gap-44,gap+137]){
      rect(x0,r-5,3070,14,'#0d1c27');rect(x0,r-6,3070,3,'#79949e');
      repeat(245,0,x=>{rect(x+12,r-5,37,7,h);aura(x+30,r,33,h,.35)})
    }
    // Recessed generators: landmarks outside the rail lane, not collision walls.
    for(let j=-2;j<=1;j++){
      const ax=ark.x+740+1480*j,ay=ark.y+sign*1220;
      if(ax<x0-135||ax>x1+135||ay<y0-135||ay>y1+135)continue;
      save(ax,ay);edge(-123,-118,246,236,'#0a1726','#4b5d66',4,26);
      disk(0,0,93,'#132535','#6e899562',9);disk(0,0,82,'#061622',h+'40',4);
      save(0,0,g.meta.calm?0:sign*t*.77);
      for(let blade=0;blade<9;blade++){
        C.rotate(TAU/9);path([0,0,35,13,67,-2,72,-24,41,-9,15,-9],'#243e4c','#4a647277',2)
      }
      restore();
      for(let n=-4;n<=4;n++)ln(-84,n*19,84,n*19,'#0e1b28cf',6);
      disk(0,0,24,'#0b1d2c',h+'86',3);disk(0,0,11,h+'68');
      for(let k of [-1,1]){
        rect(-75,k*102,150,5,h+'48');rect(-72+((t*52+144)%109),k*102,23,5,h+'aa')
      }
      restore()
    }
    const my=ark.y+sign*979;
    if(my>=y0-250&&my<=y1+250){
      repeat(1480,ark.x-155,x=>{
        const f=x+151,sg=sign<0?'N':'S';
        disk(f,my,151,null,h+'32',4);disk(f,my,137,null,h+'35',2);
        for(let j=0;j<8;j++){save(f,my,j*TAU/8);rect(-3,136,6,29,h+'44');restore()}
        num(sg+' '+two(round((f+2240)/1480)+1),f,my-11,71,h+'4f','center',220);
        num('SURVEY DECK',f,my+49,20,h+'66','center')
      })
    }
    for(let j=0;j<2;j++){
      const ys=ark.y+sign*(j?1528:692);
      if(ys<y0-50||ys>y1+50)continue;
      ln(x0,ys,x1,ys,h+'22',6);
      repeat(480,ark.x+120,x=>{
        for(let k=0;k<3;k++)path([x+32*k-15,ys+sign*16,x+32*k,ys-sign*4,x+32*k+15,ys+sign*16,x+32*k+15,ys+sign*5,x+32*k,ys-sign*15,x+32*k-15,ys+sign*5],h+'58')
      })
    }
  }
  if(ark.y+335>y0&&ark.y-335<y1){
    repeat(2048,-floor(g.dist),x=>C.drawImage(deck,0,97,2048,666,x,ark.y-333,2049,666));
    for(let y of [ark.y-333,ark.y+331]){
      rect(x0,y-6,3070,12,'#06111a');rect(x0,y-6,3070,2,'#526977');
      repeat(270,-floor(g.dist),x=>{
        rect(x,y-4,67,6,ochre+'bb');rect(x+73,y-4,16,6,ochre+'90')
      })
    }
  }
  // Kerbs are exactly 40 world units beyond the pilot's centre limit.
  function limit(x,y,r,len){
    save(x,y,r);rect(0,-13,len,26,'#0d1018');rect(0,-12,len,3,sun);
    for(let j=5;j<len-23;j+=43)path([j,-6,j+18,-6,j+30,10,j+12,10],sun+'c8');
    for(let j=520;j<len-50;j+=1536){
      edge(j-105,17,210,42,'#03111bcc',sun+'60',1,8);
      tex('航区边界',j,37,23,sun,true,'center')
    }
    restore()
  }
  if(x0<FIELD.l)limit(FIELD.l-25,FIELD.b+25,-PI/2,3750);
  if(x1>FIELD.r)limit(FIELD.r+25,FIELD.t-25,PI/2,3750);
  if(y0<FIELD.t)limit(FIELD.l-25,FIELD.t-25,0,6450);
  if(y1>FIELD.b)limit(FIELD.r+25,FIELD.b+25,PI,6450);
  restore();
  for(const q of g.depots){
    let {x,y}=q;
    if(x<x0-140||x>x1+140||y<y0-140||y>y1+140)continue;
    save(x,y);
    disk(0,0,110,'#0a18228c',q.used?'#607987':sun+'cc',2);
    if(!q.used){
       aura(0,0,149,sun,.4);
       for(let i=0;i<4;i++){let a=TAU*i/4+t*.5;disk(0,0,116,null,sun,6,a,a+.44)}
       edge(-54,-35,108,70,'#15232d',sun,4,12);rect(-48,-16,96,8,sun);
       rect(-26,-32,8,65,sun);rect(18,-32,8,65,sun);
       rect(-12,-15,24,29,dark);rect(-5,-9,10,15,milk);
       edge(-100,-110,200,45,'#12202cf2',sun+'a2',1,5);
       tex(q.rare?'稀有物资  ×2':'远征物资',0,-87,25,sun,true,'center')
    }else num('EMPTY',0,0,29,'#8da6b5','center');
    restore()
  }
}
function railCar(id,x,y,k,lit=0,moving=null,number=0){
  const m=pods[id],h=m.color;
  save(x,y);C.scale(k,k);
  el(2,39,87,26,'#030915ad');
  rect(-86,-4,174,19,'#0a141a');rect(-86,-2,174,5,'#738899');
  const calm=game.meta.calm,active=!!moving,t=active?moving.t:game.clock,
      s=active?moving.dist:0,l=active?ride(s,number+5)*(calm?.4:1):0;
  for(let j of [-1,1])bogie(j*42,37,12,s,0,number+j);
  const power=active?clamp(lit/(id===0?.21:.45)):0;
  C.translate(0,l-2);C.rotate(active?l*.009:0);
  edge(-73,-29,146,61,'#091420','#506b7a',2,9);edge(-70,-32,140,51,grad(0,-33,0,21,'#698594','#273848','#102436'),null,1,8);
  edge(-63,-29,126,13,h+'ad',null,1,5);
  for(let s of [-1,1]){
    let a=s*50;
    edge(a-15,-14,30,35,'#0e2132','#5d7080',1,4);
    for(let j=0;j<4;j++)rect(a-10,-9+j*7,20,2.7,h+(lit>0?'ff':'a4'));
    rect(s*65-2,1,4,21,h)
  }
  edge(-36,-41,72,68,'#1c303c','#718995',2,9);
  if(id===0){
    for(let i of [-1,1]){save(0,power*12);rect(7*i-5,-61,10,33,'#091722');rect(7*i-3,-58,6,29,'#567381');rect(7*i-4,-63,8,9,h);restore()}
    if(lit>0)aura(0,-60,49,h,lit*4)
  }else if(id===1){
    for(let s of [-1,1]){save(s*power*6,-power*9);edge(s*24-9,-54,18,24,'#0e3642',h,2,4);rect(s*24-6,-51,12,10,h);restore()}
  }else{
    for(let i=0;i<2;i++){
       const r=35+i*8;disk(0,-18,r,null,h,i?2:4,-PI+.23,-.23);
       const f=-PI/2+sin(t*2+number+i)*1.15;
       disk(0,-18,r,null,milk,4,f-.14,f+.14)
    }
  }
  disk(0,-8,25,'#081622',h,2);emblem(m.icon,0,-8,66,h);rect(-62,22,124,3,'#081622');rect(-21,28,42,3,h);
  if(lit>0)aura(0,-8,78,h,lit);
  restore()
}
function trainCars(g){
  for(let i=g.cars.length-1;i>=0;i--){
    let a=g.cars[i],m=carMount(i);coupling(m.x+79,m.y,ride(g.dist,i+5));railCar(a.type,m.x,m.y,1,a.flash,g,i)
  }
}
function station(g){
  const u=regions[g.stage],t=g.clock,h=u[3];
  C.drawImage(A['hangar'+min(2,g.stage)],0,0,1920,1080);
  rect(0,0,1920,1080,'#030e18c9');fade(0,0,1920,862,'#06121a24','#07141ef2');dust(t,g.stage,true);
  num('A S H R A I L   /   R A I L   W O R K S',89,66,21,h);
  tex('停靠   /   '+u[0],84,148,69,milk,true,'left',715);
  tex('列车编组',1837,62,27,milk,true,'right');
  num('STATION   '+two(g.stage+1),1836,120,47,h,'right');
  tex('选择一节新车厢加入归航号。同型可叠加，编组随车保留至本局结束。',90,231,27,glow);
  const za=1.22;
  fade(70,269,1775,208,'#0c202dcc','#0c202d10',true);
  ln(91,444,1831,444,'#466679',6);ln(91,451,1831,451,'#102a36',3);
  for(let i=0;i<63;i++)rect(100+27*i,443,6,9,'#526b78');
  const right=1420;
  locomotive(g,right,355,za,true);
  for(let i=0;i<g.cars.length;i++){
    let a=g.cars[i],o=carMount(i);
    railCar(a.type,right+(o.x-960)*za,389,za,.17)
  }
  const x=right-(332+g.cars.length*WAGON)*za;
  save(x,385);
  C.setLineDash([12,8]);edge(-89,-66,178,114,'#0a233f90',h,2,12);C.setLineDash([]);
  const k=pods.findIndex((m,i)=>{let a=game.cursor;return a.x>=90+586*i&&a.x<=656+586*i&&a.y>=494&&a.y<927});
  if(k>=0)railCar(k,0,0,1.08,.25);
  else{num('+',0,-9,71,h,'center');aura(0,-13,95,h,.18+.1*sin(t*4))}
  restore();
  tex('待接入',x,302,22,h,true,'center');
  num('0'+g.cars.length+'  +  01',113,348,31,h);
  tex('已编组  /  本站新增',113,396,23,muted);
  pods.forEach((m,i)=>{
    const X=90+586*i,W=566,Y=494,V=432,c=m.color;
    const hover=link('car'+i,X,Y,W,V);
    save(X,Y);
    edge(0,0,W,V,hover?'#173143f8':'#0a1c28f5',hover?c:'#496273',hover?3:1.5,23);
    fade(13,7,W-26,185,c+'25',c+'00');rect(36,0,99,4,c);
    edge(36,28,62,50,c,null,0,8);num(String(i+1),67,53,29,dark,'center');
    num(m.en,118,53,22,c);tex(m.tag,527,53,24,c,true,'right');
    railCar(i,137,177,1.24,hover?.55:.11);
    tex(m.cn,266,138,38,milk,true,'left',276);
    tex('已装  '+g.inventory[i]+'  节',268,198,23,c);
    ln(36,252,529,252,'#63768888',1.5);
    tex(m.gain,36,299,31,milk,true,'left',500);
    tex(m.body,36,348,25,glow,false,'left',498);
    tex(m.extra,36,389,22,muted,false,'left',498);
    restore()
  });
  if(g.touchUI)tex('点选一节车厢',92,999,31,h);
  else{num('1   /   2   /   3',92,1000,24,h);tex('按键或点选车厢',309,999,25,glow)}
  tex(g.stage?'加挂后，继续选择镇守者协议':g.touchUI?'开往极夜  ·  离车太远时点「回援」':'开往极夜  ·  离车太远时按 Q 或点「回援」',1830,998,26,h,true,'right')
}
function navigation(g){
  const c=g.cam,k=g.core,p=g.p,dist=sqrt(d2(p,ark)),x=1580,y=135,W=299,H=180,w=272/6400;
  edge(x,y,W,H,'#061722d9','#53717f',1.4,14);
  save(x+14,y+12);C.beginPath();C.rect(0,0,272,157);C.clip();
  rect(0,0,272,157,'#0b2231');rect(0,77,272,4,'#446374');
  for(let i=1;i<8;i++)rect(i*34,.5,1,157,'#46627a5f');
  for(let i=1;i<5;i++)rect(0,i*31,272,1,'#46627a5f');
  const mx=q=>(q.x-FIELD.l)*w,my=q=>(q.y-FIELD.t)*w;
  rect(mx(c)-960*w/ZS,my(c)-540*w/ZS,1920*w/ZS,1080*w/ZS,'#578aaa30');
  C.strokeStyle='#8cbcd08a';C.lineWidth=1.6;C.strokeRect(mx(c)-960*w/ZS,my(c)-540*w/ZS,1920*w/ZS,1080*w/ZS);
  for(let e of g.en)if(e.hp>0)disk(mx(e),my(e),e.type>=5?5:e.ram?3.3:1.65,e.type>=5?red:e.ram?coral:'#ff7187b0');
  for(let q of g.depots)if(!q.used){
    save(mx(q),my(q),PI/4);rect(-3.5,-3.5,7,7,sun);restore()
  }
  for(let q of [g.relay,g.beacon])if(q)disk(mx(q),my(q),5,green);
  rect(126,75,20,8,k.hit>0?red:sun);disk(mx(p),my(p),6,'#041721',milk,2);disk(mx(p),my(p),3,ice);
  restore();
  const dtc=g.recallCD,active=dtc<=0&&dist>=300;
  const hover=link('recall',1645,825,235,92);
  edge(1645,825,235,92,hover?'#203343f9':'#071722ef',active?ice:'#52677b',1.6,14);
  const z=active?ice:muted;
  save(1690,870);
  disk(0,0,22,null,z,2);disk(0,0,6,z);
  for(let i=0;i<4;i++){C.rotate(PI/2);rect(19,-1.5,9,3,z)}
  restore();
  tex('回援',1734,851,g.touchUI?29:24,milk);num(dtc>0?dtc.toFixed(1)+' s':g.touchUI?(active?'就绪':''):'Q',1734,886,23,z);
  if(!dtc&&dist<300)tex('就位',1846,889,18,muted,true,'right');
  // Ensure a crate occluded by the control pad still has a readable direction.
  for(let box of g.depots)if(!box.used){
    const a=worldToScreen(g,box);
    if(a.x<1365||a.x>1950||a.y<798||a.y>1112)continue;
    let v=a.x>=1619?794:907;
    if(a.y<v)continue;
    const u=clamp(a.x,1410,1838);
    save(u,v);edge(-54,-37,108,36,'#0c151fed',sun+'cb',1.5,6);
    tex(box.rare?'物资 ×2':'物资',0,-18,22,sun,true,'center');
    path([-10,2,10,2,0,12],sun);restore()
  }
  const q=worldToScreen(g,ark);
  if(q.x<158||q.x>1760||q.y<238||q.y>880){
    const dx=q.x-960,dy=q.y-540,u=min(639/max(.01,abs(dx)),259/max(.01,abs(dy)));
    const sx=960+dx*u,sy=540+dy*u,dir=atan2(dy,dx),v=k.hit>0||k.hp<k.max*.24?red:sun;
    save(sx,sy);edge(-88,-24,176,48,'#07151bea',v,1.75,10);
    tex('列车 '+round(dist/10)+' m',0,0,21,v,true,'center',162);
    save(0,0,dir);const off=min(91/max(.001,abs(cos(dir))),28/max(.001,abs(sin(dir))));
    path([off+12,-12,off+28,0,off+12,12],v);restore();restore()
  }
  if(g.recallFx>0&&!g.meta.calm){
    const f=g.recallFx/.43;
    save(0,0,0,f*.5);fade(0,0,343,1080,ice+'75',ice+'00',true);fade(1577,0,343,1080,ice+'00',ice+'75',true);restore()
  }
}
