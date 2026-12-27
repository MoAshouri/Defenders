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
const store={},k='defenders.1.snapshot';
let r=boot(store);
r('start(0);tryBuild(2,3);tryBuild(3,2);battle.launch();for(let i=0;i<420;i++)battle.step(1/60);save()');
assert.equal(r('state.kills'),6);
assert.equal(store[k],store[k+'.bak']);
r=boot(store);r('resumeGame()');
assert(r('returnUntil>time&&state.kills===6&&prefs.command.stats.kills===6'));
r('save()');r=boot(store);r('resumeGame();for(let i=0;i<1800&&state.phase==="fight";i++)battle.step(1/60)');
assert(r('state.kills===8&&prefs.command.stats.kills===8&&prefs.command.stats.build===2'));
for(const mut of [a=>a.options.profile={},a=>delete a.battle.monsters,a=>a.options.profile.gear=[],a=>a.options.arena.save={level:0,trial:{id:1},towers:[]}]){
 const bad=JSON.parse(store[k]);mut(bad);
 const b=boot({...store,[k]:JSON.stringify(bad)});
 assert(b('saved.kills===8&&prefs.profile.gear.length===6&&!prefs.arena.save'));
}
assert(boot({...store,[k]:'{'})('saved.kills===8'));
const snap=JSON.parse(store[k]),legacy={'defenders.1.battle':JSON.stringify(snap.battle),'defenders.1.options':JSON.stringify(snap.options)};
assert(boot(legacy)('saved.kills===8&&prefs.command.stats.kills===8'));
for(const fail of ['snapshot','.bak']){
 const temp={...store},t=boot(temp,fail);t('start(1)');
 assert(!t('Checkpoint.healthy'));assert.equal(boot(temp)('saved.level'),fail==='snapshot'?0:1);
}
console.log('Checkpoint, interruption, legacy migration, incomplete sections and quota tests passed');
r=boot();
r('start(0);for(let i=0;i<3;i++)tryBuild(i,0);retryBattle();tryBuild(0,0);tryBuild(1,0)');
assert(r('prefs.command.stats.build===0&&!Command.quest(prefs,0,3,Realms)'));
r('battle.sell(0);battle.launch()');
assert.equal(r('prefs.command.stats.build'),1);
for(const setup of ['start(0)','start(10,null,0,true)','start(2,null,0,false,Trials.plan(3,1,5))']){
 r=boot();r(setup);
 assert(r('state.hp===battle.keepLimit()'));
 r('state.wave=state.cleared=1;state.phase="won";eventFx("won")');
 assert.equal(r('prefs.command.stats.clean'),1);
 const before=r('JSON.stringify(prefs)');
 r('eventFx("won")');assert.equal(r('JSON.stringify(prefs)'),before);
}
console.log('Effective builds, perfect keeps, duplicate wave settlement passed');
r=boot();r('Seasons.select(prefs,0);start(1,null,0,false,{...Trials.plan(4,2,123),season:0,part:0,level:1});mainMenu();Seasons.select(prefs,1);start(1,JSON.parse(JSON.stringify(prefs.arena.save)));state.wave=6;state.cleared=6;state.rewardWave=5;state.phase="won";eventFx("won",0,0)');
assert(r('prefs.command.seasons[0].xp===110&&prefs.command.seasons[1].xp===0&&prefs.command.pinned===1'));
r('Seasons.select(prefs,null);Court.open("story",0);Court.back()');
assert(r('prefs.command.pinned==null'));
r('prefs.command.periods=[];const sun=new Date(2026,11,27,23,59),mon=new Date(2026,11,28);Command.refresh(prefs,sun);let wk=prefs.command.periods[1].id;Command.refresh(prefs,mon)');
assert(r('prefs.command.periods[1].id===wk+1'));
console.log('Season affinity, calendar and week rollover passed');

r=boot();
assert.equal(r("recommendedStage()"),0);
assert.equal(r("start(0);Array.isArray(lesson()[1])"),true);
assert.equal(r("slot=2;lesson()[1]"),'wheel0');
assert.equal(r("tryBuild(2,0);lesson()[1]"),'go');
assert.equal(r("state.wave=1;slot=2;lesson()[1]"),'upgrade');
assert.equal(r("battle.upgrade(2);battle.launch();battle.spawn(1);lesson()[1]"),'spell1');
assert.equal(r("battle.spell(1,100,120);prefs.trained"),true);
console.log('Interactive construction, upgrade and meteor passed');

r=boot();
const census=r(`(()=>{
 let waves=0,extra=0,twin=0,max=0;
 for(const [id,map] of Realms.entries()){
   battle=new Battle(id);state=battle.data;
   if(map.keeps.length===2){
     twin++;
     if([...routesTo(0),...routesTo(1)].sort().join()!==map.roads.map((_,i)=>i).join())throw Error('lane ownership');
   }
   for(let w=1;w<=map.waves;w++){
     state.phase='prep';const report=scouting();battle.launch();waves++;
     if(report.extra)extra++;
     max=Math.max(max,report.troops.length);
     if(report.known!==state.queue.length||report.extra!==(state.ambush?2:0)||report.troops.some(t=>!Towers[t.counter]))throw Error('scouting '+id);
   }
 }
 return [waves,extra,twin,max].join()
})()`);
console.log('Campaign waves, ambushes, two keeps, most troop types',census);
assert.equal(census.split(',').slice(0,3).join(),'1249,243,69');
assert.equal(r('start(0);state.wave=3;scouting().known+scouting().extra'),15);


const isolated={};
r=boot(isolated);
r(`start(79);state.wave=battle.realm.waves-1;state.gold=700;battle.build(2,2);battle.launch();save()`);
r=boot(isolated);
r(`resumeGame();state.castles.fill(1);battle.leak({type:1,lane:0,x:10,y:10});battle.step(.02)`);
assert.equal(r('state.phase'),'lost');
assert.equal(r('advice.lane===0&&advice.kind===2&&advice.pad>=0&&canRehearse(state)'),true);
const profile=r('JSON.stringify(prefs)'),frozen=JSON.stringify(isolated);
assert.equal(r('practiceWave();state.practice&&state.wave+1===battle.realm.waves&&state.towers[2].type===2'),true);
r('battle.sell(2);battle.build(2,1);battle.launch();eventFx("kill",3,4,30,1);state.phase="won";eventFx("won");save()');
assert.equal(r("state.rehearsed&&!interactive()&&canRehearse(state)"),true);
assert.equal(r("practiceWave();state.towers[2].type"),2);
r('battle.launch();state.phase="lost";eventFx("lost");practiceWave();battle.launch();state.phase="prep";eventFx("prep")');
assert.equal(r('canRehearse(state)'),true);
assert.equal(r('mainMenu();JSON.stringify(prefs)'),profile);
assert.equal(JSON.stringify(isolated),frozen);
assert.equal(boot(isolated)('saved===null'),true);
console.log('Stage 80 final wave, practice, retries, progress isolation and reload passed');

r=boot();
assert.equal(r(`(()=>{
  let checks=0;
  for(const id of [79,86,94,95])for(const i of [0,1,2])for(const [level,branch] of [[1,0],[2,0],[3,1],[3,2],[3,3]]){
    start(id);state.gold=99999;state.clock=29;state.wave=7;state.perks=[1,1,0];
    state.castles[0]=battle.keepLimit()-3;
    for(let k=0;k<Towers.length;k++){
      state.towers[0]=null;battle.build(0,k);
      Object.assign(state.towers[0],{level,branch});
      state.phase='gift';const before=JSON.stringify(state);
      inspectGift(i);const row=giftView.rows[0],v=giftView;
      window.goBack();
      if(giftView||before!==JSON.stringify(state)||saved.phase==='gift')throw Error('preview changed save');
      inspectGift(i);acceptGift();acceptGift();
      const actual=battle.stats(k,level,branch);
      for(const key of ['price','power','range','cd'])if(row.next[key]!==actual[key])throw Error(key);
      if(state.phase!=='prep'||v.gold!==state.gold||String(v.castles)!==String(state.castles))throw Error('payout');
      Object.assign(state,JSON.parse(before));state.phase='prep';checks++;
    }
  }
  return checks;
})()`),1080);
assert.equal(r('start(0);state.phase="gift";giftStudy(1).rows[0].t.sample'),true);
console.log('1080 gift combinations, cancellation, exact stats, repair cap and single confirmation passed');

const newer=JSON.parse(store[k]);
newer.rev+=1;newer.options.command.stats.kills=70;delete newer.battle.queue;
const restored=boot({...store,[k]:JSON.stringify(newer)});
assert(restored('prefs.command.stats.kills===8&&saved.kills===8'));
console.log('Complete previous revision selected over a newer damaged battle');
r=boot();
r('start(0);scene=page;time=10;battle.launch();state.castles.fill(1);battle.leak({type:1,lane:0,x:0,y:0});battle.step(1/60)');
assert(r('time<defeatUntil&&pacing.paint()'));
assert(r('time=defeatUntil-.01;pacing.paint()'));
assert(r('time=defeatUntil+.01;pacing.paint()'));
assert(!r('pacing.paint()'));
console.log('Last frame of the breach redraws the practice controls before going idle');
