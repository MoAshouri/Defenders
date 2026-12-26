'use strict';
const T=require('../app/assets/rewards.js'),assert=require('node:assert/strict');
const {Battle}=require('../app/assets/world.js'),H=require('../app/assets/heroes.js');
const prefs={stars:[1,3]},p=T.init(prefs);
assert.deepEqual(prefs.stars,[1,3]);assert.equal(T.open(p,()=>0)[0],0);
assert(!T.open(p));assert(!T.merge(p,0,0));assert(!T.equip(p,0,4));
assert(T.craft(p,0));assert(T.craft(p,0));assert(T.merge(p,0,0));assert.equal(p.worn[0],1);
assert(!T.train(p,0,1,1));assert(T.train(p,0,0,1));assert(!T.train(p,0,1,1));
assert(T.train(p,0,1,2));assert.equal(p.skills[1][1],0);
const b=new Battle(0),base=H.stats(b.data);b.data.hero.bonus=T.bonus(p,0);
assert(H.stats(b.data).power>base.power);assert(H.stats(b.data).hp>base.hp);
T.award(p,true,3);assert.equal(p.boxes,1);assert(T.claim(p,0,0));assert(!T.claim(p,0,0));
const p2=T.init(JSON.parse(JSON.stringify(prefs)));assert(!T.claim(p2,0,0));
assert.deepEqual(T.open(p2,()=>.999),[5,4,5]);assert(!T.merge(p2,5,4));
T.refresh(p2,new Date(Date.now()+8*86400000));assert(!T.claim(p2,0,0));
assert.equal(p2.quests[1].counts[0],0);assert.equal(p2.quests[2].counts[0],3);
console.log('Inventory, skill gates, battle bonuses, claims, calendar resets and storage passed');
const legacy=JSON.parse(JSON.stringify(p));
delete legacy.family; delete legacy.collections;
const inventory=T.init({profile:legacy});
assert.deepEqual(inventory.family,Array(6).fill(0));
const seen=new Set();
for(let set=0;set<6;set++){
  inventory.dust=25000;
  for(let k=0;k<6;k++){
    for(let i=0;i<81;i++)assert(T.craft(inventory,k,set));
    for(let grade=0;grade<5;grade++){
      assert(T.equip(inventory,k,grade,set));seen.add([set,k,grade].join(':'));
      for(let i=0;i<3**(3-grade)&&grade<4;i++)assert(T.merge(inventory,k,grade,set));
    }
  }
  assert.equal(T.synergy(inventory,set),.12);
  assert(T.bonus(inventory,0)[T.sets[set][2]]>1.12);
}
assert.equal(seen.size,180);
console.log('180 craftable items, legacy inventory and six matching sets passed');
