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
  await tap('back');await tap('sku3');await tap('buy');
  assert(await tab.evaluate(()=>market.original&&market.owned.length===0&&!skinActive('royal_court')));
  await tap('back');await tap('back');await tap('treasury');await tap('tab1');await tap('set1');
  await tap('forge');await capture('10-gear');
  assert(await tab.evaluate(()=>prefs.profile.collections[0][0][0]===1));
  await tap('back');await tap('select');
  // Traverse all ten realms using the same drag path as the player.
  const visited=new Set(),portals=new Set(),realms=new Set();
  const [x,low,high]=await tab.evaluate(()=>{
    const r=canvas.getBoundingClientRect();
    return [r.x+r.width*.5,r.y+156*r.height/H,r.y+(H-172)*r.height/H];
  });
  await tap('chapter0');
  for(let k=0;k<32;k++){
    const state=await tab.evaluate(()=>({
      nodes:buttons.filter(b=>/^play\d+$/.test(b.id)).map(b=>+b.id.slice(4)),
      gates:buttons.filter(b=>/^gate\d+$/.test(b.id)).map(b=>+b.id.slice(4)),
      top:chart.y===summitY,y:chart.y,chapter,list:chart.list,overlay
    }));
    assert(!state.list&&!state.overlay);
    state.nodes.forEach(i=>visited.add(i));state.gates.forEach(i=>portals.add(i));
    realms.add(state.chapter);
    if(state.top)break;
    await tab.mouse.move(x,low);await tab.mouse.down();
    await tab.mouse.move(x,state.y>-350?Math.min(high,low+148):high,{steps:5});await tab.mouse.up();
    await wait(y=>ready&&chart.y<y&&!drag&&buttons.some(b=>b.id==='atlasZoom'),state.y);
    await tab.waitForTimeout(95);
  }
  assert.equal(visited.size,100);assert.equal(realms.size,10);assert.equal(portals.size,10);
  await capture('11-void');
  for(let c=6;c<10;c++){
    await tap('chapter'+c);
    await wait(c=>chapter===c&&ready&&buttons.some(b=>b.id==='atlasZoom'),c);
    await tap('list');
    assert(await tab.evaluate(c=>chapterIndex(c).every(i=>buttons.some(b=>b.id==='play'+i)),c));
    if(c!==9)await tap('map');
  }
  console.log('Continuous scroll crossed all 100 stages, 10 realms and 10 portals. Four frontier lists passed.');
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
