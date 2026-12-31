'use strict';
// Only store receipts unlock paid items. Shard purchases live in the save.
// Tier cosmetics are derived from existing claim bits, including older saves.
const Collection=(()=>{
  const local=[
    ['spring_face','avatar',['ملکهٔ بلور','Crystal queen'],['چهرهٔ ملکهٔ بلور برای فرمانده','Crystal queen profile portrait'],0,16,2],
    ['sun_frame','frame',['حلقهٔ خورشید','Sun halo'],['قاب زرین با نشان خورشید','Golden sunburst profile frame'],2,32,3],
    ['moon_trail','aura',['غبار مهتاب','Moon dust'],['رد بنفش ستاره‌ها دور قهرمان در نبرد','Violet stars around your hero in battle'],3,48,3],
    ['frost_win','victory',['جشن برف','Snowfall'],['بارش برف در جشن پیروزی مراحل','Snowfall on campaign victories'],0,64,4],
    ['night_home','theme',['شب جادو','Witching hour'],['هلال ماه و نور بنفش در خانه','Moonlit home with violet lights'],3,80,4]
  ];
  const marks=[
    [10,false,'frame',['قاب فصل','Season frame']],[25,false,'avatar',['چهرهٔ فصل','Season portrait']],
    [50,false,'victory',['جشن پیروزی','Victory flourish']],[10,true,'aura',['هالهٔ قهرمان','Hero aura']],
    [25,true,'theme',['تم خانه','Home theme']],[50,true,'signature',['نشان افتخار','Crest of honour']]
  ];
  const items=products.map(([id,title,info,color],i)=>({id,title,info,color,rank:[4,3,3,4,4,4,4][i],slot:i===5?'frame':id,paid:true}));
  Seasons.products.forEach((id,s)=>{
    const [title,,color]=Seasons.catalog[s];
    items.push({id,title,info:['۵۰ جایزهٔ ویژه و سه مرحلهٔ افسانه‌ای','50 premium rewards and three legendary chapters'],color,rank:4,paid:true,pass:s});
  });
  for(const [id,slot,title,info,s,cost,rank] of local)items.push({id,slot,title,info,s,cost,rank,color:Seasons.catalog[s][2]});
  items.push({id:'star_set',title:['ستاره‌باران','Starlight set'],info:['پنج ظاهر با ۲۵٪ تخفیف روی آیتم‌های باقی‌مانده','25% off the remaining pieces in this five-item set'],color:'#ffe197',rank:4});
  Seasons.catalog.forEach(([title,,color],s)=>{
    for(const [level,plus,slot,kind] of marks){
      const id='relic_'+s+'_'+slot;
      const info={frame:['قاب فرمانده','Profile frame'],avatar:['چهرهٔ فرمانده','Profile portrait'],aura:['درخشش قهرمان در میدان','Hero light in combat'],theme:['تم صفحهٔ خانه','Home ambience'],victory:['جلوهٔ پیروزی مراحل','Campaign victory effect'],signature:['نشان متحرک روی قاب فرمانده','Animated commander insignia']}[slot];
      items.push({id,title:kind.map((n,i)=>n+' · '+title[i]),info,rank:plus||level===50?4:3,color,s,slot,level,plus});
    }
  });
  const pets=[['برفی','Snowdrop'],['بازرگان کوچک','Little merchant'],['شیردال','Griffin'],['گربهٔ جادوگر','Spellcat']];
  pets.forEach((title,s)=>items.push({id:'pet_'+s,slot:'avatar',title,s,pet:true,cost:24+8*s,rank:3,
    color:Seasons.catalog[s][2],info:['چهرهٔ همراه برای نمایهٔ فرمانده','Companion portrait for your profile']}));
  heroProducts.forEach(([id,title,info,color],i)=>items.push({id,title,info,color,rank:i===0?3:4,heroPack:true,paid:true}));
  const by=Object.fromEntries(items.map(k=>[k.id,k]));
  const landmark=(s,n,premium)=>items.find(x=>x.level===n&&x.s===s&&x.plus===premium);
  function owned(k){
    if(k.level){
      const a=prefs.command.seasons[k.s];
      return !!(k.plus?a.special:a.free)[k.level]&&(!k.plus||market.owned.includes(Seasons.products[k.s]));
    }
    if(k.cost)return prefs.jewels?.[k.id]===true;
    if(k.id==='star_set')return local.every(([id])=>owned(by[id]));
    return market.owned.includes(k.id)||!!bundles()[k.id]?.every(id=>market.owned.includes(id));
  }
  function quote(k){
    const list=k.id==='star_set'?local.map(([id])=>by[id]):k.cost?[k]:[];
    const missing=list.filter(v=>!owned(v)),total=missing.reduce((n,x)=>n+x.cost,0);
    return {missing,total,cost:k.id==='star_set'?total*3/4:total};
  }
  function commit(){
    const rev=Checkpoint.revision;
    return write('options',prefs)||Checkpoint.revision>rev;
  }
  function exchange(k,confirmed){
    const {missing,cost}=quote(k),p=prefs.profile,j=prefs.jewels;
    if(!cost||cost!==confirmed||!Number.isFinite(p.dust)||p.dust<cost)return false;
    const before=p.dust;
    prefs.jewels={...j};for(const x of missing)prefs.jewels[x.id]=true;
    p.dust-=cost;
    if(commit())return true;
    prefs.jewels=j;p.dust=before;return false;
  }
  function active(slot){
    const k=by[prefs.regalia?.[slot]];
    if(k?.slot===slot&&owned(k))return k;
  }
  function parts(k){
    return k.id==='star_set'?local.map(([id])=>by[id]):k.id==='royal_bundle'?items.slice(0,4):[k];
  }
  function worn(k){return parts(k).every(x=>x.slot==='frame'||!x.paid?active(x.slot)===x:!!skinActive(x.id))}
  function equip(k){
    if(!owned(k)||k.heroPack||k.pass!=null||k.id==='season_bundle')return false;
    const on=!worn(k);
    const old=prefs.regalia,skins=prefs.skins;
    prefs.regalia={...old};prefs.skins={...skins};
    for(const x of parts(k)){
      if(x.slot!=='frame'&&x.paid)prefs.skins[x.id]=on;
      else prefs.regalia[x.slot]=on?x.id:null;
    }
    if(commit())return true;
    prefs.regalia=old;prefs.skins=skins;return false;
  }
  return {commit,items,by,owned,worn,equip,exchange,quote,active,landmark,parts};
})();

// Shared art direction. The same drawing routines power previews and live outfits.
const Jewel=(()=>{
  const clock=()=>prefs.calm||!detail()?0:time;
  function text(s,x,y,size=16,color=white,width=380,weight=700){
    label(s,x,y,size,color,width,'center',false,weight);
  }
  function icon(i,x,y,size){
    const a=images.treasures;if(!a)return;
    const dx=[0,.247,.501,.754,1],dy=[0,.23,.491,.738,1];
    const u=i%4,v=i>>2,w=dx[u+1]-dx[u],h=dy[v+1]-dy[v];
    ctx.drawImage(a,dx[u]*a.width,dy[v]*a.height,w*a.width,h*a.height,x-size*w*2,y-size*h*2,size*w*4,size*h*4);
  }
  function strip(key,i,x,y,w,h,col=gold){
    const a=images[key];if(!a)return;
    ctx.save();rounded(x,y,w,h,16);ctx.clip();
    const ht=a.height/4;
    const wid=Math.min(a.width,(ht-5)*w/h);
    ctx.drawImage(a,0,i*ht+2,wid,ht-5,x,y,w,h);
    const shade=ctx.createLinearGradient(x,y,x+w,y);
    ['#06082800','#0c123600','#070d29ae','#060d27e0'].forEach((c,j)=>shade.addColorStop([0,.4,.65,1][j],c));
    ctx.fillStyle=shade;ctx.fillRect(x,y,w,h);
    for(let j=0;j<8;j++)spark(x+7+(j*51)%Math.floor(w*.5),y+h*(.9-((j*.3338+clock()*.14)%1)*.8),1.8+Math.sin(j+clock()*3),white);
    ctx.restore();
    rect(x,y,w,h,16,'',col+'af',1.5);
    rect(x+3,y+3,w-6,h-6,13,'','#fff5c129');
  }
  function enamel(i,x,y,size){
    const a=images.heraldry;if(!a)return;
    const row=i>>2,col=i%4;
    const sourceY=[0,331,578,900],height=[316,238,311,324][row];
    const u=col*313.5+3,dy=height/307;
    ctx.drawImage(a,u,sourceY[row],307,height,x-size/2,y-size*dy/2,size,size*dy);
  }
  function portrait(s,x,y,r,k){
    if(k?.pet){enamel(8+s,x,y,r*2.06);return}
    if(k?.id==='spring_face'){
      const b=images.bazaar;if(!b)return;
      ctx.save();ctx.beginPath();ctx.arc(x,y,r,0,TAU);ctx.clip();
      ctx.drawImage(b,87,630,305,305,x-r,y-r,r*2,r*2);ctx.restore();return;
    }
    const a=images.panorama;if(!a)return;
    const size=a.height*.242;
    ctx.save();ctx.beginPath();ctx.arc(x,y,r,0,TAU);ctx.clip();
    ctx.drawImage(a,a.width*[.106,.097,.082,.055][s],a.height*(s*.25+.003),size,size,x-r,y-r,r*2,r*2);ctx.restore();
  }
  function frame(k,x,y,r){
    const col=k.color,s=k.s;
    if(k.level){
      enamel(s,x,y,r*2.58);
      spark(x+r*.76,y-r*.74,r*.18*(1+.22*Math.sin(clock()*3)),white);return;
    }
    ellipse(x,y,r+1,r+1,'','#261937',6);ellipse(x,y,r+1,r+1,'',col,3);
    ellipse(x,y,r-3,r-3,'','#ffe6adba',1);
    for(let j=0;j<8;j++){
      const a=TAU*j/8;
      spark(x+Math.cos(a)*r,y+Math.sin(a)*r,r*(.14+.045*Math.sin(clock()*3+j)),white);
    }
    if(s==null)skinSeal(x,y,r*2.4,col);
    icon(s==null?8:4+s,x,y-r*.87,r*.85);
  }
  function seal(k,x,y,r){
    const v=clock();
    glow(x,y+r*.8,r*.75,k.color+'a1');
    enamel(k.s+4,x,y+r*.76,r*(1.44+.05*Math.cos(v*3)));
    for(const d of [-1,1])spark(x+d*r*.52,y+r*.84,4,gold);
  }
  function aura(k,x,y,r){
    const col=k.color;
    ellipse(x,y,r,r*.3,col+'2a',col,1.6);
    for(let j=0;j<7;j++){
      const a=j*TAU/7+clock()*1.8;
      spark(x+r*Math.cos(a),y+r*(.28*Math.sin(a)-.65-.63*Math.sin(j*12+clock()*2)),r*.17,col);
    }
  }
  function fest(k,x,y,w,h,theme=false){
    ctx.save();rounded(x,y,w,h,10);ctx.clip();
    const t=clock(),col=k.color;
    const count=theme?17:32;
    ctx.fillStyle=grad(y,y+h,[col+'48',col+'00','#19094f66']);ctx.fillRect(x,y,w,h);
    for(const d of [0,1])glow(x+w*d,y+h*.5,h*.48,col+'93');
    for(let j=0;j<count;j++){
      const f=(j*.618+t*(theme?.07:.24))%1;
      const u=x+w*((j*17%37)/37+.035*Math.cos(j+f*6)),v=y+h*f;
      if(k.s===1)ellipse(u,v,2,4,col);else spark(u,v,(j%3+2)*(theme?1:1.42),j%3?col:white);
    }
    icon(4+k.s,x+w*.19,y+h*.27,Math.min(theme?52:62,h*.33));ctx.restore();
  }
  function base(title,back,amber=gold){
    ctx.fillStyle=grad(0,H,['#171b42','#111636','#080f24']);ctx.fillRect(0,0,W,H);
    glow(57,202,270,'#3f499855');glow(360,H-90,303,'#68359339');
    for(let i=0;i<38;i++)spark((i*61)%418,(i*101)%H,1.7,'#fff8de4f');
    text(title,210,33,23,amber,188,900);
    rect(13,12,44,42,14,'#202c50','#939ed078');
    path([[39,24],[29,33],[39,42]],white,3);hit('back',12,10,46,46,back);
  }
  function cta(id,x,y,w,h,txt,action,tone='ink',size=16){
    const [top,base,rim,ink]=({
      ink:['#2d3960','#1c274a','#7d90bb87','#eff3ff'],
      plum:['#8441ba','#4b288a','#d2a3ff','#fff0ff'],
      sun:['#ffe599','#f5a034','#fff1b2','#45210c'],
      sea:['#52ead1','#23b394','#b7ffde','#082f36']
    })[tone];
    const v=y+(pressed===id?2:0);
    rect(x,y+3,w,h,13,'#07091f');rect(x,v,w,h,13,grad(v,v+h,[top,base]),rim,1.3);
    rect(x+3,v+3,w-6,h-6,10,'','#ffffff27');
    text(txt,x+w/2,v+h/2+1,size,ink,w-13,800);
    hit(id,x,y,w,h+2,action);
  }
  function meter(x,y,w,f,c){
    rect(x,y,w,9,5,'#060c21','#c7dcff3b');
    if(f>0)rect(x+1,y+1,(w-2)*Math.min(1,f),7,4,grad(y,y+8,[white,c,c]));
  }
  return {clock,icon,enamel,strip,portrait,frame,seal,aura,fest,text,base,cta,meter};
})();

const Emporium=(()=>{
  const C=Collection,J=Jewel,{text,icon,cta}=J;
  const tabs=[['ویترین','Featured'],['تکه‌ها','Shards'],['بسته‌ها','Packs'],['پسندها','Wishlist'],['کلکسیون','Closet']];
  let tab=0,sheet=0,item=null,prompt=null,demo=false,fired=-2,returnPass=false,honours=false;
  function rewards(){Honours.open();honours=true}
  function open(){
    page='shop';honours=false;item=prompt=null;returnPass=false;sheet=tab=0;demo=false;
    market.original=false;window.DefendersMarket?.restore();
  }
  let launchHall=false;
  function showcase(id){
    inspect(C.by[id]);launchHall=true;market.pick=heroTab;
  }
  function inspect(k,fromPass=false){
    launchHall=false;honours=false;
    page='shop';item=k;demo=false;prompt=null;returnPass=fromPass;
    const index=C.items.indexOf(k);
    Object.assign(market,{index,original:false,pick:index===1?prefs.active:0,tier:0,actual:false});
  }
  function back(){
    if(honours)honours=false;
    else if(prompt)prompt=null;
    else if(demo)demo=false;
    else if(launchHall){launchHall=false;item=null;page='hall'}
    else if(returnPass){item=null;returnPass=false;Court.open('pass','shopDetail')}
    else if(item)item=null;
    else page='home';
  }
  function goPass(s=prefs.command.active){
    if(s!==prefs.command.active)keep(Seasons.select(prefs,s));
    Court.open('pass','shop');
  }
  function list(){
    const a=C.items;
    if(tab===0)return [a[1],a[2],a[3],a[0],a[11],a[16]];
    if(tab===1)return a.filter(k=>k.cost||k.id==='star_set');
    if(tab===2)return [a[4],a[5],a[6],...a.slice(7,11),...a.filter(k=>k.heroPack)];
    if(tab===3)return a.filter(x=>prefs.starsList?.[x.id]);
    return a.filter(x=>!x.id.endsWith('_bundle')&&x.id!=='star_set'&&C.owned(x));
  }
  function turn(d){
    if(honours)return Honours.turn();
    if(item)return;
    const total=Math.max(1,Math.ceil(list().length/6));
    if(total>1)sheet=(sheet+d+total)%total;
    else{tab=(tab+d+tabs.length)%tabs.length;sheet=0}
  }
  function love(k,x,y){
    const active=prefs.starsList?.[k.id],key='heart'+k.id;
    ellipse(x,y,14,14,'#0a122dcc',active?'#ff8bab':'#bfc7ea59');
    ctx.save();ctx.translate(x,y+1);ctx.beginPath();ctx.moveTo(0,7);
    ctx.bezierCurveTo(-17,-4,-5,-12,0,-6);ctx.bezierCurveTo(5,-12,17,-4,0,7);
    ctx.fillStyle=active?'#ff7097':'#20294a';ctx.fill();
    ctx.strokeStyle=active?'#ffb8cf':'#d5dcf1';ctx.lineWidth=1.6;ctx.stroke();ctx.restore();
    hit(key,x-19,y-19,38,38,()=>{prefs.starsList??={};prefs.starsList[k.id]=!active;write('options',prefs)});
  }
  function restore(){
    if(market.status==='loading')return;
    market.restoring=true;
    try{window.DefendersMarket.restore()}catch{market.restoring=false;inform(tr('اتصال برقرار نشد','Store unavailable'))}
  }
  function wallet(){
    rect(318,16,88,33,16,'#090e28','#907bb695');icon(9,332,32,31);
    text(num(prefs.profile.dust),375,33,16,'#f6d7ff',50,800);
    hit('wallet',315,11,92,44,()=>{if(!item){tab=1;sheet=0}else inform(tr('تکه‌ها را از نبرد و صندوق بگیر','Earn shards from battles and chests'))});
  }
  function model(i,x,y,w,tier=3,pick=0,original=false){
    const prev=market.preview;
    try{
      market.preview=original?'default':products[i][0];
      if(i===0){
        ctx.drawImage(images.gates,0,256,256,256,x-w/2,y-w/2,w,w);
        if(!original)standard(x+w*.34,y-w*.29,w*.42);
      }else if(i===1)heroArt(pick,x,y,w,tier);
      else if(i===2)Bastion.preview(pick,tier,0,x,y,w);
      else City.building(pick,x,y+w*.06,w,Math.max(1,prefs.kingdom.levels[pick]));
    }finally{market.preview=prev}
  }
  function art(k,x,y,w,full=false){
    const i=C.items.indexOf(k);
    if(k.heroPack){
      const h=full?market.pick:[8,1,12,14,10][i-45];
      if(k.id==='hero_saga'){
        if(full)heroArt(h,x,y,w*.84,20,{phase:J.clock()*2,gait:0,t:J.clock()});
        icon(15,full?x-w*.32:x,full?y+w*.19:y,w*(full?.49:.92));
      }
      else{
        const skin=k.id==='hero_epic'?'crimson':k.id==='hero_legendary'?'celestials':'base';
        const original=full&&market.original;
        if(!original&&k.id==='hero_fx')astralSeal(h,x,y,w*.61,J.clock()*.53%1);
        heroArt(h,x,y,w*(k.id==='hero_fx'?.69:1),20,full?{phase:J.clock()*2,gait:0,t:J.clock()}:null,original?'base':skin);
        if(k.id==='hero_voices')icon(13,x-w*.3,y+w*.22,w*.48);
      }
      return;
    }
    if(i<4){model(i,x,y,w,i===1?1:3,i===1?prefs.active:i===2?1:0);return}
    if(k.pass!=null){J.portrait(k.pass,x,y,w*.45);ellipse(x,y,w*.45,w*.45,'',k.color,2);icon(10,x+w*.32,y+w*.2,w*.48);return}
    if(k.slot==='avatar'){J.portrait(k.s,x,y,w*.46,k);ellipse(x,y,w*.46,w*.46,'',k.color,2);return}
    if(k.slot==='frame'||k.slot==='signature'){
      if(!full&&k.slot==='signature'){J.enamel(k.s+4,x,y,w);return}
      const r=w*.34;
      ellipse(x,y,r,r,'#203351',gold);ctx.drawImage(images.crest,x-r*.72,y-r*.72,r*1.44,r*1.44);
      if(k.slot==='frame')J.frame(k,x,y+r*.11,r);else J.seal(k,x,y,r);return;
    }
    if(k.slot==='aura'){J.aura(k,x,y+w*.36,w*.43);heroArt(prefs.active,x,y,w*.78);return}
    if(full&&(k.slot==='theme'||k.slot==='victory')){
      const u=w*1.54;
      ctx.save();rounded(x-u/2,y-w/2,u,w,15);ctx.clip();
      backdrop(images.cover,x-u/2,y-w/2,u,w,.35);
      J.fest(k,x-u/2,y-w/2,u,w,k.slot==='theme');
      if(k.slot==='victory')icon(12,x,y,w*.68);
      ctx.restore();return;
    }
    if(i===4){J.enamel(14,x,y,w*.91);return}
    icon(i===6?10:k.id==='star_set'?1:k.slot==='theme'?k.s+4:12,x,y,w*.92);
    if(k.slot==='victory')icon(k.s+4,x+w*.31,y+w*.23,w*.46);
  }
  function badge(k){
    if(C.owned(k))return C.worn(k)?tr('فعال','Equipped'):tr('در کلکسیون','Owned');
    if(k.cost||k.id==='star_set')return num(C.quote(k).cost)+tr(' تکه',' shards');
    if(k.level)return tr('سطح ','Level ')+num(k.level);
    if(canOrder(k.id))return market.prices[k.id];
    return tr('پیش‌نمایش','Preview');
  }
  function card(k,x,y,w,h){
    const c=k.color,i=C.items.indexOf(k),id='sku'+i;
    const cy=y+(h-55)*.53+6,diam=Math.min(130,h-52);
    rect(x,y+4,w,h,16,'#050a1b');
    rect(x,y,w,h,16,grad(y,y+h,[qualityColors[k.rank]+'39','#1a2243','#101831']),qualityColors[k.rank]+'90',1.2);
    ctx.save();rounded(x+1,y+1,w-2,h-2,15);ctx.clip();
    glow(x+w/2,cy,diam*.9,c+'48');
    for(let j=0;j<12;j++){
      const a=j*TAU/12,p=(b,r)=>[x+w/2+Math.sin(b)*r,cy+Math.cos(b)*r];
      path([p(a,0),p(a,diam),p(a+.24,diam)],'#ffffff08');
    }
    for(let j=0;j<4;j++)spark(x+13+j*47,y+31+Math.abs(Math.cos(j*11))*(h-95),2+Math.sin(j+J.clock()*3),c);
    art(k,x+w/2,cy+Math.sin(J.clock()*1.7+i)*1.8,diam);
    rect(x,y+h-52,w,54,0,grad(y+h-52,y+h,['#0d143600','#101934f1','#0c1128']));
    if(pressed===id)rect(x,y,w,h,12,'#ffffff14');
    ctx.restore();
    rect(x+7,y+7,56,20,9,'#0b102ba8');
    text(name(qualityNames[k.rank]),x+35,y+17,11,qualityColors[k.rank],51,800);
    text(name(k.title),x+w/2,y+h-36,16,white,w-14,900);
    const earned=k.cost||k.id==='star_set',got=C.owned(k),buy=canOrder(k.id);
    const ink=got?'#83f6c7':earned?'#e2baff':buy?gold:'#b6cdeb';
    if(earned&&!got)icon(9,x+w/2-36,y+h-15,19);
    text(badge(k),x+w/2+(!got&&earned?9:0),y+h-14,13,ink,w-25,700);
    love(k,x+w-21,y+21);hit(id,x,y,w,h,()=>inspect(k));
  }
  function grid(){
    J.base(tr('بازار سلطنتی','Royal market'),back);wallet();
    rect(65,12,48,42,13,'#443461','#ffd882');
    icon(8,89,32,37);hit('honours',65,10,48,46,rewards);readyBadge(108,14,Honours.pending().due);
    const s=prefs.command.active,arr=list(),pages=Math.max(1,Math.ceil(arr.length/6));
    sheet=Math.min(sheet,pages-1);
    const bh=Math.min(119,92+(H-676)*.13),y=66+bh+9;
    const banner=[0,2,1,3,3][tab];
    J.strip('bazaar',banner,12,66,396,bh);
    text([tr('بازار کاروان','Caravan market'),tr('کارگاه بلور','Crystal studio'),tr('گنجینه‌ها','Treasuries'),tr('دلخواه تو','Saved for you'),tr('تالار افتخار','Hall of fame')][tab],313,66+bh*.29,19,gold,167,900);
    text([tr('بتل‌پس ','Pass · ')+name(Seasons.catalog[s][0]),tr('از نبردها تکه بگیر','Earn shards in battle'),tr('چهار فصل، یک بسته','Four passes, one pack'),num(arr.length)+tr(' نشان‌شده',' saved'),num(arr.length)+tr(' آیتم باز شده',' unlocked')][tab],313,66+bh*.54,13,white,172);
    rect(238,66+bh*.68,150,23,10,'#ffdc79');
    text(tr('ورود به بتل‌پس','Open battle pass'),313,66+bh*.68+12,13,'#402315',141,900);
    hit('seePass',12,66,396,bh,()=>goPass());
    rect(12,y,396,43,14,'#080f29','#5464a659');
    tabs.forEach((pair,i)=>{
      const x=14+(prefs.fa?4-i:i)*78.4;
      if(i===tab)rect(x,y+3,78,37,11,grad(y,y+40,['#6650ac','#403586']),'#c6aaff');
      text(name(pair),x+39,y+22,14,i===tab?white:'#b7c4e5',73,i===tab?900:700);
      hit('tab'+i,x,y,78,43,()=>{tab=i;sheet=0});
    });
    const top=y+54,step=(H-top-59)/3;
    if(tab===1&&sheet===1){
      const v=top+step*2;
      J.strip('bazaar',0,12,v,396,Math.min(128,step-10));
      text(tr('همراه فرمانده','Companions'),307,v+32,18,gold,170,900);
      text(tr('چهره‌ات را عوض کن','Change your portrait'),307,v+60,14,white,175);
      text(tr('کلکسیون من','Open closet'),307,v+90,15,aqua,160,800);
      hit('myCompanions',12,v,396,Math.min(128,step-10),()=>{tab=4;sheet=0});
    }
    arr.slice(sheet*6,sheet*6+6).forEach((k,i)=>card(k,12+(prefs.fa?1-i%2:i%2)*203,top+Math.floor(i/2)*step,193,step-10));
    if(!arr.length){
      icon(tab===3?14:8,210,top+step,103);
      text(tab===3?tr('قلب روی آیتم‌ها را بزن','Tap hearts to build your wishlist'):tr('اولین آیتمت را باز کن','Unlock your first item'),210,top+step+78,19,gold);
      cta('browse',118,top+step+106,184,43,tr('دیدن ویترین','Explore'),()=>tab=0,'plum');
    }
    if(pages>1){
      for(const d of [-1,1])button('turn'+d,d<0?13:354,H-54,53,39,d<0?'‹':'›',()=>turn(d),'dark');
      text(tab===1?(sheet?tr('همراهان','Companions'):tr('ظاهرها','Cosmetics'))+'   ·   '+num(sheet+1)+' / '+num(pages):num(sheet+1)+' / '+num(pages),210,H-32,16,gold,249);
    }else if(window.DefendersMarket)cta('restore',18,H-54,384,41,market.status==='loading'?tr('اتصال…','Connecting…'):tr('بازیابی خریدها','Restore purchases'),restore);
    else cta('rewards',14,H-54,392,40,tr('نشان‌ها و پاداش‌های رایگان قلمرو','Free campaign rewards and seals'),rewards,'plum',15);
  }
  function compare(k,y,h){
    const m=market,i=m.index,count=[1,16,18,10][i],pick=m.pick%count;
    const level=i===1?(m.tier%2?20:1):i===2?3-m.tier%3:1;
    const title=[null,Heroes.roster[pick]?.[0],Towers[pick]?.name,Kingdom.names[pick]][i];
    const cy=y+(h-86)/2,sz=m.actual?[90,55,[0,50,57,62][level],93][i]:Math.min(131,h-154);
    if(demo){
      const v=J.clock(),d=prefs.calm?1:Math.min(1,(time-fired)*1.7);
      ctx.save();rounded(23,y,374,h-87,16);ctx.clip();
      backdrop(images.cover,23,y,374,h-87,.67);
      rect(23,y,374,h-87,0,'#07143b5e');
      ellipse(210,cy+44,188,35,'#0f243acd','#b3e5fe8c',2);
      model(0,302,cy-24,87,1,0,i!==0||m.original);
      model(i,133,cy+6-Math.sin(v*3)*2,Math.min(116,sz),level,pick,m.original);
      const b=1-Math.abs(.5-d)*2;
      glow(133,cy,88,k.color+'67');
      if(d<1||prefs.calm){
        const px=145+153*d,py=cy-20-48*b;
        glow(px,py,44,k.color+'c6');spark(px,py,18,k.color);
        if(d>.72)ellipse(298,cy-23,d*38,d*38,'',gold,3);
      }
      ctx.restore();text(tr('میدان تمرین  ·  برای شلیک بزن','Practice  ·  Tap to fire'),210,y+h-109,14,white,330);
      hit('fire',23,y,374,h-87,()=>{fired=time;Sound.play('build')});
    }else{
      for(let a=0;a<2;a++){
        const x=126+a*168,active=a!==+m.original;
        rect(x-78,y,156,h-88,17,grad(y,y+h-88,[active?k.color+'38':'#364066','#0b1029']),active?k.color:'#606586',active?2:1);
        ellipse(x,cy+sz*.34,sz*.46,sz*.11,'#090f28',k.color+'68');
        glow(x,cy,sz*.65,k.color+'4a');
        model(i,x,cy-9,sz,level,pick,!a);
        text(a?tr('پوسته','Skin'):tr('اصلی','Original'),x,y+h-109,15,active?k.color:'#c0cbea',125);
        hit('inspect'+a,x-66,y,132,h-88,()=>m.original=!a);
      }
    }
    if(count>1)for(const d of [-1,1])button('model'+d,d<0?10:368,cy-22,42,44,d<0?'‹':'›',()=>m.pick=(pick+d+count)%count,'dark');
    text(title?name(title)+'   ·   '+num(pick+1)+' / '+num(count):tr('پرچم دروازهٔ نبرد','Battlefield banner'),210,y+h-66,16,white,345);
    const many=i===1||i===2;
    if(many)cta('tier',19,y+h-43,114,39,tr('سطح ','Level ')+num(level),()=>m.tier++,'ink',14);
    cta('fieldSize',many?142:19,y+h-43,many?128:210,39,m.actual?tr('نمای بزرگ','Enlarge'):tr('اندازهٔ واقعی','True size'),()=>m.actual=!m.actual,'ink',14);
    cta('practice',many?279:238,y+h-43,many?122:163,39,demo?tr('مقایسه','Compare'):tr('تمرین','Try it'),()=>{demo=!demo;fired=time},'plum',14);
  }
  function contents(k,y,h){
    const group=bundles()[k.id]?.map(id=>C.by[id])||C.parts(k);
    const show=group.length>1,sz=Math.min(202,h-(show?111:49));
    const cy=y+(h-(show?91:34))/2;
    rect(20,y,380,h,19,grad(y,y+h,[k.color+'2a','#121c3c','#0d162e']),k.color+'8f');
    ctx.save();rounded(21,y+1,378,h-2,18);ctx.clip();
    glow(210,cy,sz*1.12,k.color+'55');
    for(let j=0;j<20;j++){
      const a=(j/20)*TAU+J.clock()*.048;
      const pt=(r,b)=>[210+Math.sin(b)*r,cy+Math.cos(b)*r];
      path([pt(0,a),pt(sz*1.21,a),pt(sz*1.21,a+.127)],'#fff4d408');
      const [x,v]=pt(sz*.61,a);
      spark(x,v,2+1.65*Math.sin(j*7+J.clock()*3),k.color);
    }
    ctx.restore();
    const spacious=h-(show?91:34)-sz>102;
    if(spacious){
      const top=(cy-sz/2+y)*.5;
      filigree(210,top-14,89,k.color);
      text(name(qualityNames[k.rank]),210,top+10,16,qualityColors[k.rank],220,900);
    }
    art(k,210,cy+2*Math.sin(J.clock()*2),sz,true);
    if(show){
      if(spacious)text(tr('برای بررسی هر آیتم روی آن بزن','Tap a piece to preview it'),210,y+h-121,15,aqua,355);
      const step=368/group.length;
      group.forEach((o,j)=>{
        const x=26+step*j;
        rect(x+2,y+h-91,step-4,82,11,'#202545',C.owned(o)?'#76edb8':o.color+'8f');
        art(o,x+step/2,y+h-61,49);
        text(name(o.title),x+step/2,y+h-25,12,C.owned(o)?'#8ef7c9':white,step-11);
        if(C.owned(o))spark(x+12,y+h-78,7,aqua);
        hit('part'+j,x+2,y+h-91,step-4,82,()=>inspect(o));
      });
    }else text(k.level?(k.plus?tr('ویژه','Premium'):tr('رایگان','Free'))+tr('  ·  سطح ','  ·  Level ')+num(k.level):k.pass!=null?tr('بدون انقضا  ·  داستان و جایزه','Permanent  ·  Story and rewards'):tr('فقط ظاهری  ·  بدون تغییر قدرت','Cosmetic  ·  Same combat stats'),210,y+h-28,15,k.color,335);
  }
  function confirmation(k){
    buttons.length=0;
    const y=H/2-170,q=prompt;
    rect(0,0,W,H,0,'#02061bdb');
    rect(23,y,374,340,23,grad(y,y+340,['#312656','#111735']),k.color,1.5);
    art(k,210,y+66,91);
    text(name(k.title),210,y+139,21,k.color,334,900);
    text(q.cost?tr('هزینه  ','Cost  ')+num(q.cost)+tr(' تکه',' shards'):q.price,210,y+183,19,white,332);
    text(q.cost?tr('موجودی بعد از خرید  ','Balance after purchase  ')+num(prefs.profile.dust-q.cost):
      tr('ادامه در فروشگاه نصب‌شده','Continue in your store app'),210,y+219,15,aqua,326);
    cta('cancel',42,y+266,152,49,tr('انصراف','Cancel'),back);
    cta('confirm',206,y+266,171,49,tr('تأیید خرید','Confirm'),()=>{
      if(prompt!==q)return;
      prompt=null;
      const ok=q.cost?C.exchange(k,q.cost):market.prices[k.id]===q.price&&requestPurchase(k.id);
      if(ok&&q.cost){Sound.play('build');inform(tr('به کلکسیون اضافه شد','Added to your collection'))}
      if(!ok)inform(tr('خرید انجام نشد؛ دوباره بررسی کن','Purchase failed. Check again.'));
    },'sun');
  }
  function heroPack(k,y,h){
    const i=market.pick;
    rect(16,y,388,h,18,grad(y,y+h,['#211f46','#101429']),k.color+'80');
    glow(210,y+h*.42,155,k.color+'43');
    art(k,210,y+(h-88)/2,Math.min(218,h-118),true);
    text(name(Heroes.roster[i][0])+'  ·  '+num(i+1)+' / '+num(16),210,y+h-78,17,k.color);
    const cycle=d=>{market.pick=(i+d+16)%16};
    cta('prevLook',28,y+h-59,59,44,'‹',()=>cycle(-1));
    cta('nextLook',333,y+h-59,59,44,'›',()=>cycle(1));
    const voice=k.id==='hero_voices',story=k.id==='hero_saga';
    cta('heroSample',98,y+h-59,224,44,voice?tr('پخش صدا','Play voice'):story?name(Sagas.tales[i][2]):market.original?tr('نمایش بسته','Show pack'):tr('ظاهر اصلی','Original'),()=>{
      if(!voice&&!story){market.original=!market.original;return}
      if(voice){if(prefs.fx)Sound.voice(i+16);else inform(tr('صدا خاموش است','Sound is off'));return}
      launchHall=false;item=null;page='home';openHall();Vanguard.focus(i,k.id==='hero_saga'?'story':'style');
    },'plum');
  }
  function detailView(k){
    const c=k.color,got=C.owned(k),paid=canOrder(k.id),q=C.quote(k);
    const pass=k.pass!=null||k.id==='season_bundle',local=q.cost>0;
    const covered=bundles()[k.id]?.some(x=>market.owned.includes(x));
    J.base(tr('جزئیات','Details'),back);wallet();
    rect(15,68,390,87,16,grad(67,155,['#232948','#121b38']),c+'72');
    love(k,382,94);
    text(name(k.title),205,96,22,c,294,900);
    text(name(k.info),210,132,15,white,365);
    if(k.heroPack)heroPack(k,171,H-360);else if(market.index<4)compare(k,171,H-360);else contents(k,171,H-360);
    const earned=earnedHeroes(k.id);
    const status=k.heroPack&&earned&&!got?tr('با بازی آزاد کرده‌ای   ','Already earned   ')+num(earned)+' / '+num(16)+(paid?tr('   ·   قیمت کامل بسته','   ·   Full pack price'):''):got?tr('در کلکسیون تو','In your collection'):local?
      (q.total>q.cost?tr('۲۵٪ تخفیف  ·  صرفه‌جویی ','25% off  ·  Save ')+num(q.total-q.cost)+tr(' تکه',' shards'):tr('خرید با تکه‌های به‌دست‌آمده در بازی','Purchase with earned shards')):
      savings(k.id)?num(savings(k.id))+tr('٪ ارزان‌تر از خرید جداگانه','% less than buying separately'):
      covered?tr('بخشی از این بسته را داری؛ خرید تکراری بسته است','Already own part of this pack. Duplicate sale blocked.'):
      k.level?tr('از مسیر فصل بگیر','Claim on the season track'):paid?tr('خرید دائمی از فروشگاه','One-time store purchase'):
      tr('پرداخت پولی در دسترس نیست','Real-money purchases unavailable');
    text(status,210,H-166,14,got?'#90f4c9':aqua,388);
    const enough=prefs.profile.dust>=q.cost;
    const toggle=got&&!pass&&!k.heroPack;
    const action=toggle?(C.worn(k)?tr('بازگشت به ظاهر قبلی','Unequip'):tr('فعال کردن','Equip')):
      local?enough?tr('خرید با ','Buy with ')+num(q.cost)+tr(' تکه',' shards'):num(q.cost-prefs.profile.dust)+tr(' تکه کم داری',' shards short'):
      paid?tr('خرید   ','Buy   ')+market.prices[k.id]:
      pass||k.level?tr('مشاهدهٔ بتل‌پس','View battle pass'):
      k.heroPack?tr('تالار قهرمان','Visit hero'):market.index<4?(market.original?tr('نمایش پوسته','Preview skin'):tr('مقایسه با ظاهر اصلی','Compare original')):tr('بازگشت به بازار','Return to market');
    cta('buy',19,H-139,382,52,action,()=>{
      if(toggle){if(C.equip(k))Sound.play('build')}
      else if(local){if(enough)prompt={cost:q.cost};else rewards()}
      else if(paid)prompt={price:market.prices[k.id]};
      else if(k.heroPack){
        launchHall=false;item=null;page='home';openHall();Vanguard.focus(market.pick,k.id==='hero_saga'?'story':'style');
      }
      else if(returnPass)back();
      else if(pass||k.level)goPass(k.pass??k.s);
      else if(market.index<4)market.original=!market.original;
      else back();
    },toggle?'sea':paid||local&&enough?'sun':'ink',18);
    if(window.DefendersMarket&&k.paid)cta('restore',19,H-71,182,44,tr('بازیابی خریدها','Restore'),restore,'ink',14);
    const x=window.DefendersMarket&&k.paid?211:19;
    if(k.heroPack)cta('seePass',x,H-71,401-x,44,tr('بازگشت','Back'),back,'ink');
    else if(pass||k.level)cta('seePass',x,H-71,401-x,44,tr('بازار سلطنتی','Royal market'),open,'plum',16);
    else cta('seePass',x,H-71,401-x,44,tr('بتل‌پس فصل','Battle pass'),()=>goPass(k.pass??k.s),'plum',16);
    if(prompt)confirmation(k);
  }
  return {open,back,turn,inspect,showcase,art,view:()=>honours?Honours.draw(back):item?detailView(item):grid()};
})();
