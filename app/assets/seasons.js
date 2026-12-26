'use strict';
// The device calendar selects an event. It never invalidates a completed tier.
const Seasons=(()=>{
  const catalog=[
    [['شب کریسمس','Christmas Eve'],'snow','#abebff',4],
    [['شکوفه‌های نوروز','Nowruz Bloom'],'rose','#ffbcea',5],
    [['جشن آفتاب','Solstice'],'dune','#ffdf8a',7],
    [['ماه هالووین','Halloween Moon'],'night','#e6aaff',8]
  ];
  const products=['pass_yule','pass_nowruz','pass_sun','pass_moon'];
  const current=d=>Math.floor(((d.getMonth()+1)%12)/3);
  function init(p,date=new Date()){
    const c=p.command;
    c.seasons=catalog.map((_,i)=>c.seasons?.[i]||{xp:0,free:[],special:[],goals:{},claims:{}});
    c.active=current(date);
  }
  const tier=a=>Math.min(50,1+Math.floor(a.xp/60));
  function progress(p,key,n){
    const c=p.command,a=c.seasons[c.active];
    const amount={waves:10,wins:40,bosses:10}[key]||0;
    a.xp=Math.min(2940,a.xp+n*amount);
  }
  function gift(level,premium){
    return level%5===0?['boxes',premium?2:1]:['dust',(premium?12:4)+Math.floor(level/5)];
  }
  function claim(p,level,premium=false,owned=[]){
    const c=p.command,a=c.seasons[c.active];
    if(!Number.isInteger(level)||level<1||level>tier(a))return false;
    if(premium&&!owned.includes(products[c.active]))return false;
    const claimed=premium?a.special:a.free;
    if(claimed[level])return false;
    const [kind,n]=gift(level,premium);
    p.profile[kind]+=n;claimed[level]=true;return true;
  }
  return {products,catalog,current,tier,init,progress,gift,claim};
})();
if(typeof module!=='undefined')module.exports=Seasons;
