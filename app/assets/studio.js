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
    J.base(m.title,A.back);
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
  // Encounter and world panels
  function draw(){
    if(section==='decor')return palette();
    board();
  }
  return {reset,draw,back,change,touch,explain};
})();
