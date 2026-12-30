'use strict';
// Visual timing is independent of the combat clock and never enters a save.
const Vfx=(()=>{
  function bolt(b,x,y,t){
    const k=b.type,c=Towers[k].color;
    const [u,v]=Bastion.point(b,k===7||k===9?0:t-.02);
    ctx.save();ctx.translate(x,y);ctx.rotate(Math.atan2(y-v,x-u));
    if(detail())glow(0,0,12,c+'b0');
    if(k>=12){
      ctx.rotate(prefs.calm?0:t*6);
      const count=[4,6,3,5,4,2][k-12];
      for(let j=0;j<count;j++){ctx.rotate(TAU/count);path([[0,1],[4,-3],[8,0],[3,1]],c)}
      ellipse(0,0,2.4,2.4,white);
    }else if(k===2){
      path([[-9,0],[-2,-5],[9,0],[-2,5]],'#1685c6');
      path([[-9,0],[-2,-4],[8,0]],'#f6ffff');path([[-2,-4],[8,0],[-2,4]],'#86fcff');
    }else if(k===4){
      path([[5,0],[1,-5],[-10,-6],[-6,-2],[-16,0],[-5,2],[-9,5],[1,4]],'#ff5724');
      ellipse(-1,0,5,3,'#ffb231');path([[4,0],[-7,-1],[-1,2]],'#fffac0');
    }else if(k===5){
      path([[-10,0],[0,-4],[0,4]],'#aede1a');
      ellipse(0,0,4.2,4.2,'#83ba11','#e1ff66');ellipse(1,-1.5,1.5,1,'#fff');
      if(!prefs.calm)ellipse(-11,2,1.6,1.6,'#cbf73a');
    }else if(k===8){
      ctx.rotate(prefs.calm?0:t*4);
      ellipse(0,0,5,5,'#35175a','#d888ff',1.6);
      ctx.beginPath();ctx.arc(0,0,3,-1.6,1.6);ctx.strokeStyle='#ffefff';ctx.lineWidth=1.6;ctx.stroke();
    }else{
      const len=Math.hypot(x-u,y-v);
      if(k===7){
        path([[-len,0],[0,0]],'#ff9b2766',6);
        path([[-len,-1.7],[3,0],[-len,1.7]],'#fffbbd');
        spark(0,0,6,'#fffadc');
      }else{
        path([[-len,0],[0,-2]],'#66edff',1.4);path([[-len,0],[0,2]],'#ffa0ed',1.4);
        path([[-len,0],[0,0]],'#fff',1);path([[5,0],[-3,-4],[-3,4]],'#c8ffff');
      }
    }
    ctx.restore();
  }
  function strike(e,t,x,y){
    const k=e.id,c=e.color,r=3+9*Math.sqrt(t);
    ctx.translate(x,y-14);ctx.rotate(e.spin);
    if(k===5){
      for(let j=0;j<3;j++){ctx.rotate(TAU/3);ellipse(r,0,2,2,'#4e831966',c,1.2)}
    }else if(k===8){
      ellipse(0,0,r,r,'#37154250',c,1.7);spark(0,0,5,'#edd3ff');
    }else{
      const n=k===9?3:k===7?6:4;
      for(let i=0;i<n;i++){
        ctx.rotate(TAU/n);
        path([[r*.35,0],[r,-1.7],[r*(k===6?1.8:1.3),0],[r,1.7]],i%2?c:'#fff7dd');
      }
    }
  }
  function hero(e,t,x,y){
    const k=e.id,c=e.color,dir=X(e.tx)<x?-1:1;
    const ax=x+dir*[20,0,14,18,14,24,0,19,19,15,15,14,12,19,15,11][k],ay=y+[-24,-24,-41,-42,-40,-27,-24,-35,-27,-32,-30,-23,-28,-24,-42,-26][k];
    const dx=X(e.tx)-ax,dy=Y(e.ty)-13-ay,d=Math.hypot(dx,dy);
    ctx.translate(ax,ay);ctx.rotate(Math.atan2(dy,dx));
    if(k===8){
      path([[0,0],[d-6,-3],[d+8,0],[d-6,3]],c);path([[0,0],[d,0]],white,1.3);
    }else if(k===9||k===13){
      const z=d*Math.min(1,t*2);
      ellipse(z,-18*Math.sin(Math.PI*z/Math.max(1,d)),5,5,c,white,1.2);
      if(t>.4)ellipse(d,0,18*t,13*t,c+'55',c,1.6);
    }else if(k===11){
      for(let i=-1;i<2;i++)path([[d,0],[d+7*i,-6],[d+16*i,-12]],c,3);
    }else if(k===12||k===14){
      for(const j of [-1,1]){
        const curve=Array.from({length:12},(_,i)=>[d*i/11,j*Math.sin(i*1.14+t*5)*4]);
        path(curve,c,2);
      }
      spark(d,0,8,white);
    }else if(k===1||k===6||k===10||k===15){
      ctx.translate(d,0);ctx.rotate(k===1?-.7:.5);
      ctx.beginPath();ctx.moveTo(-20,-8);ctx.quadraticCurveTo(3,19,21,-9);
      ctx.quadraticCurveTo(0,8,-20,-8);ctx.fillStyle=c;ctx.fill();
      if(k===6)path([[-12,14],[12,-12]],'#ffe0f4',2);
    }else if(k===7){
      const p=[[0,0],[d*.38,5],[d*.5,-6],[d*.68,2],[d,0]];
      path(p,c,4);path(p,'#fff',1.4);
    }else if(k===2||k===5){
      const r=k===2?5:12;
      path([[0,0],[d,-r],[d*.92,-2],[d+4,0],[d*.9,3],[d,r]],c+'b8');
      path([[0,0],[d,0]],'#fff597',2);
    }else if(k===4){
      for(let j of [-1,1]){
        ctx.beginPath();ctx.moveTo(0,0);ctx.quadraticCurveTo(d/2,j*13,d,0);
        ctx.strokeStyle=c;ctx.lineWidth=2;ctx.stroke();
      }
    }else{
      path([[0,0],[d,0]],c,2);
      if(k===0)path([[d+3,0],[d-8,-4],[d-5,0],[d-8,4]],'#f1ffce');
      else for(let j=0;j<3;j++)spark(d*(.66+j*.17),0,3+j*2,'#e1ffff');
    }
  }
  function rune(k,x,y){
    ctx.save();ctx.translate(x,y);
    ellipse(0,0,7,7,'#111c33ed',Towers[k].color,1.25);
    const stroke=p=>path(p,Towers[k].color,1.7);
    if(k===2)for(let j=0;j<3;j++){stroke([[-5,0],[5,0]]);ctx.rotate(TAU/6)}
    else if(k===12)stroke([[0,-5],[0,0],[4,2]]);
    else if(k===15){ellipse(0,0,5,5,Towers[k].color);ellipse(2,-1,4,4,navy)}
    else if(k===5)ellipse(0,1,3.2,4,Towers[k].color);
    else if(k===7||k===8)spark(0,0,5,Towers[k].color);
    else if(k===14)for(let j=0;j<3;j++){stroke([[0,0],[2,-4],[4,-3]]);ctx.rotate(TAU/3)}
    else{
      const points=({1:[[-4,4],[3,-4],[4,-2]],3:[[2,-5],[-3,0],[2,0],[-2,5]],
        4:[[-3,3],[-4,0],[0,-5],[4,1],[2,4],[-3,3]],6:[[-4,4],[4,-4],[0,-4]],
        9:[[-4,0],[0,-5],[4,0],[0,5],[-4,0]],10:[[-4,4],[0,-5],[4,4],[0,2],[-4,4]],
        11:[[-4,3],[-3,-2],[0,-4],[3,-2],[4,3],[-4,3]],13:[[-5,3],[-3,-3],[0,2],[3,-4],[5,3]],
        16:[[-5,-2],[4,-2],[4,0],[0,0],[0,5]],17:[[0,5],[0,-5],[4,0],[-4,0]]})[k];
      if(points)stroke(points);
    }
    ctx.restore();
  }
  function halo(e,t,x,y){
    const r=e.r*(prefs.calm?1:1-(1-t)**3),rx=lengthOnField(r),ry=rx;
    ellipse(x,y,rx,ry,e.color+'1e',e.color,1.8);
    if(e.mix!==undefined){
      const [a,b]=Fusions[e.mix],d=Math.max(12,rx*.82);
      rune(a,x-d,y);rune(b,x+d,y);
    }
    if(!detail()||prefs.calm)return;
    if(e.pulse){
      for(let j=1;j<=2;j++)ellipse(x,y,rx*(1-j*.19),ry*(1-j*.19),'#0000',e.color+'af',1.4);
    }else if(e.mix!==undefined||e.boss!==undefined){
      const mix=e.mix!==undefined,n=mix?2:5+e.boss;
      for(let i=0;i<n;i++){
        const a=i*TAU/n+t*1.6;
        ctx.beginPath();ctx.ellipse(x,y,rx*.83,ry*.83,0,a,a+TAU/n*.78);
        ctx.strokeStyle=mix?Towers[Fusions[e.mix][i]].color:e.color;
        ctx.lineWidth=mix?3:2;ctx.stroke();
        spark(x+rx*Math.cos(a),y+ry*Math.sin(a),mix?5:3,'#fff3c9');
      }
    }
  }
  return {bolt,hero,halo,strike};
})();
