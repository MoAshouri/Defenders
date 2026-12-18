// Rebuild the static build-site suggestions. Keep this search off the phone.
const {Lanes,Realms}=require('../app/assets/world.js');
const result=[];
for(const [i,r] of Realms.entries()){
 if(i<3)continue;
 const lines=Lanes[i].map(p=>Array.from({length:Math.ceil(p.length/18)},(_,k)=>{let o={};p.place(18*k,o);return o}));
 const candidates=[];
 for(let y=252;y<=1220;y+=22)for(let x=112;x<=912;x+=22){
  const ds=lines.map(points=>points.map(m=>Math.hypot(m.x-x,m.y-y)));
  const d=Math.min(...ds.flat());
  if(d<97||d>178||r.roads.some(p=>Math.hypot(x-p[0][0],y-p[0][1])<172)||r.keeps.some(p=>Math.hypot(x-p[0],y-p[1])<228))continue;
  const lanes=ds.map(a=>a.reduce((n,d)=>n+(d<245?1:d<289?.3:0),0));
  const score=lanes.reduce((a,b)=>a+b,0)+Math.min(...lanes)*.88-0.09*Math.abs(d-120);
  candidates.push({x,y,score});
 }
 const pads=[];
 for(let k=0;k<14;k++){
  let best=-1e9,win;
  for(const p of candidates){
   const d=Math.min(395,...pads.map(([x,y])=>Math.hypot((x-p.x)*1.03,(y-p.y)*.95)));
   if(d<170)continue;
   const val=p.score+(k>=2?.185:.035)*d;
   if(val>best){best=val;win=p}
  }
  if(!win)break;
  pads.push([win.x,win.y]);
 }
 result.push(pads);
}
console.log('const BuildSites=[\n  '+result.map(v=>JSON.stringify(v)).join(',\n  ')+'\n];\nBuildSites.forEach((v,i)=>{Realms[i+3].pads=v});');
