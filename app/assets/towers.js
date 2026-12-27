'use strict';
// Sprite pivots and muzzle coordinates are relative to the foot of the tower.
// Both the preview and the live field use this same composition.
const Bastion=(()=>{
  const accent=['','#c086ff','#ffb834','#65ecff'];
  const head=[.49,.62,.71,.76,.73,.68,.59,.72,.72,.71,.68,.50,.69,.69,.69,.69,.69,.69];
  const muzzle=[.34,.23,0,0,0,0,.4,0,0,0,.27,0,0,0,0,0,0,0];
  const size=lv=>[0,50,57,62][lv];
  function art(k,lv,x,base,span){
    if(k>=12){
      // Reuse the masonry from the illustrated atlas under a dedicated weapon.
      const baseId=[7,5,3,8,1,9][k-12],c=Towers[k].color;
      ctx.save();ctx.translate(x,base);ctx.scale(span/100,span/100);
      art(baseId,lv,0,0,85);
      if(lv>=2)for(const d of [-1,1]){
        path([[d*29,-5],[d*47,-22],[d*40,-49],[d*31,-33]],'#251d37');
        path([[d*33,-10],[d*44,-24],[d*40,-41],[d*36,-27]],c);
      }
      ctx.translate(0,-68);
      ellipse(0,0,26,26,'#101433','#3b2137',6);ellipse(0,0,25,25,'',c,3);
      if(k===12){
        for(let i=0;i<12;i++){ctx.rotate(TAU/12);path([[0,-19],[0,-22]],gold,2)}
        path([[0,-16],[0,0],[10,5]],white,4);
      }else if(k===13){
        for(let i=0;i<6;i++){ctx.rotate(TAU/6);path([[-5,1],[-7,-18],[0,-34],[5,-15],[4,1]],c)}
        ellipse(0,0,9,9,'#c42846',gold,3);
      }else if(k===14){
        for(let i=0;i<3;i++){ctx.rotate(TAU/3);path([[0,0],[0,-23],[13,-32],[8,-17],[13,-9]],c)}
        spark(0,0,8,white);
      }else if(k===15){
        ellipse(-2,0,19,19,c);ellipse(5,-5,16,16,'#161438');spark(8,-4,8,white);
      }else if(k===16){
        path([[-18,13],[-7,-14],[1,-5],[9,-18],[20,13]],c);
        path([[-4,14],[4,3],[-2,-3],[7,-13]],'#762e12',4);
      }else{
        path([[0,-22],[16,0],[0,22],[-16,0],[0,-22]],c,5);spark(0,0,10,white);
      }
      if(lv===3)for(const d of [-1,1])spark(28*d,3,8,gold);
      ctx.restore();return;
    }
    if(lv===1){
      const id=towerIcon(k);
      const h=id<5?span:span*.98;
      sprite(id,x,base-h*.5,span,h);
    }else{
      const row=(lv-2)*3+(k>>2);
      ctx.drawImage(images.forts,(k%4)*192,row*192,192,192,x-span*(lv===2?.55:.5),base-span,span*(lv===2?1.10:1),span);
    }
  }
  function crest(x,y,w,b){
    const c=accent[b];
    ctx.save();ctx.translate(x,y);ctx.scale(w/64,w/64);
    for(const d of [-1,1]){
      ctx.save();ctx.scale(d,1);
      const border='#251733';
      if(b===1){
        // A forked violet wing.
        path([[17,-7],[36,-40],[34,-20],[39,-25],[32,-9],[19,-3]],border);
        path([[21,-9],[34,-33],[31,-16],[36,-20],[30,-10]],c);
        path([[22,-9],[33,-26],[26,-11]],'#fbdaff');
      }else if(b===2){
        // A pair of plated sun shields.
        path([[18,-26],[32,-33],[39,-19],[31,-4],[20,-9]],border);
        path([[20,-25],[31,-31],[37,-19],[30,-7],[22,-10]],'#cc6123');
        path([[20,-25],[31,-31],[37,-19],[23,-15]],c);
        path([[30,-29],[37,-19],[30,-8],[27,-19]],'#ffda5f');
        path([[28,-19],[31,-26],[34,-19],[30,-13]],'#fffcd0');
        path([[30,-13],[28,-19],[34,-19]],'#ff8c35');
      }else{
        // Tall prism lances.
        path([[18,-6],[27,-40],[34,-50],[37,-35],[26,-5]],border);
        path([[21,-8],[29,-39],[33,-46],[34,-35],[25,-8]],c);
        path([[24,-10],[34,-34],[33,-44]],white);
      }
      ctx.restore();
    }
    ctx.restore();
  }
  function paint(k,lv,b,x,y,w,kick=0,flip=false,clock=0){
    const costume=skinActive('ember_towers');
    if(costume){ctx.save();ctx.filter='sepia(.85) saturate(2.8) hue-rotate(328deg)'}
    const col=b?accent[b]:Towers[k].color;
    if(b)crest(x,y,w,b);
    ctx.save();ctx.translate(x,y);if(flip)ctx.scale(-1,1);
    // Keep the masonry stationary. The moving assembly overlaps the fixed
    // parapet, with the pivot just above the joint.
    if(kick&&[0,1,6,10,11].includes(k)){
      const cut=-w*([.37,.42,0,0,0,0,.39,0,0,0,.43,.27][k]);
      ctx.save();ctx.beginPath();ctx.rect(-w,cut-4,2*w,w);ctx.clip();art(k,lv,0,0,w);ctx.restore();
      ctx.save();ctx.translate(0,cut);
      if(k===11)ctx.rotate(.12*kick);else ctx.translate(-kick*(k===1?4:2.6),kick*(k===1?2:1));
      ctx.translate(0,-cut);ctx.beginPath();ctx.rect(-w,-w*1.12,2*w,w*1.12+cut);ctx.clip();
      art(k,lv,0,0,w);ctx.restore();
    }else art(k,lv,0,0,w);
    const cy=-head[k]*w,dx=muzzle[k]*w;
    if(kick>0||clock&&k>=2&&k!==6&&k!==10&&k!==11){
      ctx.save();ctx.globalAlpha=.7;
      glow(dx,cy,9+4*Math.sin(clock*3)**2+kick*9,col+'a9');
      if(kick>.05)spark(dx,cy,4+kick*4,'#ffffdd');
      else if(k!==8)spark(Math.cos(clock*2)*4,cy+Math.sin(clock*3)*3,1.9,'#ffffdd');
      ctx.restore();
    }
    ctx.restore();
    if(costume){ctx.restore();skinSeal(x,y-w*.5,w,'#ffb55a')}
    if(b)insignia(x,y-w*.15,b,w/85);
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
    if(rise){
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
    const {launchX,launchY:my}=anchor(b.type,b.level,span),mx=launchX*(b.face||1);
    const arc=b.type===1?37:b.type===10?17:5;
    return [X(b.x+(b.tx-b.x)*t)+mx*(1-t),Y(b.y+(b.ty-b.y)*t)+my*(1-t)-15*t-arc*Math.sin(Math.PI*t)];
  }
  // Stable art contract for the authoring and gameplay layers.
  function anchor(k,lv,span=size(lv)){
    return {width:span,base:span*.79,launchX:muzzle[k]*span,launchY:5-span*head[k]};
  }
  return {draw,preview,point,anchor};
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
