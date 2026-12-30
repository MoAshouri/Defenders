'use strict';
const Council=(()=>{
  const C=Capital,realm=()=>prefs.kingdom;
  const inks=['#ffda75','#8bd6ff','#ddb3ff','#aff89e'];
  let section=-1,selected=0;
  const labels=[['تحقیقات','Research'],['اعزام','Missions'],['دفاع از شهر','Defend'],['طراحی شهر','Design']];
  const keys=['tree','missions','defense','design'],styles=['purple','blue','red','green'];
  let envoy=0;
  function chooseHero(step){
    for(let j=0;j<16;j++){
      envoy=(envoy+16+step)%16;
      if(C.available(prefs,envoy,saved?.hero?.id))break;
    }
  }
  function open(id){
    section=id;selected=0;cancelTouch();
    if(id===1){
      const trips=realm().expeditions;
      selected=(trips.find(t=>!t.left)||trips[0])?.id??0;
      envoy=-1;chooseHero(1);
    }
  }
  function back(){
    if(fighting){pause();return true}
    if(section<0)return false;
    open(-1);return true;
  }
  function menu(top,h,inside=false){
    const k=realm();
    labels.forEach((title,i)=>{
      const x=inside?32+i%2*182:i%2?302:18;
      const y=inside?top+13+(i>>1)*50:top+h*.144-44+(i>>1)*46;
      if(inside)button(keys[i],x,y,174,41,name(title),()=>open(i),styles[i],15);
      else{
        const selected=pressed===keys[i];
        rect(x,y+4,100,37,11,'#14223660');
        rect(x,y+1,100,36,11,grad(y,y+37,selected?['#9b7038','#5d3620']:['#294e72','#0b2544']),'#ffe0a2',1.5);
        path([[x+12,y+5],[x+88,y+5]],'#ffffff3c',1);
        label(name(title),x+50,y+19,14,white,86);
        hit(keys[i],x,y-2,100,43,()=>open(i));
      }
      if((i===2&&!k.truce)||(i===1&&k.expeditions.some(t=>!t.left)))star(x+(inside?110:92),y+3,9);
    });
  }
  function frame(title){
    const y=(H-622)/2;
    buttons.length=0;rect(0,0,W,H,0,'#021021ce');
    panel(10,y,400,622);
    button('closeCouncil',342,y+15,49,39,'‹',back,'dark');
    label(title,197,y+36,21,gold,270);
    rect(28,y+68,364,37,12,'#081a31','#4e7794');
    City.amounts(realm().stock,210,y+87,350);
    return y;
  }
  function tree(){
    const k=realm(),y=frame(tr('درخت تحقیقات','RESEARCH TREE'));
    for(let c=0;c<4;c++){
      const x=69+94*c;
      label(name(C.branches[c]),x,y+133,15,inks[c],89);
      for(let j=0;j<3;j++){
        const i=c*3+j,b=y+190+j*90,done=k.tech[i],hot=i===selected;
        if(j)path([[x,b-55],[x,b-31]],k.tech[i-1]?gold:'#537190',4);
        rect(x-42,b-35,84,73,13,done?'#164b40':hot?'#224e73':'#081e39',hot?gold:done?'#76d797':'#4d7291',hot?2.6:1.2);
        if(hot)glow(x,b-9,38,inks[c]+'4d');
        ctx.save();if(C.gate(k,i)&&!done&&!hot)ctx.globalAlpha=.53;
        relicArt(C.nodes[i][3],x,b-12,44);ctx.restore();
        label(name(C.nodes[i][0]),x,b+21,13,done?'#aaffbc':white,75);
        if(done)star(x+28,b-21,8);
        else if(!C.gate(k,i))ellipse(x+29,b-23,4,4,'#85f99e',gold);
        hit('node'+i,x-43,b-36,86,76,()=>selected=i);
      }
    }
    const i=selected,def=C.nodes[i],status=C.gate(k,i);
    rule(210,y+428,157);
    label(name(def[0])+'   •   '+num(k.tech.filter(Boolean).length)+tr(' از ۱۲',' of 12'),210,y+454,18,gold,340);
    label(name(def[1]),210,y+487,15,white,354);
    const reason={done:tr('پژوهش تکمیل شده','Already researched'),keep:tr('نیاز به قلعهٔ سطح ','Requires Citadel level ')+num(1+i%3),
      build:tr('نیاز به ساخت ','Build the ')+name(Kingdom.names[def[2]]),funds:tr('منابع کافی نیست','Need more supplies')};
    if(status==='parent')reason.parent=tr('ابتدا پژوهش ','Research first • ')+name(C.nodes[i-1][0]);
    if(!k.tech[i])City.amounts(C.cost(i),210,y+523,286,true);
    else label(tr('اثر دائمی   •   برای نبردهای تازه','Permanent   •   Applies to new battles'),210,y+523,13,aqua,330);
    button('learn',44,y+551,332,46,status?reason[status]:tr('انجام پژوهش','Research'),()=>{
      if(!status)keep(C.learn(k,i));
    },status?'dark':'green',16);
  }
  function missions(){
    const k=realm(),y=frame(tr('مأموریت‌های زمینی','EXPEDITIONS'));
    const id=selected,[title,waves,need,experts]=C.routes[id],trip=k.expeditions.find(t=>t.id===id);
    const hero=trip?trip.hero:envoy;
    const cargo=trip||C.plan(k,id,hero);
    ctx.save();rounded(28,y+119,364,170,13);ctx.clip();
    ctx.drawImage(images.worldmap,0,550,1024,478,28,y+119,364,170);
    rect(28,y+119,364,170,0,'#04173550');ctx.restore();
    const pins=[[71,243],[167,224],[320,246],[244,183],[105,158],[308,147]];
    path(pins.map(([x,z])=>[x,y+z]),'#1a355e',5);
    path(pins.map(([x,z])=>[x,y+z]),'#ffdf99',2);
    pins.forEach(([x,z],i)=>{
      const active=k.expeditions.find(t=>t.id===i);
      if(i===id)glow(x,y+z,36,'#ffec7bcc');
      ellipse(x,y+z,19,19,active?(active.left?'#574394':'#17794e'):k.levels[C.routes[i][2]]?'#17385b':'#4d4c50',i===id?gold:'#fff',i===id?4:1.4);
      if(active)heroArt(active.hero,x,y+z,34);else label(num(i+1),x,y+z,17,white);
      if(active&&!active.left)star(x+14,y+z-14,10);
      hit('route'+i,x-23,y+z-23,46,46,()=>selected=i);
    });
    label(name(title)+'   •   '+num(waves)+tr(' موج',' waves'),210,y+315,19,gold,343);
    heroArt(hero,131,y+373,67,Heroes.rank(prefs.xp[hero]));
    label(name(Heroes.roster[hero][0]),247,y+359,17,white,136);
    label(num(waves*12)+tr(' تجربه',' XP'),247,y+387,15,aqua);
    if(!trip){
      button('envoyLeft',46,y+351,45,39,'‹',()=>chooseHero(-1),'dark');
      button('envoyRight',329,y+351,45,39,'›',()=>chooseHero(1),'dark');
    }
    City.amounts(cargo.loot,210,y+430,307);
    if(trip){
      rect(52,y+456,316,10,4,'#061a34');
      rect(52,y+456,Math.max(2,316*(1-trip.left/waves)),10,4,'#6beac4');
      label(trip.left?num(trip.left)+tr(' موج دیگر در نبرد تمام کن',' campaign waves remaining'):tr('مأموریت تمام شد','Mission complete'),210,y+490,15,white,334);
    }else{
      label(experts.includes(hero)?tr('تخصص مسیر فعال است • ۲۰٪ غنیمت بیشتر','Route specialist • 20% more cargo'):
        tr('متخصص‌ها • ','Specialists • ')+experts.map(i=>name(Heroes.roster[i][0])).join('  +  '),210,y+463,14,experts.includes(hero)?gold:aqua,347);
      label(k.levels[0]<3?tr('قلعهٔ سطح ۳ برای اعزام هم‌زمان دو قهرمان','Citadel level 3 unlocks a second expedition'):
        num(k.expeditions.length)+tr(' از ۲ گروه در مأموریت',' of 2 parties deployed'),210,y+492,14,white,348);
    }
    label(tr('صندوق جایزه پس از هر ۳ بازگشت','Bonus chest every 3 returns')+'  •  '+num(k.returns%3)+'/ '+num(3),210,y+524,13,gold,343);
    const locked=!k.levels[need],full=k.expeditions.length>=C.slots(k);
    const txt=trip?(trip.left?tr('بازگشت به شهر','Back to town'):tr('دریافت غنیمت','Claim rewards')):
      locked?tr('نیاز به ساخت ','Build the ')+name(Kingdom.names[need]):full?tr('گروه آزاد نداری','All parties deployed'):tr('اعزام قهرمان','Dispatch hero');
    button(trip?'recall':'dispatch',44,y+551,332,46,txt,()=>{
      if(trip){
        if(trip.left)return back();
        keep(C.finish(prefs,id));envoy=hero;
      }else if(!locked&&!full){
        keep(C.send(prefs,id,envoy,saved?.hero?.id));chooseHero(1);
      }
    },trip?(trip.left?'blue':'green'):locked||full?'dark':'orange',16);
  }
  let fighting=false,checkpoint=0;
  function pause(){
    if(!fighting)return;
    fighting=false;write('options',prefs);cancelTouch();
  }
  function update(dt){
    if(!fighting)return;
    const r=realm().raid,bolt=r.bolt,health=r.hp;
    Raid.step(r,dt);
    if(health>r.hp)Sound.play('deny');
    else if(r.bolt&&bolt!==r.bolt)Sound.play('shot',0);
    if(r.phase!=='fight'){pause();Sound.play(r.phase);return}
    if(time-checkpoint>2){write('options',prefs);checkpoint=time}
  }
  function defense(){
    const k=realm(),r=k.raid,y=frame(tr('دفاع از قلمرو','CITY DEFENSE'));
    const won=r?.phase==='won',lost=r?.phase==='lost';
    const title=won?tr('قلعه نجات یافت','Citadel saved'):lost?tr('دروازه شکست','Gate breached'):
      k.truce?tr('آتش‌بس','Ceasefire'):r?tr('نبرد متوقف شد','Defense paused'):tr('دشمن پشت دروازه است','Invaders at the gates');
    ctx.save();rounded(28,y+118,364,184,15);ctx.clip();
    ctx.drawImage(City.landscape(),28,y+118,364,275);
    rect(28,y+118,364,184,0,grad(y+118,y+302,['#07124567','#561f319c','#150d22cc']));
    City.building(0,210,y+231,148,k.levels[0]);
    if(!won&&!k.truce)for(const d of [-1,1])sprite(d===1?10:8,210+109*d,y+251,96,98,d===1);
    else for(let j=-1;j<=1;j++)star(210+j*48,y+270+12*Math.abs(j),21);
    ctx.restore();
    label(title,210,y+331,21,gold,345);
    if(won||lost){
      label(num(r.kills)+tr(' دشمن از ۲۴ دشمن شکست خورد',' of 24 raiders defeated'),210,y+379,17,white);
      if(won)City.amounts(Raid.spoils(r),210,y+433,300);
      else label(tr('ساختمان‌ها و منابع تو محفوظ هستند','Your buildings and resources are safe'),210,y+431,15,aqua,344);
    }else if(k.truce){
      label(num(k.truce)+tr(' موج تا حملهٔ بعدی',' waves until the next attack'),210,y+387,18,white);
      label(tr('برای پیشرفت، در نقشهٔ اصلی نبرد کن','Clear campaign waves to progress'),210,y+435,15,aqua);
    }else{
      label(tr('از سه راه ورودی در سه موج دفاع کن','Defend three approaches against three waves'),210,y+377,16,white,345);
      label(tr('برای هدف‌گیری، راه دشمن را لمس کن','Tap a lane to aim your archers'),210,y+413,16,aqua,335);
      label(tr('از رگبار، یخبندان و ترمیم استفاده کن','Use volley, freeze and repair'),210,y+446,16,aqua,335);
    }
    label(tr('دفاع موفق  ','Victories  ')+num(k.defenses)+(r?'    •    '+tr('جان  ','HP  ')+num(r.hp)+'/'+num(r.cap):''),210,y+506,15,gold,340);
    const action=won?tr('دریافت پاداش','Claim spoils'):lost?tr('تلاش دوباره','Retry'):r?tr('ادامهٔ دفاع','Resume defense'):k.truce?tr('بازگشت به شهر','Back to town'):tr('شروع دفاع','Defend the city');
    button('defend',43,y+545,334,50,action,()=>{
      if(k.truce)return back();
      if(won||lost)Raid.settle(k);
      if(!won){
        if(!k.raid)Raid.start(k);
        fighting=true;checkpoint=time;Sound.play('warn');
      }
      write('options',prefs);cancelTouch();
    },won?'green':k.truce?'blue':'orange',18);
  }
  function battlefield(){
    const k=realm(),r=k.raid,gate=189,end=H-162;
    const point=(lane,p)=>[210+(lane-1)*(131-55*p*p),end-p*(end-gate)];
    ctx.drawImage(City.landscape(),0,0,W,H);
    rect(0,0,W,H,0,grad(0,H,['#0c1d4a91','#61503340','#2d1126c2']));
    for(let i=0;i<3;i++){
      const pts=Array.from({length:17},(_,j)=>point(i,j/16));
      for(const [c,w] of [['#4735379a',67],['#efd99f',59],[i===r.lane?'#ffc452':'#bc8757',54]])path(pts,c,w);
      for(let j=0;j<15;j++){
        const [x,y]=point(i,(j+.5)/16);
        ellipse(x+Math.sin(j*3.8)*13,y,8,4,'#70442336');
      }
    }
    for(const d of [-1,1])City.building(4,210+d*108,154,81,Math.max(1,k.levels[4]));
    City.building(0,210,136,130,k.levels[0]);
    if(r.bolt){
      const to=point(r.bolt.lane,r.bolt.pos);
      path([[210,150],to],'#d9531f',5);path([[210,150],to],'#fffab9',2.5);spark(...to,12,gold);
    }
    for(const m of r.units){
      const [x,y]=point(m.lane,m.pos),size=m.id===5?83:m.id===4?67:55;
      ellipse(x,y+size*.31,size*.39,8,'#25142760');
      sprite(m.id+6,x,y+(prefs.calm?0:2*Math.sin(76*m.pos)),size,size,m.lane===2);
      if(m.flash)glow(x,y,33,'#fff595aa');
      rect(x-22,y-size*.49,44,6,3,'#151832');
      rect(x-21,y-size*.49+1,42*m.hp/m.max,4,2,r.freeze?'#80edff':'#ff4d46');
    }
    if(r.freeze)rect(0,70,W,H-192,0,'#69bdff4d');
    if(r.flare&&!prefs.calm)for(let j=0;j<17;j++){
      const x=j*25,y=(H-170)*(1-r.flare/.35)+65+(j%3)*20;
      path([[x-7,y-46],[x,y]],'#fffba5',3);spark(x,y,9,gold);
    }
    if(r.hit&&!prefs.calm)rect(0,0,W,H,0,'#f23c2e53');
    rect(0,0,W,65,0,grad(0,65,['#183d63','#091329']),gold);
    button('pauseRaid',12,11,48,40,'II',pause,'dark');
    heart(89,31,10);label(num(r.hp)+'/'+num(r.cap),142,32,16,white,84);
    label(tr('موج ','Wave ')+num(Math.max(1,Math.ceil(r.count/8)))+'/'+num(3),239,32,16,gold,94);
    label(tr('شکار ','Kills ')+num(r.kills),351,32,15,aqua,108);
    rect(0,H-130,W,130,0,'#07162bf5','#c19a53');
    for(let i=0;i<3;i++){
      const x=10+i*136,sel=r.lane===i;
      hit('lane'+i,x,gate-20,127,H-241,()=>r.lane=i);
      tile(x,H-121,127,40,sel?'orange':'dark',11);
      label(name([['چپ','Left'],['مرکز','Center'],['راست','Right']][i]),x+63,H-101,16,white,116);
      const cd=Math.ceil(r.cool[i]);
      button('raidSkill'+i,x,H-65,127,48,cd?num(cd)+tr(' ثانیه',' sec'):name([['رگبار','Volley'],['یخبندان','Freeze'],['ترمیم','Repair']][i]),()=>{
        if(Raid.skill(r,i))Sound.play(i===0?'skill':i===1?'blizzard':'build');
      },cd?'dark':['red','blue','green'][i],16);
    }
  }
  function design(){
    const k=realm(),y=frame(tr('طراحی شهر','CITY DESIGN'));
    City.sample(30,y+117,360,145);
    Kingdom.looks.forEach(([title,...values],i)=>{
      const v=y+276+49*i,w=273/values.length;
      label(name(title),71,v+21,14,aqua,79);
      values.forEach((option,j)=>{
        button('style'+i+'_'+j,119+j*w,v,w-6,39,name(option),()=>{
          k.style[i]=j;keep(true);
        },k.style[i]===j?'green':'dark',13);
      });
    });
    label(tr('ذخیرهٔ خودکار   •   زمان و هوا طبق ساعت گوشی','Auto-saved   •   Auto follows the device clock'),210,y+589,14,gold,355);
  }
  function draw(){
    if(section===0)tree();
    if(section===1)missions();
    if(section===2)defense();
    if(section===3)design();
  }
  return {styling:()=>section===3,menu,draw,back,open,pause,update,battlefield,live:()=>fighting,active:()=>section>=0};
})();
