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
const chart={sheet:0,x:512,y:0,z:1,list:false,stage:0,secret:false};
const chartHeight=()=>H-236;
const projectChart=([x,y])=>[210+(x-chart.x)*chart.z*.78,112+(y-chart.y)*chart.z];
const tally=c=>chapterIndex(c).reduce((a,i)=>a+prefs.stars[i],0);
function boundChart(){
  const dx=210/(chart.z*.78);
  chart.x=Math.max(dx,Math.min(1024-dx,chart.x));
  chart.y=Math.max(0,Math.min(1536-chartHeight()/chart.z,chart.y));
}
function focusChart(c){
  if(c>=6)return;
  const ids=chapterIndex(c);
  const visit=prefs.mapVisits?.[c];
  if(ids.includes(visit)&&landmarks[visit]){
    chart.x=landmarks[visit][0];chart.y=landmarks[visit][1]-chartHeight()/(2*chart.z);
    boundChart();return;
  }
  chart.x=512;
  chart.y=(landmarks[ids[0]][1]+landmarks[ids[ids.length-1]][1]-chartHeight()/chart.z)/2;
  boundChart();
}
function panChart(dx,dy){
  if(chapter>=6)return;
  chart.x-=dx/(chart.z*.78);chart.y-=dy/chart.z;boundChart();
  if(dy){
    const high=1536-chartHeight()/chart.z;
    const pos=chart.y+.5*chartHeight()/chart.z;
    const nearest=landmarks.reduce((i,pt,j)=>Math.abs(pt[1]-pos)<Math.abs(landmarks[i][1]-pos)?j:i,0);
    chapter=chart.y<12?5:chart.y>high-12?0:Realms[nearest].chapter;
  }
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
  const r=Realms[i],c=r.chapter,last=i===22||Realms[i+1]?.chapter!==c;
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
  if(y>=132&&y<=H-149&&x>15&&x<405){
    hit('play'+i,Math.max(0,x-26),y-23,Math.min(52,446-x),50,()=>brief(i,false));
  }
}
function drawGate(c,pt){
  const [x,y]=projectChart(pt),n=tally(c),open=n>=3;
  if(x<24||x>396||y<137||y>H-154)return;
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
function stageSelect(){
  if(chapter>=6)return frontierSelect();
  if(chart.list)return cardSelect();
  boundChart();
  const [x,y]=projectChart([0,0]);
  ctx.fillStyle=navy;ctx.fillRect(0,0,W,H);
  ctx.save();ctx.beginPath();ctx.rect(0,112,W,chartHeight());ctx.clip();
  ctx.drawImage(images.worldmap,x,y,1024*chart.z*.78,1536*chart.z);
  ctx.fillStyle=grad(112,H-124,['#0d152369','#11173404','#101b230c','#0a1a3689']);ctx.fillRect(0,112,W,chartHeight());
  for(let k=0;k<8;k++){
    const py=145+k*178;
    if(prefs.discovered.some((d,i)=>d&&i<landmarks.length&&Math.abs(landmarks[i][1]-py)<116))continue;
    const [u,v]=projectChart([k%2?277:742,py]);
    mist(u+(prefs.calm?0:Math.sin(time*.23+k)*32),v,1.08,.67);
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
function areaSigil(c,x,y,r){
  ctx.save();ctx.translate(x,y);ctx.scale(r/16,r/16);
  const col=Chapters[c][3];
  ellipse(0,0,15,15,'#081a31ef',col,1.4);
  if(c===6){
    rect(-9,-5,7,14,1,'#bb6140',gold);rect(1,-8,7,17,1,'#d37642',gold);
    for(const i of [-6,4])path([[i,-7],[i-2,-10],[i+1,-12]],'#fbe2ba',2);
  }else if(c===7){
    path([[-9,-10],[9,-10]],gold,2);path([[0,-9],[-4,7]],white,2);coin(-4,7,5);
  }else if(c===8){
    path([[-11,-2],[0,1],[11,-2]],aqua,3);
    for(let i of [-9,9])path([[i-1,5],[i,-8],[i+2,-5]],gold,2.5);
    path([[-6,8],[6,8]],aqua,1.8);
  }else path([[4,-13],[-5,0],[2,0],[-5,13],[8,-3],[1,-3]],'#e6b0ff');
  ctx.restore();
}
function turnSheet(d){
  const ids=chapterIndex(chapter),max=Math.ceil(ids.length/4);
  chart.sheet=(chart.sheet+d+max)%max;remember(ids[chart.sheet*4]);
}
function frontierSelect(){
  const ids=chapterIndex(chapter),area=Regions[chapter-6],pages=Math.ceil(ids.length/4);
  const group=ids.slice(chart.sheet*4,chart.sheet*4+4),color=area.title[3];
  backdrop(images[area.title[2]],0,0,W,H);
  ctx.fillStyle=grad(0,H,['#071a34fa','#08193388','#06172cef']);ctx.fillRect(0,0,W,H);
  button('back',10,10,49,46,'',()=>page='home','dark');
  path([[39,22],[29,33],[39,44]],white,3);
  label(name(area.title),185,33,21,color,227);modeButton(306,14,104);
  button(chart.list?'map':'list',11,66,93,42,chart.list?tr('نقشه','Map'):tr('فهرست','List'),()=>chart.list=!chart.list,'blue',15);
  label(name(area.rule),258,87,14,white,288);
  const y=H-192,available=y-121;
  if(chart.list){
    ids.forEach((stage,j)=>{
      const x=12+(j%4)*101,h=Math.min(91,available/5-6),top=119+Math.floor(j/4)*(h+6);
      const v=prefs.ratings[prefs.difficulty][stage];
      tile(x,top,92,h,'dark',11,prefs.mapVisits?.[chapter]===stage);
      label(num(stage+1),x+46,top+h*.37,18,v?gold:white,69);
      for(let s=0;s<3;s++)star(x+46+(s-1)*17,top+h*.75,7,v>s);
      hit('play'+stage,x,top,92,h,()=>{chart.sheet=Math.floor(j/4);chart.list=false;brief(stage,false)});
    });
  }else{
    const step=Math.min(150,available/4);
    const pts=group.map((_,j)=>[j%2?301:116,120+step*(j+.46)]);
    for(let j=1;j<pts.length;j++)drawPass(pts[j-1],pts[j],!!prefs.stars[group[j-1]]);
    group.forEach((stage,j)=>{
      const [x,cy]=pts[j],r=Realms[stage],left=j%2?22:216,v=prefs.ratings[prefs.difficulty][stage];
      const picked=prefs.mapVisits?.[chapter]===stage;
      const h=Math.min(step-10,85),w=182;
      const size=Math.min(56,h-10);
      rect(left,cy-h/2,w,h,13,'#06182bf2',picked?gold:color,1.3);
      ctx.save();rounded(left+6,cy-size/2,size,size,10);ctx.clip();
      backdrop(terrain(stage,true),left+6,cy-size/2,size,size);ctx.restore();
      areaSigil(chapter,left+6+size-6,cy+size/2-7,11);
      const mid=left+(w+size+6)/2;
      label(name(r.name),mid,cy-11,15,white,w-size-15);
      label(num(r.waves)+tr(' موج  •  ',' waves  •  ')+num(r.keeps.length)+tr(' دژ',' keeps'),mid,cy+14,12,aqua,w-size-11);
      if(picked)ellipse(x,cy,34,34,'#181d39aa',gold,2);
      ellipse(x,cy,26,26,grad(cy-26,cy+26,v?['#c3761f','#602111']:['#235a83','#081933']),v?gold:aqua,2);
      ellipse(x,cy,22,22,'','#e8fbff55',1);
      label(num(stage+1),x,cy-1,19,white,44);
      areaSigil(chapter,x-25,cy-16,14);
      rect(x-28,cy+18,56,16,7,navy,color);
      for(let n=0;n<3;n++)star(x+(n-1)*16,cy+26,6.5,n<v);
      hit('play'+stage,13,cy-step*.45,394,step*.91,()=>brief(stage,false));
    });
    if(group.length===1){
      const boss=bossOf(group[0]),cy=120+available*.60;
      glow(210,cy,102,boss.color+'8a');sprite(boss.icon,210,cy-8,146);
      label(name(boss.name),210,cy+82,19,gold);
    }
  }
  if(!chart.list)for(const d of [-1,1]){
    const x=d<0?11:346;
    button('sheet'+d,x,y,63,59,'',()=>turnSheet(d),'blue');
    path([[x+32-5*d,y+19],[x+32+5*d,y+29],[x+32-5*d,y+39]],white,3);
  }
  button('gate'+chapter,83,y,254,59,'',()=>brief(ids[ids.length-1],true),'purple');
  relicArt(15,114,y+29,47);
  label(name(area.challenge[0])+'  •  '+num(tally(chapter))+' ★',231,y+18,15,gold,193);
  label(tr('صفحه ','Page ')+num(chart.sheet+1)+' / '+num(pages),231,y+40,13,white,173);
  for(let j=0;j<prefs.portals[prefs.difficulty][chapter];j++)star(292+j*11,y+41,5.5);
  realmBar();
}
function brief(i,secret){
  if(!secret)remember(i);
  chart.stage=i;chart.secret=secret;overlay='brief';
}
function retryBattle(){if(state.practice)return practiceWave();if(state.trial)return Arena.retry();start(state.level,null,state.difficulty,state.secret)}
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
    if(next)button('advance',45,y+404,330,52,tr('مرحلهٔ بعد','Next battlefield'),()=>start(i+1,null,d),'green',20);
    else button('stages',45,y+404,330,52,tr('انتخاب مرحله','Campaign'),select,'green',19);
    button('next',45,y+469,175,45,tr('ادامهٔ بی‌پایان','Endless mode'),()=>{state.endless=true;state.phase='prep';save()},'blue',16);
    button('home',230,y+469,145,45,tr('منوی اصلی','Main menu'),mainMenu,'dark',16);
    return;
  }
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
