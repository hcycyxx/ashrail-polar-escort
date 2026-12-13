/* ASHRAIL — 极夜护航 · combat and rules. Fixed 60 Hz, no wall-time physics. */
const ASH=(()=>{
'use strict';
const {sin,cos,hypot,atan2,PI,min,max,floor,round,sqrt,abs,exp,ceil}=Math,TAU=2*PI;
const clamp=(v,a=0,b=1)=>max(a,min(b,v)),ease=x=>(x=clamp(x),x*x*(3-2*x)),two=n=>String(floor(max(0,n))).padStart(2,'0'),time=n=>two(n/60)+':'+two(n%60),vec=(x,y)=>({x,y}),d2=(a,b)=>(a.x-b.x)**2+(a.y-b.y)**2;
const ice='#7dfbff',sun='#ffba42',red='#ff5164',milk='#f0f5f5',purple='#c6a2ff',green='#9cf9bc',coral='#ff9151',sky='#69b6ff';
const ark={x:960,y:617},HZ=60,dt=1/60,SPAN=70;
const randgen=s=>()=>((s=(Math.imul(1664525,s)+1013904223)>>>0)/4294967296);
const blaz=[
 ['白隼','FALCON','双联速射铳','左右交替 · 四连发，末弹进化穿透','突 击 型',ice,140,337,15,.076,1],
 ['赤磐','CINDER','熔芯重炮','大口径爆裂 · 一炮轰开密集敌阵','重 装 型',coral,189,278,92,.805,1],
 ['弦月','LUNULA','折翼光棱','双翼蓄能 · 对齐整列，一束贯穿','游 击 型',sun,116,376,63,.542,1]
];
const regions=[['霜降港','FROSTPORT','曳光猎手',ice],['熔沙盆地','CINDER BASIN','引力织母',coral],['静海深渊','MIRROR ABYSS','蚀日之心',purple],['极冠天穹','AURORA CROWN','极冠之主','#87ffcd']];
const mutedSignal='#abbcc5';
const channel={main:['机甲主机','shot',ice],ark:['护航编队','ward',green],orbit:['轨道刃','orbit',sun],wing:['萤火僚机','wing',ice],frost:['冰脉','frost',sky],chain:['电弧','chain',purple],nova:['天降流火','nova',coral],bloom:['晶刺','bloom',sun],burst:['共鸣爆发','haste',ice],dash:['冲刺反制','boots',green]};
const perks=[
 ['amp','高频增幅','全域输出 +25%','强化主机、浮游机与所有协议的伤害。','输出',4,coral,'amp'],
 ['rate','光轴校准','主机射频 +24%','缩短主机间歇，提升连续压制力。','输出',4,sun,'rate'],
 ['shot','重影矩阵','附加 1 次副攻击','每次开火追加与当前机体配套的副攻击。','输出',3,ice,'shot'],
 ['crit','裂痕感知','暴击概率 +14%','所有直接打击有概率造成 2.1 倍伤害。','输出',3,coral,'crit'],
 ['orbit','回旋刃环','追加 1 枚轨道刃','高速公转，持续切割路径上的敌群。','环刃',4,sun,'orbit'],
 ['wing','萤火僚机','部署 1 架浮游机','独立寻找目标，持续发射追踪脉冲。','僚机',4,ice,'wing'],
 ['frost','零度波纹','冻结冲击 · 范围扩大','周期释放低温冲击，减速并击退近敌。','冰脉',3,sky,'frost'],
 ['chain','电弧跃迁','连锁闪电 · 目标 +2','向密集目标传递电弧，攻击难以接近的敌群。','电弧',3,purple,'chain'],
 ['nova','天降流火','流星数量 +1','自动标记远处高威胁目标，引发范围爆破。','流火',3,coral,'nova'],
 ['range','引力牵引','拾取距离 +95','靠近经验晶体和维修包时自动吸取。','辅助',3,green,'range'],
 ['armor','余热重铸','耐久 +35 · 立即修复','提高机体上限并恢复 55 点耐久。','防卫',3,green,'armor'],
 ['ward','壁垒阵列','列车修复 +26%','释放维修蜂群；列车防御塔增伤 35%。','列车',3,green,'ward'],
 ['boots','矢量偏转','移速 +12% · 冲刺加速','冲刺充能速度提高 28%，穿越危险。','机动',3,ice,'boots'],
 ['zone','增益中枢','护航范围 +62','护航圈内输出额外 +22%，增强自愈。','列车',2,green,'zone'],
 ['haste','紧急储能','共鸣充能 +40%','立即获得 35% 能量，加快共鸣爆发。','辅助',2,sky,'haste'],
 ['bloom','万花筒','击破后 · 绽放晶刺','每第三次击破向四周发射 9 枚晶刺。','稀有',1,sun,'bloom'],
 ['leech','铁心熔炉','每 9 次击破修复 4 点','残骸回收转化为机体耐久；满耐久时修列车。','稀有',1,green,'leech'],
 ['warp','横越天际','冲刺 · 留下爆破带','穿越路径上的敌群，连续引爆 5 处能量场。','稀有',1,coral,'warp'],
 ['halo','日冕王冠','环刃进化 · 双重轨道','额外 3 枚光刃，外环逆向旋转，持续灼伤。','共鸣',1,sun,'orbit','orbit',2],
 ['swarm','蜂群号令','僚机进化 · 双重脉冲','追加 2 架浮游机，全体僚机进行双连击。','共鸣',1,ice,'wing','wing',2],
 ['polar','冰封纪元','冰脉进化 · 全域停滞','冷脉扩展到全屏，短暂停滞非首领目标。','共鸣',1,sky,'frost','frost',2],
 ['arc','风暴之眼','电弧进化 · 跨域传递','连锁范围和跳跃次数翻倍，电弧附带迟滞。','共鸣',1,purple,'chain','chain',2],
 ['flare','星火燎原','流火进化 · 次级爆破','每颗流星额外引发 3 次延迟爆破。','共鸣',1,coral,'nova','nova',2],
 ['king','太阳风暴','共鸣触发 · 超负荷','每次释放共鸣后，主机射频翻倍 7 秒。','稀有',1,sun,'haste'],
 ['burst','不熄火种','一次紧急重启','机体首次损毁立刻恢复 75% 耐久并释放冲击。','稀有',1,green,'armor'],
 ['sync','联结反射','共鸣 · 列车同步释放','共鸣时列车额外激发冲击，并修复 12% 装甲。','稀有',1,ice,'ward'],
 ['refill','工坊支援','机体与列车修复','恢复机体 36% 耐久和列车 16% 装甲。','补给',99,green,'ward'],
 ['over','溢出转化','叠加全域伤害 +12%','过剩能量永久累积至本局所有攻击。','补给',99,sun,'amp']
];
const roll=Object.fromEntries(perks.map((v,i)=>[v[0],{key:v[0],name:v[1],tag:v[2],desc:v[3],type:v[4],cap:v[5],h:v[6],icon:v[7],needs:v[8],min:v[9],id:i}]));
const datecode=()=>{const d=new Date();return d.getFullYear()*10000+(d.getMonth()+1)*100+d.getDate()};
const marks=[
 ['初航','完成一次护航结算','range'],['旧日回响','击破一台镇守者','crit'],['繁星坠落','单局击破达到 1,500','nova'],['协议进化','激活一个高阶进化','wing'],
 ['信标猎手','单局回收三座补给信标','haste'],['极夜破晓','护送归航号抵达终点','amp'],['三相协同','三台机甲均完成护航','chain'],['逆风航线','险境航线成功抵达','armor']
];
const lab=[['合金骨架','机体基础耐久 +12',green],['牵引链路','拾取范围 +16',ice],['车载储备','开局共鸣能量 +14%',sun],['脉冲再造','每局额外重铸 +1',purple]];
const defaults=()=>({token:0,wins:0,best:0,lab:[0,0,0,0],mute:false,pilot:0,mode:0,runs:0,shake:true,calm:false,rescues:0,crowns:0,parries:0,medals:0,veteran:0,daily:false,date:0,rank:0});
const cost=n=>[18,37,68][n]??0;
const valid=data=>{const p=defaults();if(!data)return p;for(const k of ['runs','token','wins','best','medals','veteran','date','rank','rescues','crowns','parries'])if(Number.isFinite(data[k]))p[k]=max(0,floor(data[k]));p.mode=Number(data.mode===1);p.pilot=[0,1,2].includes(data.pilot)?data.pilot:0;p.shake=data.shake!==false;p.calm=data.calm===true;p.daily=!!data.daily;p.mute=!!data.mute;p.lab=lab.map((v,i)=>Number.isFinite(data.lab?.[i])?clamp(floor(data.lab[i]),0,3):0);return p};
class Game {
constructor(meta,save=()=>{},sound=()=>{}){
 this.save=save;this.sound=sound;this.meta=valid(meta);this.keys={};this.cursor={x:-1,y:-1};
 this.stick=null;this.buttons=[];this.mode='home';this.q=0;this.clock=0;this.page=0;this.msg='';this.msgEnd=0;this.back='home';
}
set(mode){this.mode=mode;this.q=0;this.stick=null;this.buttons=[];this.keys={}}
sfx(type,p=0,v=1){if(!this.meta.mute)this.sound(type,p,v)}
keep(){this.save(this.meta)}
tip(v){this.msg=v;this.msgEnd=this.clock+2.5}
do(act){
 if(!act)return;
 const a=act[0],i=+act[1]||0,m=this.meta;
 if(act=='mute'){m.mute=!m.mute;this.keep();this.sfx('ui');return}
 if(act=='calm'){m.calm=!m.calm;this.keep();this.sfx('ui');return}
 if(act=='shake'){m.shake=!m.shake;this.keep();this.sfx('ui');return}
 if(act=='full'){if(typeof document!=='undefined'){try{const f=document.fullscreenElement?document.exitFullscreen():document.documentElement.requestFullscreen();if(f)f.catch(()=>this.tip('当前窗口不支持全屏'))}catch{this.tip('当前窗口不支持全屏')}}return}
 if(/^car[0-2]$/.test(act)){attachCar(this,+act[3]);return}
 if(act==='recall'){recall(this);return}
 if(act=='dash'){this.dash();return}if(act=='emp'){this.burst();return}
 this.sfx('ui');
 if(act=='back'){this.set(this.back);return}
 if(act=='daily'){m.daily=!m.daily;this.keep();this.tip(m.daily?'每日航线 · 今日同型机甲共用相同开局种子':'自由航线 · 每局随机生成');return}
 if(act==='brief'&&this.mode==='ended'){this.back='ended';this.set('report');return}
 if(act==='replay'&&this.mode==='ended'&&!m.daily){this.start(this.seed);return}
 if((act==='route0'||act==='route1')&&this.mode==='junction'){this.pickRoute(+act.at(-1));return}
 if(act==='inspect'&&this.mode==='pause'){this.back='pause';this.set('report');return}
 if(act==='log'){this.back='home';this.set('log');return}
 if(act=='map'||act==='signals'){this.page=act==='signals'?4:0;this.back=this.mode;this.set('help')}
 else if(act=='next')this.page=(this.page+1)%5;
 else if(act=='prev')this.page=(this.page+4)%5;
 else if(act=='lab'){this.set('lab')}
 else if(act=='home')this.set('home');
 else if(act=='settings'){this.back=this.mode;this.set('settings')}
 else if(act=='pause'&&this.mode=='play')this.set('pause');
 else if(act=='resume'&&this.mode=='pause')this.set('play');
 else if(act=='abandon')this.set('confirm');
 else if(act=='cancel')this.set('pause');
 else if(act=='end')this.end('撤离');
 else if(act=='start')this.start();
 else if(act=='cycle'){m.mode=1-m.mode;this.keep()}
 else if(act=='recast'&&this.mode=='draft'&&this.again>0){this.again--;this.drawChoices(this.cards.map(c=>c.key));this.sfx('offer')}
 else if(a=='p'&&this.mode=='home'&&blaz[i]){m.pilot=i;this.q=0;this.keep()}
 else if(a=='c'&&this.mode=='draft'&&this.q>.14)this.choose(i);
 else if(a=='b'&&this.mode=='lab'&&i<lab.length){let k=cost(m.lab[i]);if(k&&k<=m.token){m.token-=k;m.lab[i]++;this.keep();this.sfx('level')}else this.tip(k?'余烬不足 · 护航结算可获得':'当前改造已达上限')}
}
start(seed){
 const m=this.meta,b=blaz[m.pilot];
 this.today=datecode();this.seed=seed??(m.daily?this.today:(Date.now()&0xfffffff));this.r=randgen(this.seed);this.fr=randgen(this.seed+191);
 this.set('play');this.id=m.pilot;this.col=b[5];this.hard=m.mode;
 this.p={x:942,y:498,hp:b[6]+12*m.lab[0],max:b[6]+12*m.lab[0],iv:1,cd:0,dash:0,dx:1,dy:0,shoot:.12,thrust:0,dir:1,heal:0};
 this.crown=null;this.win=false;this.result=null;this.tutorial=false;this.express=false;this.routes=[];this.aid=0;this.trophies=0;this.repaired=0;this.support=[0,0,0];
 this.guard=0;this.startedRelay=false;this.relay=null;this.stats={deflect:0,damage:Object.fromEntries(Object.keys(channel).map(k=>[k,0])),emp:0,dash:0};
 this.core={...ark,hp:430,max:430,hit:0,shot:0};
 this.recovered=0;this.beacon=null;this.initTime=0;this.t=0;this.kills=0;this.xp=0;this.level=1;this.need=5;this.flightEvo=false;this.evoTime=-9;
 this.fuel=26+m.lab[2]*14;this.again=2+m.lab[3];
 this.en=[];this.loots=[];this.shots=[];this.bad=[];this.puffs=[];this.lines=[];this.text=[];this.waves=[];this.zones=[];this.gates=[];this.his=[];
 this.heat=0;this.revive=false;this.charge=0;this.count=0;this.bonus=0;this.hit=0;this.black=0;this.acc=0;
 this.boost=Object.fromEntries(perks.map(v=>[v[0],0]));
 this.cool={chain:1,storm:1,freeze:.5,wing:.2,refresh:9};
 this.stage=0;this.s=0;this.step=0;this.dist=0;this.boss=null;this.won=0;this.mon=0;this.flash=0;this.shake=0;this.victory=0;
 this.stamp('01  /  霜降港',blaz[this.id][2]+'  ·  6 级自动觉醒',this.col,1.93);this.sfx('start');beginJourney(this);
}
end(cause){
 if(this.mode==='ended')return;
 if(this.won===4)cause='抵达'; // Victory settles even during the final return animation.
 this.set('ended');this.result=cause;
 const m=this.meta;this.win=cause=='抵达';
 this.earn=floor((this.kills*.081+this.won*12+(this.win?32:0))*(1+.48*this.hard))+this.trophies+(this.won===4?45:0);
 m.rescues+=(this.aid&1)+((this.aid>>1)&1);m.crowns+=+(this.won===4);m.parries+=this.stats.deflect;
 m.token+=this.earn;m.wins+=+this.win;m.runs++;m.best=max(m.best,this.kills);
 if(this.win)m.veteran|=(1<<this.id);
 const flags=[true,this.won>0,this.kills>=1500,this.his.some(k=>roll[k].needs),this.recovered>=3,this.win,m.veteran===7,this.win&&this.hard];
 let prev=m.medals;
 flags.forEach((v,i)=>{if(v)m.medals|=1<<i});
 this.newmarks=marks.filter((_,i)=>(m.medals&(1<<i))&&!(prev&(1<<i)));
 if(m.daily){m.rank=m.date===this.today?max(m.rank,this.kills):this.kills;m.date=this.today}
 this.keep();this.sfx(this.win?'win':'lose')
}
stamp(a,b,c,d=2.8){this.label={a,b,c,d,left:d}}
drawChoices(skip=[]){
 let pool=Object.values(roll).filter(c=>c.id<26&&this.boost[c.key]<c.cap&&(!c.needs||this.boost[c.needs]>=c.min));
 const pick=()=>{let menu=pool.map(c=>[c,this.r()*(skip.includes(c.key)?.102:1)*(c.needs?2.8:c.id>=15?(this.major?1.95:.7):1)*(c.key==='ward'&&this.core.hp<210?1.69:1)*(c.key==='armor'&&this.p.hp<65?1.56:1)]);
 let q=menu.sort((a,b)=>b[1]-a[1])[0]?.[0];pool=pool.filter(c=>c!==q);return q};
 this.cards=[pick(),pick(),pick()];this.cards=this.cards.map((c,i)=>c||[roll.over,roll.refill,roll.amp][i]);this.focus=0;
 if(!this.major&&this.level<=4&&!this.cards.some(c=>['shot','chain','orbit','nova','wing','frost'].includes(c.key))){
  const q=['orbit','shot','wing','chain','nova','frost'].filter(k=>this.boost[k]<roll[k].cap&&!skip.includes(k));if(q.length)this.cards[0]=roll[q[floor(this.r()*q.length)]]
 }
}
offer(major=false){this.major=major;this.set('draft');this.drawChoices();this.sfx('offer')}
choose(i){
 const c=this.cards[i];if(!c)return;
 const b=this.boost,p=this.p,v=this.core;
 b[c.key]++;this.his.push(c.key);
 if(!this.flightEvo&&this.level>=6){this.flightEvo=true;this.evoTime=this.t;this.wave(p,380,this.col,.65,9);this.sfx("awaken")}
 if(c.key=='armor'){p.max+=35;p.hp=min(p.hp+55,p.max)}
 if(c.key=='ward')v.hp=min(v.max,v.hp+v.max*.26)
 if(c.key=='haste')this.fuel=min(100,this.fuel+35)
 if(c.key=='refill'){p.hp=min(p.max,p.hp+p.max*.36);v.hp=min(v.max,v.hp+v.max*.16)}
 this.set('play');this.sfx(c.needs?'emp':'level');p.iv=max(.65,p.iv);this.wave(p,95,c.h,.42);this.float(p.x,p.y-61,c.name,c.h,23)
}
zone(){return 212+this.boost.zone*62+65*(this.inventory?.[2]||0)}
isDock(){return d2(this.p,ark)<this.zone()**2}
mult(){return (1+.25*this.boost.amp+.12*this.boost.over)*(this.isDock()?1.1+.22*this.boost.zone:1)}
power(){return this.fuel>=100}
dash(){
 if(this.mode!=='play'||this.p.cd>0||this.victory>0)return;
 const p=this.p,b=this.boost;
 this.stats.dash++;this.guard=0;
 // A direction pressed together with Space must affect this dash, not the next one.
 const k=this.keys,xx=this.stick?.dx??(+!!k.d-+!!k.a),yy=this.stick?.dy??(+!!k.s-+!!k.w),r=hypot(xx,yy);
 if(r>.07){p.dx=xx/r;p.dy=yy/r;if(abs(xx)>.09)p.dir=xx<0?-1:1}
 p.dash=.164;p.cd=2.42/(1+.28*b.boots);p.iv=max(.36,p.iv);
 this.sfx('dash');this.wave(p,85,this.col,.22);p.slip=max(p.slip,.64)
}
burst(){
 if(this.mode!=='play'||!this.power()||this.victory>0)return;
 this.fuel=0;this.charge=this.boost.king?7:3.2;this.bad=[];this.zones=this.zones.filter(v=>!v.harm);this.stats.emp++;if(this.stage===3)crownBurst(this);
 for(const a of this.boost.sync?[this.p,this.core]:[this.p]){
   this.blast(a,530,95+this.level*8,ice,0,'burst');this.wave(a,635,milk,.85,12);
   this.spark(a.x,a.y,70,ice,660)
 }
 if(this.boost.sync)this.core.hp=min(this.core.max,this.core.hp+51.6);
 this.p.iv=max(this.p.iv,1.21);this.flash=.32;this.shake=14;this.sfx('emp')
}
wave(a,r,c,d=.35,n=4){this.waves.push({x:a.x,y:a.y,r,c,d,n,t:0})}
float(x,y,txt,c,size=20){if(this.text.length<45)this.text.push({x:x+this.fr()*23-12,y,txt,c,size,t:0})}
spark(x,y,n,h,speed){
 let r=this.fr;if(this.meta.calm)n*=.24;
 for(let i=0;i<n&&this.puffs.length<410;i++){
    let a=r()*TAU,k=(.25+r()*.75)*speed;
    this.puffs.push({x,y,dx:k*cos(a),dy:k*sin(a),h,t:0,d:r()*.34+.17,size:r()*3+1})
 }
}
line(a,b,c,w=4,d=.127,zap=false){
 let pts=[];
 if(zap){let n=max(3,floor(hypot(b.x-a.x,b.y-a.y)/24));for(let j=1;j<n;j++)pts.push([a.x+(b.x-a.x)*j/n+this.fr()*28-14,a.y+(b.y-a.y)*j/n+this.fr()*26-13])}
 this.lines.push({x:a.x,y:a.y,u:b.x,v:b.y,pts,c,w,d,t:0})
}
foe(type,dir,x,y){
 let i=type,n=this.stage,elite=i>=5;
 let a=dir??this.r()*TAU;
 const u=x??(ark.x+1058*cos(a)),v=y??(566+554*sin(a));
 let hp=[24,36,51,137,79,1990,5370,9160,18000][i]*(elite?1:(1.165+n*1.27+.46*this.s/SPAN))*(1+this.hard*.83);
 hp=round(hp);let e={x:u,y:v,id:++this.mon,type:i,max:hp,hp,age:0,r:[21,25,25,38,29,97,117,129,123][i],
 speed:[94,121,66,57,151,55,44,57,46][i]*(1+.097*n+.14*this.hard),kind:this.r()*(i===3?1.4:1),a:0,flash:0,ice:0,bump:0,spin:this.r()*TAU,contact:0,act:elite?1.6:.7+this.r()*1.9,phase:0,bw:0};
 adaptSpawn(this,e,a,x!=null||y!=null);this.en.push(e);
 if(elite){this.boss=e;this.wave(e,222,red,1.43);this.stamp(regions[n][2],'镇守者接近  /  注意红色预警',red,2.77);this.sfx('alarm')}
 return e
}
spawn(){
 if(this.stage===3){crownSpawn(this);return}
 let n=this.stage;
 if(this.s>=SPAN&&!this.boss)this.foe(n+5,0,1588,409);
 // Close, staggered first encounter. All following swarms still react to field position.
  if(n===0&&this.count===1){
    for(let [x,y] of [[1309,397],[1410,445],[1353,323],[1454,353],[552,661],[489,751],[604,739],[596,811]]){
      const q=this.foe(0,0,x,y);q.kind=.19
    }
  }
  const beat=(this.s+2)%14;
  const rhythm=this.boss?.55:(beat<4.2?1.35:beat>11.5?.57:1);
  const pace=(2.35+this.s*.038+n*1.52)*rhythm*(this.hard?1.29:1);
 this.acc+=dt*pace;
 while(this.acc>=1){
   this.acc-=1;if(this.en.length>=112){this.acc=0;break}
   let f=this.r(),t=this.s+n*25;
   let i=(f<.096&&t>43)?3:(f<.233&&t>25)?2:(f<.32&&t>55)?4:(f<.61&&t>12)?1:0;
   this.foe(i)
 }
 if(!this.boss&&this.s>=12+this.step*14){
    this.step++;const a=this.r()*TAU;for(let k=0;k<5+n*5+this.hard*3;k++)this.foe(0,a+PI+k*.175);
    if(this.step===2||this.step===4){
      this.beacon={x:this.r()<.5?306:1614,y:this.r()<.5?355:802,t:12.5}
    }
    if(this.step%2===0){
      this.stamp('列车遭到夹击','高亮标记会向核心突进',red,2.12);
      for(let j=0;j<4+n+this.hard;j++){
        const h=j%2?-1:1, q=this.foe(3,0,960+h*(735+85*(j%3)),425+j*69);
        q.kind=1;q.ram=true;q.hp*=.79;q.max=q.hp;q.speed=132+16*n
      }
    }
    for(let j=-5-n*2;j<=5+n*2;j++)this.foe(this.step%2?0:1,a+.085*j)
 }
}
hurt(e,base,bump=0,noCrit=false,kind='main'){
 if(e.hp<=0)return;
 const crit=!noCrit&&this.r()<.073+this.boost.crit*.14,v=base*this.mult()*(crit?2.1:1)*(this.stage===3?crownFactor(this,e):1);
 const tag=Object.hasOwn(channel,kind)?kind:'main';this.stats.damage[tag]+=min(v,e.hp);
 e.hp-=v;e.flash=.084;if(e.type<5)e.bump=max(e.bump,bump);
 if(crit||e.type>=5&&this.fr()<.26)this.float(e.x,e.y-e.r,round(v),crit?sun:milk,crit?27:18)
 if(e.hp>0)return;
 let boss=e.type>=5;
 this.kills++;flightChain(this,e);this.fuel=min(100,this.fuel+(2.61+1.1*this.boost.haste)*(e.type==3?2:1));
 this.spark(e.x,e.y,boss?87:e.r*.34,boss?sun:coral,boss?536:201);this.wave(e,e.r*1.56,coral,.237);
 if(this.kills%3===0||e.type>=3)this.sfx('break',panWorld(this,e),boss?2:1)
 if((e.type==3&&this.r()<.094)||this.kills%64===0)this.loots.push({x:e.x,y:e.y-14,v:-1,t:0});
 if(!boss)this.loots.push({x:e.x,y:e.y,v:e.type==3?4:e.type>1?2:1,t:0,pull:(this.stage===0&&this.kills<=7)||this.pullFx>.49&&d2(e,this.p)<940**2})
 if(this.boost.bloom&&this.kills%3===0)for(let j=0;j<9;j++)this.pulse(e,TAU*j/9,16,sun,681,.5,0,'bloom')
 if(this.boost.leech&&this.kills%9===0){let z=this.p.hp<this.p.max?this.p:this.core;z.hp=min(z.max,z.hp+4)}
 if(boss){this.won++;this.victory=2.05;this.flash=.41;this.shake=19;this.wave(e,609,sun,1.1,11);this.sfx('emp');this.bad=[];this.zones=[];this.stamp('镇守者瓦解','航段安全  /  回收全场晶体',sun,1.97)}
}
hitUnit(a,v){
 if(a===this.p){
    if(a.iv>0)return;
    a.iv=.335;this.hit=.32;this.shake=max(this.shake,8);this.sfx('hurt')
 }else {a.hit=.39;if(this.core.warn<=0||!this.core.warn){this.core.warn=1.02;this.sfx('low')}}
 a.hp=max(0,a.hp-v*(1+.35*this.hard));this.float(a.x,a.y-57,'−'+round(v*(1+.35*this.hard)),red,24);
 if(a.hp<=0&&a===this.p&&this.boost.burst&&!this.revive){this.revive=true;a.hp=.75*a.max;a.iv=3;this.blast(a,492,140,sun,0,'burst');this.stamp('不熄火种','应急重启 · 继续护航',sun)}
}
blast(a,r,v,col,freeze=0,kind='nova'){
 this.wave(a,r,col,.48,6);
 for(let e of this.en)if(e.hp>0&&d2(e,a)<(e.r+r)**2){this.hurt(e,v,75,false,kind);e.ice=max(freeze,e.ice)}
}
nearest(a,avoid=null,reach=2150){
 let best=null,d=reach**2;
 for(let e of this.en)if(e.hp>0&&!avoid?.has(e.id)){let q=d2(e,a)/(e.type>=5?1.33:1);if(q<d){d=q;best=e}}
 return best
}
pulse(o,a,v,c,spd=978,l=1.31,track=0,kind='main'){
 this.shots.push({x:o.x,y:o.y,a,v,c,spd,l,track,kind})
}
hostile(o,a,spd=228,v=11,size=10){
 this.bad.push({x:o.x,y:o.y,dx:spd*cos(a),dy:spd*sin(a),v,size,t:0})
}
orbiters(){
 const b=this.boost,pts=[];
 for(let i=0;i<b.orbit;i++){let a=i*TAU/b.orbit+this.t*3.59;pts.push({x:this.p.x+138*cos(a),y:this.p.y+118*sin(a),a})}
 if(b.halo)for(let i=0;i<3;i++){let a=i*TAU/3-this.t*2.73;pts.push({x:this.p.x+215*cos(a),y:this.p.y+185*sin(a),a})}
 return pts
}
wings(){
 const b=this.boost,pts=[],n=b.wing+2*b.swarm;
 for(let i=0;i<n;i++){
    let a=TAU*i/n+this.t*1.27;pts.push({x:this.p.x+81*cos(a),y:this.p.y+68*sin(a),a})
 }return pts
}
attacks(){
 supportTick(this);
 const p=this.p,b=this.boost,c=this.cool,t=focusTarget(this);
 weapon(this,t);
 if(!t)return;
 if(b.orbit){
    let bits=this.orbiters();
    for(let e of this.en)if(e.hp>0&&e.bw<=0)for(let q of bits)if(d2(e,q)<(e.r+26)**2){e.bw=.201;this.hurt(e,25+8*b.orbit+23*b.halo,42,false,'orbit');this.spark(e.x,e.y,6,sun,153);break}
 }
 if(b.wing&&c.wing<0){c.wing=.52;for(let a of this.wings()){let target=this.nearest(a);if(target)for(let k=0;k<=b.swarm;k++)this.pulse(a,atan2(target.y-a.y,target.x-a.x)+k*.41,16,ice,932,1.42,target,'wing')}}
 if(b.frost&&c.freeze<0){c.freeze=3.85-b.frost*.4;this.blast(p,b.polar?1379:198+b.frost*65,17+10*b.frost,sky,b.polar?2.1:1.36,'frost');this.sfx('veil')}
 if(b.chain&&c.chain<0){
    c.chain=1.54-b.chain*.12;let a=p,used=new Set();
    for(let j=0;j<(1+2*b.chain)*(1+b.arc);j++){
      let e=this.nearest(a,used,j?(b.arc?643:331):1181);if(!e)break;
      this.line(a,e,purple,6,.23,true);used.add(e.id);this.hurt(e,18+8*b.chain,7,false,'chain');if(b.arc)e.ice=1;a=e
    }this.sfx('zap')
 }
 if(b.nova&&c.storm<0){
   c.storm=2.01-.172*b.nova;
   for(let i=0;i<b.nova;i++){
      let q=this.en[floor(this.r()*this.en.length)]||t;
      this.zones.push({x:q.x,y:q.y,r:124,d:.53,t:0,v:67+11*b.nova,harm:false,extra:b.flare})
   }
 }
}

/* Station switches and the two rescue contracts. All timers are sim ticks, not wall time. */
span(){return this.stage===3?24:SPAN}
pickRoute(side){
 if(this.mode!=='junction'||this.q<.19||![0,1].includes(side))return;
 if(this.stage===2&&(!side||!this.aid)){this.end('抵达');return}
 let p=this.p,z=this.core,repair=side?.06:.22;
 this.routes.push(side);this.stage++;this.s=0;this.step=0;this.acc=0;
 this.relay=null;this.startedRelay=false;this.express=!!side;
 this.label=null;this.puffs=[];this.text=[];this.lines=[];this.waves=[];this.charge=0;
 if(this.stage===3){repair=.18;crownStart(this)}
 p.hp=min(p.max,p.hp+repair*p.max);z.hp=min(z.max,z.hp+repair*z.max);p.iv=2.1;p.cd=0;p.dash=0;
 if(this.stage<3)this.stamp(two(this.stage+1)+'  /  '+regions[this.stage][0],side?(this.stage===1?'偏离主轨 · 寻找零号温室':'偏离主轨 · 重启两座中继塔'):'回到主轨 · 列车与机体修复 22%',regions[this.stage][3],3);
 enterStation(this)
}
callSignal(){
 this.startedRelay=true;
 // The signal side is chosen independently of combat; the tutorial cannot perturb the daily seed.
 let n=this.stage,l=this.seed%2===n%2?-1:1,top=((this.seed>>>4)+n)%2===0;
 let x=960+(n===0?485:634)*l,y=top?379:786;
 this.relay={n,x,y,xx:x,yy:y,side:l,phase:0,life:0,d:n===0?13:n===1?27:30,t:0,inside:false,
    radius:[115,135,118][n],part:0,stay:[1.15,1.22,1.83][n],completed:false};
 const label=['遗失的补给舱','救援 · 零号温室','救援 · 引航阵列'][n],
 desc=['靠近绿色光圈停留，重铸 +1','进入光圈，跟随温室返回归航号','依次点亮两座中继塔'][n];
 this.stamp(label,desc,green,3.32);this.sfx('signal',l*.5)
}
finishSignal(ok){
 let r=this.relay;if(!r)return;this.relay=null;
 const h=ok?green:mutedSignal;
 this.wave(r,185,h,.61,5);
 if(!ok){
   if(r.n===0){this.float(r.x,r.y,'补给已离站',h,23);return}
   this.stamp('讯号中断','沿主轨继续护航 · 本次未接应',h,2.4);this.sfx('low');return
 }
 if(!r.n){
    const added=min(23,max(0,100-this.fuel));this.again++;this.fuel+=added;this.tutorial=true;
    this.float(r.x,r.y-55,'重铸 +1'+(added?'  /  共鸣 +'+ceil(added)+'%':''),green,26);this.sfx('link');return
 }
 this.aid|=r.n;this.trophies+=18;this.support[r.n]=1.1;
 this.line(r,ark,green,6,.56,true);this.spark(ark.x,ark.y,48,green,384);this.sfx('link');
 this.stamp(r.n===1?'温室已挂接':'阵列已联机',r.n===1?'每 7 秒修复列车和机甲 · 余烬 +18':'每 4 秒扫除近车敌弹与敌群 · 余烬 +18',green,3.5)
}
relayTick(){
 const n=this.stage;
 if(n<3&&!this.startedRelay&&(n===0||this.express)&&this.s>=(n===0?6.3:9))this.callSignal();
 const r=this.relay;
 if(r){
    r.life+=dt;
    r.inside=d2(this.p,r)<=r.radius*r.radius;
    if(r.inside){
      r.t+=dt;r.part=clamp(r.t/r.stay);
      if(r.n===1&&r.phase===1){
         const p=r.part;r.x=r.xx+(r.destX-r.xx)*p;
         r.y=r.yy+(r.destY-r.yy)*p+47*sin(PI*p)*(r.yy<550?1:-1)
      }
    }
    if(r.part>=1){
      if(!r.n||r.phase===1)this.finishSignal(true);
      else{
         r.phase=1;r.part=0;r.t=0;r.inside=false;this.sfx('signal');this.wave(r,176,green,.58);
         if(n===1){r.stay=7.4;r.radius=153;r.destX=960+r.side*202;r.destY=565;
            this.stamp('跟随温室返回','停在移动的光圈内，离开时温室等待',green,2.51)}
         if(n===2){
            r.x=1920-r.x;r.y=1165-r.y;
            this.line({x:r.xx,y:r.yy},r,green,5,.83,true);this.stamp('中继  01 / 02','穿过车队，点亮另一端的中继塔',green,2.61)
         }
      }
    }else if(r.life>=r.d)this.finishSignal(false)
 }
 if(this.aid&1){
   this.support[1]-=dt;
   if(this.support[1]<=0){
      this.support[1]=7;
      for(let target of [this.core,this.p]){
        const hp=target.hp,q=target===this.p?5:9;
        if(hp<=0||hp>=target.max)continue;
        target.hp=min(target.max,hp+q);this.wave(target,141,green,.57,4);
        this.float(target.x,target.y-57,'+'+ceil(target.hp-hp),green,20);
        this.repaired+=target.hp-hp
      }
   }
 }
 if(this.aid&2){
   this.support[2]-=dt;
   if(this.support[2]<=0){
      this.support[2]=4;this.wave(this.core,416,ice,.66,10);
      this.bad=this.bad.filter(q=>d2(q,this.core)>416**2);
      for(let e of this.en)if(e.hp>0&&d2(e,this.core)<(416+e.r)**2){
         this.hurt(e,46,86,false,'ark');if(e.type<5)e.ice=max(e.ice,1.14)
      }
      this.sfx('scan')
   }
 }
}
parry(q){
 const p=this.p;
 this.spark(q.x,q.y,11,green,245);this.wave(q,45,ice,.25,3);this.stats.deflect++;this.guard++;
 this.fuel=min(100,this.fuel+(this.guard<=4?7:0));q.t=7;
 if(this.guard===1){this.float(p.x,p.y-92,'折返',green,27);this.sfx('parry')}
 const e=this.nearest(p);
 if(e){this.line(q,e,ice,3.8,.16);this.hurt(e,31,36,false,'dash')}
}
advance(){
 this.victory=0;for(let l of this.loots)if(l.v>0)this.xp+=l.v;
 this.en=[];this.bad=[];this.shots=[];this.loots=[];this.zones=[];this.boss=null;this.beacon=null;this.relay=null;
 if(this.stage===3||this.stage===2&&!this.aid){this.end('抵达');return}
 this.set('junction');this.sfx('signal')
}
walk(){
 let k=this.keys,p=this.p,b=this.boost;
 let x=(+!!k.d)-(+!!k.a),y=(+!!k.s)-(+!!k.w);
 if(this.stick){x=this.stick.dx;y=this.stick.dy}
 let norm=hypot(x,y);
 if(norm>.07&&p.dash<=0){p.dx=x/norm;p.dy=y/norm;if(abs(x)>.09)p.dir=x<0?-1:1}
 const dash=p.dash>0;airStep(this,dash||norm>.07,dash);
 if(dash||norm>.07){
   const v=(dash?1305:blaz[this.id][7]*(1+.12*b.boots))*dt;
   p.x=clamp(p.x+p.dx*v,FIELD.l,FIELD.r);p.y=clamp(p.y+p.dy*v,FIELD.t,FIELD.b);
   if(dash){this.spark(p.x,p.y,3,this.col,206);
     if(b.warp&&this.count%2===0)this.blast(p,84,35,coral,0,'dash')
   }
 }
 p.dash-=dt;p.iv-=dt;p.cd-=dt;p.shoot-=dt;p.thrust=max(0,p.thrust-dt);this.core.shot-=dt;this.core.hit-=dt;this.core.warn=(this.core.warn||0)-dt;
 if(this.beacon){
    this.beacon.t-=dt;
    if(d2(p,this.beacon)<90**2){
       this.recovered++;this.again++;this.core.hp=min(this.core.max,this.core.hp+47);
       this.fuel=min(100,this.fuel+35);this.wave(this.beacon,237,green,.66,8);this.spark(this.beacon.x,this.beacon.y,40,green,282);
       this.float(this.beacon.x,this.beacon.y-84,'补给回收 · 重铸 +1',green,25);this.sfx('level');this.beacon=null
    }else if(this.beacon.t<0)this.beacon=null
 }
 if(this.isDock()){p.hp=min(p.max,p.hp+(.88+1.25*b.zone)*dt);this.fuel=min(100,this.fuel+dt*1.42)}
 for(let k in this.cool)this.cool[k]-=dt
}
hostiles(){
 const p=this.p;
 for(let e of this.en){
    if(e.hp<=0)continue;
    e.flash-=dt;e.age+=dt;e.act-=dt;e.bw-=dt;e.contact-=dt;e.ice-=dt;
    if(e.type===8){crownAI(this,e);continue}
    let boss=e.type>=5;
    let a=boss&&e.type===5&&sin(e.age*1.41)>.53?p:e.kind>.604&&!boss?this.core:p;
    let dx=a.x-e.x,dy=a.y-e.y,d=hypot(dx,dy)||.001;
    e.a=atan2(dy,dx);let f=e.speed*(e.ice>0?(boss?.73:this.boost.polar?.024:.447):1);
    if(e.type===2&&d<395)f*=d<240?-.45:.025;
    if(boss&&d<379)f*=.194;
    if(e.type===4){if(e.act<.62&&e.act>0)f=0;if(e.act<=0){e.act=2.84;e.lunge=.47;e.ax=dx/d;e.ay=dy/d}}
    if(e.lunge>0){e.lunge-=dt;e.x+=dt*512*e.ax;e.y+=dt*512*e.ay}
    if(e.act<=0&&e.type===2){
      this.hostile(e,e.a,241,11,8);e.act=2.69
    }else if(e.act<=0&&boss){
      e.phase++;let c=e.phase;e.act=2.55-.227*this.stage-(e.hp<e.max*.39?.36:0);
      if(c%3===1||e.type===6&&c%2===0){
         let z=12+3*this.stage;
         for(let j=0;j<z;j++)this.hostile(e,j*TAU/z+e.age*.25,193,13,10)
         this.wave(e,194,red,.42)
      }
      if(c%3===2||e.type===7){
         for(let j=-1-this.stage;j<=1+this.stage;j++){
           let a=e.a+j*.194;
           this.hostile(e,a,291,12,10)
         }
      }
      if(c%3===2){
         this.zones.push({x:960,y:617,r:130,d:1.97,t:0,harm:true,v:24,lock:true})
      }
      if(c%3===0||e.type===6||e.type===7){
         for(let j=0;j<2+this.stage;j++){
            this.zones.push({x:clamp(p.x+(j?this.r()*730-365:0),FIELD.l+55,FIELD.r-55),y:clamp(p.y+(j?this.r()*504-252:0),FIELD.t+55,FIELD.b-55),r:109+j*4,d:1.183+j*.146,t:0,harm:true,v:22})
         }this.sfx('warn')
      }
    }
    if(d<e.r+(a===p?22:58)){
       f=-17;
       if(e.contact<0){let v=(e.type===3?14:boss?23:e.type===1?8:10);this.hitUnit(a,v);e.contact=1.16;if(a===this.core){this.hurt(e,49,0,false,'ark');this.line(ark,e,sun,4)}}
    }
    let side=sin(e.spin+e.age*(boss?.9:1.337))*(boss?61:18);
    e.x+=((f-e.bump)*dx-side*dy)*dt/d;e.y+=((f-e.bump)*dy+side*dx)*dt/d;e.bump*=.865;
    if(boss){e.x=clamp(e.x,FIELD.l+118,FIELD.r-118);e.y=clamp(e.y,FIELD.t+118,FIELD.b-118)}
 }
 // Spatial subdivision keeps pressure from collapsing into a single sprite pile.
 if(this.count%2===0){
   let bins={};
   for(let e of this.en){
      let a=floor(e.x/76),b=floor(e.y/76);
      for(let dx=-1;dx<=1;dx++)for(let dy=-1;dy<=1;dy++){
         let neighbor=bins[(a+dx)+(b+dy)*192];if(!neighbor)continue;
         for(let u of neighbor){let x=e.x-u.x,y=e.y-u.y,R=.73*(e.r+u.r),d=x*x+y*y;
            if(d>=R*R||d<.0001)continue;
            let r=sqrt(d),s=.319*(R-r)/r;if(e.type<5){e.x+=x*s;e.y+=y*s}if(u.type<5){u.x-=x*s;u.y-=y*s}
         }
      }
      (bins[a+b*192]??=[]).push(e)
   }
 }
}
effects(){
 const p=this.p;
 for(let a of this.shots){
    if(a.vector!=null){flyBolt(this,a);continue}
    if(a.track&&a.track.hp>0){let k=atan2(a.track.y-a.y,a.track.x-a.x),d=k-a.a;a.a+=clamp(atan2(sin(d),cos(d)),-.156,.156)}
    a.x+=cos(a.a)*a.spd*dt;a.y+=sin(a.a)*a.spd*dt;a.l-=dt;
    for(let e of this.en)if(e.hp>0&&d2(a,e)<(e.r+10)**2){this.hurt(e,a.v,19,false,a.kind);this.spark(a.x,a.y,4,a.c,132);a.l=-1;break}
 }
 this.shots=this.shots.filter(a=>a.l>0);
 for(let q of this.bad){q.x+=q.dx*dt;q.y+=q.dy*dt;q.t+=dt;if(p.dash>0&&d2(p,q)<(q.size+72)**2)this.parry(q);else if(d2(p,q)<(q.size+18)**2){this.hitUnit(p,q.v);q.t=7}}
 this.bad=this.bad.filter(q=>q.t<5&&q.x>FIELD.l-150&&q.x<FIELD.r+150&&q.y>FIELD.t-150&&q.y<FIELD.b+150);
 for(let z of this.zones){
   z.t+=dt;if(z.t<z.d)continue;
   if(z.harm){
      if(d2(z,p)<(z.r+18)**2)this.hitUnit(p,z.v);if(z.lock)this.hitUnit(this.core,29);
      this.wave(z,z.r,red,.37,12);this.spark(z.x,z.y,19,red,241)
   }else{
      this.blast(z,z.r,z.v,coral,0,z.vent?'main':'nova');this.spark(z.x,z.y,25,sun,358);this.sfx('boom',panWorld(this,z));
      if(z.extra)for(let j=0;j<3;j++){let a=j*TAU/3;this.zones.push({x:z.x+117*cos(a),y:z.y+99*sin(a),v:49,r:91,d:.34,t:0,harm:false})}
   }
 }
 this.zones=this.zones.filter(q=>q.t<q.d);
 const rad=221+95*this.boost.range+16*this.meta.lab[1];
 for(let l of this.loots){
    l.t+=dt;let d=hypot(l.x-p.x,l.y-p.y);
    if(l.t>.106&&(this.t>=1.31||l.v<=0)&&(d<rad||l.pull||this.victory>0||l.t>9.4)){
      if(d<36){
         if(l.v>0)this.xp+=l.v;else {p.hp=min(p.max,p.hp+18);this.float(p.x,p.y-84,'+ 18',green)}
         l.v=0;this.sfx('get',panWorld(this,l))
      }else{l.pull=true;l.x+=(p.x-l.x)*dt*1152/d;l.y+=(p.y-l.y)*dt*1152/d}
    }
 }
 this.loots=this.loots.filter(l=>l.v!==0);
 this.en=this.en.filter(e=>e.hp>0);
}
trail(){
 this.flash-=dt;this.hit-=dt;this.charge-=dt;this.shake=max(0,this.shake-38*dt);
 if(this.label)this.label.left-=dt;
 for(let a of this.puffs){a.x+=a.dx*dt;a.y+=a.dy*dt;a.dx*=.943;a.dy*=.943}
 for(let k of ['lines','waves','text','puffs'])this[k]=this[k].filter(a=>(a.t+=dt)<(a.d||.84))
}
tick(){
 this.q+=dt;this.clock+=dt;
 if(this.mode!=='play')return;
 this.count++;this.t=this.count*dt;this.s+=dt;this.dist+=(this.boss?105:215+16*this.stage)*dt;
 this.walk();rangeTick(this);this.trail();
 if(this.victory>0){this.victory-=dt;this.effects();if(this.victory<=0)this.advance();return}
 this.spawn();this.hostiles();if(this.stage===3)crownTick(this);this.relayTick();this.attacks();this.effects();
 if(this.p.hp<=0||this.core.hp<=0){this.end(this.p.hp<=0?'机体损毁':'列车失守');return}
 if(!this.victory&&this.xp>=this.need&&(this.t>=4.35||this.runTech.depots>0)){this.xp-=this.need;this.level++;this.need=ceil(6+this.level*4.43+.213*this.level**2);this.offer()}
}
}

// 1.4 · flight and personal emitters. The flight servo is visual only; collision and
// input stay in world coordinates. No hidden camera displacement or time dilation.
const mounts=[
 {key:'burst',reach:1440,barrel:83,name:'穿梭弹链',extra:'每轮收尾弹穿透三名敌人',h:'#73fcff'},
 {key:'core',reach:1380,barrel:95,name:'熔核余震',extra:'爆心追加一次延迟余震',h:'#ff8548'},
 {key:'prism',reach:1540,barrel:86,name:'日蚀双环',extra:'光路加宽，贯穿后折射追击',h:'#ffdc63'}
];
function resetAir(g){
 const p=g.p;
 Object.assign(p,{leanX:0,leanY:0,slip:0,drive:0,tilt:0,recoil:0,collapse:1,snap:0,aim:0,bearing:1,focus:0,trackId:0,combo:0,lane:1,
   shotClock:0,ready:0,lastShot:-1,flare:0,lock:null,flash:null,emit:0,streak:0,nextWarm:false});
 p.shoot=.075;
 g.ion=[];g.lances=[];g.embers=[];g.pullFx=0;g.ck=0;g.chainTime=0;g.magnetCD=0;
}
function airStep(g,moving,dashing){
 const p=g.p;
 const x=moving?p.dx:0,y=moving?p.dy:0;
 p.leanX+=(x-p.leanX)*(dashing?.5:.224);
 p.leanY+=(y-p.leanY)*(dashing?.5:.224);
 p.drive+=(+moving-p.drive)*.19;p.slip+=(+dashing-p.slip)*(dashing?.55:.16);
 if(!p.flare)p.collapse+=(1-p.collapse)*.33;
 p.recoil=max(0,p.recoil-dt);p.snap=max(0,p.snap-dt);p.flare=max(0,p.flare-dt);
 p.tilt+=((.164*p.leanX+.127*p.slip*p.dx-p.leanY*.025)-p.tilt)*.246;
 if(g.count%2===0){
   if(moving&&g.ion.length<11)g.ion.push({x:p.x,y:p.y,time:g.t,boost:dashing});
   if(g.ion.length&&g.t-g.ion[0].time>.29)g.ion.shift()
 }
 g.pullFx=max(0,g.pullFx-dt);
 g.chainTime=max(0,g.chainTime-dt);g.magnetCD=max(0,g.magnetCD-dt);
 if(g.chainTime===0)g.ck=0;
 for(let u of g.lances)u.t+=dt;
 if(g.lances.length)g.lances=g.lances.filter(u=>u.t<u.d);
 for(let u of g.embers)u.t+=dt;
 if(g.embers.length)g.embers=g.embers.filter(u=>u.t<u.d)
}
function lift(g){
 const p=g.p;
 return (9+5*sin(g.t*4.75)+4*cos(g.t*2.1)+p.drive*6+p.slip*9)
}
function podOrigin(g){
 const p=g.p;
 return {x:p.x,y:p.y-lift(g)+6}
}
function barrel(g,a,lane=0,k=1){
 const o=podOrigin(g),L=mounts[g.id].barrel*k,c=cos(a),s=sin(a);
 return {x:o.x+L*c-lane*s,y:o.y+L*s+lane*c}
}
function focusTarget(g){
 const m=mounts[g.id],p=g.p,o=podOrigin(g);
 let t=null,best=Infinity;
 for(const e of g.en){
   if(e.hp<=0)continue;
   let d=d2(o,e);
   if(d>m.reach*m.reach)continue;
   // A slight lock hysteresis lets the barrel settle but doesn't privilege distant bosses.
   const h=e===p.lock?.78:1,mark=d*h*(e.type>=5?.73:e.ram?.87:1);
   if(mark<best){t=e;best=mark}
 }
 return t
}
function flightChain(g,e){
 g.ck++;g.chainTime=2.85;
 if(g.ck%12!==0)return;
 g.pullFx=.56;
 for(let a of g.loots)if(a.v>0&&d2(a,g.p)<940**2)a.pull=true;
 if(g.magnetCD<=0){g.magnetCD=.4;g.wave(g.p,935,ice,.45,2);g.sfx('sweep',panWorld(g,g.p))}
 g.runTech.sweeps++;
}
function impact(g,a,angle,id,scale=1){
 const m=mounts[id];
 if(g.embers.length<26)g.embers.push({x:a.x,y:a.y,t:0,d:[.139,.27,.181][id],a:angle,id,v:scale});
 g.spark(a.x,a.y,(id===1?15:4)*scale,m.h,id===1?306:177)
}
// The visible strip is the exact finite hit region, including its two end caps.
function lance(g,o,a,length,power,w,chain=false){
 const x=cos(a),y=sin(a),end={x:o.x+x*length,y:o.y+y*length};
 g.lances.push({x:o.x,y:o.y,a,w,length,t:0,d:chain?.133:.192,chain});
 let first=null,near=Infinity;
 for(const e of g.en){
   if(e.hp<=0)continue;
   const u=clamp((e.x-o.x)*x+(e.y-o.y)*y,0,length),
    sx=e.x-o.x-u*x,sy=e.y-o.y-u*y;
   if(sx*sx+sy*sy>(e.r+w)**2)continue;
   if(u<near){near=u;first=e}
   impact(g,e,a,2,chain?.54:.95);g.hurt(e,power,16)
 }
 return first
}
function rocket(g,from,a,mode,v,color,speed,dist,prey,count,r,sub=false){
 // Visual launch, then simulated flight; the first tick leaves the bolt at its muzzle.
 const o={x:from.x,y:from.y,a,v,c:color,spd:speed,l:dist/speed,track:prey,kind:'main',vector:mode,
     age:0,pierce:count,hit:null,r,sub,tail:[],spawn:g.count,uid:g.p.emit};
 g.shots.push(o);return o
}
function flyBolt(g,a){
 if(a.spawn===g.count)return;
 if(a.track&&a.track.hp>0){
   const k=atan2(a.track.y-a.y,a.track.x-a.x),delta=k-a.a;
   a.a+=clamp(atan2(sin(delta),cos(delta)),a.vector===0?-.143:-.089,a.vector===0?.143:.089);
 }
 const travel=min(a.l,dt)*a.spd,x=cos(a.a),y=sin(a.a);
 if(a.vector===1){a.tail.unshift({x:a.x,y:a.y});if(a.tail.length>5)a.tail.pop()}
 a.age+=dt;a.l-=dt;
 let collisions=null;
 for(const e of g.en){
    if(e.hp<=0||a.hit?.includes(e.id))continue;
    const dx=e.x-a.x,dy=e.y-a.y,tr=clamp(x*dx+y*dy,0,travel);
    if((dx-tr*x)**2+(dy-tr*y)**2>(e.r+a.r)**2)continue;
    (collisions??=[]).push({e,tr})
 }
 let moved=travel;
 if(collisions)for(const {e,tr} of collisions.sort((i,j)=>i.tr-j.tr)){
   if(e.hp<=0)continue;
   const pt={x:a.x+x*tr,y:a.y+y*tr};
   impact(g,pt,a.a,a.vector,a.sub?.66:1);
   if(a.vector===1){
     const rad=a.sub?90:158;g.hurt(e,a.v*.46,62);
     g.blast(pt,rad,a.v*.59,coral,0,'main');g.sfx('slam',panWorld(g,pt),a.sub?.5:.96);
     if(g.flightEvo&&!a.sub)g.zones.push({x:pt.x,y:pt.y,d:.24,r:187,t:0,v:a.v*.36,harm:false,vent:true});
   }else g.hurt(e,a.v,18);
   if(--a.pierce<=0){moved=tr;a.l=-1;break}
   (a.hit??=[]).push(e.id);a.track=null;a.v*=.79
 }
 a.x+=x*moved;a.y+=y*moved;
}
function weapon(g,t){
 const p=g.p,id=g.id,u=blaz[id],m=mounts[id],o=podOrigin(g),s=g.boost.shot;
 const speed=(1+.24*g.boost.rate)*(g.charge>0?(g.boost.king?2:1.5):1);
 const cooldown=u[9]/speed;
 // Smooth turn while a shot is cycling. The release is locked for the muzzle flash.
 if(!t){
    if(!p.flare&&p.focus<.1){p.aim+=atan2(sin((p.dir===1?0:PI)-p.aim),cos((p.dir===1?0:PI)-p.aim))*.18;if(abs(cos(p.aim))>.2)p.bearing=cos(p.aim)>0?1:-1}
    p.focus=max(0,p.focus-.13);p.lock=null;p.nextWarm=false;return
 }
 const angle=atan2(t.y-o.y,t.x-o.x),delta=angle-p.aim;
 if(!p.flare)p.aim+=clamp(atan2(sin(delta),cos(delta)),-.41,.41);
 const firing=p.shoot<=0;
 if(!p.flare||firing){if(abs(cos(p.aim))>.12)p.bearing=cos(p.aim)>0?1:-1}
 p.lock=t;
 const charge=id===2?.215:id===1?.132:0;
 if(charge){
   if(p.shoot<=charge/speed){
     p.focus=clamp(p.focus+dt*speed/charge);
     if(!p.nextWarm){p.nextWarm=true;g.sfx(id===1?'load':'tune',panWorld(g,p),.72)}
   }else p.focus=0
 }else p.focus=0;
 if(!firing||(charge&&p.focus<1))return;
 p.aim=angle;p.bearing=cos(angle)>=0?1:-1;
 p.emit++;p.thrust=[.077,.176,.145][id];p.flare=[.057,.1,.089][id];
 p.recoil=p.thrust;p.lastShot=g.t;p.focus=0;p.nextWarm=false;
 p.combo=(p.combo+1)%4;
 p.lane=id===0?(p.emit%2===1?9:-9):0;
 p.shoot=id===0?(p.combo===0?.178:.076)/speed:cooldown;
 const dist=hypot(t.x-o.x,t.y-o.y);
 p.collapse=clamp((dist-.48*t.r)/m.barrel,.18,1);
 const src=barrel(g,angle,p.lane,p.collapse);
 p.flash={...src,a:angle,lane:p.lane};
 const used=new Set([t.id]),origin=src;
 if(id===0){
   rocket(g,origin,angle,0,u[8],ice,1610,1580,t,g.flightEvo&&p.combo===0?3:1,8);
 }else if(id===1){
   rocket(g,origin,angle,1,u[8],coral,1240,1510,t,1,17);
 }else{
   const hit=lance(g,origin,angle,1850,u[8],g.flightEvo?21:11);
   if(hit&&g.flightEvo){
     const q=g.nearest(hit,new Set([hit.id]),465);
     if(q&&d2(q,hit)<465*465)lance(g,hit,atan2(q.y-hit.y,q.x-hit.x),hypot(q.x-hit.x,q.y-hit.y),u[8]*.55,6,true)
   }
 }
 for(let j=0;j<s;j++){
   const next=g.nearest(p,used,1260)||t;used.add(next.id);
   const a=angle+(j%2===0?-1:1)*(.146+.083*floor(j/2));
   if(id===2)lance(g,src,a,1470,u[8]*.53,7,true);
   else if(id===1)rocket(g,src,a,1,u[8]*.51,'#ffdc82',1130,1510,next,1,10,true);
   else rocket(g,src,a,0,u[8]*.68,'#a3c6ff',1320,1450,next,1,6,true)
 }
 g.sfx(['fire','heavy','beam'][id],panWorld(g,p),.81);
}
