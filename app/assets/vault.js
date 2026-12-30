'use strict';
const itemNames=[['شمشیر','Sword'],['زره','Armor'],['کلاه','Helm'],['چکمه','Boots'],['حلقه','Ring'],['گردنبند','Pendant']];
const qualityNames=[['عادی','Common'],['ممتاز','Uncommon'],['کمیاب','Rare'],['حماسی','Epic'],['افسانه‌ای','Legendary']];
const qualityColors=['#bacbe7','#8dde6e','#54caff','#d6a1ff','#ffd173'];
const vault={set:0,tab:0,item:0,grade:0,id:0,loot:null,at:-5,span:0};
function relicArt(i,x,y,size){
  const n=images.relics.width/4;
  ctx.drawImage(images.relics,i%4*n,(i>>2)*n,n,n,x-size/2,y-size/2,size,size);
}
function openVault(){
  Object.assign(vault,{set:prefs.profile.family[vault.item],id:prefs.active,loot:null,tab:prefs.profile.boxes?0:1});
  Treasury.refresh(prefs.profile);page='vault';
}
function keep(ok){
  if(ok){write('options',prefs);Sound.play('build')}else Sound.play('deny');
}
function vaultView(){
  sceneBase(tr('گنجینهٔ فرمانده','TREASURY'),()=>page='home');
  const p=prefs.profile,v=vault;
  rect(15,92,390,67,16,'#071e37ef','#477694');
  Inbox.ticket();profileBadge(47,124,24);
  label(tr('فرمانده  ','Commander  ')+num(Command.level(prefs)),142,113,16,gold,143);
  rect(82,135,125,8,4,'#153e63');rect(82,135,Command.level(prefs)===100?125:1+p.xp%150/150*124,8,4,aqua);
  relicArt(8,244,125,39);label(num(Inbox.display(0,p.dust)),286,126,18,white,47);
  relicArt(6,338,125,44);label(num(Inbox.display(1,p.boxes)),383,126,17,gold,34);
  [tr('غنیمت','Loot'),tr('تجهیزات','Gear'),tr('مهارت','Skills'),tr('مأموریت','Quests')].forEach((a,i)=>{
    button('tab'+i,16+99*i,175,91,43,a,()=>{v.tab=i;v.loot=null},v.tab===i?'orange':'dark',15);
  });
  const y=238,h=H-y-19;
  panel(15,y,390,h);
  [lootPage,gearPage,talentPage,questPage][v.tab](p,v,y,h);
}
function lootPage(p,v,y,h){
  const t=prefs.calm?1:Math.min(1,(time-v.at)*1.1),earned=v.loot&&t>.35;
  const cy=y+h*.39-8,size=Math.min(210,h*.4),col=earned?qualityColors[v.loot[1]]:gold;
  label(tr('صندوق پیروزی','Victory chest'),210,y+36,23,gold);
  glow(210,cy,176,col+'99');
  for(let i=0;i<13;i++){
    const a=TAU*i/13+(prefs.calm?0:time*.29),r=Math.min(155,h*.31);
    path([[210,cy],[210+r*Math.cos(a),cy+r*Math.sin(a)],[210+r*Math.cos(a+.18),cy+r*Math.sin(a+.18)]],col+'24');
  }
  relicArt(earned?7:6,210+(t<.35?Math.sin(t*46)*8:0),cy+(earned?size*.18:0),size*(earned?.77:1));
  if(earned){
    const reveal=(t-.35)/.65;
    if(!prefs.calm&&prefs.quality&&t<1){
      for(let j=0;j<14;j++){
        const a=j*TAU/14,r=size*(.18+reveal*.52);
        spark(210+Math.cos(a)*r,cy-size*.14+Math.sin(a)*r*.8,(1-reveal)*8,col);
      }
    }
    const [i,r,set]=v.loot;
    relicArt(i,210,cy-size*(.08+t*.25),size*(.54+.08*Math.sin(Math.PI*reveal)));
    label(name(Treasury.sets[set])+' • '+name(itemNames[i])+'   '+name(qualityNames[r])+tr('   و ۵ تکه','   + 5 shards'),210,y+h*.645,17,col,343);
  }else label(tr('هر پیروزی یک صندوق به تو می‌دهد','Win a battle to earn a chest'),210,y+h*.645,16,aqua,338);
  button('chest',65,y+h-116,290,50,t<1?tr('نمایش فوری','Reveal now'):tr('باز کردن صندوق  ','Open chest  ')+num(p.boxes),()=>{
    if(t<1){v.at=time-2;return}
    const loot=Treasury.open(p);if(!loot)return Sound.play('deny');
    v.loot=loot;v.at=time;v.item=loot[0];v.grade=loot[1];v.set=loot[2];write('options',prefs);Sound.play('chest');
  },p.boxes?'orange':'dark',18);
  label(tr('قوی‌ترین وسیلهٔ تازه خودکار تجهیز می‌شود','Stronger loot equips automatically'),210,y+h-32,14,aqua,340);
}
function gearPage(p,v,y,h){
  const set=v.set,info=Treasury.sets[set],ink=info[3],items=Treasury.stock(p,set);
  const k=v.item,r=v.grade,g=items[k],equipped=p.family[k]===set?p.worn[k]:-1;
  const names=[tr('حمله','ATK'),tr('سلامت','HP'),tr('برد','Range'),tr('سرعت','Speed'),tr('شارژ','Charge'),tr('ویژه','Ultimate')];
  const cy=y+Math.min(110,h*.246);
  for(const d of [-1,1])button('set'+d,38+(d+1)*149,y+14,46,40,d<0?'‹':'›',()=>{
    v.set=(set+d+Treasury.sets.length)%Treasury.sets.length;
    v.grade=p.family[k]===v.set?Math.max(0,p.worn[k]):0;
  },'dark',24);
  label(name(info)+'  '+num(set+1)+' / '+num(Treasury.sets.length),210,y+21,17,ink,236);
  label(num(Treasury.countSet(p,set))+' / '+num(6)+'  •  '+names[set]+'  '+num(Math.round(Treasury.synergy(p,set)*100))+tr('٪','%'),210,y+47,14,aqua,244);
  itemNames.forEach((txt,i)=>{
    const x=59+i*60,l=p.family[i]===set?p.worn[i]:-1;
    rect(x-26,cy-33,52,68,10,k===i?'#295081':'#081d34',k===i?gold:l<0?'#446385':qualityColors[l],2);
    ctx.globalAlpha=l<0?.55:1;relicArt(i,x,cy-7,45);ctx.globalAlpha=1;
    label(name(txt),x,cy+21,11,l<0?aqua:qualityColors[l],48);
    if(items[i].some(Boolean))ellipse(x+20,cy-24,4,4,ink);
    hit('slot'+i,x-27,cy-34,54,70,()=>{v.item=i;v.grade=Math.max(0,l)});
  });
  const row=cy+Math.min(104,h*.185);
  qualityNames.forEach((q,i)=>{
    const x=67+i*71,c=qualityColors[i];
    rect(x-32,row-29,64,59,11,i===r?'#314570':'#081831',c,i===r?3:.8);
    label(name(q),x,row-12,12,c,59);label(num(g[i]),x,row+11,16,white);
    for(let j=0;j<=i;j++)rect(x+(j-i/2)*8-2,row+22,4,6,1,white);
    if(i===equipped)star(x+24,row-25,9);
    hit('grade'+i,x-32,row-29,64,59,()=>v.grade=i);
  });
  const boost=[tr('قدرت','Attack'),tr('سلامت','Health'),tr('برد','Range'),tr('سرعت حرکت','Move speed'),tr('انرژی','Charge rate'),tr('قدرت ویژه','Ultimate')][k];
  const room=y+h-162-(row+34),mid=row+34+room/2,col=qualityColors[r];
  if(room>115){
    const size=Math.min(134,room-48);
    glow(210,mid-15,size*.85,col+'74');
    ellipse(210,mid-15,size*.51,size*.51,'#03122c89',col+'85',1.3);
    ellipse(210,mid-15,size*.45,size*.45,'',col+'49',1);
    relicArt(k,210,mid-15+(prefs.calm?0:Math.sin(time*2)*2),size*.86);
  }
  label(name(itemNames[k])+'  '+name(qualityNames[r])+'    •    '+boost+'  '+num((r+1)*[4,8,4,8,8,8][k])+tr('٪','%'),210,mid+(room>115?Math.min(134,room-48)*.5+5:0),17,col,352);
  button('wear',56,y+h-157,308,41,r===equipped?tr('تجهیز شده','Equipped'):tr('مقایسه و تجهیز','Compare & equip'),()=>{if(r!==equipped)overlay='gearDiff'},g[r]?'green':'dark',16);
  button('forge',37,y+h-103,166,43,tr('ساخت عادی  ۸ تکه','Craft basic · 8'),()=>{const ok=Treasury.craft(p,k,set);if(ok)v.grade=0;keep(ok)},p.dust>=8?'purple':'dark',14);
  button('merge',217,y+h-103,166,43,tr('ادغام ۳ عدد','Merge 3'),()=>{const ok=Treasury.merge(p,k,r,set);if(ok)v.grade++;keep(ok)},g[r]>=3&&r<4?'blue':'dark',15);
  label(tr('هر دو قطعهٔ هم‌خانواده، ۴٪ پاداش در نبرد بعدی','Every matching pair adds 4% in new battles'),210,y+h-27,13,aqua,345);
}
function talentPage(p,v,y,h){
  const id=v.id,lv=Heroes.rank(prefs.xp[id]),row=p.skills[id],mid=y+h*.49;
  for(const d of [-1,1])button('cycle'+d,43+(d+1)*141,y+27,52,42,d<0?'‹':'›',()=>v.id=(id+d+16)%16,'blue',22);
  heroArt(id,142,y+46,59,lv);
  label(name(Heroes.roster[id][0]),245,y+34,17,gold,126);
  label(tr('امتیاز  ','Points  ')+num(Treasury.points(p,id,lv)),244,y+61,15,aqua);
  for(const n of [-1,1])path([[210,mid-30],[210,mid+4],[210+n*88,mid+4],[210+n*88,mid+41]],gold,3);
  [tr('حمله','Attack'),tr('سلامت','Vitality'),tr('انرژی و ویژه','Energy & ult')].forEach((str,k)=>{
    const x=[210,122,298][k],z=mid+(k?65:-52);
    const active=Treasury.canTrain(p,id,k,lv);
    button('skill'+k,x-78,z-29,156,58,'',()=>keep(Treasury.train(p,id,k,lv)),active?['orange','green','purple'][k]:'dark');
    for(let i=0;i<10;i++)rect(x-59+12*i,z+23,10,3,1,i<row[k]?gold:'#01132a66');
    label(str,x,z-11,15,white,140);label(num(row[k])+' / '+num(10),x,z+12,14);
  });
  label(tr('تا سطح ۳۰ هر سطح یک امتیاز دارد','One point per level through level 30'),210,y+h-69,15,gold,330);
  label(tr('هر رتبهٔ حمله دو رتبه در هر شاخه باز می‌کند','Each attack rank unlocks two ranks per branch'),210,y+h-36,13,aqua,356);
}
function questPage(p,v,y,h){
  Treasury.refresh(p);
  [tr('روزانه','Daily'),tr('هفتگی','Weekly'),tr('افتخارات','Badges')].forEach((q,i)=>button('span'+i,31+i*121,y+19,115,40,q,()=>v.span=i,v.span===i?'purple':'dark',14));
  const t=v.span,q=p.quests[t],goals=Treasury.goals[t],dy=Math.min(88,(h-94)/goals.length);
  goals.forEach((n,i)=>{
    const z=y+82+(i+.5)*dy,c=q.counts[i],done=q.claimed[i],ready=c>=n;
    rect(31,z-dy*.45,358,dy*.88,11,'#061b36','#33577e');
    relicArt([11,10,6,9,0][i],58,z,41);
    label([tr('موج','Waves'),tr('پیروزی','Wins'),tr('صندوق','Chests'),tr('ادغام','Merges'),tr('ساخت','Crafts')][i],149,z-11,15,gold,128);
    label(num(Math.min(n,c))+' / '+num(n),149,z+11,13,aqua);
    rect(94,z+1,110,3,1.5,'#030f23');
    if(c>0)rect(94,z+1,110*Math.min(1,c/n),3,1.5,ready?'#97e569':'#4cbffc');
    button('claim'+i,228,z-19,148,37,done?tr('گرفته شد','Claimed'):num(Treasury.prizes[t][i])+tr(' تکه',' shards'),()=>{if(!done&&ready)Inbox.single(()=>Treasury.claim(p,t,i),z)},ready&&!done?'green':'dark',14);
    Inbox.seal(231,z-12,done,ready);
  });
}

// One index, no second ledger. Re-evaluate eligibility when settling each row.
const Inbox=(()=>{
  let sheet=0,flight=null;
  const values=p=>[p.profile.dust,p.profile.boxes,p.profile.xp];
  function rows(p,owned){
    const c=p.command,s=c.seasons[c.active],items=[],C=Command;
    C.refresh(p);Treasury.refresh(p.profile);
    const add=(title,art,take)=>items.push({title,art,take});
    if(c.login.last<C.day(new Date()))add(tr('هدیهٔ ورود','Daily login'),6,()=>C.login(p));
    [C.daily,C.weekly].forEach((goals,t)=>goals.forEach(([key,n],i)=>{
      const q=c.periods[t];
      if(!q.claimed[i]&&q.value[key]>=n)add(tr(t?'هفتگی':'روزانه',t?'Weekly':'Daily')+' • '+name(C.fields[key]),8,()=>C.quest(p,t,i,Realms));
    }));
    const j=c.story;
    if(j<10&&Realms.some((r,i)=>r.chapter===j&&p.stars[i]))add(name(Chapters[j]),6,()=>C.quest(p,2,j,Realms));
    Treasury.goals.forEach((g,t)=>g.forEach((n,i)=>{
      const q=p.profile.quests[t];
      if(!q.claimed[i]&&q.counts[i]>=n)add(tr('خزانه','Treasury')+' • '+[tr('روز','Day'),tr('هفته','Week'),tr('افتخار','Badge')][t]+' '+num(i+1),8,()=>Treasury.claim(p.profile,t,i));
    }));
    C.badges.forEach(({key,goal,rank,icon},i)=>{
      if(!c.medals[i]&&c.stats[key]>=goal)add(name(C.fields[key])+' • '+num(rank),icon,()=>C.claimBadge(p,i));
    });
    Seasons.missions[c.active].forEach(([key,n,icon],i)=>{
      if(!s.claims[i]&&s.goals[key]>=n)add(tr('رویداد','Festival')+' • '+num(i+1),icon,()=>Seasons.eventGift(p,i));
    });
    for(let l=1;l<=Seasons.tier(s);l++)for(const plus of [false,true]){
      if((plus&&!owned.includes(Seasons.products[c.active]))||(plus?s.special:s.free)[l])continue;
      const [kind,n]=Seasons.gift(l,plus);
      add((plus?tr('ویژه','Premium'):tr('فصل','Season'))+' '+num(l)+'  × '+num(n),kind==='dust'?8:6,()=>Seasons.claim(p,l,plus,owned));
    }
    if(C.level(p)>c.pay)add(tr('ارتقای فرمانده','Level up'),8,()=>C.claimLevels(p));
    return items;
  }
  function batch(p,owned){
    let any=false;
    // Chapter chains, XP and event tiers can unlock the next row.
    for(;;){
      let ok=false;
      for(const row of rows(p,owned))if(row.take())ok=true;
      if(!ok)return any;
      any=true;
    }
  }
  function ticket(){
    const n=rows(prefs,market.owned).length;
    button('inbox',341,25,69,51,tr('آماده','Ready'),()=>{sheet=0;overlay='inbox'},n?'green':'dark',14);
    if(n)readyBadge(400,26,n);
  }
  function seal(x,y,got,ready){
    const c=got?'#bff9dd':ready?gold:'#b3bfda';
    ellipse(x,y,10,10,navy,c,1);
    if(got)path([[x-5,y],[x-1,y+4],[x+5,y-4]],c,2.5);
    else if(ready)label(num(1),x,y+1,14,c);
    else{ellipse(x,y-2,3,4,'',c,1.6);rect(x-5,y-1,10,7,2,c)}
  }
  const active=()=>flight&&time<flight.at+.48;
  function claim(take,y){
    if(active())return;
    const before=values(prefs);
    if(!take())return;
    keep(true);
    if(!prefs.calm)flight={before,at:time,y};
    pacing.dirty=true;
  }
  function view(){
    buttons.length=0;rect(0,0,W,H,0,'#040d21ef');panel(12,55,396,H-110);
    const a=rows(prefs,market.owned),last=Math.max(0,Math.ceil(a.length/6)-1),h=(H-375)/6;
    sheet=Math.min(sheet,last);
    label(tr('آمادهٔ دریافت','Ready to claim')+'  •  '+num(a.length),210,93,23,gold,302);
    const now=values(prefs);
    now.forEach((n,i)=>{
      const x=92+i*117,icon=[8,6,10][i];
      relicArt(icon,x-33,152,38);
      label([tr('تکه','Shards'),tr('صندوق','Chests'),tr('تجربه','XP')][i],x+12,137,13,aqua);
      label(num(active()?flight.before[i]:n),x+12,160,18,white,70);
    });
    a.slice(sheet*6,sheet*6+6).forEach((q,i)=>{
      const y=191+i*h;
      rect(26,y,368,h-6,12,'#112c48','#336381');relicArt(q.art,53,y+h/2-3,Math.min(h-9,41));
      label(q.title,168,y+h/2-2,15,white,183);
      button('take'+i,268,y+1,119,h-8,tr('دریافت','Claim'),()=>claim(q.take,y+h/2),'green',15);
    });
    if(!a.length)label(tr('همهٔ پاداش‌های آماده را گرفتی','All available rewards collected'),210,H*.51,17,aqua,340);
    if(last){
      for(const d of [-1,1])button('sheet'+d,105+(d+1)*79,H-184,52,45,d===1?'›':'‹',()=>sheet=Math.max(0,Math.min(last,sheet+d)),'dark',23);
      label(num(sheet+1)+' / '+num(last+1),210,H-160,16);
    }
    button('takeAll',32,H-122,209,51,tr('دریافت همه','Claim all'),()=>claim(()=>batch(prefs,market.owned),H-110),a.length?'green':'dark',17);
    button('closeInbox',251,H-122,137,51,tr('برگشت','Back'),()=>overlay='','blue',16);
    if(active()){
      buttons.length=0;
      const t=(time-flight.at)/.48;
      now.forEach((n,i)=>{
        if(n===flight.before[i])return;
        const x=59+i*117,y=flight.y+(152-flight.y)*(1-(1-t)**2);
        glow(x,y,35,'#ffd16580');relicArt([8,6,10][i],x,y,39);
        label('+'+num(n-flight.before[i]),x+27,y+21,16,gold,81);
      });
    }
  }
  function compare(p,v,id){
    const copy={...p,family:p.family.slice(),worn:p.worn.slice()};
    if(!Treasury.equip(copy,v.item,v.grade,v.set))return null;
    return {from:Treasury.bonus(p,id),to:Treasury.bonus(copy,id),
      sets:Treasury.sets.map((a,i)=>Treasury.synergy(copy,i)-Treasury.synergy(p,i))};
  }
  function gear(){
    const p=prefs.profile,v=vault,d=compare(p,v,prefs.active),y=(H-494)/2;
    buttons.length=0;rect(0,0,W,H,0,'#030d21e9');panel(20,y,380,494);
    label(name(itemNames[v.item])+' • '+name(Treasury.sets[v.set])+' • '+name(qualityNames[v.grade]),210,y+39,19,gold,335);
    const pct=n=>num(Math.round(1000*n)/10)+tr('٪','%');
    if(d){
      Object.keys(d.from).forEach((key,i)=>{
        const z=y+91+i*37,a=d.from[key],b=d.to[key],sign=Math.round((b-a)*1000);
        label([tr('قدرت','Power'),tr('سلامت','Health'),tr('برد','Range'),tr('سرعت','Move'),tr('شارژ','Charge'),tr('ویژه','Ultimate')][i],93,z,15,aqua,99);
        label(pct(a)+'   ›   '+pct(b),215,z,15,white,150);
        label((sign>0?'+':'')+pct(b-a),337,z,16,sign<0?'#ff9783':sign>0?'#97fac3':aqua,69);
      });
      let line=0;
      d.sets.forEach((diff,i)=>{
        if(diff)label(tr('اثر مجموعهٔ ','Set bonus • ')+name(Treasury.sets[i])+'   '+(diff>0?'+':'')+pct(diff),210,y+321+line++*27,16,diff<0?'#ff9982':'#a1ffbf',330);
      });
      if(!line)label(tr('مزیت مجموعه‌ها ثابت می‌ماند','Set bonuses unchanged'),210,y+332,15,aqua);
    }else label(tr('این قطعه در موجودی نیست','Item not in inventory'),210,y+218,18);
    label(tr('در نبرد بعدی اعمال می‌شود','Applies to new battles'),210,y+390,15,aqua);
    button('confirmGear',38,y+420,176,53,tr('تجهیز','Equip'),()=>{if(d){keep(Treasury.equip(p,v.item,v.grade,v.set));overlay=''}},d?'green':'dark',17);
    button('cancelGear',222,y+420,160,53,tr('برگشت','Back'),()=>overlay='','dark',17);
  }
  function single(fn,y){
    const before=values(prefs);
    if(!fn())return;
    keep(true);
    if(!prefs.calm)flight={before,at:time,y,page};
  }
  const display=(i,n)=>active()&&page===flight.page?flight.before[i]:n;
  function fly(){
    if(!active()||overlay||page!==flight.page)return;
    const t=(time-flight.at)/.48;
    values(prefs).forEach((n,i)=>{
      if(n===flight.before[i])return;
      const x=315+([244,338,113][i]-315)*t,y=flight.y+(123-flight.y)*(1-(1-t)**2);
      glow(x,y,31,'#ffe34e80');relicArt([8,6,10][i],x,y,35);
      label('+'+num(n-flight.before[i]),x,y+23,15,gold,60);
    });
  }
  return {active,rows,batch,ticket,seal,view,compare,gear,single,fly,display};
})();
