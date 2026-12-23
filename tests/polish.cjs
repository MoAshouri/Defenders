'use strict';
const assert=require('node:assert/strict');
const {Battle,Realms}=require('../app/assets/world.js');
const C=require('../app/assets/chronicle.js'),T=require('../app/assets/tactics.js');
for(const [i,r] of Realms.entries()){
  const b=new Battle(i),s=b.data;
  C.apply(b,0,true);
  const max=r.chapter===2?12:20;
  assert.equal(b.keepLimit(),max);
  s.phase='gift';s.castles.fill(max-1);b.choose(2);
  assert.equal(s.hp,max);
  assert.equal(b.stats(0).range,270*(r.chapter===1?.88:r.chapter===2?.9:1));
  assert(b.launch());
  assert.equal(b.remaining(),s.waveTotal);
  const a={};b.path.place(290,a);
  const site=T.site(b,a.x,a.y,1);
  assert(site);assert(!s.traps.length);
  assert(T.place(b,a.x,a.y,1));assert.deepEqual(site,s.traps[0]);
  assert(!T.place(b,a.x,a.y,0));
  const resumed=new Battle(i,JSON.parse(JSON.stringify(s)));
  assert.equal(resumed.keepLimit(),max);
  assert.equal(resumed.remaining(),b.remaining());
}
assert.deepEqual([T.radius(0),T.radius(1)],[108,145]);
console.log('All field limits, placement previews, trap snapping and resumed waves passed');
