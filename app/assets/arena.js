'use strict';
const Arena=(()=>{
  let pick=0,pending=null,sandbox=null;
  const data=()=>prefs.arena;
  const spec=()=>Trials.plan(pick,Command.day(new Date()),Math.floor(Math.random()*4294967296));
  function enter(id=pick){
    sandbox=null;pick=id;page='arena';overlay='';pending=null;cancelTouch();
  }
  function back(){if(pending)cancelPending();else if(sandbox)sandbox=null;else page='home'}
  function cancelPending(){
    const t=pending;pending=null;
    if(t?.lead!=null){page='home';Vanguard.returnTo(t)}
  }
  function tale(node){
    enter(node.id);
    play({...spec(),...node});
  }
  function begin(t){
    pending=null;sandbox=null;
    start(t.level,null,0,false,t);
  }
  function play(t){
    if(data().save){pending=t;return}
    begin(t);
  }
  function view(){
    sceneBase(tr('میدان چالش','CHALLENGES'),back);
    if(sandbox&&!pending)return practice();
    const a=data(),h=Math.min(121,(H-352)/5),top=92;
    Trials.modes.forEach(([title,,level,waves,icon],i)=>{
      const x=15+i%2*198,y=top+Math.floor(i/2)*h,sel=i===pick;
      rect(x,y,192,h-8,13,grad(y,y+h,sel?['#52418e','#292455']:['#234569','#0a1b35']),sel?gold:'#456b8b',sel?2.5:1);
      const mid=y+h/2-4;
      glow(x+34,mid,h*.48,sel?'#efc3537e':'#76a2ed50');
      emblem(i,x+34,mid,Math.min(61,h*.79));
      label(name(title),x+122,mid-11,16,sel?gold:white,123);
      label(a.best[i]?tr('رکورد  ','Best  ')+num(a.best[i]):waves?num(waves)+tr(' موج',' waves'):tr('بی‌پایان','Endless'),x+122,mid+13,13,aqua,118);
      hit('trial'+i,x,y,192,h-8,()=>pick=i);
    });
    const y=H-250,[title,tip,level]=Trials.modes[pick];
    rect(14,y,392,143,16,'#0b1c38f5','#e8bf67',1.5);
    label(name(title),210,y+26,21,gold,362);
    twoLines(name(tip),210,y+59,360,15,white);
    if(pick===7){
      const t=Trials.plan(pick,Command.day(new Date()),0);
      label(name(Realms[t.level].name)+'   •   '+name(Towers[t.featured].name)+' +50%',210,y+91,16,aqua,343);
      label(a.daily>=t.day?tr('صندوق امروز دریافت شد','Daily chest claimed'):tr('تغییر در نیمه‌شب محلی','Changes at local midnight'),210,y+121,14,gold);
    }else label(name(Realms[level].name),210,y+104,16,aqua,320);
    if(a.save){
      button('dropTrial',345,24,58,41,tr('حذف','Clear'),()=>pending='clear','dark',14);
      button('resumeTrial',15,H-92,190,48,tr('ادامه','Resume'),()=>{
        const s=JSON.parse(JSON.stringify(a.save));start(s.level,s);
      },'blue',17);
      label(name(Trials.modes[a.save.trial.id][0])+'   •   '+num(a.save.wave||1),110,H-21,13,gold,184);
    }
    button('enterTrial',a.save?214:52,H-92,a.save?191:316,48,tr('چالش تازه','New challenge'),()=>{if(pick===9)sandbox={...spec(),enemy:0,count:8};else play(spec())},'green',18);
    if(pending){
      buttons.length=0;rect(0,0,W,H,0,'#010922ce');
      if(pending==='clear'){
        confirmBox(tr('حذف چالش؟','Clear challenge?'),tr('ذخیرهٔ نبرد اصلی حفظ می‌شود','Your campaign save will stay intact'),()=>{
          a.save=null;pending=null;write('options',prefs);
        },()=>pending=null);return;
      }
      confirmBox(tr('چالش تازه؟','New challenge?'),tr('فقط ذخیرهٔ چالش قبلی جایگزین می‌شود','Only the previous challenge will be replaced'),()=>begin(pending),cancelPending);
    }
  }
  function practice(){
    const y=H/2-242,t=sandbox;
    panel(16,y,388,510);
    label(tr('تمرین آزاد','SANDBOX'),210,y+40,23,gold);
    sprite(t.enemy===5?bossOf(t.level).icon:foeIcon(t.enemy),210,y+130,128,126);
    [['level',Realms.length,Realms[t.level].name],['enemy',Enemies.length,enemyOf(t.level,t.enemy).name],
      ['count',24,['تعداد','Group']]].forEach(([key,n,title],i)=>{
      const v=y+202+i*62;
      for(const d of [-10,-1,1,10]){
        button(key+d,38+[-10,-1,1,10].indexOf(d)*48+(d>0?158:0),v,42,42,
          Math.abs(d)===1?(d<0?'‹':'›'):d>0?'+10':'−10',()=>{
            const low=i===2?1:0;
            t[key]=(t[key]-low+d+n)%n+low;
          },'dark',14);
      }
      label(name(title),210,v+12,15,white,144);
      label(num(i===2?(t.enemy===5?1:t.count):t[key]+1)+' / '+num(n),210,v+34,13,aqua,132);
    });
    label(tr('هر موج غول فقط یک فرمانروا دارد','Boss waves use a single commander'),210,y+403,14,aqua);
    button('practice',48,y+436,324,45,tr('تمرین را شروع کن','Begin practice'),()=>play(t),'green');
  }
  function draft(){
    const t=state.trial,y=(H-480)/2;
    buttons.length=0;rect(0,0,W,H,0,'#030b1fcf');panel(14,y,392,480);
    button('draftExit',326,y+19,54,37,'‹',mainMenu,'dark');
    label(tr('گزینش برج','DRAFT')+'   '+num(t.deck.length+1)+' / '+num(6),210,y+39,23,gold);
    label(tr('یکی از این سه برج را انتخاب کن','Choose one of these three towers'),210,y+76,15,aqua);
    t.pool.slice(0,3).forEach((k,i)=>{
      const v=y+102+i*95;
      tile(33,v,354,82,['purple','green','blue'][i],13);
      sprite(towerIcon(k),80,v+40,66,65);
      label(name(Towers[k].name),223,v+24,18,white,164);
      coin(316,v+23,8);label(num(Towers[k].cost),348,v+23,14,gold,42);
      label(name(Towers[k].tip),247,v+55,14,white,250);
      hit('draft'+i,33,v,354,85,()=>{if(Trials.draft(state,i))save()});
    });
    for(let i=0;i<6;i++){
      ellipse(65+i*58,y+429,24,24,navy,'#8aaac4');
      if(i<t.deck.length)sprite(towerIcon(t.deck[i]),65+i*58,y+429,43,44);
    }
  }
  function choice(){
    buttons.length=0;rect(0,0,W,H,0,'#000c22c7');
    const y=H/2-225;panel(18,y,384,450);
    button('boonExit',324,y+21,53,37,'‹',mainMenu,'dark');
    label(tr('یک قدرت برگزین','CHOOSE A POWER'),210,y+48,22,gold);
    label(tr('تا پایان همین چالش','Lasts for this run'),210,y+82,15,aqua);
    state.trial.options.forEach((id,i)=>{
      const [title,tip,icon]=Trials.boons[id],v=y+110+i*106;
      tile(42,v,336,88,['purple','blue','green'][i],12);
      relicArt(icon,88,v+44,70);
      label(name(title),246,v+27,18,white,228);label(name(tip),246,v+59,14,white,240);
      hit('boon'+i,42,v,336,92,()=>{if(Trials.take(state,i)){Sound.play('build');save()}});
    });
  }
  function objective(t){
    if(t.id===9)return tr('تمرین بدون پاداش','Practice only');
    if(t.id===7)return name(Towers[t.featured].name)+tr('   •   قدرت ۵۰٪ بیشتر','   •   +50% power');
    if(t.night)return tr('برد ۱۶٪ کمتر   •   سایه ۲۵٪ قوی‌تر','Range −16%   •   Shadow power +25%');
    if(t.id===5)return t.wall?tr('مهمات  ','Ammo  ')+num(t.ammo)+tr('   •   با ۹ مهمات دژ قرمز را بزن','   •   Tap the fort for 9 ammo'):tr('دژ فرو ریخت، زنده بمان','Fort down. Survive the assault');
    if(t.id===4)return tr('سلامت کاروان  ','Cargo  ')+num(t.cargo)+' / '+num(14);
    return name(battle.realm.name);
  }
  function field(){
    const t=state.trial;
    if(t.id===4){
      const p={},lane=battle.lanes[0];
      lane.place(lane.length*(.94-.87*t.travel),p);
      const x=X(p.x),y=Y(p.y);
      glow(x,y,38,'#ffe780ad');
      ellipse(x,y+7,21,6,'#03101d80');
      rect(x-17,y-10,34,15,4,'#8e411c','#532619',2);
      for(let j=-1;j<=1;j++)rect(x+11*j-5,y-22,11,17,4,j?'#feedd3':'#b63939','#924723',1.5);
      for(const d of [-11,11]){
        ellipse(x+d,y+6,6,6,'#40201b',gold,2);
        ellipse(x+d,y+6,2,2,white);
      }
      emblem(4,x-29,y-31,21);rect(x-20,y-31,40,6,3,navy);
      rect(x-19,y-30,38*t.cargo/14,4,2,'#77f194');
    }
  }
  function emblem(i,x,y,size){
    ctx.save();ctx.translate(x,y);ctx.scale(size/64,size/64);
    const c=['#9ce6ff','#ffab88','#9bf1ac','#ff7e96','#ffd071','#ffb86a','#a8b3ff','#79e2de','#eab8ff','#93ddee'][i];
    ellipse(0,0,29,29,grad(-30,30,['#3e5575','#112345','#071428']),c,1.8);
    const line=(pts,hue=c,w=3)=>path(pts,hue,w);
    const wheel=(x,y)=>{ellipse(x,y,6,6,'#392137',gold,2);ellipse(x,y,2,2,white)};
    if(i===0){
      for(const d of [-1,0,1]){
        line([[0,20],[0,5],[16*d,-7],[16*d,-13]]);
        path([[16*d-5,-10],[16*d,-20],[16*d+5,-10]],gold);
      }
    }else if(i===1){
      for(const d of [-1,1])path([[d*4,-6],[d*15,-11],[d*21,-21],[d*20,1],[d*8,9]],gold);
      path([[-10,-10],[10,-10],[15,5],[0,21],[-15,5]],grad(-10,20,['#ef6f37','#8d183b']));
      for(let d of [-1,1])line([[d*4,5],[d*10,1]],white);
    }else if(i===2){
      ctx.beginPath();ctx.moveTo(0,0);for(const d of [-1,1]){
        ctx.bezierCurveTo(24*d,-37,28*d,33,0,0);
      }ctx.strokeStyle=c;ctx.lineWidth=5;ctx.stroke();star(0,-17,5,true);
    }else if(i===3){
      heart(0,1,19);line([[3,-11],[-4,1],[3,2],[-3,15]],navy,4);
    }else if(i===4){
      rect(-19,-5,38,15,4,'#ae6134',gold,2);
      rect(-17,-15,34,17,6,'#ffe5ad','#9b5219',2);
      rect(-5,-15,10,17,2,'#ce4341');for(let d of [-12,12])wheel(d,12);
    }else if(i===5){
      line([[-18,11],[17,11],[0,-7],[-14,10]],gold,4);
      line([[-16,9],[14,-17]],'#ef9c45',5);
      ellipse(15,-16,7,7,'#8b99ad',white,2);wheel(-12,13);wheel(13,13);
    }else if(i===6){
      ellipse(-3,0,18,19,'#f9eaaa');ellipse(5,-5,15,16,'#1b3256');star(14,-9,7,true);
    }else if(i===7){
      rect(-17,-16,34,33,5,'#d4f1ff',c,2);rect(-17,-15,34,9,4,'#cb435b');
      for(let d of [-10,10])line([[d,-20],[d,-12]],gold,4);
      path([[-9,5],[-3,11],[10,-2]],'#147057',4);
    }else if(i===8){
      for(let j=-1;j<=1;j++){
        ctx.save();ctx.rotate(j*.43);rect(j*7-10,-16,20,31,4,j?'#443774':'#824ca6',c,1.7);
        star(j*7,0,6,true);ctx.restore();
      }
    }else{
      for(let j=0;j<3;j++)ellipse(0,0,18-j*7,18-j*7,j%2?'#f2ddc0':'#dd3f44',white);
      line([[0,0],[18,-18]],gold,3);path([[13,-15],[14,-23],[22,-22],[23,-16]],c);
    }
    ctx.restore();
  }
  function reason(t,s){
    if(t.id===2)return tr('بهترین موج قبلی ','Prior best ')+num(t.prior||0)+'  •  '+tr('تفاوت ','Delta ')+num(s.cleared-(t.prior||0));
    if(t.id===5&&t.wall)return tr('دیوار باقی‌مانده ','Walls left ')+num(t.wall)+'  •  '+tr('هر شلیک ۹ مهمات','9 ammo per shot');
    if(t.id===4&&!t.cargo)return tr('واگن را در طول مسیر پوشش بده','Cover the wagon along the road');
    if(s.breach)return name(s.breach.type===5?Bosses[battle.bossID() ].name:Enemies[s.breach.type].name)+tr('  •  مسیر ','  •  Lane ')+num(s.breach.lane+1)+tr('  •  موج ','  •  Wave ')+num(s.wave);
    return '';
  }
  function strip(){
    const t=state.trial;if(!t)return;
    if(state.ally)partnerBar();
    const y=64,h=fieldTop-y-2-(state.ally?51:0),mid=y+h/2;
    rect(0,y,W,h,0,'#071832');emblem(t.id,22,mid,Math.min(34,h));
    if(t.quest!=null&&t.id===4)label(Sagas.contract(t,true),320,mid,13,gold,163);
    if(t.id===5){
      const ready=t.wall>0&&t.ammo>=9;
      label(tr('دیوارها ','Walls ')+num(t.wall)+'   •   '+tr('مهمات ','Ammo ')+num(t.ammo),149,mid-11,15,white,206);
      label(ready?tr('آمادهٔ شلیک','Ready to fire'):t.wall?tr('هر شلیک ۹ مهمات','9 ammo per shot'):tr('دژ سقوط کرد','Fort down'),149,mid+12,14,ready?gold:aqua,202);
      if(t.wall)button('bombard',263,y+2,146,54,tr('شلیک','Fire'),()=>{
        if(!interactive())return;
        if(!Trials.bombard(state)){inform(tr('۹ مهمات لازم است','Collect 9 ammo'));return}
        Sound.play('meteor');if(!prefs.calm)shake=5;
        inform(t.wall?tr('یک دیوار فرو ریخت','One wall down'):tr('دژ دشمن سقوط کرد','Fort destroyed'));save();
      },ready?'red':'dark',16);
    }else{
      const text=t.id===4?objective(t):t.id===9?tr('تمرین آزاد  •  بدون پاداش','Sandbox  •  No rewards'):
        t.id===2?tr('بقا • موج کامل ','Cleared ')+num(state.cleared):name(Trials.modes[t.id][0])+'  •  '+num(state.cleared)+' / '+num(t.waves);
      label(text,145,mid,14,t.id===9?gold:white,203);
      if(t.id===4&&t.quest!=null){
        rect(262,mid+11,135,3,1,'#582d3c');
        if(t.cargo)rect(262,mid+11,135*t.cargo/14,3,1,'#74e5a5');
      }else if(t.id===4){
        rect(266,mid-5,140,10,5,'#582d3c');
        if(t.cargo)rect(266,mid-5,140*t.cargo/14,10,5,'#74e5a5');
      }else if(t.quest!=null)label(Sagas.contract(t,true),325,mid,13,gold,159);
      else label(t.id===9?tr('طلای آزاد','Free gold'):tr('رکورد ','Best ')+num(Math.max(t.prior||0,state.cleared)),330,mid,14,aqua,145);
    }
  }
  function finish(){
    const s=state,t=s.trial,y=(H-468)/2,won=s.phase==='won';
    buttons.length=0;rect(0,0,W,H,0,'#030b1fcf');panel(24,y,372,468);
    const title=Trials.modes[t.id];
    glow(210,y+88,92,won?'#fdca5b8a':'#ff443c6c');
    if(t.lead==null)emblem(t.id,210,y+79,106);
    else{
      const p=Jewel.clock(),pose={phase:p*2,gait:0,t:p};
      if(won)for(let j=0;j<12;j++){
        const r=j*TAU/12+p*.3;
        spark(210+105*Math.cos(r),y+80+47*Math.sin(r),3+Math.sin(j+3*p),gold);
      }
      if(t.partner!=null){
        heroArt(t.lead,150,y+79,108,Heroes.rank(s.hero.xp),pose);
        heroArt(t.partner,270,y+79,108,Heroes.rank(s.ally.xp),{...pose,flip:true});
      }else if(t.grant&&t.quest<2){
        const z=104+Math.sin(p*2)*3;
        ctx.drawImage(images.heirlooms,...heroCrop('heirlooms',t.lead),210-z/2,y+79-z/2,z,z);
      }else heroArt(t.lead,210,y+79,114,Heroes.rank(s.hero.xp),pose,t.grant&&t.quest===2?'crimson':null);
    }
    label(won?tr('پیروزی','VICTORY'):t.wall>0&&s.wave===t.waves?tr('دژ پابرجاست','FORT STANDS'):t.cargo===0?tr('کاروان سقوط کرد','CARAVAN LOST'):tr('پایان چالش','RUN ENDED'),210,y+156,26,won?gold:'#ffb194');
    label((t.quest!=null?name(Sagas.tales[t.lead][2])+'   ·   '+num(t.quest+1):t.season!=null?name(Seasons.catalog[t.season][0])+'   •   '+num(t.part+1):name(title[0]))+(t.bonus?tr('   •   یک صندوق ویژه','   •   Bonus chest'):''),210,y+196,18,aqua);
    label(tr('موج کامل  ','Waves  ')+num(s.cleared)+'   •   '+tr('شکار  ','Kills  ')+num(s.kills),210,y+235,16);
    const remaining=won?'':reason(t,s);
    if(t.grant||t.shards){
      const extra=t.shards?'  +'+num(t.shards)+tr(' تکه',' shards'):'';
      const msg=t.grant==='duo'?tr('جلوهٔ نهایی هر دو قهرمان آزاد شد','Both ultimate seals unlocked'):[
        name(Heroes.relics[t.lead]),tr('ارتقای یادگار و فریاد نبرد','Heirloom II and battle cry'),
        tr('یادگار کامل و لباس حماسی','Heirloom III and Epic outfit'),tr('داستان این قهرمان کامل شد','Chronicle complete')][t.quest];
      label((t.grant?msg:tr('ستارهٔ فصل','Chapter star'))+extra,210,y+271,17,gold,330);
    }
    else if(remaining)twoLines(remaining,210,y+271,333,15,gold);
    else if(s.cityLoot)City.amounts(s.cityLoot,210,y+275,307);
    button('tryAgain',48,y+307,324,48,tr('تکرار چالش','Play again'),retry,'green');
    button('toArena',48,y+378,324,48,t.lead!=null?tr('تالار قهرمانان','Hero hall'):t.season!=null?tr('داستان فصل','Season story'):tr('بازگشت به چالش‌ها','Challenges'),()=>{
      mainMenu();
      if(t.lead!=null)Vanguard.returnTo(t);
      else if(t.season!=null)Court.open('story',t.season);
      else enter(t.id);
    },'blue');
  }
  function retry(){
    pick=state.trial.id;
    if(state.trial.lead!=null){
      const {level,waves,lead,quest,partner}=state.trial;
      const params=quest==null?{level,waves,lead,partner}:Sagas.node(lead,quest);
      begin({...spec(),...params});return;
    }
    if(state.trial.season!=null){
      const {season,part,legendary,level}=state.trial;
      begin({...spec(),season,part,legendary,level});return;
    }
    if(pick===9){const {level,enemy,count}=state.trial;begin({...spec(),level,enemy,count});return}
    begin(spec());
  }
  return {tale,draft,strip,emblem,objective,field,enter,view,back,choice,finish,retry};
})();
