'use strict';
// A separate, serializable battle. Never takes the campaign's save slot.
const Raid=(()=>{
  function init(k){
    k.defenses=Number.isSafeInteger(k.defenses)&&k.defenses>=0?k.defenses:0;
    k.truce=Number.isInteger(k.truce)?Math.max(0,Math.min(5,k.truce)):0;
    const r=k.raid;
    if(!r||!Array.isArray(r.units)||!Array.isArray(r.cool)||!['fight','lost','won'].includes(r.phase))k.raid=null;
  }
  function start(k){
    if(k.raid||k.truce)return false;
    const cap=12+2*k.levels[0]+k.levels[4]+(k.tech[3]?3:0);
    const rank=1+Math.min(9,k.defenses);
    k.raid={phase:'fight',rank,cap,hp:cap,units:[],lane:1,count:0,total:24,
      shot:0,bolt:null,wait:.6,freeze:0,flare:0,hit:0,cool:[0,0,0],kills:0,
      damage:18+2*k.levels[4]+(k.tech[5]?4:0),repairs:3+k.levels[0],frost:2+.25*k.levels[3]};
    return true;
  }
  function target(r,lane){
    return r.units.filter(m=>m.hp>0&&m.lane===lane).sort((a,b)=>b.pos-a.pos)[0];
  }
  function hurt(r,m,n){
    if(m.hp<=0)return;
    m.hp-=n;m.flash=.14;
    if(m.hp<=0)r.kills++;
  }
  function skill(r,i){
    if(r?.phase!=='fight'||![0,1,2].includes(i)||r.cool[i]>0)return false;
    if(i===2){
      if(r.hp>=r.cap)return false;
      r.hp=Math.min(r.cap,r.hp+r.repairs);
    }else{
      if(!r.units.some(m=>m.hp>0))return false;
      if(i===0){
        for(const m of r.units)hurt(r,m,38+r.damage);
        r.flare=.35;
      }else r.freeze=r.frost;
    }
    r.cool[i]=[10,12,16][i];return true;
  }
  function deploy(r){
    const n=r.count++,wave=Math.floor(n/8);
    // Scout an empty flank first, then pressure the less guarded routes.
    const order=[0,1,2].map(l=>({l,score:r.units.filter(m=>m.lane===l).length+
      (l===r.lane?1.1:0)+((l+n+r.rank)%3)*.23})).sort((a,b)=>a.score-b.score);
    const lane=order[n%4===0?1:0].l;
    const id=n===23?5:n%8===7?4:[0,1,2,3,0,2,1][(n+wave*2)%7];
    const hp=Math.round([38,30,64,46,120,238][id]*(1+(r.rank-1)*.065+wave*.06));
    r.units.push({id,lane,hp,max:hp,pos:0,flash:0});
    r.wait=n%8===7?3.4:1.36-.1*wave;
  }
  function step(r,dt){
    if(r?.phase!=='fight')return;
    for(const key of ['shot','freeze','hit','flare'])r[key]=Math.max(0,r[key]-dt);
    r.cool=r.cool.map(t=>Math.max(0,t-dt));
    if(r.bolt&&(r.bolt.life-=dt)<=0)r.bolt=null;
    if(r.count<r.total&&(r.wait-=dt)<=0)deploy(r);
    const enemy=target(r,r.lane);
    if(!r.shot&&enemy){
      r.shot=.35;r.bolt={pos:enemy.pos,lane:r.lane,life:.15};hurt(r,enemy,r.damage);
    }
    for(const m of r.units){
      m.flash=Math.max(0,m.flash-dt);
      if(m.hp<=0||r.freeze>0)continue;
      m.pos+=dt/[8.9,6.8,11,9,12,15][m.id];
      if(m.pos>=1){
        m.hp=0;r.hit=.28;
        r.hp=Math.max(0,r.hp-[2,2,3,3,5,10][m.id]);
      }
    }
    r.units=r.units.filter(m=>m.hp>0);
    if(!r.hp)r.phase='lost';
    else if(r.count===r.total&&!r.units.length)r.phase='won';
  }
  const spoils=r=>[90+r.rank*20,45+r.rank*6,12+r.rank];
  function settle(k){
    const r=k.raid;if(!r||r.phase==='fight')return false;
    if(r.phase==='won'){
      const goods=spoils(r);
      k.stock=k.stock.map((v,i)=>Math.min(9999999,v+goods[i]));
      k.defenses++;k.truce=5;
    }
    k.raid=null;return true;
  }
  return {init,start,step,target,skill,settle,spoils};
})();
if(typeof module!=='undefined')module.exports=Raid;
