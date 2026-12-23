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
const chart={x:512,y:0,z:1,list:false,stage:0,secret:false};
const chartHeight=()=>H-187;
const projectChart=([x,y])=>[210+(x-chart.x)*chart.z*.78,112+(y-chart.y)*chart.z];
const tally=c=>chapterIndex(c).reduce((a,i)=>a+prefs.stars[i],0);
function boundChart(){
  const dx=210/(chart.z*.78);
  chart.x=Math.max(dx,Math.min(1024-dx,chart.x));
  chart.y=Math.max(0,Math.min(1536-chartHeight()/chart.z,chart.y));
}
function focusChart(c){
  const ids=chapterIndex(c);
  chart.x=512;
  chart.y=(landmarks[ids[0]][1]+landmarks[ids[ids.length-1]][1]-chartHeight()/chart.z)/2;
  boundChart();
}
function panChart(dx,dy){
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
  const r=Realms[i],c=r.chapter,last=i===22||Realms[i+1].chapter!==c;
  const stars=prefs.ratings[prefs.difficulty][i],active=chapter===c;
  const tick=prefs.calm?0:time,dy=Math.sin(tick*2+i);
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
  if(y>=132&&y<=H-94&&x>15&&x<405){
    hit('play'+i,Math.max(0,x-26),y-23,Math.min(52,446-x),50,()=>brief(i,false));
  }
}
function drawGate(c,pt){
  const [x,y]=projectChart(pt),n=tally(c),open=n>=3;
  if(x<24||x>396||y<137||y>H-104)return;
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
  if(chart.list)return cardSelect();
  boundChart();
  const [x,y]=projectChart([0,0]);
  ctx.fillStyle=navy;ctx.fillRect(0,0,W,H);
  ctx.save();ctx.beginPath();ctx.rect(0,112,W,chartHeight());ctx.clip();
  ctx.drawImage(images.worldmap,x,y,1024*chart.z*.78,1536*chart.z);
  ctx.fillStyle=grad(112,H-75,['#0d152369','#11173404','#101b230c','#0a1a3689']);ctx.fillRect(0,112,W,chartHeight());
  for(let k=0;k<8;k++){
    const py=145+k*178;
    if(prefs.discovered.some((d,i)=>d&&Math.abs(landmarks[i][1]-py)<116))continue;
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
  heroArt(prefs.active,84,31,45,Heroes.rank(prefs.xp[prefs.active]));
  hit('heroes',61,7,48,49,openHall);
  label(name(Chapters[chapter]),207,31,21,gold,183);
  modeButton(312,12,95);
  button('list',11,63,79,36,tr('فهرست','List'),()=>chart.list=true,'blue',14);
  label(tr('سرزمین ','Realm ')+num(chapter+1)+'   •   '+num(tally(chapter))+' / '+num(chapterIndex(chapter).length*3),199,82,15,white,169);
  star(298,81,10);
  button('atlasZoom',327,63,80,36,num(Math.round(chart.z*100))+tr('٪','%'),cycleZoom,'dark',14);
  path([[0,111],[420,111]],gold,2);
  const fy=H-75;
  ctx.fillStyle=grad(fy,H,['#24496a','#0d2541','#040f27']);ctx.fillRect(0,fy,W,75);
  path([[0,fy],[420,fy]],gold,2);
  for(let i=0;i<6;i++){
    const cx=58+i*61,cy=fy+36,active=i===chapter;
    ellipse(cx,cy,active?26:22,active?26:22,'#06122f',active?gold:'#7392b3',active?3:1.6);
    ctx.save();ctx.beginPath();ctx.arc(cx,cy,active?23:20,0,TAU);ctx.clip();
    ctx.drawImage(images.worldmap,388,[1150,838,624,390,207,0][i],250,211,cx-28,cy-27,56,54);
    ctx.fillStyle=active?'#36190343':'#0b173383';ctx.fillRect(cx-28,cy-27,56,54);ctx.restore();
    label(num(i+1),cx,cy,19,active?gold:white);hit('chapter'+i,cx-27,cy-28,54,56,()=>{chart.z=1;moveChapter(i)});
  }
}
function brief(i,secret){
  chart.stage=i;chart.secret=secret;overlay='brief';
}
function retryBattle(){start(state.level,null,state.difficulty,state.secret)}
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
      const t=Math.min(1,Math.max(0,(age-.12-.19*n)*4.8)),on=n<starsWon()&&t>0;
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
    label(line,210,y+307,15,white,348);
    label(name(Heroes.roster[id][0])+'   •   '+tr('موج ','Waves ')+num(state.cleared)+'    •    '+tr('شکار ','Kills ')+num(state.kills),210,y+334,14,aqua,332);
    if(age<.82){
      label(tr('برای نمایش پاداش لمس کن','Tap for rewards'),210,y+438,17,gold);
      hit('reveal',0,0,W,H,()=>victoryAt=time-2);return;
    }
    const a=payout;
    if(a){
      rect(35,y+348,350,47,10,'#041831bd','#b993534d');
      label(num(a.boxes)+tr(' صندوق',' chests')+'   •   '+num(a.dust)+tr(' تکه',' shards')+'   •   '+num(a.hero)+tr(' تجربهٔ قهرمان',' hero XP'),210,y+361,15,gold,340);
      label(name(Chronicle.modes[d])+'   •   '+num(a.xp)+tr(' تجربهٔ بازیکن',' player XP'),210,y+384,13,aqua,340);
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
  label(tr('صندوق پیروزی  ','Victory chests  ')+num(1+d+Number(secret)),210,y+434,14,gold);
  button('closeBrief',37,y+461,104,52,tr('بازگشت','Back'),()=>overlay='','dark',16);
  button('march',153,y+461,230,52,resume?tr('ادامهٔ نبرد','Resume'):tr('ورود به نبرد','Enter battle'),()=>{
    if(resume)resumeGame();else if(saved)overlay='new';else launchBrief();
  },'green',18);
}
