'use strict';
const SeasonPass=(()=>{
  const J=Jewel,C=Collection,S=Seasons,{text,cta,icon}=J;
  const active=()=>prefs.command.active;
  const data=()=>prefs.command.seasons[active()];
  const premium=()=>market.owned.includes(S.products[active()]);
  const taken=(n,p)=>!!(p?data().special:data().free)[n];
  const ready=(n,p)=>n<=S.tier(data())&&(!p||premium())&&!taken(n,p);
  const milestone=(n,p)=>C.landmark(active(),n,p);
  let sheet=0,selected=1,plus=false,reveal=null,burst=null;
  function open(){
    selected=S.tier(data());sheet=Math.floor((selected-1)/5);
    plus=false;reveal=null;burst=null;
  }
  function move(d){
    if(reveal)return;
    sheet=(sheet+10+d)%10;selected=sheet*5+1;plus=false;pacing.dirty=true;
  }
  function dismiss(){if(!reveal)return false;reveal=null;return true}
  function pending(){
    const list=[];
    for(let i=1;i<=S.tier(data());i++)for(const p of [false,true])if(ready(i,p))list.push([i,p]);
    return list;
  }
  function grant(rows,all){
    if(!rows.length)return false;
    const a=data(),p=prefs.profile;
    const copy=JSON.parse(JSON.stringify({dust:p.dust,boxes:p.boxes,xp:p.xp,gear:p.gear,collections:p.collections}));
    const flags={special:a.special.slice(),free:a.free.slice()};
    const unlocked=[];let gear=0;
    for(const [i,b] of rows){
      if(!S.claim(prefs,i,b,market.owned)){
        Object.assign(a,flags);Object.assign(p,copy);return false;
      }
      const k=milestone(i,b);if(k)unlocked.push(k);
      if(S.extra(active(),i,b)?.set!=null)gear++;
    }
    if(!C.commit()){Object.assign(a,flags);Object.assign(p,copy);return false}
    Sound.play('build');pacing.dirty=true;
    if(all||unlocked.length)reveal={dust:p.dust-copy.dust,xp:p.xp-copy.xp,boxes:p.boxes-copy.boxes,gear,unlocked,count:rows.length};
    burst={at:time,n:selected,p:plus};
    return true;
  }
  function pick(n,p){
    selected=n;plus=p;
    if(ready(n,p))grant([[n,p]],false);
  }
  function viewItem(k){Emporium.inspect(k,true)}
  function details(n,p){
    const [kind,count]=S.gift(n,p),more=S.extra(active(),n,p),k=milestone(n,p);
    let desc=num(count)+(kind==='dust'?tr(' تکه',' shards'):tr(' صندوق',' chests'));
    if(more?.xp)desc+='  +  '+num(more.xp)+tr(' تجربهٔ فرمانده',' commander XP');
    if(more?.set!=null)desc+='  +  '+name(itemNames[more.item])+' '+name(Treasury.sets[more.set])+' · '+name(qualityNames[more.grade]);
    if(k)desc+='  +  '+name(k.title);
    return desc;
  }
  function tile(n,p,x,y,w,h){
    const [kind,count]=S.gift(n,p),more=S.extra(active(),n,p),k=milestone(n,p);
    const got=taken(n,p),available=ready(n,p);
    const chosen=selected===n&&plus===p;
    const col=got?'#7cf0c1':available?gold:k?k.color:p?'#ce93fc':'#729cce';
    const center=x+w/2,cy=y+(h-21)/2+2,size=Math.min(w-10,h-28);
    const id=(p?'plus':'free')+n;
    rect(x,y,w,h,13,grad(y,y+h,got?['#174757','#0c263d']:p?['#583877','#2a1b4b']:['#28456b','#172441']),chosen?white:col+(available?'ff':'9e'),chosen?2.3:1.2);
    ctx.save();rounded(x+1,y+1,w-2,h-2,12);ctx.clip();
    if(available||k||kind==='boxes')glow(center,cy,w*.82,col+'6d');
    if(!available&&!got)ctx.globalAlpha=.84;
    if(k)Emporium.art(k,center,cy,size);
    else if(more?.set!=null)relicArt(more.item,center,cy,size);
    else icon(more?.xp?15:kind==='boxes'?active():9,center,cy,size*.91);
    ctx.restore();
    if(more||k)icon(kind==='boxes'?active():9,x+14,y+h-26,22);
    const caption=got?tr('گرفتی','Claimed'):available?tr('دریافت','Claim'):
      (more||k)?tr('دو جایزه','2 rewards'):num(count)+(kind==='boxes'?tr(' صندوق',' chests'):tr(' تکه',' shards'));
    rect(x+4,y+h-23,w-8,19,8,available?gold:'#090f27af');
    text(caption,center,y+h-13,12,available?'#412211':got?col:white,w-11,800);
    if(!available)Inbox.seal(x+w-11,y+10,got,false);
    else spark(x+11,y+10,6+Math.sin(J.clock()*4)*2,gold);
    if(burst&&burst.n===n&&burst.p===p&&time-burst.at<.68&&!prefs.calm&&detail()){
      const t=(time-burst.at)/.68;
      for(let i=0;i<9;i++)spark(center+Math.sin(i*.698)*t*41,cy+Math.cos(i*.698)*t*45,8*(1-t),gold);
    }
    hit(id,x,y,w,h,()=>pick(n,p));
  }
  function banner(y,h){
    const i=active(),a=data(),lv=S.tier(a),c=S.catalog[i][2];
    J.strip('panorama',i,12,y,396,h,c);
    text(name(S.catalog[i][0]),305,y+h*.24,21,white,185,900);
    text(tr('سطح ','Level ')+num(lv)+' / '+num(50),305,y+h*.52,15,c,160,800);
    J.meter(224,y+h*.68,162,lv===50?1:(a.xp%60)/60,c);
    text(lv===50?tr('مسیر کامل شد','Max level'):num(60-a.xp%60)+tr(' تجربه تا سطح بعد',' XP to next level'),305,y+h*.87,12,white,178);
  }
  function rewardWindow(back){
    const r=reveal;
    buttons.length=0;
    rect(0,0,W,H,0,'#03071cdd');
    const y=H/2-225;
    rect(19,y,382,450,24,grad(y,y+450,['#402c66','#121e3d','#0b1233']),gold,1.6);
    J.strip('panorama',active(),27,y+9,366,99);
    text(tr('گنج فصل','Season haul'),296,y+43,23,gold,170,900);
    text(num(r.count)+tr(' پاداش گرفتی',' rewards claimed'),296,y+76,15,white,166);
    const rows=[[9,r.dust,tr('تکه','Shards')],[active(),r.boxes,tr('صندوق','Chests')],[15,r.xp,tr('تجربه','XP')],[11,r.gear,tr('تجهیزات','Gear')]].filter(v=>v[1]);
    rows.forEach(([j,n,title],i)=>{
      const x=210+(i-(rows.length-1)/2)*85;
      icon(j,x,y+160,57);text(num(n),x,y+206,18,gold,80);text(title,x,y+229,13,white,80);
    });
    if(r.unlocked.length){
      text(tr('ظاهرهای تازه  ·  برای دیدن بزن','New cosmetics  ·  Tap to inspect'),210,y+266,16,aqua);
      r.unlocked.forEach((k,i)=>{
        const x=210+(i-(r.unlocked.length-1)/2)*58;
        Emporium.art(k,x,y+324,53);hit('new'+i,x-28,y+293,56,65,()=>viewItem(k));
      });
    }else{
      icon(12,210,y+296,80);text(tr('همهٔ پاداش‌ها به دارایی‌هایت اضافه شد','All rewards are in your inventory'),210,y+354,15,aqua);
    }
    cta('back',48,y+382,324,48,tr('ادامه','Continue'),back,'sun',18);
  }
  function view(back,go){
    const a=data(),lv=S.tier(a),c=S.catalog[active()][2],isPlus=premium();
    const pendingRows=pending(),count=pendingRows.length;
    J.base(tr('بتل‌پس','Battle pass'),back);
    cta('archive',310,13,96,40,tr('فصل‌ها','Seasons'),()=>go('archive'),'ink',14);
    const bh=Math.min(124,99+(H-676)*.14);
    banner(65,bh);
    const ky=65+bh+9;
    const options=[['festival',tr('مأموریت‌ها','Missions'),11],['story',tr('داستان','Story'),15],['landmarks',tr('جوایز ویژه','Highlights'),12]];
    options.forEach(([id,txt,k],j)=>{
      const x=13+133*(prefs.fa?2-j:j);
      rect(x,ky,127,39,12,'#212c50','#879ce154');
      icon(k,x+20,ky+19,29);text(txt,x+78,ky+20,14,white,90);
      hit(id,x,ky,127,39,()=>{if(j<2)go(id);else go('landmarks')});
    });
    const top=ky+45,hh=(H-169-top-91)/2;
    const freeY=top+26,mid=freeY+hh+20,premiumY=mid+45;
    const t1=a.free.filter(Boolean).length,t2=a.special.filter(Boolean).length;
    for(const isPaid of [false,true]){
      const yy=(isPaid?premiumY:freeY)-14,b=isPaid?'#e7b3ff':'#91f0dc';
      const start=isPaid?tr('مسیر ویژه','Premium track'):tr('مسیر رایگان','Free track');
      text(start,332,yy,14,b,140,800);
      text(num(isPaid?t2:t1)+' / '+num(50),54,yy,13,b,84);
      path([[103,yy],[258,yy]],b+'60',1);spark(180,yy,4,b);
      if(isPaid)icon(10,248,yy,26);
    }
    const xpos=i=>13+(prefs.fa?4-i:i)*80;
    path([[50,mid],[370,mid]],'#596088',4);
    const fraction=Math.max(0,Math.min(1,(lv-sheet*5-1)/4));
    path([[xpos(0)+37,mid],[xpos(0)+37+(prefs.fa?-1:1)*320*fraction,mid]],c,4);
    for(let i=0;i<5;i++){
      const n=sheet*5+i+1,x=xpos(i),cx=x+37;
      tile(n,false,x,freeY,74,hh);tile(n,true,x,premiumY,74,hh);
      ellipse(cx,mid,14,14,n===lv?gold:n<=lv?'#325c77':'#1b2142',n<=lv?gold:'#7f8bb3',1.4);
      text(num(n),cx,mid+1,14,n===lv?'#32211c':white,26,900);
    }
    const k=milestone(selected,plus),obtained=taken(selected,plus);
    const status=obtained?tr('دریافت شد','Claimed'):plus&&!isPlus?tr('نیاز به مسیر ویژه','Premium required'):selected>lv?
      num((selected-1)*60-a.xp)+tr(' تجربه تا باز شدن',' XP needed'):tr('آمادهٔ دریافت','Ready to claim');
    const by=H-156;
    rect(13,by,394,49,12,'#080f2c','#525e8d');
    text(details(selected,plus),210,by+14,14,gold,372,800);
    text(k?status+tr('  ·  لمس برای دیدن','  ·  Tap to inspect'):status,210,by+35,13,'#c0cfe5',375);
    hit('selected',13,by,394,49,()=>{if(k)viewItem(k);else pick(selected,plus)});
    for(const d of [-1,1])button('page'+d,d<0?13:355,H-100,52,37,d<0?'‹':'›',()=>move(d),'dark');
    text(tr('سطح‌های ','Levels ')+num(sheet*5+1)+tr(' تا ',' – ')+num(sheet*5+5)+tr('   ·   سطح من','   ·   Find me'),210,H-80,14,c,271);
    hit('jump',78,H-102,264,43,open);
    cta('premium',13,H-54,182,43,isPlus?tr('ویژه فعال است','Premium active'):tr('دیدن مسیر ویژه','View premium'),()=>viewItem(C.by[S.products[active()]]),'plum',15);
    cta('all',204,H-54,203,43,count?tr('دریافت همه  ','Claim all  ')+num(count):tr('راه‌های پیشرفت','Earn XP'),()=>{
      if(count)grant(pending(),true);else go('festival');
    },count?'sun':'sea',16);
    if(reveal)rewardWindow(back);
  }
  return {view,banner,open,move,dismiss,grant,pending,viewItem,details};
})();
