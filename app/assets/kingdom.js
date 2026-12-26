'use strict';
// Persistent currency is independent of a battle's tower budget.
// Supply and progression use active play only, never the device clock.
const Kingdom=(()=>{
  const items=typeof module==='undefined'?Treasury:require('./rewards.js');
  const names=[
    ['قلعهٔ مرکزی','Citadel'],['معدن طلا','Gold Mine'],['آهنگری','Forge'],
    ['آکادمی جادو','Academy'],['سربازخانه','Barracks'],['تالار قهرمانان','Hero Hall'],
    ['آزمایشگاه عناصر','Element Lab'],['بازار','Market'],['معبد','Temple'],['بندر','Harbor']
  ];
  const goods=[['طلا','Gold'],['سنگ','Stone'],['بلور','Crystal']];
  const limit=5,available=4;
  const int=(x,max=9999999)=>Number.isSafeInteger(x)?Math.max(0,Math.min(x,max)):0;
  function init(p){
    const k=p.kingdom??={};
    const stars=p.stars.reduce((a,b)=>a+int(b,3),0);
    const starter=[460+stars*3,190+stars,40+Math.floor(stars/4)];
    k.stock=goods.map((_,i)=>int(k.stock?.[i]??starter[i]));
    k.levels=names.map((_,i)=>Math.max(i===0?1:0,int(k.levels?.[i],limit)));
    k.crates=int(k.crates??2,capacity(k));k.seconds=int(k.seconds,29);
    k.magic=[0,1].map(i=>int(k.magic?.[i],k.levels[3]));
    return k;
  }
  const capacity=k=>3+2*k.levels[0];
  const yieldOf=k=>[10+8*k.levels[1],4+2*k.levels[0],1+Math.floor(k.levels[0]/2)];
  function credit(k,items){k.stock=k.stock.map((v,i)=>int(v+items[i]))}
  function pay(k,price){
    if(!price||!price.every((v,i)=>k.stock[i]>=v))return false;
    k.stock=k.stock.map((v,i)=>v-price[i]);return true;
  }
  function tick(k,seconds){
    if(k.crates>=capacity(k))return false;
    k.seconds+=seconds;
    if(k.seconds<30)return false;
    k.seconds=0;k.crates++;return true;
  }
  function collect(k){
    if(!k.crates)return false;
    const loot=yieldOf(k).map(n=>n*k.crates);
    k.crates=0;credit(k,loot);return loot;
  }
  function reward(k,waves,won){
    const loot=[(14+3*k.levels[1])*waves+(won?55:0),6*waves+(won?24:0),waves+(won?7:0)];
    credit(k,loot);return loot;
  }
  function price(k,i){
    const level=k.levels[i];
    if(level>=limit||i>=available||i<0||!Number.isInteger(i))return null;
    const base=i===0?130:50+i*5;
    return [base*(level+1),Math.ceil(base*.4)*(level+1),i===0?12*level:Math.max(0,i-3)+5*level];
  }
  function gate(k,i){
    if(i>=available)return 'soon';
    if(k.levels[i]>=limit)return 'full';
    if(i&&k.levels[i]>=k.levels[0])return 'castle';
    if(!price(k,i)?.every((v,j)=>k.stock[j]>=v))return 'cost';
    return '';
  }
  function raise(k,i){
    if(gate(k,i)||!pay(k,price(k,i)))return false;
    k.levels[i]++;return true;
  }
  function temperRank(p,set,slot){
    const gear=items.stock(p,set)?.[slot];
    if(gear)for(let r=3;r>=0;r--)if(gear[r]>0)return r;
    return -1;
  }
  function temperCost(k,r){
    if(r<0||r>=4||r>=k.levels[2])return null;
    return [(r+1)**2*(60-5*k.levels[2]),0,4*(r+1)**2];
  }
  function temper(k,p,set,slot){
    const r=temperRank(p,set,slot);
    if(!pay(k,temperCost(k,r)))return false;
    const gear=items.stock(p,set)[slot];
    gear[r]--;gear[r+1]++;
    if(p.worn[slot]<r+1)items.equip(p,slot,r+1,set);
    return true;
  }
  const studyCost=r=>[40+20*r,0,5*(r+1)];
  function study(k,id){
    if(![0,1].includes(id)||k.magic[id]>=k.levels[3]||!pay(k,studyCost(k.magic[id])))return false;
    k.magic[id]++;return true;
  }
  // Capture benefits once, leaving restored or already running battles unchanged.
  function apply(k,s){
    s.realmBonus={magic:k.magic.slice()};
  }
  return {temperRank,temperCost,temper,studyCost,study,apply,init,names,goods,available,limit,price,gate,raise,tick,capacity,collect,yieldOf,reward};
})();
if(typeof module!=='undefined')module.exports=Kingdom;
