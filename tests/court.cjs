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
  await tap('back');
  await tab.reload();await wait(()=>window.goBack&&buttons.some(b=>b.id==='commander'));
  assert(await tab.evaluate(()=>prefs.command.avatar===6&&prefs.command.login.total===1));
  console.log('Commander touch controls and persistence passed');
};
