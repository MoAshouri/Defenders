'use strict';
// The same rules run under Node and in WebView. Only plain data goes into a save.
const Champions=(()=>{
  const roster=[
    [['کماندار','Ranger'],'#93ea80',310,.54,1,['تیر دوتایی، تیر زهرآگین، ضربهٔ بحرانی','Twin arrows, venom, critical hits'],['باران تیر','Arrow rain']],
    [['شوالیه','Paladin'],'#ffe080',162,.83,1.8,['ضربهٔ سپر، دفاع سنگین، شمشیر گردان','Shield bash, heavy guard, cleave'],['ترمیم دژها','Mend all keeps']],
    [['آتش‌افروز','Pyromancer'],'#ff8752',255,.89,1.32,['آتش ماندگار، انفجار، شعلهٔ جهنده','Burn, blast, spreading flame'],['حلقهٔ آتش','Firestorm']],
    [['ملکه یخ','Frost Queen'],'#84eeff',264,.81,1.12,['کندی، انجماد، شکستن یخ','Chill, freeze, shatter'],['زمستان ابدی','Deep winter']],
    [['احضارگر','Necromancer'],'#c29bff',271,.96,1.4,['نفرین، مکیدن جان، احضار اسکلت','Hex, drain, raise a skeleton'],['لشکر مردگان','Army of bones']],
    [['اژدهاسوار','Dragon Rider'],'#ffa568',303,1.13,1.62,['نفس آتشین، حمله هوایی، پس‌زنی','Fire breath, flyby, knockback'],['هجوم اژدها','Dragon flight']],
    [['سایه‌رو','Assassin'],'#ff709a',207,.68,1.3,['شکار قوی‌ترین، زهر، ضربهٔ نهایی','Hunt strongest, poison, execute'],['خنجر شب','Night blade']],
    [['فرمانروای رعد','Storm Lord'],'#74befa',250,.92,1.5,['زنجیره، شوک، شکستن سپر','Chain, shock, break shields'],['صاعقهٔ آسمانی','Thunderclap']]
  ];
  const rank=xp=>Math.min(30,1+Math.floor(Math.max(0,xp)/100));
  const dist=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y);
  function init(s){
    const h=s.hero||{};
    s.hero={id:0,xp:0,life:0,cool:0,cd:0,energy:0,shots:0,flash:0,bones:0,fallen:0,
      health:100,max:100,move:0,...h};
  }
  function stats(s){
    const h=s.hero,def=roster[h.id],lv=rank(h.xp);
    const m=h.bonus||{range:1,power:1,hp:1,speed:1,recharge:1,ult:1};
    return {range:def[2]*m.range,delay:def[3],power:m.power*(23+s.wave*3.4)*def[4]*(1+.023*(lv-1)),
      hp:Math.round((100+lv*3+(h.id===1?80:0))*m.hp),speed:410*m.speed,recharge:m.recharge,ult:m.ult};
  }
  function command(b,x,y){
    const s=b.data,h=s.hero;
    if(s.phase!=='fight'||!Number.isFinite(x+y)||x<0||x>1024||y<0||y>1536)return false;
    if(h.life>0){
      if(h.move>0)return false;
      h.tx=x;h.ty=y;h.move=.6;return true;
    }
    if(h.cool>0)return false;
    const st=stats(s);
    Object.assign(h,{x,y,tx:x,ty:y,life:18,cool:24,health:st.hp,max:st.hp,cd:0,move:.55,shots:0,fallen:0,stride:0,facing:1,hurt:0,ultimatePose:0,preparing:false,flash:0});
    b.emit('deploy',x,y,h.id);return true;
  }
  function burn(m,p){m.fire=Math.max(m.fire,p*.56);m.burn=2.4}
  function stun(m,d){m.frozen=Math.max(m.frozen,m.type===5?d*.35:d)}
  function attack(b,h,targets,st){
    const m=targets[0],k=h.id,p=st.power;
    h.shots++;h.facing=m.x<h.x?-1:1;h.flash=.22;h.cd=st.delay;
    const hit=(n,f=1)=>{b.emit('heroHit',h.x,h.y,n.x,n.y,k);b.damage(n,p*f,18)};
    const near=targets.slice(1).filter(n=>dist(n,m)<145);
    if(k===0){
      hit(m,h.shots%4?1:2.2);if(targets[1])hit(targets[1],.54);
      if(h.shots%3===0){m.venom=3;m.toxin=p*.37}
    }else if(k===1){
      hit(m);if(h.shots%2===0)stun(m,.43);
      for(const n of near)hit(n,.68);
    }else if(k===2){
      burn(m,p);hit(m);for(const n of near){hit(n,.46);if(h.shots%3===0)burn(n,p)}
    }else if(k===3){
      hit(m,m.frozen>0||m.slow>0?1.66:1);m.slow=1.5;m.chill=.48;
      if(h.shots%3===0)for(const n of [m,...near])stun(n,.78);
    }else if(k===4){
      m.curse=2.5;m.fragile=.27;hit(m);h.health=Math.min(h.max,h.health+5);
      if(h.shots%3===0)h.bones=Math.min(3,h.bones+1);
      for(let j=0;j<h.bones;j++)hit(targets[(j+1)%targets.length],.37);
    }else if(k===5){
      for(const n of [m,...near]){burn(n,p);hit(n,n===m?1:.64);
        if(h.shots%3===0&&n.type!==5)n.dist=Math.max(0,n.dist-62)}
    }else if(k===6){
      m.venom=3;m.toxin=p*.27;hit(m,m.hp<m.max*.28?3.4:1.13);
    }else{
      targets.slice(0,4).forEach((n,j)=>{n.guard=0;hit(n,.83**j);if(h.shots%3===0)stun(n,.36)});
    }
  }
  function ultimate(b){
    const s=b.data,h=s.hero,k=h.id,st=stats(s),p=st.power*st.ult;
    const foes=s.monsters.filter(n=>n.hp>0).sort((a,b)=>b.hp-a.hp);
    if(s.phase!=='fight'||h.energy<100||h.life<=0||!foes.length)return false;
    h.energy=0;h.ultimatePose=.42;h.facing=foes[0].x<h.x?-1:1;
    if(k===1){s.castles=s.castles.map(v=>Math.min(b.keepLimit(),v+3));s.hp=Math.min(...s.castles);h.health=h.max}
    if(k===4)h.bones=5;
    for(const [i,n] of foes.entries()){
      if(k===2)burn(n,p*3);
      if(k===3)stun(n,4.5);
      if(k===5&&n.type!==5)n.dist=Math.max(0,n.dist-185);
      if(k===7){stun(n,1.3);n.guard=0}
      if(k===6&&i>0)continue;
      b.damage(n,p*[4.9,1.4,2.7,1.7,2.8,3,11,3.8][k],18);
      b.emit('heroHit',h.x,h.y,n.x,n.y,k);
    }
    b.emit('ultimate',h.x,h.y,k);return true;
  }
  function tick(b,dt){
    const s=b.data,h=s.hero;
    h.cool=Math.max(0,h.cool-dt);h.fallen=Math.max(0,h.fallen-dt);
    if(h.life<=0)return;
    const st=stats(s);
    h.ultimatePose=Math.max(0,(h.ultimatePose||0)-dt);h.hurt=Math.max(0,(h.hurt||0)-dt);
    h.move-=dt;h.life-=dt;h.flash-=dt;h.cd-=dt;
    h.energy=Math.min(100,h.energy+dt*7.5*st.recharge);
    if(Number.isFinite(h.tx)){
      const d=Math.hypot(h.tx-h.x,h.ty-h.y),r=Math.min(1,st.speed*dt/(d||1));
      h.stride=(h.stride||0)+d*r;
      if(Math.abs(h.tx-h.x)>3)h.facing=h.tx>h.x?1:-1;
      h.x+=(h.tx-h.x)*r;h.y+=(h.ty-h.y)*r;
    }
    h.preparing=false;const units=[];
    for(const m of s.monsters)if(m.hp>0){
      const d=dist(h,m);if(d>st.range)continue;
      if(d<80&&h.hurt<=0)h.hurt=.48;
      if(h.cd<.16)h.preparing=true;
      if(d<80)h.health-=dt*(m.type===5?30:8)*(h.id===1?.44:h.id===5?.5:1);
      if(h.cd<=0)units.push(m);
    }
    if(h.health<=0||h.life<=0){
      h.life=0;h.fallen=.78;h.bones=0;h.cool=h.health<=0?9:6;b.emit('retreat',h.x,h.y,h.id);return;
    }
    if(units.length){
      units.sort((u,v)=>h.id===6?v.hp-u.hp:b.lanes[u.lane].length-u.dist-b.lanes[v.lane].length+v.dist);
      attack(b,h,units,st);
    }
  }
  return {roster,init,rank,stats,command,tick,ultimate};
})();
if(typeof module!=='undefined')module.exports=Champions;
