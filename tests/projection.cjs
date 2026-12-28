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
const r=boot();
const report=r(`(()=>{
  const counts={screens:0,touches:0,entries:0,poses:0,towerTips:0};
  const check=(ok,msg)=>{if(!ok)throw Error(msg)};
  for(const height of [580,640,800,864]){
    innerHeight=height;resize();
    for(let i=0;i<100;i++){
      start(i);counts.screens++;
      check(Math.abs((X(1024)-X(0))/(Y(1536)-Y(0))-2/3)<1e-8,'Scale '+i);
      for(const [x,y] of [...Realms[i].roads.map(road=>road[0]),...Realms[i].keeps]){
        check(X(x)>0&&X(x)<W&&Y(y)>fieldTop&&Y(y)<dock,'Gate '+i);counts.entries++;
      }
      for(const z of [1,1.4,2]){
        zoom(z);
        Realms[i].pads.forEach(([x,y],id)=>{
          const mid=fieldTop+ground/2;
          pan(-camera.x+(210-X(x))*(z-1),-camera.y+(mid-Y(y))*(z-1));
          const a=210+(X(x)-210)*z+camera.x,b=mid+(Y(y)-mid)*z+camera.y;
          const [u,v]=unproject(a,b);
          check(a>=0&&a<=420&&b>=fieldTop&&b<=dock,'Visible '+i);
          check(Math.abs(worldX(u)-x)<1e-6&&Math.abs(worldY(v)-y)<1e-6,'Inverse '+i);
          check(closest(u,v)===id,'Pad '+i+' '+id);
          counts.touches++;
        });
      }
    }
  }
  for(let k=0;k<18;k++)for(const lv of [1,2,3])for(let b=0;b<=(lv===3?3:0);b++){
    const a=Bastion.anchor(k,lv,undefined,b);
    check(Math.abs(a.launchX)<a.width/2&&a.launchY<0&&a.launchY>-a.width,'Tip '+k);counts.towerTips++;
  }
  const ids=new Set();
  for(let k=41;k<=80;k++)ids.add(foeIcon(k));
  for(let k=6;k<15;k++)ids.add(Bosses[k].icon);
  check(ids.size===49,'Shared body');
  for(const id of ids)check(Motion.types.has(id),'No movement for '+id);
  const m={type:41,id:1,dist:120,frozen:0,hit:0};
  const phase=Motion.foe(m);m.frozen=1;state.clock+=1;
  check(Motion.foe(m)===phase,'Freeze lost');
  for(const rate of [1,2,4]){
    speed=rate;
    for(const calm of [false,true]){
      prefs.calm=calm;
      check(castCue({cast:0,timer:1.25*rate-1.25})===1.25,'No advance warning');
      counts.poses++;
    }
  }
  return counts;
})()`);
assert.equal(report.screens,400);
console.log('Projection, contact, roster and warning checks',JSON.stringify(report));
