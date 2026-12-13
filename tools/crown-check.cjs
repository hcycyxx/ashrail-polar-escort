// Boundary fixtures for the optional stage; these are not the end-to-end play run.
// Run after python3 tools/build.py, from any directory, with Node 18+.
'use strict';
const {Game}=require('../build/sim.cjs');
const assert=require('node:assert/strict');
const pass=[];
function test(name,fn){fn();pass.push(name);console.log('✓',name)}
function reach(g){
  for(let n=0;n<4;n++){
    g.q=.5;g.do('car1');assert.equal(g.mode,n?'draft':'play');
    if(n){g.cards=[{key:'rate',name:'test',h:'#ff9999'}];g.choose(0)}
    if(n<3){g.aid=1;g.won=n+1;g.set('junction');g.q=.5;g.pickRoute(1)}
  }
}
function atStation(pilot=0,hard=0){
  const g=new Game({pilot,mode:hard,token:77,wins:2,best:1517,lab:[1,0,0,1],medals:47});
  g.start(55078);reach(g);assert.equal(g.stage,3);
  g.p.iv=0;g.p.x=1200;g.p.y=580;g.support[1]=10;g.t=0;
  return g
}
function atGate(){
  const g=atStation();
  g.s=4;g.tick();assert.ok(g.crown.gate);
  g.crown.gate.left=1/120;
  return g
}
function facingBoss(){
  const g=atStation();g.s=g.span();g.tick();assert.equal(g.boss.type,8);
  return g
}
test('Old v1.0 save retains progress; new counters default to zero',()=>{
  const g=atStation();
  assert.deepEqual([g.meta.token,g.meta.wins,g.meta.best,g.meta.medals,g.meta.crowns,g.meta.rescues,g.meta.parries],[77,2,1517,47,0,0,0]);
  assert.deepEqual(g.meta.lab,[1,0,0,1])
});
test('Training pass at boundary gives exactly one repair and charge event',()=>{
  let g=atGate(),a=g.crown.gate;
  g.p.y=a.mid-a.r;g.fuel=26;g.core.hp=380;
  g.tick();assert.equal(g.crown.echo.result,'pass');assert.equal(g.crown.passed,1);
  assert.equal(g.core.hp,392);assert.ok(g.fuel>43&&g.fuel<45);
  for(let i=0;i<10;i++)g.tick();assert.equal(g.crown.passed,1);assert.equal(g.core.hp,392)
});
test('A missed gate hurts the pilot once, never the train',()=>{
  const g=atGate(),hp=g.p.hp,car=g.core.hp;
  g.p.x=68;g.p.y=245;g.tick();assert.equal(g.crown.echo.result,'hit');
  assert.equal(g.p.hp,hp-15);assert.equal(g.core.hp,car);
  g.tick();assert.equal(g.p.hp,hp-15)
});
test('Dashing protects a miss; no free breach or train repair',()=>{
  const g=atGate(),hp=g.p.hp;
  g.p.x=70;g.p.y=245;g.p.dx=1;g.p.dy=0;g.core.hp=221;g.dash();g.tick();
  assert.equal(g.crown.echo.result,'dodge');assert.equal(g.crown.passed,0);
  assert.equal(g.crown.weak,0);assert.equal(g.p.hp,hp);assert.equal(g.core.hp,221)
});
test('Emp cancels a telegraphed gate and clears projectiles, only when fully charged',()=>{
  const g=atGate();g.crown.fan={i:0,n:2};g.fuel=99;g.burst();assert.ok(g.crown.gate);
  g.hostile(g.p,0);g.fuel=100;g.burst();assert.equal(g.crown.cut,1);
  assert.equal(g.crown.gate,null);assert.equal(g.crown.fan,null);assert.equal(g.bad.length,0);
  assert.equal(g.crown.echo.result,'off');assert.equal(g.crown.weak,0);g.tick();
  assert.equal(g.crown.cut,1)
});
test('Timer and aim freeze in pause, resume without clock jump',()=>{
  const g=atGate(),prior=JSON.stringify(g.crown);
  g.do('pause');for(let i=0;i<360;i++)g.tick();assert.equal(JSON.stringify(g.crown),prior);
  g.do('resume');g.tick();assert.equal(g.crown.gate,null)
});
test('Odd/even paths alternate and always leave a traversable route for all three mechs',()=>{
  for(let i=0;i<3;i++)for(let hard=0;hard<=1;hard++)for(let axis=0;axis<2;axis++){
    for(let edge of [-1,0,1]){
      const g=atStation(i,hard);
      g.p.y=617+1850*edge;g.p.x=960+3200*edge;
      g.s=axis?13.4:4;g.crown.events=axis;g.tick();
      let a=g.crown.gate,delta=a.mid-g.p[a.axis];
      assert.equal(a.axis,axis?'x':'y');assert.ok(Math.abs(delta)<278*(a.d-.4));
      assert.ok(a.mid>=-2240&&a.mid<=4160);
      if(!axis)assert.ok(a.mid>=-1233&&a.mid<=2467)
    }
  }
});
test('72 slow-reaction paths: all pilots, both difficulties, both boss phases and axes, three start points',()=>{
  let trials=0;
  for(const pilot of [0,1,2])for(const hard of [0,1])for(const phase of [1,2]){
    for(const a of ['x','y'])for(const start of [-1,0,1]){
      const g=atStation(pilot,hard);g.s=g.span()+.1;g.tick();
      const e=g.boss;
      e.hp=e.max*(phase===2?.47:1);
      e.age=1.66;g.crown.bossNo=+(a==='x');
      g.p.x=960+3200*start;g.p.y=617+1850*start;g.tick();
      const gate=g.crown.gate,mid=gate.mid;
      assert.equal(gate.axis,a);assert.equal(gate.r,phase===1?105:88);
      for(let i=0;i<24;i++){g.tick();assert.equal(g.crown.gate.mid,mid)}
      for(let i=0;i<120&&g.crown.gate;i++){
        const d=mid-g.p[a],v=Math.abs(d)>7?Math.sign(d):0;
        g.stick={dx:a==='x'?v:0,dy:a==='y'?v:0};g.tick();
      }
      assert.equal(g.crown.passed,1);assert.equal(g.crown.weak,2.65);
      assert.equal(g.stats.dash+g.stats.emp,0);trials++
    }
  }
  assert.equal(trials,72)
});
test('Boss armor, precision breach, phase transition and attack cue',()=>{
  const g=facingBoss(),e=g.boss;
  g.p.x=680;g.p.y=702;
  let hp=e.hp;g.hurt(e,100,0,true);assert.ok(Math.abs((hp-e.hp)-72*g.mult())<.01);
  e.age=1.66;g.tick();let a=g.crown.gate;assert.equal(a.lesson,false);
  g.p[a.axis]=a.mid;a.left=.001;g.tick();assert.equal(g.crown.weak,2.65);
  hp=e.hp;g.hurt(e,100,0,true);assert.ok(Math.abs((hp-e.hp)-175*g.mult())<.01);
  e.hp=e.max*.48;g.tick();assert.equal(g.crown.phase,2);assert.ok(g.crown.fan?.n===2);
  for(let i=0;i<38;i++)g.tick();assert.ok(g.bad.length>=7);
  e.age=g.crown.nextGate+.025;g.tick();assert.equal(g.crown.gate.r,88);
  assert.equal(g.crown.gate.axis,'x')
});
test('Killing the boss cancels a pending impact and rewards only once',()=>{
  const g=facingBoss(),e=g.boss;
  e.age=1.66;g.tick();g.crown.gate.left=.001;g.hurt(e,1e6,0,true);
  let hp=g.p.hp;for(let i=0;i<200;i++)g.tick();
  assert.equal(g.mode,'ended');assert.equal(g.won,4);assert.equal(g.meta.crowns,1);
  assert.equal(g.win,true);assert.equal(g.p.hp,hp);
  const prev=g.meta.token;g.end('抵达');assert.equal(g.meta.token,prev)
});
test('Re-entering the stage clears pending counters and cues',()=>{
  const g=atGate();g.crown.passed=12;g.crown.phase=2;g.crown.cut=1;
  g.start(111);reach(g);
  assert.deepEqual([g.crown.gate,g.crown.phase,g.crown.passed,g.crown.cut],[null,0,0,0])
});
console.log('Crown contract checks:',pass.length);

