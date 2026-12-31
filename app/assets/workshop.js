'use strict';
const Workshop=(()=>{
  const K=MapKit,B=MapBook,P=MapPaint,J=Jewel,t=J.text,c=J.cta;
  let view='library',id=null,tab=0,index=0,inbound=null,pending=null,alert=null,form=null;
  let sharedFrom='detail',msg='',expires=0,issue=null,run=null,templates=[],language;
  const item=()=>B.get(id),map=()=>item()?.map;
  const zone=()=>view==='inbox'?inbound?.zone:view==='library'?0:map()?.zone;
  const flash=s=>{msg=s;expires=time+3;pacing.dirty=true};
  const full=()=>flash(tr('ذخیره نشد. فضای دستگاه را بررسی کن','Not saved. Check free storage.'));
  const confirm=(title,detail,yes)=>{alert={title,detail,yes}};
  function go(next){view=next;alert=null;expires=0;cancelTouch()}
  function open(){
    page='workshop';overlay='';go('library');index=0;
    if(pending){const p=pending;pending=null;receive(...p)}
    else tab=B.list(false).length?0:B.list(true).length?1:2;
  }
  function enter(k,next='detail'){
    if(!k)return full();
    id=k;tab=+item().guest;index=0;go(next);
    Studio.reset();refresh();
  }
  function refresh(){
    issue=K.validate(map(),makePath);run=B.resume(id);
  }
  function writeMap(m){
    if(!B.edit(id,m)){full();return false}
    refresh();return true;
  }
  function back(){
    if(form)return closeForm();
    if(alert){alert=null;return}
    if(view==='library'){page='home';return}
    if(view==='studio')return Studio.back();
    if(view==='share')return go(sharedFrom);
    if(view==='detail'||view==='inbox')go('library');
    else go('detail');
  }
  function closeForm(){form?.remove();form=null;cancelTouch()}
  function fields(title,values,action,submit,code=false,read=false){
    closeForm();
    const el=(tag,parent,txt='')=>{
      const e=document.createElement(tag);e.textContent=txt;parent.appendChild(e);return e;
    };
    form=el('div',document.body);form.id='mapform';form.dir=tr('rtl','ltr');
    const box=el('form',form);
    el('strong',box,title);
    const inputs=values.map(([hint,value,n])=>{
      const a=el(code?'textarea':'input',box);a.placeholder=hint;a.value=value;
      a.setAttribute('aria-label',hint);a.dir=code?'ltr':'auto';a.readOnly=read;a.maxLength=n;
      a.spellcheck=false;return a;
    });
    const warning=el('small',box),ok=el('button',box,action),no=el('button',box,tr('بستن','Close'));
    ok.type='submit';no.type='button';no.onclick=closeForm;
    box.onsubmit=e=>{
      e.preventDefault();
      const error=submit(...inputs.map(a=>a.value));
      if(error)warning.textContent=error;else closeForm();
    };
    inputs[0].focus();inputs[0].select();
  }
  const damaged=()=>tr('کد ناقص یا نامعتبر است. فایل اصلی را بگیر','Invalid or incomplete code. Ask for the original file.');
  function receive(status,data){
    if(page!=='workshop'&&!(page==='home'&&!overlay)||form){
      pending=[status,data];return;
    }
    if(page==='home'){page='workshop';go('library');tab=1;index=0}
    if(status==='saved')return flash(tr('فایل نقشه ذخیره شد','Map file saved'));
    if(status==='import'){
      try{return preview(K.unpack(data,makePath))}catch(_){}
    }
    flash(damaged());
  }
  function preview(m){
    const found=B.locate(m);
    if(found){enter(found.id);flash(tr('این نقشه را داری','Already in your library'));return}
    inbound=m;go('inbox');
  }
  function paste(){
    fields(tr('پیام یا کد نقشه را بچسبان','Paste a message or map code'),[['DF37.…','',24576]],tr('پیش‌نمایش','Preview'),raw=>{
      try{preview(K.unpack(raw,makePath))}catch(_){return damaged()}
    },true);
  }
  function rename(){
    fields(tr('شناسنامهٔ نقشه','Map credits'),[[tr('نام نقشه','Title'),map().title,60],[tr('سازنده (اختیاری)','Creator (optional)'),map().author,44]],tr('ثبت','Save'),(title,author)=>{
      title=K.tidy(title,30);author=K.tidy(author,22);
      if(!title)return tr('نقشه باید نام داشته باشد','Add a title');
      Studio.change(m=>Object.assign(m,{title,author}));
    });
  }
  function invite(kind){
    const m=map(),code=K.pack(m,makePath),native=window.MapFiles;
    const caption='Defenders Kingdoms  •  '+m.title+(m.author?'  ·  '+m.author:'')+'\n'+tr('نقشه‌ساز ← کد نقشه  |  می‌تونی هر '+num(m.waves.length)+' موج رو دوام بیاری؟','Map Forge → Paste code  |  Can you survive '+m.waves.length+(m.waves.length===1?' wave?':' waves?'));
    if(native&&kind==='save')return native.save(code);
    if(native&&kind!=='copy')return native.share(code,caption,kind==='text');
    fields(tr('کد نقشه','Map code'),[['DF37',code,24576]],tr('کپی کد','Copy code'),()=>{
      form.querySelector('textarea').select();
      if(!document.execCommand('copy'))return tr('کد را نگه دار و کپی کن','Long press to copy');
      flash(tr('کد کپی شد','Code copied'));
    },true,true);
  }
  function entry(y){
    const x=277;
    glow(x+66,y+22,69,'#4bdcc33a');
    rect(x,y,136,44,15,grad(y,y+44,['#2fa88f','#096064','#113456']),'#94ffdc',1.6);
    rect(x+3,y+3,130,38,12,'','#cbffeb44');
    const a=x+23,b=y+22;
    path([[a-14,b-11],[a-5,b-8],[a+4,b-12],[a+13,b-9],[a+13,b+12],[a+4,b+9],[a-5,b+13],[a-14,b+10]],'#ffdf91');
    for(const p of [-5,4])path([[a+p,b+(p===4?-12:-8)],[a+p,b+(p===4?9:13)]],'#a36641',2);
    path([[a-10,b+3],[a-2,b-4],[a+7,b+1]],'#ac4339',2);spark(a+8,b,5,white);
    label(tr('نقشه‌ساز','Map Forge'),x+85,y+23,17,'#e1fff4',89);
    hit('workshop',x,y,136,45,open);
    if(pending)readyBadge(x+126,y,1);
  }
  function newMap(i){
    const m=K.template(Math.max(0,i),makePath,prefs.fa);
    if(i<0)Object.assign(m,{title:tr('نقشهٔ تازه','New frontier'),roads:[[]],pads:[],props:[],waves:[K.wave()]});
    enter(B.create(m),'studio');
  }
  const stats=m=>num(m.roads.length)+tr(' مسیر',m.roads.length===1?' lane':' lanes')+'   •   '+num(m.waves.length)+tr(' موج',m.waves.length===1?' wave':' waves');
  function library(){
    J.base(tr('نقشه‌ساز','Map Forge'),back);
    t(tr('رایگان','FREE'),362,34,15,'#78f2d1',84);
    const h=Math.min(140,96+(H-676)*.22),y=69+h;
    P.banner(60,h,tr('جهانت را بساز','Craft a world'),tr('طراحی کن، بجنگ و بفرست','Design, battle and share'));
    c('blank',12,y,146,46,tr('زمین خالی','Blank map'),()=>newMap(-1),'sea');
    c('mapFile',165,y,119,46,tr('باز کردن فایل','Open file'),()=>window.MapFiles?window.MapFiles.open():paste(),'plum',15);
    c('mapCode',291,y,117,46,tr('کد نقشه','Paste code'),paste);
    [tr('ساخته‌های من','My maps'),tr('دوستان','Friends'),tr('الگوها','Templates')].forEach((s,i)=>{
      const x=12+(prefs.fa?2-i:i)*134;
      t(s,x+64,y+84,16,i===tab?gold:aqua,119);
      if(i===tab)rect(x+8,y+101,112,3,2,gold);
      hit('mapTab'+i,x,y+61,128,45,()=>{tab=i;index=0});
    });
    if(language!==prefs.fa){language=prefs.fa;templates=K.titles.map((_,i)=>({map:K.template(i,makePath,prefs.fa)}))}
    const list=tab===2?templates:B.list(!!tab),startY=y+114,limit=Math.max(3,Math.floor((H-startY-66)/80));
    const pages=Math.max(1,Math.ceil(list.length/limit)),dy=Math.min(106,(H-startY-64)/limit);
    index=Math.min(index,pages-1);
    if(!list.length){
      const mid=(startY+H)/2;
      J.icon(tab?11:15,210,mid-77,114);
      t(tab?tr('نقشهٔ دوستت را بگیر','Play a friend’s map'):tr('اولین نقشه‌ات را بساز','Create your first map'),210,mid+5,21,gold);
      t(tab?tr('فایل را باز کن یا کد پیام را بچسبان','Open a map file or paste an invitation'):tr('از یک الگو یا زمین خالی شروع کن','Start from a template or a blank map'),210,mid+40,15,aqua);
      c('firstMap',100,mid+72,220,46,tab?tr('وارد کردن کد','Paste code'):tr('دیدن الگوها','View templates'),()=>tab?paste():tab=2,'sea');
      return;
    }
    list.slice(index*limit,(index+1)*limit).forEach(({map:m,id:k,star:fav,best},i)=>{
      const a=index*limit+i,b=startY+dy*i,d=dy-8,accent=Chapters[m.zone][3];
      rect(12,b,396,d,15,grad(b,b+d,['#243258','#161f40']),accent+'73');
      P.preview(m,21,b+5,(d-10)/1.5);
      t(m.title,207,b+d*.32,18,white,229);
      const tag=tab===1&&m.author?m.author:name(Chapters[m.zone]);
      t(tag+'   •   '+stats(m),207,b+d*.71,13,accent,233);
      if(best?.win)star(83,b+16,9);
      if(tab===2)c('new'+a,336,b+d/2-21,62,42,tr('ساخت','Use'),()=>newMap(a),'sea',14);
      else{
        star(369,b+d/2,14,fav);
        hit('fav'+a,338,b,69,d,()=>{if(!B.star(k))full();else index=0});
      }
      hit('row'+a,12,b,320,d,()=>tab===2?newMap(a):enter(k));
    });
    if(index)button('prev',12,H-56,69,43,'‹',()=>index--,'dark');
    if(index+1<pages)button('next',339,H-56,69,43,'›',()=>index++,'dark');
    t(pages===1?tr('همهٔ ابزارها از ابتدا بازند','All tools unlocked'):num(index+1)+' / '+num(pages),210,H-33,14,aqua,235);
  }
  function detailView(){
    const inbox=view==='inbox',m=inbox?inbound:map(),guest=inbox||item().guest;
    J.base(inbox?tr('نقشهٔ دریافتی','Incoming map'):tr('شناسنامهٔ نقشه','Map details'),back);
    if(!inbox)c('eraseMap',324,12,82,40,tr('حذف','Delete'),()=>confirm(tr('حذف نقشه؟','Delete map?'),m.title,()=>{if(B.remove(id))go('library');else full()}));
    const d=Math.min(221,(H-370)/1.5),y=129+d*1.5;
    t(m.title,210,81,24,gold,372,900);
    t((m.author||tr('بی‌نام','Anonymous'))+'   •   '+name(Chapters[m.zone]),210,109,16,aqua,360);
    P.preview(m,13,129,d);
    const x=d+24,w=396-x,r=x+w/2,l=d*1.5/5;
    [name(K.weather[m.sky]),stats(m),num(m.pads.length)+tr(' جای برج',' tower sites'),num(m.coins)+tr(' سکه',' gold')+'   •   '+num(m.life)+tr(' جان',' HP'),name(Heroes.roster[m.hero][0])].forEach((s,i)=>{
      const v=129+i*l;
      rect(x,v,w,l-5,12,'#202d50','#51648a85');
      if(i===4)heroArt(m.hero,x+27,v+l/2-3,45);
      t(s,r+(i===4?19:0),v+l/2-2,15,i===4?gold:white,w-(i===4?55:14));
    });
    if(inbox){
      t(tr('این نسخه در بخش دوستان ذخیره می‌شود','This map will be saved under Friends'),210,y+43,16,aqua);
      c('acceptMap',25,y+81,370,54,tr('افزودن به نقشه‌ها','Add to library'),()=>{const k=B.create(m,true);if(k){inbound=null;enter(k)}else full()},'sea',19);
      c('cancelMap',25,y+149,370,45,tr('لغو','Cancel'),back);return;
    }
    const best=item().best;
    const status=issue?Studio.explain(issue):best?.win?tr('پیروزی  •  ','Victory  •  ')+num(best.stars)+tr(' ستاره',' stars'):best?tr('بهترین تلاش  •  موج ','Best attempt  •  wave ')+num(best.wave):tr('آمادهٔ بازی  •  هنوز فتح نشده','Ready to play  •  Not yet conquered');
    t(status,210,y+25,15,issue?'#ffb098':'#82efd7',384);
    const edit=()=>{
      if(guest)return clone();
      if(run||best)confirm(tr('ویرایش این نقشه؟','Edit this map?'),tr('با اولین تغییر، رکورد و ادامهٔ این نقشه پاک می‌شود','First change clears this map’s run and record'),()=>go('studio'));
      else go('studio');
    };
    c('editMap',12,y+51,194,52,guest?tr('کپی و ویرایش','Remix'):tr('ویرایش','Edit'),edit,'plum',18);
    c('playMap',214,y+51,194,52,run?tr('ادامهٔ نبرد','Resume'):tr('شروع نبرد','Play'),()=>play(!!run),'sun',18);
    c('shareMap',12,y+115,guest?396:194,48,tr('اشتراک‌گذاری','Share'),share,'sea');
    if(!guest)c('copyMap',214,y+115,194,48,tr('ساخت کپی','Duplicate'),clone);
    if(run)c('restartMap',110,y+175,200,40,tr('شروع دوباره','Start over'),()=>confirm(tr('شروع از نو؟','Start over?'),tr('نبرد ذخیره‌شدهٔ این نقشه جایگزین می‌شود','This replaces the saved run'),retry));
    else t(tr('پیشرفت داستانی و جوایز آن جدا هستند','Campaign progress and rewards are separate'),210,y+198,14,aqua);
  }
  function clone(){
    const m=K.copy(map());
    m.title=K.tidy(tr('کپی ','Copy of ')+m.title,30);enter(B.create(m),'studio');
  }
  function share(){
    if(issue)return flash(Studio.explain(issue));
    sharedFrom=view;go('share');
  }
  function sharing(){
    const m=map();
    J.base(tr('اشتراک‌گذاری','Share map'),back);
    P.banner(64,128,tr('دعوت به نبرد','Challenge'),stats(m));
    t(m.title,210,227,23,gold,370);
    const long=K.pack(m,makePath).length>3600;
    const opts=[
      ['file',tr('ارسال فایل نقشه','Share map file'),tr('برای گروه‌ها و نقشه‌های بزرگ','For groups and large maps'),'sun'],
      ['text',tr('ارسال کد در پیام','Send invitation code'),long?tr('این کد طولانی است. فایل پیشنهاد می‌شود','Long code. File recommended.'):tr('گیرنده می‌تواند کل پیام را وارد کند','Friends can paste the entire message'),'sea'],
      ['copy',tr('نمایش و کپی کد','View and copy code'),tr('بدون نیاز به حساب یا ورود','No account required'),'plum'],
      ['save',tr('ذخیرهٔ فایل روی گوشی','Save file to device'),tr('برای نگهداری یا انتقال به گوشی دیگر','Keep a backup or move between phones'),'ink']
    ];
    opts.forEach(([kind,title,desc,tone],i)=>{
      const y=264+i*Math.min(121,(H-286)/4);
      c('invite'+kind,24,y,372,51,title,()=>invite(kind),tone,18);
      t(desc,210,y+74,15,aqua,366);
    });
  }
  function draw(){
    if(pending&&!form&&!alert){const p=pending;pending=null;receive(...p);return}
    if(view==='library')library();
    else if(view==='studio')Studio.draw();
    else if(view==='share')sharing();
    else detailView();
    if(alert){
      buttons.length=0;rect(0,0,W,H,0,'#020814bd');
      confirmBox(alert.title,alert.detail,()=>{const a=alert;alert=null;a.yes()},back);
    }
    if(time<expires){
      rect(11,63,398,48,14,'#081832fa',gold);
      t(msg,210,87,15,white,377);
    }
  }
  function play(resume=false){
    if(issue)return flash(Studio.explain(issue));
    const m=map(),data=resume?B.resume(id):null;
    if(!resume&&run&&page==='workshop'&&view==='studio'){
      confirm(tr('آزمایش دوباره؟','Test again?'),tr('نبرد ذخیره‌شدهٔ این نقشه جایگزین می‌شود','This replaces the saved run'),retry);
      return;
    }
    start(K.levels[m.zone],data,0,false,null,m);
  }
  function retry(){start(K.levels[map().zone],null,0,false,null,map())}
  function saveBattle(s){return B.save(id,s)}
  function record(s){if(!B.record(id,s))inform(tr('رکورد ذخیره نشد','Record not saved'))}
  function returnTo(){
    page='workshop';go('detail');refresh();
  }
  function result(){
    const m=map(),won=state.phase==='won',y=(H-453)/2,n=won?starsWon():0;
    buttons.length=0;
    rect(0,0,W,H,0,'#02091ecd');
    rect(23,y,374,453,23,grad(y,y+453,['#343663','#111b39']),won?gold:'#f29698',2);
    glow(210,y+74,150,won?'#ffbb4e33':'#ff4b4b22');
    t(won?tr('دژ پابرجاست','Keep defended'):tr('دژ سقوط کرد','Keep fallen'),210,y+41,26,won?gold:'#ffaea1',320,900);
    for(let i=0;i<3;i++)star(210+(i-1)*59,y+103-(i===1?8:0),i===1?32:23,i<n);
    t(m.title,210,y+163,22,white,326);
    t(tr('موج ','Wave ')+num(state.wave)+' / '+num(m.waves.length)+'    •    '+num(state.kills)+tr(' شکار',' kills')+'    •    '+num(state.hp)+tr(' جان',' HP'),210,y+206,16,aqua,328);
    c('sendAfter',43,y+243,334,53,tr('دعوت دوستان به این نقشه','Challenge friends'),()=>{mainMenu();share()},'sea',18);
    c('replayMap',43,y+310,163,49,tr('دوباره','Retry'),retry,'sun');
    c('reviseMap',214,y+310,163,49,tr('کپی و ویرایش','Remix'),()=>{mainMenu();clone()},'plum');
    c('exitMap',43,y+375,334,49,tr('بازگشت به نقشه','Map details'),mainMenu);
  }
  return {fields,closeForm,inForm:()=>!!form,share,play,retry,record,saveBattle,returnTo,result,entry,open,back,draw,zone,receive,map,writeMap,rename,flash,confirm,
    details:()=>go('detail'),issue:()=>issue};
})();
window.mapTransfer=Workshop.receive;
