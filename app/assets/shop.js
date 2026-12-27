'use strict';
const products=[
  ['founders_banner',['نشان بنیان‌گذار','Founders’ standard'],['پرچم طلایی و نشان ویژهٔ فرمانده','Golden banner and commander crest'],'#ffcd6c'],
  ['aurora_heroes',['شفق قطبی','Aurora guard'],['ظاهر فیروزه‌ای برای هشت قهرمان','Turquoise regalia for all eight heroes'],'#71ffec'],
  ['ember_towers',['آتش سلطنتی','Royal embers'],['ظاهر مسی و نشان شعله برای برج‌ها','Copper plating and fire sigils for towers'],'#ff9d62'],
  ['royal_court',['دربار زرین','Royal court'],['بال‌های طلایی و نشان سلطنتی برای بناهای شهر','Golden wings and royal crests for town buildings'],'#ffdd88']
];
const market={owned:[],prices:{},status:'direct',vendor:'',index:0,original:false,preview:''};
window.marketUpdate=(vendor,status,owned,prices)=>{
  const known=new Set([...products.map(row=>row[0]),...Seasons.products]);
  market.vendor=vendor;
  market.status=['ready','loading','unavailable'].includes(status)?status:'unavailable';
  market.owned=Array.isArray(owned)?[...new Set(owned.filter(id=>known.has(id)))]:[];
  market.prices=market.status==='ready'&&prices?prices:{};
  if(market.pending&&market.status!=='loading'){
    const sku=market.pending;
    market.pending='';
    const ok=market.owned.includes(sku);
    if(market.status==='ready')inform(ok?tr('خرید بازیابی شد','Item unlocked'):tr('خرید کامل نشد','Purchase not completed'),2.5);
  }
  pacing.dirty=true;
};
function requestPurchase(id){
  const bridge=window.DefendersMarket;
  if(!bridge||market.status!=='ready'||!market.prices[id]||market.owned.includes(id)||
    !products.some(p=>p[0]===id)&&!Seasons.products.includes(id))return false;
  market.pending=id;market.status='loading';
  try{bridge.purchase(id);return true}
  catch(_){window.marketUpdate(market.vendor,'unavailable',market.owned,null);return false}
}
function skinActive(sku){
  return market.preview?market.preview===sku:market.owned.includes(sku)&&prefs.skins?.[sku];
}
function skinSeal(x,y,w,color){
  ctx.save();ctx.translate(x,y);ctx.scale(w/100,w/100);
  for(const d of [-1,1]){
    ctx.save();ctx.scale(d,1);
    path([[20,39],[44,2],[43,23],[49,19],[40,38],[24,45]],'#281731');
    path([[24,39],[42,10],[39,30],[45,25],[38,36],[24,43]],color);
    path([[26,39],[40,19],[36,34]],'#fff7d4');ctx.restore();
  }
  spark(0,-41,6,color);ctx.restore();
}
function standard(x,y,s){
  ctx.save();ctx.translate(x,y);ctx.scale(s/100,s/100);
  path([[-32,-50],[32,-50],[32,31],[0,52],[-32,31]],'#ffcf69');
  path([[-28,-46],[28,-46],[28,29],[0,46],[-28,29]],'#941738');
  path([[-23,-44],[23,-44],[23,24],[0,39],[-23,24]],'#481339');
  star(0,-7,22,true);spark(0,23,6,gold);ctx.restore();
}
function shopView(){
  sceneBase(tr('بازار سلطنتی','ROYAL STORE'),()=>page='home');
  const [id,title,info,col]=products[market.index],owned=market.owned.includes(id),worn=skinActive(id);
  const bottom=H-204,cy=(bottom+142)/2,span=Math.min(176,(bottom-212)*.74);
  products.forEach(([sku,title],i)=>{
    const x=12+i*100;
    button('sku'+i,x,91,95,62,'',()=>{market.index=i;market.original=false},i===market.index?'purple':'dark',13);
    const cx=x+47;
    if(i===0)standard(cx,108,26);
    if(i===1)heroShield(cx,108,27);
    if(i===2)Bastion.preview(1,3,0,cx,108,26);
    if(i===3)City.building(0,cx,111,23,prefs.kingdom.levels[0]);
    label(name(title),cx,136,13,white,87);
    if(market.owned.includes(sku))star(99+i*100,98,8,true);
  });
  panel(16,161,388,bottom-149);
  label(name(title),210,198,24,col,331);
  glow(210,cy,span*1.1,col+'78');
  for(let i=0;i<16;i++){
    const a=TAU*i/16+(prefs.calm?0:time*.2);
    spark(210+Math.cos(a)*span*.75,cy+Math.sin(a)*span*.47,2+i%4,col);
  }
  try{
  market.preview=market.original?'default':id;
  if(!market.index){profileBadge(210,cy,span*.36);if(!market.original)standard(210+span*.32,cy+span*.14,span*.63)}
  if(market.index===1)heroArt(prefs.active,210,cy,span);
  if(market.index===2)Bastion.preview(1,3,0,210,cy,span*.94);
  if(market.index===3)City.building(0,210,cy+span*.07,span,prefs.kingdom.levels[0]);
  }finally{market.preview=''}
  label(name(info),210,bottom-45,16,white,341);
  label(tr('دائمی   •   فقط ظاهری','Permanent   •   Cosmetic only'),210,bottom-16,14,aqua,340);
  const buy=!!window.DefendersMarket&&market.status==='ready'&&!!market.prices[id];
  const text=owned?(worn?tr('بازگردانی ظاهر اصلی','Use original'):tr('فعال کردن','Equip')):
    buy?tr('خرید   ','Buy   ')+market.prices[id]:market.original?tr('نمایش پوسته','Preview skin'):tr('مقایسه با ظاهر اصلی','Compare with original');
  button('buy',27,H-168,366,53,text,()=>{
    if(owned){
      prefs.skins??={};prefs.skins[id]=!worn;write('options',prefs);
    }else if(buy)requestPurchase(id);
    else market.original=!market.original;
  },owned?'green':buy?'orange':'blue',19);
  if(window.DefendersMarket)button('restore',89,H-101,242,42,tr('بازیابی خریدها','Restore purchases'),()=>window.DefendersMarket.restore(),'blue',16);
  else button('seePass',40,H-101,340,43,tr('نمایش فصل‌ها   •   خرید غیرفعال است','View seasons   •   Purchases disabled'),()=>Court.open('pass'),'dark',15);
  const states={direct:tr('بدون پرداخت می‌توانی بازی کنی','All stages are free to play'),loading:tr('در حال اتصال…','Connecting…'),
    ready:tr('محصولات خریداری‌شده  ','Owned  ')+num(market.owned.length)+' / '+num(products.length+Seasons.products.length),
    unavailable:tr('اتصال به فروشگاه برقرار نشد','Store unavailable')};
  label(states[market.status],210,H-30,15,gold,356);
}
