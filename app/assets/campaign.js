'use strict';
// Coordinates are in the illustrated world's space. Buttons use the same
// projection as the road, even while the world is being dragged.
const landmarks=[
  [398,1420],[619,1290],[491,1169],
  [350,1057],[529,1002],[663,924],[471,859],
  [556,792],[684,736],[480,686],[334,634],
  [481,568],[667,520],[517,469],[349,414],
  [513,361],[675,324],[511,275],[342,227],
  [501,176],[668,139],[504,89],[357,64]
];
const gates=[[676,1138],[327,925],[667,635],[334,531],[328,333],[666,47]];
// The first canvas keeps its old coordinate system. The northern landscapes
// extend it upward. Each road entry is an x-coordinate in a painted valley.
const summitY=-5728;
const ascents=[
  // First stage ordinate, last ordinate, path, side gate.
  [-34,-1322,[469,568,511,409,483,586,541,433,480,587,538,439,487,573,515,422,506],[688,-1190]],
  [-1410,-2768,[587,520,425,487,588,553,446,492,579,519,433,500,607,535,436,507,589,508,410,484],[688,-2680]],
  [-2860,-4242,[593,517,415,491,581,510,408,486,597,532,420,490,619,539,430,507,597,520,423,512],[691,-4136]],
  [-4330,-5560,[582,504,406,485,612,524,402,493,586,518,436,515,628,540,403,496,604,514,412,516],[682,-5486]]
];
for(const [first,last,xs,gate] of ascents){
  xs.forEach((x,j)=>landmarks.push([x,Math.round(first+(last-first)*j/(xs.length-1))]));
  gates.push(gate);
}
const chart={x:512,y:0,z:1,list:false,stage:0,secret:false};
const chartHeight=()=>H-236;
const projectChart=([x,y])=>[210+(x-chart.x)*chart.z*.78,112+(y-chart.y)*chart.z];
const tally=c=>chapterIndex(c).reduce((a,i)=>a+prefs.stars[i],0);
function boundChart(){
  const dx=210/(chart.z*.78);
  chart.x=Math.max(dx,Math.min(1024-dx,chart.x));
  chart.y=Math.max(summitY,Math.min(1536-chartHeight()/chart.z,chart.y));
}
function focusChart(c,target){
  const ids=chapterIndex(c),visit=target??prefs.mapVisits?.[c],half=chartHeight()/(2*chart.z);
  const dest=ids.includes(visit)?visit:c<6?null:ids.includes(saved?.level)?saved.level:
    ids.find(i=>!prefs.ratings[prefs.difficulty][i])??ids[ids.length-1];
  chart.x=512;
  const mid=dest==null?(landmarks[ids[0]][1]+landmarks[ids[ids.length-1]][1])/2:landmarks[dest][1];
  // Leave room above the first stop on a long road, while showing the route ahead.
  const lead=c>=6&&dest===ids[0]?Math.min(half-80,half*.55):0;
  chart.y=mid-half-lead;
  boundChart();
}
function panChart(dx,dy){
  chart.x-=dx/(chart.z*.78);chart.y-=dy/chart.z;boundChart();
  if(dy){
    const bottom=1536-chartHeight()/chart.z;
    const pos=chart.y+.5*chartHeight()/chart.z;
    const nearest=landmarks.reduce((i,pt,j)=>Math.abs(pt[1]-pos)<Math.abs(landmarks[i][1]-pos)?j:i,0);
    chapter=chart.y<=summitY+1?Chapters.length-1:chart.y>=bottom-1?0:Realms[nearest].chapter;
  }
  pacing.dirty=true;
}
function rememberChart(){
  if(prefs.chapter!==chapter){prefs.chapter=chapter;write('options',prefs)}
}
function cycleZoom(){
  const center=chart.y+chartHeight()/(2*chart.z);
  chart.z=chart.z===1?1.36:chart.z>1?.77:1;
  chart.y=center-chartHeight()/(2*chart.z);boundChart();
}
let fogBrush;
function mist(x,y,scale,alpha){
  if(!fogBrush){
    fogBrush=document.createElement('canvas');
    fogBrush.width=412;fogBrush.height=160;
    const g=fogBrush.getContext('2d');
    for(let i=0;i<42;i++){
      const a=i/42,x=45+a*324,y=94-Math.sin(a*Math.PI)*29+12*Math.sin(i*31.7);
      const r=36+17*Math.cos(i*23.1)+Math.sin(a*Math.PI)*15;
      const shade=g.createRadialGradient(x,y-r*.21,0,x,y,r);
      shade.addColorStop(0,'#ffffffc0');shade.addColorStop(.55,'#deecfa9c');shade.addColorStop(1,'#a4bfd500');
      g.fillStyle=shade;g.fillRect(x-r,y-r,2*r,2*r);
    }
  }
  ctx.save();ctx.globalAlpha=alpha;
  ctx.drawImage(fogBrush,x-103*scale,y-40*scale,206*scale,80*scale);ctx.restore();
}
function drawPass(a,b,on){
  if(a[1]<85||b[1]>H-55)return;
  ctx.save();const dx=b[0]-a[0],dy=b[1]-a[1];
  ctx.beginPath();ctx.moveTo(...a);ctx.bezierCurveTo(a[0]+dx*.16,a[1]+dy*.72,b[0]-dx*.17,b[1]-dy*.65,...b);
  ctx.lineCap='round';ctx.lineWidth=7;ctx.strokeStyle='#411b21b5';ctx.stroke();
  ctx.setLineDash([3,8]);ctx.strokeStyle=on?'#fff08c':'#f6ead5';ctx.lineWidth=3.6;ctx.stroke();ctx.restore();
}
function marker(i,x,y){
  if(y<69||y>H-25||x<-42||x>462)return;
  const r=Realms[i],c=r.chapter,last=Realms[i+1]?.chapter!==c;
  const stars=prefs.ratings[prefs.difficulty][i],active=chapter===c;
  const tick=prefs.calm?0:time,dy=Math.sin(tick*2+i);
  if(prefs.mapVisits?.[c]===i)ellipse(x,y,30,30,'#39280982','#ffdb7f',2);
  const radius=active?22:17,ink=stars?gold:active?aqua:'#a2acbc';
  if(!prefs.discovered[i]&&i&&!prefs.stars[i-1])mist(x+dy*6,y,.71,active?.34:.53);
  if(active&&!stars&&chapterIndex(c).find(n=>!prefs.ratings[prefs.difficulty][n])===i){
    const pulse=prefs.calm?0:dy;
    ellipse(x,y,radius+5+pulse*2,radius+5+pulse*2,'#7c401f44','#ffdc78',1.8);
    if(!last){
      const py=y-radius-14+pulse*2;
      path([[x-8,py-5],[x,py+3],[x+8,py-5]],'#68300f',6);
      path([[x-8,py-6],[x,py+2],[x+8,py-6]],gold,3.8);
    }
  }
  if(last){
    glow(x,y-8,43,Chapters[c][3]+'b5');
    relicArt(14,x,y-19+dy*1.6,64);
  }
  ellipse(x,y+3,radius+2,radius+2,'#432610','#3b211c',2);
  ellipse(x,y,radius,radius,grad(y-radius,y+radius,stars?['#c3761f','#602111']:['#235a83','#081933']),ink,2.4);
  ellipse(x,y,radius-4,radius-4,'','#ffffff4f',.9);
  label(num(i+1),x,y,active?18:15,white,radius*1.65);
  if(stars||active){
    rect(x-26,y+radius-5,52,15,7,'#08132eeb','#ab8c50');
    for(let n=0;n<3;n++)star(x+(n-1)*15,y+radius+2,6.6,n<stars);
  }
  if(stars||saved?.level===i){
    const flag=stars?'#63ec8c':'#ffb53b',u=x+radius-2;
    path([[u,y-11],[u,y-39]],'#5a2916',3);
    path([[u,y-39],[u+20,y-36+dy*3],[u+13,y-31],[u+20,y-24+dy*3],[u,y-26]],flag);
  }
  if(y>=135&&y<=H-151&&x>15&&x<405){
    hit('play'+i,Math.max(0,x-26),y-23,Math.min(W,x+26)-Math.max(0,x-26),50,()=>brief(i,false));
  }
}
function drawGate(c,pt){
  const [u,y]=projectChart(pt),n=tally(c),open=n>=3;
  if(u<0||u>W||y<137||y>H-155)return;
  // Keep a portal's plate and its touch target on screen at maximum zoom.
  const x=Math.min(W-27,Math.max(27,u));
  if(!open)mist(x,y,.49,.78);
  else glow(x,y,39,'#b241fff0');
  ctx.globalAlpha=open?1:.6;
  relicArt(15,x,y-5+(prefs.calm?0:Math.sin(time*2)*2),50);ctx.globalAlpha=1;
  rect(x-24,y+14,48,18,8,'#180f31','#ce92ff');
  if(open){
    const score=prefs.portals[prefs.difficulty][c];
    if(score)for(let k=0;k<3;k++)star(x+14*(k-1),y+23,6,k<score);
    else label(tr('راز','Secret'),x,y+23,11,white,45);
  }else{star(x-13,y+23,6);label(num(n)+' / '+num(3),x+6,y+23,11,gold,28)}
  hit('gate'+c,x-23,y-24,46,55,()=>{const ids=chapterIndex(c);brief(ids[ids.length-1],true)});
}
function modeButton(x,y,w){
  const d=prefs.difficulty;
  button('difficulty',x,y,w,37,name(Chronicle.modes[d]),()=>{
    prefs.difficulty=(d+1)%3;write('options',prefs)
  },['green','orange','red'][d],15);
}
// Cache only the feathered overlaps, never a full-height bitmap.
const scrollLayers=[['worldmap',0,1536,0],['voyage',-2896,2944,48],['summit',summitY,2944,112]];
const cloudEdges=new Map();
function drawScroll(){
  const left=projectChart([0,0])[0],width=1024*chart.z*.78;
  for(const [key,top,height,blend] of scrollLayers){
    const end=top+height;
    if(end<chart.y||top>chart.y+chartHeight()/chart.z)continue;
    const img=images[key],opaque=height-blend,src=img.height*opaque/height;
    const y=projectChart([0,top])[1],edge=y+opaque*chart.z;
    ctx.drawImage(img,0,0,img.width,src,left,y,width,opaque*chart.z+.6);
    if(!blend||edge>H-123)continue;
    if(!cloudEdges.has(key)){
      const band=document.createElement('canvas');
      band.width=img.width;band.height=Math.ceil(img.height-src);
      const g=band.getContext('2d');
      g.drawImage(img,0,src,img.width,img.height-src,0,0,band.width,band.height);
      const mask=g.createLinearGradient(0,0,0,band.height);
      mask.addColorStop(0,'#fff');mask.addColorStop(1,'#ffffff00');
      g.globalCompositeOperation='destination-in';g.fillStyle=mask;g.fillRect(0,0,band.width,band.height);
      cloudEdges.set(key,band);
    }
    ctx.drawImage(cloudEdges.get(key),left,edge,width,blend*chart.z);
  }
}
function stageSelect(){
  if(chart.list)return cardSelect();
  boundChart();
  ctx.fillStyle=navy;ctx.fillRect(0,0,W,H);
  ctx.save();ctx.beginPath();ctx.rect(0,112,W,chartHeight());ctx.clip();
  drawScroll();
  ctx.fillStyle=grad(112,H-124,['#0d152369','#11173404','#101b230c','#0a1a3689']);ctx.fillRect(0,112,W,chartHeight());
  for(let k=Math.floor((chart.y-230)/178);k<=Math.ceil((chart.y+chartHeight()/chart.z-70)/178);k++){
    const py=145+k*178;
    if(py<summitY||py>1536)continue;
    if(prefs.discovered.some((d,i)=>d&&i<landmarks.length&&Math.abs(landmarks[i][1]-py)<116))continue;
    const [u,v]=projectChart([k%2?277:742,py]);
    mist(u+(prefs.calm?0:Math.sin(time*.23+k)*32),v,1.08,py<0?.33:.67);
  }
  const pts=landmarks.map(projectChart);
  for(let i=1;i<pts.length;i++)drawPass(pts[i-1],pts[i],!!prefs.stars[i-1]);
  pts.forEach(([u,v],i)=>marker(i,u,v));
  gates.forEach((g,c)=>drawGate(c,g));
  ctx.restore();
  ctx.fillStyle=grad(0,112,['#153659','#071628','#0e2443']);ctx.fillRect(0,0,W,112);
  button('back',11,11,44,40,'',()=>page='home','dark');
  path([[37,21],[27,31],[37,41]],white,3);
  heroShield(84,31,45);
  hit('heroes',61,7,48,49,openHall);
  label(name(Chapters[chapter]),207,31,21,gold,183);
  modeButton(312,12,95);
  button('list',11,63,79,36,tr('فهرست','List'),()=>chart.list=true,'blue',14);
  label(tr('سرزمین ','Realm ')+num(chapter+1)+'   •   '+num(tally(chapter))+' / '+num(chapterIndex(chapter).length*3),199,82,15,white,169);
  star(298,81,10);
  button('atlasZoom',327,63,80,36,num(Math.round(chart.z*100))+tr('٪','%'),cycleZoom,'dark',14);
  path([[0,111],[420,111]],gold,2);
  realmBar();
}
function realmBar(){
  const top=H-124;
  ctx.fillStyle=grad(top,H,['#24496a','#0d2541','#040f27']);ctx.fillRect(0,top,W,124);
  path([[0,top],[420,top]],gold,2);
  Chapters.forEach((data,i)=>{
    const x=6+i%5*82,y=top+4+Math.floor(i/5)*60,on=chapter===i,c=data[3];
    rect(x,y,78,55,13,grad(y,y+55,on?['#875220','#472410']:['#153558','#06192f']),on?gold:c+'75',on?2.1:1);
    const cx=x+39;
    label(num(i+1),cx,y+17,18,on?gold:white,34);
    const n=tally(i);
    if(n){star(cx-14,y+39,7);label(num(n),cx+7,y+39,13,gold,32)}
    else path([[x+21,y+39],[x+56,y+39]],c,2);
    hit('chapter'+i,x,y,78,58,()=>{chart.z=1;chart.list=false;moveChapter(i)});
  });
}
function remember(i){
  const c=Realms[i].chapter;
  const visits=prefs.mapVisits??={};
  if(visits[c]!==i){visits[c]=i;write('options',prefs)}
}
// The optional quick list shares the same destination as the continuous map.
function frontierList(){
  const ids=chapterIndex(chapter),area=Regions[chapter-6];
  ctx.fillStyle=navy;ctx.fillRect(0,0,W,H);
  drawScroll();
  ctx.fillStyle=grad(0,H,['#071a34fa','#08193399','#06172cef']);ctx.fillRect(0,0,W,H);
  button('back',10,10,49,46,'',()=>page='home','dark');
  path([[39,22],[29,33],[39,44]],white,3);
  label(name(area.title),185,33,21,area.title[3],227);modeButton(306,14,104);
  button('map',11,66,93,42,tr('نقشه','Map'),()=>{chart.list=false;focusChart(chapter)},'blue',15);
  label(name(area.rule),258,87,14,white,288);
  const y=H-192,h=Math.min(105,(y-121)/5-6);
  ids.forEach((stage,j)=>{
    const x=12+(j%4)*101,top=119+Math.floor(j/4)*(h+6),v=prefs.ratings[prefs.difficulty][stage];
    tile(x,top,92,h,'dark',11,prefs.mapVisits?.[chapter]===stage);
    label(num(stage+1),x+46,top+h*.37,18,v?gold:white,69);
    for(let s=0;s<3;s++)star(x+46+(s-1)*17,top+h*.75,7,v>s);
    hit('play'+stage,x,top,92,h,()=>{chart.list=false;focusChart(chapter,stage);brief(stage,false)});
  });
  button('gate'+chapter,38,y,344,58,'',()=>brief(ids[ids.length-1],true),'purple');
  relicArt(15,76,y+28,45);
  label(name(area.challenge[0])+'  •  '+num(tally(chapter))+' ★',224,y+29,16,gold,235);
  realmBar();
}
function brief(i,secret){
  chapter=Realms[i].chapter;rememberChart();
  if(!secret)remember(i);
  chart.stage=i;chart.secret=secret;overlay='brief';
}
function retryBattle(){if(state.custom)return Workshop.retry();if(state.practice)return practiceWave();if(state.trial)return Arena.retry();start(state.level,null,state.difficulty,state.secret)}
function launchBrief(){start(chart.stage,null,prefs.difficulty,chart.secret)}
function storyPanel(ending){
  buttons.length=0;ctx.fillStyle='#020b20cf';ctx.fillRect(0,0,W,H);
  const i=ending?state.level:chart.stage,r=Realms[i],c=r.chapter,y=H/2-270;
  const age=prefs.calm?2:time-victoryAt;
  const secret=ending?state.secret:chart.secret,d=ending?state.difficulty:prefs.difficulty;
  const locked=secret&&tally(c)<3;
  const resume=saved&&saved.level===i&&!!saved.secret===secret&&(saved.difficulty||0)===d;
  const title=secret?Chronicle.zones[c][0]:r.name;
  panel(17,y,386,540);
  label(name(Chapters[c])+'   •   '+(secret?tr('دروازهٔ پنهان','Hidden gate'):tr('مرحله ','Stage ')+num(i+1)),210,y+30,15,aqua,349);
  label(ending?tr('پیروزی در ','Victory at ')+name(title):name(title),210,y+66,24,gold,346);
  const top=y+93;
  ctx.save();rounded(35,top,350,193,15);ctx.clip();
  const img=terrain(i,true);
  backdrop(img,35,top,350,193,.43);
  ctx.fillStyle=grad(top,top+193,['#06112e19','#04153126','#081326de']);ctx.fillRect(35,top,350,193);
  const id=ending?state.hero.id:resume?saved.hero?.id||0:prefs.active;
  const bob=prefs.calm?0:Math.sin(time*2.7)*3;
  if(ending){
    const prize=Collection.active('victory');
    if(prize)Jewel.fest(prize,35,top,350,193);
    if(prefs.quality&&!prefs.calm&&age<1.6){
      for(let j=0;j<20;j++){
        const a=TAU*j/20,r=32+age*(85+j%4*17);
        spark(210+Math.cos(a)*r,top+90+Math.sin(a)*r*.67+age*age*22,5*(1-age/1.6),j%2?gold:white);
      }
    }
    glow(210,top+87,144,'#ffb33fc4');
    heroArt(id,210,top+86+bob,161,Heroes.rank(prefs.xp[id]));
    for(let n=0;n<3;n++){
      const t=Math.min(1,Math.max(0,(age-.11-.15*n)*4.8)),on=n<starsWon()&&t>0;
      const x=210+49*(n-1),y=top+164-(n===1?9:0);
      if(on)glow(x,y,33,'#ffbe41a0');
      star(x,y,21+(on?7*Math.sin(t*Math.PI):0),on);
    }
  }else if(secret)relicArt(15,210,top+86+bob,148);
  else{
    heroArt(id,104,top+103+bob,124,Heroes.rank(prefs.xp[id]));
    sprite(bossOf(i).icon,302,top+94-bob,151,154,true);
  }
  ctx.restore();rect(35,top,350,193,15,'',Chapters[c][3],1.6);
  if(ending){
    const next=!secret&&i+1<Realms.length;
    const line=secret?name(Chronicle.zones[c][1]):!next||Realms[i+1].chapter!==c?name(Chronicle.text[c][2]):
      tr('مقصد بعدی   •   ','Next stop   •   ')+name(Realms[i+1].name);
    label(line,210,y+301,14,white,348);
    const life=state.castles.map(h=>num(h)+' '+tr('از','of')+' '+num(battle.keepLimit())).join('  •  ');
    label((starsWon()===3?tr('بی‌نقص','Perfect'):tr('جان دژ','Keep HP'))+'   '+life+'    •    '+tr('شکار ','Kills ')+num(state.kills),210,y+324,14,aqua,340);
    if(age<.72){
      label(tr('برای نمایش پاداش لمس کن','Tap for rewards'),210,y+438,17,gold);
      hit('reveal',0,0,W,H,()=>victoryAt=time-2);return;
    }
    const a=payout;
    if(a){
      rect(35,y+337,350,61,10,'#041831ed','#b993534d');
      const u=Math.min(1,(age-.72)*3.1);
      if(u<1){
        hit('reveal',0,0,W,H,()=>victoryAt=time-2);
        glow(56+305*u,y+369,26,'#ffca5575');
      }
      relicArt(6,54,y+353,27);label(num(a.boxes),82,y+353,14,gold,27);
      relicArt(8,114,y+353,27);label(num(a.dust),144,y+353,14,gold,31);
      heroArt(id,182,y+353,25,Heroes.rank(prefs.xp[id]));
      label('+'+num(a.hero),219,y+353,14,white,43);
      label(tr('تجربهٔ فرمانده ','HQ XP ')+num(a.xp),309,y+353,14,aqua,128);
      label(tr('سطح قهرمان ','Hero Lv ')+num(a.from)+(a.to>a.from?tr(' به ',' to ')+num(a.to):''),115,y+382,14,a.to>a.from?gold:white,145);
      if(a.goods)City.amounts(a.goods,286,y+382,164);
    }
    if(age>=1.06){
      plaque('postcard',116,top+16,188,tr('کارت پیروزی','Victory card'),()=>Postcard.open(),gold,'#4f3e68');
    }
    if(!secret&&(!next||Realms[i+1].chapter!==c)){
      const finish=next?()=>start(i+1,null,d):select;
      button('advance',45,y+404,330,52,next?tr('روایت فصل بعد','Next chapter'):tr('هزار چراغ • پایان داستان','Epilogue · A thousand lights'),
        ()=>RoyalBook.open(c+2,finish),'green',19);
    }else if(next)button('advance',45,y+404,330,52,tr('مرحلهٔ بعد','Next battlefield'),()=>start(i+1,null,d),'green',20);
    else button('stages',45,y+404,330,52,tr('انتخاب مرحله','Campaign'),select,'green',19);
    button('next',45,y+469,175,45,tr('ادامهٔ بی‌پایان','Endless mode'),()=>{state.endless=true;state.phase='prep';save()},'blue',16);
    button('home',230,y+469,145,45,tr('منوی اصلی','Main menu'),mainMenu,'dark',16);
    return;
  }
  if(!secret)RoyalBook.preview(c+1,35,top,350,193,()=>RoyalBook.open(c===0&&i===0?0:c+1,()=>{},c+1));
  label(secret?tr('قانون این چالش','Challenge rule'):name(bossOf(i).name),210,y+315,17,secret?'#e6afff':gold,343);
  label(name(secret?Chronicle.zones[c][1]:Chronicle.text[c][0]),210,y+346,16,white,344);
  if(locked){
    label(tr('سه ستاره در این سرزمین جمع کن','Earn three stars in this realm'),210,y+388,16,gold);
    button('closeBrief',61,y+444,298,58,tr('بازگشت','Back'),()=>overlay='','blue',18);
    return;
  }
  modeButton(55,y+373,111);
  label(num(r.waves)+tr(' موج  •  ',' waves  •  ')+num(r.roads.length)+tr(' راه  •  ',' paths  •  ')+num(r.keeps.length)+tr(' دژ',' keeps'),276,y+389,14,aqua,192);
  label(tr('صندوق پیروزی  ','Victory chests  ')+num(1+d+Number(secret)),121,y+434,14,gold,151);
  button('benefits',207,y+410,171,45,tr('اثر قلمرو و اعزام','Kingdom bonuses'),()=>overlay='benefits','purple',15);
  button('closeBrief',37,y+461,104,52,tr('بازگشت','Back'),()=>overlay='','dark',16);
  button('march',153,y+461,230,52,resume?tr('ادامهٔ نبرد','Resume'):tr('ورود به نبرد','Enter battle'),()=>{
    if(resume)resumeGame();else if(saved)overlay='new';else launchBrief();
  },'green',18);
}

function battleBenefits(){
  const k=prefs.kingdom,draft={hero:{energy:0},gold:0},y=(H-610)/2;
  Kingdom.apply(k,draft);
  const now=draft.realmBonus,old=saved?.realmBonus;
  buttons.length=0;rect(0,0,W,H,0,'#030d21f4');panel(11,y,398,610);
  label(tr('اثر قلمرو در میدان','Kingdom bonuses'),210,y+31,21,gold,344);
  label(tr('نبرد تازه','Fresh'),241,y+71,15,aqua);
  label(tr('ذخیره','Saved'),341,y+71,15,aqua);
  const stats=[
    [tr('سپر باقی‌مانده','Shield left'),s=>s.shield||0],
    [tr('تیراندازان','Archers'),s=>s.archers||0],
    [tr('برد برج‌ها','Tower range'),s=>s.tech?.[4]?'+5%':'—'],
    [tr('قدرت برج‌ها','Tower power'),s=>s.tech?.[5]?'+7%':'—'],
    [tr('شارژ یخ و شهاب','Spell CD reduction'),s=>[0,1].map(i=>(s.magic?.[i]||0)+(s.tech?.[6]?2:0)).join(' / ')],
    [tr('آسیب شهاب','Meteor damage'),s=>s.tech?.[7]?'+10%':'—'],
    [tr('آسیب ترکیب‌ها','Fusion damage'),s=>s.tech?.[8]?'+10%':'—'],
    [tr('پژوهش ترکیب‌ها','Fusion studies'),s=>(s.research||[]).filter(Boolean).length+' / 27'],
    [tr('سرمای آغاز موج','Winter duration'),s=>s.winter||0]
  ];
  stats.forEach(([title,fmt],i)=>{
    const z=y+101+28*i,a=fmt(now),b=old?fmt(old):'—';
    if(i%2===0)rect(25,z-13,370,26,7,'#051732af');
    label(title,106,z,14,white,151);label(num(a),241,z,15,old&&a!==b?gold:white,88);label(num(b),341,z,15,aqua,80);
  });
  label(tr('طلای اضافی ','Bonus gold ')+num(draft.gold)+tr('  •  انرژی شروع اضافه ','  •  Extra starting energy ')+num(draft.hero.energy),210,y+356,14,gold,357);
  label(old?tr('ادامهٔ ذخیره با اثرهای همان نبرد است','Resume keeps the bonuses of the saved battle'):tr('زمان‌ها به ثانیه‌اند','Times are in seconds'),210,y+383,14,aqua,355);
  const away=[k.trip,...k.expeditions].filter(Boolean);
  label(away.length?tr('قهرمانان در مأموریت و خارج از ترکیب','Away and unavailable'):tr('همهٔ قهرمانان در شهرند','All heroes are home'),210,y+420,16,gold,349);
  away.forEach((a,j)=>label(name(Heroes.roster[a.hero][0])+'   •   '+(a.left?num(a.left)+tr(' موج دیگر',' waves left'):tr('آمادهٔ دریافت','Collect at city')),210,y+450+j*27,15,white,340));
  button('backBenefits',52,y+538,316,51,tr('بازگشت به مرحله','Back to stage'),()=>overlay='brief','blue',17);
}
