'use strict';
// All edits here apply to future deployments. A battle in progress owns its loadout.
const Vanguard=(()=>{
  const J=Jewel,{text,cta,icon}=J,roster=Heroes.roster;
  const titles={
    roster:['تالار قهرمانان','Hero hall'],tree:['درخت مهارت','Mastery'],style:['رختکن','Wardrobe'],
    story:['سرگذشت','Chronicle'],weapon:['یادگار','Heirloom'],duo:['پیمان دو قهرمان','Hero alliance']
  };
  let section='roster',sheet=0,branch=0,node=0,part=0,skin='',mate=0,mode=0,confirm='';
  const rec=()=>prefs.legends[heroTab],xp=()=>prefs.xp[heroTab],level=()=>Heroes.rank(xp());
  const left=()=>Heroes.budget(xp())-rec().tree.reduce((a,b)=>a+b);
  const away=i=>Capital.away(prefs.kingdom,i);
  const caption=i=>name(roster[i][0]);
  const poses=()=>({phase:J.clock()*2,gait:0,t:J.clock()});
  const decor=(i,x,y,z)=>ctx.drawImage(images.heirlooms,...heroCrop('heirlooms',i),x-z/2,y-z/2,z,z);
  function focus(i,area='roster'){
    heroTab=i;section=area;confirm='';sealAt=-100;sheet=Math.floor(i/8);
    branch=0;node=Math.min(2,rec().tree[0]);part=Math.min(3,rec().chapter);skin=heroSkin(i);
    if(area==='duo'){
      mate=roster.findIndex((_,j)=>j!==i&&!away(j));
      if(mate<0)mate=(i+1)%16;
      sheet=mate>>3;mode=0;
    }
    pacing.dirty=true;
  }
  function back(){
    if(confirm){confirm='';return}
    if(section==='roster')page=returnPage;
    else focus(heroTab);
  }
  function change(fn){
    const before={...rec(),tree:rec().tree.slice()};
    fn();
    if(Collection.commit()){Sound.play('build');return true}
    prefs.legends[heroTab]=before;return false;
  }
  function scene(y,h,i=heroTab){
    ctx.save();rounded(14,y,392,h,21);ctx.clip();
    backdrop(images[heroLand[i]],14,y,392,h,.4);
    rect(14,y,392,h,0,grad(y,y+h,['#15123b2a','#1b19374d','#090f29f7']));
    const v=ctx.createLinearGradient(27,0,396,0);v.addColorStop(0,'#181c3809');v.addColorStop(.55,'#0e183775');v.addColorStop(1,'#0e153af2');
    ctx.fillStyle=v;ctx.fillRect(14,y,392,h);
    glow(120,y+h*.41,139,roster[i][1]+'6f');
    ctx.restore();rect(14,y,392,h,21,'',roster[i][1]+'ab',1.4);
  }
  function portrait(x,y,size,override){
    ellipse(x,y+size*.43,size*.44,size*.08,'#090e2ca6',roster[heroTab][1],1.5);
    heroArt(heroTab,x,y,size,level(),poses(),override);
  }
  function pages(y){
    for(let j=0;j<2;j++){
      const title=j?tr('سپاه دوم','Second guard'):tr('سپاه نخست','First guard');
      cta('guard'+j,15+(prefs.fa?1-j:j)*198,y,192,40,title+'   '+num(j*8+1)+' – '+num(j*8+8),()=>sheet=j,sheet===j?'plum':'ink',14);
    }
  }
  function grid(y,h,duo=false){
    const step=h/2;
    for(let j=0;j<8;j++){
      const k=sheet*8+j,col=roster[k][1],on=k===(duo?mate:heroTab),locked=duo&&(k===heroTab||away(k));
      const x=15+(prefs.fa?3-j%4:j%4)*99,t=y+(j>>2)*step,z=step-7;
      rect(x,t,93,z,13,grad(t,t+z,[col+(on?'9c':'45'),'#101735']),on?gold:col+'88',on?2.3:1);
      heroArt(k,x+46,t+(z-17)/2,Math.min(81,z-14),Heroes.rank(prefs.xp[k]));
      rect(x+2,t+z-21,89,20,9,'#090e28de');
      text(caption(k),x+46,t+z-11,12,white,82);
      rect(x+3,t+3,23,18,7,'#060d2edb');text(num(Heroes.rank(prefs.xp[k])),x+15,t+12,12,gold);
      if(!duo&&prefs.active===k)star(x+81,t+12,8);
      if(prefs.legends[k].chapter===4)icon(8,x+12,t+z-30,23);
      if(locked){rect(x,t,93,z,12,'#080e23ab');text(away(k)?tr('در سفر','Away'):tr('فرمانده','Lead'),x+46,t+z/2,14,gold,82);continue}
      hit((duo?'mate':'pick')+k,x,t,93,z,()=>{
        if(duo)mate=k;else focus(k);
        Sound.voice(k);
      });
    }
  }
  function rosterPage(){
    const i=heroTab,[,c,,,,skill]=roster[i],stats={};
    Heroes.trainHero(stats,prefs,i,Treasury.bonus(prefs.profile,i));
    const st=Heroes.stats({hero:stats,wave:1}),gh=Math.min(208,144+(H-676)*.3),b=H-gh-207;
    scene(65,b-74);
    const my=65+(b-135)*.5;
    portrait(110,my,Math.min(189,b-166));
    const q=303,dy=Math.min(36,(b-166)/5);
    text(caption(i),q,my-2*dy,23,gold,175,900);
    text(tr('سطح ','Level ')+num(level())+' / '+num(60),q,my-dy,16,white,156);
    J.meter(227,my-3,150,level()===60?1:xp()%100/100,c);
    text(level()===60?tr('استاد','Master'):num(xp()%100)+' / '+num(100)+tr(' تجربه',' XP'),q,my+dy*.63,13,aqua);
    text(tr('جان ','HP ')+num(st.hp)+'    '+tr('قدرت ','ATK ')+num(Math.round(st.power)),q,my+dy*1.6,14,white,176);
    text(tr('برد ','Range ')+num(Math.round(st.range))+'   ·   '+num(st.delay.toFixed(2))+tr(' ثانیه',' s'),q,my+dy*2.4,13,aqua,173);
    text(name(skill),210,b-56,14,white,362);
    text(tr('قدرت نهایی   ','Ultimate   ')+ultimateName(i,stats.echo),210,b-31,16,c,360,900);
    const areas=['tree','weapon','story','style'];
    areas.forEach((a,j)=>{
      const x=15+(prefs.fa?3-j:j)*99;
      rect(x,b,93,72,14,grad(b,b+72,['#303664','#181f41']),'#acbaf76b');
      if(j===1)decor(i,x+46,b+23,40);else icon([12,0,15,8][j],x+46,b+23,42);
      text(name(titles[a]),x+46,b+57,13,white,83);
      if(!j&&left()){ellipse(x+76,b+14,10,10,'#ef465b');text(num(left()),x+76,b+14,12,white)}
      hit(a,x,b,93,72,()=>focus(i,a));
    });
    pages(b+81);grid(b+130,gh);
    const ok=!away(i);
    cta(ok?'choose':'away',15,H-70,195,52,ok?(prefs.active===i?tr('قهرمان فعال','Selected'):tr('انتخاب قهرمان','Select hero')):tr('در مأموریت','On a mission'),()=>{
      if(!ok)return;
      const old=prefs.active;prefs.active=i;
      if(!Collection.commit()){prefs.active=old;return}
      page=returnPage;Sound.voice(i);
    },ok?'sun':'ink',17);
    cta('duo',218,H-70,187,52,tr('نبرد دو قهرمان','Duo battle'),()=>focus(i,'duo'),'sea',17);
  }
  function summary(y,h){
    scene(y,h);
    portrait(97,y+h/2,Math.min(h-17,141));
    text(caption(heroTab),280,y+h*.31,20,gold,205,900);
    text(tr('سطح ','Level ')+num(level())+'    ·    '+name(Heroes.creeds[Heroes.affinity[heroTab]]),280,y+h*.55,15,aqua,210);
    text(tr('امتیاز آزاد ','Unspent ')+num(left())+' / '+num(Heroes.budget(xp())),280,y+h*.78,15,white,207);
  }
  function treePage(){
    const i=heroTab,a=rec(),c=roster[i][1],sig=Heroes.signatures[i];
    const nodes=[
      [['ضربه','Strike','۹٪ قدرت بیشتر','+9% attack power'],['شتاب','Haste','۱۲٪ زمان کمتر بین دو حمله','12% less time between attacks'],sig],
      [['زره','Armour','۱۸٪ جان بیشتر','+18% health'],['پایداری','Stamina','سه ثانیه بیشتر در میدان بمان','Stay deployed for 3 more seconds'],['سنگر','Bastion','در هر ورود سپری به اندازهٔ ۴۵٪ جان بگیر','Deploy with a shield worth 45% of max HP']],
      [['تمرکز','Focus','۱۶٪ شارژ سریع‌تر','16% faster energy regeneration'],['خروش','Surge','۲۲٪ قدرت نهایی بیشتر','22% stronger ultimate'],[...echoes[i%4],
        'درمان کامل و '+['مسموم کردن همه','گیج کردن همه و حذف سپر','سوزاندن و نفرین همه','کند کردن همه'][i%4],
        'Full heal and '+['poison all','stun and strip shields','burn and curse all','slow all enemies'][i%4]]]
    ];
    const h=Math.min(160,97+(H-676)*.37),y=65+h,d=(H-y-263)/3;
    summary(65,h);
    const cols=['#ffac79','#80ead4','#c3a7ff'];
    for(let j=0;j<3;j++){
      const x=82+128*(prefs.fa?2-j:j),color=cols[j];
      text([tr('تهاجم','Offence'),tr('دفاع','Defence'),tr('جادو','Arcane')][j],x,y+25,16,color);
      for(let k=0;k<3;k++){
        const t=y+39+d*k,acquired=a.tree[j]>k,selected=branch===j&&node===k;
        if(k)path([[x,t-16],[x,t+2]],a.tree[j]>=k?color:'#434b76',3);
        const z=d-12;
        rect(x-57,t,114,z,14,grad(t,t+z,[color+(acquired?'8b':'32'),'#101834']),selected?gold:acquired?color:'#535c86',selected?2.5:1);
        if(z>=65){
          const scale=Math.min(57,z*.49);
          if(k===2&&!j)decor(i,x,t+z*.32,scale);else icon([[4,13,0],[14,6,8],[7,9,10]][j][k],x,t+z*.32,scale);
        }
        text(name(nodes[j][k]),x,t+z*(z>=65?.69:.48),14,acquired?white:color,104);
        if(acquired){ellipse(x-47,t+6,9,9,'#075948','#9effd2');text('✓',x-47,t+6,12,white)}
        hit('node'+j+k,x-57,t,114,z,()=>{branch=j;node=k});
      }
    }
    const n=nodes[branch][node],got=a.tree[branch]>node,echo=branch===2&&node===2&&got;
    rect(15,H-212,390,128,17,'#111b38','#52608c');
    text(name(n),210,H-186,19,cols[branch]);
    twoLines(name(n.slice(2)),210,H-148,355,15,white);
    text(tr('یک امتیاز در شروع و هر ۱۰ سطح  ·  تغییر در نبرد بعدی','One point at start and every 10 levels  ·  Next battle'),210,H-105,13,aqua,364);
    cta('respec',16,H-70,132,50,tr('بازنشانی','Reset'),()=>{if(a.tree.some(Boolean))confirm='tree'},'ink',15);
    const can=!got&&a.tree[branch]===node&&left()>0;
    const txt=echo?(a.echo?tr('بازگشت به نهایی اصلی','Restore original'):tr('فعال کردن نهایی دوم','Equip alternate')):got?tr('آموخته شد','Learned'):a.tree[branch]<node?tr('ابتدا مهارت بالاتر','Learn previous first'):can?tr('یادگیری با ۱ امتیاز','Learn for 1 point'):tr('امتیاز کافی نیست','No points left');
    cta('study',157,H-70,247,50,txt,()=>{
      if(echo)change(()=>a.echo=!a.echo);
      else if(can)change(()=>{if(Heroes.learn(prefs,i,branch,node)&&branch===2&&node===2)a.echo=true});
    },can?'sun':echo?'sea':'ink');
    if(confirm){
      buttons.length=0;rect(0,0,W,H,0,'#040b20cc');
      confirmBox(tr('بازنشانی مهارت‌ها؟','Reset mastery?'),tr('همهٔ امتیازهای این قهرمان برمی‌گردد','All points for this hero will return'),()=>{
        change(()=>{a.tree=[0,0,0];a.echo=false});confirm='';
      },()=>confirm='');
    }
  }
  function weaponPage(){
    const i=heroTab,a=rec(),r=Heroes.relics[i],rank=Math.min(3,a.chapter),y=H-353,c=roster[i][1];
    scene(65,y-76);
    const h=y-76;
    decor(i,210,65+h*.43,Math.min(246,h-86));
    text(name(r),210,y-45,24,gold,350,900);
    text(tr('یادگار اختصاصی ','Bound to ')+caption(i),210,y+15,18,white,360);
    for(let j=0;j<3;j++){
      const x=94+j*116;
      if(j)path([[x-96,y+65],[x-20,y+65]],rank>j?gold:'#3e4869',4);
      ellipse(x,y+65,20,20,j<rank?'#924d12':'#1b254c',j<rank?gold:'#687499',2);
      text(num(j+1),x,y+65,17,j<rank?gold:aqua);
    }
    const names={power:['قدرت','Attack'],hp:['جان','Health'],speed:['حرکت','Movement'],range:['برد','Range'],recharge:['شارژ','Charge'],ult:['قدرت نهایی','Ultimate']};
    r.slice(2).forEach((k,j)=>{
      const x=16+198*j;
      rect(x,y+105,190,90,15,'#1a254b',c+'88');
      text(name(names[k]),x+95,y+129,15,white);
      const pct=k==='range'?3.5:5;
      text('+'+num(rank*pct)+'%   /   '+num(3*pct)+'%',x+95,y+166,19,c);
    });
    text(tr('هر فصل از سه فصل اول، یک ارتقا  ·  مستقل از گنجینه','One rank per first three chapters  ·  Separate from treasury'),210,y+224,14,aqua,383);
    text(rank?(a.armed?tr('مجهز برای نبرد بعدی','Equipped for next battle'):tr('کنار گذاشته شد','Unequipped')):tr('برای به دست آوردنش داستان را شروع کن','Begin the story to claim this heirloom'),210,y+256,16,gold,375);
    cta('story',16,H-70,187,50,tr('سرگذشت','Story'),()=>focus(i,'story'),'plum');
    cta('arm',212,H-70,192,50,!rank?tr('قفل','Locked'):a.armed?tr('برداشتن','Unequip'):tr('تجهیز','Equip'),()=>{if(rank)change(()=>a.armed=!a.armed)},rank?'sun':'ink');
  }
  function stylePage(){
    const i=heroTab,a=rec(),b=H-358,y=b-74,tinted=skin==='crimson',legend=skin==='celestials',base=!skin;
    scene(65,y);portrait(210,65+y/2,Math.min(y-27,272),skin||'base');
    const sku=legend?'hero_legendary':'hero_epic',allowed=base||market.owned.includes(sku)||(legend?level()===60:a.chapter>=3);
    ['','crimson','celestials'].forEach((v,k)=>cta('look'+k,15+(prefs.fa?2-k:k)*132,b,126,45,[tr('اصلی','Default'),tr('حماسی','Epic'),tr('افسانه‌ای','Legendary')][k],()=>skin=v,skin===v?'sun':'ink',15));
    const note=base?caption(i):name(Collection.by[sku].title)+'   ·   '+(legend?tr('سطح ۶۰','Level 60'):tr('پایان فصل سوم','Chapter three'));
    text(note,210,b+73,16,legend?gold:tinted?'#ff998b':white,370);
    for(let k=0;k<2;k++){
      const id=k?'hero_fx':'hero_voices',field=k?'seals':'calls',active=market.owned.includes(id)||(k?a.duo:a.chapter>=2);
      const v=b+99+87*k;
      rect(15,v,390,79,14,'#1b2445','#6e75a5a0');
      text(name(Collection.by[id].title),312,v+24,15,white,151);
      text(k?tr('یک برد دونفره','Win a duo'):tr('پایان فصل دوم','Chapter two'),312,v+52,13,aqua,151);
      cta('demo'+k,124,v+16,102,45,k?tr('نمایش','Preview'):tr('پخش صدا','Listen'),()=>{
        if(k)sealAt=time;else if(prefs.fx)Sound.voice(i+16);else inform(tr('صدا خاموش است','Sound is off'));
      },'plum',14);
      cta('enable'+k,25,v+16,90,45,active?(a[field]?tr('روشن','On'):tr('خاموش','Off')):tr('بسته','Pack'),()=>{
        if(active)change(()=>a[field]=!a[field]);else Emporium.showcase(id);
      },active&&a[field]?'sea':'ink',14);
    }
    if(time-sealAt<1.2)astralSeal(i,210,65+y/2,Math.min(y*.46,152),(time-sealAt)/1.2);
    cta('wear',16,H-70,388,51,!allowed?tr('مشاهدهٔ بسته در فروشگاه','View store pack'):skin===heroSkin(i)?tr('ظاهر فعلی','Current look'):tr('استفاده از این ظاهر','Wear this look'),()=>{
      if(allowed)change(()=>a.skin=skin);else Emporium.showcase(sku);
    },allowed?'sea':'plum',17);
  }
  let sealAt=-100;
  function launch(t){
    if(away(t.lead)||t.partner!=null&&away(t.partner)){
      inform(tr('قهرمان در مأموریت است','A hero is away'));return;
    }
    const s=prefs.arena.save,u=s?.trial;
    if(u&&u.lead===t.lead&&u.partner===t.partner&&u.quest===t.quest&&u.id===t.id){
      start(s.level,JSON.parse(JSON.stringify(s)));return;
    }
    Arena.tale(t);
  }
  function resume(t){
    const u=prefs.arena.save?.trial;
    return u&&u.lead===t.lead&&u.partner===t.partner&&u.quest===t.quest&&u.id===t.id;
  }
  function storyPage(){
    const i=heroTab,a=rec(),t=Sagas.node(i,part),b=H-396,h=b-73;
    const tale=Sagas.tales[i],done=part<a.chapter,eligible=part<=a.chapter,can=Sagas.allowed(i,part);
    scene(65,h);portrait(103,65+h/2,Math.min(h-24,165));
    text(name(tale[2]),296,65+h*.31,21,gold,190,900);
    text(caption(i),296,65+h*.5,16,white,185);
    text(tr('فصل‌های کامل ','Completed ')+num(a.chapter)+' / '+num(4),296,65+h*.7,14,aqua,174);
    J.meter(224,65+h*.81,144,a.chapter/4,roster[i][1]);
    for(let j=0;j<4;j++){
      const x=15+99*(prefs.fa?3-j:j);
      cta('chapter'+j,x,b,93,43,j===3?tr('پس‌گفتار','Epilogue'):tr('فصل ','Part ')+num(j+1),()=>part=j,part===j?'sun':a.chapter>j?'sea':'ink',14);
    }
    rect(15,b+57,390,233,18,grad(b+57,b+290,['#222748','#0e1531']),'#7874a780');
    if(eligible)twoLines(name(tale[3+part]),210,b+96,358,16,white);
    else text(tr('برای خواندن این بخش، فصل قبلی را تمام کن','Finish the previous chapter to read this scene'),210,b+96,16,white,352);
    text(name(Realms[t.level].name)+'   ·   '+name(Trials.modes[t.id][0])+'   ·   '+num(t.waves)+tr(' موج',' waves'),210,b+153,15,gold,370);
    twoLines(name(Trials.modes[t.id][1]),210,b+190,358,14,aqua);
    rect(26,b+222,368,55,13,'#070e25aa','#74649a89');
    if(part<3)decor(i,365,b+248,46);else icon(15,365,b+248,43);
    const reward=[name(Heroes.relics[i])+tr('  ·  رتبهٔ اول','  ·  Rank I'),tr('ارتقای یادگار و فریاد نبرد','Heirloom II and battle cry'),tr('یادگار کامل و لباس حماسی','Heirloom III and Epic outfit'),tr('پایان ویژهٔ داستان','Story seal')][part];
    text((done?'✓  ':'')+reward,187,b+249,15,done?'#90ffcb':gold,298);
    if(eligible&&!can){
      const has=prefs.profile.dust>=Sagas.cost;
      text(tr('موجودی  ','Balance  ')+num(prefs.profile.dust)+tr(' تکه',' shards'),210,H-87,14,gold);
      cta('sagaPack',15,H-69,133,50,tr('بستهٔ کامل','Full pack'),()=>Emporium.showcase('hero_saga'),'plum',14);
      cta('extra',156,H-69,249,50,tr('باز کردن با ','Unlock for ')+num(Sagas.cost)+tr(' تکه',' shards'),()=>{
        if(has)confirm='extra';else inform(tr('برای تکهٔ بیشتر صندوق باز کن','Open chests to earn shards'));
      },has?'sun':'ink');
    }else{
      const earned=a.stars&(1<<part);
      const objective=part<3&&!earned?tr('هدف اضافه در پیروزی   ','Win bonus   ')+Sagas.contract(t)+'   ·   '+num(Sagas.reward(part))+tr(' تکه',' shards'):Sagas.contract(t);
      text(can?objective:tr('فصل قبلی را کامل کن','Finish the previous chapter'),210,H-86,14,aqua,378);
      cta('mission',15,H-69,390,50,!can?tr('قفل','Locked'):resume(t)?tr('ادامهٔ مأموریت','Resume mission'):done?tr('تکرار مأموریت','Replay mission'):tr('شروع مأموریت','Begin mission'),()=>{if(can)launch(t)},can?'sea':'ink',17);
    }
    if(confirm){
      buttons.length=0;rect(0,0,W,H,0,'#040b20cc');
      confirmBox(caption(i),tr('۲۴ تکه برای پس‌گفتار این قهرمان خرج شود؟','Spend 24 shards for this epilogue?'),()=>{
        if(Sagas.unlock(i))Sound.play('build');confirm='';
      },()=>confirm='');
    }
  }
  function duoPage(){
    const i=heroTab,gh=Math.min(193,138+(H-676)*.26),b=H-268-gh,h=b-75;
    const t=Sagas.team(i,mate,mode),v=Heroes.affinity[i],u=Heroes.affinity[mate];
    scene(65,h);
    const z=Math.min(145,h-81),mid=65+(h-63)/2;
    for(const [k,x] of [[i,114],[mate,306]]){
      glow(x,mid,z*.61,roster[k][1]+'63');
      heroArt(k,x,mid,z,Heroes.rank(prefs.xp[k]),{...poses(),flip:k===mate});
      text(caption(k),x,65+h-53,15,white,153);
    }
    icon(10,210,mid,58);
    text(name(Heroes.creeds[v])+'   +   '+name(Heroes.creeds[u])+(u===v?tr('   ·   آسیب بیشتر','   ·   Extra damage'):''),210,65+h-22,17,gold,365);
    pages(b);grid(b+49,gh,true);
    const y=H-211;
    text(tr('همراه را انتخاب کن و هر دو را وارد میدان کن','Choose a partner and deploy both heroes'),210,y+9,15,white,380);
    text(tr('پیوند به ۶۰ انرژی از هر نفر نیاز دارد','Link needs 60 energy from each hero'),210,y+35,14,aqua,366);
    [0,4,1].forEach((id,k)=>cta('duel'+k,15+(prefs.fa?2-k:k)*132,y+58,126,45,name(Trials.modes[id][0]),()=>mode=k,k===mode?'plum':'ink',14));
    text(name(Realms[t.level].name)+'   ·   '+num(t.waves)+tr(' موج   ·   برد برای جلوهٔ ویژه',' waves   ·   Win for ultimate effects'),210,H-86,13,gold,374);
    cta('alliance',15,H-68,390,49,resume(t)?tr('ادامهٔ نبرد','Resume battle'):tr('شروع نبرد دونفره','Start duo challenge'),()=>launch(t),'sea',17);
  }
  function returnTo(t){
    openHall();focus(t.lead,t.partner==null?'story':'duo');
    if(t.partner!=null){mate=t.partner;sheet=mate>>3;mode=[0,4,1].indexOf(t.id)}
  }
  function view(){
    J.base(name(titles[section]),back);
    if(section==='roster'){icon(15,329,32,30);text(num(prefs.legends.filter(a=>a.chapter>=3).length)+' / '+num(16),374,34,14,aqua,60)}
    else text(caption(heroTab),358,34,14,roster[heroTab][1],95);
    ({roster:rosterPage,tree:treePage,weapon:weaponPage,style:stylePage,story:storyPage,duo:duoPage})[section]();
  }
  return {back,focus,view,returnTo,turn(){if(['roster','duo'].includes(section))sheet=1-sheet}};
})();
