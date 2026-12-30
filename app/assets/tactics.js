'use strict';
const Fieldcraft=(()=>{
  function sky(s,zone){
    const mode=s.custom?.sky;
    if(mode)return {dark:mode===2?1:mode===7?.72:mode===3?.35:0,night:mode===2||mode===7,rain:mode===3,sand:mode===4};
    if(s.trial?.night)return {dark:1,night:true,rain:false,sand:false};
    const dark=(1-Math.cos(s.clock*.054))*.5,night=dark>.5;
    const rain=(zone===3||zone===4||zone===1)&&(s.clock+zone*7)%52<29;
    const sand=zone===2&&(s.clock+11)%44<19;
    return {dark,night,rain,sand};
  }
  function position(road,d){const a={};road.place(d,a);return a}
  // Choose the side with room for the detour. Keep both terminals identical and
  // preserve distances on the untouched stretches of the original path.
  function bridge(road,pads){
    let best=null,score=-Infinity;
    for(let i=5;i<=14;i++){
      const c=road.length*i/20,a=c-112,z=c+112;
      const p=position(road,a),q=position(road,z);
      const angle=Math.atan2(q.y-p.y,q.x-p.x),length=Math.hypot(q.x-p.x,q.y-p.y);
      for(const side of [-1,1]){
        let free=145,extra=0;const points=[];
        for(let j=0;j<=20;j++){
          const f=j/20,r=side*156*Math.sin(f*Math.PI),x=p.x+(q.x-p.x)*f-r*Math.sin(angle),y=p.y+(q.y-p.y)*f+r*Math.cos(angle);
          free=Math.min(free,x,1024-x,y-65,1450-y,...pads.map(([u,v])=>Math.hypot(u-x,v-y)));
          if(j)extra+=Math.hypot(x-points[j-1].x,y-points[j-1].y);
          points.push({x,y,d:extra});
        }
        const rank=free+length*.18;
        if(rank>score){
          score=rank;
          best={a,z,c,angle,points,delta:extra-224,...position(road,c)};
        }
      }
    }
    const {a,z,delta,points}=best;
    best.bypass={length:road.length+delta,place(d,u){
      if(d>=road.length+delta)return road.place(road.length,u);
      if(d<=a||d>=z+delta)return road.place(d<=a?d:d-delta,u);
      let i=1;while(points[i].d<d-a)i++;
      const p=points[i-1],q=points[i],f=(d-a-p.d)/(q.d-p.d);
      u.x=p.x+(q.x-p.x)*f;u.y=p.y+(q.y-p.y)*f;u.dir=q.x>=p.x?1:-1;
    }};
    return best;
  }
  function collapse(b){
    const s=b.data,k=b.crossing;
    if(s.broken||s.gold<60||!['prep','fight'].includes(s.phase))return false;
    s.gold-=60;s.broken=true;b.path=b.lanes[0]=k.bypass;
    for(const m of s.monsters)if(m.lane===0&&m.dist>k.a){
      if(m.dist>=k.z)m.dist+=k.delta;
      else{m.dist=k.a;m.frozen=Math.max(m.frozen,1.8)}
      b.path.place(m.dist,m);
    }
    // Move unused traps on this segment to its new entrance.
    for(const t of s.traps)if(t.lane===0&&t.d>k.a&&t.d<k.z)Object.assign(t,position(b.path,k.a),{d:k.a});
    b.emit('collapse',k.x,k.y);return true;
  }
  const radius=kind=>kind?145:108;
  function site(b,x,y,kind){
    const s=b.data,cost=kind===0?32:44;
    if(!['prep','fight'].includes(s.phase)||s.gold<cost||s.traps.length>=6||![0,1].includes(kind))return false;
    let best,near=88;
    b.lanes.forEach((road,lane)=>{
      for(let d=60;d<road.length-80;d+=14){
        const p=position(road,d),dist=Math.hypot(p.x-x,p.y-y);
        if(dist<near){best={...p,kind,lane,d};near=dist}
      }
    });
    if(!best||s.traps.some(t=>Math.hypot(t.x-best.x,t.y-best.y)<70))return false;
    return best;
  }
  function place(b,x,y,kind){
    const best=site(b,x,y,kind);
    if(!best)return false;
    b.data.gold-=kind?44:32;b.data.traps.push(best);return true;
  }
  function trigger(b){
    const s=b.data;
    for(let i=s.traps.length-1;i>=0;i--){
      const t=s.traps[i],around=m=>Math.hypot(m.x-t.x,m.y-t.y);
      if(!s.monsters.some(m=>m.hp>0&&around(m)<42))continue;
      s.traps.splice(i,1);
      for(const m of s.monsters)if(m.hp>0&&around(m)<radius(t.kind)){
        if(t.kind)m.frozen=Math.max(m.frozen,m.type===5?.9:3.75);
        b.damage(m,(t.kind?30:155)+s.wave*(t.kind?7:29),-4);
      }
      b.emit('trap',t.x,t.y,t.kind);
    }
  }
  const gift=s=>[3,7,11].includes(s.wave)||s.endless&&s.wave%5===0;
  function canRush(b){
    const s=b.data;
    return !s.practice&&!s.trial&&s.phase==='fight'&&s.sent===s.queue.length&&s.monsters.length>0&&
      s.wave<b.realm.waves&&!gift(s)&&!s.monsters.some(m=>m.type===5);
  }
  return {bridge,sky,collapse,site,radius,place,trigger,canRush,gift};
})();
if(typeof module!=='undefined')module.exports=Fieldcraft;
