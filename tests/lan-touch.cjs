'use strict';
const {execFileSync,spawn}=require('node:child_process'),readline=require('node:readline'),assert=require('node:assert/strict');
module.exports=async function testPair(browser,url){
 const cp='out/classes:out/room-tests:out/zxing-core-3.5.3.jar';
 const bridge=spawn('java',['-cp',cp,'com.moashouri.defenders.RoomHarness'],{stdio:['pipe','pipe','inherit']});
 const pages=[],errors=[],flags=[],packetLog=[];
 let bits='',target='',active=true;
 const send=(i,s)=>bridge.stdin.write(i+' '+s+'\n');
 const until=async(fn,what)=>{
    for(let i=0;i<200;i++){
      if(errors.length)throw Error(errors.join('\n'));
      if(await fn())return;
      await new Promise(ok=>setTimeout(ok,85));
    }
    throw Error('Timeout '+what+' '+JSON.stringify(await Promise.all(pages.map(p=>p.evaluate(()=>[page,state?.phase,Local.active()?.connected,buttons.map(b=>b.id)])))));
 };
 const msg=readline.createInterface({input:bridge.stdout});
 msg.on('line',line=>{
   const [,side,k,value]=line.match(/^(\d) (\w+) (.*)$/);
   if(k==='bits'){bits=value;return}
   let v=value;
   if(+side===2){flags.push(k+v);return}
   if(k==='host'){
     target=v;v+='/192.168.43.1';
     const code='DF39/192.168.43.1/'+target;
     const modules=execFileSync('java',['-cp',cp,'com.moashouri.defenders.DialTest','encode',code]).toString();
     pages[0].evaluate(([v,code,modules])=>{
       window.Nearby.qr=s=>{if(s!==code)throw Error('wrong room');return modules};
       onNearby('host',v);
     },[v,code,modules]).catch(e=>errors.push(e));return;
   }
   if(k==='data')packetLog.push(JSON.parse(v)[0]);else flags.push(side+k);
   if(active)pages[side].evaluate(([k,v])=>onNearby(k,v),[k,v]).catch(e=>{if(active)errors.push(e)});
 });
 const wait=(i,fn)=>until(()=>pages[i].evaluate(fn),i+' '+fn);
 const button=(i,id)=>until(()=>pages[i].evaluate(id=>buttons.some(b=>b.id===id),id),i+' '+id);
 async function tap(i,id){
   await button(i,id);
   const p=pages[i],xy=await p.evaluate(k=>{
     const b=buttons.find(a=>a.id===k),r=canvas.getBoundingClientRect();
     if(buttonAt(b.x+b.w/2,b.y+b.h/2)!==b)throw Error('shadow '+k);
     return [r.x+(b.x+b.w/2)*r.width/W,r.y+(b.y+b.h/2)*r.height/H];
   },id);
   await p.touchscreen.tap(...xy);await p.waitForTimeout(140);
 }
 const shot=async(i,k)=>{await pages[i].waitForTimeout(350);await pages[i].screenshot({path:'out/screens/lan-'+k+'.png'})};
 const deploy=async(i,n,k)=>{
   await tap(i,'card'+k);
   const pt=await pages[i].evaluate(j=>{
     const [u,v]=battle.realm.pads[j],r=canvas.getBoundingClientRect();
     return [r.left+X(u)*r.width/W,r.top+Y(v)*r.height/H];
   },n);
   await pages[i].touchscreen.tap(...pt);
   await until(()=>pages[i].evaluate(j=>state.towers[j]?.owner!=null,n),'tower');
 };
 try{
   await until(()=>bits.length,'QR');
   for(let i=0;i<2;i++){
     const p=await browser.newPage({viewport:i?{width:320,height:516}:{width:412,height:892},deviceScaleFactor:1,isMobile:true,hasTouch:true});
     pages.push(p);p.on('pageerror',e=>errors.push(e));
     await p.exposeFunction('outgoing',v=>{send(i,v)});
     await p.addInitScript(bits=>{
        window.Nearby={host:()=>outgoing('host'),discover(){},join:(ip,port,pin)=>outgoing('join '+port+'/'+pin),
        send:data=>outgoing('send '+data),leave:()=>outgoing('leave'),qr:()=>bits};
     },bits);
     await p.goto(url);await button(i,'nearby');
     await p.evaluate(i=>{prefs.fa=!i;prefs.calm=true;prefs.music=false;prefs.fx=false;localStorage.setItem('defenders.lan.name',JSON.stringify(i?'Ari':'کاوه'))},i);
     await tap(i,'nearby');
   }
   await shot(0,'home');await tap(0,'hostRoom');await until(()=>target,'host');await wait(0,()=>buttons.length===1&&buttons[0].id==='back');await shot(0,'qr');
   execFileSync('java',['-cp',cp,'com.moashouri.defenders.DialTest','out/screens/lan-qr.png','DF39/'+IP()+'/'+target]);
   function IP(){return '192.168.43.1'}
   send(2,'join '+target.split('/')[0]+'/000000');await until(()=>flags.includes('errorbadpin'),'reject wrong PIN');
   await tap(1,'findRoom');
   await pages[1].evaluate(v=>onNearby('found','192.168.43.1:'+v),target.split('/')[0]);await tap(1,'room0');
   await pages[1].locator('#mapform input').last().fill(target.split('/')[1]);await pages[1].locator('#mapform button').first().click();
   await button(1,'readyUp');await tap(1,'chooseHero');await tap(1,'choose13');
   await wait(0,()=>Local.active().spec.heroes[1]===13);
   send(2,'join '+target);await until(()=>flags.includes('errorbusy'),'third player blocked');
   await tap(0,'chooseMap');await tap(0,'list0');await tap(0,'right');await tap(0,'field1');
   await wait(1,()=>Duo.board(Local.active().spec.key).realm.waves===8);
   await tap(0,'chooseMap');await tap(0,'list1');await tap(0,'stage0');
   await pages[0].evaluate(()=>{
      const m=MapKit.template(1,makePath);
      m.title='از دو سو';m.life=40;m.coins=880;m.waves=[[-1,120,0,[[2,9],[1,3]]]];
      MapBook.create(m);
   });
   await tap(0,'chooseMap');await tap(0,'list2');await tap(0,'field0');
   await tap(1,'saveMap');assert(await pages[1].evaluate(()=>MapBook.list(true).length===1));
   await shot(0,'lobby');await shot(1,'guest');
   const begin=async()=>{
      await tap(1,'readyUp');await wait(0,()=>Local.active().ready[1]);await tap(0,'readyUp');await tap(0,'startPair');
      await button(0,'go');await button(1,'go');
   };
   await begin();
   await tap(1,'signals');await tap(1,'call0');await button(1,'markPoint');
   await pages[1].touchscreen.tap(144,222);
   await until(()=>packetLog.includes('signal'),'map ping');
   await shot(0,'ping');
   await tap(0,'signals');await shot(0,'messages');await tap(0,'call4');
   await until(()=>packetLog.filter(k=>k==='signal').length===2,'reply');
   await deploy(0,0,0);await deploy(1,1,1);
   await wait(0,()=>state.towers[1]?.owner===1);
   await tap(0,'go');await tap(1,'go');await button(1,'hero');await tap(1,'hero');
   await pages[1].touchscreen.tap(144,205);await wait(0,()=>state.ally.life>0);
   await shot(0,'shared');await shot(1,'shared-guest');
   await tap(1,'pause');await wait(0,()=>Local.active().paused[1]);await tap(1,'resumePair');
   await wait(0,()=>!Local.active().blocked);
   send(1,'drop');await until(()=>flags.includes('0down')&&flags.includes('1down'),'disconnect');
   await wait(1,()=>Local.active().connected);await wait(0,()=>!Local.active().blocked);
   await tap(0,'pause');await wait(1,()=>Local.active().paused[0]);
   await wait(0,()=>Local.active().sync.history.length===0);
   const stamps=await Promise.all(pages.map(p=>p.evaluate(()=>Local.active().sync.game.stamp())));
   assert.equal(stamps[0],stamps[1]);
   assert(packetLog.includes('restore'));await tap(0,'resumePair');
   async function finish(){
     for(let i=0;i<120;i++){
       if(await pages[0].evaluate(()=>{
         const a=Local.active();
         if(!a)throw Error('disconnected');
         for(let j=0;j<12&&!a.blocked&&!a.finished;j++)a.tick(.08);
         return !!a.finished;
       }))break;
       await pages[0].waitForTimeout(90);
     }
     await button(1,'rematch');await button(0,'rematch');
     assert.deepEqual(await pages[0].evaluate(()=>Local.active().finished),await pages[1].evaluate(()=>Local.active().finished));
   }
   async function again(mode){
     await tap(1,'rematch');await tap(0,'rematch');await button(1,'readyUp');
     await tap(0,'mode'+mode);await until(()=>pages[1].evaluate(m=>Local.active().spec.mode===m,mode),'mode');
     await begin();
   }
   await finish();await shot(0,'result');
   await tap(0,'postcard');await button(0,'showNames');await shot(0,'postcard');
   await tap(0,'showNames');await tap(0,'back');
   await again(1);await tap(1,'support');await tap(1,'give');await wait(0,()=>state.gold===930);
   await tap(0,'go');await tap(1,'go');await button(0,'hero');await finish();
   await again(2);await tap(0,'go');await tap(1,'go');await button(0,'hero');await tap(0,'reinforce');await shot(0,'versus');await tap(0,'raid0');
   await wait(1,()=>state.queue.length===15);
   await finish();await tap(0,'quitPair');await button(0,'hostRoom');await tap(0,'history');await shot(0,'history');
   await tap(0,'historyCard0');await button(0,'showNames');await tap(0,'back');await button(0,'historyCard0');
   for(const p of pages)assert(await p.evaluate(()=>JSON.parse(localStorage.getItem('defenders.lan.results')).length===3&&saved===null&&prefs.records.every(x=>!x)));
   assert.deepEqual(errors,[]);
   console.log('Two browser clients via JVM TCP: co-op, twin defence, PvP, history, pairing, wrong PIN, full room, map import, commander, towers, pause and reconnect passed');
 }finally{active=false;bridge.stdin.end();msg.close();await Promise.all(pages.map(p=>p.close()))}
};
