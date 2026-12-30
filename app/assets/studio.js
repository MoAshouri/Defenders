'use strict';
// The editing surface operates on immutable copies. Pointer movement previews a
// proposal, pointer release creates a single undo step and persists the draft.
const Studio=(()=>{
  const A=Workshop,K=MapKit,P=MapPaint,J=Jewel,{text:t,cta:c}=J,map=A.map;
  let tool=0,lane=0,erase=false,grid=false,decor=0,size=1,section='',wave=0,squad=0,sheet=0;
  const undo=[],redo=[];
  function reset(){
    tool=lane=decor=wave=squad=sheet=0;size=1;erase=grid=false;section='';undo.length=redo.length=0;
  }
  function change(apply){
    const original=map(),m=K.copy(original);apply(m);
    if(JSON.stringify(original)===JSON.stringify(m))return false;
    if(!A.writeMap(m))return false;
    undo.push(original);if(undo.length>60)undo.shift();redo.length=0;
    return true;
  }
  function history(from,to){
    if(!from.length)return A.flash(tr('تغییر دیگری نیست','No more changes'));
    const prev=map();
    if(A.writeMap(from.at(-1))){
      from.pop();to.push(prev);lane=Math.min(lane,map().roads.length-1);wave=Math.min(wave,map().waves.length-1);
    }
  }
  function back(){
    if(section==='enemies'||section==='boss')section='waves';
    else if(section==='heroes')section='world';
    else if(section)section='';
    else A.details();
  }
  function explain([k,i]){
    const r=tr('مسیر ','Lane ')+num(i+1)+'  ·  ';
    return ({
      points:r+tr('ورودی و دژ را روی زمین بگذار','Place a gate and a keep'),
      near:r+tr('نقطه‌ها را از هم دور کن','Separate adjacent nodes'),
      length:r+tr('طول مسیر باید بین ۹۸۰ و ۷۴۰۰ باشد','Length must be 980–7400'),
      edge:r+tr('پیچ را از لبه دور کن','Move the bend away from the edge'),
      keeps:tr('حداکثر دو دژ مجاز است. انتهای مسیرها را یکی کن','Limit of two keeps. Merge the exits.'),
      gates:tr('ورودی‌ها و دژها را از هم دور کن','Separate gates and keeps'),
      blocked:tr('جای برج قرمز را جابه‌جا کن','Move the red tower site'),
      pads:tr('دست‌کم یک جای برج بساز','Place at least one tower site'),
      decor:tr('تزئین قرمز را از جاده یا برج دور کن','Move the red decoration away from combat'),
      wave:tr('چیدمان موج را بررسی کن','Check wave settings')
    })[k]||tr('نقشه کامل نیست','Incomplete map');
  }
  const box=()=>{const h=Math.min(582,H-315);return {x:210-h/3,y:112+(H-315-h)/2,w:h/1.5,h}};
  function locate(x,y){
    const b=box();
    return [(x-b.x)*1024/b.w,(y-b.y)*1024/b.w];
  }
  function group(m){return tool===0?m.roads[lane]:tool===1?m.pads:m.props}
  function move(m,d,x,y,live=false){
    const arr=group(m),p=locate(d.x0,d.y0),q=locate(x,y);
    const pos=a=>tool===2?a.slice(1,3):a;
    let idx=-1,closest=Math.min(88,23*1024/box().w);
    arr.forEach((a,i)=>{const dist=K.dist(pos(a),p);if(dist<=closest){closest=dist;idx=i}});
    if(erase){
      if(live)return;
      if(idx<0)return tr('روی موردی از ابزار فعلی بزن','Tap an object of the selected type');
      arr.splice(idx,1);return;
    }
    if(idx>=0&&Math.hypot(x-d.x0,y-d.y0)<3)return;
    const snap=([x,y])=>grid?K.point(Math.round(x/48)*48,Math.round(y/48)*48):K.point(x,y);
    const end=snap(q);
    if(tool===0&&(idx<0||idx===arr.length-1)&&arr.length){
      const other=m.roads.find((a,i)=>i!==lane&&a.length>1&&K.dist(a.at(-1),end)<105);
      if(other)end.splice(0,2,...other.at(-1));
    }
    if(idx>=0){
      if(tool===2)arr[idx].splice(1,2,...end);else arr[idx]=end;
      return;
    }
    if(arr.length>=[18,24,64][tool])return tr('به سقف این ابزار رسیدی','Tool limit reached');
    if(tool===0){
      // Tap a segment to insert a bend. A tap in open ground extends the road.
      let insert=arr.length,min=44;
      for(let j=1;j<arr.length;j++){
        const a=arr[j-1],v=arr[j][0]-a[0],u=arr[j][1]-a[1];
        const f=K.cap(((p[0]-a[0])*v+(p[1]-a[1])*u)/(v*v+u*u||1),0,1);
        const distance=K.dist(p,[a[0]+v*f,a[1]+u*f]);
        if(f>.05&&f<.95&&distance<min){min=distance;insert=j}
      }
      arr.splice(insert,0,end);
    }else arr.push(tool===1?end:[decor,...end,size]);
  }
  function touch(d,x,y){
    if(section||d.button!=='mapBoard')return;
    let error;
    change(m=>{error=move(m,d,x,y)});
    if(error)A.flash(error);
  }
  function select(n){tool=n;erase=false}
  function removeRoad(){
    if(map().roads.length===1){change(m=>m.roads[0]=[]);return}
    if(change(m=>{
      m.roads.splice(lane,1);
      for(const w of m.waves){if(w[2]===lane+1)w[2]=0;else if(w[2]>lane+1)w[2]--}
    }))lane=Math.max(0,lane-1);
  }
  function automatic(){
    const pads=K.auto(map(),makePath);
    if(!pads.length)return A.flash(tr('اول یک مسیر معتبر بکش','Draw a valid lane first'));
    change(m=>m.pads=pads);erase=false;
  }
  function mirror(){
    change(m=>{
      for(const a of [...m.roads.flat(),...m.pads])a[0]=1024-a[0];
      for(const p of m.props)p[1]=1024-p[1];
    });
  }
  function board(){
    let m=map();
    J.base('',A.back);
    t(m.title,223,33,20,gold,163,900);
    c('sendMap',65,12,68,40,tr('ارسال','Share'),A.share,'plum',14);
    c('rename',316,12,91,40,tr('تغییر نام','Rename'),A.rename,'ink',14);
    const labels=[tr('مسیر','Path')+'  '+num(lane+1),tr('برج‌ها','Towers')+'  '+num(m.pads.length),tr('تزئینات','Decor')+'  '+num(m.props.length)];
    labels.forEach((s,i)=>c('tool'+i,12+(prefs.fa?2-i:i)*134,63,128,40,s,()=>select(i),i===tool?'sea':'ink',15));
    const b=box(),issue=A.issue();
    if(drag?.button==='mapBoard'&&drag.moved){m=K.copy(m);move(m,drag,drag.x,drag.y,true)}
    const bad=issue?.[0]==='blocked'?m.pads[issue[1]]:issue?.[0]==='decor'?m.props[issue[1]]?.slice(1,3):null;
    P.preview(m,b.x,b.y,b.w,{lane:tool===0?lane:null,grid,bad});
    hit('mapBoard',b.x,b.y,b.w,b.h,()=>{});
    const y=H-172,r=m.roads[lane];
    const hints=[!r.length?tr('روی زمین بزن تا ورودی دشمن ساخته شود','Tap to place an enemy gate'):r.length===1?tr('نقطهٔ بعدی را بزن. انتهای مسیر دژ است','Tap a second point. The end becomes your keep'):tr('برای پیچ روی مسیر بزن. نقطه‌ها را بکش','Tap a road to bend it. Drag nodes to move.'),tr('برای ساخت جای برج بزن یا آن را بکش','Tap to add sites. Drag to move them.'),tr('یک تزئین انتخاب کن و روی زمین بزن','Choose a decoration and tap the board')];
    const instruction=erase?tr('برای پاک کردن روی مورد انتخابی بزن','Tap a selected object to erase it'):tool===0&&r.length<2?hints[0]:issue?explain(issue):hints[tool];
    t(instruction,210,y-14,14,issue?'#ffd193':'#a6ffe0',396);
    if(tool===0){
      m.roads.forEach((_,i)=>c('lane'+i,12+i*51,y,45,42,num(i+1),()=>{lane=i;erase=false},lane===i?'plum':'ink'));
      if(m.roads.length<3)c('addLane',12+m.roads.length*51,y,45,42,'+',()=>{
        if(change(m=>m.roads.push([]))){lane=map().roads.length-1;erase=false}
      },'sea',21);
      const len=r.length>1?Math.round(makePath(r).length):0;
      t(tr('طول ','Len ')+num(len),223,y+22,14,signals[lane],100);
      c('dropLane',286,y,122,42,tr('حذف مسیر','Clear lane'),()=>A.confirm(tr('حذف مسیر؟','Remove lane?'),tr('می‌توانی آن را واگرد کنی','You can undo this change'),removeRoad),'ink',14);
    }else if(tool===1){
      c('autoSites',12,y,247,42,tr('چیدمان خودکار برج‌ها','Auto-place tower sites'),automatic,'sea');
      c('clearSites',267,y,141,42,tr('پاک کردن همه','Clear sites'),()=>change(m=>m.pads=[]));
    }else{
      P.prop(ctx,decor,37,y+21,48);
      c('palette',67,y,152,42,tr('انتخاب تزئین','Choose decor'),()=>section='decor','plum');
      c('propSize',227,y,181,42,tr('اندازه  ·  ','Size  ·  ')+[tr('کوچک','Small'),tr('متوسط','Medium'),tr('بزرگ','Large')][size],()=>size=(size+1)%3);
    }
    const ops=[
      ['undo',tr('واگرد','Undo'),()=>history(undo,redo)],
      ['redo',tr('بازگرد','Redo'),()=>history(redo,undo)],
      ['eraser',tr('پاک‌کن','Erase'),()=>erase=!erase,erase],
      ['grid',tr('شبکه','Snap'),()=>grid=!grid,grid],
      ['flip',tr('قرینه','Mirror'),mirror]
    ];
    ops.forEach(([id,s,fn,v],i)=>c(id,12+i*80,y+53,75,41,s,fn,v?'plum':'ink',14));
    c('world',12,H-62,119,48,tr('تنظیمات','World'),()=>section='world','plum');
    c('waves',138,H-62,120,48,tr('موج‌ها','Waves')+'  '+num(m.waves.length),()=>section='waves','plum');
    c('testMap',265,H-62,143,48,tr('تست نقشه','Test map'),()=>A.play(false),'sun',17);
  }
  function palette(){
    J.base(tr('ساختمان و تزئین','Scenery'),back);
    t(tr('برای انتخاب یک مورد را لمس کن','Tap an item to select it'),210,80,16,aqua);
    const h=Math.min(123,(H-137)/6);
    for(let i=0;i<21;i++){
      const x=12+i%4*100,y=105+Math.floor(i/4)*h,r=Math.min(91,h-7);
      rect(x,y,94,h-6,14,i===decor?'#2e686b':'#243259',i===decor?gold:'#596b91');
      P.prop(ctx,i,x+47,y+h/2-3,r);
      hit('prop'+i,x,y,94,h-6,()=>{decor=i;erase=false;section=''});
    }
  }
  // All combat numbers are included in the portable file. The same free
  // commander and level are used even on a device with an empty campaign.
  function world(){
    const m=map(),h=Math.min(235,(H-370)*.52),y=69+h;
    J.base(tr('قوانین میدان','Battle rules'),back);
    c('doneWorld',318,12,89,40,tr('ثبت','Done'),back,'sea');
    P.preview(m,17,64,h/1.5);
    const x=31+h/1.5,w=407-x;
    const selectors=[
      ['zone',tr('سرزمین','Realm'),name(Chapters[m.zone]),1,9],
      ['castle',tr('طرح دژ','Keep style'),name(Chapters[m.castle]),1,9],
      ['sky',tr('آب‌وهوا','Weather'),name(K.weather[m.sky]),0,8]
    ];
    selectors.forEach(([key,title,value,min,n],i)=>{
      const v=64+h/3*i,b=v+h/6;
      rect(x,v,w,h/3-4,14,'#23325a','#506290');
      t(title,x+w/2,b-13,13,aqua,w-93);
      t(value,x+w/2,b+9,16,gold,w-93);
      for(const d of [-1,1])button(key+d,d<0?x+3:x+w-45,b-22,42,40,d<0?'‹':'›',()=>change(m=>m[key]=min+(m[key]+d-min+n)%n),'dark');
    });
    const dy=Math.min(99,(H-y-193)/2);
    [['coins',tr('سکهٔ شروع','Starting gold'),100,4000,50,500],['life',tr('جان هر دژ','Life per keep'),1,50,1,5]].forEach(([key,s,min,max,step,big],i)=>{
      const b=y+dy*i;
      t(s,210,b+17,16,white);
      rect(12,b+35,396,47,14,'#101b36','#63719a');
      if(i===0)coin(178,b+59,12);else heart(178,b+59,12);
      t(num(m[key]),226,b+59,20,gold,84);
      [-big,-step,step,big].forEach((d,j)=>c(key+d,[15,84,275,344][j],b+37,61,41,(d>0?'+':'−')+num(Math.abs(d)),()=>change(m=>m[key]=K.cap(m[key]+d,min,max)),'ink',15));
    });
    const v=y+dy*2+17;
    rect(12,v,396,111,18,grad(v,v+111,['#343b6a','#202447']),'#af98db');
    heroArt(m.hero,69,v+55,87,10);
    t(name(Heroes.roster[m.hero][0]),204,v+38,20,gold,164);
    t(tr('سطح ثابت ۱۰','Fixed level 10'),204,v+75,15,aqua,154);
    c('chooseHero',291,v+30,104,49,tr('انتخاب','Select'),()=>section='heroes','plum');
    t(tr('قهرمان و منابع برای همهٔ بازیکنان یکسان است','Everyone gets the same hero and starting resources'),210,v+143,14,aqua,379);
  }
  function selectList(){
    const boss=section==='boss',hero=section==='heroes',m=map(),w=m.waves[wave];
    const all=hero?Heroes.roster:boss?Bosses:Enemies,offset=hero?0:boss?-1:sheet*16;
    J.base(hero?tr('قهرمان میدان','Commander'):boss?tr('فرماندهٔ دشمن','Boss'):tr('انتخاب دشمن','Enemies'),back);
    const h=Math.min(154,(H-181)/4);
    for(let j=0;j<16;j++){
      let k=offset+j;
      if(!hero&&!boss&&k>=5)k++;
      const v=all[k],x=12+j%4*100,y=85+Math.floor(j/4)*h,z=Math.min(h-35,82);
      const active=hero?k===m.hero:boss?w[0]===k:w[3][squad]?.[0]===k;
      rect(x,y,94,h-8,14,active?'#285564':grad(y,y+h,['#333867','#172242']),active?gold:'#556291',active?2:1);
      if(hero)heroArt(k,x+47,y+h*.39,z,10);
      else if(v)sprite(v.icon??k+6,x+47,y+h*.39,z);
      else path([[x+30,y+h*.39],[x+64,y+h*.39]],gold,4);
      t(v?name(hero?v[0]:v.name):tr('بدون باس','None'),x+47,y+h-27,14,active?gold:white,87);
      hit('pick'+k,x,y,94,h-8,()=>{
        if(boss&&k>=0&&w[0]<0&&K.count(w)>=80)return A.flash(tr('موج پر است','Wave is full'));
        change(m=>{
          if(hero)m.hero=k;
          else if(boss)m.waves[wave][0]=k;
          else m.waves[wave][3][squad][0]=k;
        });
        back();
      });
    }
    const y=85+h*4;
    if(!hero&&!boss){
      button('prevUnits',12,y+15,68,45,'‹',()=>sheet=(sheet+4)%5,'dark');
      button('nextUnits',340,y+15,68,45,'›',()=>sheet=(sheet+1)%5,'dark');
      t(num(sheet+1)+' / '+num(5),210,y+25,17,gold);
      t(tr('۸۰ دشمن در پنج صفحه','80 enemies across five pages'),210,y+55,14,aqua,243);
    }else t(hero?tr('هر ۱۶ قهرمان آزادند','All 16 commanders unlocked'):tr('باس پس از آخرین گروه وارد می‌شود','The boss arrives after the last squad'),210,y+38,15,aqua);
  }
  function setWave(n){
    wave=(n+map().waves.length)%map().waves.length;
  }
  function addWave(duplicate){
    if(map().waves.length===30)return A.flash(tr('حداکثر ۳۰ موج','Maximum 30 waves'));
    if(change(m=>m.waves.splice(wave+1,0,duplicate?K.copy(m.waves[wave]):K.wave(wave+1))))wave++;
  }
  function reorder(d){
    if(wave+d<0||wave+d>=map().waves.length)return;
    if(change(m=>m.waves.splice(wave+d,0,...m.waves.splice(wave,1))))wave+=d;
  }
  function waves(){
    const m=map(),n=m.waves.length,row=m.waves[wave],a=row[3],total=K.count(row);
    J.base(tr('طراحی موج‌ها','Wave editor'),back);
    c('doneWaves',318,12,89,40,tr('ثبت','Done'),back,'sea');
    const gap=Math.min(18,(H-676)/12);
    button('prevWave',12,65,55,42,'‹',()=>setWave(wave-1),'blue');
    button('nextWave',353,65,55,42,'›',()=>setWave(wave+1),'blue');
    t(tr('موج ','Wave ')+num(wave+1)+' / '+num(n)+'    •    '+num(total)+tr(' دشمن',' units'),210,86,18,gold,268);
    const y=116+gap;
    c('addWave',12,y,126,41,tr('موج تازه','Add wave'),()=>addWave(false),'sea',15);
    c('dupWave',145,y,126,41,tr('تکرار موج','Duplicate'),()=>addWave(true),'plum',15);
    c('delWave',278,y,130,41,tr('حذف موج','Delete wave'),()=>{
      if(n===1)return A.flash(tr('یک موج لازم است','Keep one wave'));
      A.confirm(tr('حذف موج؟','Delete wave?'),tr('موج ','Wave ')+num(wave+1),()=>{
        change(m=>m.waves.splice(wave,1));setWave(Math.min(wave,map().waves.length-1));
      });
    },'ink',15);
    const r=y+52+gap;
    c('prior',12,r,84,41,tr('جلوتر','Earlier'),()=>reorder(-1),'ink',14);
    c('later',101,r,84,41,tr('عقب‌تر','Later'),()=>reorder(1),'ink',14);
    c('route',193,r,215,41,row[2]?tr('مسیر ','Lane ')+num(row[2]):tr('همهٔ مسیرها به نوبت','All lanes in turn'),()=>change(m=>m.waves[wave][2]=(row[2]+1)%(m.roads.length+1)),'plum',15);
    const p=r+53+gap;
    c('slower',12,p,48,42,'−',()=>change(m=>m.waves[wave][1]=Math.max(50,row[1]-10)));
    t(tr('سرعت ورود  ','Spawn rate  ')+num(row[1])+'%',210,p+21,16,white,274);
    c('faster',360,p,48,42,'+',()=>change(m=>m.waves[wave][1]=Math.min(200,row[1]+10)));
    const b=p+54+gap;
    rect(12,b,396,61,15,'#36284b','#b996e6');
    if(row[0]>=0)sprite(Bosses[row[0]].icon,53,b+30,60);else J.icon(8,53,b+30,48);
    t(row[0]<0?tr('بدون باس','No boss'):name(Bosses[row[0]].name),190,b+31,17,gold,196);
    c('boss',299,b+8,100,43,tr('باس','Boss'),()=>section='boss','plum');
    const g=b+72+gap,h=Math.min(76,(H-g-69)/6);
    for(const [i,[k,q]] of a.entries()){
      const top=g+i*h,center=top+(h-4)/2;
      rect(12,top,396,h-4,12,'#222e52','#485987');
      sprite(Enemies[k].icon??k+6,39,center,Math.min(h-3,56));
      t(name(Enemies[k].name),116,center,14,white,95);
      hit('unit'+i,12,top,153,h-4,()=>{squad=i;sheet=Math.floor((k>5?k-1:k)/16);section='enemies'});
      t(num(q),232,center,17,gold,35);
      const act=(id,x,txt,fn)=>c(id+i,x,center-19,40,37,txt,fn,'ink',17);
      act('minus',169,'−',()=>change(m=>m.waves[wave][3][i][1]=Math.max(1,q-1)));
      act('plus',254,'+',()=>{
        if(q===20||total===80)return A.flash(tr('سقف گروه ۲۰ و سقف موج ۸۰ است','Limit of 20 per squad and 80 per wave'));
        change(m=>m.waves[wave][3][i][1]++);
      });
      if(a.length>1){
        act('up',305,'↑',()=>change(m=>{
          const v=m.waves[wave][3];v.splice(i?i-1:v.length-1,0,...v.splice(i,1));
        }));
        act('drop',359,'×',()=>change(m=>m.waves[wave][3].splice(i,1)));
      }
    }
    if(a.length<6&&total<80)c('addSquad',12,g+a.length*h,396,43,tr('افزودن گروه دشمن','Add enemy squad'),()=>change(m=>m.waves[wave][3].push([1,Math.min(4,80-total)])),'sea',16);
    t(tr('برای تغییر نوع دشمن، تصویرش را لمس کن','Tap a portrait to change the unit type'),210,Math.min(H-29,g+(a.length+(a.length<6?1:0))*h+28),14,aqua,380);
  }

  function draw(){
    if(section==='decor')return palette();
    if(section==='world')return world();
    if(section==='waves')return waves();
    if(section)return selectList();
    board();
  }
  return {reset,draw,back,change,touch,explain};
})();
