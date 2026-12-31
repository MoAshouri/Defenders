'use strict';
const assert=require('node:assert/strict');
module.exports=async function mapsTouch(tab,tap,wait){
  const check=async id=>{
    await wait(k=>buttons.some(b=>b.id===k),id);
    await tab.evaluate(()=>{
      for(const b of buttons)if(b.x<0||b.y<0||b.x+b.w>W+1||b.y+b.h>H+1||buttonAt(b.x+b.w/2,b.y+b.h/2)!==b)
        throw Error('Unreachable '+b.id);
    });
  };
  const fresh=async()=>{
    await tab.evaluate(()=>localStorage.clear());await tab.reload();
    await wait(()=>typeof buttons!=='undefined'&&buttons.some(b=>b.id==='workshop'));
  };
  const shot=async key=>{
    await tab.waitForTimeout(280);
    await tab.screenshot({path:'out/screens/maps-'+key+'.png'});
  };
  const point=([u,v])=>tab.evaluate(([u,v])=>{
    const r=canvas.getBoundingClientRect(),b=buttons.find(b=>b.id==='mapBoard');
    return [r.left+(b.x+b.w*u/1024)*r.width/W,r.top+(b.y+b.h*v/1536)*r.height/H];
  },[u,v]);
  await fresh();
  for(const [width,height,fa] of [[320,516,true],[420,1008,false]]){
    await tab.setViewportSize({width,height});
    await tab.evaluate(f=>{prefs.fa=f;resize()},fa);
    await tap('workshop');await tap('mapTab2');await check('new0');await shot(width+'-library');
    await tap('new0');await check('world');await shot(width+'-editor');
    await tap('tool2');await tap('palette');await check('prop20');await tap('prop20');
    await tap('world');await check('life-5');await tap('zone-1');await tap('sky-1');
    await tap('castle1');await tap('chooseHero');await check('pick15');await tap('pick15');await shot(width+'-world');
    await tap('doneWorld');await tap('waves');await tap('dupWave');await tap('addSquad');
    await tap('unit1');await tap('prevUnits');await check('pick80');await tap('pick80');
    await tap('boss');await check('pick14');await tap('pick14');await tap('faster');
    for(let i=0;i<4;i++)await tap('addSquad');
    await check('drop5');await shot(width+'-waves');
    assert(await tab.evaluate(()=>{const m=Workshop.map();return m.hero===15&&m.zone===9&&m.sky===7&&m.castle===2&&m.waves[1][0]===14&&m.waves[1][3][1][0]===80}));
    await tap('back');await tap('back');await check('shareMap');await tap('back');await tap('back');
  }
  await tab.setViewportSize({width:412,height:892});
  await fresh();await tap('workshop');await tap('mapTab2');
  for(let n=0;n<3&&!await tab.evaluate(()=>buttons.some(b=>b.id==='new8'));n++)await tap('next');
  await check('new8');await shot('kingdoms');await tap('new8');await check('testMap');
  assert(await tab.evaluate(()=>Workshop.map().zone===9&&Workshop.map().waves.length===7));
  await fresh();await tap('workshop');await tap('blank');await tap('testMap');
  assert.equal(await tab.evaluate(()=>page),'workshop');
  for(const p of [[145,150],[740,550],[220,1360]])await tab.touchscreen.tap(...await point(p));
  await tab.mouse.move(...await point([740,550]));await tab.mouse.down();
  await tab.mouse.move(...await point([850,615]),{steps:3});await tab.mouse.up();
  await tap('undo');await tap('redo');await tap('tool1');await tap('autoSites');
  assert(await tab.evaluate(()=>!Workshop.issue()&&Workshop.map().roads[0][1][0]>830));
  await tap('rename');await tab.locator('#mapform input').nth(0).fill('گردنهٔ برفی');
  await tab.locator('#mapform input').nth(1).fill('نقشه‌ساز');
  await tab.locator('#mapform button').first().click();
  await tap('back');await tap('shareMap');await check('invitefile');
  await tab.evaluate(()=>window.MapFiles={share:(code,caption,text)=>window.offer={code,caption,text}});
  await tap('invitefile');const file=await tab.evaluate(()=>window.offer);assert(!file.text&&file.code.startsWith('DF37.'));
  await tap('invitetext');const text=await tab.evaluate(()=>window.offer);assert(text.text&&text.code===file.code);
  await fresh();await tap('workshop');await tap('mapCode');
  const box=tab.locator('#mapform textarea');
  await box.fill('DF37.bad');await tab.locator('#mapform button').first().click();
  assert(await tab.locator('#mapform small').textContent());
  await box.fill(text.caption+'\n'+text.code);await tab.locator('#mapform button').first().click();
  await check('acceptMap');await shot('friend');await tap('acceptMap');await check('playMap');
  assert(await tab.evaluate(()=>Workshop.map().title==='گردنهٔ برفی'&&MapBook.list(true).length===1));
  await tab.evaluate(code=>window.mapTransfer('import',code),file.code);
  await tap('playMap');await check('go');
  const pad=await tab.evaluate(()=>{
    const r=canvas.getBoundingClientRect(),[x,y]=battle.realm.pads[0];
    return [r.left+X(x)*r.width/W,r.top+Y(y)*r.height/H];
  });
  await tap('card0');await tab.touchscreen.tap(...pad);await tap('go');await check('pause');await shot('custom');
  assert(await tab.evaluate(()=>!!state.custom&&state.towers[0]?.type===0));
  await tap('pause');await tap('menu');await tap('playMap');await wait(()=>state?.phase==='fight');
  assert(await tab.evaluate(()=>state.towers[0]?.type===0&&saved==null));
  await tab.evaluate(()=>{returnUntil=0;for(let j=0;j<9000&&state.phase==='fight';j++)battle.step(1/60)});
  await check('sendAfter');await shot('medals');await tap('sendAfter');await tap('back');await tap('editMap');
  await tap('flip');assert(await tab.evaluate(()=>MapBook.list(true).length===1&&MapBook.list(false).length===1&&
    MapBook.list(true)[0].map.roads[0][0][0]!==Workshop.map().roads[0][0][0]));
  console.log('Map Forge touch • RTL, English, drag, history, autosites, bosses, import between two profiles, resume, victory, remix');
};
