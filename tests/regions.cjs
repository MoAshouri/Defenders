'use strict';
const assert=require('node:assert/strict');
const live=require('../app/assets/world.js');
function measure(source){
 const {Realms,Battle,wavePlan}=source,regular=new Set(),bosses=new Set();
 let count=0,core=0;
 for(const [id,r] of Realms.entries()){
  const b=new Battle(id);
  for(let w=1;w<=r.waves;w++)for(let k of wavePlan(id,w)){
    if(k===5){bosses.add(b.bossID());continue}
    regular.add(k);if(k<5)core++;count++;
  }
 }
 const result={regular:regular.size,bosses:bosses.size,count,core,share:+(core*100/count).toFixed(3),runs:[]};
 assert.equal(regular.size,80);assert.equal(bosses.size,15);
 for(let level of [23,40,60,80])for(const team of [[3,1,2,4,0],[1,2,3,7,6],[13,16,3,1,2]]){
   const b=new Battle(level),s=b.data,times=[];
   for(let w=1;w<=6;w++){
     for(let j=0;j<s.towers.length*3;j++){
       const n=3*Math.floor(j/9)+j%3;
       if(n>=s.towers.length)continue;
       if(!s.towers[n])b.build(n,team[n%team.length]);else b.upgrade(n);
     }
     const t=s.clock;b.launch();
     while(s.phase==='fight'&&s.clock-t<200)b.step(1/60);
     times.push(+(s.clock-t).toFixed(2));
     if(s.phase==='lost')break;
     if(s.phase==='gift')b.choose(0);
   }
   result.runs.push({level:level+1,team,times,hearts:s.castles,defeat:s.phase==='lost'?s.wave:null});
 }
 return result;
}
const current=measure(live);console.log(JSON.stringify(current,null,2));
for(const id of [23,40,60,80])assert.equal(new Set(live.wavePlan(id,1)).size,1);