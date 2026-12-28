'use strict';
// Sprite pivots and muzzle coordinates are relative to the foot of the tower.
// Both the preview and the live field use this same composition.
const Bastion=(()=>{
  const accent=['','#c086ff','#ffb834','#65ecff'];
  const head=[.49,.62,.71,.76,.73,.68,.59,.72,.72,.71,.68,.50,.625,.697,.651,.687,.705,.622];
  const muzzle=[.34,.23,0,0,0,0,.4,0,0,0,.27,0,0,0,0,0,0,0];
  const size=lv=>[0,50,57,62][lv];
  function art(k,lv,x,base,span,b=0){
    if(b){
      const img=images[evolved[Math.floor(k/6)]];
      Wardrobe.plate(img,[(b-1)*160,k%6*160,160,160],'e'+(3*k+b),x-span/2,base-span,span,span);
      return;
    }
    if(k>=12){
      const s=192;
      Wardrobe.plate(images.vanguard,[(lv-1)*s,(k-12)*s,s,s],k*3+lv,x-span/2,base-span,span,span);
      return;
    }
    if(lv===1){
      const id=towerIcon(k);
      const h=id<5?span:span*.98;
      sprite(id,x,base-h*.5,span,h);
    }else{
      const row=(lv-2)*3+(k>>2);
      Wardrobe.plate(images.forts,[(k%4)*192,row*192,192,192],k*3+lv,x-span*(lv===2?.55:.5),base-span,span*(lv===2?1.10:1),span);
    }
  }
  const evolved=['salvo','zenith','tempest'];
  const assembly=new WeakMap();
  function evolve(t){if(t&&!prefs.calm)assembly.set(t,time)}
  function paint(k,lv,b,x,y,w,kick=0,flip=false,clock=0){
    const costume=skinActive('ember_towers');
    const col=b?accent[b]:Towers[k].color;
    const body=()=>art(k,lv,0,0,w,b);
    ctx.save();ctx.translate(x,y);if(flip)ctx.scale(-1,1);
    // Keep the masonry stationary. The moving assembly overlaps the fixed
    // parapet, with the pivot just above the joint.
    if(kick&&k===1){
      // Move the barrel aperture only. Neither the flag nor the stone drum recoils.
      const p=anchor(k,lv,w,b);
      const x=p.launchX,y=p.launchY-5;
      ctx.save();ctx.beginPath();ctx.rect(-w,-w,w*2,w*2);
      ctx.ellipse(x,y,.17*w,.108*w,-.29,0,TAU);ctx.clip('evenodd');body();ctx.restore();
      ctx.save();ctx.translate(-2.1*kick,.9*kick);
      ctx.beginPath();ctx.ellipse(x,y,.228*w,.162*w,-.29,0,TAU);ctx.clip();body();ctx.restore();
    }else if(kick&&[0,6,10,11].includes(k)){
      const cut=-w*([.37,.42,0,0,0,0,.39,0,0,0,.43,.27][k]);
      ctx.save();ctx.beginPath();ctx.rect(-w,cut-4,2*w,w);ctx.clip();body();ctx.restore();
      ctx.save();ctx.translate(0,cut);
      if(k===11)ctx.rotate(.12*kick);else ctx.translate(-kick*2.6,kick);
      ctx.translate(0,-cut);ctx.beginPath();ctx.rect(-w,-w*1.12,2*w,w*1.12+cut);ctx.clip();
      body();ctx.restore();
    }else body();
    const {launchY,launchX:dx}=anchor(k,lv,w,b),cy=launchY-5;
    if(clock&&k>=12){
      ctx.save();ctx.translate(0,cy);ctx.scale(w/62,w/62);
      const t=clock*(k===14?2.7:1.4),q=Math.sin(t);
      if(k===12){
        ctx.rotate(t);path([[0,3],[0,-7]],'#402217',1.9);ellipse(0,0,1.7,1.7,gold);
      }else if(k===14||k===15){
        ctx.rotate(t);for(let i=0;i<(k===14?3:1);i++){
          ctx.rotate(TAU/3);ctx.beginPath();ctx.arc(0,0,k===14?13:10,0,.78);
          ctx.lineWidth=1.35;ctx.strokeStyle=k===14?'#b5fff3':'#ffdbff';ctx.stroke();
        }
      }else if(k===16&&kick>.08){
        for(let side of [-1,1])path([[side*6,7],[side*15,18],[side*11,19],[side*21,28]],'#ffdd83',1.4);
      }else if(k===13||k===17){
        for(let side of [-1,1])spark(side*(12+q*3),4+side*5*q,2.2,k===13?'#deff7a':'#a4ffff');
      }
      ctx.restore();
    }
    if(kick>0||clock&&k>=2&&k!==6&&k!==10&&k!==11){
      ctx.save();ctx.globalAlpha=.7;
      glow(dx,cy,9+4*Math.sin(clock*3)**2+kick*9,col+'a9');
      if(kick>.05)spark(dx,cy,4+kick*4,'#ffffdd');
      else if(k!==8)spark(Math.cos(clock*2)*4,cy+Math.sin(clock*3)*3,1.9,'#ffffdd');
      ctx.restore();
    }
    ctx.restore();
    if(costume){
      const a=w*.074,cy=y-w*.204;
      ellipse(x,cy,a,a*1.22,'#802814','#ffc764',1.1);
      path([[x-a*.61,cy],[x,cy-a*1.18],[x+a*.66,cy],[x,cy+a*.68]],'#ffde7e');
    }
    if(b){
      insignia(x+w*.28,y-w*.16,b,w/111);
      if(kick>0){
        ctx.save();ctx.globalAlpha=kick;ctx.translate(x+dx*(flip?-1:1),y+cy);
        const n=b===1?3:b===2?1:5;
        for(let j=0;j<n;j++){
          const a=j*TAU/n+k*.39+kick*.5,r=b===2?0:5+8*kick;
          spark(Math.cos(a)*r,Math.sin(a)*r,b===2?9:4,col);
        }
        ctx.restore();
      }
    }
  }
  function preview(k,lv,b,x,y,w){
    paint(k,lv,b,x,y+w*.5,w);
  }
  function draw(t,i){
    const x=X(t.x),y=Y(t.y),k=t.type,lv=t.level,b=t.branch||0;
    const w=Math.min(size(lv),Math.max(41,y-fieldTop+2));
    const clock=prefs.calm||!detail()?0:time+.73*i;
    const pulse=Volley.recoil(t);
    const flip=t.face<0&&[0,1,6,10].includes(k);
    footprint(x,y,w*.395);
    if(slot===i)ellipse(x,y,28,11,'#fcce4352','#fff494',2.5);
    const base=y+5;
    let rise;
    if(clock)for(let j=fx.length-1;j>=0;j--){
      const e=fx[j];if(e.type==='raise'&&e.x===t.x&&e.y===t.y){rise=e;break}
    }
    const stage=(time-assembly.get(t))/.30;
    if(b&&stage>=0&&stage<1&&!prefs.calm){
      paint(k,lv,0,x,base,w,0,flip);
      ctx.save();ctx.globalAlpha=Math.min(1,stage*2.5);
      paint(k,lv,b,x,base-10*(1-stage)**3,w*(1+.08*Math.sin(stage*Math.PI)),0,flip);
      ctx.restore();glow(x,base-w*.52,24,accent[b]+(stage<.7?'76':'32'));
    }else if(rise){
      const u=rise.age/rise.life,sweep=1-(1-u)**2,edge=base-w*sweep;
      if(lv>1)paint(k,lv-1,0,x,base,size(lv-1));
      ctx.save();ctx.beginPath();ctx.rect(x-w,edge,2*w,w+2);ctx.clip();
      paint(k,lv,b,x,base,w);ctx.restore();
      glow(x,edge,w*.55,'#ffb942a0');path([[x-w*.36,edge],[x+w*.36,edge]],'#fff9cd',1.8);
    }else paint(k,lv,b,x,base,w,pulse,flip,clock);
    if(t.stun>0){
      ellipse(x,y-26,23,24,'#381439b8');
      path([[x-6,y-32],[x+6,y-20]],'#ff9687',3);path([[x-6,y-20],[x+6,y-32]],'#ff9687',3);
    }
    const ink=b?accent[b]:['','#d99249','#d8e6f4','#ffcb50'][lv];
    rect(x-lv*5.6-2,y+2,lv*11.2+4,11,5,'#122135ed',ink,1.1);
    for(let j=0;j<lv;j++)star(x+(j-(lv-1)/2)*10.4,y+7.5,5.1);
  }
  function point(b,t){
    const span=Math.min(size(b.level||1),Math.max(41,Y(b.y)-fieldTop+2));
    const {launchX,launchY:my}=anchor(b.type,b.level,span,b.branch),mx=launchX*(b.face||1);
    const arc=b.type===1?37:b.type===10?17:5;
    return [X(b.x+(b.tx-b.x)*t)+mx*(1-t),Y(b.y+(b.ty-b.y)*t)+my*(1-t)-15*t-arc*Math.sin(Math.PI*t)];
  }
  // Stable art contract for the authoring and gameplay layers.
  const tips={0:[[.37,.49],[.35,.59],[.37,.49]],1:[[.09,.73],[.38,.72],[.12,.78]],
    4:[[0,.64],[0,.74],[.22,.73]],6:[[.4,.61],[.39,.63],[.32,.62]],10:[[.16,.71],[.32,.72],[0,.76]]};
  function anchor(k,lv,span=size(lv),b=0){
    const tip=b&&tips[k]?.[b-1];
    return {width:span,base:span*.79,launchX:(tip?tip[0]:muzzle[k])*span,launchY:5-span*(tip?tip[1]:head[k])};
  }
  return {draw,preview,point,anchor,evolve};
})();
const Roles=(()=>{
  const role=[0,0,1,0,0,0,0,0,2,0,0,0,1,0,1,0,0,2];
  const titles=[['ضربه','Damage'],['مهار','Control'],['پشتیبان','Support']];
  const tags=[['تک‌هدف','Solo'],['گروهی','Area'],['کندی','Slow'],['زنجیره','Chain'],['سوزش','Burn'],['سم','Poison'],['نفوذ','Pierce'],['تمرکز','Focus'],['نفرین','Curse'],['پرتو','Split'],['رگبار','Salvo'],['موج','Pulse'],['زمان','Time'],['زخم','Bleed'],['رانش','Push'],['پایانی','Finish'],['لرزه','Quake'],['سپرشکن','Dispel']];
  function mark(k,x,y,r=8){
    const id=role[k],c=[gold,aqua,'#edc2ff'][id];
    ctx.save();ctx.translate(x,y);ctx.scale(r/9,r/9);
    ellipse(0,0,9,9,'#071930',c,1.3);
    if(id===0)path([[-4,5],[0,-6],[4,5],[0,2]],c);
    if(id===1){path([[-4,-5],[4,-5],[-4,5],[4,5],[-4,-5]],c,1.6);path([[-1,3],[1,3]],c,1.5)}
    if(id===2){ellipse(0,0,4.8,4.8,'',c,1.9);ellipse(0,0,1.5,1.5,white)}
    ctx.restore();
  }
  const summary=k=>name(titles[role[k]])+' • '+name(tags[k]);
  return {mark,summary,role};
})();

// Presentation data never enters the battle snapshot or the fixed-step loop.
const Volley=(()=>{
  let pulses=new WeakMap(),pending=new WeakMap(),count=0;
  const history=new Array(256);
  function reset(){
    pulses=new WeakMap();pending=new WeakMap();history.fill(null);count=0;
  }
  function record(type,start,release){
    const hit={type,start,release,impact:null,outcome:'flight'};
    history[count++%history.length]=hit;return hit;
  }
  function start(t,clock){pulses.set(t,{clock,at:time})}
  function out(t,b,clock){
    const start=t&&pulses.get(t);
    pending.set(b,record(b.type,start?.clock??clock,clock));
  }
  function end(b,clock,contact){
    const hit=pending.get(b)||record(b.type,Math.max(0,clock-b.age),Math.max(0,clock-b.age));
    pending.delete(b);
    hit.outcome=contact?'impact':'expired';hit.finish=clock;
    if(contact){hit.impact=clock;Sound.contact(b.type)}
  }
  function instant(t,target,clock){
    const hit=record(t.type,clock,clock);
    hit.outcome='impact';hit.impact=hit.finish=clock;
    Sound.contact(t.type);
  }
  function recoil(t){
    if(prefs.calm)return 0;
    const stamp=pulses.get(t),age=stamp?(time-stamp.at):.15-t.flash;
    if(age>=.15||age<0)return 0;
    return Math.sin(Math.PI*(.15+.85*age/.15));
  }
  return {reset,start,out,end,instant,recoil,log:()=>history.slice(count%256).concat(history.slice(0,count%256)).filter(Boolean)};
})();
