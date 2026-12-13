// Non-rendered 60 Hz campaign sweep; only input, never adjust player or enemy stats mid-run.
'use strict';
const ASH=require('../build/sim.cjs');
const {bot,auto}=require('./pilot.cjs');
const assert=require('node:assert/strict');
let stats=[];
for(let i=0;i<23;i++){
 const g=new ASH.Game({pilot:i%3,mode:i>=16?1:0});
 g.start(55071+i);let log=[];
 let route=i<5?'00':i<8?'10':i<11?'01':'11';
 if(i===0)route='11';
 let r=0;
 for(let j=0;j<36000;j++){
   if(g.mode==='ended')break;
   if(g.mode==='station'&&g.q>.22){g.do('car'+(i+g.stage)%3);g.do('car1');assert.equal(g.cars.length,g.stage+1);continue}
   if(g.mode==='draft')g.choose(bot(g,i%4).i);
   if(g.mode==='junction'&&g.q>.20){log.push([g.stage,g.kills,g.stats.deflect]);g.pickRoute(g.stage===2?Number(i!==5):+route[g.stage]);continue}
   if(g.mode==='play'){
    if(++r%7===1||g.stick===null){
      let u=auto(g,i%4,i!==3&&i!==14);g.stick=u;
      if(u.emp)g.burst();
      if(u.dash)g.dash()
    }
   }
   g.tick();
 }
 if(!Number.isFinite(g.p.hp+g.core.hp+g.kills+g.earn+Object.values(g.stats.damage).reduce((a,b)=>a+b,0))) throw new Error('numbers failed for '+i+' '+g.mode);
 assert.equal(g.mode,'ended','stalled '+i);
 assert.equal(g.meta.runs,1);assert.equal(g.meta.wins,+g.win);assert.equal(g.meta.parries,g.stats.deflect);
 assert.equal(g.meta.rescues,(g.aid&1)+(g.aid>>1));
 assert.equal(g.trophies,g.meta.rescues*18);assert.equal(g.meta.crowns,Number(g.won===4));
 if(g.win){
   const expected=i===14?0:+route[0]+2*(+route[1]);
   assert.equal(g.aid,expected,'mission mismatch in '+i);
   assert.equal(g.won,!expected||i===5?3:4,'wrong finish in '+i);
   if(g.won===4)assert(g.crown.passed>=2,'no gates');
   if(i===5)assert.equal(g.stage,2);
 } else assert(['机体损毁','列车失守'].includes(g.result));
 for(let v of Object.values(g.stats.damage))assert.ok(v>=0&&Number.isFinite(v));
 stats.push({i,route,cars:g.inventory,tech:g.runTech,decision:i===5?'cash out':i===14?'skip rescues':'continue',id:g.id,hard:g.hard,aid:g.aid,won:g.won,time:+g.t.toFixed(2),kills:g.kills,parries:g.stats.deflect,core:Math.ceil(g.core.hp),hp:Math.ceil(g.p.hp),gate:g.crown?.passed,seed:g.seed,result:g.result});
 console.log(JSON.stringify(stats.at(-1)))
}

assert(stats.some(r=>r.route==='00'&&r.won===3));
assert(stats.some(r=>r.won===4&&r.hard===1));
assert(stats.some(r=>r.won===4&&r.aid===1));
assert(stats.some(r=>r.won===4&&r.aid===2));
assert(stats.some(r=>r.won===4&&r.aid===3));
assert(stats.some(r=>r.kills>1200&&r.parries>=3));
console.log("campaigns",stats.length,"arrivals",stats.filter(r=>r.result==='抵达').length,"crown",stats.filter(r=>r.won===4).length,"loss",stats.filter(r=>r.won<3).length);
