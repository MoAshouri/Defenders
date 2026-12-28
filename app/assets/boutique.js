'use strict';
// Only store receipts unlock paid items. Shard purchases live in the save.
// Tier cosmetics are derived from existing claim bits, including older saves.
const Collection=(()=>{
  const local=[
    ['spring_face','avatar',['بانوی بهار','Lady of spring'],['چهرهٔ کماندار نوروز برای فرمانده','Nowruz archer portrait'],1,16,2],
    ['sun_frame','frame',['حلقهٔ خورشید','Sun halo'],['قاب زرین با نشان خورشید','Golden sunburst profile frame'],2,32,3],
    ['moon_trail','aura',['غبار مهتاب','Moon dust'],['رد بنفش ستاره‌ها دور قهرمان در نبرد','Violet stars around your hero in battle'],3,48,3],
    ['frost_win','victory',['جشن برف','Snowfall'],['بارش برف در جشن پیروزی مراحل','Snowfall on campaign victories'],0,64,4],
    ['night_home','theme',['شب جادو','Witching hour'],['هلال ماه و نور بنفش در خانه','Moonlit home with violet lights'],3,80,4]
  ];
  const marks=[
    [10,false,'frame',['قاب فصل','Season frame']],[25,false,'avatar',['چهرهٔ فصل','Season portrait']],
    [50,false,'victory',['جشن پیروزی','Victory flourish']],[10,true,'aura',['هالهٔ قهرمان','Hero aura']],
    [25,true,'theme',['تم خانه','Home theme']],[50,true,'signature',['نشان افتخار','Crest of honour']]
  ];
  const items=products.map(([id,title,info,color],i)=>({id,title,info,color,rank:[4,3,3,4,4,4,4][i],slot:i===5?'frame':id,paid:true}));
  Seasons.products.forEach((id,s)=>{
    const [title,,color]=Seasons.catalog[s];
    items.push({id,title,info:['۵۰ جایزهٔ ویژه و سه مرحلهٔ افسانه‌ای','50 premium rewards and three legendary chapters'],color,rank:4,paid:true,pass:s});
  });
  for(const [id,slot,title,info,s,cost,rank] of local)items.push({id,slot,title,info,s,cost,rank,color:Seasons.catalog[s][2]});
  items.push({id:'star_set',title:['ستاره‌باران','Starlight set'],info:['همهٔ ظاهرهای تکه‌ای با یک‌چهارم تخفیف','All shard cosmetics at 25% off'],color:'#ffe197',rank:4});
  Seasons.catalog.forEach(([title,,color],s)=>{
    for(const [level,plus,slot,kind] of marks){
      const id='relic_'+s+'_'+slot;
      const info={frame:['قاب فرمانده','Profile frame'],avatar:['چهرهٔ فرمانده','Profile portrait'],aura:['درخشش قهرمان در میدان','Hero light in combat'],theme:['تم صفحهٔ خانه','Home ambience'],victory:['جلوهٔ پیروزی مراحل','Campaign victory effect'],signature:['نشان متحرک روی قاب فرمانده','Animated commander insignia']}[slot];
      items.push({id,title:kind.map((n,i)=>n+' · '+title[i]),info,rank:plus||level===50?4:3,color,s,slot,level,plus});
    }
  });
  const by=Object.fromEntries(items.map(k=>[k.id,k]));
  const landmark=(s,n,premium)=>items.find(x=>x.level===n&&x.s===s&&x.plus===premium);
  function owned(k){
    if(k.level){
      const a=prefs.command.seasons[k.s];
      return !!(k.plus?a.special:a.free)[k.level]&&(!k.plus||market.owned.includes(Seasons.products[k.s]));
    }
    if(k.cost)return prefs.jewels?.[k.id]===true;
    if(k.id==='star_set')return local.every(([id])=>owned(by[id]));
    return market.owned.includes(k.id)||!!bundles()[k.id]?.every(id=>market.owned.includes(id));
  }
  function quote(k){
    const list=k.id==='star_set'?local.map(([id])=>by[id]):k.cost?[k]:[];
    const missing=list.filter(v=>!owned(v)),total=missing.reduce((n,x)=>n+x.cost,0);
    return {missing,total,cost:k.id==='star_set'?total*3/4:total};
  }
  function exchange(k,confirmed){
    const {missing,cost}=quote(k),p=prefs.profile,j=prefs.jewels;
    if(!cost||cost!==confirmed||!Number.isFinite(p.dust)||p.dust<cost)return false;
    const before=p.dust;
    prefs.jewels={...j};for(const x of missing)prefs.jewels[x.id]=true;
    p.dust-=cost;
    if(write('options',prefs))return true;
    prefs.jewels=j;p.dust=before;return false;
  }
  function active(slot){
    const k=by[prefs.regalia?.[slot]];
    if(k?.slot===slot&&owned(k))return k;
  }
  function parts(k){
    return k.id==='star_set'?local.map(([id])=>by[id]):k.id==='royal_bundle'?items.slice(0,4):[k];
  }
  function worn(k){return parts(k).every(x=>x.slot==='frame'||!x.paid?active(x.slot)===x:!!skinActive(x.id))}
  function equip(k){
    if(!owned(k)||k.pass!=null||k.id==='season_bundle')return false;
    const on=!worn(k);
    const old=prefs.regalia,skins=prefs.skins;
    prefs.regalia={...old};prefs.skins={...skins};
    for(const x of parts(k)){
      if(x.slot!=='frame'&&x.paid)prefs.skins[x.id]=on;
      else prefs.regalia[x.slot]=on?x.id:null;
    }
    if(write('options',prefs))return true;
    prefs.regalia=old;prefs.skins=skins;return false;
  }
  return {items,by,owned,worn,equip,exchange,quote,active,landmark,parts};
})();
