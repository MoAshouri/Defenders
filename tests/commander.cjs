'use strict';
const C=require('../app/assets/commander.js'),assert=require('node:assert/strict');
const p={stars:[3],profile:{xp:600,dust:0,boxes:0,quests:[]}};
const c=C.init(p);assert.equal(C.level(p),5);
assert(C.claimLevels(p));assert.equal(p.profile.boxes,1);assert(!C.claimLevels(p));
p.profile.xp=99999;assert.equal(C.level(p),100);
C.log(p,{trial:{id:9}},'kill',5);assert(!c.stats.kills);
C.log(p,{},'kill',5);assert.equal(c.stats.bosses,1);
