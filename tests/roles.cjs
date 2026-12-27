'use strict';
// All teams receive the same 500-gold cap, three fixed sites and the same
// enemies. Leave unspent coins in the bank. Also report per-100-gold damage.
const {Battle,Towers,Realms}=require('../app/assets/world.js'),assert=require('node:assert/strict');
function test(k,pack,mixed){
  const b=new Battle(0),s=b.data;
  s.gold=500;s.wave=3;s.phase='fight';s.queue=[];s.delay=50;
  const list=k<0?[null,0,1]:mixed?[k,0,1]:[k];
  for(const [i,type] of list.entries())if(type!=null)assert(b.build(i,type));
  const spent=500-s.gold;
  const target=b.lanes[0],at={};target.place(510,at);
  s.towers.filter(Boolean).forEach((t,i)=>{t.x=at.x+i*12;t.y=at.y+55});
  for(let i=0;i<pack;i++){
    const m=b.spawn(2,0);m.hp=m.max=5000;m.dist=440-i*36;target.place(m.dist,m);
  }
  const units=s.monsters.slice(),strike=b.strike.bind(b),hits=new Set();
  let control=0,contacts=0;
  b.strike=(m,power,kind,...rest)=>{
    if(kind===k){contacts++;hits.add(m.id)}
    return strike(m,power,kind,...rest);
  };
  for(let i=0;i<300;i++){
    b.step(1/60);
    control+=s.monsters.filter(m=>m.slow>0||m.frozen>0).length/60;
  }
  const damage=Math.round(units.reduce((sum,m)=>sum+m.max-Math.max(0,m.hp),0));
  return {spent,damage,per100:Math.round(100*damage/spent),controlSeconds:+control.toFixed(2),contacts,covered:hits.size};
}
const removed=test(-1,8,true);
const report=Towers.map((t,k)=>({id:k,name:t.name[1],single:test(k,1,false),crowd:test(k,8,false),team:test(k,8,true)}));
assert(report[2].crowd.controlSeconds>0&&report[11].crowd.covered>1);
for(const row of report){
  row.damageDelta=row.team.damage-removed.damage;
  row.controlDelta=+(row.team.controlSeconds-removed.controlSeconds).toFixed(2);
  row.unspent=500-row.team.spent;
}
const difficult=[42,59,69,79,80,87,95,96];
function tryTeam(level,plan,order,gift){
  const b=new Battle(level-1),s=b.data,sites=s.towers.map((_,i)=>i);
  if(order===1)sites.reverse();
  if(order>1){
    let z=127*(level-1)+12979*order;
    for(let i=sites.length-1;i;i--){
      z=(Math.imul(1664525,z)+1013904223)>>>0;
      const j=z%(i+1);[sites[i],sites[j]]=[sites[j],sites[i]];
    }
  }
  for(let w=1;w<=b.realm.waves;w++){
    for(let j=0;j<sites.length*3;j++){
      const n=3*Math.floor(j/9)+j%3,i=sites[n];
      if(i==null)continue;
      if(s.towers[i])b.upgrade(i);else b.build(i,plan[n%plan.length]);
    }
    b.launch();
    for(let f=0;s.phase==='fight'&&f<12000;f++){
      b.step(1/60);
      const boss=s.monsters.find(m=>m.type===5),a=boss||s.monsters[0];
      if(a&&(s.monsters.length>=4||boss)&&a.dist>350){
        if(!s.spells[1])b.spell(1,a.x,a.y);
        if(a.dist>800&&!s.spells[0])b.spell(0);
      }
    }
    if(s.phase==='lost')return null;
    if(s.phase==='gift')b.choose(gift);
  }
  if(s.phase==='won')return {plan,order,gift,sites,hearts:s.castles};
}
const strategies={};
for(const id of difficult){
  const wins=strategies[id]=[];
  const teams=[[3,1,2,4,0],[3,1,2,10,0],[3,1,2,3,10],[1,3,2,1,5],[3,2,1,5,13],[3,2,1,4,11],[3,1,2,14,16],[1,2,3,0,7],[3,2,3,1,4]];
  outer:for(let order=0;order<10;order++)for(const team of teams){
    if(wins.some(p=>p.plan===team))continue;
    for(const gift of [0,1]){
      const win=tryTeam(id,team,order,gift);
      if(win){wins.push(win);break}
    }
    if(wins.length===2)break outer;
  }
  console.error(id,wins.length);
}
console.log(JSON.stringify({removed,report,strategies},null,2));
assert(Object.values(strategies).every(w=>w.length===2));