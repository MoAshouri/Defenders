'use strict';
const assert=require('node:assert/strict');
const {Battle,Realms,Lanes}=require('../app/assets/world.js');
const T=require('../app/assets/tactics.js');
for(let l=0;l<Realms.length;l++){
  const b=new Battle(l),s=b.data,k=b.crossing,p={},terminal={};
  b.launch();const m=b.spawn(2,0);m.dist=k.c;
  const length=b.path.length;
  assert(T.collapse(b));assert(!T.collapse(b));assert(m.frozen>1);
  assert(b.path.length>length+100);assert.equal(Lanes[l][0].length,length);
  b.path.place(b.path.length,terminal);Lanes[l][0].place(length,p);assert.deepEqual(terminal,p);
  for(let d=k.a;d<k.z+k.delta;d+=3){
    b.path.place(d,p);assert(p.x>0&&p.x<1024&&p.y>0&&p.y<1536);
    for(const [x,y] of b.realm.pads)assert(Math.hypot(p.x-x,p.y-y)>70);
  }
  b.path.place(170,p);assert(T.place(b,p.x,p.y,0));assert(!T.place(b,p.x,p.y,1));
  const copy=new Battle(l,JSON.parse(JSON.stringify(s)));
  for(let i=0;i<180;i++){b.step(.016);copy.step(.016)}
  assert.deepEqual(s,copy.data);
}
for(const type of [0,1]){
  const b=new Battle(0),s=b.data,p={};b.launch();
  b.path.place(180,p);assert(T.place(b,p.x,p.y,type));const m=b.spawn(5);Object.assign(m,p);T.trigger(b);
  assert(m.hp<m.max);assert.equal(s.traps.length,0);if(type)assert(m.frozen>0);
}
const b=new Battle(0),s=b.data;b.launch();assert(!b.early());s.sent=s.queue.length;const mob=b.spawn(0);
const before=s.gold;assert(b.early());assert.equal(s.gold,before+20);assert.equal(s.wave,2);assert(s.monsters.includes(mob));
s.wave=3;s.sent=s.queue.length;assert(!b.early());
const storm=new Battle(11),power=storm.stats(3).power;storm.data.clock=19;assert(power>storm.stats(3).power);
const sand=new Battle(7),r=sand.stats(0).range;sand.data.clock=13;assert(r<sand.stats(0).range);
const sun=b.stats(7).power,shade=b.stats(8).power;s.clock=50;assert(b.stats(8).power>shade&&b.stats(7).power<sun);
const a=new Battle(0);a.data.wave=3;a.launch();const j=a.data.ambush;assert(j);a.data.sent=j;a.step(.01);assert.equal(a.data.monsters.length,2);
console.log('All campaign detours, traps, weather, early waves, ambushes and saves passed');
