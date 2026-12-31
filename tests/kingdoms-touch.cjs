'use strict';
const assert=require('node:assert/strict');
module.exports=async function kingdoms(browser,url){
  const p=await browser.newPage({viewport:{width:360,height:780},hasTouch:true,isMobile:true});
  const errors=[];
  p.on('pageerror',e=>errors.push(e));
  // Poll from the test process. No evaluation of strings inside the app.
  const wait=async(fn,arg)=>{
    for(let i=0;i<160;i++){
      if(errors.length)throw errors[0];
      if(await p.evaluate(fn,arg))return;
      await p.waitForTimeout(100);
    }
    throw Error('Timeout '+(arg||fn)+' '+await p.evaluate(()=>JSON.stringify([page,buttons.map(b=>b.id)])));
  };
  const check=async id=>wait(id=>typeof buttons!=='undefined'&&buttons.some(b=>b.id===id),id);
  const tap=async id=>{
    await check(id);
    const [x,y]=await p.evaluate(id=>{
      const b=buttons.find(b=>b.id===id),x=b.x+b.w/2,y=b.y+b.h/2,r=canvas.getBoundingClientRect();
      if(buttonAt(x,y)!==b)throw Error('Covered '+id);
      return [r.left+x*r.width/W,r.top+y*r.height/H];
    },id);
    await p.touchscreen.tap(x,y);await p.waitForTimeout(155);
  };
  const shot=async id=>{
    await p.waitForTimeout(510);
    await p.screenshot({path:'out/screens/k-'+id+'.png'});
  };
  try{
    await p.goto(url);await check('storyBook');await shot('home');
    await p.evaluate(()=>{prefs.calm=true});
    await tap('storyBook');await check('reel0');await shot('book');
    await tap('reel0');await tap('tapImage');await check('nextLine');
    await wait(()=>Sound.current()==='ballad');
    await shot('scene');await tap('back');await tap('vol1');await tap('reel10');
    await tap('nextLine');await shot('void');await tap('skipReel');await tap('back');
    await tap('roster');await tap('viewStory');await tap('skipReel');await tap('march');await check('go');
    await shot('caches');await tap('go');await wait(()=>state.monsters.length>0);
    await tap('spell1');
    const [x,y]=await p.evaluate(()=>{
      const a=state.caches[0],b=canvas.getBoundingClientRect();
      return [b.left+X(a.x)*b.width/W,b.top+Y(a.y)*b.height/H];
    });
    await p.touchscreen.tap(x,y);
    await wait(()=>state.caches[0].hp===0);
    await tap('pause');await tap('menu');await p.reload();await tap('resume');await check('pause');
    assert.equal(await p.evaluate(()=>state.caches[0].hp),0);
    await p.evaluate(()=>{
       prefs.calm=true;prefs.fa=true;start(99);state.phase='won';state.cleared=state.wave=battle.realm.waves;state.kills=112;
       eventFx('won');victoryAt=time-2;
       window.MapFiles={postcard:content=>window.photo=content};
    });
    await tap('postcard');await check('sendCard');await shot('card');await tap('cardTone');await tap('sendCard');
    assert(await p.evaluate(()=>photo.length>8000&&photo.length<2200000&&photo.startsWith('/9j/')));
    // Decode the exported JPEG in an independent document, outside the app's self-only CSP.
    const decoder=await browser.newPage();
    try{
      assert.deepEqual(await decoder.evaluate(async jpg=>{
        const img=new Image();img.src='data:image/jpeg;base64,'+jpg;await img.decode();return [img.width,img.height];
      },await p.evaluate(()=>window.photo)),[1080,1350]);
    }finally{await decoder.close()}
    await tap('back');await tap('advance');await check('tapImage');await shot('epilogue');
    await tap('skipReel');await check('list');
    await p.evaluate(()=>{mainMenu();prefs.stars.fill(3);prefs.fa=false;});
    await p.setViewportSize({width:320,height:516});
    await tap('shop');await tap('honours');await tap('allSeals');await tap('realmPage0');await tap('seal0');await shot('seals');
    assert(await p.evaluate(()=>Honours.pending().due===0&&prefs.honours.emblem===0));
    await tap('back');await tap('back');await tap('storyBook');await tap('reel4');await tap('nextLine');await shot('compact');
    assert.deepEqual(errors,[]);
    console.log('Kingdoms touch: gallery, briefing, caches, restored destruction, JPEG, epilogue, seals and English compact screen passed');
  }finally{await p.close()}
};
