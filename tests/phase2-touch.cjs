'use strict';
const assert=require('node:assert/strict');
module.exports=async function(tab,tap,wait){
 const shot=async id=>{
   await tab.waitForTimeout(370);
   await tab.screenshot({path:'out/screens/second-'+id+'.png'});
 };
 await tab.evaluate(()=>{
   prefs.calm=false;mainMenu();Court.open('journal');
   Treasury.refresh(prefs.profile);prefs.profile.quests[0].claimed=[];prefs.profile.quests[0].counts.fill(30);
   pacing.dirty=true;
 });
 await tap('inbox');await shot('inbox');await tap('takeAll');
 await wait(()=>buttons.some(b=>b.id==='closeInbox'));
 assert(await tab.evaluate(()=>!Inbox.rows(prefs,market.owned).length));
 await tap('closeInbox');
 await tab.evaluate(()=>{
   mainMenu();openVault();vault.tab=1;
   Object.assign(vault,{item:0,grade:1,set:1});
   prefs.profile.worn[0]=0;prefs.profile.family[0]=0;
   Treasury.stock(prefs.profile,1)[0][1]=1;pacing.dirty=true;
 });
 await tap('wear');await shot('equipment');await tap('cancelGear');
 assert(await tab.evaluate(()=>prefs.profile.family[0]===0));
 await tab.evaluate(()=>{mainMenu();select();moveChapter(6);brief(chapterIndex(6)[0],false);pacing.dirty=true});
 await tap('benefits');await shot('kingdom');await tap('backBenefits');await tap('closeBrief');
 await tab.evaluate(()=>{mainMenu();page='shop';pacing.dirty=true});
 for(let i=0;i<4;i++){
   await tap('sku'+i);await shot('store'+i);await tap('buy');
   assert(await tab.evaluate(()=>market.original&&!market.preview&&!window.DefendersMarket));await tap('back');
 }
 await tab.evaluate(()=>{mainMenu();page='kingdom';prefs.calm=true;pacing.dirty=true});
 await wait(()=>buttons.some(b=>b.id==='plot9'));
 for(const lang of [true,false])for(const light of [1,3])for(let tier=1;tier<=5;tier++){
   await tab.evaluate(([fa,sky,n])=>{
     prefs.fa=fa;prefs.kingdom.style[4]=sky;prefs.kingdom.levels.fill(n);
     render();
     for(let i=0;i<10;i++){
       const b=buttons.find(q=>q.id==='plot'+i);
       if(!b||buttonAt(b.x+b.w/2,b.y+b.h/2)!==b)throw Error('Blocked plot '+i);
     }
   },[lang,light,tier]);
   if(tier===5)await shot('city-'+lang+'-'+light);
 }
 console.log('Phase two: touch, settlement, store previews, bonus comparison and 200 city plots');
};