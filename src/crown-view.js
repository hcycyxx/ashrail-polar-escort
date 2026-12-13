// Extreme north / battle director. Shares the enclosing View's canvas helpers.
const crownMint='#87ffcd',crownGold='#ffd888';
function crownField(g){
  const c=g.crown;
  if(!c||g.victory>0)return;
  const t=g.t,a=c.gate||c.echo;
  if(a){
    const vertical=a.axis==='x',phase=clamp(1-a.left/a.d),hit=!!a.result,
          u=hit?1:phase,inside=abs(g.p[a.axis]-a.mid)<=a.r;
    // Work in local coordinates: the safety corridor always spans tangent X.
    const width=vertical?870:1510;
    const lo=vertical?g.cam.x-1510:g.cam.y-870,hi=vertical?g.cam.x+1510:g.cam.y+870;
    save(vertical?a.mid:g.cam.x,vertical?g.cam.y:a.mid,vertical?-PI/2:0,(hit?clamp(a.left/.62):1)*(g.meta.calm?.78:1));
    if(hit&&a.result==='off'){
      rect(-width,-a.r,2*width,2*a.r,ice+'20')
    }else{
      const h=hit&&a.result!=='hit'?crownMint:red;
      rect(-width,-a.r,width*2,a.r*2,crownMint+(inside?'2d':'19'));
      for(const sign of [-1,1]){
        save();C.scale(1,sign);
        let length=max(0,(sign<0?a.mid-lo:hi-a.mid)-a.r);
        rect(-width,a.r,2*width,length,h+(hit?'58':'24'));
        const mat=grad(0,a.r,0,a.r+65,h+'5c',h+'00');
        rect(-width,a.r,width*2,min(length,65),mat);
        // The ghost doors converge exactly on the two fixed mint boundary lines.
        let y=a.r+(1-ease(u))*length;
        rect(-width,y,width*2,3,h+'b8');
        rect(-width,y,width*2,10,h+'39');
        if(length>29){
          save();C.globalAlpha*=.38+.3*phase;
          for(let x=-width+(t*51)%58-42;x<width;x+=58)
            path([x,a.r+6,x+19,a.r+6,x+32,a.r+18,x+13,a.r+18],h);
          restore()
        }
        rect(-width,a.r-4,width*2,4,crownMint);
        rect(-width,a.r-11,width*2,2,crownMint+'88');
        for(let x=-width+61;x<width;x+=132){
          const b=a.r-22-6*sin(t*7);
          path([x-17,b,x-8,b,x,b-8,x+8,b,x+17,b,x,b-16],crownMint+'c7')
        }
        restore()
      }
      if(!hit){
        C.setLineDash([5,27]);C.lineDashOffset=-t*36;
        ln(-width,0,width,0,crownMint+'96',3);C.setLineDash([])
      }
    }
    restore()
  }
  const m=g.boss,f=c.fan;
  if(m&&m.hp>0&&f){
    const seek=f.a+f.sg*(f.i?.168:0),intensity=clamp((f.t-.54*f.i)/.57);
    save(m.x,m.y,seek,.24+.67*intensity);
    for(let i=-3;i<=3;i++){
      save(0,0,i*.325);ln(104,0,478,0,red+'7e',2);
      path([244,-4,307,0,244,4],red);restore()
    }
    disk(0,0,220+85*intensity,null,red,2,-.975,.975);
    restore()
  }
}
function crownBody(g,e){
  const c=g.crown,t=e.age,orb=c?.phase===2,weak=c?.weak>0;
  const x=e.x,y=e.y+5*sin(t*2.03),tint=weak?crownMint:e.ice>0?sky:orb?coral:crownGold;
  const arrival=ease(t/.74),size=414+11*sin(t*1.37)+(orb?12:0),ang=.086*sin(t*1.47)+(e.x-960)*.000146;
  el(x,e.y+97,142,51,'#010a10aa');el(x,e.y+99,97,22,'#031417bf');
  aura(x,y,291,tint,weak?.61:.39);
  save(x,y,0,.19+.81*arrival);
  const expand=1+(g.meta.calm?.08:.32)*(1-arrival);C.scale(expand,expand);
  // The outer ring separates into orbiting shards in phase II.
  const r=weak?196:orb?194+6*sin(t*2.18):171,hue=weak?crownMint:orb?red:crownGold;
  disk(0,0,r,null,hue+'64',1.7);
  for(let k=0;k<8;k++){
    save(0,0,k*TAU/8+t*(weak?-.56:orb?.46:.22));
    disk(0,0,r-6,null,hue+'8e',3,-.246,.246);
    const q=r+(orb?13:3);
    path([q-9,0,q,-14,q+(orb?24:12),0,q,14],dark,hue,2);
    path([q-4,0,q,-7,q+8,0,q,7],hue);
    if(orb)ln(q+25,0,q+41,0,hue,3);
    restore()
  }
  save(0,0,ang);
  corona(g,e,size);
  const z=weak?crownMint:c.gate?red:orb?coral:red;
  aura(0,10,61+12*sin(4*t),z,weak?.93:.59);
  if(weak){
    disk(0,10,32,'#092d34ce',crownMint,3);
    for(let i=0;i<4;i++){
      save(0,10,i*PI/2-t*1.61);ln(0,18,0,38,crownMint,5);restore()
    }
    disk(0,10,11,milk);aura(0,10,53,crownMint,.71)
  }
  if(e.flash>0&&!g.meta.calm)aura(0,0,137,milk,e.flash*5.72);
  restore();
  if(e.ice>0)disk(0,0,e.r*1.18,'#5fccff1c',sky+'b2',1.7);
  restore()
}
function crownOverlay(g){
  const c=g.crown;
  if(!c||g.victory>0)return;
  const a=c.gate,p=worldToScreen(g,g.p);
  let color=crownMint,title='',sub='',right='',fraction=0;
  if(a){
    const vertical=a.axis==='x',dist=a.mid-g.p[a.axis],ok=abs(dist)<=a.r,sign=dist<0?-1:1;
    color=ok?crownMint:red;
    title=ok?'闸门已对准':'移入绿色通道';
    sub=ok?(a.lesson?'保持至合拢 · 补给列车':'保持至合拢 · 反制破甲'):
        (vertical?(sign>0?'向右':'向左'):(sign>0?'向下':'向上'))+'移动  /  躲避闸门';
    right=(ceil(max(0,a.left)*10)/10).toFixed(1)+' s';
    fraction=clamp(a.left/a.d);
    if(!ok){
      const d=86+5*sin(g.t*9),x=p.x+(vertical?d*sign:0),y=p.y+(vertical?0:d*sign);
      save(x,y,(vertical?0:PI/2)+(sign<0?PI:0));
      for(let k=0;k<2;k++){
        let i=k*16;
        path([-10+i,-19,0+i,-19,14+i,0,0+i,19,-10+i,19,3+i,0],crownMint,'#09242c',2)
      }
      restore()
    }else{
      disk(p.x,p.y,54,null,crownMint+'b8',4,-PI/2,-PI/2+fraction*TAU)
    }
    // A label at the unobstructed end of each safe lane, not across the pilot.
    const x=vertical?clamp(960+(a.mid-g.cam.x)*ZS,112,1808):p.x>960?132:1788,
          y=vertical?(p.y>566?364:806):clamp(540+(a.mid-g.cam.y)*ZS,345,795);
    edge(x-78,y-23,156,47,'#041f26eb',crownMint,2,10);
    tex('安全通道',x,y,23,crownMint,true,'center')
  }else if(c.weak>0){
    title='王冠破甲';sub='集中输出 · 伤害倍率 175%';right=(ceil(c.weak*10)/10).toFixed(1)+' s';fraction=c.weak/2.65
  }else if(c.echo){
    const win=c.echo.result;
    title=({pass:'闸门通过',off:'共鸣解除闸门',dodge:'成功避伤',hit:'遭到闸门冲击'})[win];
    sub=win==='pass'?c.echo.reward:win==='hit'?'下次合拢前进入绿带':'本次未触发绿带奖励';
    color=win==='hit'?red:win==='pass'?crownMint:ice;fraction=c.echo.left/.62
  }
  if(!title)return;
  edge(36,154,465,79,'#06191ff2',color+'a6',1.6,12);
  rect(49,168,5,47,color);
  tex(title,70,178,25,color,true,'left',290);tex(sub,71,209,18,milk,false,'left',318);
  if(right)num(right,479,192,31,milk,'right',125);
  bar(51,226,430,3,fraction,color)
}

