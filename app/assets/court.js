'use strict';
const Court=(()=>{
  const C=Command,realm=()=>prefs.command;
  let section='main',sheet=0;
  const entries=[
    ['portrait',['چهره و لقب','Identity'],5,'#ffd692'],
    ['stats',['آمار نبرد','Battle stats'],0,'#82dffa'],
    ['medals',['دستاوردها','Milestones'],10,'#ffd466'],
    ['journal',['مأموریت‌ها','Missions'],13,'#acffc5'],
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
    profileBadge(94,y+70,46);
    label(name(C.titles[c.title]),94,y+136,14,white,134);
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
  function portrait(){
    const c=realm(),y=88,h=(H-103)/600;
    profileBadge(103,y+59,47);
    label(name(C.titles[c.title]),264,y+44,20,gold,202);
    label(tr('سطح فرمانده  ','Commander level  ')+num(C.level(prefs)),264,y+81,16,aqua);
    function option(key,i,x,v,w,b){
      const locked=key!=='avatar'&&C.level(prefs)<C.ranks[i],chosen=i===c[key];
      rect(x,v,w,b,10,chosen?'#235764':'#0c2241',chosen?gold:'#416789',chosen?2.5:1);
      hit(key+i,x,v,w,b,()=>{if(C.equip(prefs,key,i))keep(true);else Sound.play('deny')});
      if(locked)label(tr('سطح ','Lv. ')+num(C.ranks[i]),x+w/2,v+b-12,12,aqua,w-4);
      return locked;
    }
    for(let i=0;i<9;i++){
      const x=20+i%5*77,z=y+125+(i>=5?65:0);
      option('avatar',i,x,z,70,58);
      if(i)heroArt(i-1,x+35,z+29,56);else ctx.drawImage(images.crest,x+11,z+5,48,48);
    }
    C.frames.forEach((col,i)=>{
      const x=19+64*i,z=y+258;
      option('frame',i,x,z,60,71);ellipse(x+30,z+25,16,16,navy,col,3);spark(x+30,z+25,9,col);
    });
    C.titles.forEach((title,i)=>{
      const x=20+i%2*194,z=y+344+Math.floor(i/2)*60*h;
      const locked=option('title',i,x,z,185,54*h);
      label(name(title),x+92,z+(locked?17:27)*h,15,locked?aqua:white,168);
    });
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
  function arrows(y,max,change=i=>sheet=i,at=sheet){
    for(const d of [-1,1])button('page'+d,d===1?342:22,y,56,41,d===1?'›':'‹',()=>change((at+max+d)%max),'blue');
    label(num(at+1)+' / '+num(max),210,y+21,16,white,160);
  }
  function row(i,icon,title,n,goal,prize,got,action,y,h){
    const can=!got&&n>=goal;
    rect(15,y,390,h-9,14,can?'#164739':'#091e37e8',can?'#8be7ac':'#416589');
    relicArt(icon,52,y+h*.45,Math.min(60,h*.73));
    label(title,183,y+h*.26,16,white,195);
    label(num(Math.min(n,goal))+' / '+num(goal)+'   •   '+prize,184,y+h*.55,13,aqua,196);
    rect(92,y+h*.73,182,5,2,navy);
    if(n)rect(92,y+h*.73,182*Math.min(1,n/goal),5,2,'#7ad8ae');
    button('claim'+i,292,y+(h-51)/2,100,41,got?tr('گرفتی','Claimed'):can?tr('دریافت','Claim'):tr('ناتمام','Pending'),()=>{if(can)keep(action())},can?'green':'dark',14);
  }
  function medals(){
    const c=realm(),list=C.badges.map((b,i)=>({...b,i}));
    const status=b=>c.medals[b.i]?2:c.stats[b.key]>=b.goal?0:1;
    list.sort((a,b)=>status(a)-status(b)||a.rank-b.rank||a.i-b.i);
    label(num(Object.keys(c.medals).length)+' / '+num(list.length)+tr(' نشان   •   هر نشان ۱۵ تجربه',' badges   •   15 XP each'),210,109,16,gold,370);
    const h=(H-207)/6;
    list.slice(sheet*6,sheet*6+6).forEach((b,i)=>row(i,b.icon,name(C.fields[b.key])+'   •   '+num(b.rank),c.stats[b.key],b.goal,num(b.dust)+tr(' تکه',' shards'),c.medals[b.i],()=>C.claimBadge(prefs,b.i),137+i*h,h));
    arrows(H-60,Math.ceil(list.length/6));
  }
  function journal(){
    C.refresh(prefs);
    const c=realm(),now=C.day(new Date()),taken=c.login.last>=now;
    [tr('روزانه','Daily'),tr('هفتگی','Weekly'),tr('داستان','Story')].forEach((v,i)=>
      button('questTab'+i,15+132*i,93,126,41,v,()=>sheet=i,i===sheet?'purple':'dark',16));
    const next=c.login.total%7;
    for(let i=0;i<7;i++){
      const x=43+56*i;
      rect(x-24,153,48,60,10,i<next?'#18604c':navy,i===next?gold:'#365b77');
      relicArt(i===6?6:8,x,173,35);
      label(num(i===6?2:5+i*2),x,199,13,gold);
    }
    button('dailyLogin',36,225,348,40,taken?tr('پاداش امروز دریافت شد','Daily gift claimed'):tr('دریافت هدیهٔ ورود','Claim login reward'),()=>{if(!taken)keep(C.login(prefs))},taken?'dark':'green',15);
    const h=(H-301)/5;
    if(sheet===2){
      const stage=c.story;
      if(stage===10){label(tr('ده سرزمین آزاد شد','Ten realms liberated'),210,365,20,gold);return}
      const i=Realms.findIndex(r=>r.chapter===stage);
      label(name(Chapters[stage][0]),210,310,21,gold);
      label(name(Chronicle.text[stage][0]),210,350,15,aqua,374);
      const done=Realms.some((r,j)=>r.chapter===stage&&prefs.stars[j]);
      sprite(bossOf(i).icon,210,442,131,130);
      label(tr('یک مرحلهٔ این سرزمین را ببر','Win a stage in this realm'),210,533,16);
      row(0,6,tr('پاداش داستان','Story reward'),+done,1,tr('یک صندوق','1 chest'),false,()=>C.quest(prefs,2,stage,Realms),565,86);return;
    }
    const period=c.periods[sheet];
    (sheet?C.weekly:C.daily).forEach(([key,goal,dust],i)=>row(i,[1,0,4,9,10][i],name(C.fields[key]),period.value[key]||0,goal,num(dust)+tr(' تکه',' shards'),period.claimed[i],()=>C.quest(prefs,sheet,i),285+i*h,h));
  }
  function view(){
    sceneBase(section==='main'?tr('فرمانده','COMMANDER'):name(entries.find(r=>r[0]===section)[1]),back);
    if(section==='main')main();
    if(section==='journal')journal();
    if(section==='medals')medals();
    if(section==='stats')stats();
    if(section==='portrait')portrait();
  }
  return {view,entry,back,open};
})();
