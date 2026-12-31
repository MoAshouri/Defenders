'use strict';
// Local play is opt-in. No discovery or network traffic on the main menu.
const Local=(()=>{
  const K=MapKit,B=MapBook,J=Jewel,{text:t,cta:c}=J;
  const blue='#87deff',red='#ffac93',mint='#8cfbd1';
  let link=null,view='home',room=null,rooms=[],address=[],which=0,pin='',port=0,qr='',query='',pageNo=0,tab=0;
  let message='',until=0,ask=false,history=[],gamer='',last=0,tip='',tipTime=0;
  let presets=[],savedMaps=[],seenKey=null,scene=null,loadError=false;
  const get=(k,d)=>{try{return JSON.parse(localStorage.getItem('defenders.lan.'+k))??d}catch(_){return d}};
  function saveLocal(k,v){
    try{localStorage.setItem('defenders.lan.'+k,JSON.stringify(v));return true}catch(_){return false}
  }
  const notify=(s,n=3)=>{message=s;until=time+n;pacing.dirty=true};
  const warn=(s)=>{tip=s;tipTime=time+3};
  function go(k){view=k;ask=false;until=0;cancelTouch();buttons.length=0}
  function entry(y){
    rect(7,y,144,44,15,grad(y,y+44,['#9362e4','#5439a0','#2b2767']),'#edc5ff',1.6);
    rect(10,y+3,138,38,12,'','#faedff4d');
    for(const d of [-1,1]){
      const x=29+7*d;
      ellipse(x,y+16,5,5,d===1?gold:blue);
      rect(x-6,y+23,12,10,4,d===1?gold:blue);
    }
    label(tr('بازی دونفره','Local play'),94,y+22,16,white,97);
    hit('nearby',7,y,144,46,open);
  }
  function open(){
    page='local';go('home');overlay='';
    gamer=K.tidy(get('name',''),15)||tr('فرمانده','Commander');
    history=get('results',[]);if(!Array.isArray(history))history=[];
    presets=K.titles.map((_,i)=>K.template(i,makePath,prefs.fa));
  }
  function reset(){
    if(Postcard.ready())Postcard.close();
    workshopClose();

    if(link)link.close();else NearbyProvider.leave();
    link=null;beacon=null;room=null;pin='';qr='';address=[];rooms=[];which=0;seenKey=null;
    overlay='';giftView=null;state=battle=null;boardCache=null;fx.length=0;clearChoice();
    page='local';go('home');
  }
  function workshopClose(){if(Workshop.inForm())Workshop.closeForm()}
  function fail(reason){
    reset();notify(({
      wifi:tr('وای‌فای یا نقطهٔ اتصال گوشی را روشن کن','Turn on Wi-Fi or a personal hotspot'),
      address:tr('آدرس محلی یا درگاه معتبر نیست','Check the private IP and port'),
      connect:tr('اتاق پیدا نشد. شبکه و آدرس را بررسی کن','Check the address and use the same network'),
      busy:tr('اتاق قبلاً پر شده است','Room already full'),
      badpin:tr('رمز اتاق درست نیست','Incorrect room PIN'),
      expired:tr('مهلت اتصال دوباره تمام شد','Reconnect window expired'),
      bye:tr('هم‌بازی از اتاق خارج شد','The other player left'),
      sync:tr('هماهنگی از دست رفت. دوباره اتاق بساز','Out of sync. Create a new room.'),
      listen:tr('ساخت اتاق ممکن نشد','Could not open a room')
    })[reason]||tr('ارتباط محلی در دسترس نیست','Local network unavailable'),5);
  }
  function makeRoom(me){
    const h=get('hero',prefs.active);
    room=new Party(me,gamer,Duo.int(h,0,15)?h:0,
      a=>link.send(a),notice,eventFx);
    link=new RoomLink(NearbyProvider,room);
    quiet=get('quiet',false)===true;
    if(!me)room.spec.key=K.pack(presets[0],makePath);
    last=time;
  }
  function host(){
    if(!NearbyProvider.available())return fail('listen');
    makeRoom(0);go('connecting');NearbyProvider.host();
  }
  function browse(){
    rooms=[];loadError=false;go('search');NearbyProvider.discover();
  }
  function digits(s){return s.trim().replace(/[۰-۹٠-٩]/g,d=>d.charCodeAt(0)%16).replace(/[٫،]/g,'.')}
  function validIP(ip){
    if(!/^[0-9]{1,3}(\.[0-9]{1,3}){3}$/.test(ip))return false;
    const a=ip.split('.').map(Number);
    return a.every(n=>n<256)&&a[3]>0&&a[3]<255&&(a[0]===10||a[0]===172&&a[1]>=16&&a[1]<=31||a[0]===192&&a[1]===168);
  }
  function join(ip,p,k){
    if(!validIP(ip)||!Duo.int(+p,1024,65535)||!/^\d{6}$/.test(k))
      return tr('آدرس، درگاه و رمز شش‌رقمی را بررسی کن','Check IP, port and six-digit PIN');
    if(!NearbyProvider.available())return tr('نسخهٔ اندروید لازم است','Use the Android app');
    query=ip+':'+p;makeRoom(1);go('connecting');NearbyProvider.join(ip,+p,k);
  }
  function manual(at=''){
    const [ip='',p='']=at.split(':');
    Workshop.fields(tr('ورود به اتاق','Join a room'),[['IP',ip,15],[tr('درگاه','Port'),p,5],[tr('رمز شش‌رقمی','Six-digit PIN'),'',6]],tr('اتصال','Connect'),(ip,p,k)=>join(...[ip,p,k].map(digits)));
    document.querySelectorAll('#mapform input').forEach((el,i)=>{el.dir='ltr';el.inputMode=i?'numeric':'decimal';if(i===2&&at)el.focus()});
  }
  function showCode(){
    qr=NearbyProvider.qr('DF39/'+address[which]+'/'+port+'/'+pin);
  }
  function on(key,value){
    try{
      if(key==='error'){
        if(value==='camera'){notify(tr('دوربین در دسترس نیست. دستی وارد شو','Camera unavailable. Use manual entry.'));return}
        if(room)fail(value);
        return;
      }
      if(view==='search'&&page==='local'){
        if(key==='browseError')loadError=true;
        if(key==='found'&&!rooms.includes(value)&&rooms.length<12)rooms.push(value);
        if(key==='lost')rooms=rooms.filter(x=>!value.endsWith('-'+x.split(':')[1]));
        if(key==='scan'){
          if(!/^DF39\/[.\d]+\/\d{4,5}\/\d{6}$/.test(value))return;
          const err=join(...value.split('/').slice(1));if(err)notify(err);
        }
      }
      if(!room)return;
      switch(key){
        case 'host':{
          const [p,k,ips]=value.split('/');port=+p;pin=k;address=ips.split(',').filter(validIP);which=0;
          if(!address.length)return fail('wifi');
          showCode();go('invite');break;
        }
        case 'up':link.event(key);last=time;break;
        case 'left':if(!room.finished)fail('bye');else link.event(key);break;
        case 'down':link.event(key);last=time;break;
        case 'data':link.event(key,value);break;
      }
      pacing.dirty=true;
    }catch(_){fail('sync')}
  }
  function notice(kind,p,op){
    if(kind==='signal'){
      if(quiet&&p!==room.me)return;
      const [id,x,y]=op;
      if(id<2)beacon={id,x,y,side:p,end:time+3.5};
      warn((p===room.me?tr('تو','You'):room.spec.names[p])+'  ·  '+name(sayings[id]));
      if(p!==room.me)Sound.play('tap');return;
    }
    if(kind==='lobby'){
      beacon=null;
      workshopClose();overlay='';state=battle=null;boardCache=null;fx.length=0;clearChoice();
      page='local';go('lobby');return;
    }
    if(kind==='bye')return fail('bye');
    if(kind==='begin'){
      workshopClose();ask=false;tipTime=0;
      const b=room.sync.game.field(room.me);
      start(b.data.level,b.data,0,false,null,null,b);
      return;
    }
    if(kind==='denied')return warn(tr('این حرکت در حال حاضر ممکن نیست','Action unavailable right now'));
    if(kind==='action'){
      if(p!==room.me){
        const text={give:tr('هم‌تیمی ۵۰ سکه فرستاد','Ally sent 50 gold'),repair:tr('هم‌تیمی دژ را تعمیر کرد','Your ally repaired your keep'),raid:tr('حریف نیروی کمکی فرستاد','Incoming enemy reinforcements')};
        if(text[op[0]])warn(text[op[0]]);
      }
      if(op[0]==='sell'&&op[1]===slot&&(!room.spec.mode||p===room.me)){clearChoice();overlay=''}
      if(op[0]==='gift'&&(!room.spec.mode||p===room.me))giftView=null;
    }
    if(kind==='result'){
      clearChoice();cancelTouch();overlay='';giftView=null;ask=false;
      history.unshift({...p,me:room.me,date:Date.now()});history=history.slice(0,32);
      if(!saveLocal('results',history))warn(tr('نتیجه ذخیره نشد','Could not save match'));
    }
  }
  function tick(dt){
    if(!room)return;
    try{
      if(!room.finished&&!room.connected&&view!=='invite'&&(time-last>90||view==='connecting'&&time-last>12))return fail('expired');
      room.tick(dt);
    }catch(_){fail('sync')}
  }
  function back(){
    if(Workshop.inForm())return Workshop.closeForm();
    if(ask){ask=false;return}
    if(page==='battle'){
      if(overlay){overlay='';return}
      if(giftView){giftView=null;return}
      if(slot>=0||card>=0||aim){clearChoice();return}
      if(room.finished||!room.connected){ask=true;return}
      room.hold(!room.paused[room.me]);return;
    }
    if(view==='home'){page='home';return}
    if(view==='lobby'){ask=true;return}
    if(view==='heroes'||view==='maps')return go('lobby');
    reset();
  }
  function banner(y,h){
    ctx.save();rounded(12,y,396,h,18);ctx.clip();backdrop(images.alliance,12,y,396,h);
    rect(12,y,396,h,0,grad(y,y+h,['#0c0d2800','#11154300','#03092388']));
    ctx.restore();rect(12,y,396,h,18,'','#ffd685bf',1.5);
  }
  function home(){
    J.base(tr('نبرد دونفره','Local battles'),back);
    c('how',326,12,81,40,tr('راهنما','Help'),()=>go('help'),'ink',14);
    const h=Math.min(177,H*.211);banner(62,h);
    const y=67+h,dy=Math.min(108,(H-y-184)/3);
    t(tr('دو گوشی، یک شبکه','Two phones, one network'),210,y+23,21,gold,376);
    t(tr('به یک وای‌فای یا هات‌اسپات وصل شوید','Use the same Wi-Fi or personal hotspot'),210,y+53,15,aqua,375);
    rect(12,y+81,396,64,15,'#1f2d52','#496293');
    heroArt(get('hero',prefs.active),370,y+112,54,10);
    t(gamer,227,y+113,18,white,194);
    c('alias',22,y+90,101,43,tr('تغییر نام','Nickname'),()=>{
      Workshop.fields(tr('نام در شبکهٔ محلی','Local nickname'),[[tr('نام مستعار','Nickname'),gamer,30]],tr('ثبت','Save'),v=>{
        v=K.tidy(v,15);if(!v)return tr('نام را وارد کن','Enter a nickname');
        gamer=v;saveLocal('name',gamer);
      });
    },'ink',14);
    [[host,tr('ساخت اتاق','Host a room'),tr('نقشه و نوع بازی را انتخاب کن','Choose a map and rules'),'sun'],
     [browse,tr('پیوستن به دوست','Join a friend'),tr('جست‌وجوی اتاق، اسکن یا ورود دستی','Find a room, scan a QR code or enter an IP'),'sea'],
     [()=>{pageNo=0;go('history')},tr('تاریخچهٔ نبردها','Battle history'),tr('آخرین ۳۲ نتیجه روی این گوشی','Last 32 results on this device'),'plum']].forEach(([fn,title,desc,tone],i)=>{
       const v=y+171+i*dy;
       c(['hostRoom','findRoom','history'][i],21,v,378,51,title,fn,tone,19);
       t(desc,210,v+72,14,aqua,373);
     });
  }
  function help(){
    J.base(tr('راهنمای بازی','How to play'),back);
    const items=[
      [tr('۱. اتصال','1. Connect'),tr('هر دو گوشی را به یک شبکه وصل کنید. یکی اتاق بسازد.','Use the same Wi-Fi or hotspot. One player hosts.'),tr('دوستت کد را اسکن کند یا آدرس، درگاه و رمز را بزند.','Scan the QR or enter the IP, port and PIN.')],
      [tr('۲. شروع','2. Ready up'),tr('هر نفر یک قهرمان سطح ۱۰ انتخاب می‌کند.','Choose your own level-10 hero.'),tr('برای شروع هر موج هر دو باید آماده باشید.','Both players must signal ready for each wave.')],
      [tr('۳. یک دژ','3. Shared keep'),tr('سکه، موج و جادوها مشترک‌اند. هر دو می‌توانید بسازید.','Share gold, waves and spells. Both can build.'),tr('فقط سازندهٔ برج می‌تواند آن را بفروشد.','Only the builder can sell a tower.')],
      [tr('۴. دو جبهه','4. Twin defence'),tr('هر بازیکن از دژ خودش دفاع می‌کند.','Each player defends a separate keep.'),tr('به دوستت سکه بده یا دژش را تعمیر کن.','Send gold or repair your ally’s keep.')],
      [tr('۵. رویارویی','5. Versus'),tr('پیش از ورود آخرین دشمن برای حریف نیرو بفرست.','Send troops before the final enemy enters.'),tr('جان بیشتر و سپس پایان سریع‌تر برنده است.','Most life wins. Faster finish breaks ties.')],
      [tr('۶. قطع ارتباط','6. Reconnect'),tr('بازی متوقف می‌شود. به همان شبکه برگردید.','The battle freezes. Rejoin the same network.'),tr('اتاق را باز نگه دارید. مهلت بازگشت ۹۰ ثانیه است.','Keep the room open. Reconnect within 90 seconds.')]
    ];
    const h=Math.min(137,(H-75)/6);
    items.forEach(([s,a,b],i)=>{
      const y=65+i*h;
      rect(12,y,396,h-7,15,'#202e50','#4a5981');
      t(s,210,y+h*.19,17,i%2?blue:gold);
      t(a,210,y+h*.5,14,white,375);t(b,210,y+h*.74,14,white,375);
    });
  }
  function invite(){
    J.base(tr('دعوت به اتاق','Invite a friend'),back);
    const size=Math.min(293,Math.floor((H-406)/2)*2);
    t(tr('با گوشی دوم اسکن کن','Scan on the second phone'),210,88,19,white);
    const n=Math.sqrt(qr.length),x=210-size/2,y=117;
    rect(x-5,y-5,size+10,size+10,14,white,gold,2);ctx.fillStyle='#fff';ctx.fillRect(x,y,size,size);
    ctx.fillStyle='#091332';
    for(let i=0;i<qr.length;i++)if(qr[i]==='1'){
      const u=i%n,v=Math.floor(i/n);
      ctx.fillRect(x+Math.floor(u*size/n),y+Math.floor(v*size/n),Math.ceil(size/n)+.5,Math.ceil(size/n)+.5);
    }
    const b=y+size+27;
    rect(12,b,396,116,16,'#202d50','#7f86a0');
    t(tr('آدرس میزبان و درگاه','Host IP and port'),210,b+21,14,aqua);
    t('\u200e'+address[which]+':'+port,210,b+52,22,white,366);
    t(tr('رمز اتاق  ','Room PIN  ')+pin,210,b+89,22,gold);
    if(address.length>1)c('ip',97,b+128,226,42,tr('آدرس دیگر','Next address'),()=>{which=(which+1)%address.length;showCode()});
    t(tr('در انتظار هم‌بازی','Waiting for a friend'),210,b+200,17,mint);
    t(tr('رمز را فقط به دوستت بده','Only share the PIN with your friend'),210,b+233,14,aqua);
  }
  function search(){
    J.base(tr('پیوستن به دوست','Join a friend'),back);
    const h=Math.min(144,H*.18);banner(64,h);
    const y=h+78;
    c('scan',12,y,194,48,tr('اسکن QR','Scan QR'),()=>NearbyProvider.scan(prefs.fa),'sea');
    c('manual',214,y,194,48,tr('ورود دستی','Enter IP'),()=>manual(),'plum');
    t(tr('اتاق‌های نزدیک','Nearby rooms'),212,y+95,19,gold);
    c('refresh',16,y+72,95,42,tr('تازه‌سازی','Refresh'),browse,'ink',14);
    if(!rooms.length){
      J.icon(13,210,y+209,105);
      t(loadError?tr('جست‌وجو در دسترس نیست','Discovery unavailable'):tr('در جست‌وجوی اتاق محلی','Looking for nearby rooms…'),210,y+293,18,white,369);
      t(tr('اگر اتاق دیده نشد، از اسکن یا ورود دستی استفاده کن','If the room is hidden, use QR or an IP address'),210,y+332,14,aqua,375);
    }
    rooms.slice(0,Math.min(7,Math.floor((H-y-115)/73))).forEach((a,i)=>{
      const v=y+123+73*i;
      rect(12,v,396,65,14,'#233055','#5480a1');
      t('Defenders-'+a.split(':')[1],144,v+21,16,gold,231);t(a,144,v+45,14,aqua,229);
      c('room'+i,280,v+10,117,43,tr('ورود','Join'),()=>manual(a),'sea');
    });
  }
  const chosen=()=>{
    if(room.spec.key!==seenKey){seenKey=room.spec.key;scene=Duo.board(seenKey)}
    return scene;
  };
  function terrainKey(){
    if(!room||view!=='lobby')return '';
    const b=chosen();return b.map?K.terrainKeys[b.map.zone]:b.realm.art;
  }
  function showMaps(){
    savedMaps=[...B.list(false),...B.list(true)].map(a=>a.map).filter(m=>!K.validate(m,makePath));
    tab=0;pageNo=0;go('maps');
  }
  function selectMap(key){
    const b=Duo.board(key);
    if(room.spec.mode<2&&b.realm.keeps.length!==1)return notify(tr('برای همکاری یک نقشهٔ تک‌دژ انتخاب کن','Choose a single-keep map for co-op'));
    room.set('key',key);go('lobby');
  }
  function pager(count){
    if(pageNo>0)button('left',12,H-60,64,44,'‹',()=>pageNo--,'dark');
    if(pageNo+1<count)button('right',344,H-60,64,44,'›',()=>pageNo++,'dark');
    if(count)t(num(pageNo+1)+' / '+num(count),210,H-39,15,aqua,210);
  }
  function maps(){
    J.base(tr('انتخاب میدان','Choose a map'),back);
    [tr('الگوها','Templates'),tr('داستانی','Campaign'),tr('نقشه‌هایم','My maps')].forEach((s,i)=>{
      c('list'+i,12+134*(prefs.fa?2-i:i),64,127,42,s,()=>{tab=i;pageNo=0},i===tab?'sea':'ink',15);
    });
    if(tab===1){
      const dy=Math.min(157,(H-203)/5);
      Realms.slice(pageNo*10,pageNo*10+10).forEach((r,i)=>{
        const x=12+i%2*201,y=131+Math.floor(i/2)*dy,k=pageNo*10+i;
        rect(x,y,195,dy-8,14,grad(y,y+dy,['#2a3861','#182142']),Chapters[r.chapter][3]);
        t(num(k+1)+'  ·  '+name(r.name),x+97,y+dy*.31,16,gold,181);
        t(num(r.waves)+tr(' موج  ·  ',' waves  ·  ')+num(r.keeps.length)+tr(' دژ',' keep(s)'),x+97,y+dy*.65,14,aqua,178);
        hit('stage'+k,x,y,195,dy-8,()=>selectMap(k));
      });
      pager(Math.ceil(Realms.length/10));return;
    }
    const all=tab===0?presets:savedMaps,dy=Math.min(130,(H-196)/6);
    if(!all.length){
      J.icon(11,210,H/2-56,107);
      t(tr('هنوز نقشهٔ قابل بازی نداری','No playable maps yet'),210,H/2+45,19,gold);
      t(tr('در نقشه‌ساز یک نقشه بساز یا از دوستان بگیر','Create or import a map in Map Forge'),210,H/2+79,15,aqua);
    }
    all.slice(pageNo*6,pageNo*6+6).forEach((m,i)=>{
      const y=124+i*dy;
      rect(12,y,396,dy-7,14,'#202d50',Chapters[m.zone][3]+'91');
      MapPaint.preview(m,23,y+5,(dy-17)/1.5);
      t(m.title,234,y+dy*.31,18,gold,288);
      t(name(Chapters[m.zone])+'   ·   '+num(m.waves.length)+tr(' موج',' waves')+'   ·   '+num(K.describe(m).keeps.length)+tr(' دژ',' keep(s)'),234,y+dy*.65,14,aqua,281);
      hit('field'+i,12,y,396,dy-7,()=>selectMap(K.pack(m,makePath)));
    });
    pager(Math.ceil(all.length/6));
  }
  function heroes(){
    J.base(tr('قهرمان من','My hero'),back);
    t(tr('همهٔ قهرمانان در سطح ۱۰ بازی می‌کنند','Both heroes play at level 10'),210,87,16,mint);
    const h=Math.min(168,(H-133)/4);
    Heroes.roster.forEach((r,i)=>{
      const x=12+100*(i%4),y=112+Math.floor(i/4)*h,on=room.hero===i;
      rect(x,y,94,h-8,15,on?'#235763':'#202d50',on?gold:r[1]+'88',on?2:1);
      heroArt(i,x+47,y+h*.39,Math.min(87,h-44),10);
      t(name(r[0]),x+47,y+h-30,15,on?gold:white,86);
      hit('choose'+i,x,y,94,h-8,()=>{room.pick(i);saveLocal('hero',i);go('lobby')});
    });
  }
  function lobby(){
    const m=room.spec,host=!room.me,canEdit=host&&m.round===1,me=room.me,b=chosen(),r=b.realm;
    J.base(tr('اتاق نبرد','Battle room'),back);
    t(room.rtt==null?tr('متصل','Linked'):num(room.rtt)+' ms',362,34,15,mint,88);
    Duo.modes.forEach((v,i)=>{
      const x=12+134*(prefs.fa?2-i:i);
      if(canEdit)c('mode'+i,x,63,127,43,name(v),()=>room.set('mode',i),i===m.mode?'sea':'ink',15);
      else{
        rect(x,63,127,43,14,i===m.mode?'#255e6c':'#182340',i===m.mode?mint:'#4a5f87');
        t(name(v),x+63,85,15,i===m.mode?mint:aqua,116);
      }
    });
    const h=Math.min(180,135+(H-676)*.2);
    rect(12,119,396,h+12,16,'#212e53','#4a6396');
    if(b.map)MapPaint.preview(b.map,20,125,h/1.5);
    else{
      ctx.save();rounded(20,125,h/1.5,h,12);ctx.clip();backdrop(images[r.art],20,125,h/1.5,h);ctx.restore();
    }
    const left=h/1.5+30,x=left+(401-left)/2;
    t(name(r.name),x,125+h*.18,21,gold,390-left);
    t(name(Chapters[r.chapter])+'  ·  '+num(r.waves)+tr(' موج',' waves'),x,125+h*.41,15,aqua,389-left);
    if(canEdit)c('chooseMap',x-94,125+h*.6,188,43,tr('انتخاب نقشه','Change map'),showMaps,'plum');
    else if(!host&&b.map&&!B.locate(b.map))c('saveMap',x-94,125+h*.6,188,43,tr('ذخیره در نقشه‌ساز','Save to Map Forge'),()=>{
      if(!B.create(b.map,true))notify(tr('فضای ذخیره را بررسی کن','Check free storage'));
    });
    else t(!host&&b.map?tr('در کتابخانهٔ تو','In your library'):tr('نقشهٔ میزبان','Host map'),x,125+h*.77,16,mint,382-left);
    const y=135+h,dy=Math.min(197,125+(H-676)*.24);
    const hint=[tr('دو قهرمان، یک خزانه و یک دژ مشترک','Two heroes share one treasury and keep'),tr('هر دو دژ باید زنده بمانند. به دوستت کمک کن','Protect both keeps. Send gold or repairs.'),tr('با اعزام دشمن، دفاع حریف را به چالش بکش','Send reinforcements against your opponent')][m.mode];
    t(hint,210,y+22,15,white,381);
    for(let i=0;i<2;i++){
      const x=12+i*202,v=y+46,color=i?red:blue;
      rect(x,v,194,dy,16,grad(v,v+dy,i?['#592f49','#242043']:['#174e72','#172041']),color+'ad');
      heroArt(m.heroes[i],x+46,v+dy*.45,Math.min(dy*.59,77),10);
      t(m.names[i],x+133,v+dy*.24,16,white,109);
      t(name(Heroes.roster[m.heroes[i]][0]),x+134,v+dy*.47,14,color,105);
      rect(x+10,v+dy-37,174,28,10,'#07152cc4');
      t((i===me?tr('شما','You'):i?tr('مهمان','Guest'):tr('میزبان','Host'))+'  ·  '+(room.ready[i]?tr('آماده','Ready'):tr('منتظر','Waiting')),x+97,v+dy-22,14,room.ready[i]?mint:aqua,164);
    }
    const z=y+dy+60;
    c('chooseHero',12,z,194,46,tr('انتخاب قهرمان','Choose hero'),()=>go('heroes'),'plum',16);
    if(canEdit&&m.mode===2)c('series',214,z,194,46,m.total===3?tr('سری سه بازی','Best of three'):tr('تک‌بازی','Single game'),()=>room.set('total',m.total===3?1:3));
    else{
      rect(214,z,194,46,12,'#1b2748','#436088');
      t(m.total===3?tr('دور ','Round ')+num(m.round)+'    '+num(m.score[0])+' – '+num(m.score[1]):tr('بازی دوستانه','Friendly match'),311,z+23,16,gold,176);
    }
    const both=room.ready.every(Boolean);
    t(both?tr('هر دو آماده‌اید. میزبان نبرد را آغاز می‌کند','Both ready. The host starts the battle.'):tr('با تغییر تنظیمات، دوباره آماده شوید','Ready up again after changing settings'),210,z+76,14,aqua,388);
    c('readyUp',12,z+102,host?194:396,52,room.ready[me]?tr('لغو آمادگی','Not ready'):tr('آماده‌ام','Ready'),()=>room.mark(),room.ready[me]?'ink':'sea',18);
    if(host)c('startPair',214,z+102,194,52,tr('شروع نبرد','Start match'),()=>both?room.launch():notify(tr('هر دو نفر باید آماده باشند','Both players must be ready')),both?'sun':'ink',18);
  }
  function outcome(r){
    if(r.mode!==2)return r.out===0?tr('پیروزی تیمی','Team victory'):tr('شکست تیمی','Team defeat');
    return r.out===2?tr('مساوی','Draw'):r.out===r.me?tr('پیروزی','Victory'):tr('شکست','Defeat');
  }
  function log(){
    J.base(tr('تاریخچهٔ نبرد','Match history'),back);
    if(!history.length){
      J.icon(12,210,H*.4,145);
      t(tr('هنوز نبردی تمام نشده','No finished matches yet'),210,H*.57,19,gold);
      t(tr('نتیجهٔ بازی‌ها روی همین گوشی می‌ماند','Results stay on this device'),210,H*.57+43,15,aqua);
      return;
    }
    const h=Math.min(144,(H-147)/5);
    history.slice(pageNo*5,pageNo*5+5).forEach((r,i)=>{
      const y=70+h*i;
      rect(12,y,396,h-9,16,'#1f2e52','#526d99');
      heroArt(r.teams[r.me].hero,56,y+h*.45,68,10);
      t(outcome(r)+'  ·  '+name(Duo.modes[r.mode]),247,y+h*.2,17,gold,294);
      t(r.teams[1-r.me].name+'   ·   '+name(r.map),247,y+h*.45,15,white,283);
      hit('historyCard'+i,13,y,394,h-9,()=>Postcard.open(r,outcome(r)));
      const d=new Date(r.date);
      t(num([d.getFullYear(),d.getMonth()+1,d.getDate()].join('-'))+'   ·   '+tr('موج ','Wave ')+num(r.teams[r.me].wave)+'   ·   '+num(r.seconds)+tr(' ثانیه',' s'),247,y+h*.72,14,aqua,282);
    });
    t(tr('نتیجه را لمس کن تا کارت بسازی','Tap a result to make a card'),210,H-69,13,aqua,334);
    pager(Math.ceil(history.length/5));
  }
  function leaveDialog(){
    buttons.length=0;rect(0,0,W,H,0,'#03081cd6');
    confirmBox(tr('ترک اتاق؟','Leave the room?'),tr('ارتباط با هم‌بازی قطع می‌شود','This disconnects both players'),reset,()=>ask=false);
  }
  function waiting(){
    buttons.length=0;rect(0,0,W,H,0,'#030819e8');
    const y=H/2-117;
    rect(30,y,360,234,21,'#1d2a50','#a392ca');
    t(tr('اتصال دوباره','Reconnecting'),210,y+43,23,gold);
    t(tr('هر دو به شبکهٔ قبلی برگردید','Return to the same network'),210,y+85,16,aqua,319);
    t(num(Math.max(0,90-Math.floor(time-last)))+tr(' ثانیه',' seconds'),210,y+120,18,white);
    c('exitRoom',90,y+154,240,51,tr('ترک اتاق','Leave room'),()=>ask=true);
  }
  function draw(){
    if(view==='home')home();
    else if(view==='help')help();
    else if(view==='invite')invite();
    else if(view==='search')search();
    else if(view==='history')log();
    else if(view==='connecting'){
      J.base(tr('ارتباط محلی','Local play'),back);
      J.icon(13,210,H/2-90,123);
      t(tr('در حال اتصال…','Connecting…'),210,H/2+10,22,gold);
      if(room?.me)t(query,210,H/2+55,17,aqua);
      c('cancelJoin',82,H/2+95,256,50,tr('انصراف','Cancel'),reset);
    }else if(view==='maps')maps();
    else if(view==='heroes')heroes();
    else lobby();
    if(room&&!room.connected&&!['connecting','invite'].includes(view))waiting();
    if(ask)leaveDialog();
    if(time<until){
      rect(10,63,400,51,13,'#05172cf8',gold);t(message,210,89,15,white,375);
    }
  }
  function act(...op){
    const ok=room.command(op);
    if(!ok)warn(tr('منابع، زمان انتظار یا مالکیت را بررسی کن','Check resources, cooldown or ownership'));
    return ok;
  }
  const mine=()=>room.sync.game.player(room.me);
  function rest(){
    overlay='';clearChoice();room.hold(true);
  }
  function utility(){
    const opp=room.sync.game.field(1-room.me).data;
    button('intel',301,3,58,54,'',()=>{clearChoice();overlay='intel'},'dark');
    heroArt(room.spec.heroes[1-room.me],330,28,44);
    if(!room.connected||opp.hp<5)ellipse(352,10,5,5,'#ff7377');
  }
  // Signals are a transient visual layer, never inputs to the deterministic match.
  const sayings=[
    ['اینجا را پوشش بده','Cover this spot'],['اینجا را می‌گیرم','I have this spot'],
    ['طلا نگه دار','Save your gold'],['طلسم بزن','Cast a spell'],
    ['عالی بود!','Well played!'],['ممنون!','Thank you!']
  ];
  let beacon=null,placing=0,quiet=false;
  function signals(){
    const v=H/2-200,y=v+90;
    rect(0,0,W,H,0,'#030822be');
    rect(18,v,384,400,23,grad(v,v+400,['#303563','#101a39']),'#ddbb76',1.8);
    t(tr('پیام سریع','Quick signals'),210,v+32,21,gold);
    t(tr('هنگام ارسال پیام نبرد ادامه دارد','The battle keeps running'),210,v+65,15,aqua,347);
    for(let i=0;i<6;i++){
      const x=33+182*(prefs.fa?1-i%2:i%2);
      c('call'+i,x,y+Math.floor(i/2)*61,172,49,name(sayings[i]),()=>{
        if(i<2){placing=i;overlay='targetCall'}
        else sendCall(i);
      },i<2?'sea':i<=3?'plum':'ink',15);
    }
    c('muteCall',35,v+282,350,43,quiet?tr('نمایش پیام‌ها','Show incoming signals'):tr('بی‌صدا کردن پیام‌ها','Mute incoming signals'),()=>{
      quiet=!quiet;beacon=null;tipTime=0;saveLocal('quiet',quiet);
    },'ink',15);
    c('backCall',35,v+337,350,45,tr('بازگشت به نبرد','Back to battle'),()=>overlay='','sun',16);
  }
  function sendCall(id,x=0,y=0){
    overlay='';
    if(!room.signal(id,x,y))warn(tr('کمی صبر کن و دوباره بفرست','Wait a moment before signalling again'));
  }
  function target(x,y){
    if(!room||overlay!=='targetCall'||room.blocked||room.finished)return;
    const [u,v]=unproject(x,y);
    const a=Math.round(worldX(u)),b=Math.round(worldY(v));
    if(a<0||b<0||a>1024||b>1536)return warn(tr('داخل نقشه را لمس کن','Tap inside the field'));
    sendCall(placing,a,b);
  }
  function marker(){
    if(!beacon||time>beacon.end||!state?.net)return;
    const {x,y,side,id}=beacon,ink=side?red:blue;
    const r=prefs.calm?19:16+(Math.sin(time*6)+1)*4;
    ctx.save();ctx.translate(X(x),Y(y));
    ellipse(0,0,r,r,'#020c204d',white,3.5);ellipse(0,0,r,r,'',ink,2.3);
    for(let i=0;i<4;i++){path([[0,-r-6],[0,-r+4]],ink,3);ctx.rotate(Math.PI/2)}
    if(id===0)label('!',0,0,24,white,21);
    else path([[-8,0],[-2,6],[9,-7]],white,3);
    ctx.restore();
  }
  function strip(){
    const d=room.sync.game,p=room.me,q=1-p,other=d.field(q).data,y=fieldTop-52;
    rect(0,y,W,51,0,'#0b1430');
    const color=p?blue:red;
    if(room.signals){
      rect(6,y+3,113,44,11,'#1b3657','#65cfde99');
      for(let a=0;a<3;a++)ellipse(19+a*6,y+15,1.8,1.8,mint);
      hit('signals',5,y+2,116,47,()=>{clearChoice();overlay='calls'});
    }
    t(room.spec.names[q],room.signals?77:64,y+15,14,color,room.signals?78:112);
    const tag=d.ready[q]?tr('آماده','Ready'):other.phase==='fight'?tr('در نبرد','Fighting'):other.phase==='won'?tr('پیروز','Won'):tr('در انتظار','Waiting');
    t(tag,64,y+36,13,d.ready[q]?mint:white,112);
    if(d.mode===0){
      const a=d.player(q),both=state.hero.life>0&&state.ally.life>0&&state.hero.energy>=60&&state.ally.energy>=60;
      t(name(Heroes.roster[a.id][0]),180,y+14,13,gold,107);
      J.meter(132,y+30,97,Math.min(1,(a.energy||0)/100),color);
      c('link',246,y+3,163,40,tr('پیوند  ','Link  ')+num(Math.floor(Math.min(60,a.energy,mine().energy)))+' / '+num(60),()=>act('link'),both?'plum':'ink',15);
    }else{
      heart(139,y+23,10);t(num(other.hp),166,y+24,16,white,37);
      coin(196,y+23,9);t(num(other.gold),230,y+24,15,gold,48);
      if(d.mode===1)c('support',266,y+3,143,40,tr('پشتیبانی','Support'),()=>overlay='intel','sea',15);
      else{
        const cd=Math.max(0,Math.ceil((d.cd[p]-d.t)/60));
        c('reinforce',266,y+3,143,40,cd?num(cd)+tr(' ثانیه',' sec'):tr('اعزام دشمن','Send troops'),()=>overlay='intel','plum',15);
      }
    }
  }
  function waveButton(sy){
    const on=room.sync.game.ready[room.me];
    button('go',216,sy,195,54,on?tr('لغو آمادگی','Cancel ready'):tr('آمادهٔ موج ','Ready  ')+num(state.wave+1),()=>act('go'),on?'blue':'green',16);
  }
  function intel(){
    const m=room.sync.game,p=room.me,q=1-p,b=m.field(q),s=b.data,y=H/2-249;
    buttons.length=0;
    rect(0,0,W,H,0,'#03081dce');
    rect(17,y,386,498,21,grad(y,y+498,['#26365d','#121632']),q?red:blue);
    t(name(Duo.modes[m.mode]),210,y+33,23,gold);
    heroArt(m.player(q).id,69,y+105,78,10);
    t(room.spec.names[q],244,y+80,19,white,236);
    t(tr('موج ','Wave ')+num(s.wave)+'    ·    '+num(s.hp)+tr(' جان',' HP')+'    ·    '+num(s.gold)+tr(' سکه',' gold'),244,y+118,15,aqua,251);
    t(tr('برج‌ها  ','Towers  ')+num(s.towers.filter(Boolean).length)+'    ·    '+tr('شکار  ','Kills  ')+num(s.kills)+'    ·    '+(room.rtt==null?'…':num(room.rtt)+' ms'),210,y+164,15,white,322);
    if(m.mode===0){
      t(tr('خزانه و جادوها مشترک‌اند','Gold and spells are shared'),210,y+232,19,mint);
      t(tr('هر نفر فقط قهرمان خود را هدایت می‌کند','Each player commands their own hero'),210,y+278,15,aqua,336);
      t(tr('وقتی هر دو قهرمان فعال‌اند و ۶۰ انرژی دارند','Deploy both heroes with 60 energy each'),210,y+328,15,white,335);
      t(tr('از دکمهٔ پیوند برای حملهٔ مشترک استفاده کن','Then tap Link to combine their attacks'),210,y+361,15,gold,330);
    }else if(m.mode===1){
      t(tr('هزینه از خزانهٔ تو کم می‌شود','Costs come from your treasury'),210,y+222,15,aqua);
      c('give',48,y+258,324,56,tr('انتقال ۵۰ سکه','Send 50 gold'),()=>{act('give');overlay=''},'sea',17);
      c('repair',48,y+333,324,56,tr('ترمیم ۳ جان با ۹۰ سکه','Repair 3 life for 90 gold'),()=>{act('repair');overlay=''},'sun',17);
    }else{
      const left=Math.max(0,Math.ceil((m.cd[p]-m.t)/60)),live=state.phase==='fight'&&s.phase==='fight'&&s.sent<s.queue.length;
      t(!live?tr('در زمان ورود موج حریف اعزام کن','Send while enemies are entering'):left?num(left)+tr(' ثانیه تا اعزام',' seconds to send'):tr('اعزام باقی‌مانده  ','Sends left  ')+num(3-m.used[p]),210,y+196,15,aqua,348);
      Duo.raids.forEach(([type,n,cost],i)=>{
        const v=y+222+i*65;
        const ok=live&&!left&&m.used[p]<3&&state.gold>=cost;
        rect(39,v,342,57,13,'#1e274c','#484f78');
        sprite(Enemies[type].icon??type+6,73,v+28,51);
        t(name(Enemies[type].name)+'  × '+num(n),173,v+28,15,white,138);
        c('raid'+i,257,v+6,116,42,num(cost)+tr(' سکه',' gold'),()=>{
          if(ok){act('raid',i);overlay=''}else warn(tr('شرایط اعزام فراهم نیست','Cannot send yet'));
        },ok?'plum':'ink');
      });
    }
    c('closeIntel',60,y+428,300,47,tr('بازگشت به نبرد','Return to battle'),()=>overlay='');
  }
  function result(){
    const r=room.finished,y=H/2-261,me=room.me;
    const won=r.out===(r.mode===2?me:0);
    buttons.length=0;rect(0,0,W,H,0,'#020819df');
    rect(22,y,376,522,24,grad(y,y+522,['#3c3865','#101a3a']),won?gold:blue,2);
    J.icon(won?12:13,210,y+54,89);
    t(outcome({...r,me}),210,y+121,25,won?gold:aqua);
    t(name(r.map)+'   ·   '+num(r.seconds)+tr(' ثانیه',' sec'),210,y+158,16,white,338);
    for(const [i,a] of r.teams.entries()){
      const x=37+i*176,color=i?red:blue;
      rect(x,y+186,170,132,16,'#101d3c',color+'a1');
      heroArt(a.hero,x+39,y+226,62);
      t(a.name,x+114,y+216,15,color,96);
      t(num(a.hp)+tr(' جان',' life'),x+116,y+247,15,white,95);
      t(tr('شکار ','Kills ')+num(a.kills)+'   ·   '+tr('موج ','Wave ')+num(a.wave),x+85,y+293,14,aqua,157);
    }
    let line=tr('رکورد محلی','Local result');
    if(r.total===3){
      const label=r.finished?(r.score[0]===r.score[1]?tr('سری مساوی','Series tied'):tr('برندهٔ سری ','Series winner ')+r.teams[+(r.score[1]>r.score[0])].name):tr('دور ','Round ')+num(r.round);
      line=label+'    ·    '+num(r.score[0])+' – '+num(r.score[1]);
    }
    if(room.rematch[1-me]&&!room.rematch[me])line=tr('هم‌بازی خواهان ادامه است','Your friend wants another round');
    t(line,210,y+348,17,gold,342);
    c('rematch',45,y+379,330,53,!room.online?tr('هم‌بازی از اتاق خارج شد','Partner disconnected'):room.rematch[me]?tr('در انتظار هم‌بازی','Waiting for partner'):r.finished?tr('بازی دوباره','Rematch'):tr('دور بعد','Next round'),()=>room.again(),'sea',18);
    c('quitPair',45,y+450,153,47,tr('خروج از اتاق','Leave room'),reset);
    c('postcard',207,y+450,168,47,tr('کارت نبرد','Battle card'),()=>{
      const match={...r,me};Postcard.open(match,outcome(match));
    },'plum');
  }
  function modal(){
    if(ask){leaveDialog();return true}
    if(!room.connected&&!room.finished){waiting();return true}
    if(room.finished){result();return true}
    if(room.blocked){
      buttons.length=0;rect(0,0,W,H,0,'#040921dc');
      const y=H/2-147;
      rect(25,y,370,294,23,'#1c2848',gold);
      const paused=room.paused[room.me];
      t(paused?tr('توقف نبرد','Paused'):room.paused[1-room.me]?tr('هم‌بازی مکث کرده','Partner paused'):tr('همگام‌سازی','Synchronizing'),210,y+56,22,gold,327);
      t(tr('زمان نبرد برای هر دو نفر متوقف می‌شود','Battle time stops for both players'),210,y+104,15,aqua,337);
      if(paused)c('resumePair',53,y+145,314,49,tr('ادامهٔ نبرد','Resume'),()=>room.hold(false),'sea');
      c('quitPair',53,y+216,314,48,tr('ترک اتاق','Leave room'),()=>ask=true);
      return true;
    }
    if(overlay==='calls'){buttons.length=0;signals();return true}
    if(overlay==='targetCall'){
      buttons.length=0;hit('markPoint',0,fieldTop,W,ground,()=>{});
      rect(1,dock+3,418,29,2,'#06162a');t(tr('جای نشان را روی نقشه لمس کن','Tap a spot on the map'),210,dock+17,15,gold,380);
      c('cancelPoint',16,dock+41,388,57,tr('لغو نشانه‌گذاری','Cancel signal'),()=>overlay='','ink');return true;
    }
    if(overlay==='intel'){intel();return true}
    if(state.phase==='won'){
      buttons.length=0;rect(30,H/2-75,360,152,20,'#101d3deb',mint);
      t(tr('دژ تو پابرجاست','Your keep stands'),210,H/2-26,21,mint);
      t(tr('منتظر پایان نبرد دوم','Waiting for the other battle'),210,H/2+23,16,white);
      hit('holdPair',361,3,58,54,rest);return true;
    }
    return false;
  }
  function toast(){
    if(time<tipTime){
      rect(12,fieldTop+4,396,44,13,'#091731ed',gold);t(tip,210,fieldTop+26,15,white,373);
    }
  }

  return {marker,target,mine,act,rest,strip,modal,waveButton,utility,toast,entry,draw,back,on,tick,terrainKey,active:()=>room};
})();
window.onNearby=Local.on;
