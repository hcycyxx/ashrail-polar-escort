// Component contracts, numerical edge checks and idempotent stage transitions.
// Unlike the browser tests this file uses isolated state fixtures.
'use strict';
const A=require('../build/sim.cjs');
const assert=require('node:assert/strict');
function start(id=0,mode=0){
 const g=new A.Game({pilot:id,mode});g.start(4321);return g
}
function steps(g,n){for(let j=0;j<n;j++)g.tick()}
function select(g,m){
 assert.equal(g.mode,'station');g.do('car1');assert.equal(g.cars.length,g.stage);
 const before=[g.count,g.t,g.s,g.en.length,g.p.hp];steps(g,180);
 assert.deepEqual([g.count,g.t,g.s,g.en.length,g.p.hp],before);
 g.do('car'+m);g.do('car'+m);
 assert.equal(g.cars.length,g.stage+1);
 if(g.stage){
   assert.equal(g.mode,'draft');assert(g.major);assert.equal(g.q,0);
   g.do('c0');assert.equal(g.mode,'draft');
   steps(g,18);g.do('c0')
 }
 assert.equal(g.mode,'play')
}
let tested=0;
for(let run=0;run<81;run++){
 const g=start(run%3,run%2);
 const expected=[0,0,0];
 for(let i=0;i<4;i++){
   const n=Math.floor(run/3**i)%3;
   select(g,n);expected[n]++;
   assert.deepEqual(g.inventory,expected);
   assert.equal(g.core.max,430+expected[2]*120);
   assert.equal(g.zone(),212+65*expected[2]+g.boost.zone*62);
   g.do('pause');steps(g,30);g.do('resume');
   g.do('car0');assert.equal(g.cars.length,i+1);
   if(i<3){
       g.aid=1;g.won=i+1;g.advance();assert.equal(g.mode,'junction');steps(g,14);
       g.do('route1');g.do('route1');
       assert.equal(g.stage,i+1);assert.equal(g.mode,'station');
       assert.deepEqual([g.p.x,g.p.y,g.cam.x,g.cam.y],[942,498,942,538])
   }
   tested++;
 }
 g.start(4321);assert.deepEqual(g.inventory,[0,0,0]);assert.equal(g.core.max,430);
 assert.equal(g.cars.length,0);assert.equal(g.mode,'station')
}
const turret=start();select(turret,0);
turret.p.x=3900;turret.p.y=2000;turret.core.shot=90;
const target=turret.foe(3,0,1090,410);target.hp=150;target.max=150;target.kind=.77;
steps(turret,26);assert(turret.runTech.hits===1&&target.hp<=128&&turret.stats.damage.ark>=22);
const heal=start();select(heal,1);heal.p.hp=40;heal.core.hp=250;heal.p.x=3070;heal.p.y=1640;
heal.cars[0].cd=.01;heal.tick();assert.equal(heal.core.hp,258);assert.equal(heal.p.hp,44);
heal.tick();assert.equal(heal.runTech.repairs,12);
const shield=start();select(shield,2);shield.p.x=960+250;shield.p.y=617;assert(shield.isDock()&&shield.core.hp===550);
shield.p.x=1300;shield.do('recall');assert.equal(shield.recallCD,8);
shield.p.x=1300;shield.do('recall');assert.equal(shield.runTech.recalls,1);
shield.do('pause');steps(shield,540);assert.equal(shield.recallCD,8);shield.do('resume');
shield.p.x=4100;shield.p.y=-1199;for(let i=0;i<482;i++){if(shield.mode==='draft')shield.choose(0);shield.tick()}assert.equal(shield.recallCD,0);
shield.do('recall');assert.equal(shield.runTech.recalls,2);assert.equal(shield.p.x,942);
const cache=start();select(cache,0);
cache.p.x=cache.depots[0].x;cache.p.y=cache.depots[0].y;cache.tick();assert.equal(cache.runTech.depots,1);
assert.equal(cache.again,3);steps(cache,21);cache.do('c0');steps(cache,21);assert.equal(cache.again,3);
console.log(JSON.stringify({combinations:81,stationChecks:tested,remoteCarDamage:turret.stats.damage.ark,repairs:heal.runTech.repairs,shieldMax:shield.core.max,recalls:shield.runTech.recalls,cacheClaims:cache.runTech.depots}));
