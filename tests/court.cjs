'use strict';
const assert=require('node:assert/strict');
module.exports=async function(tab,tap,wait){
  const snap=async k=>{
    await tab.waitForTimeout(380);await tab.screenshot({path:'out/screens/'+k+'.png'});
  };
  const back=async()=>{await tap('back');await wait(()=>buttons.some(b=>b.id==='stats'))};
  await tab.evaluate(()=>{page='home';overlay='';state=battle=null;prefs.fa=true;resize()});
  await wait(()=>buttons.some(b=>b.id==='commander'));
  await snap('27-home');
  await tap('commander');await snap('28-commander');await tap('levelLoot');
  assert(await tab.evaluate(()=>prefs.command.pay===Command.level(prefs)));
  await tap('portrait');await tap('avatar6');await snap('29-avatar');await back();
  await tap('stats');await snap('30-stats');await back();
  await tap('journal');await tap('dailyLogin');
  await tap('questTab1');await snap('31-weekly');await tap('questTab2');await snap('32-story');await back();
  await tap('medals');await snap('33-medals');await tap('page1');await back();
  await tap('album');await tap('page-1');await tap('monster94');await snap('34-cards');await back();
  await tap('archive');await tap('season1');await snap('35-archive');
  await tap('openPass');await snap('36-pass');await tap('free1');await tap('plus1');
  assert(await tab.evaluate(()=>prefs.command.seasons[1].free[1]&&!prefs.command.seasons[1].special[1]));
  await tap('page-1');await wait(()=>buttons.some(b=>b.id==='free50'));await back();
  await tap('festival');await snap('37-festival');await tap('seasonStory');await snap('38-story');
  await tap('tale0');await wait(()=>page==='battle'&&state.trial?.season===1&&ready);
  await tab.evaluate(()=>{
    state.wave=state.trial.waves-1;
    state.cleared=state.rewardWave=state.wave;
    battle.launch();state.sent=state.queue.length;state.monsters=[];
  });
  await wait(()=>buttons.some(b=>b.id==='toArena'));
  await tap('toArena');await wait(()=>buttons.some(b=>b.id==='tale1'));
  assert.equal(await tab.evaluate(()=>prefs.command.seasons[1].story),1);
  await tap('back');await back();
  for(const [width,height,fa] of [[360,640,true],[420,676,false],[393,873,false]]){
    await tab.setViewportSize({width,height});
    await tab.evaluate(f=>{prefs.fa=f;resize()},fa);
    for(const id of ['portrait','stats','journal','medals','album','archive','pass','festival']){
      await tap(id);await wait(()=>buttons.some(b=>b.id==='back'));
      await tab.evaluate(key=>{
        for(const b of buttons)if(b.x<0||b.y<0||b.x+b.w>W+1||b.y+b.h>H+1||buttonAt(b.x+b.w/2,b.y+b.h/2)!==b)throw Error(key+' target '+b.id+' '+JSON.stringify([b,W,H]));
      },id);
      if(width===420&&['portrait','pass','festival','album'].includes(id))await snap('compact-'+id);
      await back();
    }
  }
  await tap('back');
  await tab.reload();await wait(()=>window.goBack&&buttons.some(b=>b.id==='commander'));
  assert(await tab.evaluate(()=>prefs.command.active===1&&prefs.command.avatar===6&&prefs.command.login.total===1));
  console.log('Commander touch controls and persistence passed');
};
