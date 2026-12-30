'use strict';
const MapPaint=(()=>{
  const K=MapKit,cache=new WeakMap();
  function prop(g,id,x,y,w){
    const key=id<6?'garden':id<12?'district':'civics',i=id%6+(id>=18?6:0),a=images[key],n=a.width/3;
    g.drawImage(a,i%3*n,Math.floor(i/3)*n,n,n,x-w/2,y-w/2,w,w);
  }
  function gate(zone,row,x,y,size){
    const n=zone<6?256:220,u=zone<6?zone-1:zone-6;
    ctx.drawImage(zone<6?images.gates:images.arches,u*n,row*n,n,n,x-size/2,y-size/2,size,size);
  }
  function curves(m){
    if(!cache.has(m))cache.set(m,m.roads.map(a=>{
      if(a.length<2||a.some((p,j)=>j&&!K.dist(p,a[j-1])))return {line:a};
      const lane=makePath(a),line=[],v={};
      for(let d=0;d<lane.length;d+=20){lane.place(d,v);line.push([v.x,v.y])}
      line.push(a.at(-1));return {lane,line};
    }));
    return cache.get(m);
  }
  const swatch=['','#246451','#a65c32','#146489','#553489','#b35479','#9a392d','#715444','#526ba3','#522766'];
  function preview(m,x,y,w,opts={}){
    const h=w*1.5,mini=w<110,bg=images[K.terrainKeys[m.zone]],ink=Chapters[m.zone][3];
    rect(x-1,y-1,w+2,h+2,mini?9:15,swatch[m.zone],ink+'b0',1.5);
    ctx.save();rounded(x,y,w,h,mini?9:15);ctx.clip();
    ctx.translate(x,y);ctx.scale(w/1024,w/1024);
    if(!mini&&bg)ctx.drawImage(bg,0,0,1024,1536);
    if(m.sky===2||m.sky===7)rect(0,0,1024,1536,0,'#23105970');
    const lines=curves(m);
    for(const [i,{line,lane}] of lines.entries()){
      if(line.length<2)continue;
      const active=opts.lane===i;
      path(line,mini?'#0a163697':'#221228bc',mini?98:99);
      path(line,mini?signals[i]:active?'#ffdd81':'#e7b27c',mini?58:82);
      if(!mini){
        path(line,active?'#b76a37':'#a26546',58);
        ctx.setLineDash([13,32]);path(line,signals[i],8);ctx.setLineDash([]);
        if(lane){
          const q={};
          lane.place((Jewel.clock()*142+92)%lane.length,q);
          ellipse(q.x,q.y,15,15,white,signals[i],6);
        }
      }
    }
    if(!mini){
      for(const [i,x,y,n] of m.props.slice().sort((a,b)=>a[2]-b[2]))prop(ctx,i,x,y,[67,93,126][n]);
      for(const p of m.pads){
        ellipse(...p,54,47,'#071d38cd','#a3fce8',6);
        path([[p[0]-22,p[1]],[p[0]+22,p[1]]],'#c5ffe7',10);
        path([[p[0],p[1]-22],[p[0],p[1]+22]],'#c5ffe7',10);
      }
      if(opts.grid){
        for(let x=96;x<937;x+=48)for(let y=144;y<1393;y+=48)ellipse(x,y,3,3,'#fffcd48c');
      }
    }
    for(const [i,a] of m.roads.entries()){
      if(!a.length)continue;
      if(mini)ellipse(...a[0],63,63,signals[i]);
      else{
        gate(m.zone,0,...a[0],173);
        if(m.roads.length>1){
          ellipse(a[0][0],a[0][1]-76,37,37,'#071933',signals[i],5);
          Jewel.text(num(i+1),a[0][0],a[0][1]-74,48,signals[i]);
        }
      }
    }
    for(const p of K.describe(m).keeps){
      if(!m.roads.some(a=>a.length>1&&K.dist(a.at(-1),p)===0))continue;
      if(mini)star(...p,112);else gate(m.castle,1,...p,192);
    }
    if(!mini){
      if(opts.lane!=null){
        const a=m.roads[opts.lane];
        a?.forEach((p,i)=>{
          if(!i||i===a.length-1)ellipse(...p,85,85,'',signals[opts.lane],6);
          else ellipse(...p,33,33,'#131b38',signals[opts.lane],9);
        });
      }
      if(opts.bad)ellipse(...opts.bad,73,73,'#ff444455','#ff5050',11);
      if(m.sky===7)rect(0,0,1024,800,0,grad(0,800,['#41fab07a','#824eff27','#20355300']));
      if([3,4,5,6,7].includes(m.sky)&&!opts.grid){
        const t=Jewel.clock();
        for(let i=0;i<55;i++){
          const u=(42*i+36*t)%1024,v=(77*i+((m.sky===6?-1:1)*t*(m.sky===3?540:80))%1536+1536)%1536;
          if(m.sky===3||m.sky===4)path([[u,v],[u+(m.sky===3?-9:28),v+(m.sky===3?33:6)]],m.sky===3?'#ecffffa0':'#ffce73bb',4);
          else ellipse(u,v,5,5,m.sky===6?'#ff9457':white);
        }
      }
    }
    ctx.restore();
  }
  function banner(y,h,title,sub){
    ctx.save();rounded(12,y,396,h,18);ctx.clip();backdrop(images.cartographer,12,y,396,h);
    const shade=ctx.createLinearGradient(115,0,365,0);
    shade.addColorStop(0,'#07133200');shade.addColorStop(1,'#060f28ca');
    rect(12,y,396,h,0,shade);ctx.restore();
    rect(12,y,396,h,18,'','#eccc8899',1.5);
    Jewel.text(title,300,y+h*.37,23,gold,191,900);
    Jewel.text(sub,300,y+h*.7,14,white,189);
  }
  return {prop,gate,preview,banner};
})();
