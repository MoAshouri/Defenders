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
// Complete the combat loop through the same settlement path as real fights.
// Force the end of each wave explicitly. This checks progression, not balance.
const run=boot();
run(`function settle(){
  while(state.trial.pool)Trials.draft(state,0);
  while(state.phase!=='won'){
    if(state.phase==='gift'){
      if(state.trial.options)Trials.take(state,0);else battle.choose(0);
    }
    if(state.phase!=='prep')throw Error('Phase '+state.phase);
    battle.launch();state.sent=state.queue.length;
    battle.step(1/60);
  }
}`);
for(let i=0;i<16;i++){
  run('prefs.profile.dust=0');
  assert(run('!Sagas.allowed('+i+',1)'));
  for(let q=0;q<4;q++){
    if(q===3){
      assert(run('prefs.profile.dust>=24&&Sagas.unlock('+i+')&&!Sagas.unlock('+i+')'));
    }
    assert(run('Sagas.allowed('+i+','+q+')'));
    run('Arena.tale(Sagas.node('+i+','+q+'));state.trial.hits=state.trial.target;settle()');
    assert.equal(run('state.trial.grant'),'story');
    assert.equal(run('prefs.legends['+i+'].chapter'),q+1);
    const dust=run('prefs.profile.dust');
    run('Sagas.finish(state)');
    assert.equal(run('prefs.profile.dust'),dust);
    run('Arena.retry();state.trial.hits=state.trial.target;settle()');
    assert(run('!state.trial.shards&&!state.trial.grant'));
    assert.equal(run('prefs.legends['+i+'].chapter'),q+1);
    run('mainMenu()');
  }
  assert.equal(run('prefs.legends['+i+'].stars'),7);
}
assert.equal(run('prefs.stars.reduce((a,b)=>a+b)'),0);
console.log('64 mission settlements, first-win loot, optional stars, shard epilogues and replay checks passed');
for(let i=0;i<16;i++)for(let j=i+1;j<16;j++){
  const db={},r=boot(db);
  r(`const t=Sagas.team(${i},${j},${(i+j)%3});
    prefs.legends[t.lead].tree=[3,3,1];prefs.legends[t.partner].tree=[3,1,3];
    for(const k of [t.lead,t.partner]){prefs.xp[k]=5900;prefs.legends[k].chapter=3}
    prefs.legends[t.partner].echo=true;
    Arena.tale(t);battle.launch();const m=battle.spawn(5);
    m.hp=m.max=200000;
    Heroes.command(battle,m.x,m.y);Heroes.command(battle,m.x+32,m.y,state.ally);
    for(let n=0;n<70;n++)battle.step(1/60);
    state.monsters=[m];state.hero.energy=59;state.ally.energy=100`);
  assert(r('!Heroes.join(battle)&&state.hero.energy===59&&state.ally.energy===100'));
  assert(r('state.hero.energy=60;Heroes.join(battle)&&state.links===1&&state.hero.energy===0&&state.ally.energy===40'));
  assert(r('!Heroes.join(battle)&&state.ally.echo&&state.hero.ward>0'));
  assert(r('state.ally.energy=100;state.ally.health=2;Heroes.ultimate(battle,state.ally)&&state.ally.health===state.ally.max&&state.ally.energy===0'));
  assert(r('save();Checkpoint.validBattle(prefs.arena.save,true)'));
  assert(r('!Capital.available(prefs,t.lead)&&!Capital.available(prefs,t.partner)'));
  const z=boot(db);
  z('start(prefs.arena.save.level,cloneWave(prefs.arena.save))');
  assert.equal(z('state.ally.id'),j);
  for(const f of [r,z])f('for(let k=0;k<15;k++)battle.step(1/60)');
  assert.equal(z('JSON.stringify(state)')===r('JSON.stringify(state)'),true,'pair '+i+','+j);
}
console.log('All 120 pairs: attack, dual charge, alternate cast, ally reservation and mid-wave resume passed');
for(const vendor of ['myket','bazaar']){
  const r=boot();
  r(`window.DefendersMarket={};const heroIds=heroProducts.map(p=>p[0]);
    window.marketUpdate('${vendor}','ready',[],Object.fromEntries(heroIds.map(id=>[id,'100'])))`);
  assert(r('heroIds.every(canOrder)'));
  r(`window.marketUpdate('${vendor}','ready',heroIds.concat('bogus'),{});prefs.legends[15].skin='crimson'`);
  assert(r("heroSkin(15)==='crimson'&&market.owned.length===5&&heroIds.every(id=>!canOrder(id))"));
  r(`window.marketUpdate('${vendor}','ready',[],{})`);
  assert(r("!heroSkin(15)&&!market.owned.length"));
}
const f=boot({},'snapshot');
assert(f('prefs.legends[0].chapter=3;prefs.profile.dust=24;!Sagas.unlock(0)&&prefs.profile.dust===24&&!prefs.legends[0].extra'));
console.log('Hero pack prices, restore, ownership removal and failed-write rollback passed');
const u=boot();
for(let i=0;i<16;i++){
  u('prefs.xp['+i+']=5900');
  for(const [branch,count] of [[0,3],[1,1],[2,3]]){
    for(let n=0;n<count;n++){
      assert(u('Heroes.learn(prefs,'+i+','+branch+','+n+')'));
      assert(!u('Heroes.learn(prefs,'+i+','+branch+','+n+')'));
    }
  }
  assert(!u('Heroes.learn(prefs,'+i+',1,1)'));
  assert(u(`(()=>{
    const h={},a=prefs.legends[${i}];a.chapter=3;a.armed=false;
    const train=()=>Heroes.trainHero(h,prefs,${i},Treasury.bonus(prefs.profile,${i}));
    train();const old=h.bonus;a.armed=true;train();
    const changed=Object.keys(old).filter(k=>h.bonus[k]>old[k]);
    return changed.length===2&&Heroes.relics[${i}].slice(2).every(k=>changed.includes(k))&&h.relic===3;
  })()`));
}
assert(u("earnedHeroes('hero_epic')===16&&earnedHeroes('hero_legendary')===16"));
console.log('Talent order, budget caps and all 16 bound equipment modifiers passed');
