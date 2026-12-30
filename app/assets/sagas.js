'use strict';
// Each entry gives the four maps, combat rules and scenes in narrative order.
// The ending is always free. Epilogues are optional, with no combat advantages.
const Sagas=(()=>{
  const tales=[
    [[0,4,11,26],[0,4,6,1],['رد پر سبز','The green feather'],
      ['تیرهای کماندار یکی‌یکی در مه ناپدید می‌شوند. آخرین تیر، راهی تا برج دیده‌بانی باز کرد.','Every arrow disappears in the mist. The last opens a trail to a watchtower.'],
      ['کودکی با تیردان گمشده در واگن پنهان شده. او را از میان محاصره بگذران.','A child hides in the wagon with the lost quiver. Guide him beyond the siege.'],
      ['دیده‌بان با تیرهای دزدیده‌شده در تاریکی علامت می‌دهد. چراغ‌هایش را خاموش کن.','The watchman signals with the stolen arrows. Snuff out his beacons.'],
      ['کودک حالا دیده‌بان جنگل است. پنج پر سرخ روی آستانه‌اش افتاده‌اند.','The child now watches the forest. Five red feathers lie on his doorstep.']],
    [[1,5,10,36],[4,0,1,3],['هفتمین سوگند','The seventh vow'],
      ['شش سپر از مرز برگشته، اما هفتمی در کاروان پناهنده‌هاست.','Six shields returned from the border. The seventh travels with the refugees.'],
      ['نام یک نانوا پشت سپر حک شده. او تا آخرین لحظه از پل نگهبانی کرد.','A baker’s name is carved behind the shield. He held the bridge to the end.'],
      ['پنج فرمانروا برای پس گرفتن سپر آمده‌اند. سوگند نانوا را کامل کن.','Five lords have come for the shield. Fulfil the baker’s vow.'],
      ['درهای نانوایی دوباره باز شد. این بار حتی یک مهاجم نباید بگذرد.','The bakery opens again. This time nobody breaks through.']],
    [[2,9,23,29],[0,6,8,1],['آتش سرد','Cold fire'],
      ['اخگرهای کوره یخ زده‌اند. شعلهٔ آخر را تا رسیدن آهنگر زنده نگه دار.','The forge has frozen. Keep its last flame alive until the smith returns.'],
      ['در تاریکی، سایه‌ها به جای هیزم خاطره می‌سوزانند. نام آهنگر را به خاطر بیاور.','In the dark, shadows burn memories for fuel. Remember the smith’s name.'],
      ['با شش ابزار باقی‌مانده کوره را دوباره بساز. اولین جرقه نام استاد را پس می‌آورد.','Rebuild with six surviving tools. The first spark restores his name.'],
      ['پنج شعله از کوره گریخته‌اند و هر کدام فرمانروایی را بیدار کرده‌اند.','Five escaped flames have each awakened a lord.']],
    [[3,12,17,47],[6,4,0,3],['آخرین برف','The last snow'],
      ['روی نخستین برف رد پایی از فردا افتاده. راه را تا طلوع نگه دار.','Tomorrow’s footprints cross the first snow. Hold the road until dawn.'],
      ['واگن، بذرهای بهار را می‌برد. دشمن می‌خواهد زمستان را ابدی کند.','The wagon carries the seeds of spring. The enemy wants an endless winter.'],
      ['ملکه تاج یخی را کنار گذاشت. تا آب شدن رود، پشت دروازه بمان.','The queen lays down her crown. Stand guard while the river thaws.'],
      ['یک گل روی تاج روییده. باغ بی‌حصار فقط به یک نگهبان نیاز دارد.','A flower grows on the crown. The unwalled garden needs one perfect guard.']],
    [[4,7,16,80],[6,8,1,0],['نام‌های خاموش','Silent names'],
      ['ناقوس گورستان نامی را جا می‌اندازد. نگهبانان را در تاریکی دنبال کن.','The cemetery bell skips a name. Follow its keepers into the dark.'],
      ['شش سنگ نوشته هنوز خواناست. هر کدام روح یک مدافع را به یاد می‌آورد.','Six inscriptions remain. Each recalls a fallen defender.'],
      ['پنج فرمانروا نام‌ها را به زنجیر بسته‌اند. با شکستن زنجیر مردگان آرام می‌گیرند.','Five rulers have chained the names. Break their hold and let the dead rest.'],
      ['ناقوس حالا نام احضارگر را هم می‌خواند. این بار او باید خودش را نجات دهد.','The bell now speaks the summoner’s own name. Claim it back.']],
    [[5,6,25,31],[4,6,0,1],['بال شکسته','Broken wing'],
      ['تخم اژدها میان بارهای کاروان می‌تپد. شکارچی‌ها بویش را گرفته‌اند.','A dragon egg beats among the cargo. The hunters caught its scent.'],
      ['پوسته در شب شکست. اژدهای کوچک از روشنایی برج‌ها می‌ترسد.','The shell cracked at night. The hatchling fears the tower lights.'],
      ['برای اولین پرواز جا باز کن. سایهٔ دو اژدها روی گردنه می‌افتد.','Clear a path for the first flight. Two dragons now cast shadows on the pass.'],
      ['پنج شکارچی برای آخرین شکار صف بسته‌اند. از آسمان حمله کن.','Five hunters gather for a final hunt. Take the fight to the sky.']],
    [[6,11,18,61],[0,6,3,8],['نیمهٔ دوم خنجر','The missing blade'],
      ['روی دروازه جای دو تیغه هست. سایه‌رو فقط یکی را همراه دارد.','Two blade marks scar the gate. The assassin carries only one knife.'],
      ['رد تیغهٔ دوم به اردوگاه شبانه می‌رسد. قدمی بی‌صدا بردار.','The missing twin lies inside a night camp. Tread softly.'],
      ['هر دو خنجر کلید یک قفل‌اند. پیش از بسته شدن در، راه را بی‌نقص نگه دار.','Both blades fit one lock. Guard the door without a single breach.'],
      ['شش نقشه در اتاق مخفی پیدا شد. با هر انتخاب راه تازه‌ای بساز.','Six plans await in the hidden room. Choose a new way forward.']],
    [[7,13,21,43],[0,8,1,6],['تندر بی‌صدا','Silent thunder'],
      ['آسمان بی‌صدا روشن می‌شود. از برج‌هایی که هنوز برق دارند دفاع کن.','Lightning strikes in silence. Guard the towers that still conduct it.'],
      ['شش میلهٔ مسی را کنار هم بگذار تا صدا به آسمان برگردد.','Set six copper rods to restore sound to the sky.'],
      ['پنج فرمانروا در ابرها پنهان بودند. ضربهٔ آخر پتک، رعد را آزاد می‌کند.','Five lords hid in the clouds. One last hammer blow frees the thunder.'],
      ['صاعقه‌ای آبی راه خانه را در دل شب گم کرده است.','A blue bolt has lost its way home in the night.']],
    [[8,14,19,69],[4,0,3,1],['نیمروز گمشده','Stolen noon'],
      ['سایه‌ها در نیمروز بلند شدند. آینهٔ خورشید را سالم به مرز برسان.','Shadows grew at noon. Escort the sun mirror to the frontier.'],
      ['آینه ترک خورده است. هر تکه راه یکی از مهاجمان را روشن می‌کند.','The mirror cracked. Each shard reveals another raider’s path.'],
      ['نور از شکاف دروازه می‌تابد. هیچ دشمنی نباید به آینه برسد.','Light pours through the gate. Let no enemy reach the mirror.'],
      ['پنج خورشید در آینه افتاده‌اند. تنها یکی واقعی است.','Five suns shine in the mirror. Only one is real.']],
    [[9,3,15,51],[0,4,8,6],['نسخهٔ سبز','The green vial'],
      ['قطره‌ای از چاه به رنگ زمرد درآمد. تا یافتن پادزهر مسیر را ببند.','A drop from the well turns emerald. Hold the line until an antidote is ready.'],
      ['آخرین شیشه روی واگن است. حتی یک ترک، دارو را به زهر تبدیل می‌کند.','The last vial is on the wagon. A crack could turn the cure to poison.'],
      ['شش ماده را انتخاب کن. با اولین جرعه، آب چاه دوباره زلال می‌شود.','Choose six ingredients. The first dose clears the well.'],
      ['زیر نور ماه یک قطره هنوز سبز مانده است. آزمایش تازه‌ای آغاز می‌شود.','One drop stays green by moonlight. A new experiment begins.']],
    [[10,2,20,63],[4,6,1,3],['فانوس بی‌ساحل','A light at sea'],
      ['آخرین فانوس بندر را با کاروان ببر. کشتی‌ها هنوز راه برگشت می‌خواهند.','Carry the last harbour lantern inland. The ships still need a beacon.'],
      ['مه راه را بلعید. ناخدا صدای زنگ کشتی گمشده‌اش را شنید.','Fog swallows the road. The captain hears the bell of her lost ship.'],
      ['پنج غارتگر زنگ را ربوده‌اند. با پس گرفتن آن، ناوگان به خانه برمی‌گردد.','Five raiders stole the bell. Recover it and call the fleet home.'],
      ['جزر کوتاه است. تا برگشت آب از تنها راه خشکی محافظت کن.','Low tide is brief. Guard the only crossing until the sea returns.']],
    [[11,1,24,39],[0,8,3,4],['قلب کوه','Heart of stone'],
      ['قلب سنگی کوه دو بار تپید. ضربهٔ سوم ممکن است دره را بشکافد.','The mountain heart beat twice. A third beat could split the valley.'],
      ['شش ستون را برپا کن. سنگ‌بان شکاف زیر پایش را به خاطر آورد.','Raise six pillars. The warden remembers the fault beneath his feet.'],
      ['یک شکاف باقی مانده. راه مهاجمان را ببند تا قلب کوه آرام بگیرد.','One fracture remains. Stop every invader and still the stone heart.'],
      ['کوه یک سنگ کوچک به روستا بخشید. آن را با کاروان همراه کن.','The mountain gives the village a pebble. Guide it home.']],
    [[12,0,13,77],[4,0,6,1],['سیم هفتم','The seventh string'],
      ['در واگن جز یک چنگ خاموش چیزی نیست. راه را برای نوازنده باز کن.','Only a silent harp rides in the cart. Clear a path for its player.'],
      ['هر موج با یک نت عقب می‌نشیند. شش سیم به صدا درآمده‌اند.','Each wave fades to a note. Six strings have found their voice.'],
      ['در سکوت شب، مردم ترانه را ادامه می‌دهند. صدای آن‌ها سیم هفتم است.','The crowd sings into the night. Their voices are the seventh string.'],
      ['پنج فرمانروا خواستار سکوت‌اند. اجرای دوم را به پایان برسان.','Five rulers demand silence. Finish the encore.']],
    [[13,8,27,35],[0,4,8,3],['گلولهٔ توخالی','The hollow shell'],
      ['از یک گلوله صدای ساعت می‌آید. خط دفاع را نگه دار تا پوسته باز شود.','A shell is ticking. Hold the line until its casing opens.'],
      ['داخل گلوله نقشهٔ انبار باروت پیدا شد. کاروان را از کمین دور کن.','A powder depot map was inside. Steer the wagon past the ambush.'],
      ['با شش ابزار ضامن را جدا کن. گلوله به جای انفجار، باران نور می‌سازد.','Pick six tools to remove the fuse. The shell bursts into light.'],
      ['جشن شروع شد. یک جرقه هم نباید به انبار برسد.','The festival begins. Let no spark reach the depot.']],
    [[14,16,22,87],[6,0,1,8],['سایهٔ ماه','Moon shadow'],
      ['ماه در آب دیده می‌شود، در آسمان نه. تا سحر از تصویرش نگهبانی کن.','The moon is only visible in water. Protect its reflection until dawn.'],
      ['هر موج بخشی از پیشگویی را پاک می‌کند. آینده را دوباره بنویس.','Each wave erases a prophecy. Rewrite the future.'],
      ['پنج سایه دور ماه حلقه زده‌اند. با شکستن حلقه، ماه نو برمی‌گردد.','Five shadows circle the moon. Break the ring to bring the crescent back.'],
      ['شش آینده پیش روست. ماه‌افسون برای اولین بار حق انتخاب دارد.','Six futures lie ahead. For once the seer can choose.']],
    [[15,18,28,97],[0,6,4,1],['پر آخر','The final plume'],
      ['از آشیانه فقط خاکستر مانده. راه را ببند تا راهب آخرین پر را بیابد.','Ash fills the nest. Hold the line while the monk searches for one last plume.'],
      ['نیمه‌شب پر سرخ جان گرفت. دشمنان برای ربودن روشنایی آمده‌اند.','At midnight the red plume stirs. Raiders come to steal its light.'],
      ['خاکستر را به کوه برسان. سیمرغ از دل واگن دوباره پر می‌کشد.','Escort the ashes uphill. The phoenix takes wing from the cart.'],
      ['پنج فرمانروا از آتش تازه بیدار شده‌اند. آشیانه را حفظ کن.','Five rulers awake in the new flame. Defend the nest.']]
  ];
  const cost=24;
  // One optional contract per fight. Counters stay in the trial snapshot.
  const goals=[
    ['تیر به هدف','Arrows landed',8],['ضربهٔ سپر','Shield hits',4],['ضربهٔ آتش','Flame hits',6],['ضربهٔ یخ','Ice hits',6],
    ['برخورد نفرین','Hexes landed',5],['ضربهٔ اژدها','Dragon hits',5],['ضربهٔ خنجر','Blade hits',5],['برخورد رعد','Lightning hits',8],
    ['برخورد نیزه','Spear hits',6],['برخورد سم','Venom hits',7],['ضربهٔ شمشیر','Sabre hits',6],['ضربهٔ سنگ','Stone hits',4],
    ['نت مؤثر','Notes landed',9],['برخورد ترکش','Shell hits',5],['ضربهٔ ماه','Moon hits',5],['مشت آتشین','Fire strikes',7]
  ];
  const reward=q=>[4,8,12,0][q];
  function contract(t,progress=false){
    const n=t.quest,hero=t.lead;
    if(n===3)return tr('نشان پایان داستان','Story seal');
    if(prefs.legends[hero].stars&(1<<n))return tr('ستارهٔ فصل دریافت شد','Chapter star earned');
    const target=n===0?name(goals[hero]):n===1?tr('ورود قهرمان','Deployments'):tr('اجرای نهایی','Ultimates');
    return target+'  '+(progress?num(t.hits||0)+' / ':'')+num(t.target);
  }
  function track(t,kind,i){
    if(t.quest>=3||t.lead!==i||kind!==['heroHit','deploy','ultimate'][t.quest])return;
    t.hits=Math.min(t.target,(t.hits||0)+1);
  }
  function node(lead,quest){
    const [maps,rules]=tales[lead],id=rules[quest];
    return {id,hits:0,target:[goals[lead][2],2,2,0][quest],level:maps[quest],waves:id===1?5:[3,4,5,6][quest],lead,quest};
  }
  function team(lead,partner,n){
    const id=[0,4,1][n];
    return {id,level:[4,12,20][n],waves:[6,6,5][n],lead,partner};
  }
  function allowed(i,q){
    const a=prefs.legends[i];
    return q>=0&&q<=a.chapter&&q<4&&(q!==3||a.extra||a.chapter===4||market.owned.includes('hero_saga'));
  }
  function unlock(i){
    const a=prefs.legends[i],p=prefs.profile;
    if(a.chapter!==3||allowed(i,3)||p.dust<cost)return false;
    a.extra=true;p.dust-=cost;
    if(Collection.commit())return true;
    a.extra=false;p.dust+=cost;return false;
  }
  function finish(s){
    const t=s.trial,i=t.lead,a=prefs.legends[i];
    if(!a||s.phase!=='won'||s.hero.id!==i||s.cleared!==t.waves||t.grant)return;
    if(t.partner!=null&&s.ally?.id===t.partner&&t.partner!==i){
      for(const h of [s.hero,s.ally])prefs.legends[h.id].duo=true;
      t.grant='duo';return;
    }
    if(!Number.isInteger(t.quest)||!allowed(i,t.quest))return;
    const ref=node(i,t.quest);
    if(ref.id!==t.id||ref.level!==s.level||ref.waves!==t.waves)return;
    const bit=1<<t.quest;
    if(t.quest<3&&t.hits>=ref.target&&!(a.stars&bit)){
      a.stars|=bit;t.shards=reward(t.quest);prefs.profile.dust+=t.shards;
    }
    if(t.quest<a.chapter)return;
    a.chapter++;t.grant='story';
    if(a.chapter===1)a.armed=true;
  }
  return {tales,node,team,allowed,finish,cost,unlock,track,reward,contract};
})();
