'use strict';
// Local soundtrack and live battle effects. No external requests.
const Sound=(()=>{
  let ctx,master,noise,last={},beat=0,next=0,music,track,failed=false,playing=false;
  const melody=[62,69,74,76,77,76,74,69,65,72,77,79,81,79,77,72,60,67,72,74,76,74,72,67,57,64,69,71,73,71,69,64];
  const hz=n=>440*2**((n-69)/12);
  const themes=['crown','jade','dunes','coral','night','sky'];
  let requested='',layer,sequence=0;
  // Decode only the current scene. Discard stale asynchronous fetches on quick navigation.
  async function cue(key){
    const ticket=++sequence;
    requested=key;
    const percussion=themes.includes(key);
    try{
      const data=await Promise.all((percussion?[key,'drums']:[key]).map(async id=>{
        const r=await fetch(id+'.ogg');
        if(!r.ok)throw Error(id);
        return ctx.decodeAudioData(await r.arrayBuffer());
      }));
      if(ticket!==sequence)return;
      const at=ctx.currentTime+.055;
      if(track){
        track.gain.gain.setTargetAtTime(0,at,.21);
        track.parts.forEach(p=>p.stop(at+1.25));
      }
      const gain=ctx.createGain();gain.gain.value=0;gain.connect(music);
      gain.gain.setTargetAtTime(1,at,.23);
      layer=percussion?ctx.createGain():null;
      if(layer){layer.gain.value=0;layer.connect(gain)}
      const parts=data.map((buf,i)=>{
        const source=ctx.createBufferSource();
        source.buffer=buf;source.loop=true;source.connect(i?layer:gain);source.start(at);
        return source;
      });
      track={key,parts,gain};playing=null;failed=false;
    }catch(_){if(sequence===ticket)failed=!track}
  }
  function open(){
    try{
      if(!ctx){
        ctx=new (window.AudioContext||window.webkitAudioContext)();
        master=ctx.createGain();master.gain.value=.6;master.connect(ctx.destination);
        music=ctx.createGain();music.gain.value=0;music.connect(ctx.destination);
        if(prefs.music)cue('score');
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
      const filter=ctx.createBiquadFilter();filter.type='lowpass';
      filter.frequency.setValueAtTime(f,now);filter.frequency.exponentialRampToValueAtTime(end,now+dur);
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
    const detune=.93+Math.random()*.14;
    switch(k){
      case 'evolve':chime([57,64,69,72,76,81],.16);tone(460,3400,.46,.17,'noise');break;
      case 'fusion':tone(140,920,.22,.07,'triangle');tone(3500,150,.29,.12,'noise');break;
      case 'skill':tone(390,35,.44,.28,'triangle');chime([54,49,42],.12);break;
      case 'heal':chime([76,83],.04);break;
      case 'build': chime([67,74,79]);break;
      case 'deploy':chime([69,74,81]);break;
      case 'jam':tone(850,120,.27,.12,'noise');break;
      case 'warn':chime([45,44],.12);break;
      case 'wave':chime([50,57,62]);break;
      case 'won': chime([60,64,67,72,76,79,84],.25);break;
      case 'gift':case 'prep':chime([69,76,81]);break;
      case 'lost':chime([57,53,50,45,38],.24);break;
      case 'gold':case 'kill':tone(1150*detune,1760*detune,.12,.046);break;
      case 'shot':{
        const pitch=[820,110,1290,2150,380,670,230,1520,260,1840,149,548][id]*detune;
        if(id===1||id===10){tone(pitch,36,.32,.24);tone(1400,130,.26,.12,'noise')}
        else if(id===0||id===6){tone(pitch*4,450,.13,.12,'noise');tone(pitch,115,.10,.045,'triangle')}
        else if(id===4||id===5){tone(250,2200,.19,.075,'noise');tone(pitch,178,.15,.058)}
        else{tone(pitch,pitch*.68,.18,.052);tone(pitch*1.5,pitch*1.48,.26,.021)}
        break;
      }
      case 'arc':tone(2400,90,.17,.083,'noise');break;
      case 'impact':if(id===1)tone(470,45,.31,.21,'noise');else tone(1380,920,.14,.03);break;
      case 'blizzard':tone(4500,200,.48,.23,'noise');chime([86,83,81,76]);break;
      case 'boss':chime([38,45,50,51],.23);tone(64,29,1.3,.32);tone(2400,90,.5,.28,'noise');break;
      case 'meteor':case 'rage':tone(160,27,.65,.46,'triangle');tone(880,80,.46,.4,'noise');break;
      case 'leak':tone(200,66,.33,.25,'triangle');break;
      case 'tap':tone(605,870,.077,.085);break;
      case 'deny':tone(187,99,.18,.17,'triangle');break;
    }
  }
  function tick(action){
    if(!ctx||ctx.state!=='running')return;
    const inBattle=page==='battle'&&state;
    const boss=inBattle&&state.monsters.some(m=>m.type===5&&m.hp>0);
    const key=boss?'siege':inBattle?themes[battle.realm.chapter]:'score';
    if(prefs.music&&requested!==key)cue(key);
    if(!failed){
      const target=prefs.music?(action?.70:inBattle?.39:.45):0;
      if(target!==playing){
        music.gain.setTargetAtTime(target,ctx.currentTime,.11);
        if(layer)layer.gain.setTargetAtTime(action?.53:0,ctx.currentTime,.22);
        playing=target
      }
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
  let voiceBank,spoken;
  async function voice(i){
    if(!ctx||!prefs.fx)return;
    try{
      if(!voiceBank)voiceBank=fetch('voices.ogg').then(r=>r.arrayBuffer()).then(buf=>ctx.decodeAudioData(buf));
      const bank=await voiceBank;
      if(!prefs.fx||ctx.state!=='running')return;
      if(spoken)spoken.stop();
      spoken=ctx.createBufferSource();spoken.buffer=bank;
      const amp=ctx.createGain();amp.gain.value=1.35;spoken.connect(amp);amp.connect(master);
      spoken.start(0,2.5*i,2.47);
    }catch(_){voiceBank=null}
  }
  return {open,play,tick,voice,hasScore(){return !!track},current(){return track&&track.key},sleep(){if(ctx&&ctx.state==='running')ctx.suspend()}};
})();
