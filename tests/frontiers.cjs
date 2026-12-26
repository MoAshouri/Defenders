'use strict';
const {Battle,Lanes,Realms,Bosses,Enemies,Towers,Chapters,Fusions,Arts,bossOf,wavePlan}=require('../app/assets/world.js');
const assert=require('node:assert/strict');
const fs=require('node:fs');
const chronicle=require('../app/assets/chronicle.js');
const snapshot=o=>JSON.parse(JSON.stringify(o));
const total=Realms.reduce((n,r)=>n+r.waves,0);
assert.deepEqual([Realms.length,total,Chapters.length,Bosses.length,Enemies.length-1,Towers.length,Arts.length,Fusions.length],
  [100,1249,10,15,80,18,54,27]);
assert.equal(new Set(Fusions.map(([a,b])=>[a,b].sort().join('-'))).size,27);
assert.equal(new Set(Realms.map(r=>r.name[1])).size,100);
const html=fs.readFileSync('app/assets/index.html','utf8');
const wrapper=fs.readFileSync('app/MainActivity.java','utf8');
const access=new RegExp('^'+JSON.parse(wrapper.match(/path\.matches\(("[^"]+")\)/)[1])+'$');
const files=[...html.matchAll(/src="([^"]+)"/g)].map(m=>m[1]);
for(const file of [...files,...fs.readdirSync('app/assets').filter(k=>k.endsWith('.ogg'))]){
  assert(access.test(file),file+' is blocked');assert(fs.statSync('app/assets/'+file).size>200);
}
const allBosses=new Set();
for(const [i,r] of Realms.entries()){
  const id=Bosses.indexOf(bossOf(i));allBosses.add(id);
  assert(r.pads.length>=9&&r.keeps.length>=1&&r.keeps.length<=2);
  for(const k of wavePlan(i,r.waves))assert(Enemies[k]);
  if(i<23)continue;
  const a=new Battle(i),s=a.data;
  assert(a.launch());
  a.build(0,12);const m=a.spawn(5);a.skill(m);
  assert(m.timer>0&&m.action>0);
  const restored=new Battle(i,snapshot(s));
  for(let n=0;n<380;n++){a.step(1/60);restored.step(1/60)}
  assert.deepEqual(s,restored.data);
  assert(s.monsters.every(m=>Number.isFinite(m.hp+m.x+m.y)));
}
assert.equal(allBosses.size,15);
const p={stars:Array(100).fill(0),ratings:Array.from({length:3},()=>Array(23).fill(0)),
 portals:Array.from({length:3},()=>Array(6).fill(0)),discovered:Array(23).fill(false)};
p.ratings[2][22]=3;chronicle.init(p);
assert.equal(p.ratings[2][22],3);
chronicle.victory(p,{level:99,difficulty:2},9,3);
assert.equal(p.ratings[2][99],3);
assert.equal(p.discovered.length,100);
console.log('100 stages and 1249 waves. All bosses reachable, WebView assets allowed, stage records migrated.');
