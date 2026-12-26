'use strict';
const assert=require('node:assert/strict');
const fs=require('node:fs');
module.exports=async function expansion(tab,tap,wait){
  fs.mkdirSync('out/screens',{recursive:true});
  const capture=async key=>{
    await tab.waitForTimeout(300);
    await tab.screenshot({path:'out/screens/'+key+'.png'});
  };
  await tap('shop');await tap('sku2');await capture('09-store');
  await tap('buy');
  assert(await tab.evaluate(()=>market.original&&market.owned.length===0&&!prefs.skins));
  await tap('sku3');await tap('buy');
  assert(await tab.evaluate(()=>market.original&&market.owned.length===0&&!skinActive('royal_court')));
  await tap('back');await tap('treasury');await tap('tab1');await tap('set1');
  await tap('forge');await capture('10-gear');
  assert(await tab.evaluate(()=>prefs.profile.collections[0][0][0]===1));
  await tap('back');await tap('select');
  for(let c=6;c<10;c++){
    await tap('chapter'+c);
    await wait(c=>chapter===c&&ready&&buttons.some(b=>b.id==='sheet1'),c);
    for(let j=0;j<5;j++){
      const ok=await tab.evaluate(([c,j])=>chapterIndex(c).slice(4*j,4*j+4)
        .every(i=>buttons.some(b=>b.id==='play'+i)),[c,j]);
      assert(ok,'Chapter '+c+' screen '+j);
      if(j<4)await tap('sheet1');
    }
    if(c===9)await capture('11-void');
  }
  await tap('play99');await tap('march');
  await wait(()=>page==='battle'&&ready&&state.level===99&&buttons.some(b=>b.id==='go'));
  await tap('bank');await tap('bank');await tap('card16');
  const target=await tab.evaluate(()=>{
    const r=canvas.getBoundingClientRect(),[x,y]=battle.realm.pads[0];
    return [r.x+X(x)*r.width/W,r.y+Y(y)*r.height/H];
  });
  await tab.touchscreen.tap(...target);
  await wait(()=>state.towers[0]?.type===16);
  await tap('go');await wait(()=>state.monsters.length>0&&Sound.current()==='void');
  await capture('12-gate');
  await tab.evaluate(()=>{window.backgroundGame()});
  await tab.reload();
  await wait(()=>window.goBack&&buttons.some(b=>b.id==='resume'));
  await tap('resume');await wait(()=>page==='battle'&&ready&&state.level===99);
  assert(await tab.evaluate(()=>state.towers[0]?.type===16&&state.wave===1));
  await tab.evaluate(async ()=>{
    prefs.music=false;
    for(const level of [23,25,40,42,60,62,80,82,97,99]){
      await FrameArt.requireAll([Realms[level].art]);
      start(level);bank=2;
      battle.launch();battle.spawn(5);render();
      if(!buttons.some(b=>b.id==='skip'))throw Error('Boss intro '+level);
      introUntil=0;
      for(const k of [41,51,61,71,80]){
        const m=battle.spawn(k);m.dist=(k-35)*28;
        battle.lanes[m.lane].place(m.dist,m);
      }
      render();
    }
    mainMenu();saved=null;write('battle',null);prefs.chapter=0;
    prefs.profile.dust+=8;prefs.music=true;write('options',prefs);
    // A reload must resume a 2.9-shaped profile safely with no phantom purchases.
    const old=JSON.parse(JSON.stringify(prefs));
    old.stars=old.stars.slice(0,23);old.stars[22]=2;
    old.records=old.records.slice(0,23);old.ratings=old.ratings.map(row=>row.slice(0,23));
    old.discovered=old.discovered.slice(0,23);old.portals=old.portals.map(row=>row.slice(0,6));
    delete old.profile.family;delete old.profile.collections;
    window.backgroundGame();write('options',old);
  });
  await tab.reload();await wait(()=>window.goBack&&buttons.some(b=>b.id==='heroes'));
  assert(await tab.evaluate(()=>prefs.stars[22]===2&&prefs.ratings.every(row=>row[99]===0)&&
    prefs.portals.every(row=>row[9]===0)&&prefs.profile.collections.length===5));
  console.log('Store preview, family craft, 77 stage buttons, expanded bosses, tower bank 3, final map resume and upgrade passed');
};
