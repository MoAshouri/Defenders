'use strict';
const fs = require('node:fs');
const http = require('node:http');
const assert = require('node:assert/strict');
const {chromium} = require('playwright-core');

(async () => {
  const server = http.createServer((req,res)=>{
    const path=req.url==='/'?'/index.html':req.url;
    if(!/^\/(index\.html|[a-z]+\.js|art\/[a-z]+\.(png|webp)|royal\.ttf|[a-z]+\.ogg)$/.test(path)){
      res.writeHead(404).end();return;
    }
    const type=path.endsWith('.ogg')?'audio/ogg':path.endsWith('.ttf')?'font/ttf':path.endsWith('.webp')?'image/webp':path.endsWith('.js')?'application/javascript':path.endsWith('.png')?'image/png':'text/html';
    res.writeHead(200,{'Content-Type':type});
    fs.createReadStream('out/assets'+path).pipe(res);
  });
  await new Promise(resolve=>server.listen(0,'127.0.0.1',resolve));
  let browser;
  try{
    browser = await chromium.launch({...(process.env.CHROME_PATH?{executablePath:process.env.CHROME_PATH}:{channel:'chrome'}),headless:true});
    const errors=[];
    const page = await browser.newPage({viewport:{width:412,height:892},hasTouch:true,isMobile:true,deviceScaleFactor:1});
    page.on('pageerror',e=>errors.push(String(e)));
    async function wait(predicate,arg){
      for(let i=0;i<100;i++){
        if(errors.length)throw new Error(errors.join('\\n'));
        if(await page.evaluate(predicate,arg))return;
        await page.waitForTimeout(100);
      }
      throw Error('Timed out waiting for '+predicate);
    }
    await page.goto('http://127.0.0.1:'+server.address().port+'/');
    await wait(()=>window.goBack && document.getElementById('loading')===null && buttons.some(b=>b.id==='select'));
    const startup=await page.evaluate(()=>Object.keys(images));
    assert(!startup.some(k=>['map','snow','lava','dune','jade','rose','coral','night'].includes(k)));
    console.log('Home available before any battlefield art',startup);
    async function tap(id){
      await wait(id=>buttons.some(b=>b.id===id),id);
      const [x,y]=await page.evaluate(id=>{
        const b=buttons.find(b=>b.id===id);if (!b)throw Error('Missing button '+id);
        const r=canvas.getBoundingClientRect();
        return [r.x+(b.x+b.w/2)*r.width/W,r.y+(b.y+b.h/2)*r.height/H];
      },id);
      await page.touchscreen.tap(x,y);
      await page.waitForTimeout(120);
    }
    await require('./expansion.cjs')(page,tap,wait);
    await tap('heroes');await tap('pick5');await tap('choose');
    await wait(()=>prefs.active===5&&page==='home');
    await tap('treasury');await tap('chest');await wait(()=>prefs.profile.boxes===0);
    await tap('tab2');await tap('skill0');await wait(()=>prefs.profile.skills[5][0]===1);
    await tap('back');await tap('select');
    for(let i=1;i<=5;i++){
      await tap('chapter'+i);
      await wait(i=>chapter===i&&chapterIndex(i).every(k=>buttons.some(b=>b.id==='play'+k)),i);
    }
    await tap('atlasZoom');await wait(()=>chart.z>1);
    await tap('chapter0');await tap('gate0');await tap('closeBrief');
    await tap('list');await tap('map');await tap('play0');
    await tap('difficulty');await wait(()=>prefs.difficulty===1);
    await tap('difficulty');await tap('difficulty');await wait(()=>prefs.difficulty===0);
    await tap('march');await wait(()=>state&&state.hero.id===5);
    await tap('tactics');await tap('cancelTools');
    console.log('Checked heroes, rewards, map, all chapters, secret gate, difficulty and tactics.');
    await tap('scout');await tap('return');
    await tap('zoom');assert(await page.evaluate(()=>camera.z>1));await tap('zoom');
    await tap('card0');
    const padPoint=await page.evaluate(()=>{
      const [x,y]=battle.realm.pads[2],box=canvas.getBoundingClientRect();
      return [box.x+X(x)*box.width/W,box.y+Y(y)*box.height/H];
    });
    await page.touchscreen.tap(...padPoint);
    assert(await page.evaluate(()=>!!state.towers[2]));
    await tap('go');await wait(()=>state.monsters.length>0);
    await tap('pause');await tap('menu');
    await page.reload();await wait(()=>typeof buttons!=='undefined'&&buttons.some(b=>b.id==='resume'));
    await tap('resume');await wait(()=>ready&&page==='battle'&&buttons.some(b=>b.id==='pause'));
    assert(await page.evaluate(()=>state.towers[2].type===0&&state.wave===1&&state.hero.id===5&&prefs.profile.boxes===0));
    console.log('Verified touchscreen placement, wave start, pause, reload and resume.');
    for (const [width,height] of [[360,640],[412,892],[393,873]]) {
      await page.setViewportSize({width,height});
      await page.evaluate(([w,h])=>{
        resize();render();
        if(buttons.some(b=>b.y<0||b.x<0||b.x+b.w>W+1||b.y+b.h>H+1))throw Error('Off-screen UI '+w+'x'+h);
      },[width,height]);
    }
    const frames=await page.evaluate(()=>{
      const result=[];
      const original=sprite;
      try {
        sprite=(id)=>result.push(id);
        const fixture=new Battle(0);
        fixture.launch();
        for(let i=0;i<Enemies.length;i++)monster(fixture.spawn(i));
      } finally { sprite=original; }
      return result;
    });
    assert.equal(frames.length,81);
    assert.deepEqual(frames.slice(0,6),[6,7,8,9,10,44]);
    assert.equal(new Set(frames).size,81);
    assert(frames.every(n=>n>=0&&n<130));
    await wait(()=>Sound.hasFoley());
    await wait(()=>Sound.hasScore()&&Sound.current()==='crown');
    await tap('hero');await page.touchscreen.tap(198,394);await wait(()=>state.hero.life>0);
    assert(await page.evaluate(()=>state.hero.life>0));
    await page.evaluate(()=>{battle.spawn(5);render()});
    await wait(()=>buttons.some(b=>b.id==='skip'));
    await tap('skip');await wait(()=>Sound.current()==='siege');
    await page.evaluate(()=>{start(22);prefs.music=true});await wait(()=>Sound.current()==='sky');
    await tap('bank');
    await page.evaluate(()=>{state.gold=1500;render()});
    await tap('card10');
    const pad=await page.evaluate(()=>{
      const r=canvas.getBoundingClientRect(),[x,y]=battle.realm.pads[0];
      return [r.x+X(x)*r.width/W,r.y+Y(y)*r.height/H]
    });
    await page.touchscreen.tap(...pad);await wait(()=>!!state.towers[0]);
    await page.touchscreen.tap(...pad);await wait(()=>buttons.some(b=>b.id==='upgrade'));
    for(let i=0;i<3;i++)await tap('upgrade');
    await tap('path1');assert(await page.evaluate(()=>state.towers[0].branch===1));
    await page.evaluate(()=>{prefs.active=0;write('options',prefs)});
    await require('./marketing.cjs')(page);
    await require('./presentation.cjs')(page);
    await require('./city.cjs')(page,tap,wait);
    await require('./arena.cjs')(page,tap,wait);
    await require('./court.cjs')(page,tap,wait);
    await require('./phase-touch.cjs')(page,tap,wait);
    await require('./phase2-touch.cjs')(page,tap,wait);
    await require('./final-touch.cjs')(page,tap,wait);
    await require('./royale.cjs')(page,tap,wait);
    await require('./vanguard-touch.cjs')(page,tap,wait);
    await require('./maps-touch.cjs')(page,tap,wait);
    await require('./kingdoms-touch.cjs')(browser,page.url());
    await require('./lan-touch.cjs')(browser,page.url());
    assert.deepEqual(errors,[]);
    console.log('Verified local score, renderer and ten chapters.');
  }finally{
    if(browser)await browser.close();
    server.close();
  }
})().catch(e=>{console.error(e);process.exitCode=1});
