'use strict';
const Arena=(()=>{
  let pick=0,pending=null,sandbox=null;
  const data=()=>prefs.arena;
  const spec=()=>Trials.plan(pick,Command.day(new Date()),Math.floor(Math.random()*4294967296));
  function enter(id=pick){
    sandbox=null;pick=id;page='arena';overlay='';pending=null;cancelTouch();
  }
  function back(){if(pending)pending=null;else if(sandbox)sandbox=null;else page='home'}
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
      relicArt(icon,x+34,mid,Math.min(61,h*.72));
      label(name(title),x+122,mid-11,16,sel?gold:white,123);
      label(a.best[i]?tr('رکورد  ','Best  ')+num(a.best[i]):waves?num(waves)+tr(' موج',' waves'):tr('بی‌پایان','Endless'),x+122,mid+13,13,aqua,118);
      hit('trial'+i,x,y,192,h-8,()=>pick=i);
    });
    const y=H-250,[title,tip,level]=Trials.modes[pick];
    rect(14,y,392,143,16,'#0b1c38f5','#e8bf67',1.5);
    label(name(title),210,y+26,21,gold,362);
    label(name(tip),210,y+59,15,white,366);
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
      confirmBox(tr('چالش تازه؟','New challenge?'),tr('فقط ذخیرهٔ چالش قبلی جایگزین می‌شود','Only the previous challenge will be replaced'),()=>begin(pending),()=>pending=null);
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
      rect(x-20,y-31,40,6,3,navy);
      rect(x-19,y-30,38*t.cargo/14,4,2,'#77f194');
    }
  }
  function siegeButton(){
    const t=state.trial;
    if(t?.id!==5||!t.wall)return;
    const x=8,y=fieldTop+12;
    tile(x,y,103,51,t.ammo>=9?'red':'dark',13);
    relicArt(11,x+23,y+26,41);
    label(tr('دژ ','Fort ')+num(t.wall),x+67,y+15,14,white,58);
    label(num(t.ammo)+' / '+num(9),x+67,y+36,13,gold,58);
    hit('bombard',x,y,103,54,()=>{
      if(!Trials.bombard(state)){inform(tr('۹ مهمات لازم است','Collect 9 ammo'));return}
      Sound.play('meteor');if(!prefs.calm)shake=5;
      inform(t.wall?tr('یک دیوار فرو ریخت','One wall down'):tr('دژ دشمن سقوط کرد','Fort destroyed'));save();
    });
  }
  function finish(){
    const s=state,t=s.trial,y=(H-468)/2,won=s.phase==='won';
    buttons.length=0;rect(0,0,W,H,0,'#030b1fcf');panel(24,y,372,468);
    const title=Trials.modes[t.id];
    glow(210,y+88,92,won?'#fdca5b8a':'#ff443c6c');relicArt(title[4],210,y+79,106);
    label(won?tr('پیروزی','VICTORY'):t.wall>0&&s.wave===t.waves?tr('دژ پابرجاست','FORT STANDS'):t.cargo===0?tr('کاروان سقوط کرد','CARAVAN LOST'):tr('پایان چالش','RUN ENDED'),210,y+156,26,won?gold:'#ffb194');
    label((t.season!=null?name(Seasons.catalog[t.season][0])+'   •   '+num(t.part+1):name(title[0]))+(t.bonus?tr('   •   یک صندوق ویژه','   •   Bonus chest'):''),210,y+196,18,aqua);
    label(tr('موج کامل  ','Waves  ')+num(s.cleared)+'   •   '+tr('شکار  ','Kills  ')+num(s.kills),210,y+235,16);
    if(s.cityLoot)City.amounts(s.cityLoot,210,y+275,307);
    button('tryAgain',48,y+307,324,48,tr('تکرار چالش','Play again'),retry,'green');
    button('toArena',48,y+378,324,48,t.season!=null?tr('داستان فصل','Season story'):tr('بازگشت به چالش‌ها','Challenges'),()=>{
      mainMenu();
      if(t.season!=null){Seasons.select(prefs,t.season);write('options',prefs);Court.open('story')}
      else enter(t.id);
    },'blue');
  }
  function retry(){
    pick=state.trial.id;
    if(state.trial.season!=null){
      const {season,part,legendary,level}=state.trial;
      begin({...spec(),season,part,legendary,level});return;
    }
    if(pick===9){const {level,enemy,count}=state.trial;begin({...spec(),level,enemy,count});return}
    begin(spec());
  }
  return {tale,draft,siegeButton,objective,field,enter,view,back,choice,finish,retry};
})();
