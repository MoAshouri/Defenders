'use strict';
let chapter=0,pageTurn=-10;
const chapterIndex=c=>Realms.map((r,i)=>r.chapter===c?i:-1).filter(i=>i>=0);
const completed=()=>prefs.stars.reduce((sum,n)=>sum+(n||0),0);
function moveChapter(n){
  chapter=(n+Chapters.length)%Chapters.length;pageTurn=time;
  if(page==='select')focusChart(chapter);
  prefs.chapter=chapter;write('options',prefs);
}
function heroShield(x,y,size){
  ctx.save();ctx.translate(x,y);ctx.scale(size/46,size/46);
  const shell=[[-21,-18],[0,-22],[21,-18],[19,9],[0,23],[-19,9],[-21,-18]];
  path(shell,'#123054');path(shell,'#86e4ff',2.1);
  ctx.save();ctx.beginPath();shell.forEach(([u,v],i)=>i?ctx.lineTo(u,v):ctx.moveTo(u,v));ctx.clip();
  heroArt(prefs.active,0,1,46,Heroes.rank(prefs.xp[prefs.active]));ctx.restore();
  path([[-17,9],[0,22],[17,9]],gold,2.3);ctx.restore();
}
function profileBadge(x,y,size){
  ellipse(x,y,size+3,size+3,'#613315','#050e21',2);
  ctx.save();ctx.beginPath();ctx.arc(x,y,size,0,TAU);ctx.clip();
  const c=prefs.command;
  const portrait=Collection.active("avatar");
  if(portrait)Jewel.portrait(portrait.s,x,y,size,portrait);
  else if(c.avatar)heroArt(c.avatar-1,x,y+size*.18,2.25*size);
  else ctx.drawImage(images.crest,x-size,y-size,size*2,size*2);
  ctx.restore();
  if(skinActive('founders_banner'))skinSeal(x,y,size*2.4,gold);
  const rim=Collection.active('frame'),badge=Collection.active('signature');
  if(rim)Jewel.frame(rim,x,y,size);
  if(badge)Jewel.seal(badge,x,y,size);
  Honours.pin(x,y,size);
  if(rim)return;
  if(c.frame){
    const color=Command.frames[c.frame];
    ellipse(x,y,size,size,'',color,4);
    for(let i=0;i<4+c.frame;i++){
      const a=i*TAU/(4+c.frame);spark(x+size*Math.cos(a),y+size*Math.sin(a),size*.16,color);
    }
    return;
  }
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
function readyBadge(x,y,n){
  if(n<1)return;
  rect(x-12,y-11,24,22,10,'#ad2334','#ffdc83',1.6);
  label(n>99?num(99)+'+':num(n),x,y,13,white,21);
}
function coverLayout(height){
  const base=height-178+(height<747?24:0);
  return {base,h:Math.min(661,Math.max(544,(base-186)/.61)),lift:0};
}
// The title stays anchored throughout the arrival. A player can tap immediately.
function skyGate(h){
  const dt=prefs.calm?3:Math.max(0,time-sceneTime);
  const f=detail()?Math.pow(1-Math.min(dt/1.9,1),3):0;
  const img=images.cover,w=Math.max(W,h*2/3)*(1+.09*f);
  ctx.fillStyle='#071528';ctx.fillRect(0,0,W,H);
  ctx.drawImage(img,(W-w)/2,-h*.038*f,w,h*(1+.09*f));
  const theme=Collection.active('theme');
  if(theme)Jewel.fest(theme,0,0,W,h*.66,true);
  if(detail()&&!prefs.calm){
    const a=time*.67;
    glow(87,h*.44,77+8*Math.cos(a*2),'#ffe08044');
    glow(212,h*.208,96,'#ffc34914');
    for(let i=0;i<4;i++){
      const w=Math.max(0,Math.sin(a*3.7+i*4.2))**7;
      if(w>.01)spark([213,90,331,242][i],h*[.043,.166,.221,.36][i],10*w,'#fffad1');
    }
    if(dt<2.1){
      const t=(dt-.35)/1.6;
      if(t>=0&&t<=1){
        const x=t*520-40;
        ctx.save();ctx.globalCompositeOperation='screen';
        glow(x,h*.145,91,'#fdd47092');spark(x,h*.125,13,'#fffad2');ctx.restore();
      }
    }
    // Flock lifting from the waterfall.
    for(let j=0;j<5;j++){
      const u=(time*.026+j*.034)%1,x=410*u,y=h*(.412-.05*u)+Math.sin(j*7.5+time*.54)*6;
      const wing=Math.sin(time*4+j)*2.7;
      path([[x-4,y+wing],[x,y+1],[x+4,y+wing*.8]],'#30366399',1.2);
    }
  }
}
function plaque(id,x,y,w,caption,action,accent='#83caf5',base='#153858',icon){
  const h=45,down=pressed===id;
  ctx.save();if(down)ctx.translate(0,2);
  rect(x,y+3,w,h,13,'#04081b');
  rect(x,y,w,h,13,grad(y,y+h,[base,base,'#081b35']),down?'#ffecac':accent,1.35);
  rect(x+3,y+3,w-6,h-6,10,'',grad(y,y+h,['#fdf3d459','#fffeec08','#ffe5b238']),1);
  if(icon)icon(x+22,y+22);
  label(caption,x+w/2+(icon?15:0),y+23,16,white,w-(icon?43:12));
  ctx.restore();hit(id,x,y,w,h+2,action);
}
function home(){
  const {h,base:y}=coverLayout(H);
  skyGate(h);
  const a=y-188;
  ctx.fillStyle=grad(a-56,a+105,['#05102800','#07152b99','#061326']);ctx.fillRect(0,a-56,W,H);
  ambient(false,24);
  for(const [x,id,fn] of [[33,'heroes',openHall],[387,'options',()=>overlay='settings']]){
    ellipse(x,33,23,23,'#0b1a38dd',pressed===id?white:'#f5ce85',1.7);
    hit(id,x-25,7,50,52,fn);
  }
  heroShield(33,33,40);
  if(skinActive('founders_banner'))standard(78,33,43);
  for(let i=0;i<3;i++){
    const b=25+i*8;path([[376,b],[398,b]],white,1.8);ellipse(382+i%2*9,b,2.7,2.7,gold,navy,1);
  }
  // Three lanes never move relative to one another, even with a suspended save.
  rect(5,a+52,410,112,18,grad(a+52,a+164,['#071529e8','#122b47','#061427']),'#c8a16195',1);
  Local.entry(a);Workshop.entry(a);
  plaque('storyBook',157,a,106,tr('روایت','Story'),()=>RoyalBook.open(),'#ffda94','#543251',(x,y)=>{
    for(const d of [-1,1])path([[x,y-7],[x+6*d,y-10],[x+12*d,y-10],[x+12*d,y+7],[x+6*d,y+7],[x,y+10]],d===1?'#f6bc57':'#fff0b4');
    path([[x,y-6],[x,y+9]],'#714125',1.4);
  });
  City.entry(a+58);Court.entry(a+58);
  plaque('arena',11,a+58,82,tr('چالش‌ها','Trials'),()=>Arena.enter(),'#78cbe7');
  if(prefs.arena.save)readyBadge(82,a+58,1);
  const tag=y-75;
  plaque('roster',11,tag,130,tr('قدم بعدی','Next stage'),suggestRoute,'#9cebe2','#10535a',(x,b)=>star(x,b,11,true));
  plaque('treasury',145,tag,128,tr('خزانه','Treasury'),openVault,'#ffd68d','#4d3546',(x,b)=>relicArt(6,x,b,31));
  plaque('shop',277,tag,132,tr('فروشگاه','Store'),()=>Emporium.open(),'#e3b4ff','#52377d',(x,b)=>relicArt(8,x,b,29));
  readyBadge(262,tag+1,prefs.profile.boxes);
  readyBadge(398,tag+1,Honours.pending().due);
  const active=saved?'resume':'select',play=saved?tr('ادامهٔ نبرد','Continue'):tr('شروع ماجراجویی','Play campaign');
  glow(210,y+26,162,'#feb12e35');
  filigree(210,y-16,137);
  ctx.save();ctx.translate(0,pressed===active?3:0);
  rect(47,y,329,66,27,'#784017','#110f22',5);
  rect(48,y-3,327,65,26,grad(y,y+62,['#fff5a0','#fabe39','#eb7e08']),'#fffbc2',2.5);
  rect(53,y+2,317,55,22,'','#a35916',1.4);
  profileBadge(74,y+29,36);
  label(play,224,y+28,23,'#532009',202,'center',false,900);
  for(let i=0;i<2;i++)path([[334+7*i,y+20],[341+7*i,y+28],[334+7*i,y+36]],'#853407',2.7);
  if(!prefs.calm&&detail()){
    const t=time%6;
    if(t<1){
      const x=80+330*t;
      ctx.save();rounded(53,y+2,317,55,22);ctx.clip();
      path([[x,y],[x+29,y],[x-12,y+60],[x-41,y+60]],'#fff9cd56');ctx.restore();
    }
    spark(308,y,6+Math.sin(time*3)*3,'#fffed8');
  }
  ctx.restore();
  hit(active,34,y-6,347,74,saved?resumeGame:select);
  const yy=y+(H<747?77:86);
  plaque('sound',14,yy,48,'',mute);speaker(38,yy+22);
  plaque('guide',70,yy,95,tr('راهنما','Guide'),()=>guide('home'));
  if(saved)plaque('select',173,yy,161,tr('مرحله‌ها','Campaign'),select,'#a7f5bc','#135244');
  else{
    star(200,yy+22,12);
    label(num(completed())+' / '+num(Realms.length*3),268,yy+22,17,gold,110);
  }
  plaque('language',342,yy,64,tr('EN','فا'),switchLang);
  if(H>=747)label(saved?name(Realms[saved.level].name)+'   •   '+tr('موج ','Wave ')+num(saved.wave||1)+'   ♥ '+(saved.castles||[saved.hp]).map(num).join('  ·  '):
    num(Chapters.length)+tr(' سرزمین   •   ',' REALMS   •   ')+num(Realms.length)+tr(' میدان نبرد',' BATTLEFIELDS'),210,H-21,13,'#c7dded',342,'center',false);
}
function recommendedStage(){
  const a=prefs.ratings[prefs.difficulty],next=Realms.findIndex((_,i)=>!a[i]);
  return next<0?Realms.length-1:next;
}
function suggestRoute(){
  const i=recommendedStage();
  select();moveChapter(Realms[i].chapter);
  focusChart(chapter,i);
  brief(i,false);
}
function select(){chart.list=false;chart.z=1;page='select';overlay='';toast='';moveChapter(prefs.chapter||0)}
function cardSelect(){
  if(chapter>=6)return frontierList();
  const data=Chapters[chapter],color=data[3],levels=chapterIndex(chapter);
  const head=Math.min(190,H*.207),foot=124;
  ctx.fillStyle='#071528';ctx.fillRect(0,0,W,H);
  ctx.drawImage(images.banner,0,0,images.banner.width,images.banner.height,0,-18,W,head+75);
  ctx.fillStyle=grad(0,head,['#061125ed','#0b1c3388','#09182bf2']);ctx.fillRect(0,0,W,head+65);
  ctx.fillStyle='#09182b';ctx.fillRect(0,head,W,H);
  button('back',15,14,47,43,'',()=>page='home','dark');
  path([[42,26],[32,36],[42,46]],white,3);
  rect(307,15,99,39,18,'#06162aec','#da9949',1.4);
  star(325,35,12);label(num(completed())+' / '+num(Realms.length*3),367,35,15,gold,62);
  rect(129,16,162,36,16,'#07162cf5','#c2974d',1.2);
  label(tr('بازگشت به نقشه','World map'),210,34,15,gold,146);
  hit('map',129,13,162,43,()=>{chart.list=false;focusChart(chapter)});
  heroShield(96,34,45);
  hit('heroes',70,10,52,48,openHall);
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
    const w=192,r=Realms[i],power=prefs.ratings[prefs.difficulty][i],key='play'+i;
    const enter=()=>brief(i,false);
    ctx.save();ctx.translate(0,(prefs.calm?0:Math.max(0,1-(time-pageTurn)*5)**2*(12+j*4))+(pressed===key?3:0));
    rect(x,y+3,w,h,17,'#020818','#020819',3);
    const frame=power?gold:color;
    rect(x,y,w,h,16,grad(y,y+h,['#30557b','#102745','#07182c']),frame,1.7);
    ctx.save();rounded(x+3,y+3,w-6,h-6,13);ctx.clip();
    backdrop(terrain(i,true),x+3,y+2,w-6,h-66);
    ctx.fillStyle=grad(y+h-98,y+h-52,['#08193300','#081a32b0','#081a32']);
    ctx.fillRect(x,y+h-98,w,47);
    ctx.fillStyle=grad(y+h-57,y+h,['#152e4c','#0a203d']);ctx.fillRect(x,y+h-57,w,57);
    ctx.restore();
    ellipse(x+22,y+22,16,16,'#0a1a31',gold,1.6);label(num(i+1),x+22,y+22,15,white);
    rect(x+w-82,y+8,74,25,11,'#08172ae6','#ffffff69');
    for(let k=0;k<3;k++)star(x+w-66+k*21,y+21,9.3,power>k);
    label(name(r.name),x+77,y+h-50,17,white,w-44);
    ellipse(x+w-25,y+h-40,18,18,'#4b290f','#ecc26a',2);
    ellipse(x+w-25,y+h-42,16,16,grad(y+h-57,y+h-26,['#ffe16a','#f4831f']));
    path([[x+w-30,y+h-50],[x+w-18,y+h-42],[x+w-30,y+h-34]],white);
    label(tr(num(r.waves)+' موج  •  '+num(r.roads.length)+' راه  •  '+num(r.keeps.length)+' قلعه',
       r.waves+'W   •   '+r.roads.length+' routes   •   '+r.keeps.length+' fort'+(r.keeps.length>1?'s':'')),x+95,y+h-18,12.5,aqua,170);
    ctx.restore();hit(key,x,y,w,h,enter);
  });
  realmBar();
}

// Input and drawing share one camera, independent of the HUD and build wheel.
const camera={z:1,x:0,y:0};
function zoom(z){
  camera.z=z; camera.x=camera.y=0;
}
function unproject(x,y){
  return [210+(x-210-camera.x)/camera.z,fieldTop+ground/2+(y-fieldTop-ground/2-camera.y)/camera.z];
}
function pan(dx,dy){
  const limit=(v,d)=>Math.min(d,Math.max(-d,v));
  camera.x=limit(camera.x+dx,210*(camera.z-1));
  camera.y=limit(camera.y+dy,ground/2*(camera.z-1));
}
function detailSettings(){
  const y=H/2-225;
  panel(24,y,372,450);
  label(tr('تنظیمات','SETTINGS'),210,y+43,23,gold);
  settingsButtons(y+75);
  const fields=[
    ['quality',tr('کیفیت تصویر','Visual quality'),[tr('کم','Low'),tr('متوسط','Medium'),tr('زیاد','High')],[0,1,2]],
    ['fps',tr('سقف نرخ فریم','Frame limit'),['30','60','120'],[30,60,120]]
  ];
  fields.forEach(([key,title,labels,values],i)=>{
    const top=y+149+i*93;
    label(title,210,top,15,aqua);
    labels.forEach((v,j)=>button(key+j,44+j*113,top+19,106,42,v,()=>{
      prefs[key]=values[j];write('options',prefs);pacing.reset();resize()
    },prefs[key]===values[j]?'orange':'dark',16));
  });
  button('motion',44,y+326,331,40,tr('حرکت کمتر','Reduced motion')+'  '+(prefs.calm?tr('روشن','ON'):tr('خاموش','OFF')),()=>{
    prefs.calm=!prefs.calm;write('options',prefs)
  },prefs.calm?'blue':'dark',15);
  button('return',44,y+383,331,44,tr('بازگشت','Back'),closeSettings,'green');
}
function closeSettings(){overlay=page==='battle'?'pause':''}
let scoutSheet=0;
function scouting(){
  const q=battle.forecast(),counts=new Map();
  for(const k of q)counts.set(k,(counts.get(k)||0)+1);
  const troops=Array.from(counts,([k,count])=>{
    const info=k===5?Bosses[battle.bossID(true)]:Enemies[k];
    const danger=k===5?Infinity:Math.sqrt(count*info.hp)*info.speed*Enemies[k].leak;
    return {k,count,info,danger,counter:info.weak??[1,2,3,0,4][k]??3};
  }).sort((a,b)=>b.danger-a.danger);
  return {troops,known:q.length,extra:battle.ambushAt(state.wave+1,q.length)?2:0};
}
function forecast(){
  const {troops,known,extra}=scouting(),pages=Math.max(1,Math.ceil(troops.length/3));
  const y=H/2-255,first=scoutSheet*3;
  panel(18,y,384,510);
  label(tr('مهاجمان شناخته‌شده','KNOWN ENEMIES')+'   '+num(known),210,y+35,22,gold,330);
  const note=tr('موج ','Wave ')+num(state.wave+1);
  rect(43,y+58,334,38,12,extra?'#622333':'#0a3448',extra?'#ff886a':'#4388a5');
  label(note+(extra?tr('   •   هشدار کمین  +۲ نفر','   •   AMBUSH  +2'):tr('   •   بدون کمین','   •   No ambush')),210,y+77,16,extra?'#ffcc99':aqua,300);
  troops.slice(first,first+3).forEach(({k,count,info,counter},i)=>{
    const h=y+108+i*104;
    rect(32,h,356,97,12,'#061b32e0',k===5?'#ff7850':'#355982');
    sprite(foeIcon(k),77,h+41,70,70);
    rect(47,h+68,60,22,9,'#112942','#997134');label('× '+num(count),77,h+79,14,gold,51);
    label(name(info.name),246,h+21,17,white,252);
    label(name(info.tip),246,h+49,14,aqua,255);
    label((info.weak!=null?tr('ضعف  •  ','Weak to  •  '):tr('پیشنهاد  •  ','Try  •  '))+name(Towers[counter].name),246,h+76,14,'#a2eb94',247);
  });
  if(pages>1)button('moreTroops',36,y+437,162,50,tr('گروه ','Group ')+num(scoutSheet+1)+' / '+num(pages)+'  ›',()=>scoutSheet=(scoutSheet+1)%pages,'blue',16);
  button('return',pages>1?208:46,y+437,pages>1?176:328,50,tr('بازگشت','Back'),()=>overlay='','green');
}
function buildWheel(){
  const [mx,my]=battle.realm.pads[slot];
  const mid=fieldTop+ground/2,u=210+(X(mx)-210)*camera.z+camera.x,v=mid+(Y(my)-mid)*camera.z+camera.y;
  const x=Math.max(139,Math.min(281,u)),y=Math.max(fieldTop+139,Math.min(dock-139,v));
  if(Math.hypot(u-x,v-y)>34){
    path([[x,y],[u,v]],'#05243b',5);path([[x,y],[u,v]],gold,2);
    ellipse(u,v,17,17,'#071d3866',gold,2);
  }
  ellipse(x,y,111,111,'#071a34be','#dcb264',2);
  ellipse(x,y,77,77,'#05152cd4','#6983a0',1.2);
  ellipse(x,y,29,29,'#17324f',gold,2);crossMark(x,y);hit('wheelclose',x-29,y-29,58,58,clearChoice);
  const keys=state.trial?.deck||Array.from({length:6},(_,k)=>bank*6+k);
  keys.forEach((k,i)=>{
    const a=TAU*i/keys.length,px=x+Math.sin(a)*100,py=y-Math.cos(a)*100,t=Towers[k];
    const can=t.cost<=state.gold;
    rect(px-38,py-36,76,72,16,grad(py-36,py+36,['#285583','#061528']),can?t.color:'#778998',2);
    ctx.globalAlpha=can?1:.65;sprite(towerIcon(k),px,py-18,38,36);ctx.globalAlpha=1;
    Roles.mark(k,px-25,py-23,8);
    label(name(t.name),px,py+6,Type.card,white,70);
    coin(px-14,py+24,6);label(num(t.cost),px+9,py+24,Type.number,can?gold:'#ffa69d',38);
    hit('wheel'+k,px-37,py-35,74,70,()=>chooseCard(k));
  });
}
function lesson(){
  const s=state;
  if(s.net||s.trial||s.practice||s.level!==0||prefs.trained||aim&&aim!==true||camera.z!==1)return;
  if(s.phase==='fight'){
    if(s.wave<2||!s.monsters.length||s.spells[1]>0||s.learnedMeteor)return;
    const m=s.monsters.find(m=>Y(m.y)>fieldTop+24&&Y(m.y)<dock-24&&X(m.x)>20&&X(m.x)<400);
    if(aim&&!m)return;
    return aim?[tr('۳ از ۳  •  روی دشمن روشن‌شده بزن','3/3  •  Tap the marked enemy'),[X(m.x),Y(m.y),24]]:
      [tr('۳ از ۳  •  شهاب را انتخاب کن','3/3  •  Select Meteor'),'spell1'];
  }
  if(s.phase!=='prep')return;
  const site=(i,d=0)=>{const [x,y]=battle.realm.pads[i];return [X(x),Y(y)-d,25]};
  if(!s.towers.some(Boolean)){
    if(slot===-1)return [tr('۱ از ۳  •  سکوی روشن را لمس کن','1/3  •  Tap the marked site'),site(2)];
    const k=Towers.findIndex((t,i)=>Math.floor(i/6)===bank&&t.cost<=s.gold);
    if(k>=0)return [tr('۱ از ۳  •  یک برج بساز','1/3  •  Build a tower'),'wheel'+k];
    return;
  }
  if(!s.wave&&slot<0)return [tr('برج آماده است  •  موج اول را شروع کن','Tower ready  •  Send the wave'),'go'];
  if(s.wave&&!s.learnedUpgrade&&!s.towers.some(t=>t?.level>1)){
    const can=t=>t&&battle.stats(t.type,t.level).price<=s.gold;
    const i=s.towers.findIndex(can);
    if(i>=0&&slot<0)return [tr('۲ از ۳  •  برج را لمس کن','2/3  •  Tap a tower'),site(i,12)];
    if(can(s.towers[slot]))return [tr('۲ از ۳  •  قدرت برج را ارتقا بده','2/3  •  Upgrade this tower'),'upgrade'];
  }
}
function coach(){
  const guide=lesson();
  if(!guide)return;
  const target=guide[1],b=buttons.find(b=>b.id===target);
  const p=Array.isArray(target)?target:b&&[b.x+(b.id==='go'?163:b.w/2),b.y+b.h/2,Math.min(b.w,b.h)*.55];
  if(p){
    const [x,y,r]=p,d=prefs.calm?0:Math.sin(time*5)*3;
    ellipse(x,y,r+d,r+d,'','#fff8ae',2);
    path([[x-8,y-r-15-d],[x,y-r-7-d],[x+8,y-r-15-d]],'#402505',6);
    path([[x-8,y-r-15-d],[x,y-r-7-d],[x+8,y-r-15-d]],'#ffe368',3.3);
  }
}

let bank=0,guideSheet=0;
function towerIcon(k){return k>=12?150+k:k<5?k:12+k-5}
function flipBank(){bank=(bank+1)%Math.ceil(Towers.length/6);card=-1}
function evolution(){
  const t=state.towers[slot],cost=artCost(t.type),y=H/2-241;
  panel(17,y,386,482);
  label(name(Towers[t.type].name)+'   |   '+tr('تکامل','Evolution'),210,y+39,22,gold);
  label(state.gold<cost?tr('برای تکامل سکهٔ بیشتری لازم داری','Earn more gold to evolve'):tr('یک مسیر دائمی برای این برج','Choose one permanent path'),210,y+72,15,state.gold<cost?'#ffac91':aqua);
  for(let i=1;i<=3;i++){
    const [title,tip]=artFor(t.type,i),py=y+99+(i-1)*102;
    const affordable=state.gold>=cost;
    tile(35,py,350,88,affordable?['purple','orange','blue'][i-1]:'dark',13);
    Bastion.preview(t.type,t.level,i,78,py+43,64);
    label(name(title),208,py+25,19,white,164);
    label(name(tip),242,py+59,14,white,254);
    coin(320,py+25,8);label(num(cost),350,py+25,15,affordable?gold:'#ff9481',40);
    hit('path'+i,35,py,350,90,()=>{
      if(state.net?Local.act('evolve',slot,i):battle.evolve(slot,i)){Bastion.evolve(t);overlay='';save()}else noGold()
    });
  }
  button('cancel',65,y+412,290,45,tr('بازگشت','Back'),()=>overlay='','dark');
}
function insignia(x,y,i,scale=1){
  const ink=['','#db9cff','#ffcc57','#68ecff'][i];
  ctx.save();ctx.translate(x,y);ctx.scale(scale,scale);
  glow(0,0,23,ink+'bc');
  for(const d of [-1,1]){
    const v=i===1?10:i===2?3:15;
    path([[d*5,1],[d*18,-v],[d*13,1],[d*16,2],[d*6,7]],'#1c1730');
    path([[d*5,2],[d*16,-v+2],[d*10,3],[d*6,5]],ink);
  }
  path([[0,-10],[8,0],[0,9],[-8,0]],'#1a1130');
  path([[0,-8],[6,0],[0,7],[-6,0]],ink);
  spark(0,0,4,'#fff');ctx.restore();
}

function foeIcon(k,level=state?state.level:0){
  if(k===5&&(state?.custom||state?.trial)&&level===state.level)return Bosses[battle.bossID(state.phase==='prep')].icon;
  return k===5?bossOf(level).icon:Enemies[k].icon??k+6;
}
let introUntil=0;
function faceOff(){
  const o=Bosses[battle.bossID()],c=o.color,left=introUntil-time;
  const u=Math.min(1,(5-left)*2.1),mid=H*.48;
  const v=prefs.calm?1:1-(1-u)**3;
  buttons.length=0;
  ctx.save();
  ctx.globalAlpha=Math.min(1,Math.max(0,left*4));
  ctx.fillStyle='#020b1ce8';ctx.fillRect(0,0,W,H);
  glow(210,mid,227,c+'cc');
  for(let i=0;i<20;i++){
    const a=TAU*i/20+(prefs.calm?0:time*.08);
    path([[210,mid],[210+310*Math.cos(a),mid+310*Math.sin(a)],[210+310*Math.cos(a+.12),mid+310*Math.sin(a+.12)]],c+'18');
  }
  ctx.fillStyle='#031127';ctx.fillRect(0,0,W,mid-185);ctx.fillRect(0,mid+161,W,H-mid-161);
  for(const y of [mid-185,mid+161])path([[0,y],[420,y]],c,1.8);
  label(name(Chapters[battle.realm.chapter]),210,mid-259,17,aqua);
  label(name(Chronicle.text[battle.realm.chapter][1]),210,mid-217,18,gold,380);
  if(!prefs.calm)ambient(false,34);
  ellipse(210,mid+125,106,16,'#07102498');
  const size=280*v+(prefs.calm?0:6*Math.sin(time*3));
  sprite(o.icon,210+174*(1-v),mid-18,size,size);
  label(name(o.name),210,mid+196,27,c,370);
  label(name(o.tip),210,mid+232,16,white,366);
  label(tr('برای رد کردن لمس کن','Tap to skip'),210,H-29,14,aqua);
  ctx.restore();
  hit('skip',0,0,W,H,()=>{introUntil=0});
}
function healthBar(m,sy,x=207,w=205){
  const o=Bosses[battle.bossID()],c=o.color;
  const cue=castCue(m),text=cue?name(o.skill)+'   '+num(Math.ceil(cue)):name(o.name);
  rect(x,sy,w,49,11,'#21152b',cue?'#ff8b67':c,1.5);
  label(text,x+(w-31)/2,sy+15,14,cue?'#ffb997':white,w-44);
  label(['I','II','III'][m.rank-1],x+w-19,sy+15,16,c,34);
  rect(x+10,sy+29,(w-20),12,5,'#4e2836');
  const hp=Math.max(0,Math.min(1,m.hp/m.max));
  if(hp>0)rect(x+10,sy+29,(w-20)*hp,12,5,grad(sy+29,sy+41,['#ffca6c','#fc5543','#d72748']));
  for(const split of [x+10+(w-20)/3,x+10+2*(w-20)/3])path([[split,sy+28],[split,sy+42]],'#391a30',2);
  if(cue)rect(x+10,sy+44,(w-20)*Math.min(1,cue/1.25),3,1,gold);
}

const Type=Object.freeze({title:22,body:16,card:14,number:13});
function plusMark(x,y,r,col){path([[x-r,y],[x+r,y]],col,2.6);path([[x,y-r],[x,y+r]],col,2.6)}
function crossMark(x,y){path([[x-7,y-7],[x+7,y+7]],white,3);path([[x-7,y+7],[x+7,y-7]],white,3)}
function questionMark(x,y){
  ellipse(x,y,10,10,navy,gold,1);
  path([[x-4,y-3],[x-2,y-5],[x+3,y-5],[x+4,y-2],[x,y+1]],gold,2);
  ellipse(x,y+5,1.5,1.5,gold);
}
function twoLines(text,x,y,w,sz,color){
  ctx.font='800 '+sz+'px Royal, sans-serif';
  if(ctx.measureText(text).width<w)return label(text,x,y,sz,color,w);
  const words=text.split(' ');let split=1;
  for(;split<words.length&&ctx.measureText(words.slice(0,split+1).join(' ')).width<w;split++);
  label(words.slice(0,split).join(' '),x,y-sz*.7,sz,color,w);
  label(words.slice(split).join(' '),x,y+sz*.7,sz,color,w);
}
function towerDetails(){
  buttons.length=0;rect(0,0,W,H,0,'#020d22cf');
  const t=state.towers[slot],s=battle.stats(t.type,t.level,t.branch),n=t.level<3?battle.stats(t.type,t.level+1):null;
  const y=H/2-197;
  panel(26,y,368,394);Bastion.preview(t.type,t.level,t.branch,92,y+64,85);
  label(name(Towers[t.type].name),250,y+43,Type.title,gold,218);
  label(Roles.summary(t.type),250,y+79,Type.body,aqua,210);
  twoLines(name(t.branch?artFor(t.type,t.branch)[1]:Towers[t.type].tip),210,y+135,318,Type.body,white);
  label(tr('اکنون','Now'),244,y+182,Type.card,aqua);
  label(tr('بعدی','Next'),326,y+182,Type.card,gold);
  ['power','range','cd'].forEach((k,i)=>{
    const v=y+212+34*i;
    label([tr('قدرت','Power'),tr('برد','Range'),tr('ثانیه بین شلیک','Delay (seconds)')][i],126,v,Type.body,white,145);
    const fmt=s=>num(+s[k].toFixed(2));
    label(fmt(s),244,v,Type.body,aqua,70);label(n?fmt(n):'—',326,v,Type.body,gold,70);
  });
  button('return',57,y+316,306,55,tr('بازگشت','Back'),()=>overlay='','blue');
}
