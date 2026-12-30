'use strict';
// All new progress is nested under the existing kingdom. The save contains only data.
const Capital=(()=>{
  const siege=typeof module==='undefined'?Raid:require('./raid.js');
  const branches=[['اقتصاد','Economy'],['دفاع','Defense'],['جادو','Magic'],['قهرمان','Heroes']];
  // Name, effect, required building, icon in the relic atlas.
  const nodes=[
    [['ضرب سکه','Mint'],['۵ طلای بیشتر در هر محموله','Gain 5 extra gold per batch'],0,7],
    [['انباری','Storage'],['ظرفیت ۳ محمولهٔ بیشتر','Store 3 additional batches'],1,9],
    [['سنگ‌بری','Masonry'],['۴ سنگ و ۱ بلور بیشتر در هر محموله','Gain 4 stone and 1 crystal per batch'],7,8],
    [['بارو','Ramparts'],['۲ سپر بیشتر برای دژهای هر نبرد','Start with 2 more shield points'],0,1],
    [['دیده‌بانی','Lookout'],['برد همهٔ برج‌ها ۵٪ بیشتر می‌شود','Extend the range of every tower by 5%'],4,2],
    [['فولاد','Steel'],['آسیب برج‌ها ۷٪ بیشتر می‌شود','Raise tower damage by 7%'],2,0],
    [['تمرکز','Focus'],['بازیابی هر دو جادو ۲ ثانیه سریع‌تر','Cut both spell cooldowns by 2 seconds'],0,4],
    [['شهاب','Comet'],['شهاب ۱۰٪ آسیب بیشتر می‌زند','Meteors deal 10% more damage'],3,10],
    [['هم‌افزایی','Synergy'],['ضربهٔ ترکیب‌های عنصری ۱۰٪ قوی‌تر می‌شود','Add 10% to elemental reaction hits'],6,11],
    [['انگیزه','Spirit'],['شروع نبرد با ۱۵ انرژی بیشتر برای قهرمان','Start with 15 more hero energy'],0,5],
    [['مربی','Mentor'],['هر آموزش در تالار ۲۰ تجربهٔ بیشتر می‌دهد','Each lesson grants 20 more XP'],5,12],
    [['اکتشاف','Explorer'],['پاداش منابع اعزام‌های جدید ۲۵٪ بیشتر است','New expeditions bring 25% more resources'],9,15]
  ];
  function init(k){
    siege.init(k);
    k.expeditions=(Array.isArray(k.expeditions)?k.expeditions:[]).filter(t=>t&&
      Number.isInteger(t.id)&&routes[t.id]&&Number.isInteger(t.hero)&&t.hero>=0&&t.hero<16&&
      Number.isInteger(t.left)&&t.left>=0&&t.left<=routes[t.id][1]&&Array.isArray(t.loot)&&t.loot.length===3&&
      t.loot.every(n=>Number.isSafeInteger(n)&&n>=0)).slice(0,2);
    k.returns=Number.isSafeInteger(k.returns)&&k.returns>0?k.returns:0;
    k.tech=Array.from({length:nodes.length},(_,i)=>k.tech?.[i]===true);
  }
  const cost=i=>[[65,20,4],[130,46,10],[220,85,20]][i%3];
  function gate(k,i){
    if(!Number.isInteger(i)||!nodes[i])return 'invalid';
    if(k.tech[i])return 'done';
    if(i%3&&!k.tech[i-1])return 'parent';
    if(k.levels[0]<i%3+1)return 'keep';
    if(!k.levels[nodes[i][2]])return 'build';
    return cost(i).some((n,j)=>n>k.stock[j])?'funds':'';
  }
  function learn(k,i){
    if(gate(k,i))return false;
    k.tech[i]=true;
    k.stock=k.stock.map((n,j)=>n-cost(i)[j]);
    return true;
  }
  // Destination, waves, required building, preferred heroes and base cargo.
  const routes=[
    [['درهٔ زمرد','Emerald Vale'],3,0,[0,1,8,12],[40,22,3]],
    [['کاروان نمک','Salt Caravan'],4,1,[1,2,9],[110,16,4]],
    [['برج یخی','Frost Spire'],5,3,[3,7,10],[52,16,16]],
    [['معدن متروک','Lost Quarry'],6,2,[4,6,11,14],[68,80,6]],
    [['فانوس سرخ','Crimson Beacon'],8,9,[2,5,13],[145,52,18]],
    [['گنج اژدها','Dragon Hoard'],10,8,[5,7,15],[230,80,22]]
  ];
  const away=(k,i)=>k.trip?.hero===i||k.expeditions.some(t=>t.hero===i);
  const slots=k=>k.levels[0]>=3?2:1;
  const available=(p,i,held)=>Number.isInteger(i)&&i>=0&&i<16&&i!==held&&i!==p.arena?.save?.ally?.id&&i!==p.arena?.save?.hero?.id&&i!==p.active&&!away(p.kingdom,i);
  function plan(k,id,hero){
    const [,left,,experts,base]=routes[id];
    const bonus=1+(experts.includes(hero)?.2:0)+(k.tech[11]?.25:0);
    return {id,hero,left,loot:base.map(n=>Math.floor(n*bonus))};
  }
  function send(p,id,hero,held){
    const k=p.kingdom;
    if(!Number.isInteger(id)||!routes[id]||!available(p,hero,held)||!k.levels[routes[id][2]]||
       k.expeditions.length>=slots(k)||k.expeditions.some(t=>t.id===id))return false;
    k.expeditions.push(plan(k,id,hero));return true;
  }
  function advance(k,waves){
    k.truce=Math.max(0,k.truce-waves);
    for(const t of k.expeditions)t.left=Math.max(0,t.left-waves);
  }
  function finish(p,id){
    const k=p.kingdom,index=k.expeditions.findIndex(t=>t.id===id&&t.left===0);
    if(index<0)return false;
    const [t]=k.expeditions.splice(index,1);
    k.stock=k.stock.map((n,i)=>Math.min(9999999,n+t.loot[i]));
    p.xp[t.hero]=Math.min(5900,p.xp[t.hero]+routes[t.id][1]*12);
    if(++k.returns%3===0)p.profile.boxes++;
    return true;
  }
  return {routes,away,slots,available,plan,send,advance,finish,init,nodes,branches,cost,gate,learn};
})();
if(typeof module!=='undefined')module.exports=Capital;
