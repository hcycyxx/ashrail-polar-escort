// 极冠天穹 · Optional fourth leg. All timing is fixed-step game time.
// Do not touch the save schema: every field below belongs to one sortie.
function crownStart(g){
  g.crown={gate:null,echo:null,weak:0,passed:0,cut:0,seen:0,lastY:0,lastX:0,
    swarm:0,phase:0,nextFan:0,fan:null,fanNo:0,
    nextGate:0,bossNo:0,events:0};
  g.stamp('04  /  极冠天穹','合闸时站在绿带内  ·  前两次可补给','#87ffcd',3.27);
}
function crownSpawn(g){
  const c=g.crown;
  if(g.s>=g.span()&&!g.boss){
    const e=g.foe(8,0,1492,434);
    c.phase=1;c.nextGate=1.65;c.nextFan=.51;
    g.stamp('极冠之主','闸门合拢时留在绿带 · 击穿外壳','#87ffcd',1.65);
  }
  const pace=(g.boss?2.1:4.7+.061*g.s)*(g.hard?1.24:1);
  g.acc+=dt*pace;
  while(g.acc>=1){
    g.acc--;
    if(g.en.length>90)break;
    const u=g.r();
    g.foe(u<.059?3:u<.175?2:u<.25?4:u<.55?1:0)
  }
  // A pair of herringbone formations, converging on the convoy.
  if(!g.boss&&g.s>=1.4+8.2*c.swarm&&c.swarm<3){
    const n=c.swarm++,m=4+n+(g.hard?1:0);
    for(let i=0;i<m;i++)for(let sign of [-1,1]){
      const y=345+113*i;
      let e=g.foe((i+n)%4===0?1:0,0,960+sign*(947+46*abs(i-(m-1)*.5)),y);
      e.kind=(i+n)%3===0?.97:.17;e.speed*=1.12
    }
    if(n===1)g.beacon={x:g.p.x>=960?1356:564,y:c.lastY<570?788:370,t:12.5}
  }
}
// The opening is fixed as soon as warned, never tracks the player afterwards.
// A slow, unmodified mech can always reach its centre even on the hard route.
function crownWarn(g,vertical,lesson){
  const c=g.crown,axis=vertical?'x':'y',a=g.p[axis],last=vertical?'lastX':'lastY',
        lo=vertical?FIELD.l+140:FIELD.t+140,hi=vertical?FIELD.r-140:FIELD.b-140;
  let dir=a>(lo+hi)*.5?-1:1;
  if(a>(lo+hi)*.5-108&&a<(lo+hi)*.5+108&&c[last])dir=c[last]>a?-1:1;
  const dist=(vertical?286:235)+(g.r()-.5)*38;
  const mid=round(clamp(a+dir*dist,lo,hi));
  const r=lesson?125:c.phase===2?88:105;
  const d=lesson?(c.seen===0?3:2.32):c.phase===2?1.73:2.02;
  c[last]=mid;c.seen++;
  c.gate={axis,mid,r,d,left:d,lesson,beep:false};
  g.sfx('warn')
}
function crownResolve(g,result){
  const c=g.crown,a=c.gate;if(!a)return;
  c.gate=null;
  c.echo={...a,result,left:.62};
  if(result==='off'){
    c.cut++;g.wave(g.p,193,ice,.43,5);return
  }
  if(result==='pass'){
    c.passed++;
    if(a.lesson){
      const heal=min(12,max(0,g.core.max-g.core.hp)),fuel=min(18,max(0,100-g.fuel));
      g.fuel+=fuel;g.core.hp+=heal;
      const msg=[heal>0?'归航号 +'+ceil(heal):'',fuel>0?'共鸣 +'+ceil(fuel)+'%':''].filter(Boolean);
      c.echo.reward=msg.join('  /  ')||'装甲和共鸣已满';
    }else{
      c.weak=2.65;
      if(g.boss&&g.boss.hp>0){
        g.line(g.p,g.boss,'#87ffcd',12,.38,true);
        g.wave(g.boss,233,'#87ffcd',.48,6);
        g.spark(g.boss.x,g.boss.y,26,'#87ffcd',276)
      }
    }
    g.wave(g.p,163,'#87ffcd',.42,7);g.sfx('level');return
  }
  if(result==='dodge'){g.wave(g.p,110,ice,.26,6);g.sfx('veil');return}
  g.hitUnit(g.p,a.lesson?15:c.phase===2?32:28);
  g.spark(g.p.x,g.p.y,18,red,267)
}
function crownBurst(g){
  const c=g.crown;
  if(!c)return;
  if(c.gate)crownResolve(g,'off');
  c.fan=null
}
function crownFactor(g,e){
  return e.type===8&&g.stage===3&&g.crown?(g.crown.weak>0?1.75:.72):1
}
function crownAI(g,e){
  const c=g.crown,p=g.p;
  if(e.hp<e.max*.5&&c.phase===1){
    c.phase=2;
    // Open a second volley on transformation, without a damage cap or an invulnerable phase.
    if(c.fan)c.fan.n=2;
    else c.nextFan=min(c.nextFan,e.age+(c.gate?c.gate.left+.08:0));
    g.wave(e,298,sun,.8,6);g.spark(e.x,e.y,39,sun,307);
    g.sfx('alarm');g.stamp('王冠展开','闸门收窄 · 注意第二道扇阵',sun,1.88)
  }
  // The guardian banks toward the pilot but leaves room for a close-range orbit.
  const dx=p.x-e.x,dy=p.y-e.y,d=hypot(dx,dy)||1;
  const f=e.speed*(e.ice>0?.73:1)*(c.weak>0?.47:1);
  const travel=clamp((d-286)/143,-.72,1),lateral=(c.phase===2?1.36:1)*sin(e.age*.83+.69);
  e.a=atan2(dy,dx);
  e.x=clamp(e.x+f*dt*(dx*travel-dy*lateral)/d,FIELD.l+150,FIELD.r-150);
  e.y=clamp(e.y+f*dt*(dy*travel+dx*lateral)/d,FIELD.t+150,FIELD.b-150);
  if(d<e.r+18&&e.contact<=0){g.hitUnit(p,21);e.contact=1.1}
  if(e.age>=c.nextGate&&!c.gate){
    crownWarn(g,(c.bossNo++%2)===1,false);
    c.nextGate=e.age+(c.phase===2?4.48:5.22);
    c.nextFan=e.age+c.gate.d+.49
  }
  if(e.age>=c.nextFan&&!c.fan&&!c.gate){
    const side=c.fanNo++%2===0?1:-1;
    c.fan={a:e.a,t:0,sg:side,n:c.phase===2?2:1,i:0};
    c.nextFan=Infinity;g.sfx('veil')
  }
  if(c.fan){
    const a=c.fan;a.t+=dt;
    if(a.t>=.57+a.i*.54){
      // Staggered volleys share a visible aim; a lane between shots is deliberate.
      const dir=a.a+a.sg*(a.i?.168:0);
      for(let k=-3;k<=3;k++)g.hostile(e,dir+.325*k,241+21*a.i,12,9);
      if(!a.i)for(let k=0;k<8;k++)g.hostile(e,dir+1.385+k*.502,172,10,8);
      g.wave(e,167,red,.27,5);g.sfx('heavy',e.x/960-1);
      if(++a.i>=a.n)c.fan=null
    }
  }
}
function crownTick(g){
  const c=g.crown;
  if(!c||g.victory>0)return;
  c.weak=max(0,c.weak-dt);
  if(c.echo&&(c.echo.left-=dt)<=0)c.echo=null;
  // Two low-stakes read-and-react lessons before the warden appears.
  if(!g.boss&&c.events<2&&g.s>=4+c.events*9.2){
    crownWarn(g,c.events++===1,true)
  }
  const a=c.gate;
  if(!a)return;
  a.left-=dt;
  if(!a.beep&&a.left<.56){a.beep=true;g.sfx('warn')}
  if(a.left<=0){
    const inside=abs(g.p[a.axis]-a.mid)<=a.r;
    crownResolve(g,inside?'pass':g.p.iv>0?'dodge':'hit')
  }
}

