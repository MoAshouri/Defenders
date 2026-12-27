'use strict';
// Only campaign saves contain a single wave boundary. Never nest earlier snapshots.
let defeatUntil=0,advice=null;
const cloneWave=value=>JSON.parse(JSON.stringify(value));
function captureWave(s){
  const {rehearsal,...entry}=s;
  s.rehearsal=cloneWave(entry);
}
function canRehearse(s){
  const seed=s.rehearsal;
  return !!seed&&seed.phase==='prep'&&!seed.practice&&!seed.rehearsal&&seed.level===s.level&&
    seed.wave+1===(s.phase==='prep'&&s.practice&&!s.rehearsed?s.wave+1:s.wave)&&Checkpoint.validBattle(seed);
}
function practiceWave(){
  if(!canRehearse(state))return;
  const seed=state.rehearsal,pad=advice?.pad??state.suggestPad;
  start(seed.level,{...cloneWave(seed),practice:true,suggestPad:pad,rehearsal:seed});
}
function breachAdvice(){
  const cause=state.breach,road=battle.lanes[cause?.lane];
  if(!road||!Enemies[cause.type]||battle.realm.goals[cause.lane]!==cause.keep)return null;
  const enemy=cause.type===5?Bosses[battle.bossID()]:Enemies[cause.type];
  const kind=enemy.weak??[1,2,3,0,4][cause.type];
  let pad=-1,score=0;
  if(Towers[kind]){
    const range=battle.stats(kind).range,a={};
    // Favour long bends and multiple passes, preferring empty sites.
    battle.realm.pads.forEach(([x,y],i)=>{
      let covered=0;
      for(let d=0;d<road.length;d+=16){
        road.place(d,a);
        if((a.x-x)**2+(a.y-y)**2<=range**2)covered++;
      }
      const value=covered*(state.rehearsal?.towers[i]||state.towers[i]?1:2);
      if(value>score){score=value;pad=i}
    });
  }
  return {...cause,pad,enemy,kind};
}
function fallOfKeep(){
  const a=advice;if(!a)return;
  const remaining=defeatUntil-time;
  if(remaining<=0)return;
  const [u,v]=battle.realm.keeps[a.keep],x=X(u),y=Y(v);
  zoom(1+.34*Math.sin(remaining/.84*Math.PI));
  pan((210-x)*(camera.z-1),(fieldTop+ground/2-y)*(camera.z-1));
}
function fallFlames(){
  if(!advice||defeatUntil<=time||prefs.calm)return;
  const [x,y]=battle.realm.keeps[advice.keep],d=.84-defeatUntil+time;
  glow(X(x),Y(y)-15,50,'#ff4f20bd');
  for(let i=0;i<10;i++){
    const t=(d*1.7+i*.31)%1,u=X(x)+Math.sin(i*13+t)*23,v=Y(y)-t*55;
    ellipse(u,v,3+t*6,5+t*8,t<.55?i%2?'#ff9c29dd':'#ff5b1aac':'#574d50a8');
  }
}
function breachMap(a,x,y,w,h){
  ctx.save();rounded(x,y,w,h,12);ctx.clip();
  ctx.drawImage(terrain(state.level),x,y,w,h);
  rect(x,y,w,h,0,'#07182b75');
  const road=battle.lanes[a.lane],p={},points=[],project=(u,v)=>[x+u*w/1024,y+v*h/1536];
  for(let d=0;d<road.length;d+=16){road.place(d,p);points.push(project(p.x,p.y))}
  points.push(project(...battle.realm.keeps[a.keep]));
  path(points,'#260914',5);path(points,'#ff815f',2.8);
  laneSymbol(a.lane,...points[0]);keepSymbol(a.keep,...points[points.length-1],10);
  if(a.pad>=0){
    const [u,v]=project(...battle.realm.pads[a.pad]);
    ellipse(u,v,10,10,'#05344e',aqua,2);
    path([[u-5,v],[u+5,v]],white,2);path([[u,v-5],[u,v+5]],white,2);
  }
  ctx.restore();rect(x,y,w,h,12,'','#c59b65',1.5);
}
function defeatPanel(){
  const a=advice,y=H/2-259;
  panel(22,y,376,518);
  label(tr('سقوط دژ','DEFEAT')+'   •   '+tr('موج ','Wave ')+num(state.wave),210,y+38,24,'#ffac87',330);
  label(name(state.secret?Chronicle.zones[battle.realm.chapter][0]:battle.realm.name),210,y+72,17,white,320);
  rect(39,y+98,342,193,13,'#04152e','#375b7a');
  if(a){
    breachMap(a,43,y+102,124,185);
    sprite(foeIcon(a.type),272,y+141,75,74);
    label(name(a.enemy.name),272,y+191,18,gold,197);
    label(tr('مسیر ','Lane ')+num(a.lane+1)+'   •   '+tr('دژ ','Keep ')+num(a.keep+1),272,y+217,15,white,192);
    label(name(a.enemy.tip),272,y+246,13,aqua,195);
    label(a.pad>=0?tr('روی نشان +، برج ','At + try ')+name(Towers[a.kind].name)+tr(' را امتحان کن',''):tr('مسیر قرمز را تقویت کن','Reinforce the red route'),210,y+312,16,aqua,335);
  }else{
    label(tr('موج کامل ','Cleared ')+num(state.cleared)+'   •   '+tr('شکار ','Kills ')+num(state.kills),210,y+195,18,aqua,304);
  }
  button('next',49,y+339,322,48,tr('تلاش دوباره از ابتدا','Retry stage'),retryBattle,'green',18);
  if(canRehearse(state))button('practice',49,y+397,322,47,tr('تمرین همین موج  •  بدون پاداش','Practise wave  •  No rewards'),practiceWave,'blue',16);
  button('stages',49,y+458,155,42,tr('مرحله‌ها','Stages'),select,'dark',16);
  button('home',216,y+458,155,42,tr('خانه','Home'),mainMenu,'dark',16);
}
function practiceResult(){
  const y=H/2-153,failed=state.phase==='lost';
  buttons.length=0;rect(0,0,W,H,0,'#021127cf');panel(29,y,362,306);
  label(failed?tr('موج رد نشد','Keep breached'):tr('موج را رد کردی','Wave cleared'),210,y+43,23,failed?'#ffa287':gold,305);
  label(tr('تمرین موج ','Practice wave ')+num(state.wave)+tr('  •  بدون پاداش','  •  No rewards'),210,y+87,16,aqua,322);
  if(failed&&advice)label(name(advice.enemy.name)+tr('  •  مسیر ','  •  Lane ')+num(advice.lane+1),210,y+116,15,white,310);
  button('practice',58,y+145,304,52,tr('تکرار تمرین','Practise again'),practiceWave,'blue',18);
  button('home',58,y+220,304,48,tr('خروج از تمرین','Leave practice'),mainMenu,'dark',17);
}
