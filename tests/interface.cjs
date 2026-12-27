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
