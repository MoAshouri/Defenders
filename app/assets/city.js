'use strict';
const City=(()=>{
  const K=Kingdom,city=()=>prefs.kingdom,colors=['#ffdf76','#d9edff','#f0afff'];
  const plots=[[210,.142],[80,.373],[210,.395],[340,.373],[80,.617],[210,.638],[340,.617],[80,.855],[210,.875],[340,.855]];
  let panorama=false,site=-1,choice=0,sub=0,message='',expiry=0,raised=-1,stamp=0,elapsed=0;
  const lv=i=>city().levels[i];
  const ready=i=>!K.gate(city(),i);
  function show(s){message=s;expiry=time+2.4}
  function act(ok,msg){
    if(ok){show(msg||tr('انجام شد','Done'));keep(true)}
    else{show(tr('منابع یا شرایط کافی نیست','Requirements not met'));Sound.play('deny')}
  }
  function open(i){
    panorama=false;site=i;choice=i===4?city().squad:i===5?prefs.active:i===8?city().blessing:0;sub=0;expiry=0;
    if(i===9)choice=Heroes.roster.findIndex((_,j)=>Capital.available(prefs,j,saved?.hero?.id));
  }
  function back(){if(panorama){panorama=false;return}if(Council.back())return;if(site>=0){if(raised===site)stamp=time;open(-1)}else{write('options',prefs);page='home'}}
  let nextSky=0;
  function tick(dt){
    if(Council.live()){Council.update(dt);return}
    if(site===0&&!prefs.calm&&!Council.active()&&time>=nextSky){nextSky=time+.1;pacing.dirty=true}
    if(site<0&&!prefs.calm&&detail()&&time>=nextSky){
      nextSky=time+.08;
      if((!Council.active()||Council.styling())&&(sky().weather>1||city().levels.some((n,i)=>n>=3||n&&(i===2||i===9))))pacing.dirty=true;
    }
    elapsed+=dt;
    if(elapsed>=1){
      elapsed--;pacing.dirty=true;
      if(K.tick(city(),1))write('options',prefs);
    }
    if(expiry&&time>=expiry){expiry=0;pacing.dirty=true}
    if(raised>=0&&time-stamp>=1){raised=-1;pacing.dirty=true}
  }
  function gem(i,x,y,r){
    if(i===0){coin(x,y,r);return}
    ctx.save();ctx.translate(x,y);ctx.scale(r/10,r/10);
    if(i===1){
      path([[-11,5],[-8,-5],[-2,-10],[6,-8],[11,3],[6,9],[-6,9]],'#405979');
      path([[-9,3],[-6,-5],[-1,-8],[5,-6],[0,0]],'#ecfcff');
      path([[-9,3],[0,0],[4,6],[-5,7]],'#9ab5d5');
      path([[0,0],[5,-6],[9,2],[4,6]],'#7696b1');
    }else{
      path([[0,-12],[9,-3],[8,3],[0,12],[-8,3],[-9,-3]],'#6932b2');
      path([[-7,-3],[0,-10],[7,-3],[0,1]],'#ffbcff');
      path([[0,1],[7,-3],[0,10]],'#ad57ed');
      path([[0,1],[-7,-3],[0,10]],'#e087ff');spark(-2,-4,5,'#ffffff');
    }
    ctx.restore()
  }
  function amounts(a,x,y,w,cost=false){
    const step=w/3;
    a.forEach((n,i)=>{
      const z=x+(i-1)*step,small=w<225;
      gem(i,z-step*.28,y,small?6:9);
      label(num(n),z+step*.115,y,small?12:16,cost&&n>city().stock[i]?'#ff9589':colors[i],step*.57);
    })
  }
  function entry(y){
    const k=city();

    button('kingdom',101,y,218,46,'',()=>{open(-1);page='kingdom'},'blue');
    label(tr('قلمرو من','MY KINGDOM'),221,y+23,18,white,128);
    ellipse(124,y+22,26,26,grad(y-5,y+47,['#285995','#081b3b']),gold,2);
    path([[106,y+12],[116,y+19],[124,y+7],[132,y+19],[142,y+12],[137,y+31],[111,y+31]],grad(y+7,y+31,['#fff3ad','#ffb018','#c5711d']));
    path([[112,y+34],[136,y+34]],gold,3);gem(2,124,y+22,5);
    ellipse(298,y+22,15,15,'#153047','#f9cd69',1.5);label(num(lv(0)),298,y+22,16,gold);
    if(k.reserve.count||k.crates>=K.capacity(k)||k.trip?.left===0||k.expeditions.some(t=>!t.left)){
      readyBadge(308,y+2,Number(!!k.reserve.count)+Number(k.crates>=K.capacity(k))+Number(k.trip?.left===0)+k.expeditions.filter(t=>!t.left).length)
    }
  }
  // Project roads and buildings together to keep targets stable across aspect ratios.
  function terrain(top,h){
    const style=city().style[0];
    ctx.save();ctx.beginPath();ctx.rect(0,top,W,h);ctx.clip();
    ctx.drawImage(images.courtyard,0,top,W,h);
    if(style){
      // Preserve the perimeter wall, the gatehouse and the harbor.
      ctx.save();ctx.beginPath();ctx.ellipse(210,top+h*.49,172,h*.302,0,0,TAU);
      ctx.clip();ctx.globalAlpha=.78;
      ctx.drawImage(landscape(),11,top+h*.15,398,h*.7);ctx.restore();
      ctx.fillStyle=style===1?'#eb769f32':'#25195867';ctx.fillRect(0,top,W,h);
    }
    ctx.translate(0,top);ctx.scale(1,h/600);
    ctx.lineCap='round';ctx.lineJoin='round';
    for(const [ink,width] of [['#6953387c',13],['#ead69acf',10],['#ac895fa1',7]]){
      if(width===7)ctx.setLineDash([1.2,3.5,1.6,4]);
      ctx.lineWidth=width;ctx.strokeStyle=ink;ctx.beginPath();
      ctx.moveTo(210,94);ctx.bezierCurveTo(205,210,204,416,210,540);
      for(const d of [-1,1]){
        ctx.moveTo(210,117);ctx.bezierCurveTo(210+d*63,156,210+d*126,141,210+d*130,226);
        ctx.bezierCurveTo(210+d*154,339,210+d*108,418,210+d*130,509);
        for(const y of [234,378,513]){
          ctx.moveTo(210,y);ctx.bezierCurveTo(210+d*38,y+19,210+d*89,y-14,210+d*129,y);
        }
      }
      ctx.stroke();
    }
    ctx.restore();
    if(lv(9)&&city().trip){
      const away=city().trip.left>0,t=prefs.calm?0:time;
      const x=away?389:353,y=top+h*(away?.955:.907);
      for(let k=0;k<4;k++)ellipse(x-10+Math.cos(t+k)*8,y+k*3,9-k,1,'#d5ffff93');
      prop(3,x,y-14+Math.sin(t*2)*1.5,away?31:39);
    }
  }
  const landscape=()=>images[['jade','rose','night'][city().style[0]]];
  function sky(){
    const s=city().style,d=new Date(),h=d.getHours();
    // Visual weather is local and repeats for the same in-game time slot.
    const light=s[4]||(h<6||h>=21?3:h<8||h>=18?2:1);
    const weather=s[5]||[1,2,1,3,1,1,2,1][(d.getDate()+Math.floor(h/3))%8];
    return {light,weather};
  }
  function daylight(x,y,w,h){
    const {light,weather}=sky();
    if(light===2||light===3)rect(x,y,w,h,0,grad(y,y+h,
      light===3?['#021046aa','#18215772','#1c15559e']:['#ff852e91','#ec54254a','#5c225c85']));
    if(weather>1)rect(x,y,w,h,0,weather===3?'#bcedff37':'#15375a29');
  }
  function clouds(x,y,w,h){
    const {weather,light}=sky();
    if(weather===1&&light!==3)return;
    const t=prefs.calm||!detail()?0:time;
    ctx.save();ctx.beginPath();ctx.rect(x,y,w,h);ctx.clip();
    for(let i=1;i<=(h>300?74:28);i++){
      const p=x+(i*127.2+9*Math.sin(i))%w,q=(i*97.1+19*Math.cos(i))%h;
      if(weather===1){if(i%2) spark(p,y+q,1.6+i%3,'#fff9bece')}
      else if(weather===2){
        const v=(q+t*(290+i%3*25))%h;
        path([[p-v*.09,y+v],[p-v*.09-1,y+v+10]],'#d4faffbe',1.1);
      }else ellipse(p+7*Math.sin(t+i),y+(q+t*(22+i%4*6))%h,1+i%3*.47,1+i%3*.47,'#ffffffd9');
    }
    ctx.restore();
  }
  function decor(x,y,scale){
    const id=city().style[3];
    if(!id)return;
    ctx.save();ctx.translate(x,y);ctx.scale(scale,scale);
    ellipse(0,9,20,6,'#13261858');
    if(id===1||id===2){
      prop(id===1?1:4,0,-6,42);
      if(id===1)for(const side of [-1,1])for(let j=0;j<4;j++){
        const u=side*(j*4+5),v=8-j;
        ellipse(u,v,3.7,2.9,'#378537');ellipse(u,v-2,1.9,1.9,j%2?'#fe5173':'#ffffda');
      }
    }else{
      rect(-8,5,16,6,2,'#b88035','#ffe59b');
      rect(-2,-13,4,20,1,'#50223e');
      glow(0,-15,32,'#ffab1dfc');
      rect(-8,-23,16,19,6,'#ff6436','#ffc448',2);
      ellipse(0,-14,4,9,'#ffe876');
      path([[-12,-22],[0,-30],[12,-22]],'#502141');
      ellipse(0,-29,2.8,2.8,gold);spark(0,-13,6,white);
    }
    ctx.restore();
  }
  function sample(x,y,w,h){
    ctx.save();rounded(x,y,w,h,13);ctx.clip();
    ctx.drawImage(images.courtyard,x,y,w,h*1.35);
    if(city().style[0]){ctx.globalAlpha=.68;ctx.drawImage(landscape(),x,y,w,h*1.35);ctx.globalAlpha=1}
    daylight(x,y,w,h);
    for(const d of [-1,1])decor(x+w/2+99*d,y+h*.73,1.5);
    building(0,x+w/2,y+h*.585,h*.90,lv(0));
    clouds(x,y,w,h);ctx.restore();
    rect(x,y,w,h,13,'#00000000','#ffd885',1.5);
  }
  function flag(x,y,c,live=false){
    const dx=live?Math.sin(time*1.9+x)*2:0;
    path([[x,y],[x,y+27]],'#754820',2);ellipse(x,y,2.6,2.6,gold);
    path([[x,y+2],[x+18,y+7+dx],[x+13,y+10+dx],[x+18,y+16+dx],[x,y+13]],c);
    path([[x+1,y+3],[x+16,y+7+dx]],'#ffea9c',1.2);
  }
  function prop(id,x,y,w){
    ctx.drawImage(images.district,id%3*192,Math.floor(id/3)*192,192,192,x-w*.5,y-w*.5,w,w);
  }
  let roof;
  function castle(n,skin,w,royal){
    const id=royal?5:Math.max(0,Math.min(n-1,4)),box=[id%3*320,Math.floor(id/3)*320,320,320];
    if(!skin){ctx.drawImage(images.royals,...box,-w/2,39-w,w,w);return}
    if(!roof||roof.id!==id||roof.skin!==skin){
      const image=document.createElement('canvas');image.width=image.height=320;
      const brush=image.getContext('2d');brush.drawImage(images.royals,...box,0,0,320,320);
      const pixels=brush.getImageData(0,0,320,320),data=pixels.data;
      for(let p=0;p<data.length;p+=4){
        const r=data[p],g=data[p+1],b=data[p+2];
        if(b<=r+16||b<=g+8)continue;
        if(skin===1){data[p]=r*.65;data[p+1]=b;data[p+2]=g*1.15}
        else{data[p]=b*1.16;data[p+1]=r*.78;data[p+2]=g*.80}
      }
      brush.putImageData(pixels,0,0);roof={skin,id,image};
    }
    ctx.drawImage(roof.image,-w/2,39-w,w,w);
  }
  function building(i,x,y,size,n){
    ctx.save();ctx.translate(x,y);ctx.scale(size/100,size/100);
    const live=n&&!prefs.calm&&detail(),t=live?time:0,night=sky().light===3;
    const banner=['#1976e2','#ed3049','#fcb622','#a547e8'][city().style[2]];
    const royal=n&&skinActive('royal_court');
    ellipse(0,32,42,10,'#27172949');ellipse(0,31,34,7,'#210e2080');
    if(!n){
      prop((i+1)%3,0,-1,78);
      if(lv(0)>1)prop(2,23,16,42);
      ctx.restore();return;
    }
    if(night||royal)glow(0,-1,57,night?'#ffad46c5':'#ffe4739f');
    if(i===0)castle(n,city().style[1],100,royal);
    else{
      const w=85+n*3,j=i-1;
      if(n>=3)prop(5,-31,-3,49);
      if(n>=5)prop(5,32,-1,46);
      if(i===2&&live)for(let index=0;index<3;index++){
        const v=(t*.57+index/3)%1;
        ctx.globalAlpha=.43*(1-v);ellipse(16+v*10,-30-v*27,3+5*v,4+4*v,'#fff4d5');
      }
      ctx.globalAlpha=1;
      ctx.drawImage(images.civics,j%3*284,Math.floor(j/3)*284,284,284,-w/2,39-w,w,w);
      if(n>=4&&i!==9)prop(4,30,22,31);
      if(n>=2)flag(-w*.31,-32,banner,live);
      if(live&&[1,2,3,6,8].includes(i)){
        const col=['','#ffdc59','#ff9134','#d9aaff','','','#acff73','','#ffffba'][i];
        glow(0,-1,12+3*Math.sin(t*3+i),col+'73');
        spark(13*Math.sin(i),-13+3*Math.cos(t*2+i),3.6,col);
      }
    }
    if(!i)for(const d of [-1,1])flag(d*34,-28,banner,live);
    if(night)glow(0,21,19,'#ffad50a0');
    if(royal){
      for(const d of [-1,1]){prop(5,d*37,12,49);spark(d*37,-8,6,gold)}
      relicArt(14,0,17,23);
    }
    ctx.restore();
  }
  function throne(){
    const k=city(),n=lv(0),cost=K.price(k,0),reason=K.gate(k,0),y=H-256;
    buttons.length=0;
    backdrop(images.chamber,0,0,W,H);
    if(panorama){
      hit('endPanorama',0,0,W,H,()=>panorama=false);
      button('hallMenu',113,H-64,194,44,tr('بازگشت به تالار','Show controls'),()=>panorama=false,'blue',16);
      return;
    }
    ctx.fillStyle=grad(0,H,['#040d24d6','#09143100','#09143100','#06132ba1','#050e23']);
    ctx.fillRect(0,0,W,H);
    for(const d of [-1,1]){
      const pulse=prefs.calm?0:Math.sin(5*time+d);
      glow(210+d*128,H*.436,34+4*pulse,'#ffd35993');
    }
    rect(12,12,396,88,18,'#051838dc','#f6c767',1.3);
    button('closeCity',348,21,48,40,'‹',back,'blue');
    label(tr('تالار تخت','THRONE ROOM')+'  •  '+tr('سطح ','Lv. ')+num(n),182,42,21,gold,283);
    amounts(k.stock,210,78,370);
    button('panorama',122,y-47,176,39,tr('نمای کامل تالار','View throne room'),()=>panorama=true,'dark',15);
    rect(14,y,392,241,19,'#051832ee','#dcb870',1.6);
    const built=k.levels.filter(Boolean).length;
    label(tr('ساختمان‌ها  ','Buildings  ')+num(built)+' / '+num(10),210,y+23,16,white,350);
    if(cost){
      label(tr('ارتقا','Cost'),64,y+58,15,aqua,64);amounts(cost,240,y+58,272,true);
    }else label(tr('قلعه در بالاترین سطح است','Citadel at maximum level'),210,y+56,16,gold);
    button('raise',32,y+82,356,44,!cost?tr('سطح نهایی','Maximum level'):reason?tr('منابع کافی نیست','Need supplies'):
      tr('ارتقای قلعه به سطح ','Upgrade citadel to level ')+num(n+1),()=>{
      if(!K.raise(k,0)){show(!cost?tr('حداکثر سطح','Maximum level'):tr('کمبود منابع','Need supplies'));return}
      raised=0;stamp=time;act(true,tr('قلعه ارتقا یافت','Citadel upgraded'));
    },reason?'dark':'green',17);
    Council.menu(y+122,1,true);
  }
  function draw(){
    if(Council.live()){Council.battlefield();return}
    if(site===0&&!Council.active()){
      throne();if(time<expiry){rect(25,H-310,370,39,12,navy,gold);label(message,210,H-290,16,white,347)}
      return;
    }
    const k=city(),top=94,h=H-top-92;
    terrain(top,h);
    daylight(0,top,W,h);
    for(const x of [146,274])for(const ratio of [.266,.49,.735])decor(x,top+h*ratio,Math.min(1,h/630));
    if(sky().light===3)for(const [x,f] of plots)glow(x,top+f*h,63,'#ffb53c9e');
    rect(0,0,W,top,0,grad(0,top,['#203f63','#07172d']),'#d2aa56',2);
    button('cityBack',13,8,47,39,'‹',back,'dark');
    button('cityHelp',360,8,47,39,tr('؟','?'),()=>open(10),'dark');
    label(tr('قلمرو من','MY KINGDOM')+'   •   '+tr('سطح ','Lv. ')+num(lv(0)),210,28,21,gold,280);
    for(let i=0;i<3;i++)rect(12+i*134,57,128,29,12,'#071529','#3c6282');
    amounts(k.stock,210,72,402);
    for(let i=0;i<plots.length;i++){
      const [x,ratio]=plots[i],y=top+ratio*h,n=lv(i);
      const span=Math.min(h*(i?.19:.22),i?116:133);
      const locked=i>=K.available;
      building(i,x,y,span,n);
      const base=y+span*.365;
      if(!prefs.calm&&raised===i&&time-stamp<1){
        const d=time-stamp;
        for(let a=0;a<9;a++)spark(x+Math.sin(5*a)*48,y-d*68+Math.cos(2*a)*24,11*(1-d),gold)
      }
      rect(x-60,base-8,120,27,11,n?'#112743f5':'#362b21e6',n?'#fcd475':'#f3cea5',1.5);
      label(name(K.names[i]),x+9,base+5,14,white,93);
      ellipse(x-48,base+5,13,13,n?'#20446c':locked?'#453e36':'#337b38',gold,1.4);
      label(n?num(n):locked?'…':'+',x-48,base+5,16,n?gold:white,21);
      if(ready(i)||i===9&&k.trip?.left===0){
        const arrow=y-(i?22:7);
        ellipse(x+45,arrow,10,10,'#287b35','#ffed96',1.3);
        if(i===9&&k.trip?.left===0)label('!',x+45,arrow,15,white,18);
        else{
          path([[x+40,arrow],[x+45,arrow-5],[x+50,arrow]],white,2);
          path([[x+45,arrow-5],[x+45,arrow+5]],white,2);
        }
      }
      hit('plot'+i,x-62,y-span*.59,124,span*.96+20,()=>open(i));
    }
    clouds(0,top,W,h);
    Council.menu(top,h);
    const y=H-89,full=k.crates>=K.capacity(k);
    rect(0,y,W,90,0,grad(y,H,['#193f63','#06162d']),'#e1bc66',2);
    amounts(K.pending(k),136,y+26,249);
    rect(22,y+47,229,7,3,'#011529');
    rect(22,y+47,229*(full?1:k.seconds/30),7,3,'#79ddbd');
    const notice=k.reserve.count?tr('آفلاین  ','Away  ')+num(k.reserve.count)+' / '+num(32):full?tr('انبار پر است','Storage full'):num(30-k.seconds)+tr(' ثانیه تا تولید','s to next batch');
    label(num(k.crates)+tr(' از ',' of ')+num(K.capacity(k))+'   •   '+notice,136,y+69,13,aqua,245);
    button('collect',272,y+17,134,49,tr('برداشت','Collect'),()=>{
      const loot=K.collect(k);
      if(loot)act(true,tr('محصول به انبار منتقل شد','Supplies collected'));
      else show(tr('یک نوبت تولید صبر کن','Wait for a fresh batch'));
    },k.crates||k.reserve.count?'green':'dark');
    if(k.trip){
      const px=331,py=top+.855*h-Math.min(59,h*.104);
      rect(px-49,py-12,100,24,9,'#0b2148',gold);
      label(k.trip.left?num(k.trip.left)+tr(' موج مانده',' waves left'):tr('دریافت جایزه','Claim cargo'),px,py,13,gold,94);
    }
    if(Council.active()){Council.draw();return}
    if(site>=0)details();
    if(time<expiry){
      const z=site<0?H-116:H/2-303;
      rect(32,z-18,356,36,14,'#061629fc','#f3cc74');
      label(message,210,z,15,gold,334);
    }
  }
  const line=(y,txt,color=aqua,size=15)=>label(txt,210,y,size,color,334);
  function details(){
    const i=site,k=city(),n=lv(i),y=(H-546)/2;
    buttons.length=0;rect(0,0,W,H,0,'#030d20c7');
    panel(18,y,384,546);
    button('closeCity',338,y+17,46,39,'‹',back,'dark');
    if(i===10){
      line(y+39,tr('راهنمای قلمرو','KINGDOM GUIDE'),gold,20);
      K.goods.forEach((g,j)=>{gem(j,97+j*113,y+91,13);label(name(g),97+j*113,y+122,15,colors[j])});
      const guide=[
        ['قلعه سقف ارتقای ساختمان‌ها را تعیین می‌کند.','Your citadel sets the level cap for buildings.'],
        ['هر موج دفاع، منابع را مستقیم به انبار می‌فرستد.','Clear waves to earn supplies immediately.'],
        ['پیروزی جایزهٔ بیشتری دارد.','Win battles for a larger reward.'],
        ['در شهر هر ۳۰ ثانیه یک محموله تولید می‌شود.','A batch arrives every 30 seconds in town.'],
        ['آفلاین هر ۱۵ دقیقه یک محموله تا سقف ۸ ساعت.','Away supply comes every 15 min for up to 8 h.'],
        ['برداشت هر دو ذخیره را به انبار می‌فرستد.','Collect moves both supplies to storage.'],
        ['علامت مثبت یعنی زمین آمادهٔ ساخت است.','A plus marks an empty building site.'],
        ['فلش سبز یعنی منابع و سطح لازم را داری.','Green arrows show affordable upgrades.'],
        ['اثر ارتقاها از نبرد تازه آغاز می‌شود.','Upgrades take effect in new battles.'],
        ['طلای شهر از سکه‌های نبرد جداست.','City gold is separate from battle coins.']
      ];
      guide.forEach((g,j)=>line(y+159+j*30,name(g),j%2?aqua:white));
      button('understood',91,y+475,238,46,tr('متوجه شدم','Got it'),back,'green');return;
    }
    building(i,77,y+69,84,n||1);
    label(name(K.names[i]),225,y+38,22,gold,205);
    label(n?tr('سطح ','Level ')+num(n)+tr(' از ۵',' of 5'):tr('زمین آمادهٔ ساخت','Open plot'),225,y+75,16,white,204);
    rect(35,y+118,350,40,13,'#04162ec9','#46739b');amounts(k.stock,210,y+138,331);
    line(y+185,description(i,n),white,16);
    const reason=K.gate(k,i),cost=K.price(k,i);
    const notice={soon:tr('در نسخهٔ بعد','Coming soon'),full:tr('حداکثر سطح','Max level'),castle:tr('اول قلعه را ارتقا بده','Upgrade your citadel first'),cost:tr('کمبود منابع','Need supplies')};
    if(cost){label(tr('هزینه','Cost'),72,y+221,14,aqua,57);amounts(cost,237,y+221,271,true)}
    else line(y+221,notice[reason],gold);
    button('raise',55,y+246,310,44,reason?notice[reason]:n?tr('ارتقا به سطح ','Upgrade to level ')+num(n+1):tr('ساخت ساختمان','Construct'),()=>{
      if(!K.raise(k,i)){show(notice[reason]);return}
      raised=i;stamp=time;act(true,n?tr('ارتقا انجام شد','Upgraded'):tr('ساختمان آماده شد','Building complete'));
    },reason?'dark':'green',17);
    rule(210,y+314,145);
    if(n)actions(i,n,y+325);
    else{
      line(y+367,tr('پس از ساخت','After construction'),gold,17);
      line(y+410,description(i,1));
      button('leavePlot',72,y+463,276,47,tr('بازگشت به شهر','Return to town'),back,'blue');
    }
  }
  function pickHero(y){
    cycle(y+32,'',Heroes.roster.length);
    heroArt(choice,135,y+32,63,Heroes.rank(prefs.xp[choice]));
    label(name(Heroes.roster[choice][0]),244,y+21,17,white,142);
    label(tr('سطح ','Level ')+num(Heroes.rank(prefs.xp[choice])),244,y+50,15,gold,136);
  }
  function cycle(y,title,count,second=false){
    const move=d=>{if(second)sub=(sub+d+count)%count;else choice=(choice+d+count)%count;expiry=0};
    const prefix=second?'family':'choice';
    button(prefix+'Left',46,y-20,46,38,'‹',()=>move(-1),'dark');
    button(prefix+'Right',328,y-20,46,38,'›',()=>move(1),'dark');
    line(y,title,white,17);
  }
  function study(y,r,start){
    const can=r<lv(site);
    if(can)amounts(K.studyCost(r),210,y+127,258,true);
    button('study',75,y+151,270,42,can?tr('پژوهش','Research'):r===5?tr('بالاترین سطح','Max level'):tr('ابتدا ساختمان را ارتقا بده','Upgrade building first'),()=>{
      if(can)act(start(),tr('پژوهش کامل شد','Research complete'));
    },can?'purple':'dark',16);
  }
  function description(i,n){
    if(i===0)return tr('ظرفیت تولید  ','Batch capacity  ')+num(K.capacity(city()))+tr(' محموله',' batches');
    if(i===1)return n?tr('طلای هر موج  ','Gold per wave  ')+num(14+3*n):tr('تولید بیشتر طلا در شهر و میدان نبرد','Boost gold in town and on the battlefield');
    if(i===2)return tr('ساخت و تقویت تجهیزات در شش مجموعه','Craft and temper gear across six families');
    if(i===3)return tr('پژوهش در جادوی یخبندان و شهاب','Study Blizzard and Meteor');
    if(i===4)return tr('انتخاب و تقویت مدافعان دروازه','Choose and strengthen a gate squad');
    if(i===5)return tr('آموزش هشت قهرمان با منابع شهر','Train eight heroes with city resources');
    if(i===6)return tr('تقویت ضربهٔ ۲۷ ترکیب عنصری','Boost 27 elemental reactions');
    if(i===7)return tr('مبادله با نرخ بهتر در هر سطح','Exchange resources at better rates each level');
    if(i===8)return tr('یک موهبت برای شروع نبرد انتخاب کن','Choose one blessing for new battles');
    if(i===9)return tr('اعزام قهرمان ذخیره برای جمع‌آوری منابع','Send a reserve hero to gather supplies');
    return name(K.names[i]);
  }
  function actions(i,n,y){
    const k=city();
    if(i===8){
      const buffs=[[['خزانهٔ خورشید','Sun Treasury'],['سکهٔ آغاز نبرد','Starting coins'],15*n],
        [['شوق نبرد','Battle Spirit'],['انرژی آغازین قهرمان','Starting hero energy'],10*n],
        [['یخ ابدی','Permafrost'],['درصد کندی دشمن در آغاز هر موج','% slow at the start of each wave'],25]];
      const [title,what,amount]=buffs[choice];
      cycle(y+20,name(title),3);
      line(y+74,name(what)+'   '+num(amount),gold,17);
      line(y+110,choice===2?num(1+n)+tr(' ثانیه در هر موج',' seconds per wave'):tr('این موهبت برای نبرد تازه فعال می‌شود','Applies at the start of a fresh battle'));
      button('bless',67,y+145,286,46,k.blessing===choice?tr('موهبت فعال','Active blessing'):tr('انتخاب موهبت','Select blessing'),()=>{
        k.blessing=choice;act(true,tr('موهبت انتخاب شد','Blessing selected'))
      },k.blessing===choice?'dark':'purple',16);
    }
    if(i===9){
      const t=k.trip,route=t?t.route:sub;
      const {loot,xp}=K.cargo(t?t.rank:n,route,t?t.boost:k.tech[11]);
      if(t){
        heroArt(t.hero,92,y+34,65,Heroes.rank(prefs.xp[t.hero]));
        label(name(Heroes.roster[t.hero][0])+'   •   '+name(K.routes[route][0]),247,y+17,16,white,223);
        rect(142,y+42,210,10,5,'#051a32');
        rect(142,y+42,Math.max(1,210*(1-t.left/K.routes[route][1])),10,5,'#6ce1c3');
        line(y+86,t.left?num(t.left)+tr(' موج دیگر در نبرد تمام کن',' more waves to clear in battle'):tr('کشتی به بندر برگشت','Ship returned to port'),gold);
        amounts(loot,174,y+119,238);label(num(xp)+tr(' تجربه',' XP'),338,y+119,13,aqua,74);
        button('claimTrip',63,y+147,294,45,t.left?tr('بازگشت به شهر','Back to town'):tr('دریافت پاداش','Claim cargo'),()=>{
          if(t.left){back();return}
          if(K.claim(k,prefs)){open(9);act(true,tr('محموله و تجربه دریافت شد','Cargo and experience claimed'))}
        },t.left?'blue':'green',16);
      }else{
        pickHero(y);
        cycle(y+86,name(K.routes[route][0])+'   •   '+num(K.routes[route][1])+tr(' موج',' waves'),3,true);
        amounts(loot,174,y+128,238);label(num(xp)+tr(' تجربه',' XP'),338,y+128,13,aqua,74);
        const held=!Capital.available(prefs,choice,saved?.hero?.id);
        button('sail',59,y+154,302,41,held?tr('قهرمان دیگری انتخاب کن','Choose a reserve hero'):tr('اعزام تا پایان مأموریت','Send until mission ends'),()=>{
          if(!held)act(K.sail(k,prefs,choice,sub,saved?.hero?.id),tr('کشتی حرکت کرد','Ship departed'));
        },held?'dark':'green',16);
      }
    }

    if(i===6){
      const [a,b,title]=Fusions[choice],r=k.research[choice];
      cycle(y+21,name(title),Fusions.length);
      line(y+66,name(Towers[a].name)+'    +    '+name(Towers[b].name),white,16);
      line(y+97,tr('افزایش قدرت ترکیب  ','Fusion hit bonus  ')+num(r*6)+'%    •    '+tr('سطح ','Lv. ')+num(r),gold);
      study(y,r,()=>K.research(k,choice));
    }
    if(i===7){
      const {from,to,give,get}=K.rate(k,choice);
      cycle(y+21,tr('پیشنهاد ','Offer ')+num(choice+1)+tr(' از ۶',' of 6'),6);
      label(tr('پرداخت','Give'),124,y+66,14,aqua);label(tr('دریافت','Receive'),296,y+66,14,aqua);
      for(const [x,j,v] of [[124,from,give],[296,to,get]]){
        gem(j,x-53,y+104,13);
        label(num(v)+' '+name(K.goods[j]),x+13,y+104,17,colors[j],94);
      }
      path([[188,y+103],[230,y+103],[221,y+96],[230,y+103],[221,y+110]],gold,2.5);
      button('trade',74,y+146,272,46,tr('انجام معامله','Trade'),()=>act(K.trade(k,choice),tr('معامله انجام شد','Trade complete')),k.stock[from]>=give?'green':'dark');
    }

    if(i===4){
      cycle(y+22,choice?tr('تیراندازان','Archers'):tr('سپر‌داران','Shield Guard'),2);
      line(y+68,choice?tr('ضربهٔ پایانی به هر دشمن در نزدیکی دژ','One shot per enemy approaching the keep'):tr('جذب آسیب دژها در هر نبرد','Absorb damage across all keeps per battle'));
      line(y+106,(choice?tr('قدرت تیر  ','Arrow power  '):tr('ظرفیت سپر  ','Shield capacity  '))+num(choice?15*n:2*n),gold,18);
      button('squad',70,y+146,280,46,k.squad===choice?tr('گروه فعال','Active squad'):tr('اعزام به دروازه','Assign to gate'),()=>{
        k.squad=choice;act(true,tr('گروه آمادهٔ دفاع است','Squad ready'));
      },k.squad===choice?'dark':'green',16);
    }
    if(i===5){
      pickHero(y);
      const points=K.lesson(k,prefs,choice);
      line(y+89,tr('تجربهٔ فعلی  ','Current XP  ')+num(prefs.xp[choice])+tr(' از ۲۹۰۰',' of 2900'),aqua);
      if(points)amounts(K.tuition,210,y+124,238,true);
      button('lesson',64,y+149,292,44,points?tr('آموزش برای ','Train for ')+num(points)+tr(' تجربه',' XP'):Capital.away(k,choice)?tr('قهرمان در مأموریت است','Hero on mission'):tr('حداکثر سطح قهرمان','Max hero level'),()=>{
        if(points)act(K.train(k,prefs,choice),tr('آموزش کامل شد','Training complete'));
      },points?'purple':'dark',16);
    }

    if(i===2){
      const p=prefs.profile,gear=Treasury.stock(p,sub)[choice];
      const r=K.temperRank(p,sub,choice),cost=K.temperCost(k,r);
      cycle(y+19,name(Treasury.sets[sub]),6,true);
      cycle(y+70,'',6);
      label(name(itemNames[choice]),230,y+70,16,white,146);
      relicArt(choice,123,y+69,44);
      line(y+112,tr('تکه‌ها ','Shards ')+num(p.dust)+'   •   '+(r<0?tr('وسیلهٔ قابل تقویت نداری','No gear to temper'):name(qualityNames[r])+' × '+num(gear[r])+'   •   '+tr('بعدی ','Next ')+name(qualityNames[r+1])),r<0?aqua:qualityColors[r]);
      button('forge',39,y+146,153,46,tr('ساخت با ۸ تکه','Craft · 8 shards'),()=>act(Treasury.craft(p,choice,sub),tr('به خزانه اضافه شد','Added to treasury')),p.dust>=8?'blue':'dark',15);
      button('temper',201,y+146,180,46,cost?tr('تقویت','Temper')+'   '+num(cost[0])+tr(' طلا',' gold')+'   '+num(cost[2])+tr(' بلور',' gems'):r>=0?tr('آهنگری را ارتقا بده','Upgrade forge'):tr('تجهیزات بساز','Craft gear first'),()=>act(K.temper(k,p,sub,choice),tr('کیفیت تجهیزات بهتر شد','Equipment upgraded')),cost?'orange':'dark',14);
    }
    if(i===3){
      cycle(y+22,choice?tr('شهاب','Meteor'):tr('یخبندان','Blizzard'),2);
      const r=k.magic[choice];
      line(y+68,tr('سطح جادو  ','Spell level  ')+num(r)+tr(' از ۵',' of 5'),gold,17);
      line(y+99,choice?tr('هر سطح، ۵٪ آسیب بیشتر و ۱ ثانیه بازیابی سریع‌تر','Each level adds 5% damage and cuts cooldown by 1s'):tr('هر سطح، ۰٫۳ ثانیه انجماد بیشتر و ۱ ثانیه بازیابی سریع‌تر','Each level adds 0.3s of frost and cuts cooldown by 1s'));
      study(y,r,()=>K.study(k,choice));
    }

    if(i===1){
      line(y+17,tr('تولید هر ۳۰ ثانیه در شهر','Output every 30 seconds in town'),gold,17);
      amounts(K.yieldOf(city()),210,y+57,300);
      line(y+103,i?tr('هر سطح معدن، ۸ طلا در شهر و ۳ طلا در موج می‌دهد','Each level adds 8 per batch and 3 per wave'):tr('سطح ساختمان‌ها نمی‌تواند از قلعه بیشتر شود','Buildings cannot exceed your citadel level'));
      line(y+140,i?tr('طلای شهر را برای ساخت و آموزش خرج کن','Spend gold on construction and training'):tr('ارتقا، ظرفیت انبار و تولید سنگ را بیشتر می‌کند','Upgrade to store more batches and produce more stone'));
      line(y+175,num(city().levels.filter(Boolean).length)+tr(' ساختمان از ۱۰ ساختمان ساخته شده',' of 10 buildings complete'),white);
    }
  }
  return {sample,landscape,entry,back,draw,tick,amounts,building,idle:()=>!Council.live()&&(raised<0||site>=0||prefs.calm)};
})();
