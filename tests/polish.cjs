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
const {Enemies,Bosses}=require('../app/assets/world.js');
const vm=require('node:vm'),fs=require('node:fs');
const types=vm.runInNewContext(fs.readFileSync('app/assets/motion.js','utf8')+'; Motion.types');
for(const [k,e] of Enemies.entries())if(k!==5)assert(types.has(e.icon??k+6));
for(const boss of Bosses)assert(types.has(boss.icon));
for(const base of [60,140,160,180])for(let cell=0;cell<16;cell++)assert(types.has(cell+base));
assert.equal(types.size,159);
console.log('Motion profiles verified for 80 enemies, 15 bosses and 64 hero costumes');
// Fixed geometry isolates pierce damage from armor, perks and faction modifiers.
for(const branch of [0,1,2,3]){
  const b=new Battle(0),s=b.data;
  const line=Array.from({length:8},(_,id)=>({id,x:100+20*id,y:100,hp:500}));
  const stray=[{x:99,y:100,hp:500},{x:112,y:156,hp:500},{x:343,y:100,hp:500}];
  s.monsters=[...line,...stray];
  const hits=[];
  b.strike=(m,p)=>hits.push([m.id,p]);
  b.impact({x:1,y:100,tx:100,ty:100,type:6,power:96,branch},line[0]);
  assert.deepEqual(hits.pop(),[0,96]);
  assert.deepEqual(hits,Array.from({length:branch===1?6:2},(_,i)=>[i+1,24]));
}
console.log('Verified Ballista primary and aligned secondary impacts across all evolutions.');
for(const i of [0,3,7,10,14,18,22]){
  const b=new Battle(i),s=b.data;
  for(const time of [0,9,29,39,68,122,135]){
    s.clock=time;s.perks[0]=time%3;s.perks[1]=time%2;s.secret=time===29;
    const restored=new Battle(i,JSON.parse(JSON.stringify(s)));
    for(let k=0;k<18;k++)for(let level=1;level<=3;level++){
      const branch=level<3?0:k%4;
      assert.deepEqual(b.stats(k,level,branch),restored.stats(k,level,branch));
    }
  }
}
console.log('Live and reloaded weather, boons and challenge modifiers agree');
