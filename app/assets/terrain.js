'use strict';
// Static art is painted once per field. The same geometry drives footsteps and rendering.
let boardCache=null;
const smallMaps=new Map();
const soil=[null,
 ['#593b1a','#ad7133','#e5a450','#ffce7e','#ffe79b','#91542d'],
 ['#6b362a','#b75b30','#cb783e','#e89953','#ffcd83','#854222'],
 ['#653b1d','#b0763e','#dca669','#ffda94','#fff3bf','#966440'],
 ['#111c42','#315584','#577598','#849bc0','#c1ccf6','#263967'],
 ['#6f3a5a','#a56875','#c98680','#f0b999','#ffebc4','#9d6277']
];
function terrain(level,mini=false){
  const r=Realms[level];
  if(!r.chapter)return images[r.art];
  if(mini&&smallMaps.has(level))return smallMaps.get(level);
  const redirected=!mini&&state?.level===level&&!!state.broken;
  if(!mini&&boardCache&&boardCache.id===level&&boardCache.redirected===redirected)return boardCache.img;
  const c=document.createElement('canvas'),g=c.getContext('2d');
  c.width=mini?416:1024;c.height=c.width*1.5;
  g.scale(c.width/1024,c.width/1024);
  g.drawImage(images[r.art],0,0,1024,1536);
  let seed=341+level*413;
  const rnd=()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296};
  const roads=redirected?battle.lanes:Lanes[level],colors=soil[r.chapter];
  const network=new Path2D();
  const stones=[],centers=[];
  for(const road of roads){
    for(let d=0;d<road.length;d+=4){
      const a={},b={};road.place(d,a);road.place(d+2,b);
      if(!d)network.moveTo(a.x,a.y);else network.lineTo(a.x,a.y);
      if(d%8===0)centers.push(a);
      if(rnd()<.48){
        const angle=Math.atan2(b.y-a.y,b.x-a.x),side=rnd()<.5?1:-1;
        const radius=(36+rnd()*8)*side;
        const x=a.x-Math.sin(angle)*radius,y=a.y+Math.cos(angle)*radius;
        stones.push({x,y,angle,size:3+rnd()**2*9});
      }
    }
  }
  g.lineJoin=g.lineCap='round';
  function stroke(width,color){g.lineWidth=width;g.strokeStyle=color;g.stroke(network)}
  function oval(x,y,a,b,color,angle=0){
    g.beginPath();g.ellipse(x,y,a,b,angle,0,Math.PI*2);g.fillStyle=color;g.fill();
  }
  g.shadowColor='#210d1c95';g.shadowBlur=15;g.shadowOffsetY=6;
  stroke(86,colors[0]);g.shadowBlur=g.shadowOffsetY=0;g.shadowColor='transparent';
  stroke(82,colors[1]);stroke(73,colors[2]);stroke(60,colors[3]);
  for(const s of stones){
    const {x,y,angle:a,size:k}=s;
    if(centers.some(p=>(p.x-x)**2+(p.y-y)**2<32**2))continue;
    oval(x,y+3,k+1,k*.59+1,colors[0],a);
    oval(x,y,k,k*.63,rnd()>.5?colors[1]:colors[2],a);
    oval(x-1,y-2,k*.8,k*.38,colors[4],a);
    oval(x,y,k*.7,k*.37,colors[3],a);
  }
  for(const a of centers){
    for(let j=0;j<(mini?2:10);j++){
      const radius=33*Math.sqrt(rnd()),angle=rnd()*Math.PI*2,k=1+rnd()*4;
      oval(a.x+radius*Math.cos(angle),a.y+radius*Math.sin(angle),k,k*.63,rnd()>.5?colors[5]+'25':colors[4]+'7a',angle);
    }
  }
  // The gates and keeps are baked into both the tactical preview and the full field.
  for(const [j,lane] of r.roads.entries()){
    const [x,y]=lane[0];g.save();g.translate(x,y-18);
    oval(0,22,82,47,'#140f2990');
    oval(0,0,69,67,'#240f32');
    for(let n=0;n<12;n++){
      g.save();g.rotate(n*Math.PI/6);g.translate(0,-62);
      g.fillStyle='#1d182d';g.fillRect(-16,-11,32,28);
      g.fillStyle='#665068';g.fillRect(-14,-10,28,21);
      g.fillStyle='#ad9394';g.fillRect(-12,-10,24,4);
      g.fillStyle='#a21a42';g.fillRect(-4,1,8,11);g.restore();
    }
    const p=g.createRadialGradient(0,5,4,0,0,56);
    ['#180925','#420737','#a3003d','#ff4d24','#ffd06a'].forEach((col,i)=>p.addColorStop(i/4,col));
    oval(0,0,54,54,p);
    for(const k of [-1,1]){
      g.beginPath();g.moveTo(6*k,1);g.lineTo(32*k,-13);g.lineTo(22*k,6);g.lineTo(10*k,8);g.fillStyle='#ffeca1';g.fill();
    }
    g.restore();
  }
  for(const [x,y] of r.keeps){
    oval(x,y+35,114,42,'#210e2660');
    g.drawImage(images.sprites,...crops[5],x-103,y-168,206,227);
  }
  if(mini){smallMaps.set(level,c);if(smallMaps.size>8)smallMaps.delete(smallMaps.keys().next().value)}
  else boardCache={redirected,id:level,img:c};
  return c;
}
function roadSigns(){
  const s=state,r=battle.realm;
  r.roads.forEach((lane,i)=>{
    const [px,py]=lane[0],x=X(px),y=Y(py)-(r.chapter?8:0);
    glow(x,y,32+6*Math.sin(time*3.7),r.portal+'83');
    if(r.chapter){
      ctx.beginPath();ctx.arc(x,y,20,time*2+i,time*2+i+2.6);
      ctx.strokeStyle='#ffed84';ctx.lineWidth=2;ctx.stroke();
      if(s.phase==='prep'||(s.phase==='fight'&&s.sent<s.queue.length&&battle.laneFor(s.sent)===i)){
        const hue=['#febe57','#55edff','#dc92ff'][i];
        ellipse(x+22,y-20,10,10,'#1c1730',hue,1.5);
        label(num(i+1),x+22,y-20,12,hue,16);
      }
    }
    if(s.phase!=='prep')return;
    const road=battle.lanes[i];
    for(let j=0;j<(r.chapter?15:9);j++){
      const a={},dist=(time*150+j*76)%(r.chapter?1140:684);
      if(dist<60)continue;
      road.place(dist,a);const b={};road.place(dist+14,b);
      ctx.save();ctx.translate(X(a.x),Y(a.y));ctx.rotate(Math.atan2(b.y-a.y,b.x-a.x));
      ctx.globalAlpha=.89*(1-dist/(r.chapter?1140:684));path([[-3,-5],[2,0],[-3,5]],'#784337',4);
      path([[-3,-5],[2,0],[-3,5]],['#fff2a1','#a9fbff','#f2dcff'][i],2.7);ctx.restore();
    }
  });
  if(r.chapter)r.keeps.forEach(([px,py],i)=>{
    const x=X(px),y=Y(py+83),hp=s.castles[i];
    rect(x-34,y-8,68,16,8,'#0d162a','#ffd683',1.25);
    heart(x-23,y,5.5);rect(x-13,y-3,41,6,3,'#462433');
    if(hp>0)rect(x-13,y-3,41*hp/battle.keepLimit(),6,3,hp>battle.keepLimit()*.4?'#62e589':'#ff7162');
  });
}
function weather(zone){
  if(!zone)return;
  ctx.save();
  for(let i=0;i<17;i++){
    const u=time*(.5+(i%6)/10)+i*63;
    const x=(W+((i*177.3+Math.sin(u)*34+time*(zone===2?65:9))%W))%W;
    const y=fieldTop+((i*77.89+time*(13+i%4*7))%ground);
    ctx.globalAlpha=.6+.2*Math.cos(u*2);
    if(zone===4){glow(x,y,7,'#88feffbc');ellipse(x,y,1.3,1.3,'#e1fff9')}
    else if(zone===2)path([[x-12,y],[x,y+1]],'#ffdd94',1.25);
    else if(zone===3){spark(x,y,3,'#fffdb9')}
    else{
      ctx.save();ctx.translate(x,y);ctx.rotate(u);
      ellipse(0,0,3.8,1.5,zone===5?'#ff8baf':'#bfed6f',zone===5?'#ffe9de':'#5f9447',.5);ctx.restore();
    }
  }
  ctx.restore();
}

// Shading is world-space. Fast play advances the sky with the combat clock.
function daylight(r){
  if(!prefs.quality||prefs.calm)return;
  const sun=Tactics.sky(state,r.chapter).dark;
  ctx.save();
  ctx.globalAlpha=.13+.33*sun;
  ctx.fillStyle=grad(fieldTop,dock,[r.chapter===4?'#0c0937':'#101449',sun>.55?'#273664':'#ea8e42','#0a2448']);
  ctx.fillRect(0,fieldTop,W,ground);
  if(prefs.quality===2){
    for(let i=0;i<4;i++){
      const left=(time*8+i*164)%700-150;
      ctx.globalAlpha=.08;
      glow(left,fieldTop+ground*(.16+.2*i),103,'#101233ff');
    }
    ctx.globalAlpha=.07*(1-sun);
    for(let i=0;i<3;i++){
      const x=150+i*54+Math.sin(time*.4)*23;
      path([[x,fieldTop],[x+21,fieldTop],[x-85,dock],[x-159,dock]],grad(fieldTop,dock,['#fffbdc','#fffbdc00']));
    }
  }
  ctx.restore();
}
function storm(){
  if(!prefs.quality||prefs.calm)return;
  const ch=battle.realm.chapter;
  const climate=Tactics.sky(state,ch);
  if(climate.sand){
    ctx.fillStyle='#ffae3c35';ctx.fillRect(0,fieldTop,W,ground);
    for(let i=0;i<42;i++){
      const x=(i*173+time*320)%530-55,y=fieldTop+(i*293%ground);
      path([[x-36,y],[x,y-6]],'#ffdd94ac',1.25);
    }
  }
  if(!climate.rain&&state.level!==2)return;
  const lava=state.level===2;
  for(let i=0;i<26*prefs.quality;i++){
    const x=(W+i*147.32+time*(lava?11:53))%W;
    const y=fieldTop+(ground+(i*43.3+time*(lava?-41:344))%ground)%ground;
    if(lava)glow(x,y,3+i%4,'#ffb341cc');
    else path([[x,y],[x+1.9,y+10]],'#c5ecff60',.85);
  }
  if(!lava&&time%14<.7){
    ctx.save();ctx.globalAlpha=.15*Math.sin(Math.PI*(time%14)/.7);
    ctx.fillStyle='#ceeaff';ctx.fillRect(0,fieldTop,W,ground);ctx.restore();
  }
}
function siege(){
  battle.realm.keeps.forEach(([px,py],i)=>{
    const x=X(px),y=Y(py),hp=state.castles[i],clock=prefs.calm?0:time;
    const ratio=hp/battle.keepLimit();
    if(ratio>=1)return;
    const damage=ratio<=.3?3:ratio<=.65?2:1;
    for(let j=0;j<damage;j++){
      const u=x+[-19,20,0][j],v=y-[14,20,35][j];
      path([[u-5,v-12],[u+2,v-5],[u-3,v-2],[u+4,v+5]],'#291527',2.5);
      if(damage<2)continue;
      glow(u,v,25,'#fe5711bb');
      if(prefs.quality)for(let k=0;k<6;k++){
        const t=(clock*.64+k/6+j*.4)%1;
        ctx.save();ctx.globalAlpha=.52*(1-t);
        ellipse(u+12*t+Math.sin(t*7)*4,v-9-53*t,4+10*t,6+8*t,'#201e2b');ctx.restore();
      }
      const top=v-19-Math.sin(clock*10+j)*4;
      path([[u-7,v],[u-6,v-13],[u-2,v-10],[u+1,top-5],[u+7,v-4],[u,v+3]],'#ff6327');
      path([[u-4,v],[u+1,top+7],[u+4,v]],'#ffed6c');
    }
  });
}
function wake(b,t){
  if(!prefs.quality||prefs.calm||!b.type)return;
  const pts=[];
  for(let i=4;i>=0;i--){
    const q=Math.max(0,t-i*.058);
    pts.push([X(b.x+(b.tx-b.x)*q),Y(b.y+(b.ty-b.y)*q)-42+27*q-(b.type===1?37:5)*Math.sin(Math.PI*q)]);
  }
  path(pts,Towers[b.type].color+'66',6);path(pts,'#fffada99',1.25);
}
function fragments(e,t,x,y){
  const n=e.ice?8:11;
  for(let i=0;i<n;i++){
    const a=TAU*i/n+e.spin,r=(.5+(i%4)*.17)*X(e.r)*Math.sqrt(t);
    const u=x+r*Math.cos(a),v=y+.75*r*Math.sin(a)-Math.sin(Math.PI*t)*17;
    ctx.save();ctx.translate(u,v);ctx.rotate(a+4*t);
    path([[-2,-3],[0,e.ice?-10:-5],[3,0],[-1,4]],e.ice?'#d7ffff':i%2?'#ffbf57':'#7b4024');
    ctx.restore();
  }
}

function defenses(){
  const k=battle.crossing,x=X(k.x),y=Y(k.y);
  if(state.broken){
    const bypass=k.points.map(p=>[X(p.x),Y(p.y)]);
    if(!battle.realm.chapter){
      const c=[['#774827','#d38f4f','#ffc476'],['#6387a7','#a2c2d9','#ecfcff'],['#763d27','#b76134','#ff9745']][state.level];
      path(bypass,c[0],32);path(bypass,c[1],30);path(bypass,c[2],24);
      bypass.forEach(([u,v],i)=>{
        for(let j=0;j<4;j++)ellipse(u+9*Math.sin(i*37+j*3),v+10*Math.cos(i*13+j*151),.8+(i+j)%3,.9,j%2?'#ffffff52':'#7642182e');
      });
    }
    ctx.save();ctx.translate(x,y);ctx.rotate(k.angle);
    ellipse(0,0,22,17,'#30221d','#583927',3);
    for(let i=0;i<5;i++)path([[-16+i*7,-7],[-13+i*7,8]],'#724130',4);
    path([[-9,-9],[9,9]],'#ffba77',3);path([[9,-9],[-9,9]],'#ffba77',3);ctx.restore();
  }else{
    ctx.save();ctx.translate(x,y);ctx.rotate(k.angle-Math.PI/2);
    ellipse(0,0,20,24,'#0e5e70','#bdddcb',2);relicArt(13,0,0,65);ctx.restore();
  }
  for(const t of state.traps){
    ellipse(X(t.x),Y(t.y),16,12,'#07152e9e',t.kind?aqua:gold,2);
    relicArt(t.kind?9:12,X(t.x),Y(t.y)-5,35);
  }
}
function tacticsMenu(){
  buttons.length=0;ctx.fillStyle='#06132cb9';ctx.fillRect(0,0,W,H);
  const y=H/2-231,s=state,a=Tactics.sky(s,battle.realm.chapter);
  panel(17,y,386,462);
  label(tr('تاکتیک میدان','FIELD TACTICS'),210,y+34,22,gold);
  label(a.night?tr('شب  •  قدرت سایه ۲۵٪ بیشتر','Night • Shade +25%'):tr('روز  •  قدرت خورشید ۲۵٪ بیشتر','Day • Sun +25%'),210,y+68,16,aqua);
  label(a.rain?tr('باران  •  قدرت رعد ۳۲٪ بیشتر','Rain • Storm +32%'):a.sand?tr('طوفان شن  •  برد ۱۰٪ کمتر','Sandstorm • Range −10%'):tr('هوای آرام','Clear skies'),210,y+93,15,white);
  [tr('میخ انفجاری','Spike mine'),tr('تله یخ','Frost snare'),tr('تخریب پل','Break bridge')].forEach((title,i)=>{
    const yy=y+119+86*i,cost=[32,44,60][i],used=i===2?state.broken:s.traps.length>=6;
    tile(40,yy,340,74,!used&&s.gold>=cost?['orange','blue','red'][i]:'dark',14);
    relicArt([12,9,13][i],82,yy+35,55);
    label(title,212,yy+20,17,white,183);
    label([tr('آسیب گروهی روی مسیر','Blast a pack'),tr('توقف گروهی روی مسیر','Freeze a group'),tr('مسیر اول طولانی‌تر می‌شود','Detour on the first lane')][i],217,yy+49,13,white,187);
    if(!used){coin(325,yy+34,8);label(num(cost),351,yy+34,15,s.gold<cost?'#ff9383':gold,32)}
    else label(i===2?tr('خراب','Gone'):tr('پر','Full'),339,yy+35,15,aqua,54);
    hit('tool'+i,40,yy,340,77,()=>{
      if(used||s.gold<cost)return Sound.play('deny');
      clearChoice();overlay='';
      if(i===2){if(Tactics.collapse(battle))save()}else aim=i?'snare':'spike';
    });
  });
  button('cancelTools',101,y+395,218,43,tr('بازگشت','Back'),()=>overlay='','dark',16);
}
