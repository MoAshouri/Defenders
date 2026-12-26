'use strict';
const assert=require('node:assert/strict');
const fs=require('node:fs');
module.exports=async function exerciseCity(tab,tap,wait){
  fs.mkdirSync('out/screens',{recursive:true});
  const capture=async key=>{
    await tab.waitForTimeout(360);
    await tab.screenshot({path:'out/screens/'+key+'.png'});
  };
  await tab.evaluate(()=>{
    const p=JSON.parse(JSON.stringify(prefs));delete p.kingdom;
    p.fa=true;p.xp[0]=111;p.active=0;p.stars[0]=3;p.profile.dust=32;
    window.backgroundGame();localStorage.clear();write('options',p);
  });
  await tab.reload();await wait(()=>window.goBack&&buttons.some(b=>b.id==='kingdom'));
  await tap('kingdom');await wait(()=>!pacing.dirty&&buttons.some(b=>b.id==='plot1'));
  await capture('13-town');
  assert(await tab.evaluate(()=>prefs.stars[0]===3&&prefs.xp[0]===111));
  await tap('collect');await wait(()=>prefs.kingdom.crates===0);
  await tap('cityHelp');await tap('understood');
  await tab.evaluate(()=>prefs.kingdom.stock=[4500,1800,480]);
  for(let i=0;i<10;i++){
    await tap('plot'+i);await tap('raise');
    await wait(i=>prefs.kingdom.levels[i]===(i?1:2),i);
    if(i===2){await tap('familyRight');await tap('forge');await tap('temper')}
    if(i===3||i===6)await tap('study');
    if(i===4){await tap('choiceRight');await tap('squad')}
    if(i===5)await tap('lesson');
    if(i===7)await tap('trade');
    if(i===8){await tap('choiceRight');await tap('bless')}
    if(i===9)await tap('sail');
    await tap('closeCity');
  }
  await wait(()=>prefs.kingdom.trip?.left===3);
  await capture('14-kingdom');
  assert(await tab.evaluate(()=>prefs.profile.collections[0][0][1]>=1&&prefs.xp[0]===151&&prefs.kingdom.squad===1));
  await tap('cityBack');
  await tab.reload();await wait(()=>window.goBack&&buttons.some(b=>b.id==='kingdom'));
  assert(await tab.evaluate(()=>prefs.kingdom.trip.left===3&&prefs.kingdom.levels.every(n=>n>0)));
  await tap('heroes');await tap('pick1');await wait(()=>buttons.some(b=>b.id==='away'));
  await tab.evaluate(()=>window.goBack());await wait(()=>page==='home');
  await tab.evaluate(()=>{
    start(0);
    if(state.hero.energy!==10||state.realmBonus.archers!==15||state.realmBonus.magic[0]!==1||state.realmBonus.research[0]!==1)throw Error('City bonus');
    for(let w=0;w<3;w++){
      if(state.phase==='gift')battle.choose(0);
      if(!battle.launch())throw Error('Wave failed');
      state.sent=state.queue.length;state.ambush=0;battle.step(1/60);
    }
    mainMenu();
  });
  await tap('kingdom');await tap('plot9');
  const heroXP=await tab.evaluate(()=>prefs.xp[1]);
  await tap('claimTrip');await wait(()=>!prefs.kingdom.trip);
  assert.equal(await tab.evaluate(()=>prefs.xp[1]),heroXP+30);
  await tap('closeCity');
  for(const [width,height,fa] of [[420,676,false],[360,864,true]]){
    await tab.setViewportSize({width,height});
    await tab.evaluate(f=>{prefs.fa=f;resize()},fa);
    await wait(()=>!pacing.dirty&&buttons.some(b=>b.id==='plot1'));
    await tab.evaluate(()=>{
      for(const b of buttons)if(b.x<0||b.y<0||b.x+b.w>W||b.y+b.h>H||buttonAt(b.x+b.w/2,b.y+b.h/2)!==b)throw Error('City target '+JSON.stringify([b,W,H]));
    });
    await tap('plot9');await capture(fa?'16-harbor':'15-harbor');
    await tab.evaluate(()=>window.goBack());await wait(()=>buttons.some(b=>b.id==='cityBack'));
  }
  await tap('tree');await tap('node0');await tap('learn');
  await wait(()=>prefs.kingdom.tech[0]);await capture('17-research');await tap('closeCouncil');
  await tap('missions');await tap('dispatch');await wait(()=>prefs.kingdom.expeditions.length===1);
  await capture('18-missions');await tap('closeCouncil');
  await tab.evaluate(()=>{Kingdom.reward(prefs.kingdom,3,false);write('options',prefs)});
  await tap('missions');await tap('recall');await wait(()=>prefs.kingdom.returns===1);await tap('closeCouncil');
  await tap('design');
  const options=[2,1,1,3,3,3];
  for(const [i,v] of options.entries())await tap('style'+i+'_'+v);
  await capture('19-design');await tap('closeCouncil');await capture('20-winter');
  const campaign=await tab.evaluate(()=>JSON.stringify(saved));
  await tap('defense');await tap('defend');await tap('lane2');
  await wait(()=>prefs.kingdom.raid.lane===2);
  await tap('raidSkill1');await tap('pauseRaid');
  await tab.evaluate(()=>{
    window.backgroundGame();
    prefs.kingdom.reserve.stamp-=9*3600000;
    write('options',prefs);
    window.backgroundGame();
  });
  await tab.reload();await wait(()=>window.goBack&&buttons.some(b=>b.id==='kingdom'));
  await tab.evaluate(()=>window.foregroundGame());
  assert.deepEqual(await tab.evaluate(()=>prefs.kingdom.style),options);
  assert.equal(await tab.evaluate(()=>prefs.kingdom.reserve.count),32);
  await tap('kingdom');await tap('collect');
  await wait(()=>prefs.kingdom.reserve.count===0);
  await tap('defense');await tap('defend');await wait(()=>Council.live());
  assert.equal(await tab.evaluate(()=>prefs.kingdom.raid.lane),2);
  await tab.evaluate(()=>{
    const r=prefs.kingdom.raid;
    for(let i=0;i<5000&&r.phase==='fight';i++){
      if(i%15===0){
        const lead=r.units.slice().sort((a,b)=>b.pos-a.pos)[0];
        if(lead)r.lane=lead.lane;
        if(r.units.length>=3)Raid.skill(r,0);
        if(r.units.length>1)Raid.skill(r,1);
        if(r.hp<10)Raid.skill(r,2);
      }
      Raid.step(r,1/60);
    }
  });
  await wait(()=>!Council.live()&&prefs.kingdom.raid.phase==='won');
  await capture('21-defense');await tap('defend');
  await wait(()=>prefs.kingdom.defenses===1&&prefs.kingdom.truce===5);
  assert.equal(await tab.evaluate(()=>JSON.stringify(saved)),campaign);
  console.log('Research, expeditions, style persistence, offline reserve and independent city defense passed');
  console.log('Kingdom touch tests passed • migration, buildings, bonuses, reload, dispatch and claim, FA and EN');
};
