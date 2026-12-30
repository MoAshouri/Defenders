'use strict';
const products=[
  ['founders_banner',['نشان بنیان‌گذار','Founders’ standard'],['پرچم طلایی و نشان ویژهٔ فرمانده','Golden banner and commander crest'],'#ffcd6c'],
  ['aurora_heroes',['شفق قطبی','Aurora guard'],['ظاهر فیروزه‌ای برای هر ۱۶ قهرمان','Turquoise regalia for all sixteen heroes'],'#71ffec'],
  ['ember_towers',['آتش سلطنتی','Royal embers'],['ظاهر مسی و نشان شعله برای برج‌ها','Copper plating and fire sigils for towers'],'#ff9d62'],
  ['royal_court',['دربار زرین','Royal court'],['قلعهٔ تاج‌دار، برجک‌ها و نشان دربار','Crowned citadel, turrets and royal crests'],'#ffdd88'],
  ['royal_bundle',['گنجینهٔ سلطنتی','Royal treasury'],['هر چهار پوستهٔ اصلی در یک بسته','All four original cosmetics in one set'],'#ffd678'],
  ['supporter_pack',['حامی قلمرو','Patron of the realm'],['قاب بال‌دار و تاج اختصاصی فرمانده','A winged frame and a royal crown for your profile'],'#ff93b8'],
  ['season_bundle',['سال افسانه‌ها','Year of legends'],['هر چهار مسیر ویژه و ۱۲ مأموریت افسانه‌ای','Four premium passes and 12 legendary chapters'],'#d1adff']
];
// Stable IDs are appended to the existing catalogue so old favourites remain valid.
const heroProducts=[
  ['hero_epic',['گارد سرخ','Crimson guard'],['۱۶ لباس حماسی، قابل کسب با پایان فصل سوم هر داستان','16 Epic looks. Also earned in each third chapter.'],'#ff9570'],
  ['hero_legendary',['سپاه آسمان','Celestial guard'],['۱۶ لباس افسانه‌ای متحرک، قابل کسب در سطح ۶۰ هر قهرمان','16 animated Legendary looks. Also earned at hero level 60.'],'#ffe899'],
  ['hero_voices',['فریاد نبرد','Battle cries'],['۱۶ فریاد انگلیسی قدرت نهایی، قابل کسب در فصل دوم هر داستان','16 English ultimate calls. Also earned in chapter two.'],'#a8efed'],
  ['hero_fx',['مهر ستارگان','Astral seals'],['۱۶ جلوهٔ نهایی، قابل کسب با پیروزی در نبرد دو قهرمان','16 ultimate effects. A duo victory also unlocks both heroes’ effects.'],'#d5a4ff'],
  ['hero_saga',['پس‌گفتارها','After the oath'],['۱۶ پس‌گفتار پس از فصل سوم، قابل تهیه با تکه‌های بازی','16 epilogues after chapter three. Also available for shards.'],'#ffdc72']
];
const bundles=()=>({royal_bundle:products.slice(0,4).map(p=>p[0]),season_bundle:Seasons.products});
function earnedHeroes(sku){
  if(!sku.startsWith('hero_'))return 0;
  return prefs.legends.filter((a,i)=>sku==='hero_epic'?a.chapter>=3:sku==='hero_legendary'?Heroes.rank(prefs.xp[i])===60:
    sku==='hero_voices'?a.chapter>=2:sku==='hero_fx'?a.duo:sku==='hero_saga'&&(a.extra||a.chapter===4)).length;
}
function canOrder(sku){
  const price=market.prices[sku];
  return !!window.DefendersMarket&&market.status==='ready'&&typeof price==='string'&&!!price.trim()&&
    ([...products,...heroProducts].some(p=>p[0]===sku)||Seasons.products.includes(sku))&&!market.owned.includes(sku)&&earnedHeroes(sku)<16&&
    !bundles()[sku]?.some(k=>market.owned.includes(k));
}
const market={owned:[],prices:{},status:'direct',vendor:'',index:0,original:false,preview:'',pick:0,tier:0,actual:false};
function savings(id){
  if(!canOrder(id)||!bundles()[id])return 0;
  const ids=[id,...bundles()[id]],units=market.amounts||{};
  if(!ids.every(k=>canOrder(k)&&Array.isArray(units[k])&&/^[A-Z]{3}$/.test(units[k][0])&&
    units[k][0]===units[id][0]&&Number.isSafeInteger(units[k][1])&&units[k][1]>0))return 0;
  const sum=ids.slice(1).reduce((v,k)=>v+units[k][1],0);
  return Number.isSafeInteger(sum)?Math.max(0,Math.floor((sum-units[id][1])*100/sum)):0;
}
window.marketUpdate=(vendor,status,owned,prices,amounts)=>{
  const known=new Set([...[...products,...heroProducts].map(row=>row[0]),...Seasons.products]);
  market.vendor=vendor;
  market.status=['ready','loading','unavailable'].includes(status)?status:'unavailable';
  const sets=bundles();
  const receipts=Array.isArray(owned)?owned.filter(id=>known.has(id)):[];
  market.owned=[...new Set(receipts.concat(...receipts.map(k=>sets[k]||[])))];
  market.amounts=market.status==='ready'?amounts:null;
  market.prices=market.status==='ready'&&prices?prices:{};
  if(market.restoring&&market.status!=='loading'){
    market.restoring=false;
    inform(market.status!=='ready'?tr('اتصال برقرار نشد','Store unavailable'):receipts.length?
      tr('خریدهای بازیابی‌شده  ','Restored orders  ')+num(new Set(receipts).size):tr('خرید قبلی پیدا نشد','No previous purchases'),2.5);
  }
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
