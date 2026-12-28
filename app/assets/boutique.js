'use strict';
// Only store receipts unlock paid items. Shard purchases live in the save.
// Tier cosmetics are derived from existing claim bits, including older saves.
const Collection=(()=>{
  const local=[
    ['spring_face','avatar',['بانوی بهار','Lady of spring'],['چهرهٔ کماندار نوروز برای فرمانده','Nowruz archer portrait'],1,16,2],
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
  items.push({id:'star_set',title:['ستاره‌باران','Starlight set'],info:['همهٔ ظاهرهای تکه‌ای با یک‌چهارم تخفیف','All shard cosmetics at 25% off'],color:'#ffe197',rank:4});
  Seasons.catalog.forEach(([title,,color],s)=>{
    for(const [level,plus,slot,kind] of marks){
      const id='relic_'+s+'_'+slot;
      const info={frame:['قاب فرمانده','Profile frame'],avatar:['چهرهٔ فرمانده','Profile portrait'],aura:['درخشش قهرمان در میدان','Hero light in combat'],theme:['تم صفحهٔ خانه','Home ambience'],victory:['جلوهٔ پیروزی مراحل','Campaign victory effect'],signature:['نشان متحرک روی قاب فرمانده','Animated commander insignia']}[slot];
      items.push({id,title:kind.map((n,i)=>n+' · '+title[i]),info,rank:plus||level===50?4:3,color,s,slot,level,plus});
    }
  });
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
  function exchange(k,confirmed){
    const {missing,cost}=quote(k),p=prefs.profile,j=prefs.jewels;
    if(!cost||cost!==confirmed||!Number.isFinite(p.dust)||p.dust<cost)return false;
    const before=p.dust;
    prefs.jewels={...j};for(const x of missing)prefs.jewels[x.id]=true;
    p.dust-=cost;
    if(write('options',prefs))return true;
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
    if(!owned(k)||k.pass!=null||k.id==='season_bundle')return false;
    const on=!worn(k);
    const old=prefs.regalia,skins=prefs.skins;
    prefs.regalia={...old};prefs.skins={...skins};
    for(const x of parts(k)){
      if(x.slot!=='frame'&&x.paid)prefs.skins[x.id]=on;
      else prefs.regalia[x.slot]=on?x.id:null;
    }
    if(write('options',prefs))return true;
    prefs.regalia=old;prefs.skins=skins;return false;
  }
  return {items,by,owned,worn,equip,exchange,quote,active,landmark,parts};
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
  function portrait(s,x,y,r){
    const a=images.panorama;if(!a)return;
    const size=a.height*.242;
    ctx.save();ctx.beginPath();ctx.arc(x,y,r,0,TAU);ctx.clip();
    ctx.drawImage(a,a.width*[.106,.097,.082,.055][s],a.height*(s*.25+.003),size,size,x-r,y-r,r*2,r*2);ctx.restore();
  }
  function frame(k,x,y,r){
    const col=k.color,s=k.s;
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
    icon(k.s,x,y+r*.78,r*(.83+.04*Math.cos(v*3)));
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
  return {clock,icon,strip,portrait,frame,seal,aura,fest,text,base,cta,meter};
})();
