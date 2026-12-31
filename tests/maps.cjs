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
const K=require('../app/assets/mapkit.js'),{makePath,Battle,Bosses,Enemies}=require('../app/assets/world.js');
const climate=require('../app/assets/tactics.js');
assert.equal(K.titles.length,9);
for(let i=0;i<K.titles.length;i++){
  const english=K.template(i,makePath,false);
  assert.equal(english.title,K.titles[i][1]);
  assert.equal(K.validate(english,makePath),null);
  if(i>=6){
    const b=new Battle(0,null,()=>{},english);
    assert.equal(b.realm.keeps.length,i===8?2:1);
    assert.equal(b.realm.waves,[6,8,7][i-6]);
    english.roads[0][0][0]=42;
    assert.notEqual(K.template(i,makePath).roads[0][0][0],42);
  }
  const m=K.template(i,makePath);m.author='آرین 🗺';
  assert.equal(K.validate(m,makePath),null);
  const code=K.pack(m,makePath);
  assert.deepEqual(K.unpack('Defenders\n'+code+'\n',makePath),m);
  for(const text of ['',code.slice(0,-1),code+'e',code.replace('37','38'),'DF37.bad','x'.repeat(25000),code.replace(/\.[a-f0-9]/,'.z')]){
    assert.throws(()=>K.unpack(text,makePath));
  }
}
const m=K.template(2,makePath);
for(const modify of [
  m=>m.v=2,m=>m.title='',m=>m.author='\u202E',m=>m.zone=10,m=>m.castle=0,m=>m.hero=16,m=>m.sky=-1,
  m=>m.coins=1e6,m=>m.life=0,m=>m.roads[0]=[],m=>m.roads[2][0]=[0,0],m=>m.roads[0][1]=m.roads[0][0],
  m=>m.pads=[],m=>m.pads[0]=m.roads[0][0],m=>m.pads.push(m.pads[1]),m=>m.props=[[1,...m.pads[0],1]],
  m=>m.props=[[21,500,500,0]],m=>m.waves[0][0]=15,m=>m.waves[0][2]=4,m=>m.waves[0][3]=[[5,3]],
  m=>m.waves[0][3]=[[81,2]],m=>m.waves[0][3]=[[8,21]],m=>m.waves[0][3]=Array(5).fill([0,20]),
  m=>m.waves=Array(31).fill(m.waves[0]),m=>m.waves[0][1]=49
]){
  const copy=K.copy(m);modify(copy);assert(K.validate(copy,makePath));assert.throws(()=>K.pack(copy,makePath));
  assert.throws(()=>new Battle(0,null,()=>{},copy));
}
assert.equal(Enemies.length,81);assert.equal(Bosses.length,15);
const biggest=K.copy(m);
biggest.waves=Array(30).fill([14,200,3,Array(6).fill([80,13])]);
assert.deepEqual(K.unpack(K.pack(biggest,makePath),makePath),biggest);
for(let k=0;k<81;k++){
  if(k===5)continue;
  const n=K.copy(m),b=k%15,l=k%4;
  n.waves=[[b,50+k,l,[[k,2]]]];n.hero=k%16;n.zone=1+k%9;n.sky=k%8;n.life=11;n.coins=200;
  const game=new Battle(0,null,()=>{},n),s=game.data;
  assert.equal(s.hp,11);assert.equal(s.hero.id,k%16);assert.equal(s.gold,200);
  assert.equal(game.realm.chapter,n.zone);assert.equal(game.keepLimit(),11);
  assert.equal(game.bossID(true),b);assert.deepEqual(game.forecast(),[k,k,5]);
  assert(game.launch());assert.equal(game.bossID(),b);assert.equal(game.laneFor(1),l?l-1:1);
  if(n.sky)assert.equal(climate.sky(s,n.zone).rain,n.sky===3);
  for(let i=0;i<500&&s.phase==='fight';i++)game.step(1/60);
  assert(s.monsters.every(a=>Number.isFinite(a.x+a.y+a.hp)&&a.lane<3));
  const restore=new Battle(s.level,K.copy(s));
  assert.equal(restore.bossID(),b);
  for(let j=0;j<12000&&restore.data.phase==='fight';j++)restore.step(1/60);
  assert(['lost','won'].includes(restore.data.phase));
}
{
  const store={},r=boot(store);
  r('let draft=MapKit.template(0,makePath), k=MapBook.create(draft), guest=MapBook.create(draft,true)');
  assert(r('!MapBook.edit(guest,draft)&&MapBook.get(guest).guest'));
  assert(r('MapBook.star(k)&&MapBook.list(false)[0].star'));
  assert(r('MapBook.remove(guest)&&MapBook.list(true).length===0'));
  const failed=boot(store,'maps.v1');
  assert(failed('!MapBook.create(MapKit.template(0,makePath))&&MapBook.list(false).length===1'));
  r('start(1);tryBuild(0,0);battle.launch();battle.step(.3);mainMenu()');
  const ledger='JSON.stringify([prefs.command,prefs.profile,prefs.stars,prefs.xp,prefs.records,prefs.discovered,prefs.arena,saved])';
  const before=r(ledger);
  r('Workshop.open();window.mapTransfer("import",MapKit.pack(draft,makePath));Workshop.play();tryBuild(0,0);battle.launch();battle.step(.1);save();mainMenu()');
  assert.equal(r(ledger),before);
  const next=boot(store);
  next('let k=MapBook.list(false)[0].id;Workshop.open();window.mapTransfer("import",MapKit.pack(MapBook.get(k).map,makePath));Workshop.play(true)');
  assert(next('state.wave===1&&state.towers[0]&&state.custom&&state.phase==="fight"'));
  next('retryBattle();battle.launch();for(let i=0;i<12000&&state.phase==="fight";i++)battle.step(1/60);mainMenu()');
  assert(next('MapBook.resume(k).wave===1'));
  next('Studio.change(m=>m.waves=[[-1,100,0,[[0,1]]]]);Workshop.play();battle.launch();while(state.phase==="fight")battle.step(1/60);mainMenu()');
  assert(next('MapBook.get(k).best.win&&!MapBook.resume(k)'));
  next('Studio.change(m=>m.life=1);Workshop.play();battle.launch();for(let i=0;i<12000&&state.phase==="fight";i++)battle.step(1/60);mainMenu()');
  assert(next('!MapBook.get(k).best.win&&!MapBook.resume(k)'));
  assert.equal(next('JSON.stringify(saved)'),r('JSON.stringify(saved)'));
  assert.equal(next('JSON.stringify(prefs.records)'),r('JSON.stringify(prefs.records)'));
}
console.log('Map Forge • validated nine templates, messages, rejection cases, 80 troops, 15 bosses, reload, quota failure and campaign isolation');
