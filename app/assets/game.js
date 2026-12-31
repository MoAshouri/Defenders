'use strict';
const canvas=document.getElementById('game');
let ctx=canvas.getContext('2d',{alpha:false});
const W=420,images={},buttons=[],fx=[],TAU=Math.PI*2;
let H=900,fieldTop=63,ground=688,dock=751,pixel=1,time=0,last=0,acc=0,checkpoint=0;
let page='home',overlay='',battle=null,state=null,slot=-1,card=-1,aim=false,speed=1;
let guidePage=0,guideReturn='',toast='',until=0,shake=0,flash=0,frost=0,drag=null,pressed='',ready=false;

let savingUntil=0,returnUntil=0;
function write(k,v){
  if(k==='battle')saved=v;
  const accepted=Checkpoint.put(k==='options'?v:prefs,saved);
  if(!accepted)inform(tr('ذخیره ناموفق بود • فضای گوشی را بررسی کن','Save failed • Check storage'),5);
  return accepted;
}
const prefs=Checkpoint.loaded.options||{fa:true,music:true,fx:true,stars:[0,0,0],records:[0,0,0]};
for(const key of ['records','stars'])while(prefs[key].length<Realms.length)prefs[key].push(0);
if(prefs.quality===undefined)prefs.quality=2;
if(!prefs.fps)prefs.fps=60;
let scene='',sceneTime=0;
initProfile();Chronicle.init(prefs);Kingdom.init(prefs);Trials.init(prefs);Command.init(prefs);
let saved=Checkpoint.loaded.battle;
const tr=(fa,en)=>prefs.fa?fa:en, name=o=>o[prefs.fa?0:1];
function num(n){return prefs.fa?String(n).replace(/[0-9]/g,c=>'۰۱۲۳۴۵۶۷۸۹'[+c]):String(n)}
const gold='#ffdc72',white='#fff7e1',aqua='#a5e7ff',navy='#0a2039';
// Projection and distances share one scale. Camera coordinates stay in UI points.
const fieldScale=()=>Math.min(W/1024,ground/1536),lengthOnField=d=>d*fieldScale();
const X=x=>W*.5+lengthOnField(x-512),Y=y=>fieldTop+ground*.5+lengthOnField(y-768);
const worldX=x=>512+(x-W*.5)/fieldScale(),worldY=y=>768+(y-fieldTop-ground*.5)/fieldScale();
const crops=[
 [61,3,270,349],[405,15,270,337],[786,1,246,350],
 [54,360,255,358],[398,360,279,358],[749,360,316,358],
 [23,756,318,282],[366,751,353,281],[734,726,352,313],
 [0,1051,337,378],[337,1080,343,344],[686,1051,400,377]
];
// Respond only to sustained missed frames, with a much longer recovery
// window. Never persist a temporary reduction or change the 60 Hz simulation.
// Only elapsed times are collected. Bounded memory, local to this launch.
const FrameStats=(()=>{
  const rates={};
  function add(ms,rate){
    const q=rates[rate]??={frames:0,total:0,stalls:0,max:0,hist:new Uint32Array(252)};
    q.frames++;q.total+=ms;q.max=Math.max(q.max,ms);
    if(ms>100)q.stalls++;
    q.hist[Math.min(251,Math.round(ms))]++;
  }
  function report(){
    return Object.entries(rates).map(([speed,q])=>{
      let i=0,n=0;
      while(i<251&&(n+=q.hist[i])<q.frames*.95)i++;
      return {speed,frames:q.frames,seconds:q.total/1000,fps:q.frames*1000/q.total,p95ms:i,stalls:q.stalls,maxMs:q.max};
    });
  }
  return {add,report};
})();
const pacing={
  pressure:0,late:0,recovery:0,dirty:true,still:'',
  reset(){
    this.pressure=this.late=this.recovery=0;
    this.dirty=true;
  },
  sample(ms){
    if(ms<=0||ms>400||document.hidden||drag||overlay)return;
    const goal=1000/Math.min(60,prefs.fps);
    if(ms>Math.max(28,goal*1.35)){
      this.late++;this.recovery=0;
    }else{
      this.late=Math.max(0,this.late-2);
      this.recovery=ms<goal*1.16?this.recovery+ms:0;
    }
    const step=this.late>=7&&this.pressure<2?1:this.pressure>0&&this.recovery>=4000?-1:0;
    if(!step)return;
    this.pressure+=step;this.late=this.recovery=0;resize();
  },
  paint(){
    // Modal backgrounds do not advance. Keep input hit regions while idle.
    const still=Postcard.ready()?'postcard':page==='book'&&!RoyalBook.playing()?'book':page==='court'&&!Court.animated()||page==='arena'?page:page==='kingdom'&&City.idle()?'kingdom':overlay&&!state?.net&&overlay!=='brief'?overlay:
      page==='battle'&&time>=defeatUntil&&(state.phase==='lost'||state.phase==='gift')?state.phase:'';
    const changed=this.dirty||!still||this.still!==still||scene!==page||time-sceneTime<.28;
    this.rewardFrame=this.flying;this.flying=Inbox.active();
    this.dirty=false;this.still=still;
    return changed||Inbox.active()||this.rewardFrame;
  }
};
function detail(){return Math.max(0,prefs.quality-pacing.pressure)}
function adjustField(){
  fieldTop=65+(state?.trial?(state.trial.id===5?62:36):0)+(state?.ally||state?.net?51:0);
  dock=H-181;ground=dock-fieldTop;
}
function resize(){
  // CSS pixel bounds and the hit map must belong to the same frame.
  cancelTouch();buttons.length=0;
  const w=Math.min(innerWidth,innerHeight/1.61),h=Math.min(innerHeight,w*2.4);
  H=Math.round(W*h/w);pixel=Math.min([1,1.6,2.35][prefs.quality],(devicePixelRatio||1)*w/W);
  pacing.dirty=true;
  if(pacing.pressure&&pixel>1)pixel=Math.max(1,pixel*(pacing.pressure===1?.75:.52));
  canvas.width=Math.round(W*pixel);canvas.height=Math.round(H*pixel);
  canvas.style.width=w+'px';canvas.style.height=h+'px';ctx.setTransform(pixel,0,0,pixel,0,0);
  adjustField();pan(0,0);
}
function rounded(x,y,w,h,r){
  r=Math.min(r,w*.5,h*.5);ctx.beginPath();ctx.moveTo(x+r,y);
  ctx.arcTo(x+w,y,x+w,y+h,r);ctx.arcTo(x+w,y+h,x,y+h,r);
  ctx.arcTo(x,y+h,x,y,r);ctx.arcTo(x,y,x+w,y,r);ctx.closePath();
}
function rect(x,y,w,h,r,fill,stroke='',lw=1){
  rounded(x,y,w,h,r);if(fill){ctx.fillStyle=fill;ctx.fill()}
  if(stroke){ctx.strokeStyle=stroke;ctx.lineWidth=lw;ctx.stroke()}
}
function grad(y,end,colors){
  const g=ctx.createLinearGradient(0,y,0,end);colors.forEach((c,i)=>g.addColorStop(i/(colors.length-1),c));return g;
}
function ellipse(x,y,w,h,c,s='',lw=1){
  ctx.beginPath();ctx.ellipse(x,y,w,h,0,0,TAU);
  if(c){ctx.fillStyle=c;ctx.fill()}if(s){ctx.lineWidth=lw;ctx.strokeStyle=s;ctx.stroke()}
}
function path(pts,color,lw=0){
  ctx.beginPath();ctx.moveTo(...pts[0]);for(let i=1;i<pts.length;i++)ctx.lineTo(...pts[i]);
  if(lw){ctx.lineJoin='round';ctx.lineCap='round';ctx.strokeStyle=color;ctx.lineWidth=lw;ctx.stroke()}
  else{ctx.closePath();ctx.fillStyle=color;ctx.fill()}
}
const widths=new Map();
function spanOf(s){
  const id=ctx.font+'|'+s;
  let width=widths.get(id);
  if(width===undefined){
    width=ctx.measureText(s).width;
    if(widths.size>=512)widths.delete(widths.keys().next().value);
    widths.set(id,width);
  }
  return width;
}
function label(s,x,y,size=16,col=white,width=400,align='center',stroke=true,weight=800){
  if(prefs.fa&&String(s)==='+'){plusMark(x,y,size*.3,col);return}
  if(prefs.fa)s=String(s).replace(/%/g,'٪').replace(/[—−]/g,'-').replace(/[•|]/g,'-').replace(/›/g,'«').replace(/‹/g,'»').replace(/ \/ /g,' از ').replace(/\//g,' از ').replace(/ \+ /g,' و ');
  if(prefs.fa&&align==='center'&&/^\+[۰-۹0-9.٫٪]+$/.test(s)){
    const body=s.slice(1),pad=size*.68;
    ctx.font=weight+' '+size+'px Royal, sans-serif';
    const measured=Math.min(width-pad,spanOf(body));
    plusMark(x-measured/2,y,size*.23,col);
    return label(body,x+pad/2,y,size,col,width-pad,align,stroke,weight);
  }
  ctx.font=weight+' '+size+'px '+(/[a-zA-Z/×✓∞•]/.test(s)&&!/[؀-ۿ]/.test(s)?'sans-serif':'Royal, sans-serif');ctx.textBaseline='middle';ctx.textAlign=align;
  ctx.direction=prefs.fa?'rtl':'ltr';ctx.lineJoin='round';
  if(prefs.fa&&width<400){
    const span=spanOf(s);
    if(span>width){size*=width/span;ctx.font=weight+' '+size+'px Royal, sans-serif'}
  }
  if(stroke){ctx.lineWidth=size*.155;ctx.strokeStyle='#04152bb0';ctx.strokeText(String(s),x,y+1,width)}
  ctx.fillStyle=col;ctx.fillText(String(s),x,y,width);
}
function star(x,y,r,on=true){
  const pts=[];for(let i=0;i<10;i++){
    const d=(i%2?.49:1)*r;pts.push([x+Math.sin(i*Math.PI/5)*d,y-Math.cos(i*Math.PI/5)*d])
  }
  path(pts,on?grad(y-r,y+r,['#fffcca','#ffde3d','#ed8614']):'#355171');
  path([...pts,pts[0]],on?'#a45a13':'#7190a7',1.3);
}
function coin(x,y,r=10){
  ellipse(x,y+1,r,r,'#9e5310','#693706',1.2);
  ellipse(x,y-1,r,r,grad(y-r,y+r,['#fffc9a','#ffba17','#ff9200']),'#fff1a7',1.15);
  ellipse(x,y-1,r*.69,r*.69,'','#ce7205',1.3);
  const q=r*.45;path([[x,y-q-1],[x+q*.72,y-1],[x,y+q-1],[x-q*.72,y-1]],'#fffed5');
}
function heart(x,y,r=12){
  ctx.save();ctx.translate(x,y);ctx.scale(r/12,r/12);ctx.beginPath();ctx.moveTo(0,11);
  ctx.bezierCurveTo(-25,-4,-7,-17,0,-8);ctx.bezierCurveTo(7,-17,25,-4,0,11);
  ctx.fillStyle=grad(-10,10,['#ff9d94','#fc354b','#bf102d']);ctx.fill();ctx.lineWidth=1.4;
  ctx.strokeStyle='#ffd2ad';ctx.stroke();ellipse(-5,-5,2.6,1.7,'#ffdfcc');ctx.restore();
}
function sprite(id,x,y,w,h=w,flip=false,pose=null){
  if(id>=80&&id<130)return Motion.costume(id,x,y,w,h,flip,pose);
  if(id>=150)return Bastion.preview(id-150,1,0,x,y,Math.min(w,h));
  let source=images.sprites,box=crops[id];
  if(id>=28){
    source=id>=44?images.kings:images.horde;
    const cell=(id-28)%16,r=cell>>2,c=cell%4;
    const rows=id>=44?[0,318,613,934,1254]:[0,306,611,936,1254];
    const cols=id>=44?[0,312,625,937,1254]:[0,315,620,938,1254];
    box=[cols[c],rows[r],cols[c+1]-cols[c],rows[r+1]-rows[r]];
  }else if(id>=12){
    source=images.reborn;
    const cell=id-12;
    const rows=[0,313,615,925,1254];
    const cols=[[0,322,647,945,1254],[0,310,622,930,1254],[0,317,616,951,1254],[0,326,601,943,1254]];
    const r=cell>>2,c=cell%4;
    box=[cols[r][c],rows[r],cols[r][c+1]-cols[r][c],rows[r+1]-rows[r]];
  }
  const [sx,sy,sw,sh]=box,k=Math.min(w/sw,h/sh),dw=sw*k,dh=sh*k;
  if((id<5||id>=12&&id<19)&&skinActive('ember_towers'))return Wardrobe.plate(source,box,'base'+id,x-dw/2,y-dh/2,dw,dh);
  if(pose&&Motion.types.has(id))return Motion.draw(id,source,box,x,y,dw,dh,flip,pose);
  if(flip){ctx.save();ctx.translate(x,y);ctx.scale(-1,1);ctx.drawImage(source,sx,sy,sw,sh,-dw/2,-dh/2,dw,dh);ctx.restore()}
  else ctx.drawImage(source,sx,sy,sw,sh,x-dw/2,y-dh/2,dw,dh);
}
function panel(x,y,w,h){
  rect(x,y+5,w,h,19,'#020c1ad0');
  rect(x,y,w,h,19,grad(y,y+h,['#245481','#0e2c50','#091c36']),'#603512',5);
  rect(x,y,w,h,19,'',grad(y,y+h,['#fff5bc','#d79231','#ffd978']),2.6);
  rect(x+5,y+5,w-10,h-10,14,'','#86cff64d',1.3);trim(x+8,y+8,w-16,h-16,'#e7bf67');
}
const paints={
 blue:['#4caff3','#2274c4','#15458c','#09264d','#9cdeff'],
 dark:['#274869','#183555','#10253d','#061321','#557393'],
 green:['#b0ee48','#61b318','#318412','#175115','#fff2a4'],
 orange:['#ffd968','#f6a120','#d8650c','#873709','#ffef9d'],
 red:['#ff8266','#db4134','#a71c26','#620e1d','#ffb493'],
 purple:['#c182fc','#8646d3','#5626a0','#310e59','#f6beff']
};
function tile(x,y,w,h,style,r=12,hot=false){
  const a=paints[style];rect(x,y+3,w,h,r,a[3],'#030e25',2.5);
  rect(x,y,w,h-1,r,grad(y,y+h,a.slice(0,3)),hot?'#fffbb8':a[4],hot?3:1.6);
  if(w>75&&h>=36){
    rect(x+3,y+3,w-6,h-7,r-2,'',grad(y,y+h,['#fffef394','#ffffff0a','#01081b59']),1);
    path([[x+r,y+h-4],[x+w-r,y+h-4]],'#0a112329',1.8);
  }
  rect(x+4,y+3,w-8,Math.min(14,h*.38),Math.max(1,r-3),grad(y,y+17,['#ffffff3b','#ffffff00']));
  if(hot)rect(x+1,y+1,w-2,h-3,r,'#17081635');
}
function hit(id,x,y,w,h,action){
  buttons.push({id,x,y,w,h,action});
}
function button(id,x,y,w,h,txt,action,style='blue',size=18){
  const down=pressed===id;const yy=y+(down?2:0);
  tile(x,yy,w,h-(down?2:0),style,Math.min(14,h*.26),down);
  if(txt==='‹'||txt==='›'){
    const d=txt==='‹'?-1:1,c=x+w/2,m=yy+h/2;
    path([[c-d*4,m-8],[c+d*4,m],[c-d*4,m+8]],white,3);
  }else if(txt==='?'||txt==='؟'){
    const c=x+w/2,m=yy+h/2;
    ctx.beginPath();ctx.arc(c,m-4,6,Math.PI,TAU+.86);ctx.lineTo(c,m+4);
    ctx.strokeStyle=white;ctx.lineWidth=2.9;ctx.stroke();ellipse(c,m+9,1.8,1.8,white);
  }else if(txt)label(txt,x+w/2,yy+h/2,size,white,w-14);
  hit(id,x,y,w,h+4,action);
}
function glow(x,y,r,col){
  const a=ctx.createRadialGradient(x,y,0,x,y,r);a.addColorStop(0,col);a.addColorStop(1,col.slice(0,7)+'00');
  ctx.fillStyle=a;ctx.fillRect(x-r,y-r,2*r,2*r);
}
function spark(x,y,r,c){
  path([[x,y-r],[x+r*.19,y-r*.17],[x+r*.7,y],[x+r*.17,y+r*.16],[x,y+r],[x-r*.16,y+r*.17],[x-r*.7,y],[x-r*.17,y-r*.17]],c);
}
function ambient(snow=false,count=28){
  if(prefs.calm||!detail())return;
  ctx.save();
  for(let i=0;i<count;i++){
    const u=i*37.84+time*(.48+i%3*.19);
    const x=(i*129.3+Math.sin(u)*12+W)%W;
    const y=((i*64.21+(snow?1:-1)*time*(11+(i%9)*2.7))%H+H)%H;
    ctx.globalAlpha=.46+Math.sin(u*1.8)*.3;
    if(snow)ellipse(x,y,1+i%3*.42,1+i%3*.42,'#fff');
    else spark(x,y,1.7+i%4,'#fff98a');
  }ctx.restore();
}
function switchLang(){prefs.fa=!prefs.fa;write('options',prefs)}
function mute(){prefs.music=prefs.fx=!(prefs.fx||prefs.music);write('options',prefs)}
function speaker(x,y){
  path([[x-11,y-4],[x-6,y-4],[x+1,y-10],[x+1,y+10],[x-6,y+4],[x-11,y+4]],white);
  if(prefs.music||prefs.fx){
    for(let i=0;i<2;i++){ctx.beginPath();ctx.arc(x,y,6+i*5,-.88,.88);ctx.strokeStyle=white;ctx.lineWidth=2;ctx.stroke()}
  }else for(const k of [1,-1])path([[x+5,y-4*k],[x+12,y+4*k]],white,2.5);
}

function guide(backTo){guideReturn=backTo;guidePage=guideSheet=0;page='guide';overlay=''}
function backdrop(img,x,y,w,h,focus=.5){
  const k=Math.max(w/img.width,h/img.height),sw=w/k,sh=h/k;
  ctx.drawImage(img,(img.width-sw)/2,(img.height-sh)*focus,sw,sh,x,y,w,h);
}
function filigree(cx,cy,width,col='#dbb364'){
  for(const d of [-1,1]){
    path([[cx+9*d,cy],[cx+d*(width-5),cy]],col+'89',1);
    path([[cx+d*9,cy],[cx+d*24,cy-1.6],[cx+d*42,cy],[cx+d*24,cy+1.6]],col);
  }
  path([[cx-5,cy],[cx,cy-4],[cx+5,cy],[cx,cy+4]],col);
}
function sceneBase(title,back){
  backdrop(images.cover,0,0,W,H,.95);
  ctx.fillStyle=grad(0,H,['#031027f9','#091d38c7','#020e20ed']);ctx.fillRect(0,0,W,H);
  ambient(false,17);label(title,210,45,26,gold,258);filigree(210,73,125);
  button('back',16,31,48,43,'',back,'dark');
  path([[45,43],[35,53],[45,63]],white,3.8);
}

function guideView(){
  sceneBase(tr('راهنمای بازی','FIELD GUIDE'),leaveGuide);
  const tabs=[tr('روش بازی','Play'),tr('برج‌ها','Towers'),tr('دشمن‌ها','Enemies'),tr('ترکیب','Fusion')];
  for(let i=0;i<4;i++)button('tab'+i,13+i*100,99,93,42,tabs[i],()=>{guidePage=i;guideSheet=0},guidePage===i?'orange':'dark',16);
  const tips=[
   [['ساخت برج','Build'],['روی علامت + بزن و یک برج انتخاب کن.','Tap a +, then choose a tower.'],0],
   [['دفاع از قلعه','Defend'],['سقوط هر قلعه یعنی شکست. برج‌ها خودکار شلیک می‌کنند.','Protect both keeps. Towers fire on their own.'],5],
   [['ارتقا و هدف‌گیری','Improve'],['برج را لمس کن تا ارتقا بدهی یا هدف را عوض کنی.','Tap a tower to upgrade or retarget.'],1],
   [['جادوی یخ','Blizzard'],['همه‌ی دشمنان را چند ثانیه منجمد کن.','Freeze the entire road for a few seconds.'],2],
   [['بارش شهاب','Meteor'],['شهاب را انتخاب کن و روی گروه دشمن بزن.','Select the meteor, then tap a group.'],4],
   [['قهرمان','Hero'],['چهره و سپس نقشه را بزن. ستاره قدرت ویژه است.','Tap portrait then map. Tap the full star to cast.'],19],
   [['تکامل','Evolve'],['برج سطح سه را لمس کن و یک مسیر تکامل بخر.','Buy a permanent specialization at level three.'],12],
   [['ترکیب عناصر','Fusion'],['دو عنصر سازگار را در ۱٫۳۵ ثانیه به یک هدف بزن.','Hit one foe with matching elements within 1.35 s.'],3],
   [['تله و پل','Tactics'],['با دکمهٔ میخ، پل را تخریب کن یا تله بخر.','Tap spikes beside zoom for traps and bridges.'],1],
   [['روز و شب','Day and night'],['روز، خورشید و شب، سایه قوی‌تر است.','Sun gains by day. Shade gains by night.'],14],
   [['طوفان','Storms'],['باران قدرت رعد را بیشتر و شن برد را کمتر می‌کند.','Rain buffs Storm. Sand reduces range.'],3],
   [['موج بعدی','Next wave'],['پیش از پایان موج، موج بعد را با جایزه بفرست.','Call early for extra gold when available.'],6],
   [['نقشهٔ جهان','World map'],['نقشه را بکش. دکمهٔ درصد برای بزرگ‌نمایی است.','Drag to travel. Tap the percentage to zoom.'],44],
   [['دروازهٔ پنهان','Hidden gate'],['سه ستاره در هر سرزمین، چالش آن را باز می‌کند.','Three stars in a realm open its secret challenge.'],17],
   [['خزانه','Treasury'],['با تکه‌ها وسیله بساز. سه وسیله را ادغام کن.','Craft gear with shards. Merge three of one kind.'],12],
   [['فرمانروایان','Realm bosses'],['هر باس سه فاز دارد. نگذار به قلعه برسد.','Three phases. Stop the boss before the gate.'],44]
  ];
  const full=guidePage===0?tips:guidePage===3?Fusions.map(([a,b,n])=>[n,
    [0,1].map(j=>Towers[a].name[j]+' + '+Towers[b].name[j]),towerIcon(a),towerIcon(b)]):
    guidePage===1?Towers.map((o,i)=>[o.name,o.tip,towerIcon(i)]):
    [...Bosses.map(o=>[o.name,o.tip,o.icon]),...Enemies.map((o,i)=>[o.name,o.tip,foeIcon(i)]).filter((_,i)=>i!==5)];
  const pages=Math.ceil(full.length/6);
  const list=full.slice(guideSheet*6,guideSheet*6+6);
  const step=Math.min(118,(H-(pages>1?240:185))/6);
  if(pages>1){
    const y=H-62;
    button('prev',28,y,88,40,'‹',()=>guideSheet=(guideSheet+pages-1)%pages,'blue',23);
    button('more',304,y,88,40,'›',()=>guideSheet=(guideSheet+1)%pages,'blue',23);
    label(num(guideSheet+1)+' / '+num(pages),210,y+20,17,gold);
  }
  list.forEach(([n,desc,id,pair],i)=>{
    const y=166+i*step;
    rect(16,y,388,step-7,13,'#09203eea','#487199',1.5);
    const size=Math.min(step-14,70);
    ellipse(60,y+step/2-4,38,Math.min(36,step*.41),'#04122592','#53799688');
    if(pair!==undefined){
      sprite(id,41,y+step/2-5,44,Math.min(48,size));
      sprite(pair,80,y+step/2-5,44,Math.min(48,size));
    }else sprite(id,60,y+step/2-5,size,size);
    const x=prefs.fa?384:106,a=prefs.fa?'right':'left';
    label(name(n),x,y+step*.255,18,gold,272,a);
    const info=name(desc);
    ctx.font='600 14px Royal, sans-serif';
    if(ctx.measureText(info).width>272){
      const words=info.split(' ');let cut=1;
      while(cut<words.length-1&&ctx.measureText(words.slice(0,cut+1).join(' ')).width<266)cut++;
      label(words.slice(0,cut).join(' '),x,y+step*.51,14,white,272,a,false,600);
      label(words.slice(cut).join(' '),x,y+step*.51+17,14,white,272,a,false,600);
    }else label(info,x,y+step*.62,14,white,272,a,false,600);
  });
}
function leaveGuide(){page=guideReturn;if(page==='battle')overlay='pause'}

// The simulation owns all gameplay. Particles and sound never change the outcome.
function save(){
  if(!state||state.practice||state.net)return;
  if(state.custom){
    if(Workshop.saveBattle(state))savingUntil=time+.88;
    else inform(tr('ذخیرهٔ نبرد ناموفق بود','Run could not be saved'),4);
    checkpoint=time;return;
  }
  const snap=['lost','won'].includes(state.phase)?null:JSON.parse(JSON.stringify(state));
  if(state.trial)prefs.arena.save=snap;else saved=snap;
  if(write('options',prefs))savingUntil=time+.88;
  checkpoint=time;
}
let victoryAt=0,payout=null;
function start(level,data=null,difficulty=prefs.difficulty,secret=false,trial=null,design=null,localBattle=null){
  giftView=null;advice=null;defeatUntil=0;savingUntil=0;returnUntil=0;resetRoute();cancelTouch();zoom(1);acc=0;bank=0;introUntil=0;
  boardCache=null;Volley.reset();battle=localBattle||new Battle(level,data,eventFx,design);battle.timing=Volley;state=battle.data;if(!data&&!state.custom){
    equipHero(state,trial?.lead??prefs.active);Chronicle.apply(battle,difficulty,secret);Kingdom.apply(prefs.kingdom,state);
    if(trial)Trials.apply(state,trial);
    if(trial?.partner!=null){
      const ally={};Heroes.init(ally);equipHero(ally,trial.partner);
      state.ally=ally.hero;state.ally.energy=state.hero.energy;
    }
  }
  if(state.trial){
    const t=state.trial;
    t.prior??=t.lead!=null?prefs.arena.heroBest?.[Trials.key(t)]||0:prefs.arena.best[t.id]||0;
  }
  adjustField();
  if(!state.net&&!state.custom&&!state.trial&&!state.practice){
    if(!data)Outposts.arm(battle);
    battle.beforeWave=captureWave;prefs.discovered[level]=true;if(!state.secret)remember(level);
  }
  page='battle';overlay='';speed=1;fx.length=0;shake=flash=frost=0;toast='';clearChoice();
  if(!state.net&&!state.custom&&!state.trial&&!state.practice)moveChapter(battle.realm.chapter);if(!data)save();
  if(data?.phase==='fight'&&!prefs.calm)returnUntil=time+3;
}
function resumeGame(){if(saved)start(saved.level,JSON.parse(JSON.stringify(saved)))}
function clearChoice(){slot=card=-1;aim=false}
function inform(s,duration=1.8){toast=s;until=time+duration}
const fusionNames=new WeakMap();
function effect(type,x,y,life,extra={}){
  if(type==='ring'&&extra.mix!==undefined&&fx.some(p=>p.mix===extra.mix&&p.age<.15&&Math.hypot(p.x-x,p.y-y)<100))return;
  if(type==='dust'&&fx.length>35&&fx.some(p=>p.type==='dust'&&p.age<.036&&Math.abs(p.x-x)<24&&Math.abs(p.y-y)<28))return;
  if(speed>1&&['dust','smoke','fragments','scorch','spark'].includes(type))life/=Math.sqrt(speed);
  const cap=[48,96,156][detail()];
  if((type==='dust'||type==='smoke'||type==='scorch')&&fx.length>=cap*.48)return;
  if(fx.length>=cap){
    const i=fx.findIndex(e=>e.type==='dust'||e.type==='scorch');
    if(i<0)return;
    fx.splice(i,1);
  }
  fx.push({type,x,y,life,age:0,...extra});
}
function burst(x,y,color,count=7,velocity=120){
  if(prefs.calm)return;
  count=Math.ceil(count*[.25,.6,1][detail()]);
  for(let i=0;i<count;i++){
    const a=Math.random()*TAU,v=(.2+Math.random())*velocity;
    effect('dust',x,y,.28+Math.random()*.35,{color,vx:Math.cos(a)*v,vy:Math.sin(a)*v-48,size:1.3+Math.random()*2.7});
  }
}
function eventFx(kind,x,y,a,b,c){
  if(['prep','gift','won','lost'].includes(kind)){
    const token=state.wave+'-'+kind;
    if(state.lastSettlement===token)return;
    state.lastSettlement=token;
  }
  if(!state.net&&!state.custom&&!state.trial&&!state.practice&&state.level===0){
    if(kind==='upgrade')state.learnedUpgrade=true;
    if(kind==='meteor')state.learnedMeteor=true;
    if(state.learnedUpgrade&&state.learnedMeteor)prefs.trained=true;
  }
  if(state.trial?.quest!=null)Sagas.track(state.trial,kind,kind==='heroHit'?c:a);
  if(kind==='kill'&&state.trial?.id===5&&state.trial.wall&&state.trial.ammo===9){
    inform(tr('۹ مهمات • منجنیق آماده است','9 ammo • Catapult ready'),2);Sound.play('build');
  }
  if(!state.net&&!state.custom&&!state.practice&&kind!=='shot'&&kind!=='impact')Command.log(prefs,state,kind,b,kind==='kill'&&b===5?battle.bossID():0,battle.keepLimit());
  if(kind!=='warn'&&(kind!=='arc'||!c))Sound.play(kind,a,(x-512)/1024);
  if(!prefs.calm&&detail()){
    if((kind==='impact'&&(a===1||a===2))||kind==='meteor'){
      effect('fragments',x,y,.47,{r:b||224,ice:a===2,spin:Math.random()*TAU});
      if(a!==2&&a!==11)effect('scorch',x,y,1.7);
    }
    if(kind==='kill')effect('fall',x,y,b===5?.78:.38,{id:b,dir:c});
    if(kind==='build'||kind==='upgrade')effect('raise',x,y,.38);
  }
  switch(kind){
    case 'ambush':route={keep:-1,lane:a,begin:time,until:time+2};inform(tr('کمین در مسیر ','Ambush in lane ')+num(a+1));Sound.play('deny');break;
    case 'collapse':shake=5;burst(x,y,'#eda965',21);break;
    case 'trap':effect('ring',x,y,.45,{r:Tactics.radius(a),color:a?aqua:gold});burst(x,y,a?aqua:gold,15);break;
    case 'fusion':
      effect('ring',x,y,.42,{r:133,mix:a,color:'#e6b5ff'});
      if(time-(fusionNames.get(Fusions[a])??-2)>1.2){
        fusionNames.set(Fusions[a],time);inform(name(Fusions[a][2]),.95);
      }
      break;
    case 'evolve':shake=3;effect('ring',x,y,.64,{r:146,color:gold});burst(x,y-60,a,24,235);break;
    case 'upgrade':case 'build':burst(x,y-60,a,16,190);effect('ring',x,y,.5,{r:80,color:a});break;
    case 'shot':
      if(a===1&&!prefs.calm&&detail())effect('smoke',x,y,.39,{dir:b||1,level:c||1});
      break;
    case 'pierce':
      if(!prefs.calm)effect('pierce',x,y,.17,{tx:a,ty:b});break;
    case 'arc':effect('arc',x,y,.21,{tx:a,ty:b,first:!c,jitter:Array.from({length:8},()=>Math.random()*18-9)});break;
    case 'impact':effect('ring',x,y,.28,{r:b,pulse:a===11,color:Towers[a].color});burst(x,y-18,Towers[a].color,a===11?0:a===10?3:6,176);break;
    case 'spark':
      if(!prefs.calm)effect('strike',x,y,.18,{id:b,color:a,spin:Math.random()*TAU});
      burst(x,y-39,a,2);break;
    case 'kill':burst(x,y-36,b===5?'#ff5b25':'#f9ce5b',b===5?26:8,190);
      {
        const near=fx.find(e=>e.amount&&e.age<.18&&Math.abs(e.x-x)<102&&Math.abs(e.y-y+57)<70);
        if(near){near.amount+=a;near.text=(prefs.fa?'':'+')+num(near.amount);near.age=0}
        else effect('float',x,y-57,.69,{amount:a,text:(prefs.fa?'':'+')+num(a),color:gold,coin:true});
      }break;
    case 'heal':effect('float',x,y-66,.56,{text:'+',color:'#9cff60'});break;
    case 'gold':effect('float',x,y-35,.78,{text:prefs.fa?num(a):'+'+num(a),color:gold,coin:true});break;
    case 'block':
      effect('ring',x,y,.55,{r:135,color:aqua});
      effect('float',x,y-118,.9,{text:tr('سپر ','Guard ')+num(a),color:aqua});break;
    case 'leak':flash=.38;shake=5;effect('float',x,y-80,.86,{text:'−'+num(a),color:'#ff7777'});break;
    case 'crack':burst(x,y,'#f6d08f',6,130);break;
    case 'wreck':
      if(!prefs.calm)effect('rubble',x,y,.82,{seed:b});
      effect('float',x,y-55,1.2,{amount:a,text:(prefs.fa?'':'+')+num(a),color:gold,coin:true});
      Sound.play('collapse',0,(x-512)/1024);break;
    case 'meteor':shake=7;burst(x,y,'#ff9c2a',24,330);effect('ring',x,y,.51,{r:224,color:'#ff7628'});
      if(!prefs.calm)effect('comet',x,y,.29);
      else effect('strike',x,y,.13,{id:4,color:'#ffc079',spin:0});
      break;
    case 'blizzard':frost=.72;break;
    case 'boss':
      if(state.net){inform(name(Bosses[battle.bossID()].name),2);shake=3;break}
      introUntil=time+(prefs.calm?3.5:5);shake=4;zoom(1);clearChoice();toast='';break;
    case 'rage':
      shake=4;effect('ring',x,y,.6,{r:200,color:Bosses[battle.bossID()].color});
      inform(name(Bosses[battle.bossID()].name)+'   '+tr('فاز ','Phase ')+num(a),1.25);break;
    case 'skill':
      effect('ring',x,y,.6,{r:265,boss:a,color:Bosses[a].color});shake=4;
      inform(name(Bosses[a].skill),1.2);break;
    case 'link':{
      const [u,v]=[state.hero,state.ally].map(h=>name(Heroes.creeds[Heroes.affinity[h.id]]));
      inform(u+'  +  '+v);Sound.play('evolve');shake=4;
      effect('arc',x,y,.52,{tx:a,ty:b,first:true,jitter:Array.from({length:8},()=>Math.random()*28-14)});
      for(const h of [state.hero,state.ally])effect('ring',h.x,h.y,.72,{r:493,color:Heroes.roster[h.id][1]});
      break;
    }
    case 'deploy':Sound.voice(a);effect('ring',x,y,.42,{r:Heroes.stats(state,state.ally?.id===a?state.ally:state.hero).range,color:Heroes.roster[a][1]});break;
    case 'ultimate':{
      const rec=prefs.legends[a],h=state.ally?.id===a?state.ally:state.hero;
      inform(ultimateName(a,h.echo));shake=5;Sound.play('evolve');
      if(rec.calls&&(rec.chapter>=2||market.owned.includes('hero_voices')))Sound.voice(16+a);
      if(rec.seals&&(rec.duo||market.owned.includes('hero_fx')))effect('seal',x,y,1.08,{id:a});
      effect('ring',x,y,.67,{r:530,color:Heroes.roster[a][1]});break;
    }
    case 'heroHit':effect('ray',x,y,.21,{tx:a,ty:b,id:c,color:Heroes.roster[c][1]});burst(a,b,Heroes.roster[c][1],4);break;
    case 'retreat':burst(x,y,Heroes.roster[a][1],15);break;
    case 'jam':effect('ring',x,y,.26,{r:90,color:'#fa6796'});break;
    case 'wave':resetRoute();if(state.realmBonus?.winter)frost=.62;clearChoice();inform(tr('موج ','WAVE ')+num(a),1.1);save();break;
    case 'lost':case 'won':case 'gift':case 'prep':
      resetRoute();clearChoice();toast='';
      cancelTouch();
      if(kind==='lost'&&!state.net&&!state.trial&&!state.custom){
        shake=0;zoom(1);advice=breachAdvice();
        if(advice&&!prefs.calm&&!state.practice){
          defeatUntil=time+.84;route={keep:-1,lane:advice.lane,begin:time,until:defeatUntil};
        }
      }
      if(state.net){overlay='';giftView=null;break}
      if(state.custom){
        if(kind==='won'||kind==='lost')Workshop.record(state);
        save();break;
      }
      if(state.practice){state.rehearsed=true;break}
      if(state.trial){
        if(Trials.record(prefs,state,kind))gainXP(kind);
        if(kind==='won'&&state.trial.lead!=null)Sagas.finish(state);
        save();break;
      }
      payout=gainXP(kind);
      if(kind==='won'){
        Chronicle.victory(prefs,state,battle.realm.chapter,starsWon());
        victoryAt=time;
      }
      if(!state.secret)prefs.records[state.level]=Math.max(prefs.records[state.level],state.cleared);
      save();break;
  }
}
function starsWon(){
  const max=battle.keepLimit();
  return state.hp>=max?3:state.hp>=max*.6?2:1;
}
function drawEffects(under=false){
  for(const e of fx){
    if(under!==(e.type==='ring'||e.type==='scorch'||e.type==='dust'||e.type==='smoke'||e.type==='fragments'))continue;
    const t=e.age/e.life,x=X(e.x),y=Y(e.y);
    ctx.save();ctx.globalAlpha=Math.min(fx.length>52&&e.type!=='float'?.62:1,(1-t)*2);
    if(e.type==='rubble')shatterCache(e,t,x,y);
    else if(e.type==='ray')Vfx.hero(e,t,x,y);
    else if(e.type==='seal')astralSeal(e.id,x,y,76,t);
    else if(e.type==='strike')Vfx.strike(e,t,x,y);
    else if(e.type==='smoke'){
      const ox=x+e.dir*(14+t*8),oy=y-28-4*(e.level-1)-t*18;
      ctx.globalAlpha=(1-t)*.65;
      for(let j=0;j<3;j++)ellipse(ox+5*Math.sin(2*j+t*4),oy-4*j,3+t*7,3+t*5,'#f3dfb9');
    }else if(e.type==='pierce'){
      ctx.globalAlpha=1-t;path([[x,y-15],[X(e.tx),Y(e.ty)-15]],'#fffbc0',1.9);
    }else if(e.type==='fragments')fragments(e,t,x,y);
    else if(e.type==='fall'){
      Motion.collapse(e,x,y,t);
    }else if(e.type==='scorch'){
      ellipse(x,y,19,10,'#30172145');glow(x,y,24,'#ff411ed0');
    }else if(e.type==='raise'){
      for(let i=0;i<6;i++)spark(x+22*Math.cos(i*TAU/6+t*3),y-66*t+7*Math.sin(i*TAU/6+t*3),4,'#fff9a8');
    }else if(e.type==='dust'){
      const px=x+lengthOnField(e.vx*e.age),py=y+lengthOnField(e.vy*e.age+195*e.age**2);
      ellipse(px,py,e.size*(1-t),e.size*(1-t),e.color);
    }else if(e.type==='float'){
      const yy=y-(prefs.calm?8:t*30);
      if(e.coin)coin(x-16,yy,5.8);
      label(e.text,x+3,yy,14,e.color);
    }else if(e.type==='ring'){
      Vfx.halo(e,t,x,y);
    }else if(e.type==='arc'){
      const tx=X(e.tx),ty=Y(e.ty)-15,sy=y-(e.first?47:17),p=[[x,sy]];
      for(let j=1;j<8;j++)p.push([x+(tx-x)*j/8+e.jitter[j],sy+(ty-sy)*j/8+e.jitter[7-j]]);
      p.push([tx,ty]);path(p,'#761bffa0',7);path(p,'#df9cff',3.7);path(p,'#ffffff',1.5);
    }else if(e.type==='comet'){
      ctx.globalAlpha=(1-t)**2;
      path([[x,y],[x+67,y-123]],'#ff792f95',19);
      path([[x,y],[x+47,y-85]],'#fff38a',6);
      glow(x,y,57,'#ffda41ef');
    }
    ctx.restore();
  }
}
function drawRange(x,y,r,color){
  ctx.save();ellipse(X(x),Y(y),lengthOnField(r),lengthOnField(r),color+'22','#1b302667',3.6);
  ctx.setLineDash([6,4]);ctx.lineDashOffset=-time*10;
  ellipse(X(x),Y(y),lengthOnField(r),lengthOnField(r),'',color,2.1);ctx.restore();
}
function pad(i){
  const [mx,my]=battle.realm.pads[i],x=X(mx),y=Y(my);
  const active=slot===i||card!==-1;
  if(active)ellipse(x,y,22+Math.sin(time*5)*2,18+Math.sin(time*5)*2,'#ffda3736','#fffca6',1.8);
  ellipse(x,y+3,18,14,'#3720196f');
  ellipse(x,y+1,16.8,13.3,active?'#a76c1d':'#704529','#543111',1.4);
  ellipse(x,y-1.5,16.8,13.3,active?'#e6a522':'#b68247','#ffe3a4',1.8);
  ellipse(x,y-1,13,10,active?'#c5701e':'#75442393');
  const a=7.2+(active?Math.sin(time*6):0);
  path([[x-a,y],[x+a,y]],'#653611',5);path([[x,y-a],[x,y+a]],'#653611',5);
  path([[x-a,y-1],[x+a,y-1]],'#fffce0',3.6);path([[x,y-a-1],[x,y+a-1]],'#fffce0',3.6);
}
function tower(t,i){Bastion.draw(t,i)}
// Read the boss clock in real seconds, without changing simulation or saved timing.
const warned=new WeakSet();
function castCue(m){
  const seconds=m.cast>0?m.cast:m.timer+1.25;
  return seconds<=1.25*speed?seconds/speed:0;
}
// Project the same target selection as Battle.skill, without mutating its lists.
function threat(m){
  const id=battle.bossID(),cue=castCue(m),s=state;
  if(!cue||id<6)return;
  const color=Bosses[id].color;
  const ring=(v,r,col=color)=>{
    const x=X(v.x),y=Y(v.y);
    ellipse(x,y,r,r*.55,'#220d2b2b','#301628',4);
    ellipse(x,y,r,r*.55,'',col,2.3);
  };
  const gap=t=>(t.x-m.x)**2+(t.y-m.y)**2;
  if(id===6||id===11){
    const group=s.towers.filter(Boolean);
    const target=id===6?group.filter(t=>gap(t)<310**2).slice(0,m.rank+1):group.sort((a,b)=>gap(a)-gap(b)).slice(0,1);
    for(const t of target){
      ring(t,27,'#ff944d');
      const x=X(t.x),y=Y(t.y)-40;
      ellipse(x,y,9,9,'#902810','#fff387',1.6);label('!',x,y,15,white);
    }
  }
  if(id===7)for(const t of s.towers)if(t)ring(t,21);
  if(id===8||id===10)for(const t of s.monsters){
    if(id===8?t.lane===m.lane:Enemies[t.type].trait==='wing')ring(t,15,id===8?gold:'#9bff95');
  }
  if(id===9||id===14)for(const offset of id===9?[1]:[0,1]){
    const lane=battle.lanes[(m.lane+offset)%battle.lanes.length],pos={};
    lane.place(Math.min(m.dist*(id===9?.54:.7),lane.length*.62),pos);
    ring(pos,19);ring(pos,13,'#fff2b3');
    path([[X(pos.x),Y(pos.y)-15],[X(pos.x),Y(pos.y)-5]],white,2.4);
  }
  if(id===13)ring(m,36);
  if(id===12||id===7){
    const y=dock-21;
    rect(114,y-13,192,26,11,'#160e29f0',color,1.6);
    label(tr('تأخیر در جادوها','Spell delay'),210,y,14,white,178);
  }
}
function monster(m){
  const x=X(m.x),y=Y(m.y),e=Enemies[m.type],w=Math.min(Math.max(.315,fieldScale())*e.size*(m.type===5?1.14:1),Math.max(33,(y-fieldTop)*1.12));
  const moving=!prefs.calm;
  const pose=moving?Motion.foe(m):null;
  const flying=Motion.types.get(foeIcon(m.type))==='fly';
  const cy=Math.max(fieldTop+11+w*.5,y-w*.401-(flying?7:0));
  if(m.type===5){
    const c=Bosses[battle.bossID()].color;
    glow(x,cy,w*.8,c+'a0');
    ellipse(x,y,39,12,'#230f3099',c,2);
    const cue=castCue(m);
    if(cue){
      const id=battle.bossID()-6;
      if(id>=0){
        const [dx,dy]=[[.09,.01],[-.27,-.05],[0,-.18],[.13,0],[-.19,-.19],[.11,-.14],[.29,-.24],[.19,-.12],[.32,-.18]][id];
        const px=x+(m.dir<0?-1:1)*dx*w,py=cy+dy*w;
        glow(px,py,17,c+'b3');spark(px,py,6,'#fff5c2');
      }
    }
    if(cue){
      if(!warned.has(m)&&interactive()){Sound.play('warn');warned.add(m)}
      const size=prefs.calm?1:cue;
      ellipse(x,y,43+18*size,18+9*size,'#ff453633','#ffed95',2);
    }else warned.delete(m);
  }
  footprint(x,y+1,w*.34,flying?.65:1);
  if(m.rage||m.burn>0)glow(x,cy,w*.78,'#ff5917d7');
  if(m.frozen>0||m.slow>0)ellipse(x,y,w*.45,6,'#8af8ff9f','#bbfbff',1.4);
  if(m.hit>0)glow(x,cy,w*.65,'#fffcccdb');
  ctx.save();
  ctx.translate(x,cy);
  if(m.veiled)ctx.globalAlpha=.46;
  sprite(foeIcon(m.type),0,0,w,w,m.dir<0,pose);ctx.restore();
  if(pose&&detail()&&m.type===5&&pose.wind>0){
    const c=Bosses[battle.bossID()].color;
    for(let i=0;i<3;i++){
      const a=i*TAU/3+state.clock*4;
      spark(x+Math.cos(a)*w*.45,cy+Math.sin(a)*w*.39,pose.wind*6,c);
    }
  }
  if(pose&&m.frozen<=0&&detail()===2&&!flying&&m.dist>40&&['heavy','run','gallop'].includes(Motion.types.get(foeIcon(m.type)))){
    const dust=(pose.phase/Math.PI)%1;
    if(dust<.44){
      ctx.save();ctx.globalAlpha=(.44-dust)*1.25;
      ellipse(x-m.dir*w*(.23+.46*dust),y-6*dust,1+9*dust,1+5*dust,'#fff2bf');ctx.restore();
    }
  }
  if(m.guard>0)ellipse(x,cy,w*.49,w*.49,'#ffd56a33',gold,1.5);
  if(m.haste>0)spark(x-w*.4,y-8,6,'#ffbc52');
  if(m.venom>0)ellipse(x-9,cy-9,4,5,'#91df20','#efffac');
  if(m.curse>0)spark(x+9,cy-8,8,'#ed92ff');
  if(m.burn>0)for(let i=0;i<3;i++)spark(x+Math.sin(i*21+m.id)*w*.25,y-((time*48+i*9)%26),4,'#ffce44');
  if(m.frozen>0){
    ellipse(x,cy,w*.46,w*.5,'#69dcff66','#ddffff',1.3);
    spark(x-w*.29,cy-10,6,'#f5ffff');
  }
  if(m.hp<m.max||m.type===5)healthQueue.push({m,w,x,cy});
}
const healthQueue=[];
function fieldVitals(){
  healthQueue.sort((a,b)=>b.m.hp/b.m.max-a.m.hp/a.m.max);
  for(const {m,w,x,cy} of healthQueue){
    const bw=Math.max(26,w*.74),by=Math.max(fieldTop+2,cy-w*.48-6);
    rect(x-bw/2-1,by-1,bw+2,6,2,'#281622');
    const hp=Math.max(0,m.hp/m.max);
    if(hp>0)rect(x-bw/2,by,Math.max(1.8,bw*hp),4,1,hp>.5?'#7cee3b':hp>.22?'#ffc522':'#ff4832');
  }
}
function projectile(b){
  const t=b.age/b.duration,k=b.type,j=k===1;
  if(k===11)return;
  const [x,y]=Bastion.point(b,t);
  if(k===7||k===9){Vfx.bolt(b,x,y,t);return}
  wake(b,t);
  if(k===0||k===6||k===10){
    const [u,v]=Bastion.point(b,t-.015),a=Math.atan2(y-v,x-u);
    if(k!==0){
      ctx.save();ctx.translate(x,y);ctx.rotate(a);
      if(k===6){
        path([[-19,0],[0,0]],'#482717',4);path([[-18,-.5],[0,-.5]],'#ffd675',1.6);
        path([[6,0],[-3,-3],[-1,0],[-3,3]],'#fff1cf');
        path([[-14,0],[-19,-3],[-19,3]],'#fe6941');
      }else{
        path([[-6,0],[-14,-3],[-18,0],[-14,3]],'#ff9e26');
        rect(-8,-3,10,6,1,'#563c3b','#ffce65');path([[7,0],[0,-4],[0,4]],'#ff4526');
      }
      ctx.restore();return;
    }
    const dx=Math.cos(a),dy=Math.sin(a);
    path([[x-14*dx,y-14*dy],[x,y]],'#592f10',3.1);path([[x-13*dx,y-13*dy],[x,y]],'#ffd277',1.7);
    path([[x+4*dx,y+4*dy],[x-3*dx+3*dy,y-3*dy-3*dx],[x-3*dx-3*dy,y-3*dy+3*dx]],'#f6feff');
  }else{
    if(j){glow(x,y,14,'#ffc66ce5');ellipse(x,y,5,5,'#28364b','#ffc66c',1.4)}
    else Vfx.bolt(b,x,y,t);
  }
}
const depthItems=[],depthPool=[];
function depthItem(y,unit,slot){
  const n=depthItems.length,entry=depthPool[n]??={};
  entry.y=y;entry.unit=unit;entry.slot=slot;depthItems.push(entry);
}
function field(){
  if(!state.trial&&state.phase==='lost'){if(time<defeatUntil)fallOfKeep();else zoom(1)}
  const s=state,r=battle.realm;ctx.save();
  ctx.beginPath();ctx.rect(0,fieldTop,W,ground);ctx.clip();
  const mid=fieldTop+ground/2;
  ctx.translate(210+camera.x,mid+camera.y);ctx.scale(camera.z,camera.z);ctx.translate(-210,-mid);
  if(!prefs.calm&&shake>.1)ctx.translate((Math.random()-.5)*shake,(Math.random()-.5)*shake);
  paintTerrain(s.level);
  daylight(r);localLight(r);supplyDepots();defenses();siege();roadSigns();fallFlames();
  if(s.practice&&s.phase==='prep'&&s.suggestPad>=0&&slot<0){
    const [x,y]=r.pads[s.suggestPad];
    ellipse(X(x),Y(y),24,24,'#65eefe24',aqua,2.8);
  }
  if(slot>=0){
    const t=s.towers[slot],k=t?t.type:card;
    if(k!==-1)drawRange(...r.pads[slot],battle.stats(k,t?t.level:1,t&&t.branch).range,Towers[k].color);
  }
  if(card>=0&&drag&&drag.moved&&drag.y<dock){
    const idx=closest(...unproject(drag.x,drag.y));
    if(idx!==-1&&!s.towers[idx])drawRange(...r.pads[idx],battle.stats(card).range,Towers[card].color);
  }
  drawEffects(true);
  healthQueue.length=0;depthItems.length=0;
  for(let i=0;i<s.towers.length;i++){
    const t=s.towers[i];
    if(!t)pad(i);else depthItem(t.y,t,i);
  }
  for(const m of s.monsters)if(m.hp>0)depthItem(m.y,m,-1);
  if(s.hero.life>0||s.hero.fallen>0)depthItem(s.hero.y,s.hero,-2);
  if(s.ally&&(s.ally.life>0||s.ally.fallen>0))depthItem(s.ally.y,s.ally,-2);
  depthItems.sort((a,b)=>a.y-b.y);
  for(const item of depthItems){
    if(item.slot===-2)ranger(item.unit);
    else if(item.slot===-1)monster(item.unit);
    else tower(item.unit,item.slot);
    item.unit=null;
  }
  Court.livery();
  if(s.trial)Arena.field();
  for(const b of s.bolts)projectile(b);
  drawEffects();
  if(detail()&&!prefs.calm){ambient(s.level===1,s.level===0?13:25);if(!s.custom?.sky)weather(r.chapter);storm()}
  if(flash>0||frost>0){
    ctx.globalAlpha=Math.max(flash,frost)*(prefs.calm?.13:.39);ctx.fillStyle=flash>0?'#fc391e':'#81edff';
    ctx.fillRect(0,fieldTop,W,ground);ctx.globalAlpha=1;
  }
  fieldVitals();keepMeters();
  if(s.net)Local.marker();
  for(const m of s.monsters)if(m.type===5&&m.hp>0)threat(m);
  if(aim){
    ctx.fillStyle=(aim==='hero'||aim==='ally')?'#004f3542':'#4c1b0f42';ctx.fillRect(0,fieldTop,W,ground);
    if(drag&&drag.y<dock&&drag.y>=fieldTop){
      const [x,y]=unproject(drag.x,drag.y),u=worldX(x),v=worldY(y);
      if(aim==='spike'||aim==='snare'){
        const kind=+(aim==='snare'),site=Tactics.site(battle,u,v,kind);
        if(site)drawRange(site.x,site.y,Tactics.radius(kind),kind?aqua:gold);
        else label('×',x,y,29,'#ff8368');
      }else drawRange(u,v,aim==='ally'?Heroes.stats(state,state.ally).range:aim==='hero'?Heroes.stats(state,state.net?Local.mine():state.hero).range:224,(aim==='hero'||aim==='ally')?'#68ffce':'#ffdd6a');
    }
  }
  ctx.restore();
}

// Cache the paint and exact hit rectangles together. No bitmap readback,
// persistent GPU texture per bank, or extra simulation tick on invalidation.
const InterfaceLayers=(()=>{
  const entries=new Map();
  function clear(){
    entries.forEach(e=>{e.sheet.width=1;e.sheet.height=1});
    entries.clear();
  }
  function paint(id,top,height,key,renderLayer){
    const scale=Math.min(2,pixel),w=Math.ceil(W*scale),h=Math.ceil(height*scale);
    let e=entries.get(id);
    if(!e){
      e={sheet:document.createElement('canvas')};entries.set(id,e);
    }
    if(e.key!==key||e.top!==top||e.scale!==scale||e.fa!==prefs.fa||e.state!==state||e.sheet.height!==h){
      const normal=ctx,base=buttons.length;
      try{
        if(e.sheet.width!==w||e.sheet.height!==h){e.sheet.width=w;e.sheet.height=h}
        ctx=e.sheet.getContext('2d');ctx.setTransform(w/W,0,0,h/height,0,-top*h/height);
        ctx.clearRect(0,top,W,height);
        renderLayer();
        Object.assign(e,{key,top,scale,fa:prefs.fa,state,hits:buttons.slice(base)});
      }finally{ctx=normal}
    }else buttons.push(...e.hits);
    ctx.drawImage(e.sheet,0,top,W,height);
  }
  return {paint,clear};
})();
function paintRack(){
  const s=state,y=dock+36;
    for(let i=0;i<6;i++){
      const k=s.trial?.deck?.[i]??bank*6+i,type=Towers[k],x=1+i*60,can=s.gold>=type.cost;
      const selected=card===k||slot>=0&&can;
      rect(x,y+3,57,78,10,'#021124','#011124',2);
      rect(x,y,57,78,10,grad(y,y+76,[type.color+'68','#142f52','#0b1c34']),selected?'#fff799':type.color+'a1',selected?2.8:1.55);
      if(!can)ctx.globalAlpha=.55;
      glow(x+28,y+25,26,type.color+'6c');
      sprite(towerIcon(k),x+30.5,y+20,41,41);
      Roles.mark(k,x+10,y+10);
      label(name(type.name),x+28.5,y+46,12,white,51);
      ctx.globalAlpha=1;
      rect(x+3,y+55,51,20,9,'#041022e6');
      coin(x+13,y+65,6);
      label(num(type.cost),x+35,y+65,13,can?gold:'#ff9177',29);
      hit('card'+k,x,y-1,58,79,()=>chooseCard(k));
    }
    if(s.trial?.deck){
      rect(374,y,40,77,12,navy,gold);relicArt(2,394,y+28,37);
      label(num(s.trial.deck.length),394,y+56,14,gold);
    }else{
    button('bank',361,y,58,73,'',flipBank,'blue');
    const d=bank===Math.ceil(Towers.length/6)-1?-1:1;
    path([[394-5*d,y+17],[394+4*d,y+26],[394-5*d,y+35]],white,3);
    label(num(bank+1)+'/'+num(Math.ceil(Towers.length/6)),394,y+56,13,gold,35);
    }
}
function hud(){
  const s=state;
  if(s.net)return paintStatus();
  InterfaceLayers.paint('status',0,fieldTop,[fieldTop,s.castles,s.hp,s.realmBonus?.shield,s.endless,s.wave,
    s.gold,s.phase,s.waveTotal,s.queue.length,battle.remaining(),s.trial?.waves,camera.z,speed,pressed].join('|'),paintStatus);
}
function paintStatus(){
  const s=state;
  ctx.fillStyle=grad(0,fieldTop,['#204675','#0b2341','#06172c']);ctx.fillRect(0,0,W,fieldTop);
  rect(0,fieldTop-3,W,3,0,grad(fieldTop-3,fieldTop,['#ffe78a','#835026']));
  const two=s.castles.length===2;
  const cells=two?s.castles:[s.hp];
  cells.forEach((v,i)=>{
    const x=2+i*60;
    rect(x,5,two?57:116,54,12,'#051529','#507496');
    if(two)keepSymbol(i,x+28,19,10);
    heart(x+(two?14:28),two?41:31,9);
    label(num(v),x+(two?37:66),two?41:31,17,white,31);
    if(two)hit('keep'+i,x,3,58,58,()=>focusKeep(i));
  });
  if(s.realmBonus?.shield){
    rect(44,13,32,17,7,'#174675',aqua);label('+'+num(s.realmBonus.shield),60,21,12,white,29);
  }
  const n=s.endless?'∞':num(s.trial?.waves||battle.realm.waves);
  coin(128,16,7);label(num(s.gold),156,16,14,gold,40);
  label(num(s.wave)+'/'+n,148,39,13,white,55);
  rect(123,51,51,6,3,'#061528','#446085');
  const fraction=s.phase==='fight'?Math.max(0,1-battle.remaining()/Math.max(1,s.waveTotal||s.queue.length)):s.wave?1:0;
  if(fraction>0)rect(124,52,49*fraction,4,2,'#9fe960');
  button('zoom',181,3,58,54,'',()=>zoom(camera.z===1?1.65:1),'dark');
  ellipse(207,27,11,11,'',aqua,2.4);path([[215,35],[224,44]],aqua,3.8);
  path([[201,27],[213,27]],white,2);if(camera.z===1)path([[207,21],[207,33]],white,2);
  button('tactics',241,3,58,54,'',()=>{clearChoice();overlay='tactics'},'dark');
  relicArt(12,270,30,43);
  if(s.net)Local.utility();else{
  button('speed',301,3,58,54,'',()=>speed=speed%4+1,speed===1?'dark':'orange',18);
  label(num(speed),323,30,20,white,16);
  path([[335,25],[343,35]],white,2);path([[343,25],[335,35]],white,2);
  }
  button('pause',361,3,58,54,'',pause,'blue');
  for(const x of [381,393])rect(x,19,6,22,2,white);
}
function noGold(){Sound.play('deny');inform(tr('سکه کافی نیست','Not enough gold'))}
function tryBuild(i,k){
  if(state.net?Local.act('build',i,k):battle.build(i,k)){clearChoice();toast='';save()}else if(!state.towers[i]){clearChoice();noGold()}
}
function chooseCard(k){
  if(state.gold<Towers[k].cost){card=-1;aim=false;noGold();return}
  aim=false;
  if(slot>=0&&!state.towers[slot]){tryBuild(slot,k);return}
  slot=-1;card=card===k?-1:k;toast='';
}
function deck(){
  const s=state,y=dock+36,t=slot>=0?s.towers[slot]:null;
  ctx.fillStyle=grad(dock,H,['#143962','#071a30','#0e2b4a']);ctx.fillRect(0,dock,W,H-dock);
  rect(0,dock,W,3,0,grad(dock,dock+3,['#ffe399','#855326']));
  if(t){
    const st=battle.stats(t.type,t.level,t.branch),next=t.level<3?battle.stats(t.type,t.level+1):null;
    const max=t.level===3;
    rect(5,y,91,73,11,'#06182e','#417599');
    label(name(Towers[t.type].name)+' '+num(t.level),50,y+13,Type.card,gold,84);
    label(Roles.summary(t.type),50,y+36,Type.number,aqua,85);
    label(num(st.power)+'  •  '+num(Math.round(st.range)),50,y+59,Type.number,white,82);
    hit('towerInfo',5,y,91,73,()=>overlay='towerInfo');
    button('upgrade',100,y,123,69,'',()=>{
      if(max){if(!t.branch)overlay='evolve';else overlay='towerInfo';return}
      if(state.net)Local.act('upgrade',slot);else if(!battle.upgrade(slot))noGold();else save()
    },max?(t.branch?'dark':'purple'):s.gold<st.price?'dark':'green',16);
    if(max)label(t.branch?name(artFor(t.type,t.branch)[0]):tr('تکامل','Evolve'),161,y+34,Type.body,white,111);
    else{
      plusMark(121,y+20,7,white);
      label(tr('ارتقا','Upgrade'),170,y+20,Type.body,white,82);
      coin(139,y+48,8);label(num(st.price),175,y+48,16,gold,47);
    }
    button('priority',227,y,65,69,'',()=>{if(state.net)return Local.act('priority',slot);t.target=(t.target+1)%3;save()},'blue');
    ellipse(259,y+21,10,10,'',white,2);ellipse(259,y+21,4,4,white);
    label([tr('اول','First'),tr('قوی','Strong'),tr('آخر','Last')][t.target],259,y+49,Type.card,white,59);
    button('close',295,y,58,69,'',clearChoice,'dark');
    crossMark(324,y+22);label(tr('بستن','Close'),324,y+49,Type.card,aqua,54);
    button('sell',359,y,58,69,'',()=>overlay='sell','red');
    label(tr('فروش','Sell'),388,y+21,Type.card,white,50);label(num(Math.floor(t.paid*.75)),388,y+49,Type.body,gold,50);
  }else{
    let available=0;
    for(let j=0;j<6;j++)if(s.gold>=Towers[s.trial?.deck?.[j]??bank*6+j].cost)available|=1<<j;
    InterfaceLayers.paint('rack',y-3,88,[available,card,slot,bank,s.trial?.deck,pressed==='bank'].join('|'),paintRack);
  }
  const sy=H-62;
  for(let k=0;k<2;k++){
    const x=9+k*71,cool=s.spells[k],inactive=cool>0||s.phase!=='fight'||!s.monsters.length;
    tile(x,sy,63,48,inactive?'dark':k?'orange':'blue',13,k===1&&aim===true);
    if(inactive)ctx.globalAlpha=.64;
    if(!k){
      const cx=x+31.5,cy=sy+23;
      for(let j=0;j<6;j++){
        ctx.save();ctx.translate(cx,cy);ctx.rotate(j*Math.PI/3);
        path([[0,0],[0,-16]],'#b9ffff',2.7);path([[-5,-12],[0,-8],[5,-12]],'#e8ffff',2.4);ctx.restore();
      }
    }else{
      path([[x+16,sy+29],[x+35,sy+9],[x+32,sy+17],[x+50,sy+5],[x+38,sy+31]],'#fff38c');
      ellipse(x+27,sy+29,11,11,'#fd4b13','#fff2a4',2);
      ellipse(x+26,sy+30,6.5,6.5,'#ffca40');
    }
    ctx.globalAlpha=1;
    if(cool>0){
      rect(x+3,sy+2,57,43,11,'#03132bbb');label(num(Math.ceil(cool)),x+31.5,sy+24,19);
    }
    hit('spell'+k,x,sy,63,58,()=>{
      if(inactive){inform(cool>0?tr('جادو در حال شارژ است','Spell recharging'):tr('منتظر ورود دشمن باش','Wait for enemies'));return}
      if(k===1){const old=aim;clearChoice();aim=old!==true;toast=''}
      else{clearChoice();if(state.net)Local.act('ice');else{battle.spell(0);save()}}
    });
  }
  if(s.phase==='prep'){
    const next=s.wave+1,queue=battle.forecast(),enemy=queue.includes(5)?5:Math.max(...queue);
    button('scout',150,sy,61,54,'',()=>{scoutSheet=0;overlay='scout'},'dark');
    questionMark(201,sy+11);
    if(s.net)Local.waveButton(sy);else button('go',216,sy,195,54,tr('شروع موج ','SEND WAVE ')+num(next),()=>battle.launch(),enemy===5?'red':'green',18);
    sprite(foeIcon(enemy),180,sy+22,42,43);
    path([[381,sy+15],[381,sy+33],[396,sy+24]],'#fffadf');
  }else{
    const boss=s.monsters.find(m=>m.type===5),count=battle.remaining(),bx=(s.net?Local.mine():s.hero).life>0?272:211,bw=412-bx;
    commandButton(sy);
    if(boss)healthBar(boss,sy,bx,bw);
    else if(!s.net&&Tactics.canRush(battle)){
      button('early',bx,sy,bw,54,tr('موج بعدی  +۲۰ سکه','Next wave  +20 gold'),()=>battle.early(),'orange',16);
    }
    else{
      rect(bx,sy,bw,50,12,'#061628','#39628d',1.4);
      label(tr('دشمن باقی‌مانده','Enemies left'),bx+(bw-37)/2,sy+25,14,aqua,bw-50);
      label(num(count),391,sy+25,19,gold,37);
    }
  }
}
function hint(){
  let message='';
  if(toast&&time<until&&toast===tr('سکه کافی نیست','Not enough gold'))message=toast;
  else if(lesson()&&!(toast&&time<until))message=lesson()[0];
  else if(aim==='ally')message=tr('محل استقرار همراه را لمس کن','Tap the field to direct your ally');
  else if(aim==='hero')message=tr('محل استقرار یا حرکت قهرمان را لمس کن','Tap the field to deploy or move your hero');
  else if(aim==='spike'||aim==='snare')message=tr('برای تله جاده را لمس کن','Tap a road to place a trap');
  else if(aim&&state.caches?.some(v=>v.hp))message=tr('شهاب روی انبار • طلا بگیر و باس را ضعیف کن','Meteor on a cache · Gain gold and weaken the boss');
  else if(aim)message=tr('برای شهاب، روی دشمن‌ها بزن','Tap the enemy pack to strike');
  else if(toast&&time<until)message=toast;
  else if(slot>=0&&state.towers[slot]){
    const t=state.towers[slot],n=battle.stats(t.type,Math.min(3,t.level+1));
    message=t.branch?name(artFor(t.type,t.branch)[1]):name(Towers[t.type].tip)+(t.level<3?tr('  •  قدرت بعدی ','  •  Next ATK ')+num(n.power):'');
  }
  else if(card>=0)message=name(Towers[card].name)+'  •  '+Roles.summary(card);
  else if(slot>=0)message=tr('یک برج انتخاب کن','Choose a tower');
  else if(state.trial)message=name(Trials.modes[state.trial.id][0])+'    •    '+Arena.objective(state.trial);
  else if(state.wave===0)message=state.towers.some(Boolean)?tr('وقتی آماده‌ای، موج اول را شروع کن','Ready? Send the first wave'):tr('جای برج را روی نقشه لمس کن','Tap a building site');
  else if(state.phase==='prep'&&state.wave===1)message=tr('برج را لمس کن و ارتقا بده','Tap a built tower, then Upgrade');
  else if(state.level===0&&state.wave===1&&state.phase==='fight'&&!state.hero.life)
    message=tr('چهرهٔ قهرمان و بعد کنار جاده را لمس کن','Tap your hero, then a spot beside the road');
  else if(state.level===0&&state.wave===2&&state.phase==='prep')
    message=tr('روی پیچ‌ها برج یخ بگذار تا دشمن‌ها کند شوند','Slow enemies with a Frost tower on a bend');
  if(!message&&state.phase==='prep'&&state.caches&&state.wave>0){
    const broken=state.caches.filter(c=>!c.hp).length;
    message=tr('انبارهای تخریب‌شده ','Caches broken ')+num(broken)+' / '+num(3)+'   ·   '+
      (broken?tr('کاهش جان باس ','Boss health reduced ')+num(Math.round(100*(1-Outposts.armor(state))))+'%':tr('با شهاب هدف بگیر','Aim your meteor'));
  }
  const sky=Tactics.sky(state,battle.realm.chapter);
  if(!message)message=sky.sand?tr('طوفان شن   •   ۱۰٪ کاهش برد','Sandstorm   •   −10% range'):sky.rain?tr('باران   •   ۳۲٪ افزایش قدرت رعد','Rain   •   Storm +32%'):name(state.secret?Chronicle.zones[battle.realm.chapter][0]:battle.realm.name);
  rect(0,dock+3,W,28,0,'#06162a');
  label(message,210,dock+17,14,aim?gold:toast&&time<until?white:aqua,398);
}
function pause(){
  if(state?.net)return Local.rest();
  if(page!=='battle'||overlay||!['prep','fight'].includes(state.phase))return;
  clearChoice();save();overlay='pause';
}
function mainMenu(){
  const custom=state?.custom;
  if(page==='battle')save();
  page='home';overlay='';state=battle=null;boardCache=null;clearChoice();
  if(custom)Workshop.returnTo();
}
function settingsButtons(y){
  [['music',tr('موسیقی','Music')],['fx',tr('صدا','Sound')]].forEach(([key,txt],i)=>{
    button('opt'+i,59+156*i,y,146,41,txt+'  '+(prefs[key]?tr('روشن','ON'):tr('خاموش','OFF')),()=>{prefs[key]=!prefs[key];write('options',prefs)},prefs[key]?'blue':'dark',15);
  });
}
function confirmBox(title,detail,proceed,back){
  const y=H/2-118;
  panel(32,y,356,236);
  label(title,210,y+48,23,gold,304);
  label(detail,210,y+99,15,white,304);
  button('no',54,y+151,147,51,tr('لغو','Cancel'),back,'blue');
  button('yes',219,y+151,147,51,tr('تأیید','Confirm'),proceed,'red');
}
function modal(){
  if(state?.net&&Local.modal())return;
  if(overlay==='benefits')return battleBenefits();
  if(overlay==='inbox')return Inbox.view();
  if(overlay==='gearDiff')return Inbox.gear();
  const mode=overlay||(page==='battle'&&state.phase);
  if(page==='battle'&&state.custom&&!overlay&&(mode==='won'||mode==='lost'))return Workshop.result();
  if(page==='battle'&&state.trial&&!overlay){
    if(mode==='won'||mode==='lost')return Arena.finish();
    if(mode==='gift'&&state.trial.pool)return Arena.draft();
    if(mode==='gift'&&state.trial.options)return Arena.choice();
  }
  if(page==='battle'&&!overlay){
    if(state.practice&&state.rehearsed)return practiceResult();
    if(mode==='gift'&&giftView)return giftPreview();
    if(mode==='lost'&&time<defeatUntil){buttons.length=0;hit('skipFall',0,0,W,H,()=>{defeatUntil=0});return}
  }
  if(mode==='brief'||mode==='won')return storyPanel(mode==='won');
  if(mode==='towerInfo')return towerDetails();
  if(mode==='tactics')return tacticsMenu();
  if(['settings','scout','evolve'].includes(mode)){buttons.length=0;ctx.fillStyle='#020c20be';ctx.fillRect(0,0,W,H);return mode==='settings'?detailSettings():mode==='evolve'?evolution():forecast()}
  if(!['pause','restart','sell','new','gift','won','lost'].includes(mode))return;
  buttons.length=0;
  ctx.fillStyle='#020c20b8';ctx.fillRect(0,0,W,H);
  if(mode==='new'||mode==='restart'){
    confirmBox(tr('نبرد تازه؟','New battle?'),tr('پیشرفت نبرد فعلی از بین می‌رود.','This will replace your current battle.'),()=>mode==='new'?launchBrief():retryBattle(),()=>overlay=mode==='new'?'':'pause');
  }else if(mode==='sell'){
    const v=Math.floor(state.towers[slot].paid*.75);
    confirmBox(tr('فروش برج؟','Sell tower?'),tr(num(v)+' سکه پس می‌گیری.','Refund of '+v+' gold.'),()=>{
      if(state.net)Local.act('sell',slot);else battle.sell(slot);clearChoice();overlay='';save()
    },()=>overlay='');
  }else if(mode==='pause'){
    const y=H/2-239;
    panel(34,y,352,478);
    label(tr('توقف نبرد','PAUSED'),210,y+42,27,gold);filigree(210,y+64,115);
    label(name(battle.realm.name)+'   •   '+(state.custom?tr('نقشه‌ساز','Map Forge'):name(state.trial?Trials.modes[state.trial.id][0]:Chronicle.modes[state.difficulty])),210,y+82,16,aqua,310);
    button('unpause',64,y+114,292,55,tr('ادامه','RESUME'),()=>overlay='','green',21);
    button('options',64,y+187,292,43,tr('تنظیمات','Settings'),()=>overlay='settings','purple');
    button('guide',59,y+249,146,42,tr('راهنما','Guide'),()=>guide('battle'),'dark',16);
    button('lang',215,y+249,146,42,tr('English','فارسی'),switchLang,'dark',16);
    button('again',64,y+315,292,48,tr('شروع دوباره','Restart'),()=>overlay='restart','blue');
    button('menu',64,y+383,292,48,state.practice?tr('خروج از تمرین','Exit practice'):tr('ذخیره و خروج','Save & exit'),mainMenu,'dark');
  }else if(mode==='gift'){
    giftMenu();
  }else defeatPanel();
}

function closest(x,y){
  let idx=-1,best=29*29;
  battle.realm.pads.forEach(([mx,my],i)=>{
    const tower=state.towers[i],dx=x-X(mx),dy=y-Y(my);
    // Include the vertical body of each tower in its touch area.
    const delta=tower && dy<0 ? Math.min(0,dy+33+tower.level*4) : dy;
    const d=dx*dx+delta*delta;
    if(d<best){best=d;idx=i}
  });
  return idx;
}
function onMap(x,y){
  if(aim){
    const u=worldX(x),v=worldY(y);
    if(aim==='spike'||aim==='snare'){
      if(state.net?Local.act('trap',Math.round(u),Math.round(v),aim==='snare'?1:0):Tactics.place(battle,u,v,aim==='snare'?1:0)){Sound.play('build');save()}
      else inform(tr('جای خالی روی مسیر را انتخاب کن','Pick an empty space on the road'));
    }else if(state.net)Local.act(aim==='hero'?'hero':'fire',Math.round(u),Math.round(v));
    else if(aim==='ally'?Heroes.command(battle,u,v,state.ally):aim==='hero'?battle.command(u,v):battle.spell(1,u,v))save();
    else inform((aim==='hero'||aim==='ally')?tr('برای حرکت کمی صبر کن','Wait a moment to move'):tr('منتظر ورود دشمن باش','Wait for enemies'));
    clearChoice();return;
  }
  const i=closest(x,y);
  if(i<0){
    const keep=battle.realm.keeps.findIndex(([u,v])=>Math.abs(x-X(u))<36&&y>=Y(v)-39&&y<=Y(v+83)+11);
    if(keep>=0)focusKeep(keep);else clearChoice();
    return;
  }
  if(!state.towers[i]&&card>=0){tryBuild(i,card);return}
  slot=slot===i?-1:i;card=-1;toast='';Sound.play('tap');
}
function coords(e){
  const r=canvas.getBoundingClientRect();
  return {x:(e.clientX-r.left)*W/r.width,y:(e.clientY-r.top)*H/r.height};
}
function buttonAt(x,y){
  return buttons.find(b=>x>=b.x&&x<=b.x+b.w&&y>=b.y&&y<=b.y+b.h);
}
function interactive(){
  return page==='battle'&&!state.rehearsed&&time>=returnUntil&&time>=introUntil&&!overlay&&(state.phase==='prep'||state.phase==='fight');
}
canvas.addEventListener('pointerdown',e=>{
  if(!ready||!FrameArt.enter()){FrameArt.retry();return}
  if(drag||!e.isPrimary)return;
  pacing.dirty=true;Sound.open();
  const {x,y}=coords(e),b=buttonAt(x,y);
  pressed=b?b.id:'';
  drag={id:e.pointerId,x,y,x0:x,y0:y,button:pressed,moved:false,scene:page,modal:overlay};
  canvas.setPointerCapture(e.pointerId);
});
canvas.addEventListener('wheel',e=>{
  if(!ready||page!=='select'||chart.list||overlay)return;
  e.preventDefault();
  const scale=e.deltaMode===1?16:e.deltaMode===2?chartHeight():1;
  panChart(-e.deltaX*scale,-e.deltaY*scale);
  clearTimeout(wheelSave);
  wheelSave=setTimeout(()=>{if(page==='select')rememberChart()},240);
},{passive:false});
let wheelSave;
canvas.addEventListener('pointermove',e=>{
  if(!drag||drag.id!==e.pointerId)return;
  const {x,y}=coords(e);
  if(page==='select'&&!overlay&&!chart.list&&drag.y0>112&&drag.y0<H-124&&(drag.panning||Math.hypot(x-drag.x0,y-drag.y0)>7)){
    panChart(x-(drag.panning?drag.x:drag.x0),y-(drag.panning?drag.y:drag.y0));drag.panning=true;
  }
  if(camera.z>1&&interactive()&&!aim&&!drag.button&&drag.y0>=fieldTop&&drag.y0<dock){
    if(drag.panning||Math.hypot(x-drag.x0,y-drag.y0)>7){
      pan(x-(drag.panning?drag.x:drag.x0),y-(drag.panning?drag.y:drag.y0));drag.panning=true;
    }
  }
  drag.x=x;drag.y=y;
  if(Math.hypot(x-drag.x0,y-drag.y0)>10)drag.moved=true;
  if(drag.moved&&interactive()&&drag.button.startsWith('card')&&y<dock){
    const k=+drag.button.slice(4);
    clearChoice();if(state.gold>=Towers[k].cost)card=k;else inform(tr('سکه کافی نیست','Not enough gold'))
  }
});
function cancelTouch(){pacing.dirty=true;pressed='';drag=null}
canvas.addEventListener('pointercancel',cancelTouch);
canvas.addEventListener('pointerup',e=>{
  if(!drag||drag.id!==e.pointerId)return;
  Sound.open();const {x,y}=coords(e),d=drag,b=buttonAt(x,y);
  if(d.panning&&page==='select'&&!overlay)rememberChart();
  cancelTouch();if(d.panning||d.scene!==page||d.modal!==overlay)return;
  if(page==='workshop'&&d.button==='mapBoard')return Studio.touch(d,x,y);
  if(page==='court'&&!overlay&&Math.abs(d.x0-x)>74&&Math.abs(d.y0-y)<58){
    Court.swipe((d.x0>x?1:-1)*(prefs.fa?-1:1));return;
  }
  if(page==='book'&&Math.abs(d.x0-x)>74&&Math.abs(d.y0-y)<58){RoyalBook.swipe((d.x0>x?1:-1)*(prefs.fa?-1:1));return}
  if(page==='hall'&&Math.abs(d.x0-x)>74&&Math.abs(d.y0-y)<58){Vanguard.turn();return}
  if(page==='shop'&&Math.abs(d.x0-x)>74&&Math.abs(d.y0-y)<58){Emporium.turn(d.x0>x?1:-1);return}
  if(page==='select'&&chart.list&&!overlay&&Math.abs(d.x0-x)>74&&Math.abs(d.y0-y)<58){
    moveChapter(chapter+(d.x0>x?1:-1));return;
  }
  if(d.button){
    if(d.button==='markPoint'&&b?.id==='markPoint')return Local.target(x,y);
    if(d.button==='reveal'){victoryAt=time-2;return}
    if(d.moved&&d.button.startsWith('card')&&interactive()&&y<dock&&y>fieldTop){
      const i=closest(...unproject(x,y));if(i>=0&&!state.towers[i])tryBuild(i,+d.button.slice(4));else{clearChoice();inform(tr('یک جای خالی برای برج انتخاب کن','Pick an empty tower site'))}
      return;
    }
    if(b&&b.id===d.button){Sound.play('tap');b.action();Sound.options()}
    return;
  }
  if(interactive()&&y>=fieldTop&&y<=dock&&d.y0>=fieldTop&&d.y0<=dock)onMap(...unproject(x,y));
});
window.goBack=()=>{
  cancelTouch();
  if(Postcard.ready()){Postcard.close();return true}
  if(state?.net){Local.back();return true}
  if(page==='battle'&&time<returnUntil){returnUntil=0;pause()}
  else if(page==='battle'&&time<introUntil)introUntil=0;
  else if(overlay==='settings')closeSettings();
  else if(overlay==='benefits')overlay='brief';
  else if(overlay==='restart')overlay='pause';
  else if(overlay)overlay='';
  else if(page==='book')RoyalBook.back();
  else if(page==='local')Local.back();
  else if(page==='workshop')Workshop.back();
  else if(page==='court')Court.back();
  else if(page==='arena')Arena.back();
  else if(page==='kingdom')City.back();
  else if(page==='shop')Emporium.back();
  else if(page==='vault')page='home';
  else if(page==='hall')Vanguard.back();
  else if(page==='guide')leaveGuide();
  else if(page==='select'&&chart.list){chart.list=false;focusChart(chapter)}
  else if(page==='select')page='home';
  else if(page==='battle'){
    if(slot>=0||card>=0||aim)clearChoice();
    else if(giftView)giftView=null;
    else if(state.phase==='gift')mainMenu();
    else if(interactive())pause();else mainMenu();
  }else return false;
  return true;
};
// WebView and the browser can both deliver the same transition.
let suspended=true;
window.foregroundGame=()=>{
  if(!suspended||document.hidden)return;
  suspended=false;last=0;pacing.dirty=true;
  if(prefs.command.pinned==null)Seasons.select(prefs,null);
  if(prefs.kingdom.reserve.stamp){
    Kingdom.arrive(prefs.kingdom,Date.now());
    write('options',prefs);
  }
};
window.foregroundGame();
window.backgroundGame=()=>{
  if(suspended)return;
  suspended=true;returnUntil=0;
  cancelTouch();
  if(page==='battle'){pause();save()}
  if(page==='kingdom')Council.pause();
  Kingdom.depart(prefs.kingdom,Date.now());
  write('options',prefs);
  Motion.release();Sound.sleep();
};
document.addEventListener('visibilitychange',()=>{if(document.hidden)window.backgroundGame();else window.foregroundGame()});
window.addEventListener('pagehide',window.backgroundGame);
window.addEventListener('pageshow',window.foregroundGame);
window.addEventListener('resize',resize);
let datePoll=0,activeDay=Command.day(new Date());
function update(dt){
  if(time>=datePoll){
    datePoll=time+1;const today=new Date(),day=Command.day(today);
    if(day!==activeDay){
      activeDay=day;Command.refresh(prefs,today);Treasury.refresh(prefs.profile,today);
      if(prefs.command.pinned==null)Seasons.select(prefs,null,today);
      if(page==='battle')save();else write('options',prefs);
      pacing.dirty=true;
    }
  }
  if(page==='book')RoyalBook.tick(dt);
  if(page==='local'||state?.net)Local.tick(dt);
  if(page==='kingdom')City.tick(dt);
  if(page==='battle'&&state.trial?.id===9)state.gold=9999;
  if(interactive()){
    if(!state.net){
    acc+=dt*speed;
    while(acc>=1/60){battle.step(1/60);acc-=1/60;if(time<introUntil){acc=0;break}}
    if(time-checkpoint>4&&state.phase==='fight')save();
    }
    let kept=0;
    for(const e of fx)if((e.age+=dt)<e.life)fx[kept++]=e;
    fx.length=kept;
    flash=Math.max(0,flash-dt);frost=Math.max(0,frost-dt);shake*=Math.exp(-10*dt);
  }
}
function render(){
  buttons.length=0;
  if(Postcard.ready())return Postcard.draw();
  if(page==='home')home();
  else if(page==='book')RoyalBook.draw();
  else if(page==='local')Local.draw();
  else if(page==='workshop')Workshop.draw();
  else if(page==='select')stageSelect();
  else if(page==='vault')vaultView();
  else if(page==='shop')Emporium.view();
  else if(page==='court')Court.view();
  else if(page==='arena')Arena.view();
  else if(page==='kingdom')City.draw();
  else if(page==='hall')Vanguard.view();
  else if(page==='guide')guideView();
  else{
    ctx.fillStyle=navy;ctx.fillRect(0,0,W,H);
    field();hud();deck();hint();
    if(state.net)Local.strip();else Arena.strip();
    if(interactive()){
      if(slot!==-1&&!state.towers[slot])buildWheel();
      coach();
    }
    if(drag&&card>=0&&drag.moved&&drag.y>=fieldTop&&drag.y<dock&&interactive()){
      ctx.globalAlpha=.82;sprite(towerIcon(card),drag.x,Math.max(fieldTop+34,drag.y-33),59,68);ctx.globalAlpha=1;
    }
  }
  if(page==='battle'&&!overlay&&time<returnUntil){
    buttons.length=0;
    const y=H*.48;
    rect(62,y-76,296,157,20,'#071831ed',gold,2);
    label(tr('آمادهٔ ادامه؟','Ready to resume?'),210,y-51,19,gold);
    label(num(Math.ceil(returnUntil-time)),210,y-17,27,white);
    button('continueNow',87,y+15,246,47,tr('شروع فوری','Resume now'),()=>returnUntil=0,'green',17);
  }else if(page==='battle'&&!overlay&&time<introUntil)faceOff();
  else modal();
  Inbox.fly();
  if(state?.net)Local.toast();
  if(page==='battle'&&state.practice&&!overlay&&!state.rehearsed){
    rect(98,fieldTop+3,224,25,11,'#091733eb',gold);
    label(tr('تمرین  •  بدون پاداش','Practice  •  No rewards'),210,fieldTop+16,14,gold,207);
  }
  if(!Checkpoint.healthy){
    rect(38,64,344,34,9,'#86251c',gold);
    label(tr('ذخیره ناموفق بود • فضای گوشی را بررسی کن','Save failed • Check storage'),210,81,14,white,325);
  }else if(page==='battle'&&time<savingUntil&&!overlay&&['prep','fight'].includes(state.phase)){
    const x=401,y=fieldTop+49;
    ellipse(x,y,13,13,'#05272ff0','#a8ffe1',1.3);
    path([[x-6,y],[x-2,y+4],[x+7,y-5]],'#a8ffe1',2.6);
  }
  if(scene!==page){if(scene==='battle')Motion.release();sceneTime=time;scene=page}
  if(!prefs.calm&&time-sceneTime<.20){
    ctx.fillStyle='rgba(2,12,32,'+.52*(1-(time-sceneTime)/.20)+')';ctx.fillRect(0,0,W,H)
  }
}
let idleStamp=0;
function frame(now){
  if(document.hidden){last=0;requestAnimationFrame(frame);return}
  if(!FrameArt.enter()){FrameArt.splash();last=0;requestAnimationFrame(frame);return}
  if(last&&now-last<1000/prefs.fps-1){requestAnimationFrame(frame);return}
  // Keep simulation at 60 Hz. Cap idle drawing only when no touch is pending.
  if(last&&!pacing.dirty&&!drag&&!overlay&&page!=='battle'&&now-last<1000/30-1){
    requestAnimationFrame(frame);return;
  }
  if(last&&page==='battle'){
    pacing.sample(now-last);
    if(!overlay&&state.phase==='fight')FrameStats.add(now-last,speed);
  }
  const dt=last?Math.min(.09,(now-last)/1000):0;last=now;time+=dt;
  update(dt);Sound.tick(page==='battle'&&!overlay&&state.phase==='fight');
  const active=pacing.dirty||drag||overlay||scene!==page||time-sceneTime<.36||Inbox.active()||time<until;
  // Never slow the simulation, gestures or combat. Only decorations on idle screens can wait.
  // A stationary preparation screen has no simulation to advance.
  // Keep combat, camera gestures, effects, guided actions and LAN responsive.
  const preparing=page==='battle'&&!state.net&&state.phase==='prep'&&!fx.length&&
    !active&&time>savingUntil&&time>returnUntil&&time>introUntil&&shake<.1;
  if(preparing&&now-idleStamp<(prefs.calm?180:48)){requestAnimationFrame(frame);return}
  const idle=!active&&(page==='home'||page==='select'||page==='guide'||page==='shop');
  if(idle&&now-idleStamp<(prefs.calm||!detail()?240:61)){
    requestAnimationFrame(frame);return;
  }
  if(pacing.paint()){render();idleStamp=now}
  requestAnimationFrame(frame);
}
// Base hero sheets are always resident. Atlas and battle textures may arrive after
// first paint. Publish an image only when decoding has actually completed.
const FrameArt=(()=>{
  const menu=['cover','crest','heroes','champions','relics'];
  for(const skin of ['crimson','celestials'])if(prefs.legends.some(a=>a.skin===skin))menu.push(skin);
  const avatar=Collection.active('avatar');
  if(avatar&&!avatar.pet)menu.push(avatar.level?'panorama':'bazaar');
  if(avatar?.pet||Collection.active('frame')?.level||Collection.active('signature'))menu.push('heraldry');
  if(['theme','frame','victory','signature'].some(Collection.active))menu.push('treasures');
  const units=['sprites','reborn','kings','horde','forts','vanguard','salvo','zenith','tempest','legions','swarm','tyrants'];
  const combat=[...units,'gates','arches'];
  const maps=new Set(Realms.map(r=>r.art));
  const pending=new Map(),lru=new Set();
  let stamp='',waiting='',failed=false,painted='';
  const get=k=>{
    if(images[k])return Promise.resolve(images[k]);
    if(!pending.has(k)){
      pending.set(k,loadImage(k).then(img=>images[k]=img).finally(()=>pending.delete(k)));
    }
    return pending.get(k);
  };
  const requireAll=keys=>Promise.all([...new Set(keys)].map(get));
  function needed(){
    if(page==='book')return ['legend','legacy'];
    if(page==='local')return ['alliance','garden','district','civics','treasures','gates','arches',Local.terrainKey()].filter(Boolean);
    if(page==='workshop')return [...combat,'garden','district','civics','treasures','cartographer',...(Workshop.zone()?[MapKit.terrainKeys[Workshop.zone()]]:[])];
    if(page==='battle')return [...combat,...(state.caches?['district']:[]),Realms[state.level].art,...(state.custom?['garden','district','civics']:[]),...(state.trial?.lead!=null?['heirlooms','crimson']:[]),...(state.level<3?[['jade','night','caldera'][state.level]]:[])];
    if(page==='hall')return [heroLand[heroTab],'heirlooms','crimson','celestials','treasures'];
    if(page==='kingdom')return ['gates','forts','jade','rose','night','sprites','garden','worldmap','courtyard','chamber','royals','civics','district'];
    if(page==='shop')return [...units,'heirlooms','crimson','celestials','gates','royals','civics','district','treasures','bazaar','panorama','heraldry'];
    if(page==='court')return [...units,'treasures','panorama','heraldry'];
    if(page==='guide'||page==='arena')return units;
    if(page!=='select')return [];
    const keys=['worldmap','voyage','summit'];
    if(chart.list&&chapter<6)keys.push('banner','gates',...chapterIndex(chapter).map(i=>Realms[i].art));
    if(overlay==='brief'||overlay==='new')keys.push(...combat,Realms[chart.stage].art,RoyalBook.art(Realms[chart.stage].chapter+1));
    return keys;
  }
  function screen(){
    if(page==='local')return 'local'+Local.terrainKey();
    if(page==='workshop')return 'workshop'+Workshop.zone();
    if(page==='battle')return 'battle'+state.level+!!state.custom+!!state.caches;
    if(page==='hall')return 'hall'+heroTab;
    if(page==='select')return 'select'+chapter+chart.list+overlay+chart.stage;
    return page;
  }
  function enter(){
    const id=screen();
    if(stamp===id&&ready)return true;
    if(waiting!==id){
      const keys=needed();
      failed=false;waiting='';
      if(keys.every(k=>images[k])){
        for(const k of keys)if(maps.has(k)){lru.delete(k);lru.add(k)}
        while(lru.size>3){
          const k=lru.values().next().value;lru.delete(k);delete images[k];
        }
        if(page==='select'&&!overlay)requireAll(combat).catch(()=>{});
        if(page!=='battle'&&page!=='guide'){
          boardCache=null;
          InterfaceLayers.clear();
        }
        if(page==='battle')smallMaps.clear();
        if(page==='home'){
          // The two widescreen story atlases alone decode to 12 MiB.
          for(const k of ['legacy','legend','alliance','cartographer','courtyard','chamber'])delete images[k];
        }
        if(!ready){last=0;cancelTouch()}
        pacing.dirty=true;
        painted='';stamp=id;ready=true;return true;
      }
      waiting=id;ready=false;buttons.length=0;cancelTouch();
      requireAll(keys).then(()=>{if(waiting===id)waiting=''}).catch(()=>{if(waiting===id)failed=true});
    }
    return false;
  }
  function splash(){
    const key=waiting+'|'+failed+'|'+canvas.width+'|'+canvas.height;
    if(painted===key&&!pacing.dirty)return;
    painted=key;pacing.dirty=false;
    const y=H*.49;
    ctx.fillStyle=navy;ctx.fillRect(0,0,W,H);
    ctx.drawImage(images.crest,166,y-78,88,88);
    filigree(210,y+25,118);
    label(failed?tr('برای تلاش دوباره لمس کن','Tap to retry'):tr('در حال آماده‌سازی…','Loading…'),210,y+57,17,gold,346);
  }
  return {enter,splash,requireAll,menu,retry(){if(failed)waiting=''}};
})();
function loadImage(k){
  return new Promise((resolve,reject)=>{
    const img=new Image();
    img.onload=()=>resolve(img);img.onerror=()=>reject(Error(k));
    img.src=k==='cover'?'art/throne.webp':'art/'+k+(['crest','map','snow','lava','sprites'].includes(k)?'.png':'.webp');
  });
}
resize();
async function boot(){
  const splash=document.getElementById('loading');
  try{
    await Promise.all([document.fonts.load('bold 18px Royal').catch(()=>{}),FrameArt.requireAll(FrameArt.menu)]);
  }catch(_){
    splash.textContent=tr('برای تلاش دوباره لمس کن','Tap to retry');
    splash.addEventListener('pointerup',boot,{once:true});return;
  }
  if(FrameArt.enter())render();splash.remove();
  window.DefendersMarket?.restore();
  requestAnimationFrame(frame);
  requestAnimationFrame(()=>requestAnimationFrame(()=>{
    FrameArt.requireAll(['worldmap']).catch(()=>{});
  }));
}
boot();
