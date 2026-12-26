'use strict';
const Chronicle=(()=>{
  // Each chapter has a briefing, the enemy's challenge and the hero's reply.
  const text=[
    [['رد تاج دزدیده‌شده به آسیاب می‌رسد.','The stolen crown’s trail ends at the mill.'],
     ['با هر ضرب طبل، یک دروازه می‌شکند!','With every beat, another gate falls!'],
     ['در طبلش برگ یشم پیدا کردم. به جنگل می‌رویم.','A jade leaf in his drum. We head for the forest.']],
    [['ریشه‌های جنگل از آتش اژدها می‌لرزند.','Dragonfire shakes the forest to its roots.'],
     ['شعله‌ام آخرین رد پا را هم می‌سوزاند.','My fire will burn away the last footprints.'],
     ['شن طلایی زیر بال‌هایش بود. کاروان را خبر کن.','Gold sand under its wings. Alert the caravan.']],
    [['یک تکه از تاج زیر شن‌های معبد می‌درخشد.','A crown shard glints beneath the temple sands.'],
     ['هزار سال است که این خزانه را نگه داشته‌ام.','I have guarded this vault for a thousand years.'],
     ['این تکه مثل قطب‌نما به سوی دریاست.','The shard points out to sea like a compass.']],
    [['آخرین کشتی سلطنتی در آب‌سنگ‌ها گیر افتاده.','The last royal ship is stranded on the reef.'],
     ['دریا تاج دیگری به ساحل پس نمی‌دهد.','The sea will never yield another crown.'],
     ['ملوان‌ها نجات یافتند. از جزیرهٔ سایه می‌گویند.','The rescued crew speak of an island of shadows.']],
    [['سایه‌ای تکه‌های تاج را به هم می‌دوزد.','A shadow binds the shards of the crown.'],
     ['به نام تاج، مردگان را فرامی‌خوانم!','In the crown’s name, I summon the dead!'],
     ['سایه شکست. پل ابرها دوباره پیداست.','The shadow lifts. Cloudbridge is visible again.']],
    [['تاج شکسته بالای آخرین دژ معلق است.','The shattered crown hangs above the final keep.'],
     ['تاج را بده تا آسمان دوباره فرمان براند!','Yield the crown and let the sky reign again!'],
     ['تاج را به شش نگین تقسیم کردیم. هر سرزمین یکی.','We made six gems of the crown. One for each realm.']]
  ];
  const zones=[
    [['آسیاب گرگ‌ها','Wolf Mill'],['هر موج با دو گرگ آغاز می‌شود','Two wolves lead each wave']],
    [['بیشهٔ مه','Mistwood'],['برد همهٔ برج‌ها ۱۲٪ کمتر است','Tower range falls by 12%']],
    [['مقبرهٔ شنی','Sand Tomb'],['هر دژ فقط ۱۲ جان دارد','Each keep starts with 12 health']],
    [['گرداب','The Maelstrom'],['هر موج یک کمین دارد','Every wave has an ambush']],
    [['ساعت ارواح','Ghost Hour'],['دشمنان ۱۸٪ سریع‌ترند','Enemies move 18% faster']],
    [['برج سپیده','Dawn Spire'],['جان فرمانروا ۵۰٪ بیشتر است','The boss has 50% more health']]
  ];
  const regions=typeof module==='undefined'?Regions:require('./regions.js');
  regions.forEach(r=>{text.push(r.story);zones.push(r.challenge)});
  const modes=[['عادی','Normal'],['سخت','Hard'],['کابوس','Nightmare']];
  function init(p){
    p.difficulty??=0;
    p.ratings??=[p.stars.slice(),p.stars.map(()=>0),p.stars.map(()=>0)];
    p.portals??=modes.map(()=>zones.map(()=>0));
    p.discovered??=p.stars.map(n=>n>0);
    // Append slots without resetting any of the three difficulty records.
    for(const row of p.ratings)while(row.length<p.stars.length)row.push(0);
    for(const row of p.portals)while(row.length<zones.length)row.push(0);
    while(p.discovered.length<p.stars.length)p.discovered.push(false);
  }
  const keepLimit=(s,chapter)=>s.secret&&chapter===2?12:20;
  function apply(b,difficulty,secret){
    const s=b.data;
    s.difficulty=difficulty;s.secret=secret;s.rewardBonus=difficulty+Number(secret);
    if(secret&&b.realm.chapter===6)s.gold-=120;
    if(secret&&b.realm.chapter===2){s.hp=keepLimit(s,b.realm.chapter);s.castles.fill(s.hp)}
  }
  function victory(p,s,chapter,stars){
    if(s.secret){
      const row=p.portals[s.difficulty];row[chapter]=Math.max(row[chapter],stars);
    }else{
      const row=p.ratings[s.difficulty];
      row[s.level]=Math.max(row[s.level],stars);
      p.stars[s.level]=Math.max(p.stars[s.level],stars);
    }
  }
  const health=(s,chapter,boss)=>[1,1.22,1.52][s.difficulty]*(s.secret&&boss&&chapter===5?1.5:s.secret&&chapter===9?1.15:1);
  const pace=(s,chapter)=>[1,1.05,1.12][s.difficulty]*(s.secret&&[4,7].includes(chapter)?1.18:1);
  function waves(s,chapter,plan){
    if(s.secret&&chapter===0)plan.unshift(1,1);
    if(s.secret&&chapter===8)plan.unshift(20,20);
    return plan;
  }
  return {keepLimit,text,zones,modes,init,apply,victory,health,pace,waves};
})();
if(typeof module!=='undefined')module.exports=Chronicle;
