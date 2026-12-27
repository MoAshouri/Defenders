'use strict';
const assert=require('node:assert/strict');
module.exports=async function phaseTouch(tab,tap,wait){
  const shot=async id=>{
    await tab.waitForTimeout(350);
    await tab.screenshot({path:'out/screens/phase-'+id+'.png'});
  };
  // Render each story against a different pinned season. A map number must
  // never be used as the index into the four seasonal progression buckets.
  await tab.evaluate(()=>{
    mainMenu();prefs.fa=true;prefs.calm=false;
    const active=prefs.command.active;
    for(let season=0;season<4;season++){
      prefs.command.active=(season+1)%4;
      Court.open('story',season);render();
      if(buttons.filter(b=>b.id.startsWith('tale')).length!==3)throw Error('Story rendering');
    }
    prefs.command.active=active;mainMenu();
  });
  for(const height of [580,800]){
    await tab.setViewportSize({width:360,height});
    await tab.evaluate(()=>{
      resize();
      if(buttons.length)throw Error('Stale hit areas after resize');
      pacing.dirty=true;
    });
    await wait(()=>buttons.some(b=>b.id==='roster'));
    assert(await tab.evaluate(()=>{
      const {base,h,lift}=coverLayout(H);
      return h*.6-lift<=base-141&&buttons.every(b=>b.y>=0&&b.y+b.h<=H);
    }));
    await shot('home-'+height);
  }
  await tap('roster');await wait(()=>overlay==='brief'&&buttons.length>0);
  await tab.evaluate(()=>{start(99);state.wave=10});
  await wait(()=>ready&&buttons.some(b=>b.id==='keep0'));
  await tap('keep0');assert(await tab.evaluate(()=>route.keep===0));
  await shot('keep');await tap('scout');await shot('scout');
  await tap('moreTroops');assert(await tab.evaluate(()=>scoutSheet===1));await tap('return');
  await tab.evaluate(()=>{
    state.gold=1200;battle.build(1,3);battle.build(4,2);
    state.phase='gift';eventFx('gift');pacing.dirty=true;
  });
  await wait(()=>buttons.some(b=>b.id==='gift1'));
  const original=await tab.evaluate(()=>JSON.stringify(state));
  await shot('gifts');await tap('gift1');await tap('cycleTower');await shot('range');
  await tap('backGift');assert.equal(await tab.evaluate(()=>JSON.stringify(state)),original);
  await tap('gift2');await tap('confirmGift');
  assert(await tab.evaluate(()=>state.phase==='prep'&&state.perks[2]===1));
  await tab.evaluate(()=>{
    state.castles.fill(1);if(state.realmBonus)state.realmBonus.shield=0;battle.launch();battle.leak({type:1,lane:0,x:0,y:0});battle.step(1/60);
  });
  await wait(()=>buttons.some(b=>b.id==='practice'));await shot('defeat');
  const before=await tab.evaluate(()=>JSON.stringify([prefs.xp,prefs.command.stats,prefs.records,prefs.stars,saved]));
  await tap('practice');await tap('go');await wait(()=>state.practice&&state.phase==='fight');
  await tap('pause');await tap('menu');
  assert.equal(await tab.evaluate(()=>JSON.stringify([prefs.xp,prefs.command.stats,prefs.records,prefs.stars,saved])),before);
  console.log('Phase one touch flow passed on short and tall displays');
};
