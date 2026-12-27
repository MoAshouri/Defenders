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
