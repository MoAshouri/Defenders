'use strict';
// Campaign milestones live in the existing atomic snapshot. Previous
// campaign stars count. A purchase never grants a campaign seal.
const Honours=(()=>{
  const groups=Chapters.map((_,c)=>Realms.map((r,i)=>r.chapter===c?i:-1).filter(i=>i>=0));
  const grants=[10,16,24];
  function progress(p,c){
    const ids=groups[c];
    const count=ids.length;
    let wins=0,stars=0;
    for(const i of ids){
      const v=p.stars[i];
      if(Number.isInteger(v)&&v>0&&v<=3){stars+=v;wins++}
    }
    const grade=wins<count?0:stars===count*3?3:stars>=count*2?2:1;
    const prev=p.honours?.paid?.[c];
    const paid=Number.isInteger(prev)&&prev>=1&&prev<=3?prev:0;
    const due=Math.max(0,grade-paid);
    const dust=grants.slice(paid,grade).reduce((sum,n)=>sum+n,0);
    return {c,wins,stars,count,grade,paid,due,dust,boxes:+(grade===3&&paid!==3)};
  }
  function pending(p=prefs){
    const all=groups.map((_,i)=>progress(p,i));
    return all.reduce((a,r)=>({due:a.due+r.due,dust:a.dust+r.dust,boxes:a.boxes+r.boxes}),{due:0,dust:0,boxes:0});
  }
  function claim(){
    const p=prefs.profile,was=prefs.honours,old=[p.dust,p.boxes];
    const {due,dust,boxes}=pending();
    if(!due)return false;
    p.dust+=dust;p.boxes+=boxes;
    prefs.honours={...was,paid:groups.map((_,c)=>{const q=progress(prefs,c);return Math.max(q.grade,q.paid)})};
    if(!Collection.commit()){
      prefs.honours=was;[p.dust,p.boxes]=old;return false;
    }
    Sound.play('chest');
    inform(tr('تکه‌های دریافتی  ','Shards claimed  ')+num(dust)+tr('  •  صندوق  ','  ·  Chests  ')+num(boxes),2.5);
    return true;
  }
  function equip(c){
    if(!Number.isInteger(c)||!groups[c]||!progress(prefs,c).paid)return false;
    const was=prefs.honours;
    prefs.honours={...was,emblem:was.emblem===c?null:c};
    if(Collection.commit()){Sound.play('build');return true}
    prefs.honours=was;return false;
  }
  function crest(c,x,y,r,rank){
    const hue=Chapters[c][3],edge=[aqua,'#d69361','#dbedff',gold][rank];
    ctx.save();ctx.translate(x,y);ctx.scale(r/28,r/28);
    ellipse(0,0,27,27,'#0d1930',edge,1.7);
    for(let j=0;j<10;j++){
      ctx.rotate(TAU/10);
      path([[0,-26],[-5,-17],[0,-14],[5,-17]],j%2?edge:hue);
    }
    ellipse(0,0,15,15,grad(-12,15,['#112340',hue]),edge,1);
    star(0,0,11,true);
    if(rank>1)for(const sign of [-1,1])spark(21*sign,0,4,white);
    if(rank===3)for(const sign of [-1,1])spark(0,21*sign,4,white);
    ctx.restore();
  }
  function pin(x,y,size){
    const c=prefs.honours?.emblem;
    if(!Number.isInteger(c)||!Chapters[c]||!prefs.honours.paid?.[c])return;
    crest(c,x+size*.58,y+size*.72,Math.max(9,size*.45),prefs.honours.paid[c]);
  }
  let sheet=0;
  function open(){sheet=progress(prefs,Math.min(9,chapter)).c>=5?1:0}
  function draw(back){
    const J=Jewel,t=J.text,d=pending(),pageY=H-169;
    J.base(tr('نشان‌های قلمرو','Realm seals'),back);
    J.icon(9,332,32,30);t(num(prefs.profile.dust),373,33,16,'#efc5ff',50);
    rect(12,66,396,95,17,'#212c53','#d7ba70aa');
    t(tr('هر سرزمین سه پاداش دارد','Three milestones per realm'),210,86,17,gold,365);
    t(tr('همهٔ مراحل را ببر و نشان را روی چهره‌ات بگذار','Win every stage to wear the seal on your portrait'),210,113,14,white,375);
    t(tr('پیروزی ۱۰ تکه    •    میانگین ۲ ستاره ۱۶    •    کامل ۲۴ و صندوق','Clear +10   ·   Average 2 stars +16   ·   Perfect +24 and chest'),210,140,13,aqua,380);
    const step=(pageY-172)/5;
    for(let j=0;j<5;j++){
      const i=sheet*5+j,u=progress(prefs,i),y=171+j*step,h=step-7;
      const c=Chapters[i][3],a=prefs.honours?.emblem===i;
      rect(12,y,396,h,13,grad(y,y+h,[a?'#404069':'#1f2c53','#131c3b']),a?gold:c+'6c',1.1);
      crest(i,49,y+h*.5,Math.min(h*.37,28),u.grade);
      t(name(Chapters[i]),160,y+h*.28,15,white,147);
      t(num(u.wins)+' / '+num(u.count),106,y+h*.69,13,aqua,61);
      star(156,y+h*.68,8);t(num(u.stars)+' / '+num(u.count*3),202,y+h*.69,13,gold,69);
      if(u.paid)J.cta('seal'+i,253,y+h/2-20,142,40,a?tr('برداشتن نشان','Remove'):tr('استفاده از نشان','Wear seal'),()=>equip(i),a?'ink':'plum',14);
      else if(u.due)t('+'+num(u.dust)+tr(' تکه',' shards'),323,y+h*.5,15,gold,140);
      else J.cta('visit'+i,253,y+h/2-20,142,40,tr('رفتن به نقشه','Go to map'),()=>{
        const id=groups[i].find(v=>!prefs.stars[v])??groups[i][0];back();select();moveChapter(i);focusChart(i,id);brief(id,false);
      },'ink',14);
    }
    for(let n=0;n<2;n++)J.cta('realmPage'+n,12+202*(prefs.fa?1-n:n),pageY,193,41,n?tr('سرزمین ۶ تا ۱۰','Realms 6–10'):tr('سرزمین ۱ تا ۵','Realms 1–5'),()=>sheet=n,sheet===n?'sea':'ink',15);
    const desc=d.due?tr('دریافت همه  •  ','Claim all  ·  ')+num(d.dust)+tr(' تکه و ',' shards and ')+num(d.boxes)+tr(' صندوق',' chests'):tr('همهٔ پاداش‌های آماده را گرفته‌ای','No rewards waiting');
    J.cta('allSeals',12,H-114,395,48,desc,claim,d.due?'sun':'ink',16);
    J.cta('backMarket',12,H-57,395,41,tr('بازگشت به فروشگاه','Back to market'),back,'ink',14);
  }
  return {progress,pending,claim,equip,pin,draw,open,turn:()=>sheet=1-sheet};
})();
