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
    if(c.pinned==null)c.active=current(date);
    else c.active=c.pinned;
  }
  function select(p,i,date=new Date()){
    if(i!==null&&(!Number.isInteger(i)||!catalog[i]))return false;
    p.command.pinned=i;p.command.active=i??current(date);return true;
  }
  const tier=a=>Math.min(50,1+Math.floor(a.xp/60));
  function progress(p,key,n){
    const c=p.command,a=c.seasons[c.active];
    if(missions[c.active].some(([target])=>target===key))a.goals[key]=(a.goals[key]||0)+n;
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
  const missions=[
    [['waves',12,4],['spells',10,10],['kills',250,0],['bosses',3,8]],
    [['build',20,9],['upgrade',12,2],['fusion',15,11],['wins',4,10]],
    [['kills',200,0],['ultimate',4,5],['trials',2,6],['clean',2,15]],
    [['trap',5,13],['evolve',3,3],['bosses',4,8],['wins',5,10]]
  ];
  function eventGift(p,i){
    const c=p.command,a=c.seasons[c.active],goal=missions[c.active][i];
    if(!goal||a.claims[i]||!(a.goals[goal[0]]>=goal[1]))return false;
    a.claims[i]=true;p.profile.boxes++;a.xp=Math.min(2940,a.xp+90);
    if(Object.keys(a.claims).length===4)a.skin=true;
    return true;
  }
  function wear(p){
    const c=p.command;
    if(!c.seasons[c.active].skin)return false;
    c.worn=c.worn===c.active?null:c.active;return true;
  }
  return {select,missions,eventGift,wear,products,catalog,current,tier,init,progress,gift,claim};
})();
if(typeof module!=='undefined')module.exports=Seasons;
