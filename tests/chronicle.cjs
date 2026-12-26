'use strict';
const assert=require('node:assert/strict');
const {Battle,Realms}=require('../app/assets/world.js');
const C=require('../app/assets/chronicle.js');
const p={stars:Realms.map((_,i)=>i===1?2:0)};
C.init(p);assert.equal(p.ratings[0][1],2);
const legacy=new Battle(0);
legacy.launch();legacy.data.hero={x:200,y:320,life:5,cd:0,cool:19};
for(const key of ['difficulty','secret','traps','rewardWave','broken'])delete legacy.data[key];
const upgraded=new Battle(0,JSON.parse(JSON.stringify(legacy.data)));
upgraded.step(.05);assert.equal(upgraded.data.hero.id,0);
assert.equal(upgraded.data.difficulty,0);assert(upgraded.data.hero.life>4);
for(let c=0;c<10;c++){
  const i=[2,6,10,14,18,22,39,59,79,99][c],base=new Battle(i);
  base.launch();const mob=base.spawn(5);
  for(let d=0;d<3;d++){
    const b=new Battle(i),s=b.data;
    C.apply(b,d,true);b.launch();
    assert.equal(s.rewardBonus,d+1);
    const m=b.spawn(5);
    if(d>0)assert(m.hp>mob.hp);
    if(c===0)assert.equal(s.queue.length,base.data.queue.length+2);
    if(c===1)assert(b.stats(0).range<base.stats(0).range);
    if(c===2)assert(s.castles.every(n=>n===12));
    if(c===3)assert(s.ambush>0);
    if(c===4)assert(C.pace(s,c)>1.17);
    if(c===5)assert(m.hp>mob.hp*1.49);
    if(c===6)assert.equal(s.gold,b.realm.gold-120);
    if(c===7)assert(C.pace(s,c)>1.17);
    if(c===8)assert.deepEqual(s.queue.slice(0,2),[20,20]);
    if(c===9)assert(m.hp>mob.hp*1.14);
    const restored=new Battle(i,JSON.parse(JSON.stringify(s)));
    for(let n=0;n<210;n++){b.step(.016);restored.step(.016)}
    assert.deepEqual(restored.data,s);
    C.victory(p,s,c,3);assert.equal(p.portals[d][c],3);assert.equal(p.stars[i],0);
  }
  C.apply(base,1,false);C.victory(p,base.data,c,2);
  assert.equal(p.stars[i],2);assert.equal(p.ratings[1][i],2);assert.equal(p.ratings[0][i],0);
}
console.log('Legacy progress, mode records and ten portal challenges across all difficulties passed');
