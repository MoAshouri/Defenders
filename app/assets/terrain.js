'use strict';
// Static art is painted once per field. The same geometry drives footsteps and rendering.
let boardCache=null;
const smallMaps=new Map();
const soil=[null,
 ['#593b1a','#ad7133','#e5a450','#ffce7e','#ffe79b','#91542d'],
 ['#6b362a','#b75b30','#cb783e','#ffb662','#ffde89','#854222'],
 ['#653b1d','#b0763e','#dca669','#ffda94','#fff3bf','#966440'],
 ['#111c42','#315584','#577598','#849bc0','#c1ccf6','#263967'],
 ['#6f3a5a','#a56875','#c98680','#f0b999','#ffebc4','#9d6277'],
 ['#394383','#587494','#92c5de','#c5ecff','#ffffff','#5b7792'],
 ['#381e29','#864127','#bc6033','#f69b4c','#ffe499','#742e25']
];
function paintTerrain(level){
  const sheet=terrain(level),x=X(0),y=Y(0)-fieldTop,w=lengthOnField(1024),h=lengthOnField(1536);
  const width=Math.ceil(W*Math.min(pixel,2.5)),height=Math.ceil(ground*Math.min(pixel,2.5));
  // Zoom reads the full source, normal view reuses one already composited surface.
  const direct=camera.z>1.001;
  const previous=boardCache.frame;
  if(!direct&&previous?.width===width&&previous.height===height){
    ctx.drawImage(previous,0,fieldTop,W,ground);return;
  }
  const frame=direct?null:document.createElement('canvas');
  if(frame){frame.width=width;frame.height=height}
  const g=direct?ctx:frame.getContext('2d',{alpha:false});
  g.save();
  if(direct)g.translate(0,fieldTop);else g.scale(width/W,height/ground);
  if(x>.01||y>.01){
    const base=images[Realms[level].chapter?Realms[level].art:['jade','night','caldera'][level]]||images[Realms[level].art];
    const z=Math.max(W/base.width,ground/base.height),dx=(W-base.width*z)/2;
    g.drawImage(base,dx,(ground-base.height*z)/2,base.width*z,base.height*z);
    g.fillStyle='#0a163357';g.fillRect(0,0,W,ground);
    g.fillStyle='#0611207d';g.fillRect(x-1,y-1,w+2,h+2);
  }
  g.drawImage(sheet,x,y,w,h);g.restore();
  if(frame){boardCache.frame=frame;ctx.drawImage(frame,0,fieldTop,W,ground)}
}
function terrain(level,mini=false){
  const custom=!mini&&state?.custom;
  const r=custom?battle.realm:Realms[level];
  if(mini&&smallMaps.has(level))return smallMaps.get(level);
  const redirected=!mini&&state?.level===level&&!!state.broken;
  if(!mini&&boardCache&&boardCache.id===level&&boardCache.redirected===redirected)return boardCache.img;
  const c=document.createElement('canvas'),g=c.getContext('2d');
  c.width=mini?416:1024;c.height=c.width*1.5;
  g.scale(c.width/1024,c.width/1024);
  g.drawImage(images[r.art],0,0,1024,1536);
  // Chapter-specific paintings already contain atmospheric details at the perimeter.
  let seed=341+level*413;
  const rnd=()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296};
  const roads=custom||redirected?battle.lanes:Lanes[level],zone=r.chapter>=6?[7,2,6,4][r.chapter-6]:r.chapter||[1,6,7][level];
  const colors=soil[zone];
  const [deep,leaf,light,bloom]=[
    [],['#304d0e','#649629','#bcdb49','#fff1ad'],['#7c3a19','#a75e21','#ffbd56','#ffe39c'],
    ['#1a6761','#53a75b','#b8e965','#fe7884'],['#291454','#5453a3','#998ce6','#65fcff'],
    ['#813963','#d96b94','#ffaac1','#fff7db'],['#475c92','#70bccd','#d5faff','#fffaff'],
    ['#321e30','#682a20','#da5326','#ffce46']
  ][zone];
  let network=new Path2D(),centers=[],occupied=new Set();
  const cell=(x,y)=>(x>>4)+128*(y>>4);
  // Mark the swept path once. Foliage never crosses the inside of a junction.
  for(const road of roads){
    for(let d=0;d<road.length;d+=8){
      const a={},b={};road.place(d,a);road.place(d+5,b);
      if(!d)network.moveTo(a.x,a.y);else network.lineTo(a.x,a.y);
      a.angle=Math.atan2(b.y-a.y,b.x-a.x);
      centers.push(a);
      const k=cell(a.x,a.y);
      for(let j=-2;j<=2;j++)for(let i=-2;i<=2;i++)if(i*i+j*j<=5)occupied.add(k+i+j*128);
    }
  }
  g.lineJoin=g.lineCap='round';
  function stroke(width,color){g.lineWidth=width;g.strokeStyle=color;g.stroke(network)}
  function oval(x,y,a,b,color,angle=0){
    g.beginPath();g.ellipse(x,y,a,b,angle,0,Math.PI*2);g.fillStyle=color;g.fill();
  }
  function poly(color,pts){
    g.beginPath();g.moveTo(pts[0],pts[1]);
    for(let j=2;j<pts.length;j+=2)g.lineTo(pts[j],pts[j+1]);
    g.closePath();g.fillStyle=color;g.fill();
  }
  function cluster(x,y,k){
    oval(x+3,y+1,k*1.35,k*.5,'#1c102569');
    const mineral=zone===2||zone===6||zone===7;
    for(let i=0;i<5;i++){
      const ux=x+(i-2)*k*.26,tx=ux+(i-2)*k*(.35+rnd()*.23),ty=y-(.48+rnd())*k;
      const col=i%2?leaf:light;
      poly(deep,[ux-k*.32,y,tx,ty,ux+k*.34,y+2]);
      poly(col,[ux-k*.25,y-1,tx,ty,ux,y-1]);
      if(!mineral)oval(tx,ty,k*.5,k*.24,col,Math.atan2(ty-y,tx-ux));
      if(rnd()<.33)oval(tx-1,ty-1,k*.22,k*.16,bloom);
    }
  }
  if(r.chapter){
    // Wide, translucent shoulders keep the terrain visible through the verge.
    g.save();g.translate(3,5);stroke(105,'#19082619');stroke(94,'#240f233d');g.restore();
    stroke(93,deep+'55');stroke(86,colors[0]+'bf');stroke(82,colors[1]);stroke(76,colors[2]);
    stroke(68,colors[3]+'97');stroke(52,colors[3]+'a4');stroke(27,colors[4]+'26');
  }else if(redirected){
    network=new Path2D();
    battle.crossing.points.forEach(({x,y},i)=>i?network.lineTo(x,y):network.moveTo(x,y));
    const dirt=level===1?['#6f493e','#ae7153','#c68a5e','#dda476']:colors;
    stroke(81,dirt[0]+'9e');stroke(77,dirt[1]);stroke(70,dirt[2]);stroke(61,dirt[3]);
    for(const a of battle.crossing.points){
      for(let j=0;j<11;j++){
        const d=34*Math.sqrt(rnd()),t=rnd()*Math.PI*2;
        oval(a.x+d*Math.cos(t),a.y+d*Math.sin(t),2+rnd()*6,1+rnd()*2,j%2?'#ffffff49':'#7a39162b',rnd()*3);
      }
    }
  }
  for(const a of centers){
    const t=a.angle,s=Math.sin(t),c=Math.cos(t);
    const density=r.chapter||redirected?1:.4;
    if(rnd()<density){
      // Soft worn grooves in the direction of travel, interspersed with grit.
      for(let n=0;n<(mini?2:5);n++){
        const d=(rnd()-.5)*68,k=rnd();
        oval(a.x-s*d,a.y+c*d,2+k*k*16,.65+rnd()*2.2,rnd()>.43?colors[5]+'25':colors[4]+'58',t+.26*(rnd()-.5));
      }
    }
    if(!r.chapter&&!redirected&&rnd()<.63)continue;
    for(const dir of [-1,1]){
      const d=(39+rnd()*10)*dir,x=a.x-s*d,y=a.y+c*d;
      if(occupied.has(cell(x,y)))continue;
      const k=2+rnd()**2*7;
      if(r.chapter){
        oval(x,y,6+rnd()*17,3+rnd()*6,rnd()<.5?leaf+'65':colors[2]+'75',t);
        if(rnd()<.52)oval(x+s*dir*5,y-c*dir*5,10,3,colors[4]+'40',t);
      }
      if(rnd()<.35){
        oval(x+1,y+2,k+1,k*.68,colors[0]+'af',t);
        oval(x,y,k,k*.62,colors[1],t);
        oval(x-1,y-1,k*.83,k*.47,colors[3],t);
        oval(x-1,y-2,k*.6,k*.22,colors[4],t);
      }
      if(rnd()<.29)cluster(x-s*dir*6,y+c*dir*6,k+3);
      if(!mini&&rnd()<.08){
        const bx=x-s*dir*23,by=y+c*dir*23;
        if(!occupied.has(cell(bx,by)))cluster(bx,by,k+8);
      }
    }
  }
  for(const [x,y] of r.pads){
    oval(x+5,y+7,53,35,'#20142730');oval(x,y,47,30,deep+'45');
    for(let j=0;j<3;j++){
      const t=rnd()*Math.PI*2;
      cluster(x+48*Math.cos(t),y+31*Math.sin(t),5+rnd()*5);
    }
  }
  if(r.chapter){
    for(const lane of r.roads){
      const [x,y]=lane[0];
      oval(x+7,y+24,82,32,'#140f2966');oval(x,y+21,69,21,'#221125ab');
      landmark(r.chapter,0,x,y-22,164);
    }
    for(const [x,y] of r.keeps){
      oval(x+22,y+29,117,43,'#210e263c');oval(x+5,y+34,99,31,'#180f26aa');
      for(const d of [-1,1])cluster(x+d*92,y+24,19);
      landmark(r.castle||r.chapter,1,x,y-46,218);
    }
  }
  function landmark(ch,row,x,y,w){
    g.save();
    if(ch>=6){
      g.drawImage(images.arches,(ch-6)*220,row*220,220,220,x-w/2,y-w/2,w,w);
      g.restore();return;
    }
    g.drawImage(images.gates,256*(ch-1),256*row,256,256,x-w/2,y-w/2,w,w);g.restore();
  }
  if(r.props)for(const [id,x,y,size] of r.props.slice().sort((a,b)=>a[2]-b[2]))MapPaint.prop(g,id,x,y,[67,93,126][size]);
  const shade=g.createRadialGradient(512,738,415,512,738,970);
  shade.addColorStop(0,'#1d103600');shade.addColorStop(.8,'#180a3222');shade.addColorStop(1,'#13062365');
  g.fillStyle=shade;g.fillRect(0,0,1024,1536);
  if(mini){smallMaps.set(level,c);if(smallMaps.size>5)smallMaps.delete(smallMaps.keys().next().value)}
  else boardCache={redirected,id:level,img:c};
  return c;
}
const signals=['#ffda69','#78eeff','#f1a5ff'];
let route={};
function resetRoute(){
  route={keep:-1,lane:-1,until:0,begin:time};
}
function routesTo(i){return battle.realm.goals.map((k,n)=>k===i?n:-1).filter(n=>n!==-1)}
function focusKeep(i){
  if(!interactive())return;
  clearChoice();zoom(1);
  route={keep:i,lane:-1,until:time+3,begin:time};
  inform(tr('دژ ','Keep ')+num(i+1)+tr('   •   مسیر ','   •   Lane ')+routesTo(i).map(n=>num(n+1)).join(' · '),3);
}
function keepSymbol(i,x,y,r){
  const col=i?'#7af1ff':'#ffcc71';
  if(i)ellipse(x,y,r,r,'#15305a',col,2);
  else{
    const diamond=[[x,y-r-1],[x+r+1,y],[x,y+r+1],[x-r-1,y],[x,y-r-1]];
    path(diamond,'#422317');path(diamond,col,2);
  }
  label(num(i+1),x,y,Math.max(10,r+2),col,r*1.3);
}
function laneSymbol(i,x,y){
  const c=signals[i],fill='#0b172d';
  if(i===0)ellipse(x,y,10,10,fill,c,1.8);
  if(i===1)rect(x-10,y-10,20,20,3,fill,c,1.8);
  if(i===2){
    const tri=[[x,y-13],[x+13,y+10],[x-13,y+10],[x,y-13]];
    path(tri,fill);path(tri,c,1.8);
  }
  label(num(i+1),x,y+(i===2?2:0),12,c,14);
}
function traceLane(road,i,phase){
  const a={},b={},pts=[];
  for(let d=0;d<road.length;d+=26){road.place(d,a);pts.push([X(a.x),Y(a.y)])}
  road.place(road.length,a);pts.push([X(a.x),Y(a.y)]);
  path(pts,'#081528c9',5);path(pts,signals[i],2.5);
  const dist=(prefs.calm?.55:phase)*Math.max(0,road.length-32);
  road.place(dist,a);road.place(dist+20,b);
  ctx.save();ctx.translate(X(a.x),Y(a.y));ctx.rotate(Math.atan2(b.y-a.y,b.x-a.x));
  path([[-4,-6],[3,0],[-4,6]],'#081323',6);
  path([[-4,-6],[3,0],[-4,6]],white,3);ctx.restore();
}
function roadSigns(){
  const s=state,r=battle.realm,elapsed=time-route.begin,focus=time<route.until;
  const preview=s.phase==='prep'&&elapsed<1.75;
  r.roads.forEach((lane,i)=>{
    const [px,py]=lane[0],x=X(px),y=Y(py)-(r.chapter?8:0);
    glow(x,y,24,r.portal+'83');
    const on=focus?(route.lane===i||r.goals[i]===route.keep):preview;
    if(on)traceLane(battle.lanes[i],i,Math.min(1,elapsed/(focus?2.25:1.65)));
    if((!focus&&s.phase==='prep')||on)laneSymbol(i,Math.min(404,x+17),Math.max(fieldTop+15,y-14));
  });
}
function keepMeters(){
  const s=state,r=battle.realm;
  if(r.chapter||r.keeps.length>1)r.keeps.forEach(([px,py],i)=>{
    const x=X(px),y=Math.min(dock-11,Y(py+83)),hp=s.castles[i];
    rect(x-34,y-8,68,16,8,'#0d162a','#ffd683',1.25);
    if(r.keeps.length>1)keepSymbol(i,x-24,y,10);else heart(x-23,y,5.5);
    rect(x-11,y-3,39,6,3,'#462433');
    if(hp>0)rect(x-11,y-3,39*hp/battle.keepLimit(),6,3,hp>battle.keepLimit()*.4?'#62e589':'#ff7162');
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
    if(zone>=6){spark(x,y,2+i%4,Chapters[zone][3])}
    else if(zone===4){glow(x,y,7,'#88feffbc');ellipse(x,y,1.3,1.3,'#e1fff9')}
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
  if(state.trial?.night||state.custom?.sky===2){
    rect(0,fieldTop,W,ground,0,'#0d0e4691');
    for(const t of state.towers)if(t)glow(X(t.x),Y(t.y),71,'#ffe8ac6e');
    return;
  }
  if(skinActive('founders_banner'))r.keeps.forEach(([x,y])=>standard(X(x)+31,Y(y)-46,33));
  if(!detail()||prefs.calm)return;
  const sun=Tactics.sky(state,r.chapter).dark;
  ctx.save();
  ctx.globalAlpha=.13+.33*sun;
  ctx.fillStyle=grad(fieldTop,dock,[r.chapter===4?'#0c0937':'#101449',sun>.55?'#273664':'#ea8e42','#0a2448']);
  ctx.fillRect(0,fieldTop,W,ground);
  if(detail()===2){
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
  if(!detail()||prefs.calm)return;
  const ch=battle.realm.chapter;
  const climate=Tactics.sky(state,ch);
  if(climate.sand){
    ctx.fillStyle='#ffae3c35';ctx.fillRect(0,fieldTop,W,ground);
    for(let i=0;i<42;i++){
      const x=(i*173+time*320)%530-55,y=fieldTop+(i*293%ground);
      path([[x-36,y],[x,y-6]],'#ffdd94ac',1.25);
    }
  }
  const mode=state.custom?.sky;
  if(mode===5||mode===7){
    if(mode===7){
      const halo=grad(fieldTop,fieldTop+ground*.65,['#006b8e66','#41edbe35','#ae6afa00']);
      rect(0,fieldTop,W,ground,0,halo);
    }
    for(let i=0;i<21*detail();i++){
      const x=(35+W+i*53+Math.sin(i+time)*21)%W;
      const y=fieldTop+(i*101+time*(21+i%6*5))%ground;
      if(mode===5)ellipse(x,y,1+i%3*.55,1+i%3*.55,'#fffefaac');
      else spark(x,y,1.5+i%4,['#7dffe6','#91aeff','#ffb7ff'][i%3]);
    }
    return;
  }
  if(!climate.rain&&state.level!==2&&mode!==6)return;
  const lava=state.level===2||mode===6;
  for(let i=0;i<26*detail();i++){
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
      if(detail())for(let k=0;k<6;k++){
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
  if(!detail()||prefs.calm||!b.type)return;
  const pts=[];
  for(let i=4;i>=0;i--){
    const q=Math.max(0,t-i*.058);
    pts.push(Bastion.point(b,q));
  }
  path(pts,Towers[b.type].color+'66',b.type===6?2.5:6);path(pts,'#fffada99',1.25);
}
function fragments(e,t,x,y){
  const n=e.ice?8:11;
  if(e.ice)for(let i=0;i<6;i++){
    const a=TAU*i/6+e.spin,r=lengthOnField(e.r)*Math.min(1,t*5);
    ctx.save();ctx.translate(x,y);ctx.rotate(a);
    path([[0,0],[r*.41,1],[r*.56,-3],[r*.79,1],[r,0]],'#c4fcff',1.35);
    path([[r*.56,-3],[r*.68,-9]],'#b2f6ff',1.1);ctx.restore();
  }
  for(let i=0;i<n;i++){
    const a=TAU*i/n+e.spin,r=(.5+(i%4)*.17)*lengthOnField(e.r)*Math.sqrt(t);
    const u=x+r*Math.cos(a),v=y+.75*r*Math.sin(a)-Math.sin(Math.PI*t)*17;
    ctx.save();ctx.translate(u,v);ctx.rotate(a+4*t);
    path([[-2,-3],[0,e.ice?-10:-5],[3,0],[-1,4]],e.ice?'#d7ffff':i%2?'#ffbf57':'#7b4024');
    ctx.restore();
  }
}

function defenses(){
  const k=battle.crossing,x=X(k.x),y=Y(k.y);
  if(state.broken){
    ctx.save();ctx.translate(x,y);ctx.rotate(k.angle);
    ellipse(2,2,23,19,'#2a19278c');
    ellipse(0,0,21,17,'#17101c','#6a4732',2);
    for(const d of [-1,1]){
      for(let j=0;j<4;j++){
        ctx.save();ctx.translate(20*d,j*8-12);ctx.rotate(.16*Math.sin(j*54));
        const l=7+(j*7)%10;
        rect(d<0?-2:-l,-3,l+2,6,1,'#975032','#371f1a',1);
        path([[d*2,-2],[-d*(l-2),-2]],'#fbc16c',1);
        ellipse(0,0,1.3,1.3,'#49312c');ctx.restore();
      }
    }
    path([[-7,-6],[6,7]],'#ffac58',2.4);path([[7,-6],[-6,7]],'#ffac58',2.4);ctx.restore();
  }else{
    ctx.save();ctx.translate(x,y);ctx.rotate(k.angle-Math.PI/2);
    rect(-18,-26,45,58,8,'#190f235f');
    rect(-18,-23,38,47,6,'#110e23ae');
    for(const dir of [-1,1]){
      ellipse(1,dir*22,23,5,'#1d102699');
      ellipse(-1,dir*22,20,3,'#574128');
    }
    if(battle.realm.chapter>=6)ctx.drawImage(images.arches,220*(battle.realm.chapter-6),440,220,220,-36,-36,72,72);
    else relicArt(13,0,0,65);
    ctx.restore();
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
      if(i===2){if(state.net?Local.act('bridge'):Tactics.collapse(battle))save()}else aim=i?'snare':'spike';
    });
  });
  button('cancelTools',101,y+395,218,43,tr('بازگشت','Back'),()=>overlay='','dark',16);
}

// A soft directional penumbra, then a short contact shadow at the footprint.
function footprint(x,y,r,depth=1){
  if(detail()){
    ctx.save();ctx.translate(x,y);ctx.rotate(.41);
    ellipse(r*.56,r*.04,1.19*r,.44*r*depth,'#27172e26');
    ellipse(r*.41,r*.02,1.07*r,.33*r*depth,'#160d232e');ctx.restore();
  }
  ellipse(x,y,r,.32*r*depth,'#160c2180');
  ellipse(x,y,r*.79,.21*r*depth,'#0d081b77');
}
function localLight(r){
  if(!detail()||prefs.calm)return;
  const phase=time*.62;
  if(state.level===2){
    for(let j=0;j<6;j++)glow(j%2?415:4,fieldTop+ground*(j+.5)/6,65+8*Math.sin(time*3+j),'#ff5b184c');
  }
  if(r.chapter===3||state.level===1){
    for(let j=0;j<12;j++){
      const z=phase+j*48.3,px=23+Math.sin(z)*11;
      spark(j%2?px:W-px,fieldTop+ground*(j+.5)/12,Math.max(0,Math.cos(z*4))*4,'#e1ffff');
    }
  }
  if(r.chapter===4||r.chapter===5){
    for(let j=0;j<6;j++){
      const x=(time*8+91*j)%620-100;
      glow(x,fieldTop+ground*(j+.5)/6,96,r.chapter===4?'#8f61ff30':'#fff1c732');
    }
  }
}

// Painted beneath the roads once per stage. Silhouettes stay clear of the units.

// Supply depots live between the road and build plots. Only the small
// simulation state persists, so a restored battlefield shows its exact scars.
function supplyDepots(){
  if(!state.caches||!images.district)return;
  const tint=Chapters[battle.realm.chapter][3],moving=detail()&&!prefs.calm;
  for(const {x:px,y:py,hp,kind} of state.caches){
    const x=X(px),y=Y(py),w=lengthOnField(98);
    ctx.save();ctx.translate(x,y);ctx.scale(w/37,w/37);
    ellipse(0,10,18,7,'#22152770');
    if(!hp){
      ellipse(0,5,18,10,'#25172787');
      MapPaint.prop(ctx,7,0,0,34);
      if(moving)for(let j=0;j<3;j++)ellipse(j*8-9,8+Math.sin(j*5)*3,1.7,1,'#ff9f35');
    }else{
      const lit=aim===true;
      if(lit||moving)glow(0,-5,lit?32:21,lit?'#ffee658c':tint+'63');
      MapPaint.prop(ctx,hp===1?6:8,0,0,36);
      if(hp===1){
        path([[-8,-4],[-1,-2],[-4,3],[5,9]],'#34161c',2.2);
        if(moving)for(let n=0;n<3;n++){
          const q=((time*.87+n/3)%1);
          ctx.globalAlpha=.5*(1-q);
          ellipse(7+q*5,-8-q*17,2+q*4,3+q*4,'#180c22');
        }
        ctx.globalAlpha=1;
      }
      if(lit){
        ellipse(0,0,24,24,'#ffcd391a','#ffe377',1.7);
        for(let n=0;n<4;n++){path([[0,-25],[0,-17]],white,1.7);ctx.rotate(Math.PI/2)}
      }
      const u=moving?Math.sin(time*2.8+kind)*1.8:0;
      coin(0,-16+u,5.6);
    }
    ctx.restore();
  }
}
function shatterCache(e,t,x,y){
  const a=lengthOnField(1);
  ctx.save();ctx.translate(x,y);ctx.scale(a,a);
  if(t<.28)glow(0,-22,115*t/.28,'#ffbf5681');
  const n=detail()===2?15:7;
  for(let i=0;i<n;i++){
    const d=Math.sin(73*i+e.seed*13),horizontal=d*(53+i*6),rise=50+36*(i%3);
    const u=t*horizontal,v=21-4*rise*t*(1-t);
    ellipse(u,21,6,3,'#1e112944');
    ctx.save();ctx.translate(u,v);
    if(i%3===0)coin(0,0,9);
    else{
      ctx.rotate(d+t*(i%2?8:-10));
      path([[-3,-13],[4,-7],[5,11],[-7,9]],i%2?'#99603f':'#62302a');
      path([[-3,-13],[4,-7],[-2,1]],'#f8ce88');
    }
    ctx.restore();
  }
  ctx.restore();
}
