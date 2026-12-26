'use strict';
// Compare deterministic strategies with the real economy. No hero, spells or equipment.
const {campaign,candidates}=require('./balance.cjs');
const {Realms}=require('../app/assets/world.js');
const assert=require('node:assert/strict');
const won=[];
for(const [i,r] of Realms.entries()){
  if(i<Number(process.env.START||0)||i>=Number(process.env.END||Realms.length))continue;
  const plans=[18,23,24,25];
  const result=plans.map(idx=>campaign(i,candidates[idx],0));
  for(const row of result)assert(row.every(Number.isFinite));
  won.push(result.map(r=>r[0]));
  console.log(i+1,result.map(r=>r[0]?r[3]:'w'+r[2]).join(' '));
}
console.log('wins',won[0].map((_,i)=>won.filter(v=>v[i]).length),'of',won.length);
