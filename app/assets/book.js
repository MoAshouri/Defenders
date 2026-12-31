'use strict';
// The library and the campaign use the same ordered reels. Each beat has
// its own speaker and reading time. Event IDs are independent of language.
const RoyalBook=(()=>{
  const cast=[['راوی','Narrator'],['کماندار','Archer'],['شوالیه','Knight'],['سایه','Shadow']];
  const reels=[
    [['جای خالی تاج','The empty cushion'],
      [0,'نیمه‌شب، شیشه‌های تالار شکست. نگهبانان پشت در بودند. هیچ‌کس از در نگذشته بود.','At midnight, the great window shattered. The guards had seen no one cross the threshold.'],
      [1,'جای تاج، یک تکه طلا مانده. ببین، سایه‌اش به سمت ماه افتاده!','A gold sliver where the crown used to be. Look! Its shadow points towards the moon.'],
      [2,'هر جا این سایه برود، ما هم می‌رویم. زنگ خطر را بزن.','We follow that shadow. Ring the alarm.']],
    [['صدای طبل‌ها','The drums at the mill'],
      [0,'گرگ‌ها به آسیاب نزدیک می‌شدند و چرخ آن بی‌باد می‌چرخید.','Wolves closed in on the mill. Its sails kept turning in the still air.'],
      [1,'با هر ضرب طبل یک دور می‌چرخد. شاه اورک‌ها دارد برای کسی علامت می‌فرستد.','One turn with every beat. The Orc King is sending someone a signal.'],
      [2,'راه ده را نگه دار. من آن طبل را خاموش می‌کنم.','Keep the road to the village clear. I will silence that drum.']],
    [['برگ نسوخته','The unburnt leaf'],
      [2,'این برگ یشم را از توی طبل درآوردم. وسط این آتش چطور سبز مانده؟','I found this jade leaf inside the drum. How did it stay green in this fire?'],
      [1,'اژدها دارد رد پاها را می‌سوزاند. لای پولک‌هایش را ببین.','The dragon is burning the trail. See what is caught under its scales?'],
      [0,'با هر ضرب بال، شن طلایی روی سرخس‌ها می‌بارید.','With each beat of its wings, gold sand rained on the ferns.']],
    [['قطب‌نمای بی‌عقربه','A compass without a needle'],
      [0,'زیر شن‌های معبد، عقرب در خواب هزارساله‌اش تکه‌ای از تاج را در چنگ داشت.','Beneath the temple, a scorpion had slept for a thousand years with a shard in its claw.'],
      [2,'تا دستم را باز می‌کنم، نوکش برمی‌گردد سمت غرب.','Every time I open my hand the point swings west.'],
      [1,'آن طرف صحرا فقط دریاست. کاش هنوز یک کشتی برایمان مانده باشد.','Beyond the dunes there is only the sea. I hope we still have a ship.']],
    [['یک فانوس روی آب','One light afloat'],
      [1,'از لابه‌لای آب‌سنگ‌ها سه بار نور دیدم. هنوز کسی روی عرشه است!','Three flashes beyond the reef. Someone is still on deck!'],
      [2,'کراکن را از کشتی دور می‌کنم. تو قایق را به ملوان‌ها برسان.','I will draw the Kraken away. Get the boat to those sailors.'],
      [0,'ناخدا در مشت بسته‌اش نقشه‌ای داشت. در حاشیه‌اش جزیره‌ای با جوهر سیاه کشیده بود.','The captain clutched a chart. In the margin she had drawn an island in black ink.']],
    [['نخ بنفش','The violet thread'],
      [0,'بر فراز جزیره، فرمانروای مردگان با نخی از برق تکه‌های تاج را به هم می‌دوخت.','Above the island, the Lord of the Dead stitched the crown together with lightning.'],
      [3,'اگر این حلقه بسته شود، هر سپاهی که دفن کرده‌اید به فرمان من برمی‌گردد.','When the circle closes, every army you ever buried will answer to me.'],
      [1,'شوالیه، سپر را بالا بگیر. برای بریدن آن نخ یک تیر کافی است.','Raise your shield, knight. I only need one arrow to cut that thread.']],
    [['شش امانت','Six promises'],
      [0,'نخ که پاره شد، پل ابرها از مه درآمد. فرشتهٔ سقوط‌کرده آن سوی پل منتظر بود.','As the thread broke, a bridge emerged from the mist. The Fallen Angel waited across it.'],
      [2,'اگر تاج را به دژ برگردانیم، فردا شب باز کسی آن را می‌دزدد.','If we take the crown back to the keep, someone will steal it again tomorrow.'],
      [1,'پس شش نگینش را جدا کنیم. هر سرزمین نگهبان یکی باشد.','Then let us free its six jewels. Each realm can guard one.']],
    [['ضربان کوه','The mountain’s pulse'],
      [0,'شش نگین که از هم جدا شدند، از دل کوه صدای چکش آمد.','As the six jewels parted, a hammer rang deep inside the mountain.'],
      [1,'ارباب کوره همهٔ زنجیرها را گداخته. جز آن یکی، کنار چرخ‌دنده.','The Furnace Lord has melted every chain except that one beside the gear.'],
      [2,'صدای چکش را می‌شنوی؟ دارد ثانیه‌ها را می‌شمارد.','Listen to the hammer. It is counting seconds.']],
    [['یک ثانیه فرصت','One second to spare'],
      [0,'چرخ‌دنده، دروازهٔ شهر ساعت‌ساز را باز کرد. قطره‌های باران در هوا ایستاده بودند.','The gear opened the Clocksmith’s city. Raindrops hung motionless in the air.'],
      [2,'فقط وقتی نگین‌ها با هم می‌درخشند، عقربه تکان می‌خورد.','The hand only moves when the jewels shine together.'],
      [1,'همه را هم‌زمان بالا بگیر. یک ثانیه برای باز شدن پل کافی است.','Lift them all at once. The bridge only needs a second to open.']],
    [['خورشید در زنجیر','The chained sun'],
      [0,'آن سوی پل، نگهبان سپیده پنجه‌هایش را به زنجیر خورشید گرفته بود.','Across the bridge, the Dawn Sentinel gripped the chains around the sun.'],
      [1,'دارد سعی می‌کند آزادش کند! به حلقه‌ها بزنید.','It is trying to set the sun free! Aim for the links.'],
      [0,'با شکستن آخرین حلقه، نخستین پرتو بر شکافی بنفش افتاد. از آن سوی شکاف صدای آشنایی آمد.','The last link snapped. Sunlight found a violet rift. A familiar voice called from within.']],
    [['آن سوی سپر','Beyond the shield'],
      [3,'من سایهٔ توام. تاج را به من بده تا یک‌تنه از تمام دنیا محافظت کنیم.','I am your shadow. Give me the crown and we can defend the whole world alone.'],
      [2,'وقتی در تالار شکست، من هم همین فکر را می‌کردم.','When that window broke, I thought so too.'],
      [2,'حالا یاد گرفته‌ام پشت این سپر برای یک نفر دیگر هم جا هست. با هم شکاف را می‌بندیم.','Now I know there is room behind this shield for one more. We close the rift together.']],
    [['هزار چراغ','A thousand lights'],
      [0,'بلعندهٔ جهان ناپدید شد. روی بالش سرخ، تاجی نبود.','The World Eater was gone. The red cushion lay empty.'],
      [1,'از اولین تکهٔ طلا برای مردم ده یک فانوس ساختم. حالا پنجره‌ها را ببین.','I made the first sliver into a lantern for the village. Now look at the windows.'],
      [0,'آن شب، هر خانه نگهبان یک ستاره شد. تا سپیده‌دم دروازه‌های هر ده سرزمین باز ماند.','That night, every house guarded a star. The gates of all ten realms stayed open until dawn.']]
  ];
  let reel=0,beat=0,elapsed=0,tab=0,hold=false,mode='shelf',origin='home',layer='',onDone=null,limit=11;
  const duration=()=>Math.max(5.4,name(reels[reel][beat+1].slice(1)).length*.069);
  const art=i=>i<6?'legend':'legacy';
  const short=i=>i===0?tr('پیش‌درآمد','Prologue'):i===11?tr('پایان','Epilogue'):name(Chapters[i-1]);
  function reset(){elapsed=0;cancelTouch();buttons.length=0}
  function play(i,b=0){
    reel=i;beat=b;mode='play';hold=!!prefs.calm;reset();
    if(beat===0)Sound.play('chest');
  }
  function open(i=-1,done=null,last=i){
    origin=page;layer=overlay;page='book';overlay='';toast='';onDone=done;limit=done?last:11;
    tab=Math.floor(Math.min(11,Math.max(0,i<0?prefs.reel||0:i))/6);
    if(i<0){mode='shelf';reset()}else play(i);
  }
  function close(finish=false){
    const callback=onDone;
    page=origin;overlay=layer;onDone=null;reset();
    if(finish&&callback)callback();
  }
  function back(){
    if(mode==='play'&&origin==='home'){tab=Math.floor(reel/6);mode='shelf';reset()}
    else close();
  }
  function advance(d){
    if(mode!=='play')return;
    if(beat+d<0&&reel===0)return;
    const next=beat+d;
    if(next>=0&&next<3){beat=next;reset();return}
    if(next<0){play(reel-1,2);return}
    if(origin==='home'){
      prefs.reel=Math.min(11,reel+1);prefs.reelSeen=(prefs.reelSeen||0)|(1<<reel);
      if(reel===11)prefs.reel=0;
      write('options',prefs);
    }
    if(reel<limit)play(reel+1);
    else if(origin==='home')back();else close(true);
  }
  function tick(dt){
    if(mode!=='play'||hold||drag)return;
    elapsed+=dt;
    if(elapsed>=duration())advance(1);
  }
  // Each sheet consists of six independent shots with a small sampling bleed.
  function still(i,x,y,w,h,r=12,zoom=1,pan=.5){
    const img=images[art(i)];
    if(!img)return;
    const sw=img.width/2,sh=img.height/3,scale=Math.max(w/(sw-10),h/(sh-10))*zoom;
    const sx=i%2*sw+4+(sw-8-w/scale)*pan,sy=Math.floor(i%6/2)*sh+(sh-h/scale)*.5;
    ctx.save();rounded(x,y,w,h,r);ctx.clip();
    ctx.drawImage(img,sx,sy,w/scale,h/scale,x,y,w,h);ctx.restore();
  }
  function preview(i,x,y,w,h,action){
    still(i,x,y,w,h);
    rect(x,y,w,h,14,'','#ffda90',1.6);
    const c=y+h-24;
    rect(x+8,c-17,133,33,13,'#070c23e6','#ffe9b1');
    path([[x+22,c-7],[x+22,c+7],[x+32,c]],gold);
    label(tr('تماشای روایت','Play story'),x+86,c,14,white,98);
    hit('viewStory',x,y,w,h,action);
  }
  function shelf(){
    ctx.fillStyle=grad(0,H,['#182853','#101837','#071324']);ctx.fillRect(0,0,W,H);
    button('back',12,13,46,43,'‹',back,'dark');
    label(tr('سرگذشت تاج','Crown chronicles'),213,35,22,gold,286);
    const ratio=Math.min(1,(H-222)/535),top=81,step=(H-213)/3;
    for(let row=0;row<3;row++)for(let j=0;j<2;j++){
      const i=6*tab+row*2+j,x=13+(prefs.fa?1-j:j)*201,y=top+step*row,h=step-11;
      const c=i>0&&i<11?Chapters[i-1][3]:gold;
      rect(x,y,193,h,15,grad(y,y+h,['#283d64','#152641']),'#88aed16b');
      const dh=Math.min(h-50,127);
      still(i,x+3,y+3,187,dh,12);
      rect(x+8,y+9,37,26,9,'#081530e6',c);
      label(num(i+1),x+26,y+22,14,white,33);
      if(prefs.reelSeen&(1<<i))star(x+168,y+22,10);
      const m=y+dh+3+(h-dh-3)*.5;
      label(short(i),x+96,m-11*ratio,13,c,172);
      label(name(reels[i][0]),x+96,m+11*ratio,16,white,177);
      hit('reel'+i,x,y,193,h,()=>play(i));
    }
    for(let j=0;j<2;j++)plaque('vol'+j,13+(prefs.fa?1-j:j)*201,H-127,193,num(j*6+1)+tr(' تا ',' to ')+num(j*6+6),()=>{tab=j;reset()},tab===j?gold:'#526288',tab===j?'#724627':'#203355');
    const next=Math.max(0,Math.min(11,Math.trunc(prefs.reel)||0));
    button('allReels',34,H-65,352,47,next?tr('ادامه از «','Resume · ')+name(reels[next][0])+tr('»',''):tr('پخش از آغاز','Play from the start'),()=>play(next),'orange',17);
  }
  function effects(y,h,age){
    if(prefs.calm||!detail())return;
    const c=['#abbeff','#ffde83','#ffc857','#fffadd','#f3ffff','#cf89ff','#fff495','#ff8036','#74ebff','#fff9b0','#cd90ff','#ffce6c'][reel];
    ctx.save();ctx.beginPath();ctx.rect(0,y,W,h);ctx.clip();
    const rain=reel===4,fire=[5,7,10].includes(reel);
    for(let j=0;j<(detail()>1?34:14);j++){
      const t=(age*(.08+j%5*.024)+j*.149)%1,x=(j*71+Math.cos(age+j)*11+W)%W;
      const b=y+h*(rain?t:1-t);
      ctx.globalAlpha=Math.sin(t*Math.PI)*.8;
      if(rain)path([[x,b],[x-5,b+8]],c,1.1);
      else if(reel===11){
        const r=2+j%3;ellipse(x,b,r,r+1,c);glow(x,b,r*3,'#ffb136bb');
      }else spark(x,b,1.8+j%4,c);
    }
    if(fire){
      const k=age%3;
      if(k<.38){
        ctx.globalAlpha=.75*(1-k/.38);
        const pts=Array.from({length:14},(_,i)=>[210+Math.sin(i*26+Math.floor(age/3))*18,y+h*i/13]);
        path(pts,c,5);path(pts,white,1.4);
      }
    }
    ctx.restore();
  }
  function draw(){
    if(mode==='shelf'){shelf();return}
    ctx.fillStyle=grad(0,H,['#070e20','#18264a','#080e20']);ctx.fillRect(0,0,W,H);
    const h=Math.min(389,H*.404),y=(H-606)*.33+81,d=elapsed/duration();
    const line=reels[reel][beat+1],age=beat*6+elapsed,t=prefs.calm?.5:d*d*(3-2*d);
    const x=beat===0?.5:beat===1?.11+.34*t:.85-.25*t;
    const z=prefs.calm?1:[1.06-.06*t,1.06+.045*t,1.14-.12*t][beat];
    still(reel,0,0,W,H,0,1,x);
    ctx.fillStyle='#040c20e8';ctx.fillRect(0,0,W,H);
    const first=(h-235)*.45;
    // Wides establishing shot followed by close shots. No image deformation.
    const extra=beat===0?Math.max(0,first):0;
    still(reel,0,y+extra,W,h-extra*2,0,z,x);
    effects(y+extra,h-extra*2,age);
    if(!prefs.calm&&elapsed<.26&&!hold){ctx.fillStyle='rgba(6,14,33,'+(.8-elapsed*3)+')';ctx.fillRect(0,y,W,h)}
    for(const k of [y+extra,y+h-extra])path([[0,k],[W,k]],'#f4cf83',1.4);
    button('back',12,14,46,43,'‹',back,'dark');
    label(short(reel),207,36,19,gold,239);
    button('skipReel',333,14,75,43,tr('رد کردن','Skip'),()=>origin==='home'?back():close(true),'dark',14);
    const cy=y+h+(H-y-h-144)/2;
    label(name(reels[reel][0]),210,cy-56,22,gold,382);
    label(name(cast[line[0]]),210,cy-23,15,aqua,354);
    const words=name(line.slice(1)).split(' '),rows=[''];
    ctx.font='650 17px Royal,sans-serif';
    for(const w of words){
      const str=(rows[rows.length-1]+' '+w).trim();
      if(ctx.measureText(str).width>355)rows.push(w);else rows[rows.length-1]=str;
    }
    rows.forEach((s,i)=>label(s,210,cy+11+25*i,17,white,375,'center',false,650));
    for(let i=0;i<3;i++){
      const x=18+130*(prefs.fa?2-i:i),v=beat>i?1:beat===i?Math.min(1,d):0;
      rect(x,H-117,123,4,2,'#445069');
      if(v)rect(x+(prefs.fa?123*(1-v):0),H-117,123*v,4,2,gold);
      hit('beat'+i,x,H-134,123,36,()=>{beat=i;reset()});
    }
    label(num(reel+1)+' / '+num(12),210,H-86,13,'#e0c992',145);
    const end=reel===limit&&beat===2;
    button('prevLine',prefs.fa?296:14,H-68,110,48,tr('قبلی','Previous'),()=>advance(-1),'dark',16);
    button('playLine',132,H-68,156,48,hold?tr('پخش خودکار','Auto play'):tr('مکث','Pause'),()=>hold=!hold,'blue',16);
    button('nextLine',prefs.fa?14:296,H-68,110,48,end?tr('پایان','Finish'):tr('بعدی','Next'),()=>advance(1),'orange',16);
    hit('tapImage',0,y,W,h,()=>advance(1));
  }
  return {open,back,draw,tick,still,preview,art,swipe:d=>mode==='shelf'?(tab=1-tab):advance(d),playing:()=>mode==='play'&&!hold};
})();
