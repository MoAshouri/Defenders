'use strict';
// Campaign rules. A map editor import, training arena or network match
// cannot mint a campaign reward. All geometry is in unscaled map units.
const Outposts=(()=>{
  const cached=new Map();
  const layouts=b=>{
    const r=b.realm,id=b.data.level;
    if(cached.has(id))return cached.get(id);
    const keep=[...r.keeps,...r.roads.map(l=>l[0])];
    const points=[],tracks=[];
    for(const road of b.lanes){
      for(let d=0;d<road.length;d+=25){
        const a={};road.place(d,a);points.push([a.x,a.y]);
      }
    }
    for(const a of b.crossing.points)tracks.push([a.x,a.y]);
    const options=[];
    for(let y=203;y<1330;y+=26)for(let x=55;x<970;x+=29){
      const dist=([u,v])=>(x-u)**2+(y-v)**2;
      if(keep.some(p=>dist(p)<172**2)||r.pads.some(p=>dist(p)<119**2)||
          tracks.some(p=>dist(p)<100**2)||(x-b.crossing.x)**2+(y-b.crossing.y)**2<130**2)continue;
      let near=1e7;
      for(const p of points){near=Math.min(near,dist(p));if(near<86**2)break}
      if(near<86**2||near>173**2)continue;
      options.push({x,y,d:Math.abs(Math.sqrt(near)-119)});
    }
    const result=[];
    for(const [i,h] of [362,745,1128].entries()){
      const bias=(id+i)%2?780:240;
      const rank=p=>Math.abs(p.y-h)+.23*Math.abs(p.x-bias)+1.6*p.d;
      options.sort((a,b)=>rank(a)-rank(b));
      const p=options.find(a=>result.every(q=>(a.x-q.x)**2+(a.y-q.y)**2>247**2));
      if(p)result.push({x:p.x,y:p.y,kind:i});
    }
    cached.set(id,result);return result;
  };
  const eligible=s=>!s.secret&&!s.trial&&!s.net&&!s.custom;
  function arm(b){
    const s=b.data;
    if(!eligible(s)||s.caches||s.practice||s.wave>0)return;
    s.caches=layouts(b).map(p=>({...p,hp:2}));
  }
  function damage(b,x,y,r,power){
    const s=b.data;
    if(!eligible(s)||s.phase!=='fight'||s.endless||!s.caches)return;
    for(const a of s.caches){
      if(!a.hp||(a.x-x)**2+(a.y-y)**2>r*r)continue;
      a.hp=Math.max(0,a.hp-power);
      if(a.hp){b.emit('crack',a.x,a.y);continue}
      // One finite payout per cache. Room and tournament rules never see it.
      const gain=18+4*s.difficulty;
      s.gold+=gain;
      b.emit('wreck',a.x,a.y,gain,a.kind);
    }
  }
  function armor(s){
    if(!eligible(s)||!s.caches||s.endless)return 1;
    const n=Math.min(3,s.caches.filter(a=>a.hp===0).length);
    // Short final approaches on three late stages used to heavily favor
    // a single tower opening. Compensate only when the reserves are hit.
    const short=[68,79,86].includes(s.level);
    return 1-n*([.01,short?.052:.023,short?.065:.04][s.difficulty]||0);
  }
  return {arm,damage,armor};
})();
if(typeof module!=='undefined')module.exports=Outposts;
