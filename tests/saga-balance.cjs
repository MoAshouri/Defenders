'use strict';
// Simulate actual waves with a level-one hero, no city or equipment bonuses.
const assert=require('node:assert/strict'),vm=require('node:vm'),fs=require('node:fs');
const {Battle}=require('../app/assets/world.js'),Trials=require('../app/assets/modes.js');
const Sagas=vm.runInNewContext(fs.readFileSync('app/assets/sagas.js','utf8')+';Sagas');
function play(lead,part,seed=71,plan=[3,1,2,4,0]){
  const node=Sagas.node(lead,part),b=new Battle(node.level),s=b.data;
  s.hero.id=lead;
  Trials.apply(s,{...Trials.plan(node.id,0,seed),...node});
  while(s.trial.pool)Trials.draft(s,0);
  if(s.trial.deck)plan=s.trial.deck;
  for(let w=0;w<node.waves;w++){
    if(s.phase==='gift'){if(s.trial.options)Trials.take(s,0);else b.choose(0)}
    for(let j=0;j<s.towers.length*3;j++){
      const slot=Math.floor(j/9)*3+j%3;
      if(slot<s.towers.length){
        if(!s.towers[slot])b.build(slot,plan[slot%plan.length]);else b.upgrade(slot);
      }
    }
    assert(b.launch());
    for(let k=0;k<12000&&s.phase==='fight';k++){
      b.step(1/30);
      if(k%12||s.phase!=='fight'||!s.monsters.length)continue;
      const target=s.monsters.find(m=>m.type===5)||s.monsters[0];
      if(target.dist>320){
        b.command(target.x,target.y);
        if(s.hero.energy>=100)b.ultimate();
        if(target.type===5||s.monsters.length>2)b.spell(1,target.x,target.y);
        if(target.dist>690)b.spell(0);
      }
    }
    if(s.phase==='lost')return false;
  }
  return s.phase==='won';
}
const blocked=[];
for(let lead=0;lead<16;lead++)for(let q=0;q<4;q++){
  const success=play(lead,q)||play(lead,q,19,[4,2,1,3,0])||play(lead,q,82,[1,3,0,2,4]);
  if(!success)blocked.push([lead,q]);
}
assert.deepEqual(blocked,[]);
console.log('64 complete story battles won at level one with no equipment or town bonuses');
