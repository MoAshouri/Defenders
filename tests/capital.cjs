'use strict';
const assert=require('node:assert/strict'),K=require('../app/assets/kingdom.js'),C=require('../app/assets/capital.js');
const {Battle}=require('../app/assets/world.js');
const copy=o=>JSON.parse(JSON.stringify(o));
const profile={stars:[3],xp:Array(8).fill(0),active:0},k=K.init(profile);
assert.equal(C.gate(k,1),'parent');assert(!C.learn(k,1));assert(!C.learn(k,12));
assert(C.learn(k,0));assert.equal(C.gate(k,1),'keep');assert(!C.learn(k,0));
k.stock=[50000,10000,8000];assert(K.raise(k,0));assert.equal(C.gate(k,1),'build');
for(let i=0;i<10;i++)assert(K.raise(k,i));
const before=new Battle(1);K.apply(k,before.data);
for(let i=1;i<12;i++)assert(C.learn(k,i));
const after=new Battle(1);K.apply(k,after.data);
assert(after.stats(1).power>before.stats(1).power);assert(after.stats(1).range>before.stats(1).range);
assert.equal(after.data.realmBonus.shield,4);assert.equal(after.data.hero.energy,15);
after.launch();after.spawn(4);assert(after.spell(0));assert.equal(after.data.spells[0],21);
assert.deepEqual(K.init(copy(profile)),k);
console.log('12 city research nodes, prerequisites, stacking and new-battle snapshots passed');
profile.profile={boxes:0};
assert(!C.send(profile,0,0));assert(!C.send(profile,0,1,1));
assert(C.send(profile,0,1));assert(!C.send(profile,2,1));
assert(!K.train(k,profile,1));assert(!K.sail(k,profile,1,0));
assert(C.send(profile,1,2));assert(!C.send(profile,4,3));
assert(K.sail(k,profile,3,1));assert(!C.finish(profile,0));
K.reward(k,3,false);
assert.deepEqual(K.init(copy(profile)),k);
assert.equal(k.trip.left,3);assert(C.finish(profile,0));assert(!C.finish(profile,0));
assert(!C.send(profile,0,3));assert(C.send(profile,5,6));
K.reward(k,10,true);assert(C.finish(profile,1));assert(C.finish(profile,5));
assert.equal(profile.profile.boxes,1);assert.equal(k.returns,3);
assert(K.claim(k,profile));assert(!K.claim(k,profile));
console.log('Land and sea dispatch, three concurrent parties, hero locks, expert rewards and one-time claims passed');
const R=require('../app/assets/raid.js');
function simulate(guard){
  const a=K.init({stars:[]});assert(R.start(a));assert(!R.start(a));
  for(let frame=0;frame<5000&&a.raid.phase==='fight';frame++){
    const r=a.raid;
    if(guard&&frame%15===0){
      const m=r.units.slice().sort((u,v)=>v.pos-u.pos)[0];if(m)r.lane=m.lane;
      if(r.units.length>=3)R.skill(r,0);
      if(r.units.length>1)R.skill(r,1);if(r.hp<10)R.skill(r,2);
    }
    if(frame===430){
      const b=copy(a);K.init({stars:[],kingdom:b});assert.deepEqual(b,a);
      R.step(b.raid,1/60);R.step(r,1/60);assert.deepEqual(r,b.raid);
    }else R.step(r,1/60);
  }
  return a;
}
const defended=simulate(true),breach=simulate(false);
assert.equal(defended.raid.phase,'won');assert.equal(breach.raid.phase,'lost');
const supplies=breach.stock.slice();assert(R.settle(breach));assert.deepEqual(breach.stock,supplies);
assert(R.settle(defended));assert(!R.settle(defended));assert(!R.start(defended));
K.reward(defended,5,false);assert(R.start(defended));
console.log('City siege, save parity, active victory, idle defeat, truce and one-time rewards passed');
const minute=60000,home=K.init({stars:[]});
assert.equal(K.arrive(home,1000*minute),0);
K.collect(home);
K.depart(home,1000*minute);
assert.equal(K.arrive(home,999*minute),0);
assert.equal(K.arrive(home,1014*minute),0);
assert.equal(K.arrive(home,1130*minute),0);
K.depart(home,1330*minute);
assert.equal(K.arrive(home,1331*minute),1);
assert.deepEqual(K.pending(home),[10,6,1]);
home.levels[1]=1;
K.depart(home,1440*minute);
const restored=K.init({stars:[],kingdom:copy(home)});
assert.equal(K.arrive(restored,2880*minute),31);
assert.equal(restored.reserve.carry,0);
K.depart(restored,2880*minute);
assert.equal(K.arrive(restored,3333*minute),0);
K.tick(restored,30);
assert.deepEqual(K.collect(restored),[10+18*32,6*33,33]);
assert(!K.collect(restored));
assert.deepEqual(K.init({stars:[],kingdom:{style:[203,-1,0,6,null]}}).style,[2,0,0,3,0,0]);
console.log('Away production, clock rollback, reload, partial time, 8-hour cap, combined claims and design migration passed');
