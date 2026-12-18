'use strict';
let chapter=0,pageTurn=-10;
const chapterIndex=c=>Realms.map((r,i)=>r.chapter===c?i:-1).filter(i=>i>=0);
const completed=()=>prefs.stars.reduce((sum,n)=>sum+(n||0),0);
function moveChapter(n){
  chapter=(n+Chapters.length)%Chapters.length;pageTurn=time;
  prefs.chapter=chapter;write('options',prefs);
}
function profileBadge(x,y,size){
  ellipse(x,y,size+3,size+3,'#613315','#050e21',2);
  ctx.save();ctx.beginPath();ctx.arc(x,y,size,0,TAU);ctx.clip();
  ctx.drawImage(images.crest,x-size,y-size,size*2,size*2);ctx.restore();
  ellipse(x,y,size,size,'',grad(y-size,y+size,['#fff7c0','#f09221','#fff6ae']),2.5);
}
function rule(x,y,r){
  for(const d of [-1,1])path([[x+d*8,y],[x+d*r,y]],'#d59c48',1.2);
  path([[x-5,y],[x,y-4],[x+5,y],[x,y+4]],'#ffda83');
}
function trim(x,y,w,h,color='#b58445'){
  for(const a of [-1,1])for(const b of [-1,1]){
    const u=a===-1?x:x+w,v=b===-1?y:y+h;
    path([[u-a*23,v],[u-a*10,v],[u,v-b*10],[u,v-b*23]],color,2);
    path([[u-a*6,v-b*6],[u-a*12,v-b*7],[u-a*7,v-b*12]],'#ffe19c');
  }
}
function home(){
  const img=images.cover,h=Math.min(H-30,W*1.85);
  ctx.fillStyle='#051529';ctx.fillRect(0,0,W,H);
  ctx.drawImage(img,0,0,W,h);
  const base=H-178;
  ctx.fillStyle=grad(Math.min(h*.68,base-90),base+28,['#0d214300','#0a1c3770','#06152e']);
  ctx.fillRect(0,Math.min(h*.68,base-90),W,H);
  ambient(false,38);
  const y=base;
  rule(210,y-16,123);
  const active=saved?'resume':'select';
  const play=saved?tr('ادامه‌ی نبرد','CONTINUE'):tr('شروع ماجراجویی','PLAY CAMPAIGN');
  ctx.save();ctx.translate(0,pressed===active?3:0);
  glow(210,y+26,162,'#feb12e47');
  tile(64,y,292,64,'orange',19,pressed===active);
  rect(69,y+5,282,53,15,'','#fff8ac80',1.3);
  profileBadge(76,y+29,37);
  label(play,218,y+31,23,'#fffce5',190);
  path([[320,y+22],[330,y+31],[320,y+40]],'#fffae1',4);
  spark(291,y+4,6+Math.sin(time*3)*4,'#fffbd2');ctx.restore();
  hit(active,35,y-4,328,73,saved?resumeGame:select);
  const yy=y+89;
  button('sound',21,yy,52,48,'',mute,'dark');speaker(47,yy+24);
  button('guide',83,yy,saved?102:169,48,tr('راهنما','Guide'),()=>guide('home'),'blue',16);
  if(saved)button('select',194,yy,128,48,tr('مرحله‌ها','Campaign'),select,'green',16);
  else{
    rect(263,yy,61,48,13,'#0b2445','#426991',1.5);star(278,yy+24,10);label(num(completed()),302,yy+24,16,gold,28);
  }
  button('language',334,yy,64,48,tr('EN','فا'),switchLang,'dark',17);
  label(saved?name(Realms[saved.level].name)+'   •   '+tr('موج ','Wave ')+num(saved.wave||1):
    tr('۶ سرزمین   •   ۲۳ میدان نبرد','6 REALMS   •   23 BATTLEFIELDS'),210,H-19,13,'#c7dded',342,'center',false);
}
function select(){page='select';overlay='';toast='';moveChapter(prefs.chapter||0)}
function stageSelect(){
  const data=Chapters[chapter],color=data[3],levels=chapterIndex(chapter);
  const head=Math.min(190,H*.207),foot=75;
  ctx.fillStyle='#071528';ctx.fillRect(0,0,W,H);
  ctx.drawImage(images.banner,0,0,images.banner.width,images.banner.height,0,-18,W,head+75);
  ctx.fillStyle=grad(0,head,['#061125ed','#0b1c3388','#09182bf2']);ctx.fillRect(0,0,W,head+65);
  ctx.fillStyle='#09182b';ctx.fillRect(0,head,W,H);
  button('back',15,14,47,43,'',()=>page='home','dark');
  path([[42,26],[32,36],[42,46]],white,3);
  rect(307,15,99,39,18,'#06162aec','#da9949',1.4);
  star(325,35,12);label(num(completed())+' / '+num(Realms.length*3),367,35,15,gold,62);
  rect(129,16,162,36,16,'#07162cf5','#c2974d',1.2);
  label(tr('سرزمین ','REALM ')+num(chapter+1)+tr(' از ۶',' OF 6'),210,34,14,white,146);
  const nY=Math.round(head*.64);
  label(name(data),210,nY-3,27,'#fff3ca',269);rule(210,nY+27,96);
  for(const d of [-1,1]){
    const x=210+171*d;
    button('turn'+d,x-22,nY-24,44,43,'',()=>moveChapter(chapter+d),'dark');
    path([[x-4*d,nY-12],[x+5*d,nY-3],[x-4*d,nY+6]],color,3.8);
  }
  const h=(H-head-foot-13)/2;
  levels.forEach((i,j)=>{
    let x=j%2===0?13:215,y=head+Math.floor(j/2)*(h+11);
    if(levels.length===3&&j===2)x=114;
    const w=192,r=Realms[i],power=prefs.stars[i],key='play'+i;
    const enter=()=>{if(saved&&saved.level===i)resumeGame();else if(saved){backup=i;overlay='new'}else start(i)};
    ctx.save();ctx.translate(0,Math.max(0,1-(time-pageTurn)*5)**2*(12+j*4)+(pressed===key?3:0));
    rect(x,y+3,w,h,17,'#020818','#020819',3);
    const frame=power?gold:color;
    rect(x,y,w,h,16,grad(y,y+h,['#30557b','#102745','#07182c']),frame,1.7);
    ctx.save();rounded(x+3,y+3,w-6,h-6,13);ctx.clip();
    ctx.drawImage(terrain(i,true),x+3,y+2,w-6,h-66);
    ctx.fillStyle=grad(y+h-98,y+h-52,['#08193300','#081a32b0','#081a32']);
    ctx.fillRect(x,y+h-98,w,47);
    ctx.fillStyle=grad(y+h-57,y+h,['#152e4c','#0a203d']);ctx.fillRect(x,y+h-57,w,57);
    ctx.restore();
    ellipse(x+22,y+22,16,16,'#0a1a31',gold,1.6);label(num(i+1),x+22,y+22,15,white);
    rect(x+w-82,y+8,74,25,11,'#08172ae6','#ffffff69');
    for(let k=0;k<3;k++)star(x+w-66+k*21,y+21,9.3,power>k);
    label(name(r.name),x+77,y+h-50,17,white,133);
    ellipse(x+w-25,y+h-40,18,18,'#4b290f','#ecc26a',2);
    ellipse(x+w-25,y+h-42,16,16,grad(y+h-57,y+h-26,['#ffe16a','#f4831f']));
    path([[x+w-30,y+h-50],[x+w-18,y+h-42],[x+w-30,y+h-34]],white);
    label(tr(num(r.waves)+' موج  •  '+num(r.roads.length)+' راه  •  '+num(r.keeps.length)+' قلعه',
       r.waves+'W   •   '+r.roads.length+' routes   •   '+r.keeps.length+' fort'+(r.keeps.length>1?'s':'')),x+95,y+h-18,12.5,aqua,170);
    ctx.restore();hit(key,x,y,w,h,enter);
  });
  const y=H-37;
  for(let i=0;i<6;i++){
    const x=59+i*60.5,a=i===chapter;
    ellipse(x,y,22,22,'#061225',a?gold:'#375473',a?2.5:1.3);
    ctx.save();ctx.beginPath();ctx.arc(x,y,18,0,TAU);ctx.clip();
    ctx.drawImage(images[Chapters[i][2]],0,0,400,400,x-19,y-19,38,38);
    ctx.fillStyle=a?'#00142d4a':'#051e32ad';ctx.fillRect(x-19,y-19,38,38);ctx.restore();
    label(num(i+1),x,y,16,white);hit('chapter'+i,x-25,y-24,50,48,()=>moveChapter(i));
  }
}
