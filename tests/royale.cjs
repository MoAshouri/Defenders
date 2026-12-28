'use strict';
// End-to-end touches use a synthetic player. No native store bridge is injected.
const assert=require('node:assert/strict');
module.exports=async function(tab,tap,wait){
  const check=async id=>{
    await wait(id=>buttons.some(b=>b.id===id),id);
    await tab.evaluate(()=>{
      for(const b of buttons){
        if(b.x<0||b.y<0||b.x+b.w>W+1||b.y+b.h>H+1||buttonAt(b.x+b.w/2,b.y+b.h/2)!==b)
          throw Error('Unreachable '+b.id);
      }
    });
  };
  const screenshot=async name=>{
    await tab.waitForTimeout(160);
    await tab.screenshot({path:'out/screens/royale-'+name+'.png'});
  };
  await tab.setViewportSize({width:412,height:892});
  await tab.evaluate(()=>{
    mainMenu();prefs.fa=true;prefs.calm=false;resize();
    prefs.profile.dust=500;Seasons.select(prefs,1);
    Object.assign(prefs.command.seasons[1],{xp:2940,free:[],special:[]});
    pacing.dirty=true;
  });
  await tap('shop');await check('sku1');await screenshot('market');
  await tap('heartaurora_heroes');await tap('tab3');await check('sku1');
  await tap('sku1');await tap('practice');await tap('fire');await tap('practice');
  await tap('back');await tap('tab1');await tap('turn1');await check('sku42');await screenshot('companions');
  await tap('sku42');await tap('buy');await check('confirm');await tap('cancel');
  assert.equal(await tab.evaluate(()=>prefs.profile.dust),500);
  await tap('buy');await tap('confirm');await tap('buy');
  assert(await tab.evaluate(()=>Collection.active('avatar')?.pet&&prefs.profile.dust===468));
  await tap('back');await tap('seePass');await check('free50');await screenshot('pass');
  await tap('landmarks');await screenshot('keepsakes');await tap('back');await tap('all');
  await check('new0');await screenshot('haul');
  assert(await tab.evaluate(()=>!SeasonPass.pending().length&&prefs.profile.dust===808&&!prefs.command.seasons[1].special[50]));
  await tap('new0');await tap('buy');await tap('back');await tap('back');
  await tap('back');await check('tab1');await tap('back');
  await tab.reload();await wait(()=>window.goBack&&buttons.some(b=>b.id==='shop'));
  assert(await tab.evaluate(()=>Collection.active('frame')?.s===1&&Collection.active('avatar')?.pet&&prefs.starsList.aurora_heroes));
  for(const [width,height,fa] of [[420,676,false],[360,640,true],[393,940,true]]){
    await tab.setViewportSize({width,height});await tab.evaluate(f=>{prefs.fa=f;resize()},fa);
    await tap('shop');await check('sku1');await tap('tab2');await check('sku4');
    await tap('sku4');await check('part2');await tap('back');await tap('tab4');await check('sku42');
    await tap('seePass');await check('plus50');await tap('premium');await check('buy');
    await tap('back');await check('plus50');await tap('archive');await check('season3');
    await tap('season3');await tap('openPass');await check('premium');
    await tap('back');await check('tab1');await tap('back');
    await tab.evaluate(()=>{Seasons.select(prefs,1);pacing.dirty=true});
  }
  console.log('Royal market, companions, dual tracks, claim-all, equip and upgrade persistence passed');
};
