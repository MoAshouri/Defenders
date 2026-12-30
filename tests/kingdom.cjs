'use strict';
const assert=require('node:assert/strict');
const K=require('../app/assets/kingdom.js');
const old={stars:[3,2,1],records:[12,7],xp:[80,25]};
const k=K.init(old),copy=o=>JSON.parse(JSON.stringify(o));
const snapshot=copy(old);
assert.deepEqual(K.init(old),snapshot.kingdom);assert.deepEqual(old,snapshot);
assert(K.collect(k));assert(!K.collect(k));
for(let t=0;t<800;t++)K.tick(k,1);
assert.equal(k.crates,K.capacity(k));
assert(K.collect(k));assert(!K.collect(k));
const before=k.stock.slice(),amount=K.reward(k,4,true);
assert.deepEqual(k.stock,before.map((n,i)=>n+amount[i]));
assert(!K.raise(k,-1));assert(!K.raise(k,10));
assert.deepEqual(old.records,[12,7]);assert.deepEqual(old.xp,[80,25]);
console.log('Kingdom migration, storage and battle income verified');
const town=K.init({stars:[]});
town.stock=[0,0,0];const original=copy(town);
assert(!K.raise(town,1));assert.deepEqual(town,original);
town.stock=[100000,20000,5000];
const first=K.yieldOf(town);assert(K.raise(town,1));assert(K.yieldOf(town)[0]>first[0]);
assert.equal(K.gate(town,1),'castle');
for(let i=1;i<K.limit;i++){assert(K.raise(town,0));assert(K.raise(town,1))}
assert(!K.raise(town,0));assert(!K.raise(town,1));
const T=require('../app/assets/rewards.js'),{Battle}=require('../app/assets/world.js');
const p=T.init(old);
assert(K.raise(town,2));assert(T.craft(p,3,2));
assert(K.temper(town,p,2,3));assert.equal(p.worn[3],1);assert.equal(p.family[3],2);
assert(!K.temper(town,p,2,3));assert.equal(T.stock(p,2)[3][0],0);
assert(K.raise(town,3));assert(K.study(town,0));assert(!K.study(town,0));
const battle=new Battle(0);K.apply(town,battle.data);assert(K.study(town,1));
assert.deepEqual(battle.data.realmBonus.magic,[1,0]);battle.launch();
const target=battle.spawn(4);assert(battle.spell(0));assert.equal(target.frozen,4.3);
assert.equal(battle.data.spells[0],22);
const again=new Battle(0,copy(battle.data));
assert.deepEqual(again.data.realmBonus,battle.data.realmBonus);
assert(K.raise(town,4));assert(K.raise(town,5));
const hero={xp:Array(16).fill(0)};hero.xp[1]=5895;
assert(K.train(town,hero,1));assert.equal(hero.xp[1],5900);
assert(!K.train(town,hero,1));assert(!K.train(town,hero,16));
const guard=new Battle(0);K.apply(town,guard.data);
guard.leak(guard.spawn(0));assert.equal(guard.data.hp,20);
assert.equal(guard.data.realmBonus.shield,1);
town.squad=1;const arrows=new Battle(0);K.apply(town,arrows.data);
arrows.launch();const invader=arrows.spawn(0);
invader.dist=arrows.lanes[0].length-50;
const hp=invader.hp;arrows.step(.01);assert.equal(invader.hp,hp-15);
arrows.step(.01);assert.equal(invader.hp,hp-15);
assert(K.raise(town,6));assert(K.raise(town,7));
const hit=k=>{
  const b=new Battle(0);K.apply(k,b.data);const target=b.spawn(4);
  target.mark=2;target.markUntil=3;
  b.strike(target,40,3);return target.max-target.hp;
};
const base=hit(town);assert(K.research(town,0));assert(!K.research(town,0));
assert(Math.abs(hit(town)-base*1.06)<1e-7);
for(let id=1;id<27;id++)assert(K.research(town,id));
assert(!K.research(town,27));assert(!K.trade(town,7));
const value=k=>k.stock[0]+k.stock[1]*2.5+k.stock[2]*10;
for(let lvl=1;lvl<=5;lvl++){
  if(lvl>1)assert(K.raise(town,7));
  for(let i=0;i<6;i++){
    const v=value(town);assert(K.trade(town,i));assert(value(town)<v);
  }
}
assert(K.raise(town,8));assert(K.raise(town,9));
for(let id=0;id<3;id++){
  town.blessing=id;
  const b=new Battle(1),s=b.data,g=s.gold;
  K.apply(town,s);b.launch();
  assert.equal(s.gold-g,id===0?15:0);
  assert.equal(s.hero.energy,id===1?10:0);
  assert.equal(s.winterUntil,id===2?2:undefined);
  assert.deepEqual(new Battle(1,copy(s)).data.realmBonus,s.realmBonus);
}
const profile={active:0,xp:Array(8).fill(0),stars:[3],kingdom:town};
assert(!K.sail(town,profile,0,0));assert(!K.sail(town,profile,2,0,2));
assert(K.sail(town,profile,1,2));assert(!K.sail(town,profile,3,1));
assert(!K.train(town,profile,1));assert(!K.claim(town,profile));
K.reward(town,4,false);assert.equal(town.trip.left,6);
const restored=copy(profile);K.init(restored);
assert.deepEqual(restored.kingdom,town);
K.reward(town,8,true);
const hold=town.stock.slice();assert(K.claim(town,profile));
assert(!K.claim(town,profile));assert.equal(profile.xp[1],100);
assert.deepEqual(town.stock,hold.map((v,i)=>v+K.cargo(1,2).loot[i]));
town.stock=[500000,500000,500000];
for(let i=0;i<10;i++){
  while(town.levels[i]<5)assert(K.raise(town,i));
  assert(!K.raise(town,i));
}
console.log('All 10 buildings, 5 levels, 27 fusions, 6 trades, 3 blessings and voyage persistence passed');
