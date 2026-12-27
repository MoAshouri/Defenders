'use strict';
const itemNames=[['شمشیر','Sword'],['زره','Armor'],['کلاه','Helm'],['چکمه','Boots'],['حلقه','Ring'],['گردنبند','Pendant']];
const qualityNames=[['عادی','Common'],['ممتاز','Uncommon'],['کمیاب','Rare'],['حماسی','Epic'],['افسانه‌ای','Legendary']];
const qualityColors=['#bacbe7','#8dde6e','#54caff','#d6a1ff','#ffd173'];
const vault={set:0,tab:0,item:0,grade:0,id:0,loot:null,at:-5,span:0};
function relicArt(i,x,y,size){
  const n=images.relics.width/4;
  ctx.drawImage(images.relics,i%4*n,(i>>2)*n,n,n,x-size/2,y-size/2,size,size);
}
function openVault(){
  Object.assign(vault,{set:prefs.profile.family[vault.item],id:prefs.active,loot:null,tab:prefs.profile.boxes?0:1});
  Treasury.refresh(prefs.profile);page='vault';
}
function keep(ok){
  if(ok){write('options',prefs);Sound.play('build')}else Sound.play('deny');
}
function vaultView(){
  sceneBase(tr('گنجینهٔ فرمانده','TREASURY'),()=>page='home');
  const p=prefs.profile,v=vault;
  rect(15,92,390,67,16,'#071e37ef','#477694');
  heroArt(prefs.active,46,124,54,Heroes.rank(prefs.xp[prefs.active]));
  label(tr('فرمانده  ','Commander  ')+num(Command.level(prefs)),142,113,16,gold,143);
  rect(82,135,125,8,4,'#153e63');rect(82,135,Command.level(prefs)===100?125:1+p.xp%150/150*124,8,4,aqua);
  relicArt(8,244,125,39);label(num(p.dust),286,126,18,white,47);
  relicArt(6,338,125,44);label(num(p.boxes),383,126,17,gold,34);
  [tr('غنیمت','Loot'),tr('تجهیزات','Gear'),tr('مهارت','Skills'),tr('مأموریت','Quests')].forEach((a,i)=>{
    button('tab'+i,16+99*i,175,91,43,a,()=>{v.tab=i;v.loot=null},v.tab===i?'orange':'dark',15);
  });
  const y=238,h=H-y-19;
  panel(15,y,390,h);
  [lootPage,gearPage,talentPage,questPage][v.tab](p,v,y,h);
}
function lootPage(p,v,y,h){
  const t=prefs.calm?1:Math.min(1,(time-v.at)*1.1),earned=v.loot&&t>.35;
  const cy=y+h*.39-8,size=Math.min(210,h*.4),col=earned?qualityColors[v.loot[1]]:gold;
  label(tr('صندوق پیروزی','Victory chest'),210,y+36,23,gold);
  glow(210,cy,176,col+'99');
  for(let i=0;i<13;i++){
    const a=TAU*i/13+(prefs.calm?0:time*.29),r=Math.min(155,h*.31);
    path([[210,cy],[210+r*Math.cos(a),cy+r*Math.sin(a)],[210+r*Math.cos(a+.18),cy+r*Math.sin(a+.18)]],col+'24');
  }
  relicArt(earned?7:6,210+(t<.35?Math.sin(t*46)*8:0),cy+(earned?size*.18:0),size*(earned?.77:1));
  if(earned){
    const reveal=(t-.35)/.65;
    if(!prefs.calm&&prefs.quality&&t<1){
      for(let j=0;j<14;j++){
        const a=j*TAU/14,r=size*(.18+reveal*.52);
        spark(210+Math.cos(a)*r,cy-size*.14+Math.sin(a)*r*.8,(1-reveal)*8,col);
      }
    }
    const [i,r,set]=v.loot;
    relicArt(i,210,cy-size*(.08+t*.25),size*(.54+.08*Math.sin(Math.PI*reveal)));
    label(name(Treasury.sets[set])+' • '+name(itemNames[i])+'   '+name(qualityNames[r])+tr('   و ۵ تکه','   + 5 shards'),210,y+h*.645,17,col,343);
  }else label(tr('هر پیروزی یک صندوق به تو می‌دهد','Win a battle to earn a chest'),210,y+h*.645,16,aqua,338);
  button('chest',65,y+h-116,290,50,t<1?tr('نمایش فوری','Reveal now'):tr('باز کردن صندوق  ','Open chest  ')+num(p.boxes),()=>{
    if(t<1){v.at=time-2;return}
    const loot=Treasury.open(p);if(!loot)return Sound.play('deny');
    v.loot=loot;v.at=time;v.item=loot[0];v.grade=loot[1];v.set=loot[2];write('options',prefs);Sound.play('chest');
  },p.boxes?'orange':'dark',18);
  label(tr('قوی‌ترین وسیلهٔ تازه خودکار تجهیز می‌شود','Stronger loot equips automatically'),210,y+h-32,14,aqua,340);
}
function gearPage(p,v,y,h){
  const set=v.set,info=Treasury.sets[set],ink=info[3],items=Treasury.stock(p,set);
  const k=v.item,r=v.grade,g=items[k],equipped=p.family[k]===set?p.worn[k]:-1;
  const names=[tr('حمله','ATK'),tr('سلامت','HP'),tr('برد','Range'),tr('سرعت','Speed'),tr('شارژ','Charge'),tr('ویژه','Ultimate')];
  const cy=y+Math.min(110,h*.246);
  for(const d of [-1,1])button('set'+d,38+(d+1)*149,y+14,46,40,d<0?'‹':'›',()=>{
    v.set=(set+d+Treasury.sets.length)%Treasury.sets.length;
    v.grade=p.family[k]===v.set?Math.max(0,p.worn[k]):0;
  },'dark',24);
  label(name(info)+'  '+num(set+1)+' / '+num(Treasury.sets.length),210,y+21,17,ink,236);
  label(num(Treasury.countSet(p,set))+' / '+num(6)+'  •  '+names[set]+'  '+num(Math.round(Treasury.synergy(p,set)*100))+tr('٪','%'),210,y+47,14,aqua,244);
  itemNames.forEach((txt,i)=>{
    const x=59+i*60,l=p.family[i]===set?p.worn[i]:-1;
    rect(x-26,cy-33,52,68,10,k===i?'#295081':'#081d34',k===i?gold:l<0?'#446385':qualityColors[l],2);
    ctx.globalAlpha=l<0?.55:1;relicArt(i,x,cy-7,45);ctx.globalAlpha=1;
    label(name(txt),x,cy+21,11,l<0?aqua:qualityColors[l],48);
    if(items[i].some(Boolean))ellipse(x+20,cy-24,4,4,ink);
    hit('slot'+i,x-27,cy-34,54,70,()=>{v.item=i;v.grade=Math.max(0,l)});
  });
  const row=cy+Math.min(104,h*.185);
  qualityNames.forEach((q,i)=>{
    const x=67+i*71,c=qualityColors[i];
    rect(x-32,row-29,64,59,11,i===r?'#314570':'#081831',c,i===r?3:.8);
    label(name(q),x,row-12,12,c,59);label(num(g[i]),x,row+11,16,white);
    if(i===equipped)star(x+24,row-25,9);
    hit('grade'+i,x-32,row-29,64,59,()=>v.grade=i);
  });
  const boost=[tr('قدرت','Attack'),tr('سلامت','Health'),tr('برد','Range'),tr('سرعت حرکت','Move speed'),tr('انرژی','Charge rate'),tr('قدرت ویژه','Ultimate')][k];
  const room=y+h-162-(row+34),mid=row+34+room/2,col=qualityColors[r];
  if(room>115){
    const size=Math.min(134,room-48);
    glow(210,mid-15,size*.85,col+'74');
    ellipse(210,mid-15,size*.51,size*.51,'#03122c89',col+'85',1.3);
    ellipse(210,mid-15,size*.45,size*.45,'',col+'49',1);
    relicArt(k,210,mid-15+(prefs.calm?0:Math.sin(time*2)*2),size*.86);
  }
  label(name(itemNames[k])+'  '+name(qualityNames[r])+'    •    '+boost+'  '+num((r+1)*[4,8,4,8,8,8][k])+tr('٪','%'),210,mid+(room>115?Math.min(134,room-48)*.5+5:0),17,col,352);
  button('wear',56,y+h-157,308,41,r===equipped?tr('تجهیز شده','Equipped'):tr('تجهیز','Equip'),()=>keep(Treasury.equip(p,k,r,set)),g[r]?'green':'dark',16);
  button('forge',37,y+h-103,166,43,tr('ساخت عادی  ۸ تکه','Craft basic · 8'),()=>{const ok=Treasury.craft(p,k,set);if(ok)v.grade=0;keep(ok)},p.dust>=8?'purple':'dark',14);
  button('merge',217,y+h-103,166,43,tr('ادغام ۳ عدد','Merge 3'),()=>{const ok=Treasury.merge(p,k,r,set);if(ok)v.grade++;keep(ok)},g[r]>=3&&r<4?'blue':'dark',15);
  label(tr('هر دو قطعهٔ هم‌خانواده، ۴٪ پاداش در نبرد بعدی','Every matching pair adds 4% in new battles'),210,y+h-27,13,aqua,345);
}
function talentPage(p,v,y,h){
  const id=v.id,lv=Heroes.rank(prefs.xp[id]),row=p.skills[id],mid=y+h*.49;
  for(const d of [-1,1])button('cycle'+d,43+(d+1)*141,y+27,52,42,d<0?'‹':'›',()=>v.id=(id+d+8)%8,'blue',22);
  heroArt(id,142,y+46,59,lv);
  label(name(Heroes.roster[id][0]),245,y+34,17,gold,126);
  label(tr('امتیاز  ','Points  ')+num(Treasury.points(p,id,lv)),244,y+61,15,aqua);
  for(const n of [-1,1])path([[210,mid-30],[210,mid+4],[210+n*88,mid+4],[210+n*88,mid+41]],gold,3);
  [tr('حمله','Attack'),tr('سلامت','Vitality'),tr('انرژی و ویژه','Energy & ult')].forEach((str,k)=>{
    const x=[210,122,298][k],z=mid+(k?65:-52);
    const active=Treasury.canTrain(p,id,k,lv);
    button('skill'+k,x-78,z-29,156,58,'',()=>keep(Treasury.train(p,id,k,lv)),active?['orange','green','purple'][k]:'dark');
    for(let i=0;i<10;i++)rect(x-59+12*i,z+23,10,3,1,i<row[k]?gold:'#01132a66');
    label(str,x,z-11,15,white,140);label(num(row[k])+' / '+num(10),x,z+12,14);
  });
  label(tr('هر سطح یک امتیاز می‌دهد','Earn a point at each level'),210,y+h-69,15,gold,330);
  label(tr('هر رتبهٔ حمله دو رتبه در هر شاخه باز می‌کند','Each attack rank unlocks two ranks per branch'),210,y+h-36,13,aqua,356);
}
function questPage(p,v,y,h){
  Treasury.refresh(p);
  [tr('روزانه','Daily'),tr('هفتگی','Weekly'),tr('افتخارات','Badges')].forEach((q,i)=>button('span'+i,31+i*121,y+19,115,40,q,()=>v.span=i,v.span===i?'purple':'dark',14));
  const t=v.span,q=p.quests[t],goals=Treasury.goals[t],dy=Math.min(88,(h-94)/goals.length);
  goals.forEach((n,i)=>{
    const z=y+82+(i+.5)*dy,c=q.counts[i],done=q.claimed[i],ready=c>=n;
    rect(31,z-dy*.45,358,dy*.88,11,'#061b36','#33577e');
    relicArt([11,10,6,9,0][i],58,z,41);
    label([tr('موج','Waves'),tr('پیروزی','Wins'),tr('صندوق','Chests'),tr('ادغام','Merges'),tr('ساخت','Crafts')][i],149,z-11,15,gold,128);
    label(num(Math.min(n,c))+' / '+num(n),149,z+11,13,aqua);
    rect(94,z+1,110,3,1.5,'#030f23');
    if(c>0)rect(94,z+1,110*Math.min(1,c/n),3,1.5,ready?'#97e569':'#4cbffc');
    button('claim'+i,228,z-19,148,37,done?tr('گرفته شد','Claimed'):num(Treasury.prizes[t][i])+tr(' تکه',' shards'),()=>keep(Treasury.claim(p,t,i)),ready&&!done?'green':'dark',14);
  });
}
