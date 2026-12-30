'use strict';
// The same rules run under Node and in WebView. Only plain data goes into a save.
const Champions=(()=>{
  const roster=[
    [['کماندار','Ranger'],'#93ea80',310,.54,1,['تیر دوتایی، تیر زهرآگین، ضربهٔ بحرانی','Twin arrows, venom, critical hits'],['باران تیر','Arrow rain']],
    [['شوالیه','Paladin'],'#ffe080',162,.83,1.8,['ضربهٔ سپر، دفاع سنگین، شمشیر گردان','Shield bash, heavy guard, cleave'],['ترمیم دژها','Mend all keeps']],
    [['آتش‌افروز','Pyromancer'],'#ff8752',255,.89,1.32,['آتش ماندگار، انفجار، شعلهٔ جهنده','Burn, blast, spreading flame'],['حلقهٔ آتش','Firestorm']],
    [['ملکه یخ','Frost Queen'],'#84eeff',264,.81,1.12,['کندی، انجماد، شکستن یخ','Chill, freeze, shatter'],['زمستان ابدی','Deep winter']],
    [['احضارگر','Necromancer'],'#c29bff',271,.96,1.4,['نفرین، مکیدن جان، احضار اسکلت','Hex, drain, raise a skeleton'],['لشکر مردگان','Army of bones']],
    [['اژدهاسوار','Dragon Rider'],'#ffa568',303,1.13,1.62,['نفس آتشین، حمله هوایی، پس‌زنی','Fire breath, flyby, knockback'],['هجوم اژدها','Dragon flight']],
    [['سایه‌رو','Assassin'],'#ff709a',207,.68,1.3,['شکار قوی‌ترین، زهر، ضربهٔ نهایی','Hunt strongest, poison, execute'],['خنجر شب','Night blade']],
    [['فرمانروای رعد','Storm Lord'],'#74befa',250,.92,1.5,['زنجیره، شوک، شکستن سپر','Chain, shock, break shields'],['صاعقهٔ آسمانی','Thunderclap']],
    [['سپهبد خورشید','Sun Marshal'],'#ffc557',232,.76,1.32,['نیزهٔ نفوذی، شکستن زره و سوختگی','Piercing spear, guard break and searing strikes'],['سپیده‌دم','Solar flare']],
    [['کیمیاگر','Alchemist'],'#a1ed71',256,.94,1.18,['ابر زهر، تضعیف زره و فرسایش','Toxic cloud, vulnerability and decay'],['باران اسید','Acid rain']],
    [['ناخدای موج','Tide Captain'],'#57e7eb',207,.74,1.27,['پس‌زنی، کندی و شمشیر دوتایی','Pushback, slow and twin slashes'],['خیزاب','Tidal bore']],
    [['سنگ‌بان','Stonewarden'],'#f1bb7c',158,1.09,2.05,['ضربهٔ زمین، گیجی و پوست سنگی','Quake, stagger and stone hide'],['گسل بزرگ','Fault line']],
    [['چنگ‌نواز','Minstrel'],'#ffa1cf',287,.71,.95,['آوای سه‌گانه، درمان و شارژ هم‌پیمان','Three notes, healing and ally energy'],['سرود زندگی','Hymn of life']],
    [['استاد باروت','Bombardier'],'#ff996d',315,1.29,1.92,['ترکش، گلولهٔ آتشین و انفجار بزرگ','Shrapnel, fire shot and heavy shell'],['بمباران','Broadside']],
    [['ماه‌افسون','Eclipse Seer'],'#c994ff',277,.85,1.34,['نفرین، شکار غول و مکش نیرو','Hex, boss hunt and energy drain'],['ماه‌گرفتگی','Eclipse']],
    [['راهب سیمرغ','Phoenix Monk'],'#ff745e',186,.57,1.07,['مشت شعله‌ور، رگبار و یک بار تولد دوباره','Fire fist, flurry and one rebirth per deployment'],['رستاخیز آتش','Rekindle']]
  ];
  const rank=xp=>Math.min(60,1+Math.floor(Math.max(0,xp)/100));
  const dist=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y);
  // A separate talent budget leaves old treasury allocations intact.
  // Each signature relic improves a different pair of combat attributes.
  const relics=[
    ['کمان سبزباد','Greenwind','power','range'],['سپر عهد','Oathwall','hp','recharge'],
    ['عصای اخگر','Cinderbrand','power','ult'],['شاخهٔ بلور','Rimebloom','range','recharge'],
    ['داس شب','Nightreap','hp','power'],['تخم آذرخش','Storm egg','speed','ult'],
    ['دندان دوقلو','Twin fangs','power','speed'],['پتک تندر','Thunderhead','recharge','ult'],
    ['نیزهٔ مهر','Mithra','power','hp'],['جام زنگار','Verdigris','range','power'],
    ['موج‌شکن','Breakwater','speed','range'],['مشت کوه','Mountain fist','hp','ult'],
    ['چنگ سپیده','Dawnsong','hp','range'],['دهان اژدها','Firemouth','ult','power'],
    ['هلال نیلی','Indigo moon','ult','range'],['پر سیمرغ','Phoenix plume','recharge','speed']
  ];
  const signatures=[
    ['تیر سوم','Third arrow','یک تیر اضافه با ۷۰٪ قدرت','Extra arrow at 70% power'],
    ['سپر بازتاب','Shield echo','هر ضربه ۸ جان برمی‌گرداند','Recover 8 health per strike'],
    ['کوره','Furnace','سوختگی هدف اصلی دو برابر می‌شود','Double burn on the primary target'],
    ['تگرگ','Hail','با هر حمله هدف را نیم ثانیه منجمد کن','Freeze the target for half a second'],
    ['عهد استخوان','Bone oath','هر ضربه یک اسکلت تا سقف پنج','Raise a skeleton each hit, up to five'],
    ['باد بال','Wing gust','هر حمله تا سه دشمن را عقب می‌راند','Every attack shoves up to three enemies'],
    ['شکار بی‌صدا','Silent hunt','ضربهٔ اضافه به دشمن زیر نصف جان','Bonus strike below half health'],
    ['مدار پنجم','Fifth circuit','صاعقه دو بار دیگر می‌جهد','Two additional lightning bounces'],
    ['پرتو سوزان','Solar lance','نیزه به نزدیک‌ترین همسایه هم می‌خورد','Spear also hits the nearest neighbour'],
    ['سم غلیظ','Distillate','دوز زهر هدف دو برابر می‌شود','Double the main poison dose'],
    ['گرداب','Undertow','هر ضربه، هدف عادی را عقب می‌برد','Knock back non-bosses with each strike'],
    ['رانش زمین','Landslide','هر سه حمله، ضربهٔ دوم به همهٔ اهداف','Second area hit every third attack'],
    ['هم‌نوا','Harmony','هر نت ۳ انرژی به نوازنده می‌دهد','Each note returns 3 energy'],
    ['فتیلهٔ کوتاه','Short fuse','شلیک بعدی ۳۰٪ زودتر آماده است','Reload 30% faster'],
    ['سایهٔ دوم','Second shadow','نفرین به دو دشمن دیگر سرایت می‌کند','Spread the curse to two more enemies'],
    ['بال سرخ','Red wing','هر سه حمله، درمان و آتش پیرامونی','Heal and spread fire every third strike']
  ];
  const budget=xp=>1+Math.floor(rank(xp)/10);
  function prepare(p){
    p.legends=roster.map((_,i)=>{
      const a=p.legends?.[i],tree=[0,1,2].map(j=>Math.min(3,Math.max(0,a?.tree?.[j]|0)));
      if(tree.reduce((a,b)=>a+b)>budget(p.xp[i]))tree.fill(0);
      return {tree,chapter:Math.min(4,Math.max(0,a?.chapter|0)),armed:a?.armed!==false,
        skin:['crimson','celestials'].includes(a?.skin)?a.skin:'',echo:!!a?.echo,duo:!!a?.duo,extra:!!a?.extra,stars:(a?.stars|0)&15,
        calls:a?.calls!==false,seals:a?.seals!==false};
    });
  }
  function learn(p,id,branch,node){
    const rec=p.legends[id];if(!rec||![0,1,2].includes(branch))return false;
    if(rec.tree[branch]!==node||node>=3||rec.tree.reduce((a,b)=>a+b)>=budget(p.xp[id]))return false;
    rec.tree[branch]++;return true;
  }
  function trainHero(h,p,id,base){
    const a=p.legends[id], [attack,ward,spirit]=a.tree,m={...base};
    if(attack)m.power*=1.09;
    if(ward)m.hp*=1.18;
    if(spirit)m.recharge*=1.16;
    if(spirit>=2)m.ult*=1.22;
    const relic=a.armed?Math.min(a.chapter,3):0;
    for(const stat of relics[id].slice(2))m[stat]*=1+relic*(stat==='range'?.035:.05);
    Object.assign(h,{id,xp:p.xp[id],bonus:m,talents:a.tree.slice(),relic,echo:a.echo&&spirit===3});
  }
  function signature(b,h,targets,p,hit){
    const [m,n=m]=targets;
    switch(h.id){
      case 0:hit(targets[2]||n,.7);break;
      case 1:h.health=Math.min(h.max,h.health+8);break;
      case 2:burn(m,p*2);break;
      case 3:stun(m,.5);break;
      case 4:h.bones=Math.min(5,h.bones+1);break;
      case 5:for(const u of targets.slice(0,3))if(u.type!==5)u.dist=Math.max(0,u.dist-45);break;
      case 6:if(m.hp<=m.max/2)hit(m,1.15);break;
      case 7:for(const u of targets.slice(4,6))hit(u,.67);break;
      case 8:if(targets.length>1)hit(targets.slice(1).reduce((a,v)=>dist(m,a)<dist(m,v)?a:v),.75);break;
      case 9:m.toxin=p*.98;break;
      case 10:if(m.type!==5)m.dist=Math.max(0,m.dist-44);break;
      case 11:if(h.shots%3===0)for(const u of targets)hit(u,.63);break;
      case 12:h.energy=Math.min(100,h.energy+3);break;
      case 13:h.cd*=.7;break;
      case 14:for(const u of targets.slice(1,3)){u.curse=3;u.fragile=.32}break;
      case 15:if(h.shots%3===0){h.health=Math.min(h.max,h.health+10);for(const u of targets)burn(u,p)}break;
    }
  }
  function init(s){
    const h=s.hero||{};
    s.hero={id:0,xp:0,life:0,cool:0,cd:0,energy:0,shots:0,flash:0,bones:0,fallen:0,
      health:100,max:100,move:0,...h};
  }
  function stats(s,h=s.hero){
    const def=roster[h.id],lv=rank(h.xp);
    const m=h.bonus||{range:1,power:1,hp:1,speed:1,recharge:1,ult:1};
    return {range:def[2]*m.range,delay:def[3]*(h.talents?.[0]>=2?.88:1),power:m.power*(23+s.wave*3.4)*def[4]*(1+.023*(lv-1)),
      hp:Math.round((100+lv*3+(h.id===1?80:h.id===11?105:0))*m.hp),speed:410*m.speed,recharge:m.recharge,ult:m.ult};
  }
  function command(b,x,y,h=b.data.hero){
    const s=b.data;
    if(s.phase!=='fight'||!Number.isFinite(x+y)||x<0||x>1024||y<0||y>1536)return false;
    if(h.life>0){
      if(h.move>0)return false;
      h.tx=x;h.ty=y;h.move=.6;return true;
    }
    if(h.cool>0)return false;
    const st=stats(s,h);
    Object.assign(h,{x,y,tx:x,ty:y,life:h.talents?.[1]>=2?21:18,cool:24,health:st.hp,max:st.hp,cd:0,move:.55,shots:0,fallen:0,stride:0,facing:1,hurt:0,ultimatePose:0,preparing:false,reborn:false,flash:0});
    if(h.talents?.[1]===3)h.ward=st.hp*.45;
    b.emit('deploy',x,y,h.id);return true;
  }
  function burn(m,p){m.fire=Math.max(m.fire,p*.56);m.burn=2.4}
  function stun(m,d){m.frozen=Math.max(m.frozen,m.type===5?d*.35:d)}
  function attack(b,h,targets,st){
    const m=targets[0],k=h.id,p=st.power;
    h.shots++;h.facing=m.x<h.x?-1:1;h.flash=.22;h.cd=st.delay;
    const hit=(n,f=1)=>{b.emit('heroHit',h.x,h.y,n.x,n.y,k);b.damage(n,p*f,18)};
    const near=targets.slice(1).filter(n=>dist(n,m)<145);
    if(k===0){
      hit(m,h.shots%4?1:2.2);if(targets[1])hit(targets[1],.54);
      if(h.shots%3===0){m.venom=3;m.toxin=p*.37}
    }else if(k===1){
      hit(m);if(h.shots%2===0)stun(m,.43);
      for(const n of near)hit(n,.68);
    }else if(k===2){
      burn(m,p);hit(m);for(const n of near){hit(n,.46);if(h.shots%3===0)burn(n,p)}
    }else if(k===3){
      hit(m,m.frozen>0||m.slow>0?1.66:1);m.slow=1.5;m.chill=.48;
      if(h.shots%3===0)for(const n of [m,...near])stun(n,.78);
    }else if(k===4){
      m.curse=2.5;m.fragile=.27;hit(m);h.health=Math.min(h.max,h.health+5);
      if(h.shots%3===0)h.bones=Math.min(h.talents?.[0]===3?5:3,h.bones+1);
      for(let j=0;j<h.bones;j++)hit(targets[(j+1)%targets.length],.37);
    }else if(k===5){
      for(const n of [m,...near]){burn(n,p);hit(n,n===m?1:.64);
        if(h.shots%3===0&&n.type!==5)n.dist=Math.max(0,n.dist-62)}
    }else if(k===6){
      m.venom=3;m.toxin=p*.27;hit(m,m.hp<m.max*.28?3.4:1.13);
    }else if(k===7){
      targets.slice(0,4).forEach((n,j)=>{n.guard=0;hit(n,.83**j);if(h.shots%3===0)stun(n,.36)});
    }else if(k===8){
      const dx=m.x-h.x,dy=m.y-h.y,len=Math.max(1,dist(m,h));
      for(const n of targets.filter(n=>(n.x-h.x)*dx+(n.y-h.y)*dy>=0&&
          Math.abs((n.x-h.x)*dy-(n.y-h.y)*dx)/len<47).slice(0,4)){
        n.guard=0;if(h.shots%3===0)burn(n,p);hit(n,n===m?1:.65);
      }
    }else if(k===9){
      for(const n of [m,...near]){n.venom=3;n.toxin=Math.max(n.toxin||0,p*.49);n.curse=2;n.fragile=.2;hit(n,n===m?1:.31)}
    }else if(k===10){
      for(const n of targets.slice(0,2)){
        n.slow=1.1;n.chill=.54;if(h.shots%3===0&&n.type!==5)n.dist=Math.max(0,n.dist-80);hit(n,n===m?1:.68);
      }
    }else if(k===11){
      for(const n of targets){if(h.shots%2===0)stun(n,.55);hit(n,n===m?1:.55)}
    }else if(k===12){
      targets.slice(0,3).forEach((n,i)=>hit(n,1-i*.24));
      h.health=Math.min(h.max,h.health+4);
      const ally=b.data.hero===h?b.data.ally:b.data.hero;
      if(ally?.life>0){ally.health=Math.min(ally.max,ally.health+6);ally.energy=Math.min(100,ally.energy+1.4)}
    }else if(k===13){
      const heavy=h.shots%3===0;
      for(const n of [m,...near]){if(heavy)burn(n,p);hit(n,(n===m?1:.53)*(heavy?1.43:1))}
    }else if(k===14){
      m.fragile=.31;m.curse=2.6;hit(m,m.type===5?1.6:1);
      if(h.shots%3===0)h.energy=Math.min(100,h.energy+4);
    }else if(k===15){
      burn(m,p*.66);hit(m,h.shots%4?1:2.7);
      if(h.shots%4===0)for(const n of near)hit(n,.78);
    }
    if(h.talents?.[0]===3)signature(b,h,targets,p,hit);
  }
  function ultimate(b,h=b.data.hero){
    const s=b.data,k=h.id,st=stats(s,h),p=st.power*st.ult;
    const foes=s.monsters.filter(n=>n.hp>0).sort((a,b)=>b.hp-a.hp);
    if(s.phase!=='fight'||h.energy<100||h.life<=0||!foes.length)return false;
    h.energy=0;h.ultimatePose=.42;h.facing=foes[0].x<h.x?-1:1;
    if(h.echo){
      // A distinct alternative to the normal ultimate, never stacked with it.
      for(const n of foes){
        if(k%4===0){n.venom=4;n.toxin=p*.82}
        if(k%4===1){n.guard=0;stun(n,2.9)}
        if(k%4===2){burn(n,p*2.4);n.curse=3;n.fragile=.26}
        if(k%4===3){n.slow=4;n.chill=.35}
        b.damage(n,p*(k%4===3?3.4:2.8),18);b.emit('heroHit',h.x,h.y,n.x,n.y,k);
      }
      h.health=h.max;b.emit('ultimate',h.x,h.y,k);return true;
    }
    if(k===1){s.castles=s.castles.map(v=>Math.min(b.keepLimit(),v+3));s.hp=Math.min(...s.castles);h.health=h.max}
    if(k===4)h.bones=5;
    if(k===12){
      for(const u of [s.hero,s.ally])if(u?.life>0){u.health=u.max;u.life+=4}
      s.castles=s.castles.map(v=>Math.min(b.keepLimit(),v+1));s.hp=Math.min(...s.castles);
    }
    if(k===15){h.health=h.max;h.life+=5}
    for(const [i,n] of foes.entries()){
      if(k===2)burn(n,p*3);
      if(k===3)stun(n,4.5);
      if(k===5&&n.type!==5)n.dist=Math.max(0,n.dist-185);
      if(k===7){stun(n,1.3);n.guard=0}
      if(k===6&&i>0)continue;
      if(k===8){n.guard=0;burn(n,p*1.8)}
      if(k===9){n.venom=5;n.toxin=p*1.16;n.fragile=.42;n.curse=5}
      if(k===10){n.slow=4;n.chill=.42;if(n.type!==5)n.dist=Math.max(0,n.dist-215)}
      if(k===11)stun(n,2.8);
      if(k===13&&i>=6)continue;
      if(k===14){n.fragile=.56;n.curse=6;if(i===0)stun(n,3.6)}
      if(k===15)burn(n,p*2.5);
      b.damage(n,p*[4.9,1.4,2.7,1.7,2.8,3,11,3.8,3.1,1.65,2.2,2.5,1.8,5.6,i===0?8:1.6,2.75][k],18);
      b.emit('heroHit',h.x,h.y,n.x,n.y,k);
    }
    b.emit('ultimate',h.x,h.y,k);return true;
  }
  function tick(b,dt,h=b.data.hero){
    const s=b.data;
    h.cool=Math.max(0,h.cool-dt);h.fallen=Math.max(0,h.fallen-dt);
    if(h.life<=0)return;
    const st=stats(s,h);
    h.ultimatePose=Math.max(0,(h.ultimatePose||0)-dt);h.hurt=Math.max(0,(h.hurt||0)-dt);
    h.move-=dt;h.life-=dt;h.flash-=dt;h.cd-=dt;
    h.energy=Math.min(100,h.energy+dt*7.5*st.recharge);
    if(Number.isFinite(h.tx)){
      const d=Math.hypot(h.tx-h.x,h.ty-h.y),r=Math.min(1,st.speed*dt/(d||1));
      h.stride=(h.stride||0)+d*r;
      if(Math.abs(h.tx-h.x)>3)h.facing=h.tx>h.x?1:-1;
      h.x+=(h.tx-h.x)*r;h.y+=(h.ty-h.y)*r;
    }
    h.preparing=false;const units=[];
    for(const m of s.monsters)if(m.hp>0){
      const d=dist(h,m);if(d>st.range)continue;
      if(d<80&&h.hurt<=0)h.hurt=.48;
      if(h.cd<.16)h.preparing=true;
      if(d<80){
        const hurt=dt*(m.type===5?30:8)*(h.id===1?.44:h.id===11?.35:h.id===5?.5:1);
        const absorbed=Math.min(hurt,h.ward||0);if(absorbed)h.ward-=absorbed;
        h.health-=hurt-absorbed;
      }
      if(h.cd<=0)units.push(m);
    }
    if(h.id===15&&h.health<=0&&h.life>0&&!h.reborn){
      h.reborn=true;h.health=.5*h.max;h.energy=Math.min(100,h.energy+18);b.emit('heal',h.x,h.y,0);
    }
    if(h.health<=0||h.life<=0){
      h.life=0;h.fallen=.78;h.bones=0;h.cool=h.health<=0?9:6;b.emit('retreat',h.x,h.y,h.id);return;
    }
    if(units.length){
      units.sort((u,v)=>h.id===6||h.id===14?v.hp-u.hp:b.lanes[u.lane].length-u.dist-b.lanes[v.lane].length+v.dist);
      attack(b,h,units,st);
    }
  }
  const affinity=[0,1,2,3,0,2,0,3,2,0,3,1,1,2,3,1];
  const creeds=[['زهر','Venom'],['درمان','Renewal'],['آتش','Flame'],['یخبندان','Frost']];
  function join(b){
    const s=b.data,a=s.hero,z=s.ally;
    if(!z||s.phase!=='fight'||!s.monsters.some(n=>n.hp>0)||
        [a,z].some(h=>h.life<=0||h.energy<60))return false;
    const power=[a,z].reduce((v,h)=>v+stats(s,h).power*stats(s,h).ult,0)/2;
    for(const h of [a,z]){
      h.energy-=60;h.ultimatePose=.42;
      const e=affinity[h.id];
      if(e===1)for(const friend of [a,z])friend.health=Math.min(friend.max,friend.health+friend.max*.37);
      for(const n of s.monsters)if(n.hp>0){
        if(e===0){n.venom=4;n.toxin=Math.max(n.toxin||0,power*.5);n.curse=4;n.fragile=.28}
        if(e===2)burn(n,power*1.7);
        if(e===3)stun(n,2.2);
        b.damage(n,power*(affinity[a.id]===affinity[z.id]?2.35:1.8),18);
        b.emit('heroHit',h.x,h.y,n.x,n.y,h.id);
      }
    }
    s.links=(s.links||0)+1;b.emit('link',a.x,a.y,z.x,z.y);return true;
  }
  return {join,affinity,creeds,relics,signatures,budget,prepare,learn,trainHero,roster,init,rank,stats,command,tick,ultimate};
})();
if(typeof module!=='undefined')module.exports=Champions;
