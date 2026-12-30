'use strict';
const C=require('../app/assets/commander.js'),assert=require('node:assert/strict');
const p={stars:[3],profile:{xp:600,dust:0,boxes:0,quests:[]}};
const c=C.init(p);assert.equal(C.level(p),5);
assert(C.claimLevels(p));assert.equal(p.profile.boxes,1);assert(!C.claimLevels(p));
p.profile.xp=99999;assert.equal(C.level(p),100);
C.log(p,{trial:{id:9}},'kill',5);assert(!c.stats.kills);
C.log(p,{},'kill',5);assert.equal(c.stats.bosses,1);
assert(C.equip(p,'title',7));assert(C.equip(p,'avatar',8));assert(C.equip(p,'avatar',16));assert(!C.equip(p,'avatar',17));C.equip(p,'avatar',8);
p.profile.xp=600;assert(!C.equip(p,'frame',5));assert(C.equip(p,'frame',1));
assert.equal(C.badges.length,120);
assert.equal(new Set(C.badges.map(b=>b.key+b.goal)).size,120);
assert(!C.claimBadge(p,0));c.stats.waves=3;assert(C.claimBadge(p,0));assert(!C.claimBadge(p,0));
const today=new Date(),tomorrow=new Date(today);tomorrow.setDate(today.getDate()+1);
assert(C.login(p,today));assert(!C.login(p,today));assert(C.login(p,tomorrow));assert(!C.login(p,today));
C.log(p,{cleared:4,rewardWave:0},'prep');
assert(C.quest(p,0,0,[],today));assert(!C.quest(p,0,0,[],today));
assert(C.quest(p,2,0,[{chapter:0}]));assert(!C.quest(p,2,0,[{chapter:0}]));
C.refresh(p,tomorrow);assert(!C.quest(p,0,0,[],today));
for(let i=0;i<81;i++)if(i!==5)C.log(p,{},'kill',i);
for(let i=0;i<15;i++)C.log(p,{},'kill',5,i);
assert.equal(Object.keys(c.cards).length,95);
assert(C.master(p,80));assert(!C.master(p,80));assert(!C.master(p,1));
console.log('Command progression, 120 achievements, calendar rotation and 95 collection cards passed');
const S=require('../app/assets/seasons.js');
assert.deepEqual([11,0,1,2,3,4,5,6,7,8,9,10].map(m=>S.current(new Date(2026,m,15))),[0,0,0,1,1,1,2,2,2,3,3,3]);
assert(S.claim(p,1));assert(!S.claim(p,1));assert(!S.claim(p,50));
S.progress(p,'waves',500);assert.equal(S.tier(c.seasons[c.active]),50);assert(S.claim(p,50));
const sku=S.products[c.active];assert(!S.claim(p,1,true,[]));assert(!S.claim(p,1,true,['pass_unknown']));
assert(S.claim(p,1,true,[sku]));assert(!S.claim(p,1,true,[sku]));assert(!S.claim(p,51,true,[sku]));
c.seasons[c.active].goals={};assert(!S.wear(p));assert(!S.eventGift(p,0));
for(const [i,[key,goal]] of S.missions[c.active].entries()){
  S.progress(p,key,goal);assert(S.eventGift(p,i));assert(!S.eventGift(p,i));
}
assert(S.wear(p));assert.equal(c.worn,c.active);assert(S.wear(p));
const previous=c.active,other=(c.active+1)%4;
assert(!S.select(p,-1));assert(S.select(p,other));assert(!S.claim(p,1,true,[sku]));
assert(S.claim(p,1));S.progress(p,'waves',8);C.init(p);assert.equal(c.active,other);
assert.equal(S.tier(c.seasons[other]),2);assert(S.select(p,previous));
assert(c.seasons[previous].skin);assert(!S.claim(p,1));assert(S.select(p,null,today));
console.log('Four 50-level tracks, permanent entitlement scope, unique rewards and archive persistence passed');
for(let season=0;season<4;season++){
  assert(S.select(p,season));const all=[S.products[season]];
  assert(!S.chapter(p,1,false,[]));assert(!S.chapter(p,0,true,[]));
  for(let part=0;part<3;part++){
    for(const premium of [false,true]){
      const node=S.chapter(p,part,premium,all);
      assert(node);assert(S.complete(p,node));assert(!S.complete(p,node));
    }
  }
  for(const [i,[key,n]] of S.missions[season].entries()){
    S.progress(p,key,n);if(!c.seasons[season].claims[i])assert(S.eventGift(p,i));
  }
  assert(c.seasons[season].skin);
}
console.log('12 season chapters with separate standard and legendary clears passed');
