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
  if(!mini&&boardCache&&boardCache.id===level)return boardCache.img;
  const c=document.createElement('canvas'),g=c.getContext('2d');
  c.width=mini?416:1024;c.height=c.width*1.5;
  g.scale(c.width/1024,c.width/1024);
  g.drawImage(images[r.art],0,0,1024,1536);
  let seed=341+level*413;
  const rnd=()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296};
  const roads=Lanes[level],colors=soil[r.chapter];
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
  else boardCache={id:level,img:c};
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
    if(hp>0)rect(x-13,y-3,41*hp/20,6,3,hp>8?'#62e589':'#ff7162');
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
