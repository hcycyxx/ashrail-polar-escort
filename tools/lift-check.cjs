/* Isolated fixtures against the actual bundled rules. No test code ships in the game. */
'use strict';
const {Game}=require('../build/sim.cjs'),assert=require('node:assert/strict');
function start(id,calm=false){
 const g=new Game({pilot:id,calm});g.start(55078);g.q=1;g.do('car2');
 assert.equal(g.mode,'play');g.core.shot=1e6;return g
}
function f(g,x,y=0,r=21){const e=g.foe(0,0,g.p.x+x,g.p.y+y);e.r=r;e.hp=e.max=40000;return e}
function step(g,shoot=true){
 g.t=++g.count/60;g.walk();g.trail();if(shoot)g.attacks();g.effects()
}
const near=(a,b)=>assert(Math.abs(a-b)<1e-6,a+' not '+b);
function snap(g){
 const p=g.p,fx=p.flash,L=[83,95,86][g.id]*p.collapse,o=[p.x,p.y-(9+5*Math.sin(g.t*4.75)+4*Math.cos(g.t*2.1)+p.drive*6+p.slip*9)+6];
 near(fx.x,o[0]+L*Math.cos(p.aim)-p.lane*Math.sin(p.aim));near(fx.y,o[1]+L*Math.sin(p.aim)+p.lane*Math.cos(p.aim));
 const main=g.id===2?g.lances.find(z=>!z.chain&&z.t===0):g.shots.find(z=>z.spawn===g.count);
 assert(main);near(main.x,fx.x);near(main.y,fx.y);near(main.a,p.aim)
}
const fired=[];
for(let id=0;id<3;id++){
 for(const side of [-1,1])for(const range of [32,319,[1438,1378,1538][id]]){
   const g=start(id),e=f(g,range*side);
   for(let i=0;i<27&&!g.p.emit;i++)step(g);
   assert.equal(g.p.emit,1);assert.equal(g.p.bearing,side);snap(g);
   const t=g.t;for(let i=0;i<83;i++)step(g,false);assert(e.hp<e.max);
   fired.push([id,range,side,+t.toFixed(4)])
 }
 const q=start(id);f(q,[1441,1381,1541][id]);for(let i=0;i<70;i++)step(q);assert.equal(q.p.emit,0)
}
const white=start(0);white.flightEvo=true;
const cluster=[360,500,655].map(x=>f(white,x));
const lanes=[];
for(let i=0;i<85;i++){
 const a=white.p.emit;step(white,white.p.emit<4);if(a!==white.p.emit){snap(white);lanes.push(white.p.lane)}
}
assert.deepEqual(lanes,[9,-9,9,-9]);const pierced=cluster.map(e=>+(e.max-e.hp).toFixed(2));assert(pierced.every(v=>v>0),String(pierced));
const red=start(1);red.flightEvo=true;const core=f(red,360),close=f(red,360,129),distant=f(red,370,241);
let queued=false,last=0,after=0;
for(let i=0;i<83;i++){
 step(red,red.p.emit===0);
 if(!queued&&red.zones.length){queued=true;last=red.count;assert(close.hp<close.max);after=close.hp}
 if(queued&&!red.zones.length)break
}
assert(after>close.hp);assert(14<=red.count-last&&red.count-last<=15);assert.equal(distant.hp,distant.max);
const beamY=6-(9+5*Math.sin(13/60*4.75)+4*Math.cos(13/60*2.1));
const gold=start(2),a=f(gold,320,beamY),b=f(gold,1870,beamY),c=f(gold,2050,beamY);
for(let i=0;i<24&&!gold.p.emit;i++){step(gold)}
assert(a.hp<a.max&&b.hp<b.max);assert.equal(c.hp,c.max);assert.equal(gold.lances[0].length,1850);
const charge=start(2);charge.flightEvo=true;f(charge,380);const oblique=f(charge,564,160);
for(let i=0;i<24&&!charge.p.emit;i++)step(charge);
assert(oblique.hp<oblique.max);assert(charge.lances.some(x=>x.chain));
const q=start(1);
for(let i=0;i<12;i++){const z=f(q,550+i*3);q.hurt(z,1e6)}
assert.equal(q.ck,12);assert.equal(q.runTech.sweeps,1);assert(q.loots.every(x=>x.pull));
for(let i=0;i<180;i++)step(q,false);assert.equal(q.ck,0);
let identical=0;
for(let id=0;id<3;id++)for(let motion=0;motion<2;motion++){
 let results=[];
 for(let calm of [false,true]){
    const g=new Game({pilot:id,calm});g.start(55078);g.q=1;g.do('car2');let rows=[];
    for(let j=0;j<60*42;j++){
       if(motion){let w=['d','s','a','w'][Math.floor(j/81)%4];g.keys={[w]:true}}
       g.tick();
       if(j%60===0||g.mode==='draft')rows.push([g.count,g.p.x,g.p.y,g.p.hp,g.core.hp,g.p.emit,g.kills,g.stats.damage.main,g.xp,g.level,g.mode==='draft'?g.cards.map(c=>c.key):null]);
       if(g.mode==='draft'){assert(g.t>=4.35);g.choose(0)}
    }
    assert(g.flightEvo);results.push(rows)
 }
 assert.deepEqual(results[0],results[1]);identical++;
}
console.log(JSON.stringify({fired,lanes,pierced,aftershockTicks:red.count-last,beamLimited:c.hp===c.max,refraction:oblique.hp<oblique.max,identicalCalmPaths:identical}));
