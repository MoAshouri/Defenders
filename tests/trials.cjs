'use strict';
const assert=require('node:assert/strict'),T=require('../app/assets/modes.js');
const {Battle,Bosses}=require('../app/assets/world.js');
function run(id,options={}){
  const t=Object.assign(T.plan(id,20600,4172),options);
  const b=new Battle(t.level);T.apply(b.data,t);return b;
}
const rogue=run(0),s=rogue.data;
rogue.launch();s.sent=s.queue.length;rogue.step(1/60);
assert.equal(s.phase,'gift');assert.equal(new Set(s.trial.options).size,3);
assert(T.take(s,0));assert(!T.take(s,1));assert.equal(s.phase,'prep');
const rush=run(1);
assert.equal(new Set(rush.data.trial.bosses).size,5);
for(let i=0;i<5;i++){
  const id=rush.bossID(true);assert(Bosses[id]);
  assert(rush.launch());assert.equal(id,rush.bossID());assert(rush.data.queue.includes(5));
  const king=rush.spawn(5);rush.skill(king);
  rush.data.monsters=[];rush.data.sent=rush.data.queue.length;rush.step(1/60);
  if(rush.data.phase==='gift')rush.choose(0);
}
assert.equal(rush.data.phase,'won');
const survival=run(2);
assert(survival.data.endless);assert(survival.forecast(5).includes(5));assert(!survival.forecast(7).includes(5));
survival.data.wave=survival.realm.waves;assert.notEqual(T.clear(survival.data),'won');
const hard=run(3);
assert.equal(hard.keepLimit(),1);
hard.data.phase='gift';hard.choose(2);assert.equal(hard.data.hp,1);
hard.launch();hard.leak(hard.spawn(0));hard.step(1/60);assert.equal(hard.data.phase,'lost');
const cart=run(4);cart.launch();
const raider=cart.spawn(0);raider.dist=cart.path.length*.94;
T.escort(cart,0);T.escort(cart,0);assert.equal(cart.data.trial.cargo,13);
cart.data.trial.cargo=1;cart.spawn(0).dist=raider.dist;cart.step(1/60);
assert.equal(cart.data.phase,'lost');
const siege=run(5),wall=siege.data;siege.launch();
for(let i=0;i<36;i++)siege.damage(siege.spawn(0),1e6,0);
assert.equal(wall.trial.ammo,36);wall.wave=6;assert.equal(T.clear(wall),'lost');
for(let n=0;n<4;n++)assert(T.bombard(wall));assert(!T.bombard(wall));assert.equal(T.clear(wall),'won');
const night=run(6);assert(night.forecast().includes(28));
assert(night.stats(0).range<new Battle(16).stats(0).range);assert(night.sky.night);
assert.deepEqual(T.plan(7,20600,17),T.plan(7,20600,35));
assert.notEqual(T.plan(7,20600,0).level,T.plan(7,20601,0).level);
const daily=run(7),p={profile:{boxes:0}};T.init(p);
T.record(p,daily.data,'won');T.record(p,daily.data,'won');assert.equal(p.profile.boxes,1);
const draft=run(8);
for(let n=0;n<6;n++)assert(T.draft(draft.data,n%3));
const deck=draft.data.trial.deck;assert.equal(new Set(deck).size,6);
assert(!draft.build(0,Array.from({length:18},(_,i)=>i).find(i=>!deck.includes(i))));
assert(draft.build(0,deck[0]));assert(!T.draft(draft.data,0));
const lab=run(9,{enemy:4,count:13});assert(lab.launch());
assert.deepEqual(lab.data.queue,Array(13).fill(4));lab.leak(lab.spawn(4));assert.equal(lab.data.hp,20);
assert(!T.record(p,lab.data,'won'));assert.equal(p.arena.best[9],0);
for(let id=0;id<10;id++){
  const b=run(id);
  while(b.data.trial.pool)T.draft(b.data,0);
  assert(b.launch());for(let f=0;f<165;f++)b.step(1/60);
  const clone=new Battle(b.data.level,JSON.parse(JSON.stringify(b.data)));
  for(let f=0;f<330;f++){b.step(1/60);clone.step(1/60)}
  assert.deepEqual(b.data,clone.data,'Trial '+id);
}
console.log('All ten trial rule sets and save/reload equivalence passed');
