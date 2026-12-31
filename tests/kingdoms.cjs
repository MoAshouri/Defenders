'use strict';
const assert=require('node:assert/strict');
const {Battle,Realms}=require('../app/assets/world.js'),Outposts=require('../app/assets/outposts.js');
const copy=x=>JSON.parse(JSON.stringify(x));
for(let i=0;i<100;i++){
  for(const flag of ['trial','net','custom','secret','practice']){
    const b=new Battle(i);b.data[flag]=true;Outposts.arm(b);assert(!b.data.caches);
  }
  const b=new Battle(i),s=b.data;
  Outposts.arm(b);
  const sites=copy(s.caches);
  assert.equal(sites.length,3);
  for(const {x,y} of sites){
    assert(Realms[i].pads.every(([u,v])=>Math.hypot(x-u,y-v)>118));
    assert(Realms[i].keeps.every(([u,v])=>Math.hypot(x-u,y-v)>171));
    for(const road of [...b.lanes,b.crossing.bypass]){
      const q={};
      for(let d=0;d<road.length;d+=8){road.place(d,q);assert(Math.hypot(x-q.x,y-q.y)>70,'road '+i)}
    }
  }
  assert(b.launch());b.spawn(0).hp=100000;
  const {x,y}=sites[0],start=s.gold;
  assert(b.spell(1,x,y));assert.equal(s.caches[0].hp,0);
  assert.equal(s.gold,start+18);
  const restored=new Battle(i,copy(s));
  Outposts.arm(restored);
  for(const a of [b,restored]){
    const g=a.data;
    Outposts.damage(a,x,y,224,2);assert.equal(g.gold,start+18);
    const other=g.caches[1];
    Outposts.damage(a,other.x,other.y,100,1);assert.equal(other.hp,1);
    Outposts.damage(a,other.x,other.y,100,1);assert.equal(other.hp,0);
    assert(Outposts.armor(g)>.8&&Outposts.armor(g)<1);
    assert.equal(g.gold,start+36);
    a.spawn(5);
  }
  assert.deepEqual(copy(b.data),copy(restored.data));
  const next=new Battle(i);Outposts.arm(next);assert.deepEqual(next.data.caches,sites);
}
console.log('Kingdoms: 300 caches, road clearance, meteor, finite payouts, boss armor, reload and mode isolation passed');
