'use strict';
const assert = require('node:assert/strict');
const {Battle,Realms,Paths,Towers,Enemies,wavePlan} = require('../app/assets/world.js');

function simulate(l,plan,spells=true,gift=0,slots=null) {
  let b=new Battle(l),s=b.data,log=[],cost=0;
  const spots=slots||[[2,3,4,6,5,7,9,8,10,0,1,11,12],[1,0,2,4,7,8,5,3,10,9,11,6,12],[2,5,4,6,1,3,8,7,9,11,0,10,12]][l];
  for(let w=1;w<=b.realm.waves;w++){
    let run=true;
    while(run){
      run=false;
      for(let j=0;j<39;j++){
        let i=(j<4?j:j<12?(j+4)%4:j<21?4+(j-12)%3:7+(j-21)%6),slot=spots[i];
        if(!s.towers[slot]?b.build(slot,plan[i%plan.length]):b.upgrade(slot)){run=true;break}
      }
    }
    b.launch();let ticks=0,max=0;
    while(s.phase==='fight'&&ticks<20000){
      b.step(1/30);ticks++;
      for(const m of s.monsters)max=Math.max(max,m.dist/b.path.length);
      if(spells&&s.monsters.length>2){
        const m=s.monsters.find(n=>n.type===5)||s.monsters[1];
        if(m.dist>500)b.spell(1,m.x,m.y);
        if(m.dist>850)b.spell(0);
      }
    }
    if(s.phase==='gift')b.choose(gift);
    log.push([s.wave,s.hp,s.gold,s.towers.filter(Boolean).length,Math.round(max*100),Math.round(ticks/30)]);
    if(s.phase==='lost')break;
  }
  return log;
}

for(let l=0;l<3;l++){
  const path=Paths[l];
  assert(path.length>3300);
  for(let d=0;d<=path.length;d+=5){
    const unit={};path.place(d,unit);
    assert(unit.x>0&&unit.x<1024&&unit.y>0&&unit.y<1536);
    for(const [x,y] of Realms[l].pads)assert(Math.hypot(x-unit.x,y-unit.y)>64);
  }
  const s=simulate(l,[3,1,2,4,0],true);
  assert.equal(s.length,Realms[l].waves);
  assert(s[s.length-1][1]>0);
  assert(wavePlan(l,Realms[l].waves).includes(5));
  const b=new Battle(l);
  assert(b.build(0,0));
  assert(!b.build(0,2));
  assert(b.upgrade(0));assert(b.upgrade(0));assert(!b.upgrade(0));
  const refund=Math.floor(b.data.towers[0].paid*.75),before=b.data.gold;
  b.sell(0);assert.equal(b.data.gold,before+refund);
  assert(b.launch());assert(!b.launch());
  for(let i=0;i<250;i++)b.step(1/60);
  assert(b.spell(0));assert(!b.spell(0));
  const copy=new Battle(l,JSON.parse(JSON.stringify(b.data)));
  for(let i=0;i<5000;i++){b.step(1/60);copy.step(1/60)}
  assert.deepEqual(copy.data,b.data);
  for(let w=0;w<5&&b.data.hp>0;w++){
    if(b.data.phase==='gift')b.choose(0);
    b.launch();
    for(let i=0;i<6000;i++)b.step(1/60);
  }
  assert.equal(b.data.phase,'lost');
  console.log(Realms[l].name[1],s.length,'waves, winning strategy, empty field loss and save roundtrip passed');
}
