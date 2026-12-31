'use strict';
// Redraw a postcard from result data. Never capture the WebView or room UI.
const Postcard=(()=>{
  let data=null,preview=null,publicNames=false,skin=0,problem='',cool=0;
  const ready=()=>!!data;
  function open(match,title){
    data=match?{match,title}:{stage:state.level,hero:state.hero.id,stars:starsWon(),wave:state.wave,
      kills:state.kills,hp:state.hp,seconds:Math.floor(state.clock),difficulty:state.difficulty,secret:state.secret};
    publicNames=false;skin=0;problem='';preview=null;cool=0;cancelTouch();
  }
  function close(){preview=data=null;cancelTouch()}
  function design(d){
    const m=d.match,c=m?0:Realms[d.stage].chapter,accent=skin?['#7efafa','#30788e','#0b2640']:['#ffdc83','#83413a','#1b1845'];
    ctx.fillStyle=grad(0,525,accent);ctx.fillRect(0,0,420,525);
    ctx.drawImage(images.cover,0,0,images.cover.width,images.cover.height*.53,0,0,420,334);
    rect(0,176,420,350,0,grad(176,526,['#0b183300',accent[2],accent[2],'#050f21']));
    const highlight=accent[0],tag=m?name(Duo.modes[m.mode]):name(Chapters[c]);
    label(tag,210,224,16,white,285);
    label(m?d.title:d.secret?name(Chronicle.zones[c][0]):name(Realms[d.stage].name),210,258,31,highlight,377);
    const subtitle=m?name(m.map):tr('مرحله ','Stage ')+num(d.stage+1)+'   •   '+name(Chronicle.modes[d.difficulty]);
    label(subtitle,210,292,16,white,368);
    const team=m?m.teams:[d],N=team.length;
    team.forEach((a,j)=>{
      const cx=N===1?210:114+192*j,w=N===1?356:180,col=j?'#ffadbb':'#80e6ff';
      rect(cx-w/2,317,w,126,16,'#081930dd',col+'8f',1.3);
      const title=m&&publicNames?a.name:name(Heroes.roster[a.hero][0]);
      const hx=N===1?105:cx-49;
      glow(hx,362,48,col+'44');heroArt(a.hero,hx,364,N===1?102:78,10);
      label(title,cx+(N===1?48:35),348,17,col,N===1?180:92);
      label(num(a.hp)+tr(' جان',' life'),cx+(N===1?48:35),379,16,white,N===1?160:93);
      if(m)label(tr('شکار ','Kills ')+num(a.kills)+'  •  '+tr('موج ','Wave ')+num(a.wave),cx,417,14,white,165);
      else for(let i=0;i<3;i++)star(cx+48+(i-1)*39,414,15,d.stars>i);
    });
    const seconds=m?m.seconds:d.seconds;
    const result=m?m.total===3?tr('دور ','Round ')+num(m.round)+'   ·   '+num(m.score[0])+' – '+num(m.score[1]):tr('نبرد دوستانه','Friendly match'):
      tr('شکار ','Kills ')+num(d.kills)+'   ·   '+tr('موج ','Wave ')+num(d.wave);
    label(result+'    •    '+num(seconds)+tr(' ثانیه',' sec'),210,470,16,highlight,365);
    filigree(210,495,126,highlight);
    rect(7,7,406,511,18,'',highlight,2);
    for(const [x,y] of [[41,159],[351,125],[58,286],[360,285],[192,54]])spark(x,y,6,'#fff4c1');
  }
  function paint(){
    const sheet=document.createElement('canvas'),main=ctx;
    sheet.width=1080;sheet.height=1350;
    try{ctx=sheet.getContext('2d',{alpha:false});ctx.scale(1080/W,1080/W);design(data)}
    finally{ctx=main}
    preview=sheet;
  }
  function share(){
    if(!preview||time<cool)return;
    cool=time+1;
    try{
      const content=preview.toDataURL('image/jpeg',.92);
      if(!content.startsWith('data:image/jpeg;base64,')||!window.MapFiles?.postcard)throw Error('unavailable');
      window.MapFiles.postcard(content.split(',')[1]);
    }catch(e){failure()}
  }
  function failure(){
    problem=tr('ارسال کارت روی این دستگاه در دسترس نیست','Sharing is unavailable on this device');
    pacing.dirty=true;
  }
  function draw(){
    buttons.length=0;
    Jewel.base(tr('کارت نبرد','Battle card'),close);
    if(!preview)paint();
    const h=Math.min(H-234,491),w=h*.8,y=72+(H-234-h)*.42;
    ctx.drawImage(preview,(W-w)/2,y,w,h);
    const v=y+h+13;
    Jewel.cta('cardTone',15,v,data.match?187:390,43,tr('تغییر رنگ','Switch colours'),()=>{skin=1-skin;preview=null},'plum');
    if(data.match)Jewel.cta('showNames',212,v,193,43,publicNames?tr('پنهان کردن نام‌ها','Hide names'):tr('نمایش نام‌ها','Show names'),()=>{publicNames=!publicNames;preview=null},'ink');
    label(problem||(publicNames?tr('نام‌های هر دو بازیکن روی کارت دیده می‌شوند','Both players’ names will be visible'):tr('فقط تصویر بالا فرستاده می‌شود','Only the picture above is shared')),210,v+69,14,problem?'#ffb399':aqua,388);
    Jewel.cta('sendCard',16,v+91,388,49,tr('اشتراک‌گذاری تصویر','Share image'),share,'sun',18);
  }
  return {ready,open,close,draw,failure};
})();
window.cardUnavailable=Postcard.failure;
