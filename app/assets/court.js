'use strict';
const Court=(()=>{
  const C=Command,realm=()=>prefs.command;
  let section='main',sheet=0;
  const entries=[
    ['portrait',['چهره و لقب','Identity'],5,'#ffd692'],
    ['stats',['آمار نبرد','Battle stats'],0,'#82dffa'],
    ['medals',['دستاوردها','Milestones'],10,'#ffd466'],
    ['journal',['مأموریت‌ها','Missions'],13,'#acffc5'],
    ['album',['کارت‌های دشمن','Bestiary'],8,'#d3b9ff'],
    ['pass',['مسیر فصل','Season pass'],6,'#9bffdb'],
    ['festival',['رویداد فصل','Festival'],14,'#fdc9cf'],
    ['archive',['بایگانی فصل‌ها','All seasons'],7,'#ffcfa5'],
  ];
  let origin=null;
  function open(key='main',source=null){
    origin=key==='story'?source:null;
    if(key==='album')cardChoice=0;
    section=key;sheet=0;page='court';overlay='';cancelTouch();
  }
  function back(){if(section==='main')page='home';else if(section==='story')open('festival');else open()}
  function entry(y){
    button('commander',329,y,84,46,tr('فرمانده','Profile'),()=>open(),'dark',15);
    readyBadge(402,y+2,C.level(prefs)-realm().pay);
  }
  function main(){
    const y=92,l=C.level(prefs),p=prefs.profile,c=realm(),d=l-c.pay;
    panel(14,y,392,228);
    profileBadge(94,y+70,46);
    label(name(C.titles[c.title]),94,y+136,14,white,134);
    label(tr('فرمانده  •  سطح ','Commander  •  Lv. ')+num(l),263,y+47,20,gold,216);
    label(num(Inbox.display(2,p.xp))+tr(' تجربه',' XP'),263,y+80,16,white,207);
    rect(169,y+105,186,11,5,navy);
    rect(169,y+105,l===100?186:Math.max(1,p.xp%150*1.24),11,5,'#7ae1b0');
    label(l===100?tr('بالاترین سطح','Max level'):num(150-p.xp%150)+tr(' تجربه تا سطح بعد',' XP to next level'),263,y+136,13,aqua,214);
    const boxes=Math.floor(l/5)-Math.floor(c.pay/5);
    button('levelLoot',38,y+161,344,43,d?tr('دریافت  ','Claim  ')+num(d*4)+tr(' تکه',' shards')+(boxes?'  +  '+num(boxes)+tr(' صندوق',' chests'):''):tr('پاداش سطح دریافت شد','Level rewards claimed'),()=>{if(d)Inbox.single(()=>C.claimLevels(prefs),y+182)},d?'green':'dark',16);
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
      const locked=key!=='avatar'&&C.level(prefs)<C.ranks[i],chosen=i===c[key]&&!Collection.active(key);
      rect(x,v,w,b,10,chosen?'#235764':'#0c2241',chosen?gold:'#416789',chosen?2.5:1);
      hit(key+i,x,v,w,b,()=>{if(C.equip(prefs,key,i)){
        if(prefs.regalia)delete prefs.regalia[key];
        keep(true);
      }else Sound.play('deny')});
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
    button('claim'+i,292,y+(h-51)/2,100,41,got?tr('گرفتی','Claimed'):can?tr('دریافت','Claim'):tr('ناتمام','Pending'),()=>{if(can)Inbox.single(action,y+h/2)},can?'green':'dark',14);
    Inbox.seal(294,y+(h-34)/2,got,can);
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
    button('dailyLogin',36,225,348,40,taken?tr('پاداش امروز دریافت شد','Daily gift claimed'):tr('دریافت هدیهٔ ورود','Claim login reward'),()=>{if(!taken)Inbox.single(()=>C.login(prefs),245)},taken?'dark':'green',15);
    const h=(H-301)/5;
    if(sheet===2){
      const stage=c.story;
      if(stage===10){label(tr('ده سرزمین آزاد شد','Ten realms liberated'),210,365,20,gold);return}
      const i=Realms.findIndex(r=>r.chapter===stage);
      label(name(Chapters[stage]),210,310,21,gold);
      label(name(Chronicle.text[stage][0]),210,350,15,aqua,374);
      const done=Realms.some((r,j)=>r.chapter===stage&&prefs.stars[j]);
      sprite(bossOf(i).icon,210,442,131,130);
      label(tr('یک مرحلهٔ این سرزمین را ببر','Win a stage in this realm'),210,533,16);
      row(0,6,tr('پاداش داستان','Story reward'),+done,1,tr('یک صندوق','1 chest'),false,()=>C.quest(prefs,2,stage,Realms),565,86);return;
    }
    const period=c.periods[sheet];
    (sheet?C.weekly:C.daily).forEach(([key,goal,dust],i)=>row(i,[1,0,4,9,10][i],name(C.fields[key]),period.value[key]||0,goal,num(dust)+tr(' تکه',' shards'),period.claimed[i],()=>C.quest(prefs,sheet,i),285+i*h,h));
  }
  let cardChoice=0;
  function album(){
    const c=realm(),y=92,h=(H-356)/3;
    label(tr('کارت‌های به‌دست‌آمده  ','Cards found  ')+num(Object.keys(c.cards).length)+' / '+num(95),210,111,16,gold);
    for(let i=0;i<12;i++){
      const id=sheet*12+i;if(id>=95)break;
      const k=id<5?id:id+1,a=id>=80?Bosses[id-80]:Enemies[k];
      const x=17+i%4*97,z=y+43+Math.floor(i/4)*h,hot=cardChoice===id;
      rect(x,z,94,h-8,12,grad(z,z+h,id>=80?['#6c2a49','#271a2e']:['#284f70','#071c38']),hot?gold:c.cards[id]?'#8cf8dd':'#496583',hot?2.5:1);
      ctx.save();if(!c.cards[id])ctx.globalAlpha=.47;
      sprite(id>=80?a.icon:foeIcon(k),x+47,z+h*.39,82,Math.min(100,h-37));ctx.restore();
      label(name(a.name),x+47,z+h-24,13,white,87);
      if(c.cardPrizes[id])star(x+10,z+12,9);
      hit('monster'+id,x,z,94,h-8,()=>cardChoice=id);
    }
    const id=cardChoice,a=id>=80?Bosses[id-80]:Enemies[id<5?id:id+1],n=c.cards[id]||0;
    label(name(a.name)+'   •   '+tr('جان  ','HP  ')+num(a.hp)+'   •   '+tr('سرعت  ','Speed  ')+num(a.speed),210,H-199,16,gold,362);
    label(name(a.tip),210,H-166,15,white,368);
    row(0,8,n?tr('کارت آزاد شد','Card found'):tr('شکار برای کارت','Defeat to unlock'),n,id>=80?1:5,num(id>=80?15:5)+tr(' تکه',' shards'),c.cardPrizes[id],()=>C.master(prefs,id),H-143,76);
    arrows(H-61,8,i=>{sheet=i;cardChoice=i*12});
  }
  function banner(i,col){
    const t=prefs.calm||!detail()?0:time;
    ctx.save();ctx.translate(67,145);
    glow(0,0,57,col+'55');
    if(i===0){
      rect(-6,17,12,23,2,'#8e482d');
      for(let j=0;j<3;j++){
        const w=34-j*6,y=26-j*19;
        path([[-w,y],[0,y-39],[w,y]],grad(y-39,y,['#5be1cd','#0d6f69','#063852']));
        path([[-w,y],[-w+9,y-10],[-w+8,y-5],[0,y-10],[w,y]],'#cfedfc');
        for(let d of [-1,1])ellipse(d*(w-12),y-6,3,3,d===1?gold:'#fc6860');
      }
      star(0,-41,9,true);
      rect(-35,12,12,19,3,'#ffbd57','#734227',2);glow(-29,21,16,'#ffce858a');
    }else if(i===1){
      path([[-25,39],[-8,5],[13,-9],[21,-37]],'#83513b',6);
      path([[-10,7],[-24,-16],[-22,-28]],'#a56b4a',4);
      for(let [x,y] of [[-20,-21],[19,-27],[0,2],[23,6]]){
        ctx.save();ctx.translate(x,y);for(let j=0;j<5;j++){
          ctx.rotate(TAU/5);ellipse(0,7,5,8,grad(-2,14,['#ff6392','#ffe6ef']));
        }ellipse(0,0,4,4,'#ffcc57');ctx.restore();
      }
      path([[-19,34],[-35,15],[-19,20]],'#8aca44');
    }else if(i===2){
      glow(-8,-11,43,'#ffac42b0');ellipse(-8,-11,24,24,grad(-35,13,['#fff993','#ff861c']));
      for(let j=0;j<12;j++){const a=j*TAU/12+t*.16;path([[-8+26*Math.cos(a),-11+26*Math.sin(a)],[-8+33*Math.cos(a),-11+33*Math.sin(a)]],gold,2)}
      path([[-31,21],[33,21],[21,34],[-18,34]],'#9c4929');path([[6,-22],[6,21]],'#472247',3);
      path([[3,-19],[-25,16],[2,12]],white);path([[9,-10],[29,15],[9,12]],'#ff5951');
      path([[-36,35],[-10,38],[24,34],[36,36]],'#82edff',3);
    }else{
      rect(-5,-33,10,15,2,'#91bd54');
      for(let d of [-1,1,0])ellipse(d*16,4,20,25,grad(-21,28,['#ffdb57','#ff7b1f','#a43011']),'#853314',1);
      for(let d of [-1,1])path([[6*d,1],[20*d,-11],[20*d,1]],'#351234');
      path([[-15,11],[-6,16],[0,12],[7,17],[15,10]],'#361039',3);
      rect(-39,10,8,24,3,'#fff6b4');glow(-35,4,16,'#ff903588');ellipse(-35,4,4,7+Math.sin(t*6)*2,'#ffdc52');
    }
    if(i<2)for(let j=0;j<9;j++)ellipse(-40+(23*j)%82+3*Math.sin(j+t),-47+((j*23+t*15)%94),2.4,1.8,i?col:white);
    ctx.restore();
  }
  function ribbon(index=realm().active){
    const c=realm(),a=c.seasons[index],[title,,color]=Seasons.catalog[index];
    const l=Seasons.tier(a);
    rect(15,92,390,112,15,grad(92,203,[[['#165184','#102744'],['#763052','#272045'],['#963e20','#31203e'],['#532375','#19162f']][index][0],'#0b142d']),color,1.5);
    banner(index,color);crest(index,91,167,32);
    label(name(title),248,119,19,color,252);
    label(tr('سطح  ','Level  ')+num(l)+' / '+num(50)+'   •   '+num(a.xp)+tr(' تجربه',' XP'),248,151,15,white,254);
    rect(122,176,247,9,5,navy);
    rect(122,176,Math.max(2,l===50?247:247*(a.xp%60)/60),9,5,color);
    return a;
  }
  function pass(){
    const a=ribbon(),sku=Seasons.products[realm().active],owned=market.owned.includes(sku);
    label(tr('رایگان','Free'),151,258,15,'#94ffd3');
    label(tr('ویژه','Premium'),318,258,15,'#e8aaff');
    label(tr('موج ۱۰   •   غول ۱۰   •   پیروزی ۴۰ تجربه','Wave +10   •   Boss +10   •   Win +40 XP'),210,227,15,aqua,367);
    const h=(H-396)/5;
    for(let i=0;i<5;i++){
      const n=sheet*5+i+1,y=278+i*h,can=n<=Seasons.tier(a);
      rect(15,y,390,h-6,12,can?'#1e4263':'#0a1a33','#46638a');
      ellipse(45,y+h/2-3,18,18,navy,can?gold:'#536986');label(num(n),45,y+h/2-2,16,can?gold:white);
      for(const premium of [false,true]){
        const [kind,count]=Seasons.gift(n,premium),x=premium?237:73;
        const done=(premium?a.special:a.free)[n],available=can&&(!premium||owned);
        relicArt(kind==='boxes'?6:8,x+16,y+h/2-3,37);
        label(num(count),x+44,y+h/2-2,15,gold,26);
        button((premium?'plus':'free')+n,x+61,y+(h-46)/2,91,39,done?tr('گرفتی','Claimed'):available?tr('دریافت','Claim'):tr('قفل','Locked'),()=>{
          if(available&&!done)Inbox.single(()=>Seasons.claim(prefs,n,premium,market.owned),y+h/2);
        },available&&!done?(premium?'purple':'green'):'dark',14);
        Inbox.seal(x+62,y+h/2-14,done,available);
      }
    }
    arrows(H-111,10);
    const price=market.status==='ready'&&market.prices[sku],buy=price&&!owned&&window.DefendersMarket;
    const txt=owned?tr('مسیر ویژهٔ این فصل فعال است','This season’s premium track is active'):buy?
      tr('خرید دائمی این فصل   ','Unlock this season permanently   ')+price:
      tr('پیش‌نمایش   •   خرید در دسترس نیست','Preview   •   Purchases unavailable');
    button('premium',32,H-58,356,40,txt,()=>{
      if(buy)requestPurchase(sku);
    },buy?'orange':'dark',15);
  }
  function festival(){
    const c=realm(),a=ribbon(),h=(H-380)/4;
    label(tr('هر مأموریت یک صندوق و ۹۰ تجربهٔ فصل می‌دهد','Each mission awards one chest and 90 season XP'),210,236,15,aqua,362);
    Seasons.missions[c.active].forEach(([key,count,icon],i)=>{
      row(i,icon,name(C.fields[key]),a.goals[key]||0,count,tr('صندوق','Chest'),a.claims[i],()=>Seasons.eventGift(prefs,i),264+i*h,h);
    });
    const status=a.skin?(c.worn===c.active?tr('حذف ظاهر فصلی','Remove livery'):tr('استفاده از ظاهر فصلی','Equip livery')):tr('برای ظاهر فصلی، هر چهار مأموریت را بگیر','Claim all four missions for the seasonal livery');
    button('livery',16,H-101,223,44,a.skin?status:tr('ظاهر ویژه با ۴ مأموریت','Livery after 4 quests'),()=>{if(a.skin)keep(Seasons.wear(prefs))},a.skin?'green':'dark',14);
    button('seasonStory',247,H-101,157,44,tr('داستان فصل','Season story'),()=>open('story'),'purple',15);
    label(tr('این ظاهر روی دروازه‌ها و برج‌های نبرد دیده می‌شود','Applies to gates and towers in battle'),210,H-27,14,aqua,378);
  }
  function crest(i,x,y,w){
    const col=Seasons.catalog[i][2];
    ctx.save();ctx.translate(x,y);ctx.scale(w/42,w/42);
    path([[-16,-16],[16,-16],[15,7],[0,20],[-15,7]],['#194386','#941954','#a94814','#452663'][i]);
    path([[-16,-16],[16,-16],[15,7],[0,20],[-15,7],[-16,-16]],col,2);
    if(!i){
      for(let j=0;j<6;j++){ctx.rotate(TAU/6);path([[0,0],[0,12]],white,2);path([[-4,6],[0,9],[4,6]],col,1.5)}
    }else if(i===1){
      for(let j=0;j<5;j++){ctx.rotate(TAU/5);ellipse(0,7,4,5,col)}ellipse(0,0,4,4,gold);
    }else if(i===2){
      for(let j=0;j<8;j++){ctx.rotate(TAU/8);path([[0,7],[0,12]],gold,2)}ellipse(0,0,6,6,col);
    }else{
      ellipse(0,0,11,10,'#ff8c31');rect(-2,-14,4,6,1,'#99d442');
      for(const d of [-1,1])path([[3*d,0],[8*d,-5],[8*d,1]],navy);
      path([[-5,4],[0,6],[5,4]],navy,2);
    }
    ctx.restore();
  }
  function livery(){
    const i=realm().worn;
    if(i==null||!realm().seasons[i]?.skin)return;
    for(const [x,y] of battle.realm.keeps)crest(i,X(x)-26,Y(y)-29,32);
    for(const t of state.towers)if(t)crest(i,X(t.x)+12,Y(t.y)-9,17);
  }
  function archive(){
    const c=realm(),h=(H-294)/4;
    label(tr('فصل دلخواه را انتخاب کن و به پیشرفت ادامه بده','Pick a season and keep earning its rewards'),210,110,15,aqua,368);
    Seasons.catalog.forEach(([namePair,,col],i)=>{
      const a=c.seasons[i],v=139+i*h,mid=v+(h-12)/2,active=i===c.active;
      rect(14,v,392,h-12,15,grad(v,v+h,active?['#344f6d','#102442']:['#17263d','#07162c']),active?col:'#435976',active?2.3:1);
      glow(63,mid,43,col+'60');crest(i,63,mid,60);
      label(name(namePair),183,mid-15,17,col,160);
      label(tr('سطح ','Lv. ')+num(Seasons.tier(a))+' / '+num(50)+(market.owned.includes(Seasons.products[i])?tr('   •   ویژه','   •   Premium'):''),186,mid+14,14,white,164);
      button('season'+i,278,mid-22,113,41,active?tr('فعال','Active'):tr('انتخاب','Select'),()=>keep(Seasons.select(prefs,i)),active?'green':'blue',15);
    });
    button('calendar',17,H-143,187,43,tr('فصل تقویم','Calendar'),()=>keep(Seasons.select(prefs,null)),c.pinned==null?'green':'dark',15);
    button('openPass',216,H-143,187,43,tr('مسیر فصل','Season pass'),()=>open('pass'),'purple',16);
    label(tr('با تغییر فصل، جوایز و پیشرفت قبلی حفظ می‌شوند','Switching keeps all earned rewards and progress'),210,H-70,14,aqua,366);
    label(tr('تجربهٔ داستان برای فصل خودش ثبت می‌شود','Story XP stays with its original season'),210,H-37,14,white,356);
  }
  function story(){
    const index=origin??realm().active,a=ribbon(index),h=(H-310)/3;
    Seasons.tales[index].forEach(([id,level,fa,en],i)=>{
      const y=220+i*h,open=i<=(a.story||0);
      rect(16,y,388,h-8,13,'#0a2137ef',open?'#7ab6cc':'#405372');
      label(tr(fa,en),210,y+19,16,white,354);
      label(name(Trials.modes[id][0])+'   •   '+name(Realms[level].name),210,y+46,14,aqua,350);
      for(const legend of [false,true]){
        const node=Seasons.chapter(prefs,i,legend,market.owned,index);
        const got=a.claims[(legend?'legend':'tale')+i];
        const text=!open?tr('قفل','Locked'):!node?tr('نیاز به مسیر ویژه','Premium only'):legend?tr('افسانه‌ای','Legendary'):tr('عادی','Normal');
        button((legend?'legend':'tale')+i,27+legend*187,y+(h+12)/2,179,41,(got?'★  ':'')+text,()=>{
          if(node)Arena.tale(node);else if(open)Court.open(index===realm().active?'pass':'archive');
        },node?(legend?'purple':'green'):'dark',15);
      }
    });
    label(tr('اولین برد هر بخش یک صندوق دارد','First clear of each chapter awards a chest'),210,H-65,15,gold,375);
    label(tr('عادی ۶۰   •   افسانه‌ای ۱۲۰ تجربهٔ فصل','Normal +60   •   Legendary +120 season XP'),210,H-34,14,aqua,367);
  }
  function view(){
    sceneBase(section==='main'?tr('فرمانده','COMMANDER'):section==='story'?tr('داستان فصل','Season story'):name(entries.find(r=>r[0]===section)[1]),back);
    if(['main','journal','pass','medals','festival'].includes(section))Inbox.ticket();
    if(section==='main')main();
    if(section==='story')story();
    if(section==='archive')archive();
    if(section==='festival')festival();
    if(section==='pass')pass();
    if(section==='album')album();
    if(section==='journal')journal();
    if(section==='medals')medals();
    if(section==='stats')stats();
    if(section==='portrait')portrait();
  }
  return {livery,view,entry,back,open,animated:()=>['festival','pass','story'].includes(section)&&!prefs.calm&&detail()};
})();
