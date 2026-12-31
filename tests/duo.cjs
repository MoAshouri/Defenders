'use strict';
const assert=require('node:assert/strict');
const D=require('../app/assets/duo'),K=require('../app/assets/mapkit'),W=require('../app/assets/world');
global.Duo=D;global.MapKit=K;
const Party=require('../app/assets/party');
const config=(mode,key=0)=>({mode,key,heroes:[7,15],round:1,total:1,rev:1,score:[0,0],names:['آذر','Maya']});
function map(waves=1){
 const m=K.template(0,W.makePath);
 m.coins=2200;m.life=40;m.waves=Array.from({length:waves},()=>[-1,130,0,[[0,8],[1,5]]]);
 return K.pack(m,W.makePath);
}
for(let level=0;level<100;level++){
  for(let mode=0;mode<3;mode++){
    const cfg=config(mode,level);
    if(mode!==2&&W.Realms[level].keeps.length>1){assert.throws(()=>D.config(cfg));continue}
    const a=new D.Match(cfg,0);assert(a.apply(0,['go']));assert(!a.moving);
    assert(a.apply(1,['go']));assert(a.moving);for(let i=0;i<70;i++)a.step();
    assert(a.field(0).data.monsters.length>0&&a.field(1).data.monsters.length>0);
  }
}
for(const k of [-1,100,'DF37.broken','javascript:bad',null,{},['foo']])assert.throws(()=>D.config(config(2,k)));
for(let mode=0;mode<3;mode++){
 const cfg=config(mode,map(4)),a=new D.Sync(new D.Match(cfg,0)),b=new D.Sync(new D.Match(cfg,1));
 const send=()=>{
    const packet=a.flush();if(!packet)return;
    b.read(K.copy(packet));b.read(K.copy(packet));
    a.confirm(b.seq);assert.equal(a.game.stamp(),b.game.stamp());assert(!a.history.length);
 };
 const input=(side,...op)=>{assert(a.input(side,op),JSON.stringify(op));send()};
 for(const op of [[],[{}],['hero',-1,500],['build',0,18],['raid',4],['gold',999],['sell',1],['upgrade',300],['gift',0]])assert(!a.input(0,op));
 input(0,'build',0,3);input(1,'build',1,9);
 assert(!a.input(1,['sell',0]));
 input(0,'upgrade',0);input(0,'upgrade',0);input(0,'evolve',0,1);
 input(1,'priority',1);
 if(mode===1){
   const q=a.game.fields.map(f=>f.data.gold);input(1,'give');
   assert.deepEqual(a.game.fields.map(f=>f.data.gold),[q[0]+50,q[1]-50]);
 }else assert(!a.input(1,['give']));
 for(let wave=0;wave<4;wave++){
   input(0,'go');input(1,'go');
   if(mode===2){
     const before=a.game.field(1).data.queue.length;
     input(0,'raid',0);assert.equal(a.game.field(1).data.queue.length,before+3);
     assert(!a.input(0,['raid',1]));
   }
   for(let i=0;i<30000&&a.game.moving;i++){
     a.game.step();
     if(i===12&&wave===0){input(0,'hero',380,460);input(1,'hero',630,390);input(1,'ice')}
     if(i%6===0)send();
   }
   send();assert(!a.game.moving);
   if(wave===2){
     input(0,'gift',2);
     if(mode)input(1,'gift',0);
   }
 }
 assert.deepEqual(a.game.record(),b.game.record());assert(a.game.record().finished);
 assert(!a.input(0,['build',3,0]));
}
const tx=[],journals=[[],[]],parties=[0,1].map(i=>new Party(i,i?'Beta':'Alpha',i+1,a=>tx.push([1-i,K.copy(a)]),(k,v)=>{
 if(k==='result')journals[i].push(v)
},()=>{}));
function flush(){for(let n=0;tx.length;n++){assert(n<500);const [to,p]=tx.shift();parties[to].receive(p)}}
const [host,guest]=parties;
host.up();guest.up();flush();host.set('mode',2);host.set('total',3);host.set('key',map());flush();
guest.mark();flush();host.pick(12);flush();assert(!host.ready[1]);
for(let i=1;i<=2;i++){
  host.mark();guest.mark();flush();host.launch();flush();assert(host.loaded&&guest.loaded);
  host.command(['go']);guest.command(['go']);flush();host.tick(.08);
  // Simulate a dropped frame and restore it from the original host journal.
  tx.length=0;host.down();guest.down();host.up();guest.up();flush();
  assert.equal(host.sync.game.stamp(),guest.sync.game.stamp());
  guest.hold(true);flush();const t=host.sync.game.t;host.tick(.08);assert.equal(host.sync.game.t,t);
  guest.hold(false);flush();
  host.command(['build',0,3]);host.command(['upgrade',0]);host.command(['upgrade',0]);
  for(let n=0;!host.finished&&n<2000;n++){host.tick(.07);flush()}
  assert.equal(host.finished.round,i);assert.deepEqual(host.finished,guest.finished);
  assert.equal(host.finished.out,0);
  assert.equal(host.finished.finished,i===2);
  host.again();guest.again();flush();
}
assert.equal(host.spec.round,1);assert.deepEqual(host.spec.score,[0,0]);assert.deepEqual(journals[0],journals[1]);
console.log('LAN rules: 100 campaign stages, custom co-op, twin defence, versus, gift, raids, history, best of three, replay and acknowledgement checks passed');
{
 const RoomLink=require('../app/assets/link.js'),receipts=[[],[]],mail=[],links=[];
 const pair=[0,1].map(me=>{
   const q=new Party(me,'P'+me,me,v=>links[me].send(v),(k,p,e)=>{if(k==='signal')receipts[me].push([p,e])},()=>{});
   links.push(new RoomLink({send:raw=>mail.push([1-me,raw]),leave(){}},q));
   return q;
 });
 function deliver(){
   for(let guard=0;mail.length;guard++){
     assert(guard<100);
     const [who,value]=mail.shift();
     links[who].event('data',value);
   }
 }
 for(const link of links)link.event('up');deliver();
 pair[0].mark();pair[1].mark();deliver();pair[0].launch();deliver();
 const before=pair[0].sync.game.stamp();
 assert(!pair[0].signal(0,1030,4));assert(!pair[0].signal(6));
 assert(pair[0].signal(0,100,500));assert(!pair[0].signal(1));deliver();
 assert.deepEqual(receipts[0],receipts[1]);
 assert(pair[1].signal(4));deliver();assert.deepEqual(receipts[0],receipts[1]);
 assert.equal(receipts[0].length,2);assert.equal(before,pair[0].sync.game.stamp());
 assert.throws(()=>links[0].event('data','{}'));assert.throws(()=>links[1].send(['hi','ت'.repeat(17000)]));
 links[0].close();links[0].close();assert(!links[0].send(['ignored']));links[0].event('data','{}');
 assert(!mail.length);
}
console.log('Session transport round trip, quick signals, cooldown, bounds, closed generation and simulation isolation passed');
