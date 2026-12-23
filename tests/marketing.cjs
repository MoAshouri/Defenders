// Promotional captures use the shipped renderer at phone resolution. The automated
// player only has access to the normal starting budget, upgrades, rewards and spells.
module.exports=async function capture(page){
  const fs=require('node:fs');fs.mkdirSync('out/screens',{recursive:true});
  await page.setViewportSize({width:420,height:910});
  await page.evaluate(()=>{prefs.fa=true; prefs.fx=false; prefs.music=false; overlay=''; page=scene='home';sceneTime=time-1;saved=null;resize()});
  const save=async key=>{
    const jpg=await page.evaluate(()=>{
      pixel=1080/W;canvas.width=1080;canvas.height=2340;
      ctx.setTransform(pixel,0,0,pixel,0,0);render();
      const shot=canvas.toDataURL('image/jpeg',.91).split(',')[1];
      resize();return shot;
    });
    fs.writeFileSync('out/screens/'+key+'.jpg',Buffer.from(jpg,'base64'));
  };
  await save('07-cover');
  for(const [level,wave,file,seek] of [[17,12,'01-moon',5.9],[6,9,'02-jade',4.9],[9,9,'03-oasis',6],[14,11,'04-coral',5],[22,16,'05-crown',5],[3,4,'08-upgrade',3]]){
    await page.evaluate(async ([level,wave,seek])=>{
      await FrameArt.requireAll([Realms[level].art]);
      start(level);
      const plan=[3,1,2,4,0];
      for(let w=1;w<=wave;w++){
        for(let j=0;j<state.towers.length*3;j++){
          const i=Math.floor(j/9)*3+j%3;
          if(i>=state.towers.length)continue;
          if(!state.towers[i])battle.build(i,plan[i%5]);else battle.upgrade(i);
        }
        if(!battle.launch())throw Error('Cannot launch wave '+w+' at '+level);
        for(let t=0;t<(w===wave?seek*60:6000)&&state.phase==='fight';t++){
          battle.step(1/60);
          const boss=state.monsters.find(m=>m.type===5),a=boss||state.monsters[0];
          if(w!==wave&&a&&(state.monsters.length>=4||boss)&&a.dist>350){
            if(!state.spells[1])battle.spell(1,a.x,a.y);
            if(a.dist>800&&!state.spells[0])battle.spell(0);
          }
          for(let k=fx.length-1;k>=0;k--)if((fx[k].age+=1/60)>fx[k].life)fx.splice(k,1);
        }
        if(state.phase==='gift')battle.choose(level===22?1:0);
      }
      introUntil=0;sceneTime=time-1;scene=page;shake=frost=flash=0;toast='';
      if(level===3)slot=state.towers.findIndex(t=>t&&t.level<3);
    },[level,wave,seek]);
    await save(file);
  }
  await page.evaluate(()=>{select();scene=page;sceneTime=time-1;moveChapter(1);pageTurn=-2});await save('06-campaign');
};
