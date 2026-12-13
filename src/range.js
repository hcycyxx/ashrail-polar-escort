// Ashrail v1.2 · the convoy's co-moving survey grid, centred on the ship.
const FIELD=Object.freeze({l:ark.x-3200,r:ark.x+3200,t:ark.y-1850,b:ark.y+1850});
const ZS=.66, RECOVER_CD=8, WAGON=158;
const pods=[
  {cn:'脉冲炮舱',tag:'火力',en:'PULSE',color:sun,icon:'shot',gain:'每 0.8 秒自动射击',body:'独立锁定靠近列车的目标',extra:'基础伤害 22 · 作用距离 92 米'},
  {cn:'生物修复舱',tag:'续航',en:'MENDER',color:green,icon:'armor',gain:'每 6 秒同步修复',body:'机甲 +4 生命 · 列车 +8 耐久',extra:'覆盖整个区域，远离列车仍生效'},
  {cn:'极光护盾舱',tag:'防护',en:'AEGIS',color:ice,icon:'haste',gain:'列车耐久上限 +120',body:'立即补充 120 点列车耐久',extra:'维修光环半径增加 6.5 米'}
];
function worldToScreen(g,q){return{x:960+(q.x-g.cam.x)*ZS,y:540+(q.y-g.cam.y)*ZS}}
function panWorld(g,q){return clamp((q.x-(g.cam?.x??ark.x))/1455,-1,1)}
function carMount(index){return{x:628-index*WAGON,y:612}}
function camTick(g,cut=false){
  const p=g.p,c=g.cam;
  const x=clamp(p.x,FIELD.l+800,FIELD.r-800);
  const y=clamp(p.y+40,FIELD.t+205,FIELD.b-205);
  // One pole camera follows actual integrated coordinates, never CSS/paint time.
  const k=cut?1:1-exp(-dt*(g.meta.calm?10:14));
  c.x+=(x-c.x)*k;c.y+=(y-c.y)*k
}
function beginJourney(g){
  g.cam={x:0,y:0};g.cars=[];g.inventory=[0,0,0];
  g.runTech={repairs:0,hits:0,recalls:0,depots:0,sweeps:0};
  enterStation(g)
}
function enterStation(g){
  if(g.cars.length!==g.stage||g.mode==='station')return;
  g.dockStage=g.stage;g.recallCD=0;g.recallFx=0;
  g.p.x=942;g.p.y=498;g.p.dx=1;g.p.dy=0;g.p.dir=1;g.p.thrust=0;g.p.dash=0;
  resetAir(g);camTick(g,true);
  const s=g.stage,side=(g.seed+s)%2?1:-1;
  // Independent of the combat RNG. Different layouts every stop, four caches only.
  g.depots=[[1410,-716],[-1590,844],[2460,1280],[-2460,-1280]].map(([x,y],i)=>({
     x:ark.x+x*side,y:ark.y+(s%2?-y:y),used:false,rare:i>1
  }));
  g.set('station')
}
function attachCar(g,n){
  if(g.mode!=='station'||g.q<.2||g.dockStage!==g.stage||g.cars.length!==g.stage||
     !Number.isInteger(n)||n<0||n>=pods.length)return;
  g.dockStage=-1;
  const car={type:n,cd:.35+g.cars.length*.145,flash:0};
  g.cars.push(car);g.inventory[n]++;
  if(n===2){g.core.max+=120;g.core.hp+=120}
  if(n===1)car.cd=6;
  g.sfx('level');
  g.wave(carMount(g.cars.length-1),134,pods[n].color,.85,5);
  if(g.stage===0)g.set('play');else g.offer(true)
}
function recall(g){
  if(g.mode!=='play'||g.victory>0||g.core.hp<=0||g.p.hp<=0)return;
  if(g.recallCD>0){g.tip('回援冷却中  ·  '+ceil(g.recallCD)+' 秒');return}
  if(d2(g.p,ark)<300*300){g.tip('已在列车附近');return}
  const p=g.p;
  g.runTech.recalls++;g.recallCD=RECOVER_CD;g.recallFx=.43;
  // Snap in a single physics step: offscreen projectiles are never swept along the jump.
  p.x=942;p.y=498;p.dash=0;p.iv=max(.8,p.iv);p.thrust=0;g.ion=[];p.focus=0;p.slip=0;p.leanX=p.leanY=p.drive=p.tilt=0;p.flare=p.recoil=0;p.lock=null;p.collapse=1;g.lances=[];g.embers=[];g.pullFx=g.ck=g.chainTime=0;
  g.stick=null;g.shake=0;camTick(g,true);
  g.wave(p,205,ice,.42,8);g.wave(ark,321,ice,.6,4);
  g.float(p.x,p.y-97,'回援',ice,30);g.sfx('scan')
}
function rangeTick(g){
  g.recallCD=max(0,g.recallCD-dt);g.recallFx=max(0,g.recallFx-dt);
  camTick(g);
  if(g.victory>0)return;
  for(const box of g.depots)if(!box.used&&d2(box,g.p)<116**2){
     box.used=true;g.runTech.depots++;
     const amt=box.rare?2:1;
     g.again+=amt;g.fuel=min(100,g.fuel+28*amt);g.xp+=8*amt;
     g.core.hp=min(g.core.max,g.core.hp+38*amt);
     g.wave(box,250,sun,.59,6);g.spark(box.x,box.y,43,sun,206);
     g.stamp('远征补给  /  重铸 +'+amt,'经验 +'+(8*amt)+'  ·  列车修复  ·  共鸣补充',sun,2.42);g.sfx('level')
  }
}
function supportTick(g){
  const z=g.core;
  if(z.hp<=0||g.p.hp<=0)return;
  if(z.shot<=0){
    z.shot=.46;
    const e=g.nearest(ark,null,1220);
    if(e){g.line({x:960,y:597},e,sun,3,.11);g.hurt(e,11*(1+.35*g.boost.ward),0,false,'ark')}
  }
  for(let i=0;i<g.cars.length;i++){
    const a=g.cars[i],o=carMount(i);
    a.cd-=dt;a.flash=max(0,a.flash-dt);
    if(a.cd>0)continue;
    if(a.type===0){
      const e=g.nearest(ark,null,920);
      if(!e||d2(e,ark)>920**2)continue;
      a.cd=.8;a.flash=.21;g.runTech.hits++;
      g.line({x:o.x,y:o.y-25},e,sun,4,.17);g.hurt(e,22,5,false,'ark')
    }else if(a.type===1){
      a.cd=6;a.flash=.45;
      for(const actor of [g.p,z]){
        const add=min(actor.max-actor.hp,actor===z?8:4);
        if(add<=0||actor.hp<=0)continue;
        actor.hp+=add;g.runTech.repairs+=add;
        g.float(actor.x,actor.y-77,'+'+ceil(add),green,21);g.wave(actor,112,green,.58,4)
      }
    }
  }
}
function adaptSpawn(g,e,angle,fixed){
  if(fixed||e.type>=5)return;
  // Hunters enter near the mech on a remote excursion; raiders still converge on the train.
  const p=g.p;
  if(e.kind<=.604&&d2(p,ark)>760**2){
    const dx=1260*cos(angle),dy=783*sin(angle);
    let x=p.x+dx,y=p.y+dy;
    if(x<FIELD.l-60||x>FIELD.r+60)x=p.x-dx;
    if(y<FIELD.t-60||y>FIELD.b+60)y=p.y-dy;
    e.x=x;e.y=y
  }else if(d2(e,p)<372**2){
    e.x=2*ark.x-e.x;e.y=2*ark.y-e.y
  }
}
