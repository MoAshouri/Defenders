'use strict';
// All counters belong to the same options snapshot as the campaign record.
const Treasury=(()=>{
  const metrics=['waves','wins','chests','merges','crafts'];
  const goals=[[3,1,1],[30,4,8,1,3],[75,12,25,5,12]];
  const prizes=[[4,7,3],[18,30,18,20,20],[50,60,45,75,60]];
  function period(d,weekly){
    const t=Date.UTC(d.getFullYear(),d.getMonth(),d.getDate())/86400000;
    return weekly?Math.floor((t+3)/7):t; // Local calendar days, Monday start, DST safe
  }
  function refresh(p,d=new Date()){
    for(let i=0;i<3;i++){
      const id=i===2?0:period(d,i);
      if(!p.quests[i]||id>p.quests[i].id)p.quests[i]={id,counts:metrics.map(()=>0),claimed:[]};
    }
  }
  // A family has a separate inventory for each slot and quality. Family 0
  // retains the original 2.x array so old inventories stay valid.
  const sets=[
    ['سلطنتی','Royal','power','#ffcd73'],['سپیده','Dawn','hp','#ff9586'],
    ['شکارچی','Hunter','range','#90ef92'],['بادپا','Zephyr','speed','#83e0ff'],
    ['ستاره','Stellar','recharge','#bbadff'],['خلأ','Void','ult','#f997ff']
  ];
  const stock=(p,set)=>set===0?p.gear:p.collections[set-1];
  const countSet=(p,set)=>p.worn.filter((r,k)=>r>=0&&p.family[k]===set).length;
  const synergy=(p,set)=>Math.floor(countSet(p,set)/2)*.04;
  function init(prefs){
    const p=prefs.profile??={
      xp:0,boxes:1,dust:16,quests:[],gear:Array.from({length:6},()=>[0,0,0,0,0]),
      worn:Array(6).fill(-1),skills:Array.from({length:16},()=>[0,0,0])
    };
    p.skills=Array.from({length:16},(_,i)=>Array.from({length:3},(_,j)=>Math.min(10,Math.max(0,p.skills?.[i]?.[j]|0))));
    p.family??=Array(6).fill(0);
    p.collections??=sets.slice(1).map(()=>Array.from({length:6},()=>Array(5).fill(0)));
    refresh(p);return p;
  }
  function count(p,k,n=1){
    refresh(p);for(const q of p.quests)q.counts[k]+=n;
  }
  function claim(p,t,k){
    refresh(p);const q=p.quests[t];
    if(!q||!goals[t][k]||q.claimed[k]||q.counts[k]<goals[t][k])return false;
    q.claimed[k]=true;p.dust+=prizes[t][k];p.xp+=10;return true;
  }
  function award(p,won,n=1,bonus=0){
    count(p,0,n);p.xp+=10*n;p.dust+=n;
    if(won){p.boxes+=1+bonus;p.xp+=60;p.dust+=8;count(p,1)}
  }
  function give(p,k,r,set){
    stock(p,set)[k][r]++;
    if(r>p.worn[k]){p.family[k]=set;p.worn[k]=r}
    return [k,r,set];
  }
  function open(p,rng=Math.random){
    if(!p.boxes)return null;
    p.boxes--;count(p,2);p.dust+=5;
    const k=Math.floor(rng()*6),r=rng();
    return give(p,k,r<.5?0:r<.78?1:r<.93?2:r<.99?3:4,Math.floor(rng()*sets.length));
  }
  function craft(p,k,set=0){
    if(!stock(p,set)?.[k]||p.dust<8)return false;
    p.dust-=8;count(p,4);give(p,k,0,set);return true;
  }
  function merge(p,k,r,set=0){
    const gear=stock(p,set);
    if(!gear?.[k]||!Number.isInteger(r)||r>=4||r<0||gear[k][r]<3)return false;
    gear[k][r]-=3;count(p,3);give(p,k,r+1,set);return true;
  }
  function equip(p,k,r,set=0){
    if(!stock(p,set)?.[k]?.[r])return false;
    p.family[k]=set;p.worn[k]=r;return true;
  }
  const points=(p,id,lv)=>Math.min(30,lv)-p.skills[id].reduce((a,b)=>a+b,0);
  function canTrain(p,id,k,lv){
    const row=p.skills[id];
    return row[k]<10&&points(p,id,lv)>0&&(!k||row[0]>=Math.ceil((row[k]+1)/2));
  }
  function train(p,id,k,lv){
    if(!canTrain(p,id,k,lv))return false;
    p.skills[id][k]++;return true;
  }
  function bonus(p,id){
    const [a,b,c]=p.skills[id],v=p.worn.map((r,i)=>r>=0&&stock(p,p.family[i])[i][r]?(r+1)*.04:0);
    const stats={power:1+v[0]+a*.03,hp:1+v[1]*2+b*.06,range:1+v[2],speed:1+v[3]*2,
      recharge:1+v[4]*2+c*.035,ult:1+v[5]*2+c*.04};
    sets.forEach((s,i)=>stats[s[2]]+=synergy(p,i));
    return stats;
  }
  return {sets,stock,countSet,synergy,init,refresh,goals,prizes,claim,award,open,craft,merge,equip,points,canTrain,train,bonus};
})();
if(typeof module!=='undefined')module.exports=Treasury;
