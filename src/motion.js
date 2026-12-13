// STEEL PULSE • articulated runs on the original miniature meshes.
// All motion derives from the sim clock and render-only pose state.
// No writes to Game, no independent timers or changes to combat geometry.
const plates=models.map((model,i)=>({i,map:model.part,image:A['rig'+i],size:model.size,joint:model.joint}));
function layer(R,name){
 const p=R.map[name];
 C.drawImage(R.image,p[4],p[5],p[2],p[3],p[0],p[1],p[2],p[3])
}
function hinge(x,y,a,u=0,v=0,sx=1,sy=1){
 save(x+u,y+v,a);
 if(sx!==1||sy!==1)C.scale(sx,sy);
 C.translate(-x,-y)
}
function joint(R,key,a,u=0,v=0){
 const p=R.joint[key];hinge(p[0],p[1],a,u,v)
}
function bend(R,key,x,y,angle,u=0,v=0,sx=1,sy=1){
 hinge(x,y,angle,u,v,sx,sy);layer(R,key);restore()
}
// FLY-BY-WIRE • locked landing gear. Engine vector opposes travel even in reverse fire.
function nozzle(x,y,w,l,r,h,power){
 save(x,y,r);
 const wh=w*(.86+.24*power);
 aura(0,21,wh*2.9,h,.47+.33*power);
 path([-wh,0, -wh*.68,l*.48,0,l,wh*.68,l*.48, wh,0],grad(0,0,0,l,milk,h+'be',h+'00'));
 path([-wh*.51,0,-wh*.19,l*.45,0,l*.73,wh*.35,l*.32,wh*.46,0],grad(0,0,0,l*.77,'#ffffff',h+'00'));
 edge(-w*1.28,-w*.55,w*2.56,w*.77,'#263d51','#0a1929',w*.14,w*.21);
 rect(-wh,-w*.06,wh*2,w*.16,milk);restore()
}
function pilotRig(g,id,x,y,size,pose=0,tilt=0){
 const R=plates[id],p=pose?g.p:null,t=p?g.t:g.clock,c=mounts[id].h,m=g.meta.calm?.44:1;
 const face=p?-p.bearing:1,dx=p?p.leanX:0,dy=p?p.leanY:0,
   push=p?p.slip:0,move=p?p.drive:.17,aim=p?sin(p.aim):.24,
   hit=p?ease(g.hit/.32):0,load=p?p.focus:0,
   kick=p?clamp(p.recoil/[.077,.176,.145][id]):0,breath=sin(t*3+id)*m,
   roll=m*(tilt+(p?p.tilt:sin(t*1.56)*.025)),fb=face*dx,
   body=m*(.178*fb-.061*move+.106*push-.188*hit-.092*kick),
   fins=m*(.17+.26*move+.36*push+.13*load+.057*breath),
   engine=clamp(.36+.39*move+.75*push+(p?max(0,g.charge)*.1:0));
 if(!p)y+=breath*12;
 save(x,y,roll);C.scale(face*size/1280,size/1280);C.translate(-560,-640);
 function leg(side,s){
    // Both shins stay tucked, never alternate to form a gait. Deflect according to velocity.
    const thigh=.26+.17*s+.058*breath+fb*.23+dy*.16+.08*hit,
          shin=-.76-.11*s-.27*move-.18*push+.15*dy-.069*breath,
          heel=.078-.16*s-.51*(thigh+shin)+.093*dy;
    joint(R,'thigh'+side,thigh,0,-16-8*move);
    layer(R,'thigh'+side);
    const hingePt=R.joint['shin'+side];hinge(hingePt[0],hingePt[1],shin,0,0,1,.82);
    joint(R,'boot'+side,heel);
    const [ax,ay]=R.joint['boot'+side];
    const theta=atan2(fb*(1.19+2.1*push),1-dy*(.89+.57*push));
    nozzle(ax,ay+65,47,(246+sin(t*25+s)*27*m+move*240+364*push),theta-thigh-shin-heel-roll*face,c,engine);
    layer(R,'boot'+side);restore();layer(R,'shin'+side);restore();restore()
 }
 function arm(side,s){
    const near=s===1,turn=(near?.19:.16)+m*(.157*load-.14*kick-.13*move-.12*push-.127*hit+.043*breath);
    joint(R,'arm'+side,turn);
    layer(R,'arm'+side);
    joint(R,'hand'+side,(near?.32:.15)-aim*.42+.24*load-.115*kick+.052*breath,near?38*kick:0,-22*load);
    layer(R,'hand'+side);
    if(near){
      let [cx,cy]=R.joint.port;
      aura(cx,cy,76+kick*64,c,.53+.35*kick);disk(cx,cy,15+12*kick,milk)
    }restore();restore()
 }
 const upper=()=>joint(R,'chest',body,15*fb+27*hit+26*kick,7*breath-22*push+12*hit);
 upper();layer(R,'pack');
 for(const j of ['l','r']){
    let s=j==='l'?-1:1;
    joint(R,'fin'+j,s*fins,27*s*push,7*breath);
    if(move>.09||push>.1){
       const [u,v]=R.joint['fin'+j];
       nozzle(u+109*s+18,v+78,47,169+301*move+429*push,atan2(fb*1.3,1-dy*.88)-s*fins-body,c,engine)
    }
    layer(R,'fin'+j);restore()
 }arm('l',-1);restore();
 leg('l',1);layer(R,'hip');leg('r',-1);
 upper();layer(R,'chest');
 const [lx,ly]=R.joint.lamp;
 aura(lx,ly,95+18*breath,hit>.08?red:c,.35+.39*hit+.23*engine);
 for(let j of ['l','r']){
    const s=j==='l'?-1:1;
    joint(R,'arm'+j,s*(.043*breath-.08*hit+.18*push+.17*kick+.12*load)*m,0,9*breath+hit*12);
    layer(R,'shield'+j);restore()
 }
 joint(R,'head',-.51*body-.25*aim+.035*sin(t)*m,8*sin(t*.93)*m,5*breath+19*hit*m+17*aim);
 layer(R,'head');
 const [vx,vy]=R.joint.visor;
 const scan=sin(t*2.11+id)*44;
 rect(vx-54,vy-8,106,14,hit>.14?red:c);rect(vx+scan-8,vy-7,19,12,milk);
 aura(vx+scan,vy,92,c,.3+.28*engine);restore();
 arm('r',1);restore();restore();
 if(!p)drawMount(g,id,x+size*.056,y+size*.04,PI-.035+breath*.018,size/312,null)
}
function hero(g){
 const p=g.p,o=podOrigin(g),m=mounts[g.id],z=lift(g),hw=52-z*.64;
 el(p.x,p.y+56,hw,hw*.285,'#0209118a');
 el(p.x,p.y+56,hw*.66,hw*.145,m.h+'55');
 if(g.ion.length>1){
    // High impulse: narrow paired contrails, distinct from the main emitter.
    if(p.slip>.18){
       save(p.x,p.y-z,atan2(p.dy,p.dx),g.meta.calm?p.slip*.46:p.slip);
       for(let j of [-1,1]){
         const b=25*j;
         path([-4,b-6,-55,b-4,-230,b,-44,b+6,-4,b+6],grad(-20,b,-225,b,m.h,m.h+'00'));
         ln(-39,b,-124,b,milk,2.5);disk(-65,b,4,milk)
       }
       restore()
    }
    let last=null;for(const v of g.ion){
       if(last){const k=clamp(1-(g.t-v.time)/.3);
          for(let n of [-1,1]){
             const dx=-p.dy*20*n,dy=p.dx*20*n+26;
             ln(last.x+dx,last.y+dy,v.x+dx,v.y+dy,v.boost?m.h+'93':m.h+'52',k*(v.boost?15:5)+.5);
             if(v.boost)ln(last.x+dx,last.y+dy,v.x+dx,v.y+dy,milk+'c9',k*4+.1)
          }
       }last=v
    }
 }
 if(p.focus>0||p.flare>0)aura(o.x,o.y,90,m.h,.21);
 if(g.flightEvo){
    for(let side of [-1,1]){const a=g.t*1.47+side*PI*.5;
       disk(o.x,o.y,73,null,m.h+'b3',3,a,a+.72);
       disk(o.x+73*cos(a+.72),o.y+73*sin(a+.72),3.6,milk)
    }
 }
 pilotRig(g,g.id,p.x,p.y-z,155,true);
 drawMount(g,g.id,o.x,o.y,p.aim,1,p);
 if(g.hit>0)disk(p.x,p.y,55,null,red+'a1',4,.22+.95*g.hit,1.71+g.hit);
}
// Each kit has its own pivot, moving parts, charge curve and release geometry.
function drawMount(g,id,x,y,a,k,p){
 const m=mounts[id],col=m.h,L=m.barrel,t=p?g.t:g.clock,
  grit=g.meta.calm?.64:1,hot=p&&g.flightEvo,
  f=p?clamp(p.flare/[.057,.1,.089][id]):0,
  kick=p?sin(PI*clamp(p.recoil/[.077,.176,.145][id])):0,
  charge=p?p.focus:.24+.17*sin(t*3),lane=p?p.lane:0;
 save(x,y,a);
 C.scale(k*(p?p.collapse:1),k);
 const steel=grad(0,-16,0,16,'#effbff','#8ca9b7','#415d73','#324454','#182b39');
 const graphite=grad(0,-16,0,16,'#456278','#112736','#101e29','#4f6673');
 const hull=p?(id===0?'#e5eff8':id===1?'#fa6935':'#ffc55b'):
    id===0?grad(0,12,0,-12,'#fffdf1','#d1e0f0','#889bac','#bac8d1'):
    id===1?grad(15,26,50,0,'#ff976b','#dc4232','#7c221c','#d65a37'):
    grad(0,-23,0,24,'#b46422','#ffb83e','#fffccd','#f8ab4e');
 if(!p){
    for(let s of [-1,1]){ln(-17,10*s,22,12*s,'#0b1725',7);ln(-16,11*s,21,13*s,'#667681',3)}
 }
 C.lineJoin='round';
 if(id===0){
   edge(6,-13,46,26,graphite,'#031522',3,6);
   for(let j of [-1,1]){
      const z=j*9,active=z===lane;
      save(0,z);C.translate(active?-13*kick:0,0);
      edge(17,-7,66,14,steel,'#061726',3,3);rect(37,-3.3,44,5.6,'#0e2434');
      rect(48,-1.7,31,3.4,hot?milk:col);
      edge(67,-8,12,16,graphite,'#0c1924',1,3);rect(76,-7,4,14,active&&f?milk:col);
      path([5,j*7,9,-j*4,40,-j*6,52,j*1,43,j*9,21,j*10],hull,'#0c1f31',2);
      for(let i=0;i<3;i++)ln(25+6*i,1,21+6*i,5*j,'#426483',2.6);
      restore()
   }
   edge(9,-4,37,8,'#0a2230',null,1,1);rect(13,-2,27,4,col);
   if(hot)for(let n of [-1,1])ln(12,20*n,41,20*n,col,3)
 }else if(id===1){
   save(-19*kick,0);
   edge(17,-16,75,32,steel,'#0a1522',4,7);edge(48,-11,47,22,graphite,'#091522',2,4);
   rect(52,-6,42,12,'#192535');rect(56,-3,36,6,col);
   for(let s of [-1,1]){
      save(0,s*(3+5*charge+5*kick));C.scale(1,s);
      path([8,3,15,21,37,23,56,11,69,11,70,4],graphite,'#101723',3);
      path([2,14,21,24,43,24,64,9,38,8,29,13,7,7],hull,'#101e27',2);
      ln(21,22,40,22,'#ffc075',2);ln(38,4,63,4,hot?milk:col,4);
      for(let r=0;r<3;r++)ln(28+r*6,15,25+r*6,20,'#511a0c',2.8);
      restore()
   }
   edge(74,-19,18,38,graphite,'#060e1b',2,4);
   rect(77,-14,5,28,hull);rect(89,-12,6,24,charge>.63?milk:col);
   restore();
   if(charge>.04){
      aura(89,0,32+charge*37,col,.79);
      disk(90,0,26-charge*12,null,col,2.7,0,TAU*charge);disk(92,0,12*charge,milk)
   }
 }else{
    edge(12,-6,61,12,graphite,'#101723',3,4);
    for(let s of [-1,1]){
      save(8,0,s*(-.18*charge+.26*kick));C.scale(1,s);
      path([-3,9,6,24,34,29,61,18,77,4,52,5,28,14,15,9],graphite,'#071222',3);
      path([7,16,29,24,63,12,83,1,74,11,54,21,26,31,17,29],hull,'#392d1e',1.6);
      ln(31,17,72,5,milk,3.3);
      if(hot){ln(8,28,29,36,col,3);ln(29,36,50,29,milk,2.3)}
      restore()
    }
    path([11,0,39,-7,86,0,39,7],milk,col,2);
    if(charge>.027){
      for(let s of [-1,1]){let h=s*(38-30*charge);ln(37,h*.4,69,h*.64,col,2);ln(69,h*.64,86,0,milk,3)}
      aura(86,0,43+58*charge,col,grit);disk(86,0,3+9*charge,milk);
      disk(86,0,39-26*charge,null,col,2.6,-PI/2,-PI/2+TAU*charge);
      if(p&&p.lock)ln(94,0,min(1850,hypot(p.lock.x-x,p.lock.y-y)/p.collapse),0,col+'73',1.8)
    }
 }
 disk(10,0,id===1?17:12,graphite,'#0c1821',3);
 disk(10,0,id===1?9:6,null,col,2.6,.42,5.83);
 disk(10,0,3.7,milk);
 if(!p){
    const r=id===1?13:9;
    disk(10,0,r+3,null,'#95abbd',.73,0,PI);
    for(let i=0;i<6;i++){
      const u=10+r*cos(TAU*i/6),v=r*sin(TAU*i/6);disk(u,v,1.03,'#091420');disk(u,v+.32,.63,'#b6c8ce')
    }
    for(let s of [-1,1]){
      ln(22,7*s,37,5*s,'#89acc5',.55);ln(39,4*s,50,4*s,'#435464',.55);
      ln(62,6*s,L-7,3.5*s,col+'bf',.64)
    }
    aura(10,0,18,col,.44);
 }
 // Flash is pinned to the release coordinate, not the recoiling slide.
 if(f>0){
    const fz=[48,92,62][id]*grit*(.46+.54*f),r=[15,31,18][id]*(.14+.86*f);
    save(L,lane,0,ease(f*1.8));aura(0,0,fz*1.4,col,.9);
    path([-6,-4,4,-r,7,-r*.4,fz,-1,11,r*.36,6,r,-6,4],col);
    path([-9,-2,2,-r*.56,6,-5,fz*.82,0,6,6,3,r*.6,-9,3],milk);
    if(id===1)el(14,0,10,43*(1.2-f*.32),null,'#ffeed2',3);
    restore()
 }
 restore()
}
function paintBolt(z){
 let x=z.x,y=z.y,h=z.c;
 if(z.vector===0){
    const dx=cos(z.a),dy=sin(z.a),l=min(z.age*1610,48);
    ln(x,y,x-dx*l,y-dy*l,h+'6e',z.sub?7:13);
    ln(x,y,x-dx*l,y-dy*l,h,z.sub?4:7);
    ln(x,y,x-dx*l*.52,y-dy*l*.52,milk,z.sub?2.5:4.4);
    disk(x,y,z.sub?3.1:5,milk);aura(x,y,24,h,.8)
 }else{
    let ux=x,uy=y,s=z.sub?.61:1;
    for(let i=0;i<z.tail.length;i++){
       let next=z.tail[i];ln(ux,uy,next.x,next.y,h+'90',max(1,22-i*4)*s);ux=next.x;uy=next.y
    }
    save(x,y,z.a);C.scale(s,s);aura(0,0,59,h,.88);
    el(0,0,18,14,h,milk,2);path([-28,-9,12,0,-28,9,-17,0],milk);restore()
 }
}
function fireFX(g){
 for(const v of g.lances){
    const h=v.chain?'#fff3a2':'#ffbd39';
    const f=1-v.t/v.d,k=v.w*(.15+.85*f);
    save(v.x,v.y,v.a,ease(f*1.67));
    // Inner white pulse, two hard edges and a narrow amber falloff.
    ln(0,0,v.length,0,h+'42',k*3.38);
    ln(0,0,v.length,0,h,k*1.95);
    ln(0,0,v.length,0,milk,k*1.03);
    if(!v.chain)for(let z of [-1,1])ln(45,z*(v.w+7),v.length*.93,z*(v.w+7),h+'c5',1.6);
    disk(0,0,k*.56,milk);disk(v.length,0,k*.56,milk);restore()
 }
 for(const v of g.embers){
    let k=v.t/v.d,h=mounts[v.id].h,d=[22,79,28][v.id]*v.v;
    save(v.x,v.y,v.a,(1-k*k)*(g.meta.calm?.47:1));
    if(v.id===1){
       disk(0,0,11+115*k,null,h,9*(1-k)+1.1);
       disk(0,0,15+33*k,'#ffc4827b',milk,5*(1-k)+1);
       for(let n=0;n<6;n++){let a=TAU*n/6;ln(cos(a)*d*k,sin(a)*d*k,cos(a)*d*(.43+k),sin(a)*d*(.43+k),h,4)}
    }
    el(0,0,2+d*.51*(1-k),2+d*.86*(1-k),milk,h,3);
    ln(0,-d*(1.7-k),0,d*(1.7-k),milk,3.4);restore()
 }
}
function chainReadout(g){
 const p=g.p,m=mounts[g.id],col=m.h,burst=g.pullFx;
 if(g.ck>0){
   save(1403,70,0,clamp(g.chainTime*4));
   const f=burst/.56;C.scale(1+.13*f,1+.13*f);
   num('×'+g.ck,0,-10,30,burst>0?milk:col,'right',113);
   tex(burst>0?'引力回收':'连 破',0,21,18,burst>0?green:muted,true,'right',114);
   rect(-97,37,97*g.chainTime/2.85,2,col);restore()
 }
 if(g.flightEvo&&g.t-g.evoTime<2.55){
   const x=g.t-g.evoTime;
   save(955,334,0,min(1,(2.55-x)*2.7,x*7));
   edge(-214,-28,428,56,'#051320ee',col,1.8,11);
   tex('主机觉醒    /    '+m.name,0,0,28,col,true,'center');
   restore()
 }
}
// RAIL • the track shifts by dist world units. Rolling angle therefore equals dist / wheel radius.
// Tread anchors do not ride with the sprung bodies. Each bogie keeps its two crank pins in lockstep.
function ride(dist,index){
 const p=dist-index*82.75;
 return 1.39*sin(p*.056)+.94*sin(p*.027+1.3)-1.86*Math.pow(max(0,cos(p*.079)),10)
}
function coupling(x,y,load){
 save(x,y,load*.022);
 rect(-23,-15,46,38,'#131d2e');rect(-21,9,42,6,'#8093a0');
 ln(-20,-11,20,12,'#3d5364',5);ln(-20,12,20,-11,'#536b75',3);
 for(let i=-2;i<=2;i++)rect(i*4.7-1,-14+abs(i),2.9,29,'#9fb0ae');
 restore()
}
const tyres={};
function wheelSurface(r){
 const key=round(r);
 if(!tyres[key]){
   const tile=newCanvas(116,116),q=tile.getContext('2d');
   q.translate(58,58);
   const band=(n,col)=>{q.fillStyle=col;q.beginPath();q.arc(0,0,n,0,TAU);q.fill()};
   band(54,'#03111c');band(48,'#7f959f');band(42,'#162938');band(36,'#07101a');
   q.fillStyle='#899da4';
   for(let i=0;i<5;i++){q.fillRect(10,-4,31,8);q.rotate(TAU/5)}
   q.fillStyle='#ffc769';q.fillRect(5,-7,38,14);q.fillStyle='#e7f5f9';q.fillRect(43,-10,7,20);
   band(18,'#131f2b');band(10,'#afc2c6');
   tyres[key]=tile
 }
 return tyres[key]
}
function bogie(x,y,r,s,load,offset){
 const a=s/r+offset*.71,z=r*1.16,track=wheelSurface(r);
 save(x,y);C.scale(1,.87);
 rect(-z-r,-r,2*z+2*r,r*1.15,'#13283a');
 rect(-z-3,-r*1.58+load,z*2+6,4,'#526976');
 for(let k of [-1,1]){
   pic(track,z*k,0,r*2.26,r*2.26,a)
 }
 const shift=r*.56*cos(a),rise=r*.56*sin(a);
 ln(-z+shift,rise,z+shift,rise,'#041320',6.7);ln(-z+shift,rise,z+shift,rise,'#c1cdcd',3.6);
 for(let k of [-1,1])disk(z*k+shift,rise,3.8,ochre,dark,1.6);
 ln(-z+shift,rise,-z*.47,-r*1.16+load,'#487082',3.5);
 restore()
}
function locomotive(g,x,y,k,park){
 const R=plates[12],dist=park?0:g.dist,t=park?g.clock:g.t,soft=g.meta.calm?.41:1;
 const hurt=park?0:clamp(g.core.hit/.39),easeIn=park?0:ease(g.s/1.2);
 const sp=soft*easeIn,spring=i=>ride(dist,i)*sp+hurt*sin(hurt*PI)*4;
 save(x,y);C.scale(k,k);
 // Mount positions for this miniature were measured from the orthographic projection.
 el(-4,52,241,27,'#05101ccd');rect(-218,45,448,9,'#122232');
 for(let i=0;i<4;i++){
   let x=[-179,-96,86,169][i];
   for(let s of [-1,1]){
      let a=x+s*22;
      rect(a-4,30,8,22,'#1b2c35');
      rect(a-2,29+spring(i),4,17,'#a8c5c7')
   }
 }
 save(-252,-84.4);C.scale(.4,.4);
 bend(R,'frame',618,211,0,0,-7);
 bend(R,'tail',80,213,0,-2*sin(t*1.77),-7+spring(0)*2.5);
 for(let i=0;i<4;i++){
   const xi=[182,392,843,1051][i],j=3-i,u=spring(j),
       recoil=park?0:-hurt*(i+1)*2.4*soft;
   hinge(xi,220,u*.008*(i%2?-1:1),recoil,-8+u*2.5);
   layer(R,'pod'+i);
   if(i===1||i===2){
     for(let j of [-1,1]){
        let x=xi+41*j;
        save(x,187,(park?t*.6:dist*.039+t*1.73)*j);
        disk(0,0,32,'#0d2432','#abb4b8',4);
        for(let b=0;b<5;b++){C.rotate(TAU/5);path([3,-3,17,-22,28,-9,11,3],'#88a9b8')}
        disk(0,0,8,'#e5fcfa');restore()
     }
   }else{
     // Wave of shutters on the cooling packs.
     for(let n=0;n<6;n++)rect(xi-13+n*11.65,166,5,19+23*sin(.5*t+n*.27)**2,'#405365bd')
   }
   restore()
 }
 let flex=spring(-.6);
 bend(R,'nose',1078,258,.009*flex,-hurt*13,-10+flex*2.3);
 let lift=spring(2);
 hinge(618,221,.0047*lift,-4*hurt,-5+lift*2.5);
 layer(R,'heart');
 let fire=0;
 if(!park&&g.core.shot>.33&&g.lines.some(l=>l.x===960&&l.y===597))fire=clamp((g.core.shot-.33)/.13);
 bend(R,'lamp',618,172,0,0,-4+sin(t*3.8)*6+fire*13);
 save(618,148);C.scale(1,.81);C.rotate(t*1.9);
 for(let i=0;i<3;i++){C.rotate(TAU/3);disk(0,0,73,null,milk,6,0,.68);disk(0,0,81,null,ice,4,.5,1.31)}
 restore();restore();restore();
 for(let i=0;i<4;i++){
   const x=[-179,-96,86,169][i];
   bogie(x,51,16,dist,spring(3-i),i);
   const h=spring(3-i);
   rect(x-33,40+h,66,3,'#1d3444');rect(x-28,39+h,56,2,'#63c8d6')
 }
 // A pinned bell crank straddles the two cars, not a cosmetic whole-train wobble.
 for(let j of [-1,1]){
   const px=-5+135*j,shift=spring(j>0?0:2);
   save(px,0);rect(-4,-27+shift,8,62,'#102432');rect(-2,-16-shift,4,37,'#809dad');
   disk(0,16-shift,4.3,ochre,dark,1.8);restore()
 }
 restore()
}

// HUSKS • leg clocks advance with actual distance, not render rate. Timers are the same as attack logic.
const treadState=new WeakMap();
function crawl(e){
 let r=treadState.get(e);
 if(!r){r={x:e.x,y:e.y,p:e.spin};treadState.set(e,r)}
 if(r.x!==e.x||r.y!==e.y){
   let d=hypot(r.x-e.x,r.y-e.y);r.p+=(min(d,58)*TAU/[42,54,48,70,64][e.type]);
   r.x=e.x;r.y=e.y
 }
 return r.p
}
// Sample the gait of uninjured, plain walkers at native atlas quality. Hurt, frozen,
 // striking and airborne silhouettes retain frame-exact deformation.
 const legs=new Map();
 function skitter(g,e,d,angle){
   const q=crawl(e);
   if(!(e.type===0||e.type===1||e.type===3)||e.ice>0||e.flash>0||e.contact>.88)
      return paintHusk(g,e,d,angle,q);
   const n=32,i=((round(q*n/(TAU*2))%n)+n)%n,key=128*e.type+64*Number(g.meta.calm)+i;
   let tile=legs.get(key);
   if(!tile){
      tile=newCanvas(136,136);const origin=C;
      try{C=tile.getContext('2d');paintHusk(g,{...e,x:68,y:68},118,0,i*(TAU*2)/n)}
      finally{C=origin}
      legs.set(key,tile)
   }
   const w=d*136/118;pic(tile,e.x,e.y,w,w,angle)
 }
 function paintHusk(g,e,d,angle,q){
 const k=e.type,R=plates[k+3],iceLock=e.ice>0,
   amp=(g.meta.calm?.55:1)*(iceLock?.34:1),p=e.age*3.7+e.spin,
   shot=k===2?ease((.53-e.act)/.53):0,bolt=k===2?ease((e.act-2.45)/.24):0,
   latch=k===4?ease((.62-e.act)/.62):0,dive=k===4&&e.lunge>0?ease(e.lunge/.36):0,
   punch=ease((e.contact-.88)/.28),impact=clamp(e.flash/.084),
   l=.038*impact+.12*dive-.12*latch-.084*bolt+.087*punch;
 if(dive>0&&e.ax!==undefined)angle=atan2(e.ay,e.ax)-PI/2;
 save(e.x,e.y,angle);
 C.scale(d/190,d/190);C.translate(-95,-95);
 for(let z=-1;z<=1;z+=2){
   const j=z===-1?'l':'r',gait=z*sin(q);
   for(let i=0;i<(k<2?2:3);i++){
      const shift=z*(i%2?-gait:gait)*amp;
      bend(R,j+i,95+z*22,103-17*i,(shift*.287+z*(latch*.4-.37*dive)),0,shift*6*z)
   }
   const jawSpread=amp*(.16*sin(q*.5)+.077-.48*punch+.34*shot-.31*bolt-.25*dive);
   bend(R,j+'jaw',95+z*17,117,-z*jawSpread,0,punch*9);
 }
 // Hull compresses at the start of a rush; persistent point of contact is the sim centre.
 hinge(95,101,amp*.065*sin(q),0,amp*(1.96*sin(q*2)-impact*7+7*dive),1-l*.49,1+l);
 layer(R,'heart');
 for(let z=-1;z<=1;z+=2){
   const j=z===-1?'l':'r';
   if(k!==0&&k!==2){
     const h=k===1?.18*sin(q):k===3?.15*z*sin(q)-.35*punch:.16*sin(p)+.41*latch-.26*dive;
     bend(R,j+'armor',95+z*31,97,z*h*amp,0,k===3?z*12*amp*cos(q):0)
   }
   if(k===2||k===4){
     const flap=k===2?.2*sin(p*2.1)+.5*shot-.33*bolt:.29*sin(p*2.67)-.51*latch+.75*dive;
     bend(R,j+'wing',95+z*18,83,z*flap*amp,0,-8*bolt)
   }
 }
 layer(R,'pads');
 if(k===2||k===4){
   const close=max(shot,latch),color=iceLock?sky:close>0?red:k===2?purple:ice;
   if(close>0)disk(95,91,29+9*close,null,color,7,-PI/2,-PI/2+TAU*close);
   disk(95,90,6+11*close+6*bolt,milk)
 }
 restore();restore()
}
// WARDENS • separate striking arcs, shutters and post-release recoil for each region.
const recoilState=new WeakMap();
function warden(g,e,d,angle){
 const R=plates[3+e.type],w=R.size[0],j=e.type-5,X=w/2,Y=w/2+35,
   amp=(g.meta.calm?.54:1)*(e.ice>0?.67:1),a=e.age,t=a*[2.95,2.16,2.52][j],breath=sin(t),
   pre=ease(1-e.act/.76),impact=clamp(e.flash/.084),frenzy=e.hp/e.max<.39?1:0,
   color=e.ice>0?sky:[coral,purple,'#ff528f'][j];
 let history=recoilState.get(e);
 if(!history){history={seq:e.phase,release:-1};recoilState.set(e,history)}
 if(history.seq!==e.phase){history.seq=e.phase;history.release=a}
 const kick=1-ease((a-history.release)/.37),spasm=sin(clamp((a-history.release)/.34)*PI),reach=(pre-.86*kick)*amp;
 save(e.x,e.y-6+4*amp*breath,angle);C.scale(d/w,d/w);C.translate(-X,-Y+19);
 if(j===1){
   const open=1+.065*breath-.27*reach;
   // The two orbital shutters close around the centre before the field expands.
   bend(R,'ring',X,265,-t*.42+1.01*pre,0,33+reach*29,open,open)
 }
 for(let side=-1;side<=1;side+=2){
   const k=side>0?'r':'l',beat=sin(1.52*t+side*1.11);
   bend(R,k+'legs',X+side*58,Y,side*(.144*beat-.16*reach)*amp,0,beat*10);
   if(j===0)bend(R,k+'spines',X+side*94,Y,side*(.23*beat+.54*reach+.09)*amp,0,12*breath-24*reach);
   if(j===2){
     // Four independently staggered vanes shear open into a broad fan on each side.
     for(let i=3;i>=0;i--){
       const spread=i/3-.5,flap=sin(t+side*.32+i*.43);
       bend(R,k+i,X+side*74,Y-75,side*amp*(spread*(.32+.41*pre+.21*frenzy)+.19*flap-.44*kick),side*(22*pre-11*impact),-7*i)
     }
   }
   const upper=amp*side*([-.162,-.06,.12][j]+beat*.144-reach*[.44,.28,.23][j]-.13*impact);
   hinge(X+side*88,Y,upper,0,beat*11+21*spasm-14*pre);
   const kn=180-(j>0?13:0);
   bend(R,k+'finger',X+side*kn,Y+82,side*amp*(.19*sin(t*1.37+side)+.29*pre-.49*spasm+.043*frenzy));
   layer(R,k+'arm');restore();
   if(j!==1)bend(R,k+'armor',X+side*73,Y,side*amp*(.087*breath+.35*reach),0,-11*pre);
   if(j!==0)bend(R,k+'wing',X+side*61,Y-17,side*amp*(.171*breath+.284*reach+(j===1?.23:.03)),0,-12*kick);
   bend(R,k+'jaw',X+side*49,Y+46,-side*amp*(.18*beat+.37*reach),0,spasm*16)
 }
 bend(R,'heart',X,Y,-.064*breath,0,-10*impact+5*kick,1-.065*pre,1+.085*kick);
 layer(R,'pads');
 // These indicators use the same e.act countdown as the original patterns; they are not additional attacks.
 const r=48-13*pre+18*kick;
 if(pre>0||kick>0){
   disk(X,Y-17,r+12,null,red+'bd',6,-PI/2,-PI/2+TAU*(kick>0?1:pre));
   aura(X,Y-17,r*2.4,color,.32*pre+.69*kick)
 }
 for(let i=0;i<4;i++){
   const arc=i*PI/2+t*.77;
   disk(X,Y-17,r,null,color,4,arc-.27,arc+.27)
 }
 restore()
}
function corona(g,e,size){
 const R=plates[11],c=g.crown,m=(g.meta.calm?.49:1)*(e.ice>0?.69:1),t=e.age,
   turn=c.phase===2?1:0,danger=c.gate?ease(1-c.gate.left/c.gate.d):0,
   charge=c.fan?ease((c.fan.t-.54*c.fan.i)/.57):0,
   opening=c.weak>0?ease(c.weak/.25):0,impact=clamp(e.flash/.084);
 save(0,-3);C.scale(size/718,size/718);C.translate(-359,-359);
 const hum=sin(t*2.5),ring=1+.08*opening-.13*danger+.045*hum;
 bend(R,'ring',359,396,-t*(.18+.16*turn)-danger*.7,0,-8,ring,ring);
 layer(R,'base');
 for(let i=0;i<7;i++){
   const a=(i-3)*PI/6,rise=sin(t*3.77-i*.64),
         l=(rise*14+charge*35+danger*24-opening*38+11*turn)*m;
   bend(R,'peak'+i,359,396,((i-3)*.042*danger+.063*rise)*m,l*sin(a),-l*cos(a))
 }
 for(let z=-1;z<=1;z+=2){
   const j=z<0?'l':'r';
   for(let i=2;i>=0;i--){
     const f=sin(t*(3.76+turn*.71)+i*1.1+z*.49);
     const stroke=ampCrown(f,i);
     bend(R,j+i,359+z*74,400,-z*stroke,z*(7*turn+17*opening+16*impact),7*f*m)
   }
   bend(R,'jaw'+j,359+z*43,447,-z*m*(.145*hum-.22*danger+.41*opening),0,12*charge);
   bend(R,'brow'+j,359+z*58,339,z*m*(.19*hum+.39*charge+.46*opening),10*z*opening,-17*opening)
 }
 function ampCrown(f,i){return m*(f*.119+(i+1)*.046*turn+.46*opening+.24*charge-.28*danger)}
 bend(R,'spear',359,308,.055*hum,0,14*hum*m+34*opening-41*danger);
 const bloom=1+.16*charge+.14*opening-.28*danger;
 bend(R,'lens',359,390,-t*.31-danger*.78,0,-7*impact,bloom,bloom);
 restore()
}
