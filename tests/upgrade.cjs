'use strict';
const assert=require('node:assert/strict'),vm=require('node:vm'),fs=require('node:fs');
function boot(store,folder='app',fail=''){
 const noop=()=>{},el={style:{},getContext:()=>({setTransform:noop}),addEventListener:noop};
 const c=vm.createContext({document:{getElementById:()=>el,createElement:()=>el,addEventListener:noop},window:{addEventListener:noop},innerWidth:360,innerHeight:640,devicePixelRatio:1,performance,console,setTimeout,clearTimeout,localStorage:{
   getItem:k=>store[k]??null,setItem(k,v){if(fail&&k.endsWith(fail))throw Error('quota');store[k]=v},removeItem:k=>delete store[k]}});
 for(const [,f] of fs.readFileSync(folder+'/assets/index.html','utf8').matchAll(/src="(\w+.js)"/g)){
   vm.runInContext(fs.readFileSync(folder+'/assets/'+f,'utf8').replace(/\nboot\(\);\s*$/,'\n'),c,{filename:f});
 }
 return code=>vm.runInContext(code,c);
}
// Extract original assets/*.js and index.html from signed APKs under
// out/legacy319 and out/legacy339. Only synthetic player data is used.
for(const release of (process.argv.length>2?process.argv.slice(2):['319','339'])){
 const store={},r=boot(store,'out/legacy'+release);
 r(`prefs.stars[0]=3;prefs.xp[2]=655;prefs.active=2;prefs.skins={aurora_heroes:true};
 prefs.profile.gear[0][1]=3;Treasury.equip(prefs.profile,0,1,0);
 prefs.kingdom.levels=[4,2,2,1,2,2,2,1,1,2];prefs.kingdom.tech[3]=true;
 prefs.kingdom.research[4]=1;prefs.kingdom.magic[0]=1;
 Raid.start(prefs.kingdom);Raid.step(prefs.kingdom.raid,1/60);
 start(2);tryBuild(1,0);battle.launch();
 for(let i=0;i<171;i++)battle.step(1/60);save();mainMenu()`);
 if(release!=='319')r(`Seasons.select(prefs,2);Seasons.progress(prefs,'waves',23);Seasons.claim(prefs,1);
 let planProbe=Trials.plan(5,1,87);start(planProbe.level,null,0,false,planProbe);
 battle.launch();for(let i=0;i<121;i++)battle.step(1/60);save()`);
 r('write("options",prefs)');
 const expr='JSON.stringify([prefs.stars[0],prefs.xp.slice(0,8),prefs.active,prefs.profile.gear,prefs.profile.worn,prefs.kingdom.levels,prefs.kingdom.stock,prefs.kingdom.research,prefs.kingdom.tech,prefs.kingdom.raid,prefs.skins,saved]'+(release!=='319'?'.concat([prefs.arena.save,prefs.command.seasons,prefs.command.pinned])':'')+')';
 const before=r(expr);
 assert(r('saved.towers[1]&&saved.monsters.length>0'));
 fs.writeFileSync('out/fixture-'+release+'.json',JSON.stringify(store));
 for(let i=0;i<2;i++){
   const next=boot(store);
   assert.equal(next(expr),before);
   assert(next('!skinActive("aurora_heroes")'));
   next('write("options",prefs)');
 }
 const current=boot(store);
 assert(current('resumeGame();battle.step(1/60);state.clock>saved.clock'));
 if(release!=='319')assert(current('start(prefs.arena.save.level,cloneWave(prefs.arena.save));battle.step(1/60);state.trial.id===5&&state.clock>prefs.arena.save.clock'));
 console.log(release+' legacy progress, city defense and active save restored twice, battle resumed');
}
