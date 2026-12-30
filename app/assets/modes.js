'use strict';
// Trial state travels with its own saved battle. The underlying realm is immutable.
const Trials=(()=>{
  const modes=[
    [['راه سرنوشت','Roguelike'],['پس از هر موج یکی از سه قدرت تصادفی را برگزین','Pick one of three random powers after every wave'],0,7,10],
    [['نبرد غول‌ها','Boss Rush'],['پنج فرمانروا را پشت سر هم شکست بده','Defeat five different bosses in succession'],1,5,0],
    [['بقا','Survival'],['موج‌های بی‌پایان و یک غول در هر پنج موج','Endless waves with a boss every fifth wave'],3,0,1],
    [['تک‌جان','Hardcore'],['یک جان و بدون سپر، یک نفوذ کافی است','One life and no shields. Stop every breach'],2,7,8],
    [['دفاع از کاروان','Caravan'],['نگذار مهاجمان به واگن در حال حرکت برسند','Keep raiders away from the moving wagon'],0,6,9],
    [['محاصره','Siege'],['با شکار دشمن مهمات بگیر و پیش از پایان دژ را بزن','Earn ammo from kills and raze the fort by wave six'],2,6,11],
    [['شب بی‌پایان','Night watch'],['در تاریکی برد کمتر است، برج سایه را تقویت کن','Range falls at night. Shadow towers gain power'],16,9,4],
    [['چالش روز','Daily'],['نخستین پیروزی هر روز یک صندوق اضافه دارد','Win today’s challenge for one bonus chest'],0,6,14],
    [['گزینش برج','Draft'],['در شش انتخاب، دستهٔ برج‌های خود را بساز','Pick one tower per round to build a deck of six'],4,8,2],
    [['تمرین آزاد','Sandbox'],['نقشه و دشمن دلخواه، طلای نامحدود و بدون پاداش','Choose the map and enemy. Unlimited gold, no rewards'],0,0,13],
  ];
  const boons=[
    [['تیغه‌های سرخ','Red blades'],['۲۲٪ قدرت پایهٔ بیشتر برای برج‌ها','Add 22% of base tower damage'],0],
    [['دید شاهین','Hawk sight'],['برد و سرعت شلیک بیشتر','Extend range and fire faster'],2],
    [['خزانه','Treasury'],['۲۴۰ سکه برای ساخت و ارتقا','Gain 240 coins for this run'],7],
    [['سپر جادویی','Warding'],['۶ سپر برای دژها','Add 6 points of shared shielding'],1],
    [['آتش آسمان','Starfire'],['بازیابی جادوها ۲۰٪ سریع‌تر','Spells recharge 20% faster'],10],
    [['روح نبرد','Battle spirit'],['۵۰ انرژی و ۲ جان برای دژها','Gain 50 energy and restore 2 keep HP'],5],
    [['جایزهٔ شکار','Bounty'],['هر شکار ۲ سکهٔ بیشتر می‌دهد','Gain 2 additional coins per kill'],8]
  ];
  function shuffle(items,key){
    const bag=items.slice();
    for(let i=bag.length-1;i>0;i--){
      key=(Math.imul(1664525,key)+1013904223)>>>0;
      const j=Math.floor(key/4294967296*(i+1));
      [bag[i],bag[j]]=[bag[j],bag[i]];
    }
    return bag;
  }
  function init(p){
    const a=p.arena??={};
    a.best=modes.map((_,i)=>a.best?.[i]||0);
    if(!a.save?.trial||!modes[a.save.trial.id]||!Array.isArray(a.save.towers))a.save=null;
    return a;
  }
  function plan(id,day,seed){
    const [, ,level,waves]=modes[id];
    const spec={id,day,seed,level,waves};
    if(id===7){
      spec.level=(day*37+3)%100;spec.seed=day;spec.featured=(day*7)%18;
    }
    if(id===1)spec.bosses=shuffle(Array.from({length:15},(_,i)=>i),seed).slice(0,5);
    return spec;
  }
  function apply(s,spec){
    const t=s.trial={...spec};
    if(t.lead!=null){
      s.gold+=t.partner!=null?230:260+100*t.quest;
      s.hero.energy=Math.min(100,s.hero.energy+35);
    }
    if(t.season!=null){
      s.gold+=125;
      if(t.legendary)s.difficulty=2;
    }
    if(t.id===9){
      s.gold=9999;s.endless=true;t.enemy??=0;t.count??=8;
    }
    if(t.id===8){
      s.phase='gift';t.deck=[];t.pool=shuffle(Array.from({length:18},(_,i)=>i),t.seed);
    }
    if(t.id===7)s.gold+=180;
    if(t.id===6){s.gold+=260;t.night=true}
    if(t.id===5){t.wall=4;t.ammo=0;s.gold+=190}
    if(t.id===4){t.cargo=14;t.travel=0;s.gold+=200}
    if(t.id===3){
      s.hp=1;s.castles.fill(1);s.difficulty=1;s.gold+=180;
      if(s.realmBonus)s.realmBonus.shield=0;
    }
    if(t.id===2)s.endless=true;
    s.gold+=t.id===1?510:125;
  }
  function queue(s,w,list){
    const t=s.trial;
    if(!t)return list;
    if(t.id===9)return Array(t.enemy===5?1:t.count).fill(t.enemy);
    if(t.id===1)return [0,1,0,5,2,1,0,...(w>2?[3,2]:[])];
    const group=list.filter(k=>k!==5);
    if(t.night)group.push(28,1,28);
    if(w===t.waves||t.id===2&&w%5===0)group.splice(4,0,5);
    if(t.id===7)return shuffle(group,t.day*991+w);
    return group;
  }
  function clear(s){
    const t=s.trial;
    if(t.id===9)return 'prep';
    if(t.id===5&&s.wave===t.waves&&t.wall)return 'lost';
    if(t.id===4)t.travel=s.wave/t.waves;
    if(s.wave===t.waves)return 'won';
    if(t.id===0){
      t.options=shuffle(boons.map((_,i)=>i),t.seed+s.wave*911).slice(0,3);
      return 'gift';
    }
    return s.wave%3===0?'gift':'prep';
  }
  function take(s,i){
    const t=s.trial,n=t?.options?.[i];
    if(s.phase!=='gift'||n===undefined)return false;
    if(n<2)s.perks[n]++;
    if(n===2)s.gold+=240;
    if(n===3){s.realmBonus??={};s.realmBonus.shield=(s.realmBonus.shield||0)+6}
    if(n===4)t.haste=(t.haste||0)+.20;
    if(n===5){
      s.hero.energy=Math.min(100,s.hero.energy+50);
      s.castles=s.castles.map(h=>Math.min(20,h+2));s.hp=Math.min(...s.castles);
    }
    if(n===6)t.bounty=(t.bounty||0)+2;
    delete t.options;s.phase='prep';return true;
  }
  const key=t=>t.partner==null?'s'+t.lead+'_'+t.quest:'d'+t.id;
  function record(p,s,outcome){
    const a=p.arena,t=s.trial;
    if(t.id===9)return false;
    if(t.id===7&&outcome==='won'&&t.day>(a.daily||0)){
      a.daily=t.day;t.bonus=true;p.profile.boxes++;
    }
    if(t.lead!=null){
      const id=key(t);a.heroBest??={};a.heroBest[id]=Math.max(a.heroBest[id]||0,s.cleared);return true;
    }
    a.best[t.id]=Math.max(a.best[t.id],s.cleared);
    return true;
  }
  function escort(b,dt){
    const s=b.data,t=s.trial,lane=b.lanes[0];
    t.travel=Math.min(s.wave/t.waves,t.travel+dt/(18*t.waves));
    const distance=lane.length*(.94-.87*t.travel);
    for(const m of s.monsters){
      if(m.hp<=0||m.raided||m.lane!==0||Math.abs(m.dist-distance)>64)continue;
      m.raided=true;t.cargo=Math.max(0,t.cargo-(m.type===5?4:1));
      b.emit('leak',m.x,m.y,1);
      if(!t.cargo){s.hp=0;return}
    }
  }
  function bombard(s){
    const t=s.trial;
    if(t?.id!==5||t.ammo<9||!t.wall||!['prep','fight'].includes(s.phase))return false;
    t.ammo-=9;t.wall--;t.strike=s.clock;return true;
  }
  function draft(s,i){
    const t=s.trial;
    if(s.phase!=='gift'||!t?.pool||!Number.isInteger(i)||i<0||i>=3)return false;
    t.deck.push(t.pool.splice(0,3)[i]);
    if(!t.pool.length){delete t.pool;s.phase='prep'}
    return true;
  }
  return {key,draft,bombard,escort,modes,boons,init,plan,apply,queue,clear,take,record,shuffle};
})();
if(typeof module!=='undefined')module.exports=Trials;
