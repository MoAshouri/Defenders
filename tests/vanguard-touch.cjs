'use strict';
const assert=require('node:assert/strict');
module.exports=async function VanguardTouch(tab,tap,wait){
  const check=async id=>{
    await wait(k=>buttons.some(b=>b.id===k),id);
    await tab.evaluate(()=>{
      for(const b of buttons)if(b.x<0||b.y<0||b.x+b.w>W+1||b.y+b.h>H+1||buttonAt(b.x+b.w/2,b.y+b.h/2)!==b)
        throw Error('Unreachable '+b.id);
    });
  };
  async function shot(n){
    await tab.waitForTimeout(260);
    await tab.screenshot({path:'out/screens/vanguard-'+n+'.png'});
  }
  await tab.evaluate(()=>{localStorage.clear()});
  await tab.reload();await wait(()=>buttons.some(b=>b.id==='heroes'));
  for(const [width,height,fa] of [[320,516,true],[420,1008,false],[412,892,true]]){
    await tab.setViewportSize({width,height});
    await tab.evaluate(f=>{prefs.fa=f;prefs.calm=false;prefs.xp[14]=5900;resize()},fa);
    await tap('heroes');await tap('guard1');await tap('pick14');await check('pick15');await shot(width+'-hall');
    await tap('style');await tap('look2');await check('wear');await tap('wear');await shot(width+'-legendary');
    await tap('back');await tap('tree');await check('node22');await shot(width+'-tree');
    await tap('back');await tap('weapon');await check('arm');await tap('story');await check('mission');await shot(width+'-story');
    await tap('back');await tap('duo');await check('alliance');await shot(width+'-alliance');await tap('back');await tap('back');
  }
  await tap('heroes');await tap('guard1');await tap('pick14');await tap('tree');
  for(const n of ['20','21','22']){await tap('node'+n);await tap('study')}
  assert(await tab.evaluate(()=>prefs.legends[14].echo&&heroSkin(14)==='celestials'));
  await tap('respec');await tap('yes');assert(await tab.evaluate(()=>!prefs.legends[14].echo));
  await tap('back');await tap('style');await tap('look1');await tap('wear');await check('heroSample');
  await tap('nextLook');await shot('pack');await tap('back');await check('wear');await tap('back');
  await tap('duo');await tap('mate1');await tap('duel2');await tap('alliance');
  await check('go');await tap('go');await tap('partner');await tab.touchscreen.tap(199,411);
  await tap('hero');await tab.touchscreen.tap(140,400);
  await wait(()=>state.ally?.life>0&&state.hero.life>0&&state.monsters.length);
  await tab.evaluate(()=>{state.ally.energy=state.hero.energy=100});
  await tap('combo');await wait(()=>state.links===1);await shot('link');
  await tab.evaluate(()=>mainMenu());await tap('heroes');await tap('guard1');await tap('pick14');await tap('duo');await tap('mate1');await tap('duel2');await tap('alliance');
  await wait(()=>state?.links===1&&state.ally.id===1&&state.hero.id===14);
  await tab.evaluate(()=>{mainMenu();prefs.arena.save=null;write('options',prefs)});
  await tap('heroes');await tap('story');await tap('mission');await check('go');
  await tab.evaluate(()=>{
    while(state.phase!=='won'){
      if(state.phase==='gift')Trials.take(state,0);
      if(!battle.launch())throw Error('Mission');
      state.sent=state.queue.length;battle.step(1/60);
    }
  });
  await check('toArena');await shot('reward');await tap('toArena');await check('mission');await tap('back');
  await tap('weapon');await tap('arm');assert(await tab.evaluate(()=>prefs.legends[0].chapter===1&&!prefs.legends[0].armed));
  await tap('back');await tap('back');await tap('shop');await tap('tab2');await tap('turn1');
  for(let i=45;i<50;i++){await tap('sku'+i);await check('heroSample');await tap('back')}
  console.log('Vanguard touch: compact and tall, Persian and English, wardrobe, mastery, all packs, duo restore and first mission passed');
};
