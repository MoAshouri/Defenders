'use strict';
const fs = require('node:fs');
const http = require('node:http');
const assert = require('node:assert/strict');
const {chromium} = require('playwright-core');

(async () => {
  const server = http.createServer((req,res)=>{
    const path=req.url==='/'?'/index.html':req.url;
    if(!/^\/(index\.html|[a-z]+\.js|art\/[a-z]+\.png)$/.test(path)){
      res.writeHead(404).end();return;
    }
    const type=path.endsWith('.js')?'application/javascript':path.endsWith('.png')?'image/png':'text/html';
    res.writeHead(200,{'Content-Type':type});
    fs.createReadStream('out/assets'+path).pipe(res);
  });
  await new Promise(resolve=>server.listen(0,'127.0.0.1',resolve));
  let browser;
  try{
    browser = await chromium.launch({channel:'chrome',headless:true});
    const errors=[];
    const page = await browser.newPage({viewport:{width:412,height:892},hasTouch:true,isMobile:true,deviceScaleFactor:1});
    page.on('pageerror',e=>errors.push(String(e)));
    async function wait(predicate){
      for(let i=0;i<100;i++){
        if(errors.length)throw new Error(errors.join('\\n'));
        if(await page.evaluate(predicate))return;
        await page.waitForTimeout(100);
      }
      throw Error('Timed out waiting for '+predicate);
    }
    await page.goto('http://127.0.0.1:'+server.address().port+'/');
    await wait(()=>window.goBack && document.getElementById('loading')===null);
    async function tap(id){
      const [x,y]=await page.evaluate(id=>{
        const b=buttons.find(b=>b.id===id);if (!b)throw Error('Missing button '+id);
        const r=canvas.getBoundingClientRect();
        return [r.x+(b.x+b.w/2)*r.width/W,r.y+(b.y+b.h/2)*r.height/H];
      },id);
      await page.touchscreen.tap(x,y);
      await page.waitForTimeout(120);
    }
    await tap('select');await tap('play0');
    await tap('card0');
    await page.touchscreen.tap(89,252);
    assert(await page.evaluate(()=>!!state.towers[2]));
    await tap('go');await wait(()=>state.monsters.length>0);
    await tap('pause');await tap('menu');
    await page.reload();await wait(()=>typeof buttons!=='undefined'&&buttons.some(b=>b.id==='resume'));
    await tap('resume');
    assert(await page.evaluate(()=>state.towers[2].type===0&&state.wave===1));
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
        for(let i=0;i<Enemies.length;i++)monster({type:i,x:100,y:100,hp:10,max:10,dist:0,dir:1});
      } finally { sprite=original; }
      return result;
    });
    assert.deepEqual(frames,[6,7,8,9,10,11]);
    // Capture representative in-engine gameplay, with a scripted mid-battle layout.
    await page.evaluate(()=>{
      start(0);
      state.gold=1170;
      for(const [i,k] of [[2,0],[3,2],[4,1],[5,4],[6,3],[7,0],[9,1],[10,4],[8,2]])battle.build(i,k);
      battle.upgrade(4);battle.upgrade(6);
      state.wave=8;battle.launch();
      for(let i=0;i<60*14;i++)battle.step(1/60);
      fx.length=0;toast='';render();
    });
    await page.waitForTimeout(100);
    await page.screenshot({path:'out/Defenders.jpg',quality:91,type:'jpeg'});
    const thumb=await page.evaluate(()=>{
      const c=document.createElement('canvas');c.width=296;c.height=Math.round(H/W*296);
      c.getContext('2d').drawImage(canvas,0,0,c.width,c.height);
      return c.toDataURL('image/jpeg',0.71).split(',')[1];
    });
    for(let i=0;i<thumb.length;i+=6500)console.log('PreviewPart='+thumb.slice(i,i+6500));
    assert.deepEqual(errors,[]);
    console.log('No page exceptions.');
  }finally{
    if(browser)await browser.close();
    server.close();
  }
})().catch(e=>{console.error(e);process.exitCode=1});
