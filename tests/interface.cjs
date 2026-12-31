'use strict';
const assert=require('node:assert/strict'),vm=require('node:vm'),fs=require('node:fs');
function boot(store={},fail=''){
 const noop=()=>{},el={style:{},getContext:()=>({setTransform:noop}),addEventListener:noop};
 const c=vm.createContext({document:{getElementById:()=>el,createElement:()=>el,addEventListener:noop},window:{addEventListener:noop},innerWidth:360,innerHeight:640,devicePixelRatio:1,performance,console,setTimeout,clearTimeout,localStorage:{
   getItem:k=>store[k]??null,setItem(k,v){if(fail&&k.endsWith(fail))throw Error('quota');store[k]=v},removeItem:k=>delete store[k]}});
 for(const [,f] of fs.readFileSync('app/assets/index.html','utf8').matchAll(/src="(\w+.js)"/g)){
   vm.runInContext(fs.readFileSync('app/assets/'+f,'utf8').replace(/\nboot\(\);\s*$/,'\n'),c,{filename:f});
 }
 return code=>vm.runInContext(code,c);
}
for(let id=0;id<10;id++)for(const speed of [1,4]){
  const db={},r=boot(db);
  r('let trial=Trials.plan('+id+',22,1234);start(trial.level,null,0,false,trial);speed='+speed);
  if(id===8)r('while(state.trial.pool)Trials.draft(state,0)');
  r('battle.launch();for(let i=0;i<16*speed;i++)battle.step(1/60);save()');
  const before=r('JSON.stringify(state.trial)'),q=boot(db);
  assert.equal(q('start(prefs.arena.save.level,cloneWave(prefs.arena.save));JSON.stringify(state.trial)'),before);
  if(id===5)assert(q('state.trial.ammo=9;Trials.bombard(state)&&state.trial.ammo===0&&state.trial.wall===3'));
}
console.log('All 10 trials and live counters round-trip at 1x and 4x');

for(const premium of [true,false]){
 const r=boot();
 r(`Seasons.select(prefs,0);prefs.stars.fill(3);Command.refresh(prefs);
 const p=prefs.profile,c=prefs.command,season=c.seasons[0];
 c.periods.forEach(t=>Object.assign(t.value,{waves:60,kills:500,wins:5}));
 p.quests.forEach(q=>q.counts.fill(82));
 season.xp=1636;season.goals.waves=15;c.stats.kills=500;
 let owned=${premium?'[Seasons.products[0]]':'[]'},other=JSON.parse(JSON.stringify(prefs));
 Inbox.batch(prefs,owned);
 for(let i=0;i<500;i++){
   let list=Inbox.rows(other,owned);if(!list.length)break;
   if(!list[0].take())throw Error('stale row');
 }`);
 assert(r('JSON.stringify(prefs)===JSON.stringify(other)'));
 assert(r('!Inbox.batch(prefs,owned)&&Inbox.rows(prefs,owned).length===0'));
 assert.equal(r('!!season.special[1]'),premium);
 assert(r(`p.worn[0]=p.worn[1]=1;p.gear[0][1]=p.gear[1][1]=1;Treasury.stock(p,2)[0][2]=1;
 let d=Inbox.compare(p,{item:0,grade:2,set:2},0);
 d.sets[0]===-.04&&p.family[0]===0&&p.worn[0]===1&&Math.abs(d.from.power-d.to.power)<1e-8`));
}
console.log('Reward parity, replay safety, premium ownership and pre-equip bonuses OK');
{
 const db={},r=boot(db);
 r(`start(2);battle.launch();battle.step(1/60);save();mainMenu();
 let trl=Trials.plan(4,1,103);start(trl.level,null,0,false,trl);battle.launch();battle.step(1/60);
 const k=prefs.kingdom;Raid.start(k);Raid.step(k.raid,1/60);k.tech[5]=true;save()`);
 const q=boot(db),snapshot='JSON.stringify([saved,prefs.arena.save,prefs.kingdom.raid])';
 assert.equal(r(snapshot),q(snapshot));
 assert(q('!saved.realmBonus.tech[5]&&prefs.kingdom.tech[5]&&prefs.kingdom.raid&&prefs.arena.save.trial.id===4'));
 q('start(3)');
 assert(q('state.realmBonus.tech[5]&&!prefs.arena.save.realmBonus.tech[5]'));
}
console.log('Campaign / city defense / challenge restore independently and retain their own tech snapshots');
{
 const results=[];
 for(const speed of [1,4]){
   const r=boot();
   r(`start(0);prefs.calm=false;speed=${speed};
   state.gold=900;battle.build(0,1);battle.launch();
   const gunProbe=state.towers[0],unitProbe=battle.spawn(0,0);
   gunProbe.x=unitProbe.x;gunProbe.y=unitProbe.y+90;unitProbe.hp=unitProbe.max=9000;
   let lit=0;
   for(let f=0;f<60/speed;f++){
     time+=1/60;
     for(let j=0;j<speed;j++)battle.step(1/60);
     if(Volley.recoil(gunProbe)>.01)lit++;
   }`);
   assert(r('lit>=8&&lit<=10&&Volley.log()[0].impact>Volley.log()[0].release'));
   assert(r('prefs.calm=true;!Volley.recoil(gunProbe)'));
   results.push(r('JSON.stringify([state,Volley.log()])'));
   assert(r('for(let i=0;i<400;i++)Volley.instant(gunProbe,unitProbe,i);Volley.log().length===256'));
   assert(r('FrameStats.add(20,1);FrameStats.add(201,1);FrameStats.report()[0].stalls===1'));
 }
 assert.equal(results[0],results[1]);
 console.log('1x and 4x mortar impact times and damage identical, recoil visible for ~9 display frames');
}
for(const store of ['bazaar','myket']){
 const r=boot();
 r(`let orders=[],supplier="${store}",sku=Seasons.products[2],prices={[sku]:'10'};
 Seasons.select(prefs,2);window.DefendersMarket={purchase:id=>orders.push(id)};
 window.marketUpdate(supplier,'ready',[],prices)`);
 assert(r('requestPurchase(sku)&&!requestPurchase(sku)&&orders.length===1'));
 assert(r('window.marketUpdate(supplier,"ready",[],prices);!Seasons.claim(prefs,1,true,market.owned)'));
 assert(r('window.marketUpdate(supplier,"unavailable",[],null);!requestPurchase(sku)'));
 assert(r('window.marketUpdate(supplier,"ready",[sku,sku,"unknown"],prices);market.owned.length===1&&Seasons.claim(prefs,1,true,market.owned)'));
 assert(r('Seasons.select(prefs,3);!Seasons.claim(prefs,1,true,market.owned)'));
 assert(r('Seasons.select(prefs,2);window.marketUpdate(supplier,"ready",[sku],prices);!Seasons.claim(prefs,1,true,market.owned)'));
}
console.log('Mock Bazaar and Myket callbacks only: cancel, offline, restore and season isolation');

for(const supplier of ['bazaar','myket']){
  const db={},run=boot(db);
  run(`let orders=[],items=products.concat(Seasons.products.map(x=>[x])).map(x=>x[0]);
    window.DefendersMarket={purchase:id=>orders.push(id)};
    const vendor='${supplier}',prices={},amounts={};
    for(const id of items){prices[id]='1 IRR';amounts[id]=['IRR',1000000]}
    amounts.royal_bundle=['IRR',3000000];prices.royal_bundle='3 IRR';
    window.marketUpdate(vendor,'ready',[],prices,amounts)`);
  assert(run('savings("royal_bundle")===25'));
  assert(run('amounts.aurora_heroes[0]="EUR";!savings("royal_bundle")'));
  assert(run('delete amounts.aurora_heroes;!savings("royal_bundle")'));
  assert(run('window.marketUpdate(vendor,"ready",["aurora_heroes"],prices);!canOrder("royal_bundle")'));
  assert(run('window.marketUpdate(vendor,"ready",["pass_sun"],prices);!canOrder("season_bundle")'));
  assert(run('window.marketUpdate(vendor,"ready",["season_bundle","royal_bundle","supporter_pack"],prices);market.owned.length===11&&items.every(k=>!requestPurchase(k))'));
  assert(run('Collection.equip(Collection.by.royal_bundle)&&products.slice(0,4).every(([id])=>skinActive(id))'));
  assert(run('Collection.equip(Collection.by.supporter_pack)&&Collection.active("frame").id==="supporter_pack"'));
  for(let s=0;s<4;s++){
    run(`Seasons.select(prefs,${s});Seasons.progress(prefs,'waves',294)`);
    assert(run('SeasonPass.pending().length===100&&SeasonPass.grant(SeasonPass.pending(),true)'));
    assert(run('!SeasonPass.pending().length&&!SeasonPass.grant([[2,false]],false)'));
    assert(run('Collection.items.filter(k=>k.level&&k.s===prefs.command.active&&Collection.owned(k)).length===6'));
  }
  assert(run('prefs.profile.dust===16+4*(340+660)&&prefs.profile.boxes===121'));
  assert(run('window.marketUpdate(vendor,"ready",[],prices);!Collection.active("frame")&&!skinActive("aurora_heroes")'));
  assert(run('Collection.items.filter(k=>k.level&&Collection.owned(k)).length===12'));
  assert(run('window.marketUpdate(vendor,"ready",["season_bundle"],prices);!SeasonPass.pending().length&&Collection.items.filter(k=>k.level&&Collection.owned(k)).length===24'));
}
console.log('Two store mocks, partial bundles, currency checks, 400 unique pass claims and restored collectibles passed');

{
  const db={},r=boot(db);
  r('const f=Collection.by.spring_face,b=Collection.by.star_set;const buy=Collection.exchange');
  assert(r('!buy(b,180)&&!buy(f,0)&&!buy(Collection.by.pass_yule,1)&&prefs.profile.dust===16'));
  assert(r('buy(f,16)&&!buy(f,16)&&Collection.equip(f)&&!prefs.profile.dust'));
  assert(r('Collection.quote(b).cost===168&&Collection.quote(b).missing.length===4'));
  assert(r('prefs.profile.dust=220;!buy(b,180)&&buy(b,168)&&!buy(b,168)&&Collection.equip(b)&&prefs.profile.dust===52'));
  const u=boot(db);
  assert(u('Collection.active("frame").id==="sun_frame"&&Collection.active("theme").id==="night_home"&&Collection.active("avatar").id==="spring_face"'));
  assert(u('Collection.equip(Collection.by.star_set)&&!Collection.active("aura")&&!Collection.active("theme")'));
  const q=boot({},'snapshot');
  assert(q('!Collection.exchange(Collection.by.spring_face,16)&&prefs.profile.dust===16&&!Collection.owned(Collection.by.spring_face)'));
  assert(q('!SeasonPass.grant([[1,false]],false)&&prefs.profile.dust===16&&SeasonPass.pending().length===1'));
  assert(q('!SeasonPass.grant([[1,false],[1,false]],true)&&prefs.profile.dust===16&&!prefs.command.seasons[prefs.command.active].free[1]'));
  const mirror={},m=boot(mirror,'snapshot.bak');
  assert(m('Collection.exchange(Collection.by.spring_face,16)&&prefs.profile.dust===0'));
  assert(boot(mirror)('Collection.owned(Collection.by.spring_face)&&prefs.profile.dust===0'));
}
console.log('Shard checkout, remaining-set price, persistence, replay, quota rollback and mirror recovery passed');
{
  const db={},r=boot(db);
  assert(r('!Honours.claim()&&!Honours.equip(0)'));
  assert(r('prefs.stars.fill(1);Honours.pending().due===10&&Honours.claim()&&!Honours.claim()'));
  assert(r('prefs.profile.dust===116&&Honours.equip(0)&&prefs.honours.emblem===0'));
  const next=boot(db);
  assert(next('!Honours.claim()&&prefs.honours.emblem===0'));
  assert(next('prefs.stars.fill(3);Honours.pending().due===20&&Honours.pending().boxes===10'));
  assert(next('Honours.claim()&&!Honours.claim()&&prefs.profile.dust===516&&prefs.profile.boxes===11'));
  assert(boot(db)('!Honours.claim()&&Honours.equip(0)&&prefs.honours.emblem===null'));
  const damaged=boot({},'snapshot');
  assert(damaged('prefs.stars.fill(3);!Honours.claim()&&prefs.profile.dust===16&&prefs.profile.boxes===1&&!Honours.equip(9)'));
  const partial=boot({},'snapshot.bak');
  assert(partial('prefs.stars.fill(3);Honours.claim()&&prefs.profile.dust===516&&!Honours.claim()'));
}
console.log('30 milestones, legacy stars, replay protection, seal ownership and storage failure passed');
