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
  function progress(p,key,n,source){
    const c=p.command,i=source??c.active,a=c.seasons[i];
    if(missions[i].some(([target])=>target===key))a.goals[key]=(a.goals[key]||0)+n;
    const amount={waves:10,wins:40,bosses:10}[key]||0;
    a.xp=Math.min(2940,a.xp+n*amount);
  }
  function gift(level,premium){
    return level%5===0?['boxes',premium?2:1]:['dust',(premium?12:4)+Math.floor(level/5)];
  }
  // Retain the legacy chest/shard base. Extra rewards are deterministic.
  function extra(index,level,premium){
    if(level%5===2)return {xp:premium?20:10};
    if(level%5!==3)return null;
    const step=Math.floor(level/5);
    return {set:[4,1,0,5][index],item:(step+index+(premium?3:0))%6,grade:step>=7?2:1};
  }
  function claim(p,level,premium=false,owned=[]){
    const c=p.command,a=c.seasons[c.active];
    if(!Number.isInteger(level)||level<1||level>tier(a))return false;
    if(premium&&!owned.includes(products[c.active]))return false;
    const claimed=premium?a.special:a.free;
    if(claimed[level])return false;
    const [kind,n]=gift(level,premium);
    const add=extra(c.active,level,premium);
    if(add?.xp)p.profile.xp+=add.xp;
    if(add?.set!=null){
      const stock=add.set?p.profile.collections[add.set-1]:p.profile.gear;
      stock[add.item][add.grade]++;
    }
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
    if(missions[c.active].every((_,j)=>a.claims[j]))a.skin=true;
    return true;
  }
  function wear(p){
    const c=p.command;
    if(!c.seasons[c.active].skin)return false;
    c.worn=c.worn===c.active?null:c.active;return true;
  }
  // Each chapter is built on a different trial rule and a fixed campaign map.
  const tales=[
    [[4,1,'کاروان هدیه را از میان برف عبور بده','Guide the gift wagon through the snow'],
     [5,2,'دیوار دزدهای فانوس را بشکن','Breach the lantern thieves’ fort'],
     [1,19,'پنج فرمانروا راه ستاره را بسته‌اند','Five rulers guard the winter star']],
    [[0,3,'راه باغ سلطنتی را باز کن','Enter the royal garden'],
     [8,6,'برای دفاع از جوانه‌ها شش برج برگزین','Draft six towers to shield the saplings'],
     [1,16,'پنج نگهبان زمستان را شکست بده','Break the grip of five winter guards']],
    [[5,8,'باروی خورشید را ویران کن','Break the sun fortress'],
     [0,12,'برکت‌های بندر را جمع کن','Gather the blessings of the port'],
     [8,14,'برای حفاظت از شعله شش برج برگزین','Draft six towers to shield the flame']],
    [[6,15,'در روشنایی ماه دوام بیاور','Endure the haunted moonlight'],
     [5,17,'دروازهٔ ارواح را بشکن','Breach the spirit gate'],
     [1,18,'نفرین پنج فرمانروا را بشکن','End the curse of five rulers']]
  ];
  function chapter(p,i,legendary,owned,index=p.command.active){
    const a=p.command.seasons[index],node=tales[index]?.[i];
    if(!a||!node||!Number.isInteger(i)||i>(a.story||0))return null;
    if(legendary&&!owned.includes(products[index]))return null;
    const [id,level]=node;
    return {season:index,part:i,legendary,level,id};
  }
  function complete(p,t){
    if(t?.season==null)return false;
    const a=p.command.seasons[t.season];
    if(!a||t.part>(a.story||0))return false;
    const key=(t.legendary?'legend':'tale')+t.part;
    if(a.claims[key])return false;
    a.story=Math.max(a.story||0,t.part+1);a.claims[key]=true;
    a.xp=Math.min(2940,a.xp+(t.legendary?120:60));p.profile.boxes++;return true;
  }
  return {extra,chapter,complete,tales,select,missions,eventGift,wear,products,catalog,current,tier,init,progress,gift,claim};
})();
if(typeof module!=='undefined')module.exports=Seasons;
