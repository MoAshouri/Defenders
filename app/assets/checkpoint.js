'use strict';
// localStorage replaces a key atomically. Every revision contains both saves
// and all progression. Old keys are import-only, never mixed into new revisions.
const Checkpoint=(()=>{
 const root='defenders.1.',object=o=>!!o&&typeof o==='object'&&!Array.isArray(o);
 const vector=(a,n)=>Array.isArray(a)&&a.length>=n&&a.every(Number.isFinite);
 const matrix=(a,n,m)=>Array.isArray(a)&&a.length>=n&&a.every(v=>vector(v,m));
 const read=k=>{try{return JSON.parse(localStorage.getItem(root+k))}catch{return null}};
 function validBattle(s,trial=false){
   if(!object(s)||s.practice||!!s.trial!==trial||!Number.isInteger(s.level)||!Realms[s.level])return false;
   const r=Realms[s.level];
   if(s.caches!==undefined&&(!Array.isArray(s.caches)||s.caches.length!==3||s.trial||s.net||s.custom||s.secret||
      !s.caches.every(a=>a&&Number.isInteger(a.hp)&&a.hp>=0&&a.hp<=2&&Number.isFinite(a.x+a.y)&&
        a.x>=0&&a.x<=1024&&a.y>=0&&a.y<=1536&&[0,1,2].includes(a.kind))))return false;
   return ['fight','prep','gift'].includes(s.phase)&&['wave','gold','hp','clock','cleared','sent','kills'].every(k=>Number.isFinite(s[k]))&&
     Array.isArray(s.towers)&&s.towers.length===r.pads.length&&s.towers.every(t=>t===null||object(t)&&Towers[t.type]&&[1,2,3].includes(t.level))&&
     Array.isArray(s.monsters)&&s.monsters.every(m=>object(m)&&Enemies[m.type]&&r.roads[m.lane??0]&&Number.isFinite(m.dist))&&
     Array.isArray(s.bolts)&&s.bolts.every(b=>object(b)&&Towers[b.type])&&Array.isArray(s.queue)&&
     vector(s.spells,2)&&vector(s.perks,3)&&(!s.castles||vector(s.castles,r.keeps.length))&&
     (!s.hero||object(s.hero)&&Heroes.roster[s.hero.id])&&
       (s.trial?.partner==null?!s.ally:object(s.ally)&&s.ally.id===s.trial.partner&&Heroes.roster[s.ally.id]&&
         s.ally.id!==s.hero?.id&&['xp','health','energy','life','cool'].every(k=>Number.isFinite(s.ally[k])))&&(!trial||object(s.trial)&&Trials.modes[s.trial.id]&&
       (s.trial.season==null||Seasons.catalog[s.trial.season]))&&true;
 }
 const profile=p=>object(p)&&Number.isFinite(p.xp)&&matrix(p.gear,6,5)&&vector(p.worn,6)&&matrix(p.skills,8,3)&&
   Array.isArray(p.quests)&&p.quests.every(q=>object(q)&&Array.isArray(q.counts)&&Array.isArray(q.claimed))&&
   (!p.collections||Array.isArray(p.collections)&&p.collections.length===5&&p.collections.every(v=>matrix(v,6,5)));
 const options=p=>object(p)&&vector(p.stars,1)&&vector(p.records,1);
 const command=c=>object(c)&&(!c.stats||object(c.stats))&&(!c.login||object(c.login))&&(!c.seasons||Array.isArray(c.seasons)&&c.seasons.every(a=>object(a)&&Array.isArray(a.free)&&Array.isArray(a.special)&&object(a.claims)&&object(a.goals)))&&
   (!c.periods||Array.isArray(c.periods)&&c.periods.every(a=>object(a)&&object(a.value)&&object(a.claimed)))&&
   (c.pinned==null||!!Seasons.catalog[c.pinned]);
 function restore(){
   const a=read('snapshot'),b=read('snapshot.bak');
   const current=[a,b].filter(s=>s?.schema===1&&options(s.options)&&Number.isSafeInteger(s.rev)).sort((x,y)=>y.rev-x.rev);
   // Prefer a whole, internally consistent revision over splicing a newer
   // profile to a stale fight. Only salvage fields when neither copy is intact.
   const whole=current.find(({options:p,battle:b})=>
     (b===null||validBattle(b))&&profile(p.profile)&&command(p.command)&&object(p.kingdom)&&object(p.arena)&&
     (!p.arena.save||validBattle(p.arena.save,true))&&vector(p.xp,8)&&matrix(p.ratings,3,1)&&
     matrix(p.portals,3,1)&&Array.isArray(p.discovered));
   if(whole&&whole!==current[0])return {options:whole.options,battle:whole.battle,rev:current[0].rev};
   const [first,second]=current.length?current:[{options:read('options'),battle:read('battle')},{options:read('options.bak'),battle:read('battle.bak')}];
   const p=options(first.options)?first.options:options(second?.options)?second.options:null;
   const fallback=second?.options;
   if(p){
     for(const [key,ok] of Object.entries({profile,command,kingdom:object,arena:object,xp:v=>vector(v,8),ratings:v=>matrix(v,3,1),portals:v=>matrix(v,3,1),discovered:Array.isArray})){
       if(p[key]!==undefined&&!ok(p[key]))p[key]=ok(fallback?.[key])?fallback[key]:undefined;
     }
     if(p.arena?.save&&!validBattle(p.arena.save,true)){
       const prev=fallback?.arena?.save;p.arena.save=validBattle(prev,true)?prev:null;
     }
     if(!Heroes.roster[p.active])p.active=0;
     if(!Chapters[p.chapter])p.chapter=0;
     if(![0,1,2].includes(p.difficulty))p.difficulty=0;
     if(![30,45,60,90,120].includes(p.fps))p.fps=60;
     if(![0,1,2].includes(p.quality))p.quality=2;
   }
   let slot=first.battle;
   if(!validBattle(slot))slot=(slot!=null||!current.length)&&validBattle(second?.battle)?second.battle:null;
   return {options:p,battle:slot,rev:first.rev||0};
 }
 const loaded=restore();let rev=loaded.rev,previous='',ok=true;
 function put(options,battle){
   try{
     const body=JSON.stringify({options,battle});
     if(previous===body&&ok)return true;
     const data=JSON.stringify({schema:1,rev:rev+1,options,battle});
     localStorage.setItem(root+'snapshot',data);
     rev++;previous=body;
     // The mirror is written after the commit. A failed mirror cannot roll it back.
     localStorage.setItem(root+'snapshot.bak',data);
     ok=true;return true;
   }catch{ok=false;return false}
 }
 return {loaded,put,validBattle,get healthy(){return ok},get revision(){return rev}};
})();
