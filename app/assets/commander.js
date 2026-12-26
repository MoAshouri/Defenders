'use strict';
// Commander XP continues the existing treasury progression.
const Command=(()=>{
  const level=p=>Math.min(100,1+Math.floor(p.profile.xp/150));
  const fields={
    waves:['موج کامل','Waves'],wins:['پیروزی','Victories'],kills:['شکار','Kills'],bosses:['غول شکست‌خورده','Bosses'],
    build:['ساخت برج','Towers built'],upgrade:['ارتقا','Upgrades'],evolve:['تکامل','Specializations'],spells:['جادو','Spells'],
    fusion:['واکنش عنصری','Reactions'],ultimate:['قدرت ویژه','Ultimates'],clean:['پیروزی بی‌نقص','Perfect wins'],trials:['برد چالش','Trials won'],
    losses:['شکست','Defeats'],trap:['تلهٔ فعال‌شده','Traps sprung'],stars:['ستاره','Stars'],days:['روز حضور','Login days']
  };
  const events=new Set(['kill','build','upgrade','evolve','trap','fusion','ultimate','meteor','blizzard']);
  function init(p){
    const c=p.command??={},old=p.profile.quests[2]?.counts;
    c.stats??={waves:old?.[0]||0,wins:old?.[1]||0};
    for(const key in fields)c.stats[key]??=0;
    c.avatar??=0;c.frame??=0;c.title??=0;
    c.heroWins??=Array(8).fill(0);c.pay??=0;
    return c;
  }
  function add(p,key,n=1){
    const c=p.command;
    c.stats[key]+=n;
  }
  function log(p,s,kind,type){
    if(!s||s.trial?.id===9)return;
    if(events.has(kind)){
      if(kind==='kill'){
        add(p,'kills');if(type===5)add(p,'bosses');
      }else add(p,kind==='meteor'||kind==='blizzard'?'spells':kind);
    }
    if(['prep','gift','won'].includes(kind))add(p,'waves',Math.max(0,s.cleared-s.rewardWave));
    if(kind==='lost')add(p,'losses');
    if(kind==='won'){
      add(p,'wins');p.command.heroWins[s.hero.id]++;
      if(s.trial)add(p,'trials');
      if(s.hp>=20)add(p,'clean');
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
    const count=key==='title'?titles.length:key==='frame'?frames.length:key==='avatar'?9:0;
    if(!Number.isInteger(i)||i<0||i>=count||key!=='avatar'&&level(p)<ranks[i])return false;
    p.command[key]=i;return true;
  }
  return {titles,frames,ranks,equip,level,fields,init,log,claimLevels};
})();
if(typeof module!=='undefined')module.exports=Command;
