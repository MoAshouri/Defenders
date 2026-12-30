'use strict';
let heroTab=0,returnPage='home';
function initProfile(){
  Treasury.init(prefs);prefs.active??=0;
  prefs.xp=Heroes.roster.map((_,i)=>Math.max(0,Math.min(5900,Number(prefs.xp?.[i])||0)));
  Heroes.prepare(prefs);
}
function equipHero(s,id=prefs.active){
  const h=s.hero;
  Heroes.trainHero(h,prefs,id,Treasury.bonus(prefs.profile,id));
}
function gainXP(outcome){
  if(outcome==='lost')return;
  const h=state.hero;
  const n=Math.max(1,state.cleared-(state.rewardWave??state.cleared-1));
  state.rewardWave=state.cleared;
  const old=prefs.xp[h.id],p=prefs.profile,before=[p.boxes,p.dust,p.xp];
  const goods=Kingdom.reward(prefs.kingdom,n,outcome==='won');
  state.cityLoot=goods.map((v,i)=>v+(state.cityLoot?.[i]||0));
  Treasury.award(prefs.profile,outcome==='won',n,state.rewardBonus||0);
  const value=13*(n-1)+(outcome==='won'?65:13);
  prefs.xp[h.id]=Math.min(5900,prefs.xp[h.id]+value);h.xp=prefs.xp[h.id];
  if(state.ally){
    const z=state.ally;
    prefs.xp[z.id]=Math.min(5900,prefs.xp[z.id]+value);z.xp=prefs.xp[z.id];
  }
  const tally=state.earnings??={boxes:0,dust:0,xp:0,hero:0,from:Heroes.rank(old)};
  tally.boxes+=p.boxes-before[0];tally.dust+=p.dust-before[1];
  tally.xp+=p.xp-before[2];tally.hero+=h.xp-old;
  if(outcome==='won')return {...tally,to:Heroes.rank(h.xp),goods:state.cityLoot};
}
function openHall(){
  heroTab=prefs.active;returnPage=page;page='hall';overlay='';Vanguard.focus(heroTab);
}
const heroCuts=new Set(['crimson','celestials']);
function heroCrop(key,cell){
  const r=cell>>2,c=cell%4;
  if(key!=='heroes')return [c*320,r*320,320,320];
  const rows=[0,310,609,919,1254],col=[[0,306,618,938,1254],[0,301,616,904,1254],[0,292,609,932,1254],[0,291,619,900,1254]][r];
  return [col[c],rows[r],col[c+1]-col[c],rows[r+1]-rows[r]];
}
const echoes=[['نیش جاودان','Evervenom'],['موج سکوت','Stillness'],['داغ ابدی','Brand of fire'],['مه سرما','Winter mist']];
function ultimateName(i,echo=false){return name(echo?echoes[i%4]:Heroes.roster[i][6])}
function astralSeal(i,x,y,r,progress){
  const a=Heroes.affinity[i],c=Heroes.roster[i][1],t=prefs.calm?.32:progress;
  ctx.save();ctx.translate(x,y);ctx.rotate(t*(a%2?1:-1)*1.8);
  const n=5+i%4,R=r*(.7+.26*Math.sin(t*Math.PI));
  glow(0,0,R,c+'54');
  ellipse(0,0,R,R,'',c,1.8);ellipse(0,0,R*.89,R*.89,'',gold,1);
  for(let j=0;j<n;j++){
    ctx.rotate(TAU/n);
    const k=R*(.54+.07*a);
    path([[-R*.28,k],[0,R],[R*.28,k],[0,R*.33],[-R*.28,k]],c,1.6);
    spark(0,R,R*.088,j%2?gold:white);
  }
  ctx.restore();
}
function heroSkin(i){
  const a=prefs.legends[i];
  if(a.skin==='crimson'&&(a.chapter>=3||market.owned.includes('hero_epic')))return a.skin;
  if(a.skin==='celestials'&&(Heroes.rank(prefs.xp[i])===60||market.owned.includes('hero_legendary')))return a.skin;
  return '';
}
function heroArt(i,x,y,size,lv=1,pose=null,override=null){
  const skin=override??(market.preview?'':heroSkin(i)),special=heroCuts.has(skin)&&!!images[skin];
  const key=special?skin:i>=8?'champions':'heroes',hue=Heroes.roster[i][1];
  const cell=special?i:i%8+(lv>=20?8:0),mid=({heroes:60,champions:140,crimson:160,celestials:180})[key]+cell;
  const costume=!special&&!override&&skinActive('aurora_heroes');
  if(costume)glow(x,y,size*.6,'#8affee66');
  if(lv>=10||special){
    glow(x,y,size*.68,special?(skin==='crimson'?'#ff512395':'#ffd874af'):hue+'85');
    if(!special)ellipse(x,y,size*.47,size*.46,'',lv>=30?gold:hue,Math.max(1,size*.012));
  }
  const t=prefs.calm?0:time;
  if(special&&size>=48&&detail()){
    const sun=skin==='celestials',c=sun?'#ffed9e':'#ff9368';
    for(let j=0;j<(size>100?10:5);j++){
      const a=j*2.4+t*(sun?.78:-.56);
      spark(x+Math.cos(a)*size*.49,y+Math.sin(a)*size*.46,size*(.022+.011*Math.sin(j+t*3)),c);
    }
  }
  let box=heroCrop(key,cell);
  const img=costume?Wardrobe.material(images[key],box,mid,true):images[key];
  if(costume)box=[0,0,img.width,img.height];
  const scale=size/Math.max(box[2],box[3]),w=box[2]*scale,h=box[3]*scale;
  const cy=y+(size-h)/2;
  if(pose&&!prefs.calm)Motion.draw(mid,img,box,x,cy,w,h,pose.flip,pose);
  else{
    ctx.save();ctx.translate(x,cy);if(pose?.flip)ctx.scale(-1,1);
    ctx.drawImage(img,...box,-w/2,-h/2,w,h);ctx.restore();
  }
  if(costume)spark(x+(pose?.flip?1:-1)*size*.26,y+size*.17,size*.047,'#a0ffed');
  if(special&&size>=50)spark(x+(pose?.flip?-1:1)*size*.29,y-size*.24,size*(.039+.019*Math.cos(t*4)),white);
  if(lv>=30)insignia(x-size*.39,y+size*.33,lv===60?3:2,size/96);
}
const heroLand=['jade','rose','lava','snow','night','lava','dune','coral','dune','jade','coral','rose','rose','lava','night','snow'];
function commandButton(sy){
  const h=state.net?Local.mine():state.hero,active=h.life>0;
  tile(153,sy,46,48,!active&&h.cool>0?'dark':'green',10,aim==='hero');
  heroArt(h.id,176,sy+22,43,Heroes.rank(h.xp));
  if(!active&&h.cool>0){
    rect(154,sy,44,47,10,'#08132fad');label(num(Math.ceil(h.cool)),176,sy+24,18);
  }
  hit('hero',148,sy,58,58,()=>{
    if(!active&&h.cool>0){inform(tr('قهرمان در حال بازیابی است','Hero recovering'));return}
    const was=aim;clearChoice();aim=was!=='hero'?'hero':false;
  });
  const col=Heroes.roster[h.id][1];
  if(active){
    const y=sy+2;
    rect(211,y,55,49,12,'#051932eb',h.energy>=100?gold:col,1.6);
    star(239,y+14,11,h.energy>=100);label(num(Math.floor(h.energy))+tr('٪','%'),239,y+36,12,gold,41);
    hit('ultimate',210,sy,58,58,()=>{
      if(state.net?Local.act('ult'):battle.ultimate())save();
      else inform(ultimateName(h.id,h.echo)+'  '+num(Math.floor(h.energy))+tr('٪','%'));
    });
  }
}
function partnerBar(){
  const h=state.ally,live=h.life>0,y=fieldTop-51;
  rect(0,y-1,W,52,0,'#0c1435');
  rect(9,y+2,150,44,12,aim==='ally'?'#356968':'#202952',aim==='ally'?gold:Heroes.roster[h.id][1]);
  heroArt(h.id,34,y+24,42,Heroes.rank(h.xp));
  label(h.cool>0&&!live?num(Math.ceil(h.cool))+tr(' ثانیه','s'):live?tr('حرکت همراه','Move ally'):tr('ورود همراه','Deploy ally'),105,y+24,14,white,97);
  hit('partner',8,y,152,48,()=>{
    if(!interactive()||h.cool>0&&!live)return;
    const old=aim;clearChoice();aim=old==='ally'?false:'ally';
  });
  const both=live&&state.hero.life>0&&h.energy>=60&&state.hero.energy>=60;
  Jewel.cta('allyUlt',167,y+2,102,43,tr('ویژه ','Ult ')+num(Math.floor(h.energy))+'%',()=>{
    if(interactive()&&Heroes.ultimate(battle,h)){clearChoice();save()}
    else inform(tr('همراه فعال و ۱۰۰ انرژی لازم است','Deploy ally and charge 100 energy'));
  },live&&h.energy>=100?'sun':'ink',14);
  Jewel.cta('combo',277,y+2,134,43,tr('پیوند  ','Link  ')+num(Math.floor(Math.min(60,h.energy,state.hero.energy)))+' / '+num(60),()=>{
    if(interactive()&&Heroes.join(battle)){clearChoice();save()}
    else inform(tr('هر دو قهرمان را با ۶۰ انرژی وارد میدان کن','Deploy both heroes with 60 energy each'));
  },both?'sea':'plum',14);
}
function ranger(h=state.hero){
  if(h.life<=0&&!h.fallen)return;
  const x=X(h.x),y=Y(h.y),col=Heroes.roster[h.id][1];
  const t=prefs.calm?0:state.clock,walking=Math.hypot((h.tx??h.x)-h.x,(h.ty??h.y)-h.y)>3;
  const strike=Math.max(0,h.flash/.22),ult=(h.ultimatePose||0)/.42;
  const wind=h.preparing&&h.cd>0?1-h.cd/.16:0;
  const pose={phase:(h.stride||0)/29,t,gait:walking?1:0,flip:h.facing<0,wind,
    strike:Math.max(strike,ult),fall:h.fallen>0?1-h.fallen/.78:0,hit:Math.max(0,((h.hurt||0)-.36)/.12)};
  footprint(x,y,19);
  const aura=Collection.active('aura');
  if(aura)Jewel.aura(aura,x,y,25);
  ellipse(x,y,21,6,'#081b3688',col,1.8);
  ctx.save();ctx.translate(x,y);
  if(h.fallen>0){ctx.globalAlpha=h.fallen/.78;if(!prefs.calm)ctx.rotate((h.facing||1)*pose.fall*.85)}
  if(ult&&prefs.quality)glow(0,-24,39,col+'b9');
  heroArt(h.id,0,h.id===5?-30:-24,55,Heroes.rank(h.xp),pose);
  if(!prefs.calm&&strike&&prefs.quality){
    ctx.scale(h.facing||1,1);ctx.globalAlpha=strike;
    if([1,6,7,8,10,11,15].includes(h.id)){
      ctx.beginPath();ctx.arc(4,-25,24,-1.23,1.36-strike*.53);
      ctx.strokeStyle=col;ctx.lineWidth=4;ctx.stroke();
      ctx.strokeStyle='#fff9dd';ctx.lineWidth=1.5;ctx.stroke();
    }else{
      const px=[20,0,14,18,14,24,0,19,0,16,0,0,19,22,17,0][h.id],py=[-24,0,-41,-42,-40,-27,0,-35,0,-32,0,0,-30,-25,-42,0][h.id];
      glow(px,py,14,col+'ca');spark(px,py,6,'#fff5cd');
    }
  }
  ctx.restore();
  if(h.life<=0)return;
  for(let i=0;i<h.bones;i++)sprite(40,x+32*Math.cos(t+i*TAU/h.bones),y-6+12*Math.sin(t+i*TAU/h.bones),25,25);
  if(h.ward>0)rect(x-18,y+3,Math.min(36,80*h.ward/h.max),2,1,aqua);
  rect(x-18,y+6,36,7,3,'#0e293e');rect(x-18,y+6,36*h.health/h.max,3,1,'#6bfbc3');
  rect(x-18,y+10,36*Math.min(1,h.life/(h.talents?.[1]>=2?21:18)),3,1,gold);
}
