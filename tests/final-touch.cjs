'use strict';
const assert=require('node:assert/strict');
module.exports=async function third(tab,tap,wait){
  const shot=async id=>{
    await tab.waitForTimeout(320);
    await tab.screenshot({path:'out/screens/final-'+id+'.png'});
  };
  await tab.evaluate(()=>{prefs.fa=true;prefs.kingdom.style=[0,0,0,2,1,1];pacing.dirty=true});
  await shot('town');await tap('plot0');await shot('throne');
  await tap('panorama');await shot('panorama');await tap('hallMenu');
  await tap('design');await tab.evaluate(()=>window.goBack());
  await wait(()=>buttons.some(b=>b.id==='panorama'));
  await tap('closeCity');await tap('cityBack');await tap('shop');
  for(const [sku,count] of [[1,16],[2,18],[3,10]]){
    await tap('sku'+sku);await tap('model1');await tap('fieldSize');
    await tab.evaluate(n=>{
      for(let i=0;i<n;i++){
        market.pick=i;render();
        if(market.preview||!buttons.some(b=>b.id==='fieldSize'))throw Error('Leaking preview '+i);
      }
    },count);
    await tap('fieldSize');await shot('sku'+sku);await tap('back');
  }
  await tap('back');
  const pairs=await tab.evaluate(()=>{
    const prev=prefs.calm;let n=0;
    for(const calm of [false,true])for(const tier of [1,20])for(let i=0;i<16;i++){
      prefs.calm=calm;
      const frames=[false,true].map(flip=>{
        ctx.save();ctx.setTransform(1,0,0,1,0,0);ctx.clearRect(0,0,200,200);
        heroArt(i,100,100,144,tier,{phase:1,gait:1,t:1,flip});
        ctx.restore();return ctx.getImageData(0,0,200,200).data;
      });
      if(frames[0].every((x,j)=>x===frames[1][j]))throw Error('Facing '+i+' '+tier+' '+calm);
      n++;
    }
    prefs.calm=prev;mainMenu();pacing.dirty=true;return n;
  });
  assert.equal(pairs,64);
  console.log('Throne, council return, full hall, 44 models and 64 hero direction pairs passed');
};
