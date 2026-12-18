'use strict';
// Local soundtrack and live battle effects. No external requests.
const Sound=(()=>{
  let ctx,master,noise,last={},beat=0,next=0,music,track,failed=false,playing=false;
  const melody=[62,69,74,76,77,76,74,69,65,72,77,79,81,79,77,72,60,67,72,74,76,74,72,67,57,64,69,71,73,71,69,64];
  const hz=n=>440*2**((n-69)/12);
  function open(){
    try{
      if(!ctx){
        ctx=new (window.AudioContext||window.webkitAudioContext)();
        master=ctx.createGain();master.gain.value=.6;master.connect(ctx.destination);
        music=ctx.createGain();music.gain.value=0;music.connect(ctx.destination);
        fetch('score.ogg').then(r=>r.arrayBuffer()).then(buf=>ctx.decodeAudioData(buf)).then(decoded=>{
          track=ctx.createBufferSource();track.buffer=decoded;track.loop=true;track.connect(music);track.start();
        }).catch(()=>{failed=true});
        noise=ctx.createBuffer(1,ctx.sampleRate*.5,ctx.sampleRate);
        const p=noise.getChannelData(0);for(let i=0;i<p.length;i++)p[i]=Math.random()*2-1;
      }
      if(ctx.state==='suspended')ctx.resume();
    }catch(_){}
  }
  function tone(f,end,dur,vol,type='sine',delay=0){
    if(!ctx||!master||ctx.state!=='running')return;
    const now=ctx.currentTime+delay,g=ctx.createGain();
    const a=type==='noise'?ctx.createBufferSource():ctx.createOscillator();
    if(type==='noise'){
      a.buffer=noise;
      const filter=ctx.createBiquadFilter();filter.frequency.value=f;filter.type='lowpass';
      a.connect(filter);filter.connect(g);
    }else{
      a.type=type;a.frequency.setValueAtTime(f,now);a.frequency.exponentialRampToValueAtTime(end,now+dur);a.connect(g);
    }
    g.gain.setValueAtTime(.0001,now);g.gain.exponentialRampToValueAtTime(vol,now+.009);
    g.gain.exponentialRampToValueAtTime(.0001,now+dur);
    g.connect(master);a.start(now);a.stop(now+dur+.01);
  }
  function play(k,id){
    if(!ctx||!prefs.fx||ctx.state!=='running')return;
    if(ctx.currentTime-(last[k]||-1)<(k==='shot'?.08:.045))return;
    last[k]=ctx.currentTime;
    const chime=(ns,vol=.13)=>ns.forEach((n,i)=>tone(hz(n),hz(n),.55,vol,'triangle',.095*i));
    switch(k){
      case 'build': chime([67,74,79]);break;
      case 'wave':chime([50,57,62]);break;
      case 'won': chime([60,64,67,72,76,79,84],.25);break;
      case 'gift':case 'prep':chime([69,76,81]);break;
      case 'lost':chime([57,53,50,45,38],.24);break;
      case 'gold':case 'kill':tone(1150,1760,.12,.055);break;
      case 'shot':if(id===1)tone(125,36,.24,.25);else tone(id===2?900:560,170,.09,.054,'triangle');break;
      case 'arc':tone(2400,90,.17,.083,'noise');break;
      case 'impact':if(id===1)tone(470,45,.31,.21,'noise');else tone(1380,920,.14,.03);break;
      case 'blizzard':tone(4500,200,.48,.23,'noise');chime([86,83,81,76]);break;
      case 'meteor':case 'boss':case 'rage':tone(160,27,.65,.46,'triangle');tone(880,80,.46,.4,'noise');break;
      case 'leak':tone(200,66,.33,.25,'triangle');break;
      case 'tap':tone(605,870,.077,.085);break;
      case 'deny':tone(187,99,.18,.17,'triangle');break;
    }
  }
  function tick(action){
    if(!ctx||ctx.state!=='running')return;
    if(!failed){
      const target=prefs.music?(action?.64:.43):0;
      if(target!==playing){music.gain.setTargetAtTime(target,ctx.currentTime,.11);playing=target}
      return;
    }
    if(!prefs.music||ctx.currentTime<next)return;
    const i=beat++%32,n=melody[i],base=melody[i-i%8]-24;
    next=ctx.currentTime+(action?.217:.329);
    if(i%4===0) {
      tone(hz(base),hz(base),1.42,.099,'triangle');
      tone(hz(base+7),hz(base+7),1.3,.048);
    }
    if(i%2===0||i%8===7)tone(hz(n),hz(n),.88,.052,'triangle');
    if(action&&i%2===0)tone(125,40,.2,i%4===0?.158:.08);
  }
  return {open,play,tick,hasScore(){return !!track},sleep(){if(ctx&&ctx.state==='running')ctx.suspend()}};
})();
