'use strict';
const assert=require('node:assert/strict'),T=require('../app/assets/modes.js');
const {Battle,Bosses}=require('../app/assets/world.js');
function run(id,options={}){
  const t=Object.assign(T.plan(id,20600,4172),options);
  const b=new Battle(t.level);T.apply(b.data,t);return b;
}
const rogue=run(0),s=rogue.data;
rogue.launch();s.sent=s.queue.length;rogue.step(1/60);
assert.equal(s.phase,'gift');assert.equal(new Set(s.trial.options).size,3);
assert(T.take(s,0));assert(!T.take(s,1));assert.equal(s.phase,'prep');
