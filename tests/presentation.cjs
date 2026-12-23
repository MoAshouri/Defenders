'use strict';
// Run after marketing captures on a fresh CI-only profile.
module.exports=async function presentation(tab){
  for(const [width,height] of [[360,640],[393,873],[412,892]]){
    await tab.setViewportSize({width,height});
    await tab.evaluate(async ()=>{
      await FrameArt.requireAll(['map','dune','rose']);
      resize();
      for(const [i,r] of Realms.entries()){
        start(i,null,0,i===10);
        buttons.length=0;hud();deck();
        for(const lane of r.roads){
          const x=X(lane[0][0]),y=Y(lane[0][1]);
          for(const b of buttons){
            if(Math.hypot(Math.max(0,b.x-x,x-b.x-b.w),Math.max(0,b.y-y,y-b.y-b.h))<20)throw Error('Control at entry '+i+' '+b.id);
          }
        }
        if(i===0||i===10||i===22){
          battle.launch();battle.command(512,600);
          if(i===22){battle.spawn(5);introUntil=0}
          render();
          if(!buttons.some(b=>b.id==='ultimate'&&b.y>dock))throw Error('Hero control outside dock');
        }
      }
    });
  }
  await tab.evaluate(async ()=>{
    await FrameArt.requireAll(['map','jade','dune']);
    start(10,null,0,true);
    if(battle.keepLimit()!==12||starsWon()!==3)throw Error('Secret keep');
    const original=drawRange,captured=[];
    try{
      drawRange=(x,y,r)=>captured.push(r);
      const [x,y]=battle.realm.pads[0];
      card=0;drag={x:X(x),y:Y(y),moved:true};field();
      drag=null;tryBuild(0,0);slot=0;field();
    }finally{drawRange=original;drag=null}
    if(captured.length!==2||captured.some(v=>v!==243))throw Error('Preview mismatch '+captured);
    for(const fa of [false,true]){
      prefs.fa=fa;
      for(let k=0;k<Towers.length;k++){
        start(3);state.gold=9999;
        if(!battle.build(0,k))throw Error('Build');
        slot=0;
        for(let l=1;l<=3;l++){
          if(l>1&&!battle.upgrade(0))throw Error('Upgrade');
          fx.length=0;render();
        }
        overlay='evolve';render();
        for(let b=1;b<=3;b++)Bastion.preview(k,3,b,90*b,240,64);
      }
    }
    start(0);state.cleared=10;state.wave=10;state.rewardWave=9;state.phase='won';
    eventFx('won');render();
    if(!buttons.some(b=>b.id==='reveal'))throw Error('Victory skip');
    buttons.find(b=>b.id==='reveal').action();render();
    if(payout.boxes!==1||payout.dust!==9)throw Error('Victory reward');
    buttons.find(b=>b.id==='advance').action();
    if(state.level!==1)throw Error('Next stage');
  });
  await tab.evaluate(()=>{
    start(0);prefs.quality=2;prefs.fps=60;pacing.reset();resize();render();
    const scale=pixel,css=canvas.style.width,clock=state.clock;
    for(let i=0;i<24;i++)pacing.sample(90);
    if(detail()!==0||pixel>scale||canvas.style.width!==css||prefs.quality!==2)throw Error('Adaptive resolution');
    pause();
    scene=page;sceneTime=time-1;
    if(!pacing.paint()||pacing.paint())throw Error('Idle pause repaint');
    cancelTouch();if(!pacing.paint())throw Error('Missing input redraw');
    overlay='';
    for(let i=0;i<520;i++)pacing.sample(16.7);
    if(pixel!==scale||detail()!==2||state.clock!==clock)throw Error('Recovery changed gameplay');
  });
  console.log('Verified load response, idle pause, input redraw and quality recovery');
  console.log('Checked all entries on 3 viewports, Sand Tomb, placement, dual-language upgrades and victory.');
};
