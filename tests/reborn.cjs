'use strict';
const assert=require('node:assert/strict');
const {Battle,Realms,Towers,Enemies,Arts,Fusions,artCost,wavePlan}=require('../app/assets/world.js');
assert.equal(Towers.length,18);assert.equal(Arts.length,54);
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
console.log('All 54 paths, save/reload, refunds and 27 two-way fusions passed');

const {Bosses,bossOf}=require('../app/assets/world.js');
const types=new Set();
for(const [l,realm] of Realms.entries()){
  for(let w=1;w<=realm.waves;w++){
    const q=wavePlan(l,w);
    q.forEach(k=>{assert(Enemies[k]);types.add(k)});
    assert.equal(q.includes(5),w===realm.waves);
  }
  assert(wavePlan(l,realm.waves+4).includes(5));
}
assert.equal(types.size,Enemies.length);
assert.equal(Enemies.length-1,80);
assert.equal(Bosses.length,15);
assert.equal(new Set(Bosses.map(o=>o.icon)).size,15);
for(const [chapter,level] of [0,3,7,11,15,19].entries()){
  const events=[];
  const b=new Battle(level,null,kind=>events.push(kind)),s=b.data;
  assert.equal(bossOf(level),Bosses[chapter]);
  b.build(0,0);b.launch();
  const m=b.spawn(5);assert.equal(m.rank,1);
  const t=s.towers[0];m.x=t.x;m.y=t.y;
  b.damage(m,m.max*.36,17);
  assert.equal(m.rank,2);
  assert(m.cast>0);
  const before=m.hp;
  b.skill(m);
  assert([m.haste>0,t.stun>0,m.guard>0,t.cd>0,s.monsters.some(n=>n.type===28),m.hp>before][chapter]);
  b.damage(m,m.max*.7,17);assert.equal(m.rank,3);assert(m.rage);
  assert.equal(events.filter(x=>x==='rage').length,2);
  assert(b.command(t.x,t.y));assert(!b.command(t.x,t.y));
  const resumed=new Battle(level,JSON.parse(JSON.stringify(s)));
  for(let i=0;i<140;i++){resumed.step(1/60);b.step(1/60)}
  assert.deepEqual(resumed.data,s);
  const legacy=JSON.parse(JSON.stringify(s));
  delete legacy.hero;for(const foe of legacy.monsters){delete foe.rank;delete foe.timer;delete foe.cast}
  const migrated=new Battle(level,legacy);
  migrated.step(1/60);assert.equal(legacy.hero.cool,0);
  assert.equal(legacy.monsters.find(n=>n.type===5).rank,3);
  b.damage(m,1e9,17);assert(m.hp<=0);
}
for(let k=6;k<Enemies.length;k++){
  const b=new Battle(0);b.launch();
  const a=b.spawn(k),z=b.spawn(k),e=Enemies[k];
  b.damage(a,10,e.weak);b.damage(z,10,e.resist);
  assert(a.hp<z.hp,e.name[1]);
}
console.log('All 80 regular enemies appear in campaign. Original six bosses, phases, skills, saves, hero and endless mode passed.');
