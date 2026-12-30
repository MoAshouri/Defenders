'use strict';
// Commander XP continues the existing treasury progression.
const Command=(()=>{
  const cycle=typeof module==='undefined'?Seasons:require('./seasons.js');
  const level=p=>Math.min(100,1+Math.floor(p.profile.xp/150));
  const fields={
    waves:['موج کامل','Waves'],wins:['پیروزی','Victories'],kills:['شکار','Kills'],bosses:['غول شکست‌خورده','Bosses'],
    build:['ساخت برج','Towers built'],upgrade:['ارتقا','Upgrades'],evolve:['تکامل','Specializations'],spells:['جادو','Spells'],
    fusion:['واکنش عنصری','Reactions'],ultimate:['قدرت ویژه','Ultimates'],clean:['پیروزی بی‌نقص','Perfect wins'],trials:['برد چالش','Trials won'],
    losses:['شکست','Defeats'],trap:['تلهٔ فعال‌شده','Traps sprung'],stars:['ستاره','Stars'],days:['روز حضور','Login days']
  };
  const events=new Set(['kill','build','upgrade','evolve','trap','fusion','ultimate','meteor','blizzard']);
  function init(p,date=new Date()){
    const c=p.command??={},old=p.profile.quests[2]?.counts;
    cycle.init(p,date);
    c.stats??={waves:old?.[0]||0,wins:old?.[1]||0};
    for(const key in fields)c.stats[key]??=0;
    c.login??={last:0,total:0};c.story??=0;
    refresh(p,date);
    c.cards??={};c.cardPrizes??={};
    c.medals??={};
    c.avatar??=0;c.frame??=0;c.title??=0;
    c.heroWins=Array.from({length:16},(_,i)=>c.heroWins?.[i]||0);c.pay??=0;
    return c;
  }
  function add(p,key,n=1,source){
    const c=p.command;
    c.stats[key]+=n;cycle.progress(p,key,n,source);
    if(daily.some(q=>q[0]===key)){
      refresh(p);
      for(const q of c.periods)q.value[key]=(q.value[key]||0)+n;
    }
  }
  function log(p,s,kind,type,boss,limit=20){
    if(!s||s.trial?.id===9)return;
    const credit=(key,n=1)=>add(p,key,n,s.trial?.season);
    // A site placed before the wave counts once, only if still standing at launch.
    if(kind==='build'&&s.phase==='prep')return;
    if(kind==='wave')for(const t of s.towers)if(t?.pendingBuild){
      delete t.pendingBuild;credit('build');
    }
    if(events.has(kind)){
      if(kind==='kill'){
        credit('kills');if(type===5)credit('bosses');
        const id=type===5?80+boss:type>5?type-1:type;
        if(Number.isInteger(id)&&id>=0&&id<95){
          const cards=p.command.cards;
          cards[id]=(cards[id]||0)+1;
        }
      }else credit(kind==='meteor'||kind==='blizzard'?'spells':kind);
    }
    if(['prep','gift','won'].includes(kind))credit('waves',Math.max(0,s.cleared-s.rewardWave));
    if(kind==='lost')credit('losses');
    if(kind==='won'){
      cycle.complete(p,s.trial);
      credit('wins');p.command.heroWins[s.hero.id]++;
      if(s.ally)p.command.heroWins[s.ally.id]++;
      if(s.trial)credit('trials');
      if(s.castles?.length&&s.castles.every(hp=>hp===limit))credit('clean');
    }
  }
  function claimLevels(p){
    const c=p.command,l=level(p);
    if(l<=c.pay)return false;
    p.profile.dust+=4*(l-c.pay);
    p.profile.boxes+=Math.floor(l/5)-Math.floor(c.pay/5);
    c.pay=l;return true;
  }
  const titles=[
    ['نگهبان','Guardian'],['پیشتاز','Vanguard'],['شوالیه','Knight'],['دژبان','Warden'],
    ['فرمانروای سپیده','Dawnlord'],['شکارچی اژدها','Dragon hunter'],['فاتح','Conqueror'],['اسطوره','Legend']
  ];
  const frames=['#ffc35a','#63ffd9','#dc96ff','#ff776a','#94caff','#faffbc'];
  const ranks=[1,3,7,12,20,35,60,100];
  function equip(p,key,i){
    const count=key==='title'?titles.length:key==='frame'?frames.length:key==='avatar'?17:0;
    if(!Number.isInteger(i)||i<0||i>=count||key!=='avatar'&&level(p)<ranks[i])return false;
    p.command[key]=i;return true;
  }
  const milestones=[1,3,5,10,20,35,50,75,100,150];
  const badges=Object.keys(fields).slice(0,12).flatMap((key,i)=>
    milestones.map((n,j)=>({key,rank:j+1,goal:n*[3,1,25,1,3,2,1,2,3,1,1,1][i],dust:2+j,icon:[1,10,0,8,9,2,3,4,11,5,15,12][i]})));
  function claimBadge(p,i){
    const c=p.command,b=badges[i];
    if(!Number.isInteger(i)||!b||c.medals[i]||c.stats[b.key]<b.goal)return false;
    c.medals[i]=true;p.profile.dust+=b.dust;p.profile.xp+=15;return true;
  }
  const daily=[['waves',3,12],['kills',30,10],['spells',2,9],['build',5,8],['wins',1,15]];
  const weekly=[['waves',35,40],['kills',480,55],['spells',30,36],['build',60,35],['wins',5,50]];
  const day=d=>Date.UTC(d.getFullYear(),d.getMonth(),d.getDate())/86400000;
  function refresh(p,date=new Date()){
    const c=p.command,t=day(date);c.periods??=[];
    [t,Math.floor((t+3)/7)].forEach((id,i)=>{
      if(!c.periods[i]||c.periods[i].id<id)c.periods[i]={id,value:{},claimed:{}};
    });
  }
  function login(p,d=new Date()){
    const c=p.command,t=day(d);
    if(c.login.last>=t)return false;
    c.login.last=t;c.login.total++;add(p,'days');
    if(c.login.total%7===0)p.profile.boxes+=2;
    else p.profile.dust+=5+2*((c.login.total-1)%7);
    p.profile.xp+=12;return true;
  }
  function quest(p,tab,i,realms,d=new Date()){
    const c=p.command;
    if(tab===2){
      if(c.story!==i||i>=10||!realms.some((r,j)=>r.chapter===i&&p.stars[j]>0))return false;
      c.story++;p.profile.boxes++;p.profile.xp+=50;return true;
    }
    refresh(p,d);
    const q=c.periods[tab],task=[daily,weekly][tab]?.[i];
    if(!task||q.claimed[i]||!(q.value[task[0]]>=task[1]))return false;
    q.claimed[i]=true;p.profile.dust+=task[2];p.profile.xp+=tab?45:15;return true;
  }
  function master(p,id){
    const c=p.command;
    if(!(c.cards[id]>=(id>=80?1:5))||c.cardPrizes[id])return false;
    c.cardPrizes[id]=true;p.profile.dust+=id>=80?15:5;return true;
  }
  return {titles,master,daily,weekly,day,refresh,login,quest,badges,claimBadge,frames,ranks,equip,level,fields,init,log,claimLevels};
})();
if(typeof module!=='undefined')module.exports=Command;
