'use strict';
const products=[
  ['founders_banner',['نشان بنیان‌گذار','Founders’ standard'],['پرچم طلایی و نشان ویژهٔ فرمانده','Golden banner and commander crest'],'#ffcd6c'],
  ['aurora_heroes',['شفق قطبی','Aurora guard'],['ظاهر فیروزه‌ای برای هشت قهرمان','Turquoise regalia for all eight heroes'],'#71ffec'],
  ['ember_towers',['آتش سلطنتی','Royal embers'],['ظاهر مسی و نشان شعله برای برج‌ها','Copper plating and fire sigils for towers'],'#ff9d62'],
  ['royal_court',['دربار زرین','Royal court'],['قلعهٔ تاج‌دار، برجک‌ها و نشان دربار','Crowned citadel, turrets and royal crests'],'#ffdd88'],
  ['royal_bundle',['گنجینهٔ سلطنتی','Royal treasury'],['هر چهار پوستهٔ اصلی در یک بسته','All four original cosmetics in one set'],'#ffd678'],
  ['supporter_pack',['حامی قلمرو','Patron of the realm'],['قاب بال‌دار و تاج اختصاصی فرمانده','A winged frame and a royal crown for your profile'],'#ff93b8'],
  ['season_bundle',['سال افسانه‌ها','Year of legends'],['هر چهار مسیر ویژه و ۱۲ مأموریت افسانه‌ای','Four premium passes and 12 legendary chapters'],'#d1adff']
];
const bundles=()=>({royal_bundle:products.slice(0,4).map(p=>p[0]),season_bundle:Seasons.products});
function canOrder(sku){
  const price=market.prices[sku];
  return !!window.DefendersMarket&&market.status==='ready'&&typeof price==='string'&&!!price.trim()&&
    (products.some(p=>p[0]===sku)||Seasons.products.includes(sku))&&!market.owned.includes(sku)&&
    !bundles()[sku]?.some(k=>market.owned.includes(k));
}
const market={owned:[],prices:{},status:'direct',vendor:'',index:0,original:false,preview:'',pick:0,tier:0,actual:false};
window.marketUpdate=(vendor,status,owned,prices)=>{
  const known=new Set([...products.map(row=>row[0]),...Seasons.products]);
  market.vendor=vendor;
  market.status=['ready','loading','unavailable'].includes(status)?status:'unavailable';
  const sets=bundles();
  const receipts=Array.isArray(owned)?owned.filter(id=>known.has(id)):[];
  market.owned=[...new Set(receipts.concat(...receipts.map(k=>sets[k]||[])))];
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
  if(!canOrder(id))return false;
  market.pending=id;market.status='loading';
  try{bridge.purchase(id);return true}
  catch(_){window.marketUpdate(market.vendor,'unavailable',market.owned,null);return false}
}
function skinActive(sku){
  return market.preview?market.preview===sku:market.owned.includes(sku)&&prefs.skins?.[sku];
}
// Mask only dyed cloth or lower stonework. A bounded cache keeps each draw off the readback path.
const Wardrobe=(()=>{
  const cache=new Map();
  function material(img,box,key,cloth){
    const label=(cloth?'cloth':'plate')+key;
    if(cache.has(label))return cache.get(label);
    const c=document.createElement('canvas');
    const scale=Math.min(1,(cloth?320:192)/Math.max(box[2],box[3]));
    const w=c.width=Math.round(box[2]*scale),h=c.height=Math.round(box[3]*scale);
    const g=c.getContext('2d',{willReadFrequently:true});g.drawImage(img,...box,0,0,w,h);
    const pixels=g.getImageData(0,0,w,h),p=pixels.data;
    for(let j=0;j<p.length;j+=4){
      if(p[j+3]<120)continue;
      const r=p[j],g=p[j+1],b=p[j+2],hi=Math.max(r,g,b),lo=Math.min(r,g,b);
      const y=Math.floor(j/4/w)/h,x=(j/4%w)/w;
      if(cloth){
        if(y<.43||y>.91||x>.76||hi<32||hi-lo<15)continue;
        if(r>g&&g>b&&r-g<104&&g-b>16||r>179&&g>102&&b>58)continue;
        const stitch=y>.69&&Math.abs(Math.cos(x*15)*.024+.804-y)<.008;
        p[j]=stitch?234:hi*.23;p[j+1]=stitch?242:hi*1.22;p[j+2]=stitch?172:hi*1.18;
      }else{
        if(y<.53||hi<30||hi-lo>72||b>r+58||g>r+39)continue;
        const edge=Math.abs(y-.757-.036*Math.cos(x*TAU))<.014;
        p[j]=edge?255:hi*1.5;p[j+1]=edge?185:hi*.77;p[j+2]=edge?62:hi*.4;
      }
    }
    g.putImageData(pixels,0,0);
    if(cache.size>=28)cache.delete(cache.keys().next().value);
    cache.set(label,c);return c;
  }
  function plate(img,box,key,x,y,w,h){
    if(!skinActive('ember_towers'))ctx.drawImage(img,...box,x,y,w,h);
    else ctx.drawImage(material(img,box,key,false),x,y,w,h);
  }
  return {material,plate};
})();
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
  const bottom=H-204;
  products.forEach(([sku,title],i)=>{
    const x=12+i*100;
    button('sku'+i,x,91,95,62,'',()=>{market.index=i;market.original=false;market.pick=i===1?prefs.active:0;market.tier=0;market.actual=false},i===market.index?'purple':'dark',13);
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
  const count=[1,8,18,10][market.index],pick=market.pick%count;
  const tier=market.index===1?(market.tier%2?20:1):market.index===2?3-market.tier%3:1;
  const obj=[null,Heroes.roster[pick]?.[0],Towers[pick]?.name,Kingdom.names[pick]][market.index];
  const mid=(bottom+150)/2,sz=market.actual?[88,55,[0,50,57,62][tier],100][market.index]:Math.min(131,Math.max(64,bottom-385));
  const side=market.original?0:1;
  for(let a=0;a<2;a++){
    const x=130+160*a;
    rect(x-75,mid-sz*.5-8,150,sz+36,13,'#071c36',a===side?col:'#456487',a===side?2:1);
    glow(x,mid,sz*.65,'#5fa1ca67');
    try{
      market.preview=a?id:'default';
      if(!market.index){
        const w=Math.min(sz,97);ctx.drawImage(images.gates,0,256,256,256,x-w/2,mid-w/2,w,w);
        if(a)standard(x+w*.34,mid-w*.29,w*.37);
      }else if(market.index===1)heroArt(pick,x,mid,sz,tier);
      else if(market.index===2)Bastion.preview(pick,tier,0,x,mid,sz);
      else City.building(pick,x,mid+sz*.08,sz,Math.max(1,prefs.kingdom.levels[pick]));
    }finally{market.preview=''}
    label(a?tr('پوسته','Skin'):tr('اصلی','Original'),x,mid+sz/2+13,14,a===side?col:white,118);
    hit('inspect'+a,x-75,mid-sz*.5-8,150,sz+36,()=>market.original=!a);
  }
  if(count>1)for(const d of [-1,1]){
    const x=d<0?18:360;
    button('model'+d,x,mid-24,42,48,d<0?'‹':'›',()=>market.pick=(pick+count+d)%count,'blue',23);
  }
  const nameLine=obj?name(obj)+'  ·  '+num(pick+1)+' / '+num(count):tr('روی دژ میدان','On the battlefield keep');
  label(nameLine,210,222,15,white,330);
  if(market.index===1||market.index===2){
    const x=38,y=bottom-85;
    button('tier',x,y,165,37,tr('تغییر سطح  ','Change level  ')+num(tier),()=>market.tier++,'dark',14);
  }
  const more=market.index===1||market.index===2;
  button('fieldSize',more?217:113,bottom-85,more?165:194,37,market.actual?tr('نمای بزرگ','Enlarge'):tr('اندازهٔ واقعی','Actual size'),
    ()=>market.actual=!market.actual,'blue',14);
  label(name(info),210,bottom-27,14,white,341);
  label(owned?(worn?tr('فعال','Equipped'):tr('خریداری شده','Owned')):tr('پیش‌نمایش','Preview'),210,bottom-6,12,aqua,300);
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
