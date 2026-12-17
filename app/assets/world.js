'use strict';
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
const Paths=Realms.map(m=>makePath(m.road));
const Towers=[
 {name:['کماندار','Archer'],tip:['شلیک سریع به یک هدف','Rapid single shots'],cost:70,range:270,hit:19,cd:0.46,color:'#a5f86a'},
 {name:['توپ','Mortar'],tip:['انفجار گروهی علیه زره','Splash • breaks armor'],cost:110,range:288,hit:51,cd:1.62,color:'#ffc66c'},
 {name:['یخ','Frost'],tip:['کند کردن گروهی دشمنان','Chills nearby enemies'],cost:90,range:245,hit:13,cd:1.05,color:'#76f4ff'},
 {name:['رعد','Storm'],tip:['برق زنجیره‌ای بین چند هدف','Chains through a pack'],cost:130,range:250,hit:30,cd:0.98,color:'#cb91ff'},
 {name:['آتش','Ember'],tip:['سوزاندن زره و جان دشمن','Armor-piercing burn'],cost:105,range:234,hit:24,cd:0.72,color:'#ff8860'}
];
const Enemies=[
 {name:['گابلین','Goblin'],tip:['دسته‌جمعی حمله می‌کند','Rushes in large groups'],hp:80,speed:126,gold:6,leak:1,size:99},
 {name:['گرگ','Wolf'],tip:['سریع است، با یخ کندش کن','Fast runner • slow with frost'],hp:87,speed:213,gold:7,leak:1,size:112},
 {name:['زره‌پوش','Iron orc'],tip:['در برابر تیر مقاوم است','Resists arrows'],hp:260,speed:102,gold:12,leak:2,size:121},
 {name:['ساحر','Warlock'],tip:['همراهانش را درمان می‌کند','Heals nearby allies'],hp:174,speed:121,gold:11,leak:2,size:115},
 {name:['غول سنگی','Golem'],tip:['کند، جان‌سخت و مقاوم به یخ','Heavy • resists frost'],hp:690,speed:85,gold:21,leak:3,size:158},
 {name:['ارباب دوزخ','Dreadlord'],tip:['با نصف شدن جانش خشمگین می‌شود','Enrages below half health'],hp:2470,speed:82,gold:80,leak:20,size:196}
];
const Relics=[
 {name:['قلب اژدها','Dragonheart'],tip:['۲۲٪ قدرت بیشتر برای همه‌ی برج‌ها','All towers deal 22% more damage'],icon:4},
 {name:['چشم عقاب','Eagle Eye'],tip:['۱۸٪ برد بیشتر و ۱۰٪ شلیک سریع‌تر','18% more range and 10% faster fire'],icon:0},
 {name:['خزانه‌ی شاه','Royal Mint'],tip:['۲۲۰ سکه و ترمیم ۴ جان قلعه','Gain 220 gold and repair 4 hearts'],icon:5}
];
const gap=(a,b)=>(a.x-b.x)**2+(a.y-b.y)**2;
function wavePlan(level,w) {
  const last=Realms[level].waves;
  const sets=['00000000','00100100100','00200200200','1100110011011','0203020203020','2014130120102','01121031121103112','20243020243022','13114113211341122','43021244112230232','21133221142234113122','42134421032411430242','41214433141214433122','443221343241432214324'];
  const tier=Math.min(13,w-1+level);
  let list=sets[tier];
  if(w%5===0 && w<last)list+='04';
  if(w===last || (w>last && (w-last)%4===0))list=list.slice(0,5)+'5'+list.slice(5);
  if(w>last)list+='1234'.repeat(Math.min(6,Math.floor((w-last)/2)));
  return Array.from(list,Number);
}

class Battle {
  constructor(level,save=null,emit=()=>{}) {
    this.emit=emit;
    const realm=Realms[level];
    this.data=save||{
      level,hp:20,gold:realm.gold,wave:0,cleared:0,kills:0,clock:0,
      towers:realm.pads.map(()=>null),monsters:[],bolts:[],serial:0,phase:'prep',
      queue:[],sent:0,delay:0,spells:[0,0],perks:[0,0,0],endless:false
    };
    this.realm=realm; this.path=Paths[level];
  }
  stats(type,level=1){
    const t=Towers[type],p=this.data.perks;
    return {
      power:Math.round(t.hit*[1,1.83,3.18][level-1]*(1+p[0]*.22)),
      range:t.range*(1+.075*(level-1))*(1+.18*p[1]),
      cd:t.cd/((1+.09*(level-1))*(1+.1*p[1])),
      price:level===3?0:Math.round(t.cost*(level===1?.9:1.38))
    };
  }
  build(slot,type){
    const s=this.data,t=Towers[type];
    if(!t || s.towers[slot]!==null || s.gold<t.cost)return false;
    const [x,y]=this.realm.pads[slot];
    s.gold-=t.cost;
    s.towers[slot]={x,y,type,level:1,paid:t.cost,cd:0,target:0,flash:0};
    this.emit('build',x,y,t.color);
    return true;
  }
  upgrade(slot){
    const s=this.data,t=s.towers[slot];
    if(!t||t.level>=3)return false;
    const price=this.stats(t.type,t.level).price;
    if(s.gold<price)return false;
    s.gold-=price;t.paid+=price;t.level++;t.cd=0;
    this.emit('build',t.x,t.y,'#ffd661');
    return true;
  }
  sell(slot){
    const s=this.data,t=s.towers[slot]; if(!t)return;
    const refund=Math.floor(.75*t.paid);
    s.gold+=refund;s.towers[slot]=null;
    this.emit('gold',t.x,t.y,refund);
  }
  launch(){
    const s=this.data;
    if(s.phase!=='prep')return false;
    s.phase='fight';s.wave++;s.sent=0;s.delay=.14;
    s.queue=wavePlan(s.level,s.wave);
    this.emit('wave',0,0,s.wave);
    return true;
  }
  choose(i){
    const s=this.data;
    if(s.phase!=='gift'||!Relics[i])return;
    s.perks[i]++;s.phase='prep';
    if(i===2){s.gold+=220;s.hp=Math.min(20,s.hp+4)}
  }
  spawn(type){
    const s=this.data,e=Enemies[type];
    const scale=(1+s.level*.16)*(1+.106*(s.wave-1)+.015*(s.wave-1)**2)*1.16**Math.max(0,s.wave-this.realm.waves);
    const hp=Math.round(e.hp*scale);
    const m={id:++s.serial,type,max:hp,hp,dist:0,dir:1,slow:0,chill:0,frozen:0,burn:0,fire:0,heal:2.2,hit:0,rage:false};
    this.path.place(0,m);s.monsters.push(m);
    if(type===5)this.emit('boss',m.x,m.y);
    return m;
  }
  damage(m,dmg,kind){
    if(m.hp<=0)return;
    const s=this.data;
    if(kind===0 && (m.type===2||m.type===4))dmg*=.44;
    if(kind===1 && m.type===2)dmg*=1.45;
    m.hp-=dmg;
    if(kind!==6)m.hit=.09;
    if(m.hp<=0){
      const e=Enemies[m.type];s.kills++;s.gold+=e.gold;
      this.emit('kill',m.x,m.y,e.gold,m.type);
    }else if(m.type===5&&!m.rage&&m.hp<m.max*.5){
      m.rage=true;this.emit('rage',m.x,m.y);
    }
  }
  spell(i,x,y){
    const s=this.data;if(s.phase!=='fight'||s.spells[i]>0||!s.monsters.length)return false;
    if(i===0){
      s.spells[0]=23;
      for(const m of s.monsters)m.frozen=m.type===5?2.1:4;
      this.emit('blizzard',0,0);
    }else if(i===1&&Number.isFinite(x+y)){
      s.spells[1]=18;
      for(const m of s.monsters)if(gap({x,y},m)<224**2)this.damage(m,145+30*s.wave+m.max*(m.type===5?.08:.19),5);
      this.emit('meteor',x,y);
    }else return false;
    return true;
  }
  fire(t,stat,target){
    const s=this.data,k=t.type;
    t.cd=stat.cd;t.flash=.15;
    if(k===3){
      let prev=t,unit=target;const seen=[];
      for(let hop=0;hop<2+t.level&&unit;hop++){
        this.emit('arc',prev.x,prev.y,unit.x,unit.y,hop);
        this.damage(unit,stat.power*.8**hop,3);
        seen.push(unit);prev=unit;unit=null;
        let best=178**2;
        for(const m of s.monsters){
          const d=gap(prev,m);
          if(d<best&&m.hp>0&&!seen.includes(m)){best=d;unit=m}
        }
      }
      return;
    }
    const duration=.045+Math.sqrt(gap(t,target))/(k===1?895:1510);
    s.bolts.push({type:k,power:stat.power,level:t.level,id:target.id,
      x:t.x,y:t.y,tx:target.x,ty:target.y,age:0,duration});
    this.emit('shot',t.x,t.y,k);
  }
  impact(b,target){
    const s=this.data,k=b.type;
    if(k===1||k===2){
      const radius=(k===1?113:135)+9*b.level;
      this.emit('impact',b.tx,b.ty,k,radius);
      for(const m of s.monsters)if(gap(m,{x:b.tx,y:b.ty})<radius*radius){
        this.damage(m,b.power,k);
        if(k===2){m.slow=1.66;m.chill=(.40+.06*b.level)*(m.type>=4?.48:1)}
      }
    }else if(target){
      this.damage(target,b.power,k);
      if(k===4){target.burn=2.5;target.fire=Math.max(target.fire,b.power*.84)}
      this.emit('spark',b.tx,b.ty,Towers[k].color);
    }
  }
  step(dt){
    const s=this.data;
    if(s.phase!=='fight')return;
    s.clock+=dt;
    for(let i=0;i<2;i++)s.spells[i]=Math.max(0,s.spells[i]-dt);
    if(s.sent<s.queue.length && (s.delay-=dt)<=0){
      const k=s.queue[s.sent++];
      this.spawn(k);
      s.delay=(k===5?1.85:k===1?.57:k===4?1.18:.83)*Math.max(.61,1-s.wave*.019);
    }
    for(const m of s.monsters){
      if(m.hp<=0)continue;
      const e=Enemies[m.type];
      m.hit=Math.max(0,m.hit-dt);m.slow-=dt;m.frozen-=dt;
      if(m.burn>0){m.burn-=dt;this.damage(m,m.fire*dt,6);if(m.burn<=0)m.fire=0}
      if(m.hp<=0||m.frozen>0)continue;
      m.dist+=dt*e.speed*(m.slow>0?1-m.chill:1)*(m.rage?1.48:1);
      this.path.place(m.dist,m);
      if(m.dist>=this.path.length){
        m.hp=0;s.hp=Math.max(0,s.hp-e.leak);this.emit('leak',m.x,m.y,e.leak);continue;
      }
      if(m.type===3&&(m.heal-=dt)<=0){
        m.heal=3.1;
        for(const n of s.monsters)if(n!==m&&n.hp>0&&n.hp<n.max&&gap(m,n)<194**2){
          n.hp=Math.min(n.max,n.hp+n.max*(n.type===5?.012:.075));
          this.emit('heal',n.x,n.y);
        }
      }
    }
    for(const t of s.towers)if(t){
      t.flash=Math.max(0,t.flash-dt);t.cd-=dt;
      if(t.cd>0)continue;
      const stat=this.stats(t.type,t.level);
      let aim=null,score=-1;
      for(const m of s.monsters){
        if(m.hp<=0||gap(t,m)>stat.range**2)continue;
        const priority=t.target===1?m.hp:t.target===2?this.path.length-m.dist:m.dist;
        if(priority>score){score=priority;aim=m}
      }
      if(aim)this.fire(t,stat,aim);
    }
    for(let i=s.bolts.length-1;i>=0;i--){
      const b=s.bolts[i],target=s.monsters.find(m=>m.id===b.id&&m.hp>0);
      if(target){b.tx=target.x;b.ty=target.y}
      if((b.age+=dt)>=b.duration){
        this.impact(b,target);s.bolts.splice(i,1);
      }
    }
    s.monsters=s.monsters.filter(m=>m.hp>0);
    if(!s.hp){s.phase='lost';this.emit('lost');return}
    if(s.sent===s.queue.length&&!s.monsters.length){
      s.bolts=[];s.cleared=s.wave;
      for(const t of s.towers)if(t){t.cd=0;t.flash=0}
      s.gold+=24+2*s.wave;
      s.phase=s.wave===this.realm.waves&&!s.endless?'won':
        (s.wave===3||s.wave===7||s.wave===11||s.endless&&s.wave%5===0)?'gift':'prep';
      this.emit(s.phase,0,0,s.wave);
    }
  }
}
if(typeof module!=='undefined')module.exports={Battle,Paths,Realms,Towers,Enemies,wavePlan};
