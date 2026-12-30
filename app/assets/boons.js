'use strict';
// A preview uses the actual battle formula, including weather, branches and
// previous boons, on an independent copy. No simulated events are dispatched.
let giftView=null;
function giftStudy(i){
  if(state.phase!=='gift'||state.practice||!Relics[i])return null;
  const sim=new Battle(state.level,cloneWave(state));
  sim.choose(i);
  const list=state.towers.filter(Boolean);
  if(!list.length){
    const [x,y]=battle.realm.pads[0];
    list.push({type:0,level:1,x,y,sample:true});
  }
  const rows=list.map(t=>{
    const args=[t.type,t.level,t.branch];
    return {t,old:battle.stats(...args),next:sim.stats(...args)};
  });
  return {i,owner:state,index:0,rows,gold:sim.data.gold,castles:sim.data.castles};
}
function inspectGift(i){
  if(giftView||state.phase!=='gift')return;
  zoom(1);clearChoice();giftView=giftStudy(i);
}
function acceptGift(){
  const selection=giftView;
  if(!selection||selection.owner!==state||state.phase!=='gift'||state.practice)return;
  giftView=null;if(state.net)Local.act('gift',selection.i);else battle.choose(selection.i);resetRoute();Sound.play('build');save();
}
function boonArt(i,x,y){
  ctx.save();ctx.translate(x,y);
  const rim=['#ffbc79','#93edff','#ffe885'][i];
  glow(0,0,42,rim+'70');
  ellipse(0,0,33,33,grad(-33,33,['#243964','#0b132d']),rim,1.8);
  if(i===0){
    const edge=[[0,-15],[11,-24],[23,-19],[28,-6],[22,6],[0,27],[-22,6],[-28,-6],[-23,-19],[-11,-24],[0,-15]];
    path(edge,grad(-24,27,['#ff9e97','#ee124d','#6e0b38']));path(edge,'#ffd08a',2);
    path([[-26,-6],[-10,-21],[0,-12],[-11,-5]],'#ffccba');
    path([[-26,-6],[-11,-5],[0,24]],'#b7104d');
    path([[26,-6],[12,-5],[0,24]],'#810831');
    path([[-11,-5],[0,-12],[12,-5],[0,22]],'#fb3656');
    path([[0,-12],[12,-20],[24,-7],[12,-5]],'#ff6677');spark(-14,-14,7,white);
  }else if(i===1){
    for(let j=0;j<3;j++){
      const u=-23+j*9;
      path([[-32,u],[-6,u+6],[23,u+10],[4,u+20],[-21,u+11]],['#5fa8dc','#aadfff','#e3ffff'][j]);
    }
    path([[-24,-4],[25,-9],[12,8],[-5,15],[-16,9]],'#f9b132');
    ellipse(1,1,11,12,'#ffd660','#54311f',2);
    ellipse(2,0,5,10,'#101331');ellipse(-1,-4,3,3,white);
    path([[-30,-17],[-6,-12],[29,-16],[21,-8],[-3,-3]],'#ecfcff');
    path([[29,-10],[33,7],[16,16],[23,1]],'#f6a72a');
  }else{
    rect(-23,-18,46,37,8,grad(-18,19,['#f1aa37','#874026','#481a18']),'#ffdb72',2);
    rect(-24,-4,48,6,2,'#fdce5d','#703111');
    for(const u of [-16,12])rect(u,-18,5,36,2,'#ffc952','#78431d');
    rect(-6,-4,12,14,3,'#ffdb6b','#71240d');ellipse(0,2,2.4,3.5,'#62220b');
    coin(-17,17,9);coin(-7,20,8);spark(16,-16,6,white);
  }
  ctx.restore();
}
function giftMenu(){
  const y=H/2-230;
  panel(20,y,380,460);
  label(tr('هدیهٔ پادشاه','ROYAL GIFT'),210,y+42,24,gold);
  label(tr('برای دیدن تأثیر هدیه، آن را لمس کن','Tap a gift to preview its effect'),210,y+78,16,aqua,338);
  Relics.forEach((r,i)=>{
    const top=y+106+i*110;
    tile(39,top,342,95,'dark',14,pressed==='gift'+i);
    boonArt(i,86,top+47);
    label(name(r.name),244,top+30,19,[gold,aqua,'#ffda99'][i],227);
    label(name(r.tip),244,top+63,14,white,230);
    hit('gift'+i,39,top,342,98,()=>inspectGift(i));
  });
}
function giftCircle(t,r,color,dash){
  ctx.setLineDash(dash);
  const x=X(t.x),y=Y(t.y);
  ellipse(x,y,lengthOnField(r),lengthOnField(r),'','#081730',5);
  ellipse(x,y,lengthOnField(r),lengthOnField(r),'',color,2);
  ctx.setLineDash([]);
}
function addedRoad(t,from,to){
  // Clip to a ring in world coordinates so even tiny pieces at a turn are exact.
  ctx.save();
  ctx.beginPath();
  for(const radius of [to,from]){
    ctx.moveTo(X(t.x+radius),Y(t.y));
    ctx.ellipse(X(t.x),Y(t.y),lengthOnField(radius),lengthOnField(radius),0,0,TAU);
  }
  ctx.clip('evenodd');
  for(const road of battle.lanes){
    const pts=[],a={};
    for(let d=0;d<road.length;d+=6){
      road.place(d,a);pts.push([X(a.x),Y(a.y)]);
    }
    road.place(road.length,a);pts.push([X(a.x),Y(a.y)]);
    path(pts,'#0d1a32',8);ctx.setLineDash([5,6]);path(pts,gold,4);ctx.setLineDash([]);
  }
  ctx.restore();
}
function giftPreview(){
  const v=giftView,{t,old,next}=v.rows[v.index],mint=v.i===2;
  buttons.length=0;
  rect(0,0,W,H,0,'#04142955');
  rect(0,0,W,fieldTop,0,'#081931');rect(0,dock,W,H-dock,0,'#07172f');
  label(name(Relics[v.i].name),113,32,20,gold,203);
  if(!mint){
    label(t.sample?tr('نمونهٔ کماندار','Archer example'):name(Towers[t.type].name)+tr('  •  سطح ','  •  Lv ')+num(t.level),302,33,16,white,166);
    ctx.save();ctx.beginPath();ctx.rect(0,fieldTop,W,ground);ctx.clip();
    if(next.range>old.range)addedRoad(t,old.range,next.range);
    giftCircle(t,old.range,aqua,[]);
    if(next.range>old.range)giftCircle(t,next.range,gold,[8,5]);
    ellipse(X(t.x),Y(t.y),17,10,'#ffee7233',gold,2);ctx.restore();
    for(const [index,row] of v.rows.entries()){
      const u=X(row.t.x),w=Y(row.t.y);
      hit('viewTower'+index,u-22,w-36,44,55,()=>v.index=index);
    }
    const metrics=[
      [tr('قدرت','Power'),old.power,next.power],
      [tr('برد','Range'),old.range,next.range],
      [tr('شلیک (ثانیه)','Delay (s)'),old.cd,next.cd],
      [tr('ارتقا','Upgrade'),old.price,next.price]
    ];
    const fmt=(v,j)=>j===3&&!v?tr('کامل','Max'):num(Number(v.toFixed(j===2?3:2)));
    metrics.forEach(([title,a,b],j)=>{
      const x=98+j*91;
      label(title,x,dock+16,13,aqua,87);
      label(fmt(a,j),x,dock+39,15,white,86);
      label(fmt(b,j),x,dock+62,16,b!==a?gold:white,86);
    });
    label(tr('قبل','Now'),29,dock+39,13,white,48);
    label(tr('بعد','After'),29,dock+62,13,gold,48);
    if(v.rows.length>1)button('cycleTower',12,dock+79,170,37,tr('برج بعدی ','Next tower ')+num(v.index+1)+' / '+num(v.rows.length),()=>v.index=(v.index+1)%v.rows.length,'blue',14);
    const note=v.i===1?tr('پیوسته  قبل   •   خط‌چین  بعد','Solid now  •  Dashed after'):tr('افزایش قدرت همهٔ برج‌ها','Power for all towers');
    label(note,v.rows.length>1?298:210,dock+98,14,aqua,222);
  }else{
    label(tr('پاداش همین نبرد','This battle only'),313,32,16,white,183);
    battle.realm.keeps.forEach(([x,y],i)=>{
      const u=Math.max(64,Math.min(356,X(x))),h=Y(y)-45;
      rect(u-59,h-16,118,32,10,'#07172fef',gold);
      heart(u-42,h,9);label('+'+num(v.castles[i]-state.castles[i]),u-16,h,15,gold,35);
      label(num(v.castles[i])+' / '+num(battle.keepLimit()),u+28,h,13,white,55);
    });
    coin(93,dock+30,13);
    label(tr('طلای نبرد  +۲۲۰','Battle gold  +220'),222,dock+30,20,gold,215);
    label(tr('موجودی فعلی  ','Current  ')+num(state.gold)+'     •     '+tr('پس از انتخاب  ','After  ')+num(v.gold),210,dock+65,16,white,385);
    label(tr('ترمیم هر دژ تا سقف جان خودش','Each keep heals up to its own limit'),210,dock+98,15,aqua,375);
  }
  button('backGift',13,H-56,164,44,tr('لغو','Cancel'),()=>giftView=null,'dark',17);
  button('confirmGift',185,H-56,222,44,tr('تأیید هدیه','Confirm gift'),acceptGift,'green',17);
}
