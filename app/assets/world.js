'use strict';
const MapSpec=typeof module==='undefined'?MapKit:require('./mapkit.js');
const Rules=typeof module==='undefined'?Trials:require('./modes.js');
const Reserves=typeof module==='undefined'?Outposts:require('./outposts.js');
const Story=typeof module==='undefined'?Chronicle:require('./chronicle.js');
const Tactics=typeof module==='undefined'?Fieldcraft:require('./tactics.js');
const Heroes=typeof module==='undefined'?Champions:require('./heroes.js');
// Coordinates use the native 1024 x 1536 painted map, including the entry and exit.
const Realms = [
  {
    name:['دره‌ی زمرد','Emerald Glen'], art:'map', waves:10, gold:260, tint:'#6fd83e',
    road:[[144,134],[165,210],[195,264],[251,295],[352,312],[467,312],[660,284],[782,278],[866,299],[912,342],[932,403],[925,459],[887,511],[816,543],[707,555],[492,551],[269,538],[183,554],[121,587],[88,645],[84,706],[110,755],[161,791],[250,814],[380,813],[584,795],[733,790],[835,804],[899,847],[929,901],[929,965],[898,1023],[841,1057],[706,1073],[485,1061],[331,1054],[244,1067],[189,1102],[172,1162],[178,1245]],
    pads:[[389,214],[708,179],[221,428],[472,438],[753,423],[278,688],[535,679],[826,683],[187,939],[453,939],[744,936],[408,1178],[693,1204]],
    portal:'#ff9b21'
  },
  {
    name:['گذرگاه یخ','Frostmoon Pass'], art:'snow', waves:12, gold:290, tint:'#82e4ff',
    road:[[870,154],[832,196],[749,221],[577,223],[301,208],[220,212],[150,240],[110,284],[83,342],[87,406],[123,455],[201,483],[279,492],[411,474],[571,455],[648,457],[698,487],[724,539],[715,589],[678,628],[591,655],[459,687],[363,718],[312,753],[299,788],[317,817],[365,842],[476,860],[747,856],[839,869],[898,907],[928,947],[933,1001],[909,1060],[858,1108],[761,1139],[580,1151],[403,1147],[314,1174],[256,1213],[224,1260]],
    pads:[[325,338],[567,346],[804,348],[216,628],[452,596],[857,550],[139,796],[539,775],[758,751],[288,1019],[513,994],[766,1000],[506,1295]],
    portal:'#f948ff'
  },
  {
    name:['دژ آتشفشان','Emberfall Keep'], art:'lava', waves:14, gold:320, tint:'#ff9952',
    road:[[137,136],[173,207],[253,262],[364,291],[473,290],[635,254],[767,240],[833,254],[877,285],[901,333],[904,464],[895,584],[869,636],[805,671],[706,691],[541,688],[350,670],[216,667],[141,692],[98,730],[75,807],[82,901],[115,960],[187,991],[272,999],[473,978],[578,973],[654,990],[696,1028],[708,1078],[691,1129],[628,1184],[587,1238],[593,1291],[646,1346],[738,1383],[790,1390],[832,1361]],
    pads:[[423,161],[265,434],[494,416],[712,378],[185,559],[466,563],[728,561],[217,844],[469,833],[721,847],[341,1131],[525,1094],[404,1293]],
    portal:'#ff3925'
  }
];
// A continuous arc-length table prevents speed changes between short and long bends.
function makePath(points) {
  const path = [];
  let length=0;
  for(let i=0;i<points.length-1;i++) {
    const a=points[Math.max(0,i-1)], b=points[i], c=points[i+1], d=points[Math.min(i+2,points.length-1)];
    for(let j=0;j<16;j++) {
      const t=j/16;
      function at(k) {
        return b[k]+0.5*t*(c[k]-a[k]+t*(2*a[k]-5*b[k]+4*c[k]-d[k]+t*(-a[k]+3*b[k]-3*c[k]+d[k])));
      }
      const x=at(0),y=at(1),prev=path[path.length-1];
      if(prev) length+=Math.hypot(x-prev.x,y-prev.y);
      path.push({x,y,length});
    }
  }
  const [x,y]=points[points.length-1],last=path[path.length-1];
  length+=Math.hypot(x-last.x,y-last.y);
  path.push({x,y,length});
  return {length, place(distance,unit) {
    let lo=0,hi=path.length-1;
    while(hi-lo>1) {
      const mid=(hi+lo)>>1;
      if(path[mid].length<=distance) lo=mid; else hi=mid;
    }
    const a=path[lo],b=path[hi],f=Math.min(1,(distance-a.length)/(b.length-a.length));
    unit.x=a.x+f*(b.x-a.x); unit.y=a.y+f*(b.y-a.y);
    if(Math.abs(b.x-a.x)>0.1)unit.dir=b.x>a.x?1:-1;
  }};
}
// One entry per level. Coordinates are a stagger-free A..G by 0..9 design grid.
// Reusing a terminal means the roads actually feed the same stronghold.
const Chapters=[
  ['مرزهای پادشاهی','The Crownlands','map','#f5c364'],
  ['جنگل یشم','Jade Forest','jade','#71df94'],
  ['شهر گمشده','Lost Empire','dune','#ffc867'],
  ['جزایر مرجان','Coral Isles','coral','#65e8ff'],
  ['قلمرو شب','Nightfall','night','#cc9aff'],
  ['تاج آسمان','Sky Citadel','rose','#ffafc8']
];
const Frontiers=[
  ['دو رود','Twin Rivers',10,'B0 B1 A2 B3 D3 E4 E5 D6 B6 A7 B8 D8 D9','F0 G1 F2 D3 C4 C5 D6 F6 G7 F8 D8 D9'],
  ['گردنه‌ی ببر','Tiger Pass',11,'A0 A2 C2 E3 F4 F5 E6 C6 B7 B9','G0 G2 E3 D4 C4 B5 C6 E6 F7 F9'],
  ['سه فانوس','Three Lanterns',11,'A0 B1 B3 A4 A5 C5 E5 F6 F7 E8 D9','D0 D2 E3 G3 G4 F5 D5 B5 B7 C8 D9','G0 F1 F2 E3 C3 B3 B5 B7 C8 D9'],
  ['گره اژدها','Dragon Knot',12,'A0 B1 D2 F3 F4 D5 B6 A7 B8 B9','G0 F1 D2 B3 B4 D5 F6 G7 F8 F9','D0 D2 D3 D5 C6 C7 E8 F9'],
  ['کاروان‌سرا','Caravan Gate',11,'A0 A1 C2 D3 D4 B4 A5 B6 D6 E7 E8 C9','G0 G1 F2 D3 C2 B3 B4 C5 F5 G6 F7 E8 C9'],
  ['دربار خورشید','Sun Court',12,'B0 C1 F1 G2 F3 D3 B3 A4 B5 D5 F5 G6 F7 D7 B7 B9','F0 E1 C1 B2 C3 D3 E4 D5 B5 A6 B7 D7 F7 F9'],
  ['مسیر ادویه','Spice Road',12,'A0 A1 B2 D2 E3 D4 B4 A5 A7 C8 D9','D0 D2 C3 D4 F4 G5 G7 E8 D9','G0 G2 E3 D4 D6 E6 E7 C8 D9'],
  ['شیرهای سنگی','Stone Lions',13,'A0 A2 C2 D3 D5 C6 A6 A8 B9','G0 G2 E2 D3 D5 E6 G6 G8 F9','D0 D1 B2 B3 C4 E4 F5 E6 D7 C8 B9'],
  ['تنگه‌ی لاجورد','Azure Narrows',11,'C0 A1 A3 C4 D5 F6 F8 D9','E0 G1 G3 E4 D5 B6 B8 D9'],
  ['گرداب','Whirlpool',12,'A0 A2 C3 E3 F4 E5 C5 B6 C7 E7 F8 F9','G0 G2 E3 C3 B4 C5 E5 F6 E7 C7 B8 B9'],
  ['بادهای مخالف','Crosswinds',13,'B0 A2 B3 D3 F4 G5 F6 D6 B7 B9','F0 G2 F3 D3 B4 A5 B6 D6 F7 F9','D0 D1 E2 F3 F4 E5 C5 B6 B7 B9'],
  ['جزیره‌ی دزدان','Corsair Isle',14,'A0 C1 D2 E2 F3 F5 E6 D6 C7 D8 D9','D0 D2 C2 B3 B5 C6 D6 E7 D8 D9','G0 G2 F3 D4 B5 A6 A7 C7 D8 D9'],
  ['ریشه‌های تاریک','Dark Roots',12,'B0 B2 C3 E3 G4 F5 D5 C6 C7 D8 F9','F0 E1 C1 B2 A3 A4 B5 D5 F5 G6 F7 D8 B9'],
  ['شبح مهتاب','Moonshade',13,'A0 A1 B2 C2 E3 G3 G4 F5 D5 B6 A7 B8 C9','G0 F1 E1 C2 A3 A4 B5 D5 E6 E7 C7 C9'],
  ['پژواک','Echo Chamber',14,'A0 B1 C2 C3 A4 A6 C6 D7 E8 F9','D0 D1 C2 B3 C4 E4 F5 E6 D7 C8 B9','G0 F1 E2 E4 G5 G6 E6 D7 C8 B9'],
  ['طلسم نیمه‌شب','Midnight Hex',15,'A0 A1 C1 D2 F2 G3 F4 D5 C6 B7 B9','G0 F1 D2 B2 A3 B4 D5 E6 F7 F9','D0 C1 B2 B4 C5 D5 F5 G6 F7 D7 C8 B9'],
  ['پل ابرها','Cloudbridge',12,'A0 A2 B3 D3 F3 G4 F5 D5 B5 A6 B7 D7 E8 D9','G0 G1 E2 D3 C4 D5 E6 D7 C8 D9'],
  ['باغ آینه','Mirror Garden',13,'A0 C1 E1 G2 G3 F4 D4 B4 A5 A6 C7 E7 F8 F9','G0 E1 C1 A2 A3 B4 D4 F4 G5 G6 E7 C7 B8 B9'],
  ['آخرین پیمان','Last Oath',14,'A0 A2 B3 D4 F5 F7 D8 D9','D0 C1 C2 E2 F3 F5 D6 B5 B7 D8 D9','G0 F1 E2 D3 C4 B5 A6 B7 D8 D9'],
  ['تاج شکسته','Shattered Crown',16,'A0 A1 C2 D3 E4 G4 G6 E6 D7 C8 B9','D0 C1 C2 B3 A4 B5 D5 F5 G6 E7 D7 E8 F9','G0 G1 E2 D3 C4 A4 A6 C6 D7 E8 F9']
];
const decodeLane=src=>src.split(' ').map(v=>[128+(v.charCodeAt(0)-65)*128,147+Number(v[1])*134]);
Realms.forEach(r=>{r.roads=[r.road];r.goals=[0];r.keeps=[r.road[r.road.length-1]];r.chapter=0});
Frontiers.forEach(([fa,en,waves,...paths],i)=>{
  const roads=paths.map(decodeLane),chapter=1+Math.floor(i/4);
  const exits=Array.from(new Set(roads.map(p=>p[p.length-1][0]))).sort((a,b)=>a-b);
  const keeps=exits.map(x=>[x,1353]),goals=roads.map(p=>exits.indexOf(p[p.length-1][0]));
  const [,,art,tint]=Chapters[chapter];
  Realms.push({name:[fa,en],art,tint,chapter,waves,keeps,goals,roads,road:roads[0],
    gold:320+30*chapter+65*(paths.length-2)+45*(keeps.length-1),pads:[],portal:'#ee4785'});
});
const expansions=typeof module==='undefined'?Regions:require('./regions.js');
for(const [index,area] of expansions.entries()){
  const chapter=6+index;
  Chapters.push(area.title);
  area.fields.forEach(([fa,en,waves,roads,pads],j)=>{
    const exits=Array.from(new Set(roads.map(p=>p[p.length-1][0]))).sort((a,b)=>a-b);
    const keeps=exits.map(x=>[x,1353]),goals=roads.map(p=>exits.indexOf(p[p.length-1][0]));
    Realms.push({name:[fa,en],chapter,waves,roads,pads,goals,keeps,road:roads[0],art:area.title[2],
      tint:area.title[3],portal:area.title[3],order:j,boss:chapter,
      gold:432+18*index+50*(roads.length-2)+35*(keeps.length-1)});
  });
}
const Lanes=Realms.map(r=>r.roads.map(makePath));
const Paths=Lanes.map(p=>p[0]);
const Crossings=[];

// PADS
const BuildSites=[
  [[530,736],[508,1088],[376,428],[684,1066],[332,1066],[244,758],[750,560],[750,824],[596,384],[112,252],[112,582],[112,912],[904,450],[904,912]],
  [[552,780],[508,1066],[706,384],[376,538],[178,934],[838,956],[398,846],[838,604],[662,1132],[354,1132],[244,274],[222,626],[530,362],[112,1176]],
  [[420,670],[398,956],[706,670],[134,934],[398,384],[662,384],[574,1132],[112,560],[222,1220],[618,934],[882,890],[904,428],[156,384],[838,1198]],
  [[420,648],[618,604],[596,1000],[266,824],[750,406],[266,406],[750,824],[266,1088],[728,1110],[112,626],[904,604],[112,912],[904,912],[904,340]],
  [[376,582],[508,1088],[618,714],[706,978],[574,406],[178,472],[332,274],[794,1220],[134,1000],[112,648],[904,450],[750,582],[310,1132],[750,274]],
  [[398,670],[376,956],[530,384],[662,934],[684,450],[574,1198],[156,362],[750,692],[904,1154],[134,1154],[904,626]],
  [[662,780],[684,406],[354,780],[310,296],[442,1066],[816,582],[288,538],[772,1044],[112,1220],[222,978],[112,648],[882,1220],[112,450]],
  [[398,560],[618,802],[398,802],[640,560],[310,1110],[794,1110],[288,252],[618,318],[112,538],[904,824],[596,1154],[244,736],[794,648],[816,318]],
  [[684,780],[332,780],[508,956],[508,648],[222,384],[794,384],[112,1154],[904,1176],[662,1176],[354,1154],[860,802],[156,802],[508,274],[332,538]],
  [[508,692],[508,956],[508,1220],[750,384],[288,406],[816,1088],[200,1088],[156,714],[508,450],[882,714],[860,912],[156,912],[112,538]],
  [[552,714],[420,1088],[882,604],[376,406],[134,1044],[706,340],[860,1022],[134,648],[640,1110]],
  [[464,846],[508,538],[332,1198],[684,318],[706,1176],[244,978],[640,802],[288,340],[904,582],[134,648],[354,626],[772,978],[112,1198],[882,802]],
  [[596,1000],[354,648],[662,692],[464,384],[112,340],[772,934],[266,956],[772,384],[882,1154],[904,538],[112,868]],
  [[442,956],[376,648],[684,406],[332,296],[662,714],[134,868],[266,1088],[112,428],[750,934],[552,1198],[860,384],[904,846],[750,1154]],
  [[530,868],[508,516],[332,1132],[706,1110],[178,428],[266,758],[838,670],[728,516],[156,1132],[882,1066],[904,340]],
  [[486,604],[508,978],[112,384],[222,846],[662,604],[904,1132],[882,340],[596,1198],[904,780],[112,1176]],
  [[618,670],[398,956],[288,670],[706,1044],[464,428],[838,450],[266,1220],[288,450],[596,318],[860,890],[134,736],[750,1220],[750,252],[244,274]],
  [[684,472],[684,890],[332,472],[332,912],[508,1220],[508,450],[508,912],[860,1132],[156,1132]],
  [[596,604],[486,1088],[200,714],[442,802],[332,978],[266,296],[640,274],[904,846],[662,1044],[266,1220],[860,472],[750,1220],[112,1110],[904,648]],
  [[354,1044],[508,714],[838,1132],[508,362],[156,494],[728,582],[288,252],[750,252],[178,1088],[882,428]]
];
BuildSites.forEach((v,i)=>{Realms[i+3].pads=v});

const Towers=[
 {name:['کماندار','Archer'],tip:['شلیک سریع به یک هدف','Rapid single shots'],cost:70,range:270,hit:19,cd:0.46,color:'#a5f86a'},
 {name:['توپ','Mortar'],tip:['انفجار گروهی علیه زره','Splash • breaks armor'],cost:110,range:288,hit:51,cd:1.62,color:'#ffc66c'},
 {name:['یخ','Frost'],tip:['کند کردن گروهی دشمنان','Chills nearby enemies'],cost:90,range:245,hit:13,cd:1.05,color:'#76f4ff'},
 {name:['رعد','Storm'],tip:['برق زنجیره‌ای بین چند هدف','Chains through a pack'],cost:130,range:250,hit:30,cd:0.98,color:'#cb91ff'},
 {name:['آتش','Ember'],tip:['سوزاندن زره و جان دشمن','Armor-piercing burn'],cost:105,range:234,hit:24,cd:0.72,color:'#ff8860'},
 {name:['زهر','Venom'],tip:['زهر در طول زمان آسیب می‌زند','Poisons enemies over time'],cost:95,range:255,hit:25,cd:.89,color:'#b3f53f'},
 {name:['زوبین','Ballista'],tip:['۲۵٪ آسیب به دو هدف پشت سر','Pierces 2 more foes for 25% each'],cost:135,range:326,hit:96,cd:1.75,color:'#ffc078'},
 {name:['خورشید','Sun'],tip:['روی یک هدف قوی‌تر می‌شود','Ramps up on the same target'],cost:150,range:240,hit:15,cd:.39,color:'#ffec7a'},
 {name:['سایه','Shade'],tip:['طلسم سایه آسیب دریافتی را زیاد می‌کند','Curses a target to amplify damage'],cost:115,range:248,hit:41,cd:1.16,color:'#ce8dff'},
 {name:['منشور','Prism'],tip:['پرتو به دو هدف دیگر می‌شکند','Splits light into three beams'],cost:140,range:265,hit:33,cd:.95,color:'#71ffe9'},
 {name:['اژدها','Dragon'],tip:['سه موشک با انفجار کوچک','Salvo of three small blasts'],cost:160,range:287,hit:32,cd:1.81,color:'#ff7556'},
 {name:['ناقوس','Bell'],tip:['موج صوتی اطراف برج را می‌لرزاند','Sonic pulse hits nearby enemies'],cost:125,range:206,hit:40,cd:1.46,color:'#ffe3a2'}
];
// Each branch selects a different shot rule, with an explicit price and combat preview.
const Arts=[
 [['تیرباران','Volley'],['دو تیر اضافه','Two extra arrows']], [['شکارچی','Hunter'],['دو برابر علیه هدف زخمی','Double vs wounded enemies']], [['شاهین','Falcon'],['برد و سرعت بیشتر','Long range and faster fire']],
 [['ترکش','Shrapnel'],['انفجار ثانویه','Secondary blast']], [['محاصره','Siege'],['ضربه سنگین به غول‌ها','Crushes heavy units']], [['دهانه','Crater'],['شعاع انفجار بیشتر','Larger explosion']],
 [['کولاک','Whiteout'],['یخ‌بندان کوتاه','Briefly freezes units']], [['قندیل','Icicle'],['شکستن یخ با ضربه دوم','Shatters chilled targets']], [['بهمن','Avalanche'],['یخ گسترده و طولانی','Wider, longer chill']],
 [['ابر توفان','Tempest'],['سه پرش اضافه','Three extra jumps']], [['تندر','Thunder'],['ضربه اول دو برابر','Double first strike']], [['هادی','Conduit'],['پرش دورتر بدون افت قدرت','Long arcs, no damage falloff']],
 [['آتشفشان','Eruption'],['انتشار آتش به اطراف','Spreads fire nearby']], [['جهنم','Inferno'],['دو برابر قدرت سوختن','Double burn strength']], [['اخگر','Cinder'],['آتش طولانی و شلیک سریع','Rapid long-lasting burn']],
 [['طاعون','Plague'],['زهر مسری','Contagious venom']], [['افعی','Viper'],['زهر وابسته به جان هدف','Venom scales with target health']], [['شوکران','Hemlock'],['زهر کندکننده','Slowing toxin']],
 [['نیزه‌باران','Phalanx'],['نفوذ میان شش هدف','Pierces six more foes']], [['شکار غول','Titanbane'],['آسیب بر پایه جان هدف','Health-based strike']], [['باد شمال','Northwind'],['پس زدن هدف','Pushes targets back']],
 [['هاله','Halo'],['پرتو فرعی','Secondary beam']], [['شراره','Flare'],['تمرکز تا پنج برابر','Focus up to five times']], [['سپیده','Dawn'],['تمرکز سریع','Faster focus']],
 [['کسوف','Eclipse'],['نفرین گروهی','Area curse']], [['نفرین','Hex'],['نفرین دو برابر قوی‌تر','Double curse strength']], [['خلأ','Void'],['نفرین طولانی و کندی','Long curse with slow']],
 [['طیف','Spectrum'],['پنج پرتو','Five rays']], [['الماس','Diamond'],['پرتوی اصلی سه برابر','Triple main ray']], [['شفق','Aurora'],['پرتوهای یخی','Chilling rays']],
 [['رگبار','Barrage'],['پنج موشک','Five rockets']], [['هسته','Core'],['انفجار آتش‌زا','Incendiary shells']], [['مدار','Orbit'],['انفجار گسترده','Wide blast']],
 [['طنین','Echo'],['موج دوم','Second pulse']], [['زلزله','Quake'],['ضربه بیشتر در مرکز','Stronger near center']], [['سکوت','Silence'],['وقفه کوتاه در حرکت','Briefly stops enemies']]
];
const Fusions=[
 [2,3,['توفان قطبی','Polar storm']], [2,4,['بخار','Steam']], [4,5,['احتراق','Combustion']],
 [1,2,['تگرگ','Hail']], [4,6,['گردباد آتش','Firestorm']], [3,8,['صاعقه تاریک','Dark bolt']], [9,10,['اژدهای جادویی','Arcane dragon']],
 [7,8,['گرفتگی','Eclipse']], [2,5,['بلور سمی','Toxic crystal']],
 [4,10,['باران آتش','Fire rain']], [3,9,['شبکه برق','Power grid']]
];
// Third rack. The last three columns of every path are gameplay rules in strike().
Towers.push(
 {name:['ساعت','Chrono'],tip:['زمان را برای هدف کند می‌کند','Distorts a target’s speed'],cost:120,range:257,hit:33,cd:.87,color:'#89f7ed'},
 {name:['خار','Thorn'],tip:['زخم عمیق و ریشه‌های سمی','Leaves a bleeding root mark'],cost:110,range:246,hit:31,cd:.79,color:'#86e975'},
 {name:['طوفان','Gale'],tip:['مهاجمان را عقب می‌راند','Pushes regular enemies back'],cost:140,range:294,hit:54,cd:1.19,color:'#b2e1ff'},
 {name:['ماه','Luna'],tip:['ضربهٔ سنگین به دشمن زخمی','Finishes wounded enemies'],cost:155,range:310,hit:67,cd:1.17,color:'#e1adff'},
 {name:['گسل','Quake'],tip:['ضربهٔ سنگی به گروه دشمن','Shakes the ground under a group'],cost:148,range:251,hit:48,cd:1.46,color:'#ffac76'},
 {name:['رون','Rune'],tip:['سپر را می‌شکند و هدف را نشانه می‌گذارد','Breaks shields and marks a target'],cost:126,range:260,hit:43,cd:.96,color:'#ff769a'}
);
Arts.push(
 [['وارونگی','Rewind'],['هدف را عقب می‌کشد','Rewinds regular units']],
 [['لحظه','Moment'],['توقف کوتاه','Briefly stops movement']],
 [['اتساع','Dilation'],['کندی روی گروه','Slows a crowd']],
 [['بیشه','Grove'],['سرایت زخم به همسایه‌ها','Bleed spreads nearby']],
 [['ریشه','Bind'],['ریشه هدف را نگه می‌دارد','Roots the target']],
 [['گزنه','Nettle'],['دو برابر زخم','Doubles bleed strength']],
 [['گردباد','Cyclone'],['پس‌زنی گروهی','Area knockback']],
 [['تندباد','Tempest'],['پس‌زنی بیشتر','Push twice as far']],
 [['توفان شن','Dust'],['کاهش سرعت همراه پس‌زنی','Adds a slow']],
 [['هلال','Crescent'],['حد آسیب مضاعف ۵۰٪ است','Execute below half health']],
 [['شب کامل','Full moon'],['ضربهٔ قوی به فرمانروا','Amplify boss damage']],
 [['گرگ‌ومیش','Dusk'],['پرتو دوم به نزدیک‌ترین دشمن','Bounce to a second target']],
 [['لرزه','Tremor'],['گسترش شعاع گسل','Wider impact radius']],
 [['شکاف','Rupture'],['شکستن سپر گروه','Removes guards in a group']],
 [['پس‌لرزه','Aftershock'],['توقف کوتاه گروه','Brief group stun']],
 [['خط خون','Bloodline'],['نشان قوی‌تر','Stronger mark']],
 [['طلسم','Inscription'],['همهٔ نزدیکان نشانه می‌گیرند','Mark enemies in an area']],
 [['شکارچی','Hunter'],['ضربه مضاعف به سپردار و پنهان','Double against guard or veil']]
);
Fusions.push(
 [12,2,['عصر یخ','Ice age']],[12,3,['شکاف زمان','Time rift']],[12,7,['ساعت آفتابی','Sundial']],
 [13,5,['جنگل زهر','Venomwood']],[13,4,['خاکستر','Ashfall']],[13,2,['خار یخی','Rime thorn']],
 [14,4,['باد سوزان','Sirocco']],[14,3,['توفند','Hurricane']],[14,11,['طنین باد','Echo wind']],
 [15,7,['خسوف','Blood moon']],[15,8,['نیمه‌شب','Midnight']],[15,9,['مهتاب','Moonbeam']],
 [16,1,['فروپاشی','Landslide']],[16,11,['زمین‌لرزه','Earthquake']],[17,8,['مهر سیاه','Dark seal']],
 [17,10,['طلسم اژدها','Wyrm seal']]
);
const artFor=(type,branch)=>Arts[3*type+branch-1];
const artCost=type=>Math.round(Towers[type].cost*1.65);
const Enemies=[
 {name:['گابلین','Goblin'],tip:['دسته‌جمعی حمله می‌کند','Rushes in large groups'],hp:80,speed:126,gold:6,leak:1,size:99},
 {name:['گرگ','Wolf'],tip:['سریع است، با یخ کندش کن','Fast runner • slow with frost'],hp:87,speed:213,gold:7,leak:1,size:112},
 {name:['زره‌پوش','Iron orc'],tip:['در برابر تیر مقاوم است','Resists arrows'],hp:260,speed:102,gold:12,leak:2,size:121},
 {name:['ساحر','Warlock'],tip:['همراهانش را درمان می‌کند','Heals nearby allies'],hp:174,speed:121,gold:11,leak:2,size:115},
 {name:['غول سنگی','Golem'],tip:['کند، جان‌سخت و مقاوم به یخ','Heavy • resists frost'],hp:690,speed:85,gold:21,leak:3,size:158},
 {name:['ارباب دوزخ','Dreadlord'],tip:['با نصف شدن جانش خشمگین می‌شود','Enrages below half health'],hp:2470,speed:82,gold:80,leak:20,size:196}
];
// id 5 stays the boss slot to keep 2.x queues and saved battles compatible.
const Bosses=[
 {name:['شاه اورک‌ها','Orc King'],tip:['با طبل جنگ همراهان را به جلو می‌راند','Battle drums haste the horde'],skill:['طبل جنگ','War drums'],icon:44,hp:2470,speed:82,color:'#ffa040',weak:4,resist:0},
 {name:['اژدهای باستانی','Ancient Dragon'],tip:['شعله‌اش برج‌های نزدیک را خاموش می‌کند','Flames silence nearby towers'],skill:['نفس اژدها','Dragon breath'],icon:45,hp:2680,speed:83,color:'#66efad',weak:2,resist:4},
 {name:['عقرب عظیم','Giant Scorpion'],tip:['با پوسته زرهی آسیب را کم می‌کند','Raises a protective shell'],skill:['پوسته طلایی','Gold shell'],icon:46,hp:2540,speed:86,color:'#ffd654',weak:1,resist:5},
 {name:['کراکن','Kraken'],tip:['موج دریا شلیک برج‌ها را کند می‌کند','Tides delay all towers'],skill:['خیزاب','High tide'],icon:22,hp:2750,speed:79,color:'#70e5ff',weak:3,resist:2},
 {name:['فرمانروای مردگان','Lord of the Dead'],tip:['در مسیرش شبح احضار می‌کند','Raises ghosts on its lane'],skill:['رستاخیز','Soul call'],icon:47,hp:2730,speed:78,color:'#d193ff',weak:7,resist:8},
 {name:['فرشته سقوط‌کرده','Fallen Angel'],tip:['خود و همراهانش را درمان می‌کند','Restores health to her army'],skill:['نور ممنوع','Forbidden light'],icon:24,hp:2810,speed:84,color:'#ff9bd1',weak:8,resist:7}
];
for(const a of expansions)Bosses.push(a.boss);
Bosses.push(
 {name:['ققنوس خون','Blood Phoenix'],tip:['شعله به پرندگان جان می‌دهد','Heals wounded fliers'],skill:['پر سرخ','Red feather'],icon:125,hp:3060,speed:87,color:'#ff7651',weak:12,resist:4},
 {name:['غول فولادی','Steel Colossus'],tip:['سپر می‌گیرد و برج نزدیک را می‌بندد','Shields itself and jams the nearest tower'],skill:['مشت آهنی','Iron fist'],icon:126,hp:3480,speed:74,color:'#f8cf8a',weak:17,resist:1},
 {name:['کاهن ابر','Cloud Priest'],tip:['زمان بازیابی جادو را زیاد می‌کند','Extends spell cooldowns'],skill:['دعای طوفان','Storm prayer'],icon:127,hp:3140,speed:85,color:'#91edff',weak:15,resist:3},
 {name:['مار خلأ','Rift Serpent'],tip:['در مه پنهان می‌شود','Vanishes in a fog bank'],skill:['چشم تاریک','Dark eye'],icon:128,hp:3290,speed:82,color:'#b676ff',weak:7,resist:2},
 {name:['فرماندهٔ بی‌تاج','Uncrowned'],tip:['نگهبانان را به کمک می‌خواند','Calls two guards to the battle'],skill:['آخرین فرمان','Last order'],icon:129,hp:3540,speed:84,color:'#fe729d',weak:16,resist:8}
);
// Rotate subordinate commanders through the opening and middle sectors.
Realms.forEach(r=>{
  if(r.chapter>=6){
    const act=r.chapter-6;
    if(r.order%5<2&&r.order<15)r.boss=10+act;
    if(act===3&&r.order>=14&&r.order<19)r.boss=14;
  }
});
const bossOf=level=>Bosses[Realms[level].boss??Realms[level].chapter];
const enemyOf=(level,k)=>k===5?bossOf(level):Enemies[k];
// Name, health, speed, bounty, breach, weak tower, resistant tower, special rule.
const Roster=[
 ['موش راهزن','Cutpurse',79,172,7,1,0,5,'dash'],
 ['لجن خاردار','Spiked slime',153,93,9,1,4,0,'regen'],
 ['گرازسوار','Boar rider',227,151,12,2,2,1,'dash'],
 ['خفاش','Bat',92,206,7,1,3,1,'wing'],
 ['پری جنگل','Dryad',133,148,9,1,4,5,'mend'],
 ['کنده زنده','Stump',303,88,14,2,4,2,'regen'],
 ['سوسک زرین','Scarab',145,141,9,1,1,3,'guard'],
 ['مومیایی','Mummy',232,106,12,2,7,5,'regen'],
 ['عقرب سرخ','Red scorpion',190,137,11,2,2,5,'dash'],
 ['جن صحرا','Sand djinn',155,124,10,1,9,4,'veil'],
 ['دزد دریایی','Reef pirate',225,132,11,2,3,4,'raid'],
 ['خارماهی','Puffer',135,114,10,1,6,5,'guard'],
 ['اسکلت','Skeleton',278,109,13,2,7,0,'guard'],
 ['جادوگر عنکبوتی','Spider witch',176,119,12,2,4,8,'jam'],
 ['شیردال','Griffin',248,169,14,2,3,1,'wing'],
 ['اژدهای سرخ','Fire drake',205,160,12,2,2,4,'wing'],
 ['سارق','Thief',88,194,8,1,0,1,'raid'],
 ['خرابکار','Saboteur',152,143,10,1,6,4,'jam'],
 ['حفار','Burrower',190,106,11,2,11,0,'veil'],
 ['دزد زمان','Time thief',179,140,11,2,9,2,'time'],
 ['فرمانده','Commander',325,100,16,2,5,0,'rush'],
 ['ساحر آینه','Illusionist',164,134,11,1,8,9,'veil'],
 ['شبح','Ghost',128,169,9,1,7,6,'veil'],
 ['شوالیه سپردار','Shield knight',343,95,16,2,1,0,'guard'],
 ['طبیب طاعون','Plague doctor',198,112,12,2,4,5,'mend'],
 ['گل گوشت‌خوار','Thorn bloom',176,119,11,2,4,2,'regen'],
 ['صندوق دندان‌دار','Mimic',212,149,18,2,1,6,'raid'],
 ['غول یخی','Yeti',486,86,19,3,4,2,'guard'],
 ['نگهبان بیشه','Grove warden',441,89,18,3,4,5,'mend'],
 ['داور شن','Jackal judge',397,102,18,3,9,7,'rush'],
 ['ملکه شب','Night queen',403,120,19,3,7,8,'time'],
 ['قارچ سمی','Sporeling',134,136,9,1,4,5,'regen'],
 ['خرچنگ زرهی','Reef crab',330,98,15,2,3,0,'guard'],
 ['شبح تاریک','Wraith',172,152,11,1,7,8,'jam'],
 ['ارباب دوزخ','Dreadlord',551,85,23,3,2,4,'rush']
];
// Enemy identity, art rig, defensive rules and stats are separate from the old save IDs.
const frontUnits=[
 ['شراره','Cinder imp',131,197,2,4,'dash'],['خاکسترخوار','Ash eater',247,138,13,5,'siphon'],
 ['گرگ آتشین','Fire wolf',154,211,12,4,'dodge'],['دژکوب','Ram brute',542,86,6,0,'escort'],
 ['پیک دوزخ','Hell courier',177,181,3,13,'raid'],['افعی گداخته','Magma asp',199,138,14,5,'shed'],
 ['پرندهٔ اخگر','Emberwing',171,183,2,1,'wing'],['قاضی کوره','Forge judge',402,107,17,4,'guard'],
 ['غول سنگ پا','Pumice giant',601,89,16,1,'rage'],['پیشوای دود','Smoke oracle',239,121,8,7,'veil'],
 ['کوک‌گر','Winder',245,131,3,12,'rush'],['عروسک فولادی','Iron puppet',332,120,16,0,'guard'],
 ['پرندهٔ کوکی','Clock lark',154,200,3,14,'wing'],['عقرب ساعت','Dial sting',229,146,15,6,'jam'],
 ['هستهٔ تباه','Rusted core',502,98,17,5,'regen'],['مهندس','Artificer',314,130,5,2,'escort'],
 ['ساعت شنی','Hourglass',234,119,12,7,'time'],['سرباز مسی','Brass footman',294,141,3,1,'shed'],
 ['دزد دقیقه','Minute runner',146,219,14,9,'dodge'],['ماشین محاصره','Siege engine',646,81,1,6,'rage'],
 ['پرستوی نور','Lightwing',153,205,3,7,'wing'],['کماندار ابر','Cloud bow',235,146,8,0,'dash'],
 ['شوالیهٔ خورشید','Solar knight',395,113,17,7,'guard'],['پزشک نور','Dawn medic',276,121,4,15,'mend'],
 ['رصدگر','Sky watcher',254,120,15,12,'siphon'],['نگهبان ماه','Moon guard',420,114,7,8,'escort'],
 ['پری ستاره','Star sprite',143,222,12,14,'dodge'],['شیردال نقره‌ای','Silver griffin',324,166,3,16,'wing'],
 ['فانوس‌دار','Lantern bearer',289,123,13,7,'rush'],['غول خورشید','Sun giant',628,92,8,4,'rage'],
 ['شکارچی مه','Mist hunter',186,162,7,2,'veil'],['عنکبوت خلأ','Void spider',237,142,4,8,'siphon'],
 ['سایه‌بان','Dark guard',367,115,17,0,'guard'],['کرم شکاف','Rift worm',296,153,16,5,'shed'],
 ['جادوگر سکوت','Mute witch',259,132,12,15,'jam'],['شب‌خوار','Night eater',373,122,15,8,'regen'],
 ['مسافر زمان','Time walker',254,155,9,12,'time'],['ستاره‌خوار','Star devourer',604,94,7,3,'rage'],
 ['شبح تاج','Crown shade',203,192,13,8,'dodge'],['شمشیر سیاه','Black blade',431,122,14,6,'escort']
];
for(const [fa,en,hp,speed,weak,resist,trait] of frontUnits)
  Roster.push([fa,en,hp,speed,Math.round(5+hp/33),hp>480?3:hp>=235?2:1,weak,resist,trait]);
const TraitNames={
  siphon:['مکیدن جان','Siphon'],escort:['سپر گروهی','Escort'],shed:['پاکسازی','Cleanse'],
  rage:['خشم','Frenzy'],dodge:['گریز','Evade'],
  dash:['جهش','Dash'],regen:['بازسازی','Regen'],wing:['پرواز سریع','Flight'],mend:['درمان','Heal'],
  guard:['سپر','Shield'],veil:['استتار','Veil'],raid:['سرقت سکه','Steal'],jam:['اختلال برج','Disrupt'],
  time:['تأخیر جادو','Spell delay'],rush:['شتاب گروهی','Haste']
};
Roster.forEach(([fa,en,hp,speed,gold,leak,weak,resist,trait],i)=>{
  const icon=i>=35?80+i-35:i<16?28+i:i<28?48+i-16:[20,21,23,25,26,27,11][i-28];
  const tip=[0,1].map(j=>TraitNames[trait][j]+(j?' • weak to ':' - ضعف ')+Towers[weak].name[j]+(j?' • resists ':' - مقاوم ')+Towers[resist].name[j]);
  Enemies.push({name:[fa,en],tip,hp,speed,gold,leak,weak,resist,trait,icon,size:hp>350?146:hp>190?119:103});
});
const factions=[
 [6,22,7,8,23,29,26,33,40],
 [37,10,11,31,9,34,30],
 [12,13,14,15,24,35,32],
 [17,16,38,32,24,26,9],
 [28,18,19,27,30,36,39],
 [20,21,25,29,27,36,40]
];
for(const [j,area] of expansions.entries()){
  const newcomers=Array.from({length:10},(_,i)=>41+j*10+i);
  factions.push([...newcomers,...area.pool.slice(0,4)]);
}
const Relics=[
 {name:['قلب اژدها','Dragonheart'],tip:['۲۲٪ قدرت بیشتر برای همه‌ی برج‌ها','All towers deal 22% more damage'],icon:4},
 {name:['چشم عقاب','Eagle Eye'],tip:['۱۸٪ برد بیشتر و ۱۰٪ شلیک سریع‌تر','18% more range and 10% faster fire'],icon:0},
 {name:['خزانه‌ی شاه','Royal Mint'],tip:['۲۲۰ سکه و ترمیم ۴ جان قلعه','Gain 220 gold and repair 4 hearts'],icon:5}
];
const gap=(a,b)=>(a.x-b.x)**2+(a.y-b.y)**2;
// Three lessons at each frontier. First isolate a local foe, then add its
// escort, finally a resistant or disruptive unit. Keep other stages intact.
const introductions=[
 [41,44,4,11], [53,56,54,10], [61,64,63,10], [71,80,75,9]
];
function wavePlan(level,w,scripted=true) {
  const realm=Realms[level],scene=introductions[realm.chapter-6];
  if(scripted&&scene&&realm.order===0&&[1,3,6].includes(w)){
    const [foe,escort,counter,size]=scene;
    if(w===1)return Array(size).fill(foe);
    if(w===3)return [foe,foe,escort,0,1,foe,0,foe,foe,escort,0,1,foe,foe];
    return [foe,foe,counter,escort,2,foe,1,0,foe,3,counter,foe,escort,0,1,foe,foe,2];
  }
  const last=Realms[level].waves;
  const sets=['00000000','00100100100','00200200200','1100110011011','0203020203020','2014130120102','01121031121103112','20243020243022','13114113211341122','43021244112230232','21133221142234113122','42134421032411430242','41214433141214433122','443221343241432214324'];
  const tier=Math.min(13,w-1+(level<3?level:level<23?Math.floor(level/7)+1:3+Math.floor(Realms[level].order/8)));
  let list=sets[tier];
  if(level>=3){
    const motif=level>=23?expansions[Realms[level].chapter-6].motifs[(Realms[level].order+w)%5]:['01','20','31','02','211','030','120','032','111','202','132','403','013','231','332','214','411','203','1234','4231'][level-3];
    list+=motif.replace(/[234]/g,d=>w>=Number(d)?d:'0');
    const split=(level*w)%list.length;
    list=list.slice(split)+list.slice(0,split);
  }
  if(w%5===0 && w<last)list+='04';
  if(w===last || (w>last && (w-last)%4===0))list=list.slice(0,5)+'5'+list.slice(5);
  if(w>last)list+='1234'.repeat(Math.min(6,Math.floor((w-last)/2)));
  const queue=Array.from(list,Number),pool=factions[Realms[level].chapter];
  // Replace regular groups, never the boss or the opening wave of the tutorial.
  if(level!==0||w>1){
    const n=level>=23?Math.min(6,3+Math.floor(w/4)):Math.min(3,1+Math.floor(w/4));
    for(let i=0;i<n;i++){
      const index=[2,7,12,4,9,15][i];
      if(index<queue.length&&queue[index]!==5)queue[index]=pool[(w-1+level+i*3)%pool.length];
    }
  }
  return queue;
}

const fusionPairs=new Map();
Fusions.forEach(([a,b],i)=>{fusionPairs.set(32*a+b,i);fusionPairs.set(32*b+a,i)});
class Battle {
  constructor(level,save=null,emit=()=>{},design=null) {
    this.emit=emit;
    // Derived data stays outside the save. Weather is shared by all towers.
    this.statCache=[];this.targets=new Map();
    let realm=Realms[level];
    const custom=save?.custom||design;
    if(custom){
      const error=MapSpec.validate(custom,makePath);if(error)throw Error(error[0]);
      const m=MapSpec.read(custom);
      level=MapSpec.levels[m.zone];
      realm={...Realms[level],...MapSpec.describe(m),name:[m.title,m.title],roads:m.roads,road:m.roads[0],
        pads:m.pads,gold:m.coins,waves:m.waves.length,castle:m.castle,props:m.props};
    }
    this.data=save||{
      level,hp:20,gold:realm.gold,wave:0,cleared:0,kills:0,clock:0,
      towers:realm.pads.map(()=>null),monsters:[],bolts:[],serial:0,phase:'prep',
      queue:[],sent:0,delay:0,spells:[0,0],perks:[0,0,0],endless:false
    };
    this.realm=realm;this.lanes=custom?realm.roads.map(makePath):Lanes[level].slice();this.path=this.lanes[0];
    const s=this.data;
    if(custom&&!save){s.custom=MapSpec.read(custom);s.hp=custom.life;s.hero={id:custom.hero,xp:900}}
    if(!s.castles)s.castles=realm.keeps.map(()=>s.hp);
    Heroes.init(s);s.difficulty??=0;s.secret??=false;s.rewardBonus??=0;
    this.crossing=custom?Tactics.bridge(this.path,realm.pads):(Crossings[level]??=Tactics.bridge(this.path,realm.pads));
    s.broken??=false;s.traps??=[];s.rewardWave??=s.cleared;
    if(s.broken)this.path=this.lanes[0]=this.crossing.bypass;
    for(const m of s.monsters){
      if(m.lane===undefined)m.lane=0;
      if(m.type===5&&!m.rank){m.rank=m.rage?3:1;m.timer=3;m.cast=0}
    }
  }
  laneFor(index){
    const s=this.data,n=this.lanes.length;
    if(s.custom){
      const row=s.custom.waves[Math.max(0,s.wave-(s.phase==='fight'?1:0))];
      return row?.[2]?row[2]-1:index%n;
    }
    const turn=(s.wave+s.level)%n;
    if(index<n)return (index+turn)%n;
    const size=1+(s.wave+s.level)%3;
    return (Math.floor((index-n)/size)+turn)%n;
  }
  leak(m){
    const s=this.data,i=this.realm.goals[m.lane],raw=Enemies[m.type].leak;
    if(s.trial?.id===9){m.hp=0;return}
    const absorbed=Math.min(raw,s.realmBonus?.shield||0),loss=raw-absorbed;
    if(absorbed){
      s.realmBonus.shield-=absorbed;
      this.emit('block',m.x,m.y,absorbed);
      if(!loss){m.hp=0;return}
    }
    if(Enemies[m.type].trait==='raid')s.gold=Math.max(0,s.gold-15);
    s.castles[i]=Math.max(0,s.castles[i]-loss);
    s.hp=Math.min(...s.castles);
    if(s.castles[i]===0&&!s.breach)s.breach={keep:i,type:m.type,lane:m.lane,wave:s.wave};
    m.hp=0;this.emit('leak',m.x,m.y,loss);

  }
  keepLimit(){return this.data.custom?.life??(this.data.trial?.id===3?1:Story.keepLimit(this.data,this.realm.chapter))}
  remaining(){const s=this.data;return s.monsters.length+s.queue.length-s.sent+(s.ambush?2:0)}
  stats(type,level=1,branch=0){
    const s=this.data,t=Towers[type],p=s.perks;
    if(this.skyClock!==s.clock){
      this.sky=Tactics.sky(s,this.realm.chapter);this.skyClock=s.clock;
    }
    const sky=this.sky;
    if(this.bonusPower!==p[0]||this.bonusRange!==p[1]||this.secret!==s.secret||
        this.sand!==sky.sand||this.night!==sky.night||this.rain!==sky.rain){
      this.statCache.length=0;
      this.bonusPower=p[0];this.bonusRange=p[1];this.secret=s.secret;
      this.sand=sky.sand;this.night=sky.night;this.rain=sky.rain;
    }
    const index=type*12+(level-1)*4+(branch||0);
    if(this.statCache[index])return this.statCache[index];
    const climate=this.realm.chapter;
    const boost=climate===6&&type===4?1.20:climate===8&&type===7?1.24:climate===9&&type===8?1.32:type===3&&sky.rain?1.32:(type===8&&sky.night||type===7&&!sky.night)?1.25:1;
    return this.statCache[index]=Object.freeze({
      power:Math.round(t.hit*(s.trial?.featured===type?1.5:1)*(s.realmBonus?.tech?.[5]?1.07:1)*boost*[1,1.83,3.18][level-1]*(1+p[0]*.22)*(branch?1.28:1)),
      range:t.range*(s.trial?.night&&type!==8?.84:1)*(s.realmBonus?.tech?.[4]?1.05:1)*(this.data.secret&&this.realm.chapter===1?.88:1)*(sky.sand?.9:1)*(1+.075*(level-1))*(1+.18*p[1])*(branch===3&&type===0?1.4:1),
      cd:t.cd*(branch===3&&[0,4].includes(type)?.72:1)/((1+.09*(level-1))*(1+.1*p[1])),
      price:level===3?0:Math.round(t.cost*(level===1?.9:1.38))
    });
  }
  build(slot,type){
    const s=this.data,t=Towers[type];
    if(s.trial?.deck&&!s.trial.deck.includes(type))return false;
    if(!t || s.towers[slot]!==null || s.gold<t.cost)return false;
    const [x,y]=this.realm.pads[slot];
    if(s.trial?.id!==9)s.gold-=t.cost;
    s.towers[slot]={x,y,type,level:1,paid:t.cost,cd:0,target:0,flash:0};
    if(s.phase==='prep')s.towers[slot].pendingBuild=true;
    this.emit('build',x,y,t.color);
    return true;
  }
  upgrade(slot){
    const s=this.data,t=s.towers[slot];
    if(!t||t.level>=3)return false;
    const price=this.stats(t.type,t.level).price;
    if(s.gold<price)return false;
    if(s.trial?.id!==9)s.gold-=price;
    t.paid+=price;t.level++;t.cd=0;
    this.emit('upgrade',t.x,t.y,'#ffd661');
    return true;
  }
  sell(slot){
    const s=this.data,t=s.towers[slot]; if(!t)return;
    const refund=Math.floor(.75*t.paid);
    s.gold+=refund;s.towers[slot]=null;
    this.emit('gold',t.x,t.y,refund);
  }
  early(){
    if(!Tactics.canRush(this))return false;
    const s=this.data;
    s.gold+=20;s.deferred=(s.deferred||0)+24+2*s.wave;
    s.phase='prep';return this.launch();
  }
  bossID(next=false){
    const s=this.data;
    if(s.custom)return Math.max(0,s.custom.waves[Math.max(0,s.wave-(next?0:1))]?.[0]??0);
    return s.trial?.bosses?.[Math.max(0,s.wave-(next?0:1))]??this.realm.boss??this.realm.chapter;
  }
  forecast(w=this.data.wave+1){
    const s=this.data;
    if(s.custom){
      const row=s.custom.waves[w-1];if(!row)return [];
      const units=row[3].flatMap(([type,n])=>Array(n).fill(type));
      if(row[0]>=0)units.push(5);
      return units;
    }
    return Rules.queue(s,w,Story.waves(s,this.realm.chapter,wavePlan(s.level,w,!s.secret&&!s.trial)));
  }
  ambushAt(w,count){
    const s=this.data,secret=s.secret&&this.realm.chapter===3;
    const surprise=w>2&&w!==this.realm.waves&&(w+s.level)%4===0;
    return !s.custom&&!s.trial&&(secret||surprise)?Math.floor(count*.56):0;
  }
  launch(){
    const s=this.data;
    if(s.phase!=='prep')return false;
    this.beforeWave?.(s);
    s.phase='fight';s.wave++;s.sent=0;s.delay=.14;
    if(s.realmBonus?.winter)s.winterUntil=s.clock+s.realmBonus.winter;
    s.queue=this.forecast(s.wave);
    s.ambush=this.ambushAt(s.wave,s.queue.length);
    s.waveTotal=this.remaining();
    this.emit('wave',0,0,s.wave);
    return true;
  }
  choose(i){
    const s=this.data;
    if(s.phase!=='gift'||!Relics[i])return;
    s.perks[i]++;s.phase='prep';
    if(i===2){s.gold+=220;s.castles=s.castles.map(h=>Math.min(this.keepLimit(),h+4));s.hp=Math.min(...s.castles)}
  }
  spawn(type,lane=this.laneFor(Math.max(0,this.data.sent-1))){
    const s=this.data,e=Enemies[type];
    const distances=(s.custom?this.lanes:Lanes[s.level])[lane].length;
    const tuning=s.custom?1:s.level>=23?
      (1.35+.074*(this.realm.chapter-6)+.014*this.realm.order)*(.42+distances/5300)*(type===5?.69:1):
      s.level<3?1+s.level*.16:(.97+.026*(s.level-3))*(.44+distances/5300)*(type===5?.78:1);
    const scale=s.trial?.id===9?1:tuning*Story.health(s,this.realm.chapter,type===5)*(1+.106*(s.wave-1)+.015*(s.wave-1)**2)*1.16**Math.max(0,s.wave-this.realm.waves);
    const hp=Math.round((type===5?Bosses[this.bossID()].hp*Reserves.armor(s):e.hp)*scale);
    const m={lane,id:++s.serial,type,max:hp,hp,dist:0,dir:1,slow:0,chill:0,frozen:0,burn:0,fire:0,heal:2.2,hit:0,rage:false};
    this.lanes[lane].place(0,m);s.monsters.push(m);
    if(e.trait==='guard')m.guard=2.4;
    if(['jam','rush','time','escort','shed','siphon'].includes(e.trait))m.timer=2.3;
    if(type===5){
      m.rank=1;m.cast=0;m.timer=3.6;
      this.emit('boss',m.x,m.y,this.bossID());
    }
    return m;
  }
  damage(m,dmg,kind){
    if(m.hp<=0)return;
    const s=this.data;
    const info=m.type===5?Bosses[this.bossID()]:Enemies[m.type];
    if(kind===info.weak)dmg*=1.45;
    if(kind===info.resist)dmg*=.62;
    if(m.guard>0)dmg*=.59;
    if(m.veiled&&kind!==info.weak)dmg*=.58;
    if(m.curse>0)dmg*=1+m.fragile;
    if(kind===0 && (m.type===2||m.type===4))dmg*=.44;
    if(kind===1 && m.type===2)dmg*=1.45;
    m.hp-=dmg;
    if(kind!==-2&&kind!==-3)m.hit=.09;
    if(m.type===5&&m.rank<3&&m.hp<=m.max*(3-m.rank)/3){
      m.hp=m.max*(3-m.rank)/3;
      m.rank++;m.rage=m.rank===3;
      m.timer=1.2;
      if(!m.cast)m.cast=1.05;
      this.emit('rage',m.x,m.y,m.rank);
    }
    if(m.hp<=0){
      const e=Enemies[m.type];s.kills++;if(s.trial?.id===5)s.trial.ammo++;s.gold+=e.gold+(s.trial?.bounty||0);s.hero.energy=Math.min(100,s.hero.energy+2);
      if(s.ally)s.ally.energy=Math.min(100,s.ally.energy+2);
      this.emit('kill',m.x,m.y,e.gold,m.type,m.dir);
    }
  }
  spell(i,x,y){
    const s=this.data;if(s.phase!=='fight'||s.spells[i]>0||!s.monsters.length)return false;
    const rank=s.realmBonus?.magic?.[i]||0;
    if(i===0){
      s.spells[0]=23-rank-(s.realmBonus?.tech?.[6]?2:0);
      for(const m of s.monsters)m.frozen=(m.type===5?2.1:4)+.3*rank;
      this.emit('blizzard',0,0);
    }else if(i===1&&Number.isFinite(x+y)){
      s.spells[1]=18-rank-(s.realmBonus?.tech?.[6]?2:0);
      for(const m of s.monsters)if(gap({x,y},m)<224**2)this.damage(m,(145+30*s.wave+m.max*(m.type===5?.08:.19))*(1+.05*rank)*(s.realmBonus?.tech?.[7]?1.1:1),-1);
      Reserves.damage(this,x,y,224,2);
      this.emit('meteor',x,y);
    }else return false;
    return true;
  }
  evolve(slot,branch){
    const s=this.data,t=s.towers[slot];
    if(!t||t.level!==3||t.branch||![1,2,3].includes(branch))return false;
    const cost=artCost(t.type);
    if(s.gold<cost)return false;
    s.gold-=cost;t.paid+=cost;t.branch=branch;t.cd=0;
    this.emit('evolve',t.x,t.y,Towers[t.type].color);
    return true;
  }
  strike(m,power,k,branch=0){
    if(!m||m.hp<=0)return;
    const s=this.data;
    const nearby=r=>s.monsters.filter(n=>n!==m&&n.hp>0&&gap(n,m)<r*r);
    const fire=n=>{n.burn=k===4&&branch===3?5:2.5;n.fire=Math.max(n.fire,power*(k===4&&branch===2?1.68:.84))};
    const chill=(n,d=1.5,strength=.45)=>{n.slow=d;n.chill=strength*([4,5].includes(n.type)?.48:1)};
    if(k===0&&branch===2&&m.hp<m.max*.6)power*=2;
    if(k===1&&branch===2&&m.max>600)power*=1.8;
    if(k===2&&branch===2&&m.slow>0)power*=2.6;
    if(k===6&&branch===2)power+=Math.min(power,m.max*.075);
    if(k===4||k===10&&branch===2){
      fire(m);
      if(k===4&&branch===1)nearby(138).forEach(fire);
    }
    if(k===5){
      const poison=n=>{
        n.venom=3.5;n.toxin=Math.max(n.toxin||0,power*.77+(branch===2?Math.min(power,n.max*.025):0));
        if(branch===3)chill(n,2.4);
      };
      poison(m);if(branch===1)nearby(120).forEach(poison);
    }
    if(k===6&&branch===3&&m.type!==5){
      m.dist=Math.max(0,m.dist-62);this.lanes[m.lane].place(m.dist,m);
    }
    if(k===8){
      const curse=n=>{n.curse=branch===3?4:2.1;n.fragile=branch===2?.52:.26;if(branch===3)chill(n,3)};
      curse(m);if(branch===1)nearby(146).forEach(curse);
    }
    if(k===9&&branch===3)chill(m);
    if((k===11&&branch===3)||(k===2&&branch===1))m.frozen=Math.max(m.frozen,m.type===5?.12:.35);
    const push=(n,d)=>{
      if(n.type===5)return;
      n.dist=Math.max(0,n.dist-d);this.lanes[n.lane].place(n.dist,n);
    };
    const stop=(n,d)=>n.frozen=Math.max(n.frozen,n.type===5?d*.32:d);
    const group=(radius,all)=>all?[m,...nearby(radius)]:[m];
    if(k===12){
      for(const n of group(117,branch===3))chill(n,1.42,.52);
      if(branch===1)push(m,74);
      if(branch===2)stop(m,.42);
    }
    if(k===13){
      for(const n of group(122,branch===1)){
        n.venom=2.1;n.toxin=Math.max(n.toxin||0,power*(branch===3?1.04:.52));
      }
      if(branch===2)stop(m,.46);
    }
    if(k===14){
      for(const n of group(124,branch===1))push(n,branch===2?116:58);
      if(branch===3)chill(m,1.7);
    }
    if(k===15){
      if(m.hp<m.max*(branch===1?.5:.29))power*=2;
      if(branch===2&&m.type===5)power*=1.65;
      if(branch===3){
        const n=nearby(175)[0];
        if(n){this.emit('arc',m.x,m.y,n.x,n.y,0);this.damage(n,power*.66,k)}
      }
    }
    if(k===16){
      if(branch===2)m.guard=0;
      if(branch===3)stop(m,.38);
    }
    if(k===17){
      if(branch===3&&(m.guard>0||m.veiled))power*=2;
      for(const n of group(132,branch===2)){
        n.guard=0;n.curse=2.1;n.fragile=branch===1?.42:.21;
      }
    }
    // Opposite elements have a short window; a fusion consumes the mark.
    let fused=false;
    if(m.markUntil>s.clock&&m.mark!==k){
      const mix=fusionPairs.get(32*m.mark+k)??-1;
      if(mix>=0){
        if(mix===0)m.frozen=Math.max(m.frozen,.56);
        if(mix===1||mix===3)chill(m,2.5,.67);
        if(mix===5){m.curse=3;m.fragile=.46}
        if(mix===2||mix===4||mix===6){
          for(const n of nearby(mix===6?177:124))this.damage(n,power*.58,-4);
        }
        if(mix===7){m.curse=4;m.fragile=.64;m.guard=0}
        if(mix===8){m.frozen=Math.max(m.frozen,m.type===5?.45:1.55);m.venom=4;m.toxin=Math.max(m.toxin||0,power)}
        if(mix===9)for(const n of [m,...nearby(182)]){fire(n);n.burn=4}
        if(mix===10)for(const n of nearby(226).slice(0,5)){
          this.emit('arc',m.x,m.y,n.x,n.y,0);this.damage(n,power*.85,-4);chill(n,1.8,.5)
        }
        if(mix===11)stop(m,1.25);
        if(mix===12){push(m,110);stop(m,.36)}
        if(mix===13){m.guard=0;power*=1.45}
        if(mix===14){m.venom=5;m.toxin=Math.max(m.toxin||0,power*1.18)}
        if(mix===15||mix===16)for(const n of group(129,true)){
          if(mix===15)fire(n);else chill(n,2.6,.64);
        }
        if(mix===17||mix===18||mix===19)for(const n of group(150,true)){
          push(n,52);if(mix===17)fire(n);if(mix===18)stop(n,.42);if(mix===19)n.guard=0;
        }
        if(mix===20)power*=m.hp<m.max*.5?2.4:1.25;
        if(mix===21||mix===25){m.curse=3.65;m.fragile=.53;if(mix===25)m.guard=0}
        if(mix===22)for(const n of nearby(245).slice(0,3))this.damage(n,power*.83,-4);
        if(mix===23||mix===24)for(const n of group(145,true)){
          if(mix===23)this.damage(n,power*.51,-4);else stop(n,.57);
        }
        if(mix===26){fire(m);m.burn=4.5;m.curse=2.2;m.fragile=.48}
        power*=(s.realmBonus?.tech?.[8]?1.1:1)*(mix===3?1.8:1.38)*(1+.06*(s.realmBonus?.research?.[mix]||0));
        this.emit('fusion',m.x,m.y,mix);
        fused=true;m.markUntil=0;delete m.mark;
      }
    }
    if(!fused){
      m.mark=k;m.markUntil=s.clock+1.35;
    }
    this.damage(m,power,k);
  }
  projectile(t,b){
    this.data.bolts.push(b);
    this.timing?.out(t,b,this.data.clock);
  }
  fire(t,stat,target){
    const s=this.data,k=t.type,br=t.branch||0;
    this.timing?.start(t,s.clock,stat.cd);
    t.cd=stat.cd;t.flash=.15;t.face=target.x<t.x?-1:1;
    const others=()=>s.monsters.filter(m=>m!==target&&m.hp>0&&gap(t,m)<=stat.range**2)
      .sort((a,b)=>gap(target,a)-gap(target,b));
    if(k===3){
      this.timing?.instant(t,target,s.clock);
      let prev=t,unit=target;const seen=[];
      for(let hop=0;hop<2+t.level+(br===1?3:0)&&unit;hop++){
        this.emit('arc',prev.x,prev.y,unit.x,unit.y,hop);
        this.strike(unit,stat.power*(br===3?1:.8**hop)*(br===2&&!hop?2:1),3,br);
        seen.push(unit);prev=unit;unit=null;
        let best=(br===3?265:178)**2;
        for(const m of s.monsters){
          const d=gap(prev,m);
          if(d<best&&m.hp>0&&!seen.includes(m)){best=d;unit=m}
        }
      }
      return;
    }
    this.emit('shot',t.x,t.y,k,t.face,t.level);
    if(k===11){
      this.timing?.instant(t,t,s.clock);
      this.emit('impact',t.x,t.y,k,stat.range);
      for(const m of [target,...others()]){
        this.strike(m,stat.power*(br===2&&gap(m,t)<127**2?2:1),k,br);
      }
      if(br===1)this.projectile(t,{type:k,power:stat.power*.72,level:t.level,id:-1,
        x:t.x,y:t.y,tx:t.x,ty:t.y,age:0,duration:.32,radius:stat.range});
      return;
    }
    if(k===7){
      t.focus=t.lock===target.id?Math.min(br===2?5:2.3,t.focus+(br===3?.62:.24)):1;
      t.lock=target.id;
    }
    const shots=k===10?(br===1?5:3):k===9?(br===1?5:3):k===0&&br===1?3:k===7&&br===1?2:1;
    const units=shots>1?[target,...others()]:[target];
    for(let i=0;i<shots;i++){
      const m=k===10?units[i%units.length]:units[i];if(!m)break;
      const duration=.045+Math.sqrt(gap(t,m))/(k===1?895:1510)+i*.052;
      let power=stat.power;
      if(k===7)power*=i?.75:t.focus;
      if(k===9&&br===2&&!i)power*=3;
      if(k===0&&i)power*=.72;
      this.projectile(t,{type:k,branch:br,power,level:t.level,id:m.id,face:t.face,
        x:t.x,y:t.y,tx:m.x,ty:m.y,age:0,duration});
    }
  }
  impact(b,target){
    const s=this.data,k=b.type,br=b.branch||0;
    const area=[1,2,10,11,16].includes(k);
    this.timing?.end(b,s.clock,area||!!target);
    if(area){
      const radius=k===16?(br===1?174:116):b.radius||((k===1?113:k===2?135:68)+9*b.level)*(br===3?1.51:1);
      if(s.caches&&(k===1||k===10||k===16))Reserves.damage(this,b.tx,b.ty,Math.max(133,radius),1);
      this.emit('impact',b.tx,b.ty,k,radius);
      for(const m of s.monsters)if(gap(m,{x:b.tx,y:b.ty})<radius*radius){
        this.strike(m,b.power,k,br);
        if(k===2){m.slow=br===3?3:1.66;m.chill=(.40+.06*b.level)*([4,5].includes(m.type)?.48:1)}
      }
      if(k===1&&br===1)this.projectile(null,{...b,branch:0,power:b.power*.68,id:-1,age:0,duration:.26});
    }else if(target){
      if(k===6){
        const dx=b.tx-b.x,dy=b.ty-b.y,len=Math.hypot(dx,dy)||1;
        const behind=s.monsters.filter(n=>{
          const x=n.x-b.tx,y=n.y-b.ty;
          return n!==target&&n.hp>0&&x*dx+y*dy>=0&&Math.abs(x*dy-y*dx)/len<55&&gap(n,target)<240**2;
        }).sort((a,b)=>gap(a,target)-gap(b,target));
        let last=target;
        for(const m of behind.slice(0,br===1?6:2)){
          this.strike(m,b.power*.25,k,br);last=m;
        }
        if(last!==target)this.emit('pierce',b.tx,b.ty,last.x,last.y);
      }
      this.strike(target,b.power,k,br);
      this.emit('spark',b.tx,b.ty,Towers[k].color,k);
    }
  }
  command(x,y){return Heroes.command(this,x,y)}
  ultimate(){return Heroes.ultimate(this)}
  support(dt){Heroes.tick(this,dt);if(this.data.ally)Heroes.tick(this,dt,this.data.ally)}
  skill(m){
    const s=this.data,c=this.bossID(),rank=m.rank;
    m.cast=0;m.timer=9-rank;m.action=.32;
    this.emit('skill',m.x,m.y,c);
    if(c===0)for(const n of s.monsters)n.haste=1.5+rank*.45;
    if(c===1)for(const t of s.towers)if(t&&gap(m,t)<296**2)t.stun=.54+.25*rank;
    if(c===2)m.guard=1.3+.38*rank;
    if(c===3)for(const t of s.towers)if(t)t.cd=Math.max(0,t.cd)+.28+.17*rank;
    if(c===4){
      const ghost=this.spawn(28,m.lane);
      ghost.dist=Math.max(0,m.dist-92);this.lanes[m.lane].place(ghost.dist,ghost);
    }
    if(c===6){
      const close=s.towers.filter(t=>t&&gap(t,m)<310**2);
      for(const t of close.slice(0,rank+1)){t.stun=.68;this.emit('jam',t.x,t.y)}
      m.haste=1+rank*.5;
    }
    if(c===7){
      for(const t of s.towers)if(t)t.cd=Math.max(t.cd,.4+rank*.15);
      s.spells=s.spells.map(v=>v>0?v+rank:0);
    }
    if(c===8)for(const n of s.monsters)if(n.lane===m.lane)n.guard=1.5+.5*rank;
    if(c===9){
      const shade=this.spawn(28,(m.lane+1)%this.lanes.length);
      shade.dist=Math.min(m.dist*.54,this.lanes[shade.lane].length*.62);
      this.lanes[shade.lane].place(shade.dist,shade);shade.haste=rank;
    }
    if(c===10){
      for(const n of s.monsters)if(n.hp>0&&Enemies[n.type].trait==='wing'){
        n.hp=Math.min(n.max,n.hp+n.max*.3);n.haste=rank;this.emit('heal',n.x,n.y);
      }
      m.haste=.75*rank;
    }
    if(c===11){
      m.guard=1.5+rank*.3;
      const tower=s.towers.filter(Boolean).sort((a,b)=>gap(a,m)-gap(b,m))[0];
      if(tower){tower.stun=1.25;this.emit('jam',tower.x,tower.y)}
    }
    if(c===12)s.spells=s.spells.map(v=>Math.min(26,v+rank*1.3));
    if(c===13){m.fog=1.15+rank*.42;m.veiled=true}
    if(c===14)for(let j=0;j<2;j++){
      const ward=this.spawn(73,(m.lane+j)%this.lanes.length);
      ward.dist=Math.min(m.dist*.7,this.lanes[ward.lane].length*.62);ward.guard=2;
      this.lanes[ward.lane].place(ward.dist,ward);
    }
    if(c===5)for(const n of s.monsters)if(n.hp>0){
      n.hp=Math.min(n.max,n.hp+n.max*(n===m?.015:.095));
      this.emit('heal',n.x,n.y);
    }
  }
  behavior(m,dt){
    const s=this.data,e=Enemies[m.type];
    if(m.action>0)m.action=Math.max(0,m.action-dt);
    if(m.guard>0)m.guard-=dt;
    if(m.haste>0)m.haste-=dt;
    if(m.fog>0){m.fog-=dt;m.veiled=m.fog>0}
    if(m.type===5){
      if(m.cast>0){m.cast-=dt;if(m.cast<=0)this.skill(m)}
      else if((m.timer-=dt)<=0){m.cast=1.25;this.emit('warn',m.x,m.y,this.bossID())}
    }
    if(this.realm.chapter===7&&m.type!==5&&s.clock%18<3)m.haste=.08;
    if(this.realm.chapter===9&&m.type!==5&&e.trait!=='veil')m.veiled=m.dist%900<95;
    if(e.trait==='regen')m.hp=Math.min(m.max,m.hp+m.max*.014*dt);
    if(e.trait==='veil')m.veiled=m.dist%517>384;
    if(e.trait==='wing'&&m.slow>0)m.slow-=dt;
    if(e.trait==='rage'&&m.hp<m.max*.45)m.haste=.12;
    if(e.trait==='dodge'&&!m.evaded&&m.hp<m.max*.6){
      m.evaded=true;m.haste=1.8;m.slow=0;m.guard=.76;
    }
    if(['escort','shed','siphon'].includes(e.trait)&&(m.timer-=dt)<=0){
      m.timer=4.8;m.action=.3;
      const allies=s.monsters.filter(n=>n!==m&&n.hp>0&&gap(n,m)<208**2);
      if(e.trait==='escort'){
        const target=allies.sort((a,b)=>a.hp/a.max-b.hp/b.max)[0];
        if(target)target.guard=1.7;
      }else if(e.trait==='shed'){
        m.venom=m.burn=m.slow=m.curse=m.toxin=m.fire=0;
        this.emit('heal',m.x,m.y);
      }else{
        const donor=allies.find(n=>n.type!==5&&n.hp>n.max*.7);
        if(donor&&m.hp<m.max){
          const amount=Math.min(m.max-m.hp,donor.hp*.1);
          donor.hp-=amount;m.hp+=amount;this.emit('heal',m.x,m.y);
        }
      }
    }
    if(e.trait==='dash'&&m.dist%630<126)m.haste=.13;
    if(['rush','time','jam'].includes(e.trait)&&(m.timer-=dt)<=0){
      m.timer=5.6;m.action=.32;
      if(e.trait==='rush')for(const n of s.monsters)if(gap(n,m)<189**2)n.haste=1.8;
      if(e.trait==='time')s.spells=s.spells.map(v=>v>0?Math.min(25,v+1):0);
      if(e.trait==='jam'){
        const t=s.towers.filter(t=>t&&gap(t,m)<236**2).sort((a,b)=>gap(a,m)-gap(b,m))[0];
        if(t){t.stun=.84;this.emit('jam',t.x,t.y)}
      }
    }
  }
  step(dt){
    const s=this.data;
    if(s.phase!=='fight')return;
    s.clock+=dt;this.support(dt);
    if(s.traps.length)Tactics.trigger(this);
    if(s.ambush&&s.sent>=s.ambush){
      s.ambush=0;
      const index=(this.laneFor(s.sent)+1)%this.lanes.length;
      this.spawn(1,index);this.spawn(0,index);
      this.emit('ambush',0,0,index);
    }
    for(let i=0;i<2;i++)s.spells[i]=Math.max(0,s.spells[i]-dt*(1+(s.trial?.haste||0)));
    if(s.sent<s.queue.length && (s.delay-=dt)<=0){
      const k=s.queue[s.sent++];
      this.spawn(k);
      s.delay=s.custom?100/s.custom.waves[s.wave-1][1]:(k===5?1.85:k===1?.57:k===4?1.18:.83)*Math.max(.61,1-s.wave*.019);
    }
    const pace=Story.pace(s,this.realm.chapter)*(s.clock<s.winterUntil ? .75 : 1);
    for(const m of s.monsters){
      if(m.hp<=0)continue;
      const e=Enemies[m.type];
      m.hit=Math.max(0,m.hit-dt);m.slow-=dt;m.frozen-=dt;
      if(m.curse>0)m.curse-=dt;
      if(m.venom>0){m.venom-=dt;this.damage(m,m.toxin*dt,-3);if(m.venom<=0)m.toxin=0}
      if(m.burn>0){m.burn-=dt;this.damage(m,m.fire*dt,-2);if(m.burn<=0)m.fire=0}
      if(m.hp<=0||m.frozen>0)continue;
      this.behavior(m,dt);
      const speed=m.type===5?Bosses[this.bossID()].speed:e.speed;
      m.dist+=dt*speed*pace*(m.slow>0?1-m.chill:1)*(m.rage?1.39:m.rank===2?1.15:1)*(m.haste>0?1.28:1);
      this.lanes[m.lane].place(m.dist,m);
      if(s.realmBonus?.archers&&!m.intercepted&&this.lanes[m.lane].length-m.dist<155){
        m.intercepted=true;
        const [x,y]=this.realm.keeps[this.realm.goals[m.lane]];
        this.emit('pierce',x,y-30,m.x,m.y);
        this.damage(m,s.realmBonus.archers,-4);
        if(m.hp<=0)continue;
      }
      if(m.dist>=this.lanes[m.lane].length){
        this.leak(m);continue;
      }
      if((m.type===3||e.trait==='mend')&&(m.heal-=dt)<=0){
        m.heal=3.1;m.action=.32;
        for(const n of s.monsters)if(n!==m&&n.hp>0&&n.hp<n.max&&gap(m,n)<194**2){
          n.hp=Math.min(n.max,n.hp+n.max*(n.type===5?.012:.075));
          this.emit('heal',n.x,n.y);
        }
      }
    }
    for(const t of s.towers)if(t){
      t.flash=Math.max(0,t.flash-dt);
      if(t.stun>0){t.stun-=dt;continue}
      t.cd-=dt;
      if(t.cd>0)continue;
      const stat=this.stats(t.type,t.level,t.branch);
      let aim=null,score=-1;
      for(const m of s.monsters){
        if(m.hp<=0||gap(t,m)>stat.range**2)continue;
        const left=this.lanes[m.lane].length-m.dist;
        const priority=t.target===1?m.hp:t.target===2?left:10000-left;
        if(priority>score){score=priority;aim=m}
      }
      if(aim)this.fire(t,stat,aim);
    }
    // Small groups are cheaper to scan. Recheck life for simultaneous impacts.
    const indexed=s.monsters.length*s.bolts.length>90;
    if(indexed){
      this.targets.clear();
      for(const m of s.monsters)this.targets.set(m.id,m);
    }
    for(let i=s.bolts.length-1;i>=0;i--){
      const b=s.bolts[i];
      let target;
      if(indexed){
        const m=this.targets.get(b.id);
        if(m&&m.hp>0)target=m;
      }else if(b.id>=0){
        for(let j=0;j<s.monsters.length;j++){
          const m=s.monsters[j];
          if(m.id===b.id&&m.hp>0){target=m;break}
        }
      }
      if(target){b.tx=target.x;b.ty=target.y}
      if((b.age+=dt)>=b.duration){
        this.impact(b,target);s.bolts.splice(i,1);
      }
    }
    let alive=0;
    for(const m of s.monsters)if(m.hp>0)s.monsters[alive++]=m;
    s.monsters.length=alive;
    if(s.trial?.id===4)Rules.escort(this,dt);
    if(!s.hp){s.phase='lost';this.emit('lost');return}
    if(s.sent===s.queue.length&&!s.monsters.length){
      if(this.timing)for(const b of s.bolts)this.timing.end(b,s.clock,false);
      s.bolts=[];s.cleared=s.wave;
      for(const t of s.towers)if(t){t.cd=0;t.flash=0}
      s.gold+=24+2*s.wave+(s.deferred||0);s.deferred=0;
      s.phase=s.trial?Rules.clear(s):s.wave===this.realm.waves&&!s.endless?'won':
        Tactics.gift(s)?'gift':'prep';
      this.emit(s.phase,0,0,s.wave);
    }
  }
}
if(typeof module!=='undefined')module.exports={makePath,Battle,Paths,Lanes,Chapters,Realms,Towers,Enemies,wavePlan,Arts,Fusions,artCost,Bosses,bossOf,enemyOf};
