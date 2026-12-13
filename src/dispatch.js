
// A journey on two rails. Junctions are full pause screens: reading has no cost.
function junction(g){
 const i=g.stage,exit=i===2,t=g.clock,accent=exit?'#8df1cf':green,j=i+1;
 C.drawImage(A['hangar'+min(2,i+1)],0,0,1920,1080);
 rect(0,0,1920,1080,'#020c15de');dust(t,i);
 insignia(89,76,1.1,accent);
 num('ASHRAIL     /     '+(exit?'BEYOND THE SIGNAL':'SWITCHYARD   '+two(j)),171,85,22,accent);
 tex('归航号  '+ceil(g.core.hp)+' / '+g.core.max+'      '+blaz[g.id][0]+'  '+ceil(g.p.hp)+' / '+g.p.max,1820,92,24,glow,false,'right');
 tex(exit?'黎明之后，还有一站':'前方道岔，切换航线',85,205,69);
 tex(exit?'已满足抵达条件。可以现在结算，或将这次胜利押在最后一关。':'归航号即将驶入'+regions[j][0]+'。主轨可以休整，支线的求救信号还在闪烁。',93,289,28,glow,false);
 let fadeIn=ease(g.q/.33);
 const choices=exit?[
    [0,'返回黎明城','SAFE ARRIVAL','现在结算 · 本局胜利','带着救回的车队抵达黎明城。','保留全部余烬，无需挑战隐藏关。','抵 达 结 算',sun],
    [1,'极冠天穹','AURORA CROWN','隐藏第四关 · 清关再得 45 余烬','整备 18%，携现有构筑再战极冠之主。','穿过极光闸门的安全带。失守将计为失败。','驶 入 极 冠',accent]
 ]:[
    [0,'主轨休整','MAIN LINE','机甲、列车各修复 22%','沿主轨继续护航，不接额外任务。','适合耐久不足或需要稳住构筑的车队。','走 主 轨',sun],
    [1,i===0?'零号温室':'引航阵列',i===0?'THE LAST NURSERY':'THE WAYFINDERS','仅修复 6% · 成功接应再得 18 余烬',
       i===0?'在绿圈中接驳，护送温室回到列车。':'穿过机械潮，依次点亮两座中继塔。',
       i===0?'温室每 7 秒修复机甲 5 点、列车 9 点。':'阵列每 4 秒清除近车敌弹，冲击近敌。','响应求救',accent]
 ];
 choices.forEach(([id,name,english,risk,task,bonus,cta,c],o)=>{
    const x=91+o*882,y=365+(1-fadeIn)*12,w=846,h=558,hover=link('route'+id,x,y,w,h);
    edge(x,y,w,h,grad(x,y,x,y+h,hover?'#203c47':'#152734','#081621'),hover?milk:c+'bf',hover?3:1.5,24);
    save(x,y);
    C.beginPath();C.rect(2,3,w-4,164);C.clip();
    const art=A['sky'+(exit?(id?3:0):j)];
    C.drawImage(art,o===0?0:1125,0,1160,295,0,-2,w,224);
    fade(0,0,w,171,'#05142145','#122232');fade(0,0,w,171,'#071521d7','#07152103',true);
    const xp=444,he=84;
    for(let k=0;k<11;k++)ln(xp+39*k,5,xp+39*k,160,'#f3ffff12',1);
    for(let k=0;k<5;k++)ln(xp,18+k*32,w,18+k*32,'#f3ffff12',1);
    for(let d of [-1,1]){
       const co=(id===0?d===1:d===-1)?c:'#728697';
       let selected=co===c,b=he+d*36;
       ln(xp+125,he,xp+184,b,co,selected?5:3);ln(xp+183,b,xp+334,b,co,selected?5:3);
       disk(xp+334,b,12,'#0b202d',co,3);disk(xp+334,b,5,co);
       if(selected){
          let a=((t*.55+id*.11)%1)*334,by=a<125?he:a<184?he+(a-125)/59*d*36:b;
          aura(xp+a,by,42,c,.95);disk(xp+a,by,6,milk)
       }
    }
    ln(xp,he,xp+126,he,c,5);disk(xp,he,9,'#07202b',c,4);
    num('0'+(id+1)+'    /    '+english,42,53,20,c);tex(name,41,114,49,milk);
    restore();
    save(x,y);
    tex(risk,43,223,32,c,true,'left',w-82);
    tex(task,43,289,29,milk,false,'left',w-82);
    tex(bonus,43,348,27,glow,false,'left',w-82);
    ln(43,400,w-43,400,'#5b818d7a');
    edge(42,435,w-84,84,hover?milk:c,null,0,12);
    num('[ '+(id+1)+' ]',72,477,24,dark);tex(cta,w*.5,476,33,dark,true,'center');
    for(let k=0;k<3;k++)path([w-116+12*k,466,w-109+12*k,466,w-100+12*k,477,w-109+12*k,488,w-116+12*k,488,w-107+12*k,477],dark);
    restore()
 });
 let bottom=exit?'抵达结算会立即完成护航。挑战失败仍保留已获得的余烬。':g.aid?'极冠航线已开启 · 可在第三站自由决定是否进入。':'接应成功至少一次，可在第三站之后选择隐藏关。任务超时仍可继续主线。';
 tex(bottom,96,1001,24,muted,false);tex(g.touchUI?'点选航线':'按 1 / 2 或点路线',1813,1001,24,milk,true,'right')
}
function convoy(g){
  if(g.stage===3)crownField(g);
  const t=g.t,c='#82f6ce';
  if(g.aid&1){
    save(660-WAGON*g.cars.length,611+sin(t*6)*2);
    ln(22,2,68,2,'#749398',12);ln(22,1,68,1,'#193337',6);
    pod(0,0,1.01,false);aura(-17,-9,39,c,.5);restore()
  }
  if(g.aid&2){
    for(let s of [-1,1]){
       let x=960+257*s,y=503+8*sin(t*3+s);
       ln(x,y,960+182*s,579,'#7cd5ec88',1.8);
       save(x,y);aura(0,0,41,ice,.46);hex(0,0,21,'#0b2134',ice,2.8);
       rect(-12,-4,24,8,ice);rect(-4,-12,8,24,ice);
       disk(0,0,28,null,milk,2.6,-PI/2,-PI/2+TAU*clamp(1-g.support[2]/4));restore()
    }
  }
  function pod(x,y,k,small){
    save(x,y);C.scale(k,k);
    el(0,20,55,15,'#020c16bd');
    edge(-48,-24,96,51,'#0b1b22','#99cfc4',2,9);
    edge(-44,-21,88,41,'#42605f',null,0,6);
    rect(-50,17,100,6,'#142430');rect(-47,17,94,2,'#d1ffed');
    for(let j=0;j<4;j++){
      let dx=-40+21*j;
      edge(dx,-17,17,32,'#193534','#79a2a2',1,4);
      rect(dx+3,-13,11,23,'#8ce8ae');rect(dx+4,-12,9,7,'#dcfcbc');
      rect(dx+1,11,16,2,'#134142')
    }
    for(let j of [-1,1]){rect(36*j-8,23,17,4,'#07121c');rect(46*j-2,-16,4,28,'#a6cbc4')}
    if(!small){disk(0,-4,15,'#193834',c,1.7);rect(-10,-7,20,6,milk);rect(-3,-14,6,20,milk)}
    restore()
  }
  const r=g.relay;if(!r)return;
  const {n,x,y,radius:R,inside}=r,col=inside?milk:c;
  if(n===1&&r.phase){
     C.setLineDash([8,8]);C.lineDashOffset=-t*21;ln(x,y,r.destX,r.destY,c+'92',3);C.setLineDash([]);disk(r.destX,r.destY,23,'#122e32',c,3)
  }
  if(n===2&&r.phase){
    ln(r.xx,r.yy,x,y,c+'4c',4);
    disk(r.xx,r.yy,39,'#0a3037',c,3);emblem('haste',r.xx,r.yy,63,c)
  }
  aura(x,y,R*1.48,c,inside?.74:.35);
  disk(x,y,R,inside?'#59e4b726':'#111e27a8',col+'bf',2.7);
  C.setLineDash([5,8]);C.lineDashOffset=-t*19;disk(x,y,R-13,null,c+'ae',2.5);C.setLineDash([]);
  disk(x,y,R-5,null,inside?milk:c,9,-PI/2,-PI/2+TAU*r.part);
  for(let j of [-1,1]){
    const a=R+10+5*sin(t*4);
    path([x+j*a,y,x+j*(a+16),y-14,x+j*(a+16),y+14],c)
  }
  if(n===1)pod(x,y+sin(t*4)*4,1.36,false);
  else emblem(n?'haste':'wing',x,y+4*sin(t*4),87,col);
  let dy=y-70;
  if(inside)dy=y+71;
  let name=n===0?'补给舱':n===1?(r.phase?'跟随温室':'接驳温室'):'中继 '+(r.phase?'02':'01');
  edge(x-98,dy-19,196,40,'#041820f2',c+'77',1,7);
  tex(name+'  '+ceil(r.d-r.life)+'s',x,dy,22,milk,true,'center',184);
  if(!inside){
    let a=atan2(y-g.p.y,x-g.p.x);
    save(g.p.x,g.p.y,a);
    path([90,-10,111,0,90,10,96,0],c,dark,1.5);restore()
  }
}
function beaconPanel(g){
 const r=g.relay;if(!r)return;
 const c=(r.d-r.life)<5?sun:green;
 let label= r.n===0?'补给舱':r.n===1?(r.phase?'护送温室':'接应温室'):'中继塔 '+(r.phase?'2/2':'1/2');
 edge(38,162,350,101,'#051922ef',c+'ad',1.5,16);
 tex(label,59,194,24,c);num(ceil(r.d-r.life)+'s',360,195,26,c,'right');
 tex(r.inside?(r.n===1&&r.phase?'随温室前进':'保持在圈内'):'跟随绿箭头进入光圈',59,230,21,milk,false);
 bar(50,256,325,6,r.part,c)
}
function report(g){
 const d=g.stats.damage,sum=Object.values(d).reduce((a,b)=>a+b,0);
 const channels=Object.keys(channel).filter(k=>d[k]>0).sort((a,b)=>d[b]-d[a]);
 bgMenu('护航战报','RUN  /  '+g.seed+'     •     '+time(g.t)+'    /    '+(g.hard?'DANGER':'STANDARD'));
 tex('车厢  /  '+g.cars.map(a=>pods[a.type].cn).join('   ·   ')+'     |     物资 '+g.runTech.depots+'    回援 '+g.runTech.recalls,1812,225,23,ice,true,'right',1106);
 tex('输出来源',108,361,30,milk);
 tex('有效伤害   /   占比',1113,358,22,muted,true,'right');
 if(!sum)tex('尚未造成伤害',112,452,25,muted);
 channels.forEach((k,i)=>{
   const [label,icon,col]=channel[k],v=d[k],y=421+i*56;
   emblem(icon,132,y,43,col);tex(label,171,y,24,glow);
   bar(339,y-6,458,11,v/d[channels[0]],col);
   num(round(v).toLocaleString('en-US'),958,y,23,glow,'right');
   num((v/sum*100).toFixed(1)+'%',1114,y,24,col,'right')
 });
 tex('仅统计实际扣除的耐久，溢出伤害不计。',108,1005,21,muted,false);
 const x=1208;
 edge(x,342,596,653,'#0d2131ed','#47606c',1.7,19);
 tex('航段记录',x+39,395,33,milk);
 const logs=['霜降港','熔沙盆地','静海深渊','极冠天穹'];
 logs.forEach((v,i)=>{
    const y=462+63*i,c=i<g.won?green:i===g.stage?sun:muted;
    disk(x+50,y,8,i<=g.stage?c:null,c,2);
    if(i<3)ln(x+50,y+9,x+50,y+53,muted+'66',1.5);
    tex(v,x+76,y,24,c);let status='未进入';
    if(i<=g.stage){
      if(!i)status=g.tutorial?'已接应补给舱':'霜降港主轨';
      else if(i===3)status=g.won===4?'极冠已破':'已进隐藏关';
      else if(!g.routes[i-1])status='主轨休整';
      else status=(i===1?'温室':'阵列')+((g.aid&i)?'已挂接':(g.stage===i&&g.s<40&&(g.relay||!g.startedRelay))?'待接应':'未接应')
    }
    tex(status,x+558,y,22,c,false,'right')
 });
 ln(x+37,701,x+558,701,'#8baebb5e',1.5);
 [['冲刺次数',g.stats.dash],['折返敌弹',g.stats.deflect],['共鸣爆发',g.stats.emp],['温室累计修复',round(g.repaired)]].forEach(([k,v],i)=>{
   let y=746+i*59;tex(k,x+39,y,24,muted,false);num(v,x+554,y,29,milk,'right')
 })
}
