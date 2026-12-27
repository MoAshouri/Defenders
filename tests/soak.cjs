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
let out=[];
for(let rate of [1,4]){
 const r=boot();
 const info=r(`prefs.quality=0;prefs.fps=30;prefs.fx=false;prefs.music=false;
 let fights=0,steps=0,stops=0,records=0;
 function beginSoak(){
   start(99);speed=${rate};state.gold=2000;
   state.wave=battle.realm.waves-1;state.rewardWave=state.cleared=state.wave;
   [3,1,2,4,5,8,12,16,11,6].forEach((k,i)=>{if(i<state.towers.length)battle.build(i,k)});
   battle.launch();fights++;
 }
 beginSoak();
 for(let f=0;f<1200*30;f++){
   time+=1/30;
   if(f===18000){window.backgroundGame();window.foregroundGame();prefs.calm=true;overlay='';stops++}
   if(state.phase!=='fight'){records+=Volley.log().length;beginSoak()}
   for(let j=0;j<2*speed&&state.phase==='fight';j++){battle.step(1/60);steps++}
   if(f%120===0)save();
   let kept=0;
   for(const e of fx)if((e.age+=1/30)<e.life)fx[kept++]=e;
   fx.length=kept;
 }
 ({speed,fights,steps,simulatedSeconds:steps/60,virtualDisplaySeconds:1200,backgrounds:stops,ring:Volley.log().length,calm:prefs.calm})`);
 assert(info.ring<=256&&info.calm&&info.fights>1);out.push(info)
}
console.log(JSON.stringify({framesRendered:false,notes:'Fixed-step synthetic simulation. No device FPS, RAM or temperature measurements.',out},null,2));
