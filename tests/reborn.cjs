'use strict';
const assert=require('node:assert/strict');
const {Battle,Realms,Towers,Enemies,Arts,Fusions,artCost,wavePlan}=require('../app/assets/world.js');
assert.equal(Towers.length,12);assert.equal(Arts.length,36);
for(let k=0;k<Towers.length;k++)for(let branch=1;branch<=3;branch++){
  const b=new Battle(0),s=b.data;
  s.gold=999;
  assert(b.build(2,k));assert(!b.evolve(2,branch));
  assert(b.upgrade(2)&&b.upgrade(2));
  s.gold=artCost(k)-1;assert(!b.evolve(2,branch));s.gold++;
  assert(b.evolve(2,branch));assert(!b.evolve(2,branch));assert.equal(s.gold,0);
  const t=s.towers[2];assert.equal(t.branch,branch);
  b.launch();
  const units=Array.from({length:7},(_,i)=>{
    const m=b.spawn(4);m.hp=m.max=20000;m.x=t.x+55+i*15;m.y=t.y;return m
  });
  const stat=b.stats(k,3,branch);
  b.fire(t,stat,units[0]);
  while(s.bolts.length){const bolt=s.bolts.shift();b.impact(bolt,units.find(m=>m.id===bolt.id))}
  assert(units.some(m=>m.hp<m.max));
  const resumed=new Battle(0,JSON.parse(JSON.stringify(s)));
  for(let tick=0;tick<180;tick++){b.step(1/60);resumed.step(1/60)}
  assert.deepEqual(resumed.data,s);
  const refund=Math.floor(t.paid*.75);s.gold=0;b.sell(2);assert.equal(s.gold,refund);
}
for(const [a,b] of Fusions)for(const [k,l] of [[a,b],[b,a]]){
  const effects=[],battle=new Battle(3,null,kind=>effects.push(kind));
  battle.launch();const m=battle.spawn(4);
  battle.strike(m,12,k);battle.strike(m,12,l);
  assert.equal(effects.filter(e=>e==='fusion').length,1);
}
console.log('All 36 paths, save/reload, refunds and 7 two-way fusions passed');
