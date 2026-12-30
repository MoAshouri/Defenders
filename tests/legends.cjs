'use strict';
const assert=require('node:assert/strict');
const {Battle,Realms,Lanes,wavePlan}=require('../app/assets/world.js');
const Heroes=require('../app/assets/heroes.js');
const copy=o=>JSON.parse(JSON.stringify(o));
assert.equal(Heroes.roster.length,16);
for(let i=0;i<16;i++){
  const b=new Battle(0),s=b.data,h=s.hero;h.id=i;h.xp=1100;
  assert.equal(Heroes.rank(h.xp),12);assert.equal(Heroes.rank(3100),32);assert.equal(Heroes.rank(99999),60);
  b.launch();const boss=b.spawn(5);assert(b.command(boss.x+20,boss.y));b.step(.05);
  assert(h.shots>0);assert(boss.hp<boss.max);
  for(let j=0;j<40;j++)b.step(1/60);
  assert(b.command(340,355));const old=h.x;b.step(.1);assert(h.x>old);
  h.energy=100;assert(b.ultimate());assert(!b.ultimate());
  const restored=new Battle(0,copy(s));
  for(let j=0;j<150;j++){b.step(1/60);restored.step(1/60)}
  assert.deepEqual(restored.data,s);
}
console.log('Sixteen hero deployments, movement, attack, ultimate, ranks and mid-wave saves passed');
