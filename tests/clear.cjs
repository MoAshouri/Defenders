'use strict';
// Slow release check, run separately from smoke tests. No kingdom,
// gear, pass, talent, partner, extra money or arena bonuses.
const assert=require('node:assert/strict');
const {Battle,Realms}=require('../app/assets/world');
const Outposts=require('../app/assets/outposts');
const plans=[[3,1,2,4,0],[3,2,9,17,6],[0,3,2,8,6],[4,16,3,15,2],[7,3,7,1,0],[7,7,3,7,1],[3,7,1,7,5],[3,16,16,5,16],[16,1,16,3,5],[0,0,3,0,2],[3,3,3,3,2],[5,3,16,7,0],[2,0,8,11,3]];
function stage(i,diff,p,hero){
 const b=new Battle(i),s=b.data,plan=plans[p];s.difficulty=diff;s.hero.xp=[0,1400,3900][diff];s.hero.id=hero;Outposts.arm(b);

 for(let w=0;w<b.realm.waves;w++){
  if(s.phase==='gift')b.choose(0);
  for(let j=0;j<s.towers.length*3;j++){
    const slot=Math.floor(j/9)*3+j%3;
    if(slot>=s.towers.length)continue;
    if(!s.towers[slot])b.build(slot,plan[slot%plan.length]);else b.upgrade(slot);
  }
  if(w===b.realm.waves-1){for(let n=0;n<s.towers.length;n++)b.evolve(n,1)}
  assert(b.launch());
  for(let k=0;k<18000&&s.phase==='fight';k++){
    b.step(1/60);
    if(k%30||s.phase!=='fight')continue;
    const target=s.monsters.find(m=>m.type===5)||s.monsters[0];
    if(target?.dist>310){
      b.command(target.x,target.y);
      if(s.hero.energy>=100)b.ultimate();
      if(target.type===5||s.monsters.length>2)b.spell(1,target.x,target.y);
      if(target.dist>660)b.spell(0);
    }
  }
  if(s.phase==='lost')break;
 }
 return [s.phase==='won',s.hp,s.cleared];
}

for(let d=0;d<3;d++){
  let runs=0,perfect=0;
  const failures=[];
  for(let i=0;i<Realms.length;i++){
    let cleared=false;
    search: for(let p=0;p<plans.length;p++)for(const hero of [0,1]){
      const [ok,hp,waves]=stage(i,d,p,hero);runs++;
      if(ok){
        assert.equal(waves,Realms[i].waves);
        if(hp===20)perfect++;
        cleared=true;break search;
      }
    }
    if(!cleared)failures.push(i+1);
  }
  console.log({d,level:[1,15,40][d],runs,perfect,failures});
  assert.deepEqual(failures,[]);
}
