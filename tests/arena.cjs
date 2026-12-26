'use strict';
const assert=require('node:assert/strict');
module.exports=async function(tab,tap,wait){
  const capture=async k=>{
    await tab.waitForTimeout(330);await tab.screenshot({path:'out/screens/'+k+'.png'});
  };
  await tab.evaluate(()=>{page='home';overlay='';resize();prefs.fa=true;start(0);mainMenu()});
  await wait(()=>buttons.some(b=>b.id==='arena'));
  const original=await tab.evaluate(()=>JSON.stringify(saved));
  await tap('arena');await capture('22-arena');
  for(let i=0;i<10;i++){
    await tap('trial'+i);await tap('enterTrial');
    if(i===9){await tap('level-1');await tap('enemy10');await capture('23-sandbox');await tap('practice')}
    if(i)await tap('yes');
    await wait(i=>page==='battle'&&state.trial?.id===i&&ready,i);
    if(i===8){
      await capture('24-draft');for(let n=0;n<6;n++)await tap('draft'+(n%3));
      assert.equal(await tab.evaluate(()=>buttons.filter(b=>b.id.startsWith('card')).length),6);
    }
    await tap('scout');await tap('return');await tap('go');
    await wait(()=>state.monsters.length>0);
    if(i===0){
      await tab.evaluate(()=>{state.sent=state.queue.length;state.monsters=[]});
      await wait(()=>state.phase==='gift');await capture('25-rogue');await tap('boon0');
    }
    if(i===1){
      await tab.evaluate(()=>battle.spawn(5));await tap('skip');
    }
    if(i===4)await capture('26-caravan');
    if(i===5){
      await tab.evaluate(()=>state.trial.ammo=9);await tap('bombard');
      assert.equal(await tab.evaluate(()=>state.trial.wall),3);
    }
    if(i===9)assert(await tab.evaluate(()=>state.level===99&&state.trial.enemy===10));
    await tap('pause');await tap('menu');await tap('arena');
  }
  await tap('resumeTrial');await wait(()=>state?.trial?.id===9&&ready);
  await tap('pause');await tap('menu');
  assert.equal(await tab.evaluate(()=>JSON.stringify(saved)),original);
  await tap('arena');await tap('dropTrial');await tap('no');await tap('dropTrial');await tap('yes');
  assert(await tab.evaluate(()=>!prefs.arena.save&&!!saved));await tap('back');
  console.log('10 trials, drafting, randomized picks, siege fire, sandbox and separate slot passed');
};
