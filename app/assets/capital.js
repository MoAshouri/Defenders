'use strict';
// All new progress is nested under the existing kingdom. The save contains only data.
const Capital=(()=>{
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
  return {init,nodes,branches,cost,gate,learn};
})();
if(typeof module!=='undefined')module.exports=Capital;
