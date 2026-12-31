'use strict';
// Portable maps contain only declarative data. A draft may be incomplete.
// Sharing and play use the same strict geometry checks after schema validation.
const MapKit=(()=>{
  const limits={roads:3,points:18,pads:24,props:64,waves:30,groups:6,units:80};
  const levels=[null,3,7,11,15,19,23,40,60,80];
  const terrainKeys=['','jade','dune','coral','night','rose','caldera','clockwork','firmament','rift'];
  const weather=[['چرخهٔ طبیعی','Natural'],['آفتابی','Sunny'],['شب','Night'],['باران','Rain'],['طوفان شن','Sandstorm'],['برف','Snow'],['اخگر','Embers'],['شفق','Aurora']];
  const titles=[['درهٔ زمرد','Emerald vale'],['دو راهی','Forked pass'],['سه دروازه','Three gates'],['دژهای دوقلو','Twin citadels'],['هزارتوی شب','Night maze'],['تنگهٔ آتش','Ember strait'],
    ['پلکان ابرها','Cloud Stair'],['ناقوس آتش','Bell of Fire'],['دروازه‌های آینه','Mirror Gates']];
  const copy=x=>JSON.parse(JSON.stringify(x));
  const cap=(v,a,b)=>Math.max(a,Math.min(b,v));
  const dist=(a,b)=>Math.hypot(a[0]-b[0],a[1]-b[1]);
  const point=(x,y)=>[cap(Math.round(x),88,936),cap(Math.round(y),134,1392)];
  const tidy=(s,n)=>typeof s==='string'?Array.from(s.normalize('NFC').replace(/[\u0000-\u001f\u007f-\u009f\u061c\u200b\u200e\u200f\u2028-\u202e\u2060-\u206f\ufeff<>]/g,'').replace(/\s+/g,' ').trim()).slice(0,n).join('').trim():'';
  const range=(n,l,h)=>Number.isSafeInteger(n)&&n>=l&&n<=h;
  const list=(a,l,h)=>Array.isArray(a)&&range(a.length,l,h);
  function check(ok,why='format'){if(!ok)throw Error(why)}
  function read(input){
    check(input&&typeof input==='object'&&!Array.isArray(input)&&input.v===1,'version');
    const {v,title,author,zone,sky,castle,coins,life,hero,roads,pads,props,waves}=input;
    const clean=s=>typeof s==='string'&&s.length<=80&&!/[\ud800-\udfff]/u.test(s);
    check(clean(title)&&clean(author)&&tidy(title,30)===title&&title&&tidy(author,22)===author,'title');
    check(range(zone,1,9)&&range(sky,0,7)&&range(castle,1,9)&&range(coins,100,4000)&&range(life,1,50)&&range(hero,0,15));
    const xy=p=>list(p,2,2)&&range(p[0],88,936)&&range(p[1],134,1392);
    check(list(roads,1,3)&&roads.every(r=>list(r,0,18)&&r.every(xy)));
    check(list(pads,0,24)&&pads.every(xy)&&list(props,0,64));
    check(props.every(p=>list(p,4,4)&&range(p[0],0,20)&&xy(p.slice(1,3))&&range(p[3],0,2)));
    check(list(waves,1,30)&&waves.every(w=>list(w,4,4)&&range(w[0],-1,14)&&range(w[1],50,200)&&range(w[2],0,roads.length)&&list(w[3],1,6)&&
      w[3].every(g=>list(g,2,2)&&g[0]!==5&&range(g[0],0,80)&&range(g[1],1,20))&&count(w)<=80),'wave');
    return copy({v,title,author,zone,sky,castle,coins,life,hero,roads,pads,props,waves});
  }
  const count=w=>w[3].reduce((sum,g)=>sum+g[1],Number(w[0]>=0));
  function describe(m){
    const keeps=[],goals=m.roads.map(a=>{
      const end=a[a.length-1];if(!end)return -1;
      let i=keeps.findIndex(p=>dist(p,end)===0);
      if(i===-1){i=keeps.length;keeps.push(end)}
      return i;
    });
    return {keeps,goals};
  }
  function sample(lane,step=12){
    const pts=[];
    for(let d=0;d<lane.length;d+=step){const u={};lane.place(d,u);pts.push([u.x,u.y])}
    const end={};lane.place(lane.length,end);pts.push([end.x,end.y]);return pts;
  }
  const each=(a,fn)=>{for(let i=0;i<a.length;i++)for(let j=0;j<i;j++)if(fn(a[i],a[j]))return i;return -1};
  function validate(m,make){
    try{m=read(m)}catch(e){return [e.message]}
    const lanes=[];
    for(const [i,r] of m.roads.entries()){
      if(r.length<2)return ['points',i];
      if(r.some((p,j)=>j&&dist(p,r[j-1])<94))return ['near',i];
      const path=make(r);
      if(path.length<980||path.length>7400||!Number.isFinite(path.length))return ['length',i];
      const a=sample(path,8);
      if(a.some(([x,y])=>!(x>=48&&x<=976&&y>=82&&y<=1450)))return ['edge',i];
      lanes.push(...a);
    }
    const {keeps}=describe(m),ends=[...keeps,...m.roads.map(r=>r[0])];
    if(keeps.length>2)return ['keeps'];
    if(each(ends,(a,b)=>dist(a,b)<214)>=0)return ['gates'];
    if(!m.pads.length)return ['pads'];
    for(const [i,p] of m.pads.entries()){
      if(ends.some(v=>dist(v,p)<157)||lanes.some(v=>dist(v,p)<86)||m.pads.slice(0,i).some(v=>dist(v,p)<132))return ['blocked',i];
    }
    for(const [i,[id,x,y,size]] of m.props.entries()){
      const p=[x,y],r=[27,39,55][size];
      if(lanes.some(v=>dist(v,p)<r+30)||m.pads.some(v=>dist(v,p)<r+48)||ends.some(v=>dist(v,p)<r+91))return ['decor',i];
    }
    return null;
  }
  function auto(m,make,n=12){
    const lines=m.roads.filter(a=>a.length>1).map(r=>sample(make(r))),all=lines.flat();
    const terminals=m.roads.flatMap(a=>a.length?[a[0],a[a.length-1]]:[]);
    if(!all.length)return [];
    const spots=[];
    for(let y=210;y<=1340;y+=72)for(let x=112;x<=920;x+=72){
      const p=[x,y];
      if(terminals.some(v=>dist(v,p)<165)||all.some(v=>dist(v,p)<99)||m.props.some(v=>dist(v.slice(1),p)<111))continue;
      spots.push({p,score:lines.map(a=>a.reduce((q,v)=>q+Number(dist(v,p)<265),0))});
    }
    const chosen=[];
    while(chosen.length<n){
      let best=null,value=0;
      for(const v of spots){
        const separation=Math.min(340,...chosen.map(p=>dist(p,v.p)));
        if(separation<159)continue;
        const gain=v.score[chosen.length%lines.length]+v.score.reduce((a,b)=>a+b,0)*.28;
        if(gain*(separation+30)>value){best=v.p;value=gain*(separation+30)}
      }
      if(!best)break;
      chosen.push(best);
    }
    return chosen;
  }
  const wave=(i=0)=>[-1,100,0,[[0,Math.min(8+i,20)],...[i>0?[1+(i-1)%4,Math.min(3+i,15)]:null].filter(Boolean)]];
  // Kingdoms challenges are also portable DF37 maps. Each editor receives its own copy.
  const kingdoms=[
    {zone:8,sky:1,castle:8,coins:320,life:22,hero:1,
      roads:[
        [[178,175],[153,369],[558,350],[812,467],[846,682],[592,755],[273,620],[154,844],[368,1061],[783,1038],[836,1245],[560,1372]]
      ],
      pads:[[616,570],[400,858],[616,1146],[256,498],[760,858],[400,210],[472,498],[544,930],[112,1002],[760,282],[400,1218],[112,570],[904,1002],[256,1146]],
      props:[[15,513,212,1],[15,693,185,1],[10,905,807,1],[17,192,1274,1],[8,915,288,1],[1,510,1160,1],[9,902,167,1],[1,111,461,1],[16,337,461,1]],
      waves:[
        [-1,79,0,[[0,7],[61,5]]],
        [-1,105,0,[[62,7],[63,2],[1,8]]],
        [-1,116,0,[[63,5],[64,2],[62,8]]],
        [-1,128,0,[[67,8],[66,5],[65,4]]],
        [-1,142,0,[[68,7],[67,8],[70,4]]],
        [12,125,0,[[69,8],[63,7],[64,4]]]
      ]},
    {zone:7,sky:6,castle:7,coins:255,life:18,hero:12,
      roads:[
        [[175,166],[190,425],[480,553],[872,460],[871,737],[493,867],[228,1004],[275,1191],[512,1361]],
        [[850,166],[810,337],[480,553],[164,610],[172,789],[493,867],[805,995],[751,1190],[512,1361]]
      ],
      pads:[[688,642],[328,714],[472,1074],[616,282],[328,354],[688,1074],[544,714],[112,930],[904,858],[112,498],[184,1290],[832,1290],[472,426],[904,1146],[112,1146],[400,210]],
      props:[[4,513,212,1],[18,693,185,1],[19,907,1025,1],[4,143,1025,1],[20,915,288,1],[3,411,1008,1],[18,595,1002,1],[18,510,1160,1],[2,563,363,1]],
      waves:[
        [-1,95,0,[[52,8],[53,7]]],
        [-1,106,1,[[52,7],[54,6]]],
        [-1,130,2,[[55,5],[56,5],[51,6]]],
        [-1,135,0,[[52,6],[58,8],[57,6]]],
        [-1,130,0,[[59,9],[53,9],[60,5]]],
        [-1,152,0,[[58,14],[56,8],[54,8]]],
        [-1,164,0,[[60,11],[59,11],[57,9]]],
        [7,146,0,[[54,10],[56,6],[60,7],[57,9]]]
      ]},
    {zone:9,sky:7,castle:9,coins:195,life:15,hero:15,
      roads:[
        [[170,160],[166,438],[419,466],[613,318],[840,494],[643,760],[870,950],[766,1120],[470,1140],[245,1361]],
        [[854,160],[853,391],[654,510],[392,330],[174,542],[381,760],[154,950],[258,1120],[554,1140],[779,1361]]
      ],
      pads:[[616,1002],[472,570],[832,714],[328,1002],[472,1290],[184,714],[400,210],[688,210],[904,1146],[472,930],[112,1218],[544,714]],
      props:[[8,513,212,1],[8,122,810,1],[10,905,807,1],[16,337,559,1],[3,563,559,1],[1,902,559,1],[1,111,657,1],[2,450,657,1],[2,563,853,1]],
      waves:[
        [-1,159,0,[[73,10],[79,12]]],
        [-1,129,0,[[73,12],[77,6],[79,10]]],
        [-1,144,0,[[72,8],[74,9],[76,8]]],
        [-1,158,0,[[74,9],[75,8],[71,12]]],
        [-1,143,1,[[78,10],[79,12],[80,6]]],
        [-1,143,2,[[78,10],[79,12],[80,6]]],
        [13,172,0,[[77,12],[75,10],[80,11]]]
      ]}
  ];
  function template(index,make,fa=true){
    if(index>=6&&index<titles.length)return read({v:1,title:titles[index][fa?0:1],author:'',...kingdoms[index-6]});
    const roads=[
      [[[170,146],[180,375],[820,410],[760,755],[214,848],[194,1120],[791,1148],[815,1380]]],
      [[[166,143],[160,530],[590,699],[811,960],[524,1380]],[[854,143],[870,529],[428,700],[200,960],[524,1380]]],
      [[[140,150],[292,425],[143,835],[512,1370]],[[512,150],[638,552],[425,993],[512,1370]],[[884,150],[824,446],[879,855],[512,1370]]],
      [[[232,153],[148,495],[437,707],[180,925],[250,1380]],[[792,153],[870,492],[587,707],[840,1042],[765,1380]]],
      [[[168,152],[190,356],[766,402],[828,735],[264,782],[270,558],[565,631],[538,1000],[173,1183],[540,1380]]],
      [[[512,150],[829,366],[755,617],[224,592],[145,903],[689,1000],[484,1376]]]
    ][index];
    const zone=[1,3,2,5,4,6][index];
    const m={v:1,title:titles[index][fa?0:1],author:'',zone,sky:[0,3,4,1,2,6][index],castle:zone,coins:520+100*roads.length,life:20,hero:[0,10,7,12,14,15][index],roads,pads:[],props:[],waves:Array.from({length:4+index},(_,i)=>wave(i))};
    m.waves[m.waves.length-1][0]=index;
    m.pads=auto(m,make);
    // Curated scenery only occupies unused corners of each template.
    m.props=[
      [[3,376,154],[1,513,154],[3,650,154],[0,239,562],[4,102,698],[5,924,970],[0,376,1242]],
      [[9,513,290],[2,376,290],[2,650,290],[8,102,970],[11,924,1106],[4,239,1378],[5,787,1378]],
      [[6,376,426],[7,924,562],[12,239,698],[11,787,698],[3,102,1242],[3,924,1242]],
      [[14,513,290],[4,376,562],[5,787,698],[1,513,970],[4,376,1106],[5,650,1242]],
      [[15,650,154],[10,513,154],[10,787,154],[2,102,834],[2,924,834],[20,787,1106],[9,787,1242]],
      [[13,239,290],[6,102,426],[12,924,290],[7,787,698],[18,924,970],[11,239,1242],[6,787,1378]]
    ][index].map(p=>[...p,1]);
    m.waves.forEach((w,i)=>{
      w[1]=Math.min(155,90+i*10);
      if(i>=2)w[3][1]=[[2,1,3,2,4,1][index],3+Math.floor(i/2)];
      if(i>=3&&i%2)w[3].push([[1,7,11,18,22,29][index],2+i]);
      if(i>=1&&i<m.waves.length-1&&roads.length>1&&i%3!==0)w[2]=1+(i-1)%roads.length;
    });
    return m;
  }
  // Compact fixed-order fields and unpadded URL-safe encoding work in plain messages.
  const alphabet='ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789-_';
  function encode(s){
    let out='',bits=0,v=0;
    for(const c of encodeURIComponent(s).replace(/%([0-9A-F]{2})/g,(_,h)=>String.fromCharCode(parseInt(h,16)))){
      v=v<<8|c.charCodeAt(0);bits+=8;
      while(bits>=6)out+=alphabet[v>>(bits-=6)&63];
    }
    return out+(bits?alphabet[v<<(6-bits)&63]:'');
  }
  function decode(s){
    let out='',bits=0,v=0;
    for(const c of s){
      const k=alphabet.indexOf(c);check(k>=0);
      v=v<<6|k;bits+=6;
      if(bits>=8)out+='%'+(v>>(bits-=8)&255).toString(16).padStart(2,'0');
    }
    check(bits<6&&!(v&(1<<bits)-1));
    return decodeURIComponent(out);
  }
  function id(s){
    let h=2166136261;
    for(let i=0;i<s.length;i++)h=Math.imul(h^s.charCodeAt(i),16777619);
    return (h>>>0).toString(16).padStart(8,'0');
  }
  function pack(m,make){
    const problem=validate(m,make);if(problem)throw Error(problem[0]);
    const body=encode(JSON.stringify(Object.values(read(m))));
    return 'DF37.'+id(body)+'.'+body;
  }
  function unpack(raw,make){
    check(typeof raw==='string'&&raw.length<=24576);
    const found=raw.trim().match(/(?:^|\s)DF37\.([0-9a-f]{8})\.([a-zA-Z0-9_-]{10,21000})(?=$|\s)/);
    check(found&&id(found[2])===found[1],'checksum');
    const tuple=JSON.parse(decode(found[2]));
    check(list(tuple,13,13));
    const [v,title,author,zone,sky,castle,coins,life,hero,roads,pads,props,waves]=tuple;
    const m=read({v,title,author,zone,sky,castle,coins,life,hero,roads,pads,props,waves});
    const problem=validate(m,make);if(problem)throw Error(problem[0]);
    check(pack(m,make)==='DF37.'+found[1]+'.'+found[2]);
    return m;
  }
  return {read,validate,template,describe,auto,copy,tidy,limits,levels,terrainKeys,weather,titles,point,dist,cap,wave,count,pack,unpack,id};
})();
if(typeof module!=='undefined')module.exports=MapKit;
