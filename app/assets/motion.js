'use strict';
// Each hinge is defined in percent of the uncropped sprite. Geometry is split
// once per costume. UI portraits still draw directly from the original atlas.
const Motion=(()=>{
  const cache=new Map(),types=new Map(),joints=new Map();
  function add(id,kind,...parts){types.set(id,kind);joints.set(id,parts)}
  const foot=(x,y,b,d)=>[d<0?'rear':'front',x,y,[x-b,y+3,x,y-3,x+b,y+2,x+b+6,100,x-b-5,100]];
  const feet=(a,b,h=73,w=10)=>[foot(a,h,w,-1),foot(b,h,w,1)];
  const hand=(x,y,side=1,span=32)=>[side>0?'weapon':'arm',x,y,side>0?
    [x,y-4,x+11,y-11,100,y-12,100,y+span,x+5,y+span-7]:
    [x,y-4,x-10,y-9,0,y-8,0,y+span,x-4,y+span-3]];
  const staff=(x,y,tip)=>['staff',x,y,[tip,0,100,0,100,100,x-10,100,x-3,y+8,x-7,y,x+1,y-7]];
  const wing=(x,y,side=-1)=>[side<0?'left':'right',x,y,side<0?
    [0,0,x-6,0,x-11,y-20,x,y,x-13,y+15,0,y+27]:
    [100,0,x+6,0,x+11,y-20,x,y,x+13,y+15,100,y+27]];
  const tail=(x,y)=>['tail',x,y,[0,y-20,x,y-5,x,y+5,0,y+25]];
  const claws=(a,b,y)=>[['pincer',a,y,[0,y-9,a+4,y,a+13,100,0,100]],
    ['claw',b,y,[100,y-11,b-6,y,b-9,100,100,100]]];
  const stinger=['sting',26,48,[0,0,100,0,100,20,68,34,41,23,29,39,32,49,12,52,0,51]];
  const legs=(y)=>[foot(14,y,9,-1),foot(35,y+3,10,1),foot(58,y+4,10,-1),foot(81,y,11,1)];
  add(6,'run',
    ['rear',34,69,[0,71,20,73,30,64,41,67,40,76,43,100,0,100]],
    ['front',55,69,[43,72,51,63,61,66,65,75,81,82,84,100,42,100]],
    ['weapon',71,54,[65,51,78,52,83,43,100,28,100,66,70,73,64,64]],hand(22,51,-1,15));
  add(7,'gallop',foot(23,61,13,-1),foot(56,69,11,1),foot(77,74,8,-1),tail(19,35));
  add(8,'heavy',foot(37,73,15,1),hand(25,49,-1),hand(72,54));
  add(9,'float',staff(76,51,74),tail(22,62));
  add(10,'heavy',foot(48,73,14,1),hand(28,47,-1),hand(80,54));
  add(11,'heavy',foot(34,74,12,1),hand(25,49,-1),staff(76,55,80));
  add(20,'heavy',...feet(26,75,72,12),hand(26,50,-1),hand(75,54));
  add(21,'walk',...feet(32,59,76),staff(74,49,65));
  add(22,'tide',...claws(26,75,73),hand(77,54),tail(22,36));
  add(23,'fly',wing(34,38),wing(77,33,1),hand(73,55));
  add(24,'fly',wing(36,38),wing(67,36,1),hand(68,57),hand(34,57,-1));
  add(25,'run',...feet(34,65,75),hand(69,60));
  add(26,'scuttle',...claws(29,73,56));
  add(27,'float',tail(31,35),hand(70,49),hand(41,52,-1));
  add(28,'run',...feet(30,59,73),hand(68,59),tail(19,66));
  add(29,'ooze',tail(28,77),['spine',48,43,[24,0,93,0,89,39,66,33,49,38,21,47]]);
  add(30,'gallop',...feet(23,54,71),['spear',46,33,[49,30,69,16,100,0,100,39,63,38,48,36]]);
  add(31,'fly',wing(39,46),wing(75,45,1));
  add(32,'walk',...feet(29,60,74),staff(75,54,73));
  add(33,'heavy',...feet(26,65,71),hand(29,50,-1),hand(73,55));
  add(34,'scuttle',...legs(62));
  add(35,'walk',...feet(27,58,74),hand(71,52),tail(23,64));
  add(36,'scuttle',stinger,...claws(32,71,62));
  add(37,'float',hand(72,42),hand(31,43,-1),tail(39,79));
  add(38,'walk',...feet(27,58,72),staff(76,61,88));
  add(39,'float',tail(21,51),['fin',56,36,[29,0,94,0,86,26,52,31,34,38]]);
  add(40,'walk',...feet(27,52,72),hand(70,48),hand(25,53,-1));
  add(41,'scuttle',...legs(68),staff(77,39,78));
  add(42,'fly',wing(42,38),...feet(28,65,70));
  add(43,'fly',wing(43,43),...feet(32,64,76));
  add(44,'heavy',...feet(32,65,73,11),staff(79,56,78),hand(30,49,-1));
  add(45,'fly',wing(44,40),...feet(33,63,75),tail(18,73));
  add(46,'scuttle',stinger,...claws(36,75,62));
  add(47,'float',staff(66,51,70),tail(20,54));
  add(48,'run',...feet(30,68,67,12),hand(73,47));
  add(49,'run',...feet(26,60,67,11),hand(71,47));
  add(50,'gallop',foot(18,62,11,-1),foot(43,65,11,1),['drill',65,63,[58,59,72,54,100,50,100,99,66,86]]);
  add(51,'run',...feet(30,62,68,10),hand(65,49),tail(21,41));
  add(52,'heavy',...feet(41,73,73,11),['flag',33,56,[0,0,47,0,36,55,28,64,0,76]],hand(76,55));
  add(53,'float',staff(74,51,64),tail(23,56));
  add(54,'float',tail(33,39),hand(72,57),hand(46,57,-1));
  add(55,'heavy',...feet(27,56,72),hand(66,46),hand(26,49,-1));
  add(56,'walk',...feet(39,61,77,8),staff(75,51,78));
  add(57,'ooze',tail(31,66),['jaw',62,52,[63,52,87,40,100,37,100,79,71,71]]);
  add(58,'scuttle',...legs(66),['jaw',55,58,[40,55,64,49,86,55,86,77,54,68]]);
  add(59,'heavy',...feet(33,61,74,10),hand(27,54,-1),hand(79,52));
  // Heroes use their own pivots for each costume. Negative motion on a
  // staff is anticipation, positive motion is its release and follow-through.
  for(const [id,x,y] of [[60,72,59],[62,69,54],[63,73,57],[64,67,51],
                            [68,73,58],[70,72,51],[71,74,53],[72,69,53]]){
    const archer=id===60||id===68;
    const edge=({60:68,62:64,63:73,64:59,68:67,70:66,71:68,72:63})[id];
    const weapon=['staff',x,y,[edge,0,100,0,100,100,x-4,100,x-3,y+10,x-8,y+1,x,y-6,edge,33]];
    add(id,archer?'bow':'cast',...(archer||id%8===6?feet(40,61,76,8):[]),weapon,['arm',39,49,[28,47,38,43,47,49,56,52,55,62,38,65,29,60]]);
  }
  for(const id of [61,69]){
    add(id,'blade',['sword',25,68,[16,61,26,55,32,62,32,69,38,65,59,83,64,92,47,88,30,80,22,85,16,77]],hand(70,47,1,39),...feet(36,63,78,9));
  }
  for(const id of [65,73])add(id,'fly',wing(39,44),...feet(34,63,74,10),hand(74,55));
  for(const id of [66,74])add(id,'dash',hand(32,50,-1,48),hand(69,50,1,48),...feet(34,66,75,9));
  for(const id of [67,75])add(id,'hammer',...feet(38,61,75,10),['staff',72,55,[62,0,100,0,100,100,57,100,65,57,68,46,61,38]],['arm',34,48,[24,43,37,42,45,62,39,71,22,66]]);

  // Atlas identities are permanent, independent of chapter or locale.
  function cellSprite(id,img,col,row,n,x,y,w,h,flip,pose){
    const side=Math.min(w,h),box=[col*n,row*n,n,n];
    if(pose)return draw(id,img,box,x,y,side,side,flip,pose);
    ctx.save();ctx.translate(x,y);if(flip)ctx.scale(-1,1);
    ctx.drawImage(img,...box,-side/2,-side/2,side,side);ctx.restore();
  }
  const rankers=[
    // stride, rear/front ankle, knee, articulated equipment
    ['run',31,67,74],['heavy',35,68,77],['gallop'],['heavy',32,68,72],['dash',28,58,72],
    ['coil'],['fly'],['heavy',38,69,74],['heavy',32,67,76],['float'],
    ['run',34,63,75],['run',36,66,74],['fly'],['scuttle'],['heavy',30,66,72],
    ['run',35,63,76],['float'],['heavy',34,58,75],['dash',24,60,70],['engine'],
    ['fly'],['dash',27,62,67],['heavy',35,63,72],['float'],['fly'],
    ['run',36,59,71],['fly'],['gallop'],['float'],['heavy',36,69,74],
    ['dash',26,56,70],['spider'],['heavy',32,62,75],['coil'],['float'],
    ['gallop'],['float'],['maw'],['float'],['dash',25,62,71]
  ];
  for(const [i,[kind,a,b,h]] of rankers.entries()){
    const id=i+80,parts=a?feet(a,b,h,12):[];
    if(kind==='fly')parts.push(wing(id===104?34:42,46),...(id===104?[wing(68,45,1)]:[]));
    if(kind==='gallop')parts.push(...legs(71),tail(24,44));
    if(kind==='engine')for(const x of [18,45,77])parts.push(['wheel',x,76,[x-12,68,x-6,63,x+6,63,x+12,70,x+12,82,x+6,89,x-6,89,x-12,82]]);
    if(kind==='scuttle')parts.push(stinger,...legs(73));
    if(kind==='spider')for(let j=0;j<8;j++){
      const x=j*12.5;parts.push([j%2?'rear':'front',x+6,62,[x,59,x+12.5,59,x+12.5,100,x,100]]);
    }
    if(kind==='coil'||kind==='maw')parts.push(['jaw',62,43,[59,38,100,41,100,57,70,56]],tail(27,69));
    if([84,90,105,110,119].includes(id))parts.push(hand(25,51,-1,19));
    if([87,95,97,101,108,112].includes(id))parts.push(hand(77,49,1,22));
    add(id,kind,...parts);
  }
  add(121,'heavy',...feet(31,65,77,12),hand(24,48,-1));
  add(122,'heavy',...feet(35,67,76),hand(29,43,-1),hand(76,61));
  add(123,'fly',wing(37,42),wing(70,45,1));
  add(124,'maw',['jaw',47,52,[47,49,100,59,100,78,53,73,32,58]],tail(28,77));
  add(125,'fly',wing(53,44),tail(33,71));
  add(126,'heavy',...feet(34,64,74,13),hand(22,48,-1),hand(74,54));
  add(127,'float',staff(79,52,72));
  add(128,'coil',tail(26,70),['jaw',71,39,[68,38,100,35,100,49,73,48]]);
  add(129,'heavy',hand(76,43),hand(33,59,-1));
  // Sun spear, flask, cutlass, gauntlets, harp, cannon, lunar staff and fists.
  function second(id,offset){
    add(id,'cast',staff(77+offset,59,79),...feet(42,65,79,8));
    add(id+1,'cast',hand(72,44,1,23),hand(32,50,-1,16),...feet(34,63,79,9));
    add(id+2,'blade',staff(77,62,84),...feet(43,67,79,8));
    add(id+3,'heavy',hand(72,50),hand(39,52,-1,33),...feet(38,65,79,10));
    add(id+4,'cast',hand(72,45,1,32),tail(29,52));
    add(id+5,'hammer',hand(66,56,1,25),...feet(37,68,81,9));
    add(id+6,'cast',staff(72+offset,56,79),tail(31,62));
    add(id+7,'dash',hand(67,51,1,21),hand(32,55,-1,17),...feet(35,69,79,8));
  }
  second(140,0);second(148,-2);second(168,1);second(188,0);
  for(const start of [160,180]){
    for(let i=0;i<8;i++){
      const source=60+i;
      add(start+i,types.get(source),...joints.get(source));
    }
  }
  function costume(id,x,y,w,h,flip,pose){
    const boss=id>=121,k=boss?id-121:(id-80)%20,cols=boss?3:5;
    return cellSprite(id,boss?images.tyrants:id<100?images.legions:images.swarm,
      k%cols,k/cols|0,boss?272:176,x,y,w,h,flip,pose);
  }
  function assemble(id,img,box,span){
    const hero=id>=140||id>=60&&id<76,parts=joints.get(id);
    const n=hero&&span*pixel>192?Math.min(352,Math.ceil(Math.max(...box.slice(2))/16)*16):hero||id>=121?192:128;
    const key=id*512+n+(hero&&img!==images.heroes&&img!==images.champions&&id<160?200000:0);
    if(cache.has(key))return cache.get(key);
    const c=document.createElement('canvas');c.width=n;c.height=(parts.length+1)*n;
    const g=c.getContext('2d');g.scale(n/100,n/100);
    g.drawImage(img,...box,0,0,100,100);
    for(const [i,[kind,x,y,p]] of parts.entries()){
      // Extract from the remaining body to keep intersecting masks disjoint.
      const offset=(i+1)*100;
      function outline(){
        g.beginPath();g.moveTo(p[0],p[1]);
        for(let k=2;k<p.length;k+=2)g.lineTo(p[k],p[k+1]);g.closePath();
      }
      g.save();g.translate(0,offset);outline();g.clip();
      g.drawImage(c,0,0,n,n,0,0,100,100);g.restore();
      g.save();outline();g.clip();
      // Preserve a painted underlap at interior seams only. Endpoints along
      // the outer edge stay clear, so a moving blade leaves no duplicate tip.
      g.clearRect(0,0,100,100);
      g.beginPath();
      for(let j=0;j<p.length;j+=2){
        const ax=p[j],ay=p[j+1],bx=p[(j+2)%p.length],by=p[(j+3)%p.length];
        if(ax===bx&&(ax<=0||ax>=100)||ay===by&&(ay<=0||ay>=100))continue;
        const len=Math.hypot(bx-ax,by-ay)||1;
        if(kind==='sword'||id===6&&['rear','front'].includes(kind))continue;
        const limb=kind==='front'||kind==='rear';
        if(limb&&Math.max(ay,by)>y+8)continue;
        const pad=kind==='left'||kind==='right'?4:3.6;
        const nx=(by-ay)*pad/len,ny=(ax-bx)*pad/len;
        g.moveTo(ax+nx,ay+ny);g.lineTo(bx+nx,by+ny);
        g.lineTo(bx-nx,by-ny);g.lineTo(ax-nx,ay-ny);g.closePath();
      }
      const radius=kind==='sword'?6:8;
      g.moveTo(x+radius,y);g.arc(x,y,radius,0,Math.PI*2);
      g.clip();
      g.drawImage(c,0,n*(i+1),n,n,0,0,100,100);
      g.restore();
    }
    const rig={c,n,parts};
    let bytes=c.width*c.height*4;
    for(const item of cache.values())bytes+=item.c.width*item.c.height*4;
    while(cache.size&&(bytes>10485760||cache.size>=32)){
      const [old,item]=cache.entries().next().value;
      bytes-=item.c.width*item.c.height*4;cache.delete(old);
    }
    cache.set(key,rig);return rig;
  }
  function draw(id,img,box,x,y,w,h,flip,p){
    const {c,n,parts}=assemble(id,img,box,Math.max(w,h)),type=types.get(id);
    const gait=p.gait,phase=p.phase,swing=Math.sin(phase)*gait,air=type==='fly';
    const weight=type==='heavy'?.7:type==='run'||type==='dash'?1.26:1;
    const wind=p.wind||0,hit=p.hit||0,strike=p.strike||0,fall=p.fall||0;
    const breath=Math.sin(p.t*3.1)*1.25,beat=Math.sin(p.t*10+phase*.18);
    const bob=type==='engine'?0:air?beat*3:type==='float'?breath*2.7:Math.abs(swing)*1.6*weight;
    const lean=type==='dash'?9:type==='bow'?1:type==='blade'?5:3;
    ctx.save();ctx.translate(x,y);ctx.scale((flip?-w:w)/100,h/100);
    ctx.translate(lean*strike-wind*2-hit*3,-bob-breath*.42+wind*1.6+fall*8);
    ctx.rotate(.018*swing*weight-.085*hit-.032*wind+.048*strike);
    if(id>=140||id>=60&&id<76){
      const role=id>=160?(id-(id<180?160:180))%8:(id-60)%8;
      if(role===0)ctx.translate(-2.1*wind,0);
      if(role===1)ctx.translate(3*strike,1.5*strike);
      if(role===4)ctx.rotate(.065*strike);
      if(role===5)ctx.translate(-4*wind,-3*wind);
      if(role===6)ctx.translate(2.2*strike,2.6*strike);
      if(role===7){ctx.translate(-1.5*wind,3*wind+2*strike);ctx.scale(1,1-.049*wind)}
    }
    if(type==='coil'){ctx.translate(2*Math.sin(phase),0);ctx.transform(1,0,.062*swing,1-.028*swing,0,0)}
    if(type==='engine')ctx.translate(0,Math.sin(phase*3)*.64);
    if(type==='ooze')ctx.scale(1+.037*swing,1-.054*swing);
    ctx.translate(-50,-50);
    const layer=i=>ctx.drawImage(c,0,n*i,n,n,0,0,100,100);
    layer(0);
    for(const [i,[part,u,v]] of parts.entries()){
      let a=0,dx=0,dy=0;
      const side=['rear','left','arm','pincer'].includes(part)?-1:1;
      switch(part){
        case 'front':case 'rear':{
          const step=(phase+(side===1?Math.PI:0))+(type==='gallop'&&u<40?1.32:0);
          const lift=Math.max(0,-Math.sin(step)),sweep=Math.cos(step)*gait*weight;
          a=(air?.08:.165)*sweep;
          dy=air?beat*1.8:bob+breath*.42+(1-Math.cos(a))*(93-v)-lift*6.4*gait+fall*2;
          dx=air?0:1.55*sweep;break;
        }
        case 'left':case 'right':a=side*(beat*.27-wind*.16+strike*.12+fall*.55);break;
        case 'arm':case 'weapon':
          a=side*(.105*swing-.13*wind+.09*strike-.18*fall);
          dx=strike*(type==='dash'?4:1.75);dy=-wind*2;break;
        case 'tail':case 'flag':case 'fin':a=.13*Math.sin(p.t*5+phase*.25)+.12*hit;break;
        case 'pincer':case 'claw':a=side*(.14*swing-.21*wind+.22*strike+.28*fall);break;
        case 'sting':a=.055*swing-.17*wind+.22*strike;break;
        case 'staff':case 'spear':
          a=.043*swing+.016*breath+(type==='hammer'?.2:type==='bow'?.065:.125)*(strike-wind);
          dx=type==='bow'?3*strike-wind:0;break;
        case 'sword':a=.046*swing-.11*wind+.11*strike;dx=1.4*strike;break;
        case 'wheel':a=phase*1.9;break;
        case 'drill':dx=2*Math.sin(phase*3);break;
        case 'jaw':a=.16+.15*Math.sin(phase*1.5);break;
        case 'spine':dy=2*Math.cos(phase);break;
      }
      if(type==='bow'&&part==='arm')dx=3*strike-3.5*wind;
      if((id===64||id===72)&&part==='staff')a+=.13*strike;
      if((id===65||id===73)&&part==='weapon')dx+=2.5*(strike-wind);
      if(id===122&&part==='arm')a+=wind*.33;
      if(id===123)a-=side*.35*wind;
      if(id===124&&part==='jaw')a+=wind*.24;
      if(id===126&&part==='arm')dx+=wind*7;
      if(id===126&&part==='weapon')dx-=wind*7;
      if(id===129&&part==='weapon')dy-=wind*6;
      if(type==='spider'){a*=.38;dx*=.52}
      if(type==='coil'&&part==='tail')a=.17*Math.cos(phase);
      ctx.save();ctx.translate(u+dx,v+dy);ctx.rotate(a);ctx.translate(-u,-v);
      if(part==='left'||part==='right'){
        // The wing tip lags the shoulder, joined at the same elbow axis.
        const elbow=u*.53+(side>0?47:0),tilt=side*.094*Math.sin(p.t*10+phase*.18-.85);
        for(const tip of [false,true]){
          ctx.save();ctx.beginPath();
          const left=tip===(side<0);ctx.rect(left?-1:elbow-.35,-1,left?elbow+1.35:102-elbow,102);ctx.clip();
          if(tip){ctx.translate(elbow,0);ctx.transform(1,tilt,0,1,0,0);ctx.translate(-elbow,0)}
          layer(i+1);ctx.restore();
        }
      }else layer(i+1);
      ctx.restore();
    }
    ctx.restore();
  }
  const held=new WeakMap();
  function foe(m){
    if(m.frozen>0&&held.has(m))return held.get(m);
    const boss=m.type===5,kind=types.get(foeIcon(m.type)),phase=m.dist/(kind==='gallop'?17:kind==='scuttle'?10:kind==='heavy'?20:kind==='coil'?11:kind==='spider'?8:kind==='fly'?23:14)+m.id;
    const wind=boss&&castCue(m)>0?Math.min(1,(1.35-castCue(m))*1.25):m.heal<.22&&m.heal>0?1-m.heal/.22:0;
    const pose={phase,gait:1,wind,strike:(m.action||0)/.32,hit:m.hit/.09,t:state.clock+m.id*.76};
    held.set(m,pose);return pose;
  }
  function collapse(e,x,y,t){
    const id=foeIcon(e.id),kind=types.get(id),float=kind==='float'||kind==='tide';
    const bulky=kind==='heavy'||kind==='scuttle',flight=kind==='fly',d=e.dir||1;
    const sz=Math.max(.315,fieldScale())*Enemies[e.id].size*(1-t*(float?.37:.11));
    ctx.globalAlpha=Math.min(.91,(1-t)*1.8);
    if(!float)footprint(x,y,sz*(flight?.18+t*.16:.33),1-t);
    ctx.translate(x-d*t*(bulky?2:11),y-sz*.36+(float?-26*t:flight?23*t*t:bulky?6*t:11*t-8*Math.sin(t*Math.PI)));
    ctx.rotate(d*t*(float?-.12:bulky?.39:1.04));
    sprite(id,0,0,sz,sz,d<0,{t:e.age,phase:0,gait:0,fall:t,hit:1-t});
  }
  return {costume,draw,foe,collapse,types,release:()=>cache.clear(),size:()=>cache.size};
})();
