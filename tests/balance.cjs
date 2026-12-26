'use strict';
// Repeatable balance probe. No hero, spells or traps. Optional arguments select plan indices.
const {Battle,Realms,Towers}=require(process.env.SIM||'../app/assets/world.js');
const all=Array.from({length:Towers.length},(_,i)=>[i]);
const mixed=[3,1,2,4,0];
const candidates=[...all,mixed,[0,1,6,8,2],[9,3,2,11,8],[6,5,10,7,9],[7,8,5,0,4],[12,16,14,15,13,17],[17,8,15,7,3],[12,3,14,16,11]];
function slots(i,n,order){
  const indices=Array.from({length:n},(_,k)=>k);
  if(order===1)indices.reverse();
  if(order>1){
    let seed=127*i+12979*order;
    for(let k=n-1;k>0;k--){
      seed=(Math.imul(seed,1664525)+1013904223)>>>0;
      const j=seed%(k+1);[indices[k],indices[j]]=[indices[j],indices[k]];
    }
  }
  return indices;
}
function campaign(l,plan,order,difficulty=0){
  const b=new Battle(l),s=b.data;
  s.difficulty=difficulty;
  const sites=slots(l,s.towers.length,order);
  for(let w=1;w<=b.realm.waves;w++){
    for(let j=0;j<s.towers.length*3;j++){
      const n=Math.floor(j/9)*3+j%3,idx=sites[n];
      if(idx===undefined)continue;
      if(!s.towers[idx])b.build(idx,plan[n%plan.length]);else b.upgrade(idx);
    }
    if(!b.launch())throw Error('launch');
    let t=0;
    while(s.phase==='fight'&&++t<12000)b.step(1/60);
    if(s.phase==='fight')throw Error('Wave did not finish');
    if(s.phase==='lost')break;
    if(s.phase==='gift')b.choose(0);
  }
  return [+(s.phase==='won'),+(s.phase==='won'&&s.hp>=20),s.cleared,s.hp];
}
if(require.main===module){
if(process.env.PATCH)for(const [k,v] of Object.entries(JSON.parse(process.env.PATCH)))Object.assign(Towers[k],v);
for(const index of process.argv.length>2?process.argv.slice(2).map(Number):candidates.keys()){
 const plan=candidates[index],runs=[];
 for(let order=0;order<4;order++){
  const out=Realms.map((r,l)=>campaign(l,plan,order,Number(process.env.MODE||0)));
  runs.push(out.reduce((a,row)=>a.map((v,k)=>v+row[k]),[0,0,0,0]));
 }
 console.log(JSON.stringify({index,plan,wins:runs.reduce((a,r)=>a+r[0],0),perfect:runs.reduce((a,r)=>a+r[1],0),cleared:runs.reduce((a,r)=>a+r[2],0),orders:runs.map(r=>r[0])}));
}
}
module.exports={candidates,campaign};
