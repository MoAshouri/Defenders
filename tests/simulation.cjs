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

const {Lanes}=require('../app/assets/world.js');
const layouts=new Set();
assert.equal(Realms.length,100);
for(let l=3;l<Realms.length;l++){
  const r=Realms[l];
  assert([2,3].includes(r.roads.length));
  assert([1,2].includes(r.keeps.length));
  assert(!layouts.has(JSON.stringify(r.roads)));
  layouts.add(JSON.stringify(r.roads));
  const game=new Battle(l),s=game.data;
  for(let k=0;k<r.roads.length;k++){
    const lane=Lanes[l][k],target=r.goals[k],unit={};
    lane.place(lane.length,unit);
    assert.deepEqual([unit.x,unit.y],r.keeps[target]);
    for(let d=0;d<lane.length;d+=8){
      lane.place(d,unit);assert(unit.x>0&&unit.x<1024&&unit.y>0&&unit.y<1536);
      for(const [x,y] of r.pads)assert(Math.hypot(unit.x-x,unit.y-y)>85);
    }
    const test=new Battle(l);test.launch();
    const m=test.spawn(1,k);m.dist=lane.length-.1;test.step(.05);
    assert.equal(test.data.castles[target],19);
    if(r.keeps.length===2)assert.equal(test.data.castles[1-target],20);
    const boss=test.spawn(5,k);boss.dist=lane.length-.1;test.step(.05);
    assert.equal(test.data.phase,'lost');
  }
  game.launch();
  const used=new Set();
  for(let t=0;t<270;t++){game.step(1/40);for(const m of s.monsters)used.add(m.lane)}
  assert.equal(used.size,r.roads.length);
  const resumed=new Battle(l,JSON.parse(JSON.stringify(s)));
  for(let t=0;t<90;t++){resumed.step(1/40);game.step(1/40)}
  assert.deepEqual(s,resumed.data);
  const tries=[[3,1,2,4,0],[4,2,1,3,0],[1,3,4,0,2],[0,2,1,3,4],[1,1,1]];
  let win=false;
  for(const plan of tries){
    for(const perk of [0,1]){
      const b=new Battle(l),st=b.data;
      while(st.phase==='prep'&&st.wave<r.waves){
        for(let j=0;j<st.towers.length*3;j++){
          const slot=Math.floor(j/9)*3+j%3;
          if(slot>=st.towers.length)continue;
          if(!st.towers[slot])b.build(slot,plan[slot%plan.length]);else b.upgrade(slot);
        }
        b.launch();
        for(let t=0;st.phase==='fight'&&t<6000;t++){
          b.step(1/60);
          const boss=st.monsters.find(m=>m.type===5),a=boss||st.monsters[0];
          if(a&&(st.monsters.length>=4||boss)&&a.dist>350){
            if(!st.spells[1])b.spell(1,a.x,a.y);
            if(a.dist>800&&!st.spells[0])b.spell(0);
          }
        }
        if(st.phase==='gift')b.choose(perk);
      }
      if(st.phase==='won'){win=true;console.log(r.name[1],st.castles,plan,perk);break}
    }
    if(win)break;
  }
  assert(win,r.name[1]);
}
