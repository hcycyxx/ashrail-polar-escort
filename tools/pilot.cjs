// Automated play harness: external steering / input choices only. No state cheats.
function bot(g,style=0){
 let p=g.p;
 if(g.mode==='draft'){
   const wants=[
    'bloom sync halo swarm polar arc flare leech shot chain orbit amp wing crit nova rate haste ward frost armor zone warp boots range',
    'halo swarm bloom flare king leech orbit nova amp shot wing rate crit frost ward armor haste boots range',
    'arc polar bloom king leech chain frost amp haste crit shot rate wing nova range ward armor orbit boots',
    'bloom leech warp sync halo arc flare swarm polar ward orbit chain wing nova frost boots rate shot haste amp'
   ][style];
   const bias=c=>{let v=wants.split(' ').indexOf(c.key);if(c.key==='ward'&&g.core.hp<250)return -5;if(c.key==='armor'&&g.p.hp<60)return -4;return v<0?99:v};
   let i=g.cards.map((c,i)=>[bias(c),i]).sort((a,b)=>a[0]-b[0])[0][1];
   return {i}
 }
 if(g.mode!=='play')return {};
 const n=g.t*(style==1?1.03:.866),w=g.meta.pilot===1?290:367;
 let x=960+w*Math.cos(n)*(.89+Math.sin(g.t*.397)*.22),y=596+184*Math.sin(n+.215);
 if(g.victory>0){x=950;y=606}
 let dp=0,foe=0;
 for(let e of g.en){
    if(e.hp<=0)continue;
    let dx=p.x-e.x,dy=p.y-e.y,d=Math.hypot(dx,dy),z=e.r+96-d;
    if(z>0){
       dp+=e.type>=5?3:1;x+=z*.58*dx/d;y+=z*.58*dy/d
    }
    if(d<480)foe++
 }
 for(let e of g.zones)if(e.harm&&e.t>.3){let dx=p.x-e.x,dy=p.y-e.y,d=Math.hypot(dx,dy);if(d<e.r+54){x+=269*dx/(d||1);y+=269*dy/(d||1);dp+=2}}
 const dash=dp>=3&&p.cd<0&&p.iv<=0,emp=g.power()&&(foe>6||g.boss||dp>1);
 return {dx:x-p.x,dy:y-p.y,dash,emp}
}
function steer(g,n=0){
 const u=bot(g,n);
 if(g.mode==='draft'){g.choose(u.i);return}
 if(g.mode!=='play')return;
 g.stick=u;
 if(u.dash)g.dash();if(u.emp)g.burst()
}
function auto(g,style=0,hunt=true){
 let u=bot(g,style);
 if(g.mode!=='play')return u;
 if(hunt&&g.relay){
    const dx=g.relay.x-g.p.x,dy=g.relay.y-g.p.y;
    if(Math.hypot(dx,dy)>35){u.dx=dx;u.dy=dy}else{u.dx=0;u.dy=0}
    u.dash=false
 }
 if(g.stage===3){
    let a=g.crown.gate;
    if(a){
      let d=a.mid-g.p[a.axis];u['d'+a.axis]=Math.abs(d)>32?d:0;
      let k='d'+(a.axis==='x'?'y':'x');u[k]=Math.sign(u[k])*Math.min(96,Math.abs(u[k]));
      u.emp=u.dash=false
    }
 }
 return u
}

if(typeof module!=='undefined')module.exports={bot,steer,auto}
