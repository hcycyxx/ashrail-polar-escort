// A short early-game comparison through the public engine and input surface.
'use strict';
const A=require(process.argv[2]||'../build/sim.cjs');
const {auto}=require('./pilot.cjs');
for(let id=0;id<3;id++)for(let style=0;style<=1;style++){
 let g=new A.Game({pilot:id});g.start(55078);
 let report={id,style,idle:style===0,levels:[],hist:[],shots:[],max:0};let at=1;
 for(let j=0;j<12000&&g.t<95&&g.mode!=='ended';j++){
  if(g.mode==='station'&&g.q>.22)g.do('car2');
  if(g.mode==='draft'){report.levels.push([+g.t.toFixed(2),g.level]);g.choose(auto(g,2,true).i)}
  if(g.mode==='junction')break;
  if(g.mode==='play'&&style&&g.count%6===0){
   const b=auto(g,2,true);g.stick=b;if(b.dash)g.dash();if(b.emp)g.burst()
  }
  let old=g.p.thrust;
  g.tick();
  function mark(k,v){if(!(k in report)&&v)report[k]=+g.t.toFixed(3)}
  if(g.p.thrust>old&&report.shots.length<8)report.shots.push(+g.t.toFixed(3));
  mark('attack',g.stats.damage.main);mark('kill',g.kills);mark('xp',g.xp);mark('evo',g.flightEvo);mark('sweep',g.runTech.sweeps);
  if(g.en.length>report.max)report.max=g.en.length;
  if(g.t>=at){report.hist.push([at,g.en.length,g.kills,g.level,Math.ceil(g.p.hp),Math.ceil(g.core.hp)]);at=at===1?5:at+5}
 }
 report.stop=+g.t.toFixed(2);report.mode=g.mode;report.main=Math.round(g.stats.damage.main);
 console.log(JSON.stringify(report))
}
