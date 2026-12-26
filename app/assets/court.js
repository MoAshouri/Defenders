'use strict';
const Court=(()=>{
  const C=Command,realm=()=>prefs.command;
  let section='main',sheet=0;
  const entries=[
    ['stats',['آمار نبرد','Battle stats'],0,'#82dffa'],
  ];
  function open(key='main'){
    section=key;sheet=0;page='court';overlay='';cancelTouch();
  }
  function back(){if(section==='main')page='home';else open()}
  function entry(y){
    button('commander',329,y,84,46,tr('فرمانده','Profile'),()=>open(),'purple',15);
    if(C.level(prefs)>realm().pay)star(404,y+2,10);
  }
  function main(){
    const y=92,l=C.level(prefs),p=prefs.profile,c=realm(),d=l-c.pay;
    panel(14,y,392,228);
    profileBadge(94,y+81,53);
    label(tr('فرمانده  •  سطح ','Commander  •  Lv. ')+num(l),263,y+47,20,gold,216);
    label(num(p.xp)+tr(' تجربه',' XP'),263,y+80,16,white,207);
    rect(169,y+105,186,11,5,navy);
    rect(169,y+105,l===100?186:Math.max(1,p.xp%150*1.24),11,5,'#7ae1b0');
    label(l===100?tr('بالاترین سطح','Max level'):num(150-p.xp%150)+tr(' تجربه تا سطح بعد',' XP to next level'),263,y+136,13,aqua,214);
    const boxes=Math.floor(l/5)-Math.floor(c.pay/5);
    button('levelLoot',38,y+161,344,43,d?tr('دریافت  ','Claim  ')+num(d*4)+tr(' تکه',' shards')+(boxes?'  +  '+num(boxes)+tr(' صندوق',' chests'):''):tr('پاداش سطح دریافت شد','Level rewards claimed'),()=>{if(d)keep(C.claimLevels(prefs))},d?'green':'dark',16);
    const h=(H-372)/4;
    entries.forEach(([id,title,icon,color],i)=>{
      const x=14+198*(i%2),z=337+Math.floor(i/2)*h;
      tile(x,z,192,h-13,pressed===id?'blue':'dark',15);
      glow(x+39,z+h/2-7,37,color+'54');
      relicArt(icon,x+39,z+h/2-7,Math.min(63,h*.77));
      label(name(title),x+125,z+h/2-6,16,color,117);
      hit(id,x,z,192,h-9,()=>open(id));
    });
    label(tr('پیشرفت روی همین دستگاه ذخیره می‌شود','Progress is stored on this device'),210,H-21,14,aqua,370);
  }
  function stats(){
    const c=realm(),totals={...c.stats,stars:completed()},h=(H-240)/8;
    Object.entries(C.fields).forEach(([key,title],i)=>{
      const x=14+(i%2)*198,y=93+Math.floor(i/2)*h;
      rect(x,y,192,h-7,12,i%4<2?'#0b223ce6':'#172f4ce6','#416789');
      label(name(title),x+71,y+h/2-4,14,aqua,126);
      label(num(totals[key]),x+159,y+h/2-4,16,gold,55);
    });
    label(tr('پیروزی با هر قهرمان','Wins by hero'),210,H-118,16,white);
    c.heroWins.forEach((v,i)=>{
      heroArt(i,35+i*50,H-70,47);label(num(v),35+i*50,H-28,15,gold,47);
    });
  }
  function view(){
    sceneBase(section==='main'?tr('فرمانده','COMMANDER'):name(entries.find(r=>r[0]===section)[1]),back);
    if(section==='main')main();
    if(section==='stats')stats();
  }
  return {view,entry,back,open};
})();
