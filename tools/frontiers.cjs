'use strict';
// Offline authoring tool. Keep the checked-in layouts stable for saved games.
// Each road passes through three independently selected corridors.
// Reject designs that do not leave firing positions and a valid bridge detour.
const {makePath}=require('../app/assets/world.js');
const tactics=require('../app/assets/tactics.js');
const from=Number(process.argv[2]),count=Number(process.argv[3]);
let seed=from*17311+91;
const rand=()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296);
function road(x,z,k,n,style){
  // A shared causeway, sidewinder, nested horseshoes, staggered Z,
  // diverging forks, parallel switchbacks, central spindle and a river delta.
  // Each pattern has a separate guide for each lane, read from top to bottom.
  const plans=[
    ['23266522','65266355','41166544'],
    ['13662336','36773367','25663446'],
    ['11661155','77227733','44664422'],
    ['11774311','33776644','66774366'],
    ['34221561','44227667','44223764'],
    ['22166112','66277226','55377335'],
    ['11553377','77553311','44226644'],
    ['23255651','67655237','41555344'],
    ['33115522','66447744','44335566'],
    ['27711446','67744552','47711226'],
    ['14266114','76222567','44117334'],
    ['31317757','75753313','44427711']
  ];
  const motif=(style*7+Math.floor(style/8))%16;
  const points=[[x,147]];
  if(motif<plans.length){
    const grid=plans[motif][k],mirror=Math.floor(style/4)%2;
    for(let row=0;row<grid.length;row++){
      const col=mirror?8-Number(grid[row]):Number(grid[row]);
      const offset=style%3===0?45:24;
      points.push([Math.round(128*col+(rand()-.5)*offset),Math.round(283+row*131+(rand()-.5)*42)]);
    }
    return [...points,[z,1353]];
  }
  let sign=(k%2?1:-1)*(style%2?1:-1);
  for(let j=0;j<3;j++){
    const bend=sign*(j%2?-1:1);
    const wide=style%4<2;
    const off=wide?205:151;
    const y=300+j*362+Math.floor(rand()*60);
    let a=512+bend*(off+rand()*118)+(k-(n-1)/2)*(wide?82:166);
    if(style%5===3&&j===1)a=512+32*bend;
    a=Math.min(901,Math.max(123,Math.round(a)));
    const delta=Math.round((rand()-.5)*124);
    points.push([a,y],[Math.max(116,Math.min(907,a+delta)),y+112]);
  }
  return [...points,[z,1353]];
}
function layout(index,attempt){
  const n=index%5===4||index%3===1?3:2;
  const goals=index%4===0?[512]:index%4===2?[224,800]:[336,688];
  const start=n===2?[180,844]:[147,512,877];
  const roads=start.map((x,k)=>road(x,goals[(k+index)%goals.length],k,n,index+(attempt>=40?Math.floor(attempt/40):0)));
  const paths=roads.map(makePath);
  if(paths.some(r=>r.length<1510||r.length>3570))return;
  const samples=paths.map(p=>{
    const line=[];
    for(let d=0;d<p.length;d+=15){
      const o={};p.place(d,o);
      if(o.x<48||o.x>976)return null;
      line.push(o);
    }
    return line;
  });
  if(samples.includes(null))return;
  const sites=[];
  for(let y=252;y<=1220;y+=26)for(let x=112;x<=912;x+=26){
    if(start.some(u=>Math.hypot(x-u,y-147)<170)||goals.some(u=>Math.hypot(x-u,y-1353)<224))continue;
    let low=1e9;
    const score=samples.map(line=>{
      let hits=0;
      for(const p of line){
        const d=(p.x-x)**2+(p.y-y)**2;
        low=Math.min(low,d);
        if(d<245**2)hits++;
      }
      return hits;
    });
    if(low>=98**2&&low<=185**2)sites.push({x,y,value:score.reduce((a,b)=>a+b)+Math.min(...score)*1.7});
  }
  const pads=[];
  while(pads.length<14){
    let best=-1,site;
    for(const p of sites){
      const d=Math.min(375,...pads.map(([a,b])=>Math.hypot(a-p.x,b-p.y)));
      if(d<169)continue;
      const v=p.value+d*(pads.length>=3?.175:.05);
      if(v>best){site=p;best=v}
    }
    if(!site)break;
    pads.push([site.x,site.y]);
  }
  if(pads.length<10)return;
  const crossing=tactics.bridge(paths[0],pads);
  if(crossing.delta<105||crossing.points.some(p=>p.x<30||p.x>994||pads.some(([x,y])=>Math.hypot(x-p.x,y-p.y)<79)))return;
  return {roads,pads};
}
const result=[];
for(let i=0;i<count;i++){
  let field;
  for(let t=0;t<300&&!field;t++)field=layout(i+from,t);
  if(!field)throw Error('No valid layout '+i);
  result.push(field);
}
console.log(JSON.stringify(result));
