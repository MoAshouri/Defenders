'use strict';
// Persistent currency is independent of a battle's tower budget.
// The away reserve is separate from active town production and battle rewards.
const Kingdom=(()=>{
  const policy=typeof module==='undefined'?Capital:require('./capital.js');
  const items=typeof module==='undefined'?Treasury:require('./rewards.js');
  const names=[
    ['قلعهٔ مرکزی','Citadel'],['معدن طلا','Gold Mine'],['آهنگری','Forge'],
    ['آکادمی جادو','Academy'],['سربازخانه','Barracks'],['تالار قهرمانان','Hero Hall'],
    ['آزمایشگاه عناصر','Element Lab'],['بازار','Market'],['معبد','Temple'],['بندر','Harbor']
  ];
  const goods=[['طلا','Gold'],['سنگ','Stone'],['بلور','Crystal']];
  const limit=5,available=10;
  const int=(x,max=9999999)=>Number.isSafeInteger(x)?Math.max(0,Math.min(x,max)):0;
  function init(p){
    const k=p.kingdom??={};
    const stars=p.stars.reduce((a,b)=>a+int(b,3),0);
    const starter=[460+stars*3,190+stars,40+Math.floor(stars/4)];
    k.stock=goods.map((_,i)=>int(k.stock?.[i]??starter[i]));
    k.levels=names.map((_,i)=>Math.max(i===0?1:0,int(k.levels?.[i],limit)));
    policy.init(k);
    const a=k.reserve||{};
    k.reserve={stamp:int(a.stamp,Number.MAX_SAFE_INTEGER),carry:int(a.carry,interval-1),
      count:int(a.count,32),goods:goods.map((_,i)=>int(a.goods?.[i],int(a.count,32)*[55,18,4][i]))};
    k.style=looks.map((row,i)=>int(k.style?.[i],row.length-2));
    k.crates=int(k.crates??2,capacity(k));k.seconds=int(k.seconds,29);
    k.blessing=int(k.blessing,2);
    const trip=k.trip;
    if(!trip||!k.levels[9]||!Number.isInteger(trip.route)||!routes[trip.route]||
      !Number.isInteger(trip.hero)||trip.hero<0||trip.hero>=16||trip.hero===p.active)k.trip=null;
    else{
      trip.rank=Math.max(1,int(trip.rank,k.levels[9]));
      trip.left=int(trip.left,routes[trip.route][1]);
    }
    k.research=Array.from({length:27},(_,i)=>int(k.research?.[i],k.levels[6]));
    k.squad=int(k.squad,1);
    k.magic=[0,1].map(i=>int(k.magic?.[i],k.levels[3]));
    return k;
  }
  // Each row starts with the control label, followed by its selectable values.
  const looks=[
    [['سرزمین','Terrain'],['یشم','Jade'],['شکوفه','Bloom'],['مهتاب','Moon']],
    [['قلعه','Citadel'],['اصلی','Classic'],['زمرد','Emerald'],['یاقوت','Ruby']],
    [['پرچم','Flag'],['آبی','Blue'],['سرخ','Red'],['طلایی','Gold'],['بنفش','Violet']],
    [['تزئینات','Decor'],['ساده','Plain'],['باغچه','Garden'],['فواره','Fountain'],['فانوس','Lamps']],
    [['زمان','Time'],['خودکار','Auto'],['روز','Day'],['غروب','Dusk'],['شب','Night']],
    [['هوا','Sky'],['خودکار','Auto'],['صاف','Clear'],['باران','Rain'],['برف','Snow']]
  ];
  const interval=15*60*1000;
  function depart(k,now){
    k.reserve.stamp=Math.max(k.reserve.stamp,now);
  }
  function arrive(k,now){
    const a=k.reserve;
    if(!a.stamp||now<a.stamp)return 0;
    const delta=now-a.stamp+a.carry;
    a.stamp=0;
    const batches=Math.min(32-a.count,Math.floor(delta/interval));
    a.count+=batches;
    a.carry=a.count===32?0:delta%interval;
    a.goods=yieldOf(k).map((v,i)=>a.goods[i]+v*batches);
    return batches;
  }
  const capacity=k=>3+2*k.levels[0]+(k.tech[1]?3:0);
  const yieldOf=k=>[10+8*k.levels[1]+(k.tech[0]?5:0),4+2*k.levels[0]+(k.tech[2]?4:0),1+Math.floor(k.levels[0]/2)+Number(k.tech[2])];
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
  const pending=k=>yieldOf(k).map((n,i)=>n*k.crates+k.reserve.goods[i]);
  function collect(k){
    if(!k.crates&&!k.reserve.count)return false;
    const loot=pending(k);
    k.reserve.count=0;k.reserve.goods=[0,0,0];
    k.crates=0;credit(k,loot);return loot;
  }
  function reward(k,waves,won){
    policy.advance(k,waves);
    if(k.trip)k.trip.left=Math.max(0,k.trip.left-waves);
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
    const rank=k.levels[4],temple=k.levels[8];
    if(k.blessing===0)s.gold+=15*temple;
    if(k.blessing===1)s.hero.energy=Math.min(100,s.hero.energy+10*temple);
    if(k.tech[9])s.hero.energy=Math.min(100,s.hero.energy+15);
    s.realmBonus={tech:k.tech.slice(),winter:temple&&k.blessing===2?1+temple:0,research:k.research.slice(),magic:k.magic.slice(),shield:(k.squad?0:2*rank)+(k.tech[3]?2:0),archers:k.squad?15*rank:0};
  }
  const tuition=[70,15,3];
  const lesson=(k,p,id)=>k.levels[5]&&!policy.away(k,id)&&Number.isInteger(id)&&id>=0&&id<16?Math.min(5900-p.xp[id],25+15*k.levels[5]+(k.tech[10]?20:0)):0;
  function train(k,p,id){
    const xp=lesson(k,p,id);
    if(!(xp>0)||!pay(k,tuition))return false;
    p.xp[id]+=xp;return true;
  }
  function research(k,id){
    if(!Number.isInteger(id)||id<0||id>=k.research.length||k.research[id]>=k.levels[6]||!pay(k,studyCost(k.research[id])))return false;
    k.research[id]++;return true;
  }
  function rate(k,id){
    const n=k.levels[7];
    if(!n||!Number.isInteger(id)||id<0||id>5)return null;
    const [from,to,give,get]=[[0,1,60,17+n],[1,0,30,45+5*n],[0,2,80,2+n],
      [2,0,6,38+4*n],[1,2,32,2+n],[2,1,6,16+n]][id];
    return {from,to,give,get};
  }
  function trade(k,id){
    const offer=rate(k,id);if(!offer)return false;
    const {from,to,give,get}=offer;
    if(k.stock[from]<give||k.stock[to]+get>9999999)return false;
    k.stock[from]-=give;k.stock[to]+=get;return true;
  }
  const routes=[[['فانوس','Beacon'],3],[['آب‌سنگ','Reef'],6],[['جزیرهٔ مه','Mist Isle'],10]];
  function cargo(rank,route,boost=false){
    const w=routes[route][1];
    return {loot:[(12+rank*3)*w,(4+rank)*w,(1+Math.floor(rank/2))*w].map(v=>boost?Math.floor(v*1.25):v),xp:10*w};
  }
  function sail(k,p,hero,route,held){
    if(!k.levels[9]||k.trip||policy.away(k,hero)||hero===held||hero===p.arena?.save?.ally?.id||hero===p.arena?.save?.hero?.id||hero===p.active||!Number.isInteger(hero)||hero<0||hero>=16||!Number.isInteger(route)||!routes[route])return false;
    k.trip={hero,route,boost:k.tech[11],left:routes[route][1],rank:k.levels[9]};return true;
  }
  function claim(k,p){
    const t=k.trip;
    if(!t||t.left!==0)return false;
    const {loot,xp}=cargo(t.rank,t.route,t.boost);
    credit(k,loot);p.xp[t.hero]=Math.min(5900,p.xp[t.hero]+xp);k.trip=null;
    return true;
  }
  return {looks,depart,arrive,pending,routes,cargo,sail,claim,research,rate,trade,lesson,tuition,train,temperRank,temperCost,temper,studyCost,study,apply,init,names,goods,available,limit,price,gate,raise,tick,capacity,collect,yieldOf,reward};
})();
if(typeof module!=='undefined')module.exports=Kingdom;
