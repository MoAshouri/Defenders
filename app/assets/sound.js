'use strict';
// Local soundtrack and live battle effects. No external requests.
const Sound=(()=>{
  let ctx,master,noise,last={},beat=0,next=0,music,track,failed=false,playing=false;
  const melody=[62,69,74,76,77,76,74,69,65,72,77,79,81,79,77,72,60,67,72,74,76,74,72,67,57,64,69,71,73,71,69,64];
  const hz=n=>440*2**((n-69)/12);
  const themes=['crown','jade','dunes','coral','night','sky',...Regions.map(r=>r.music)];
  let retryAt=0,requested='',layer,sequence=0,drumsOn=false;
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
      track={key,parts,gain,at,period:data[0].duration,ending:-1};
      if(key==='siege'){
        tone(130,49,.74,.19,'triangle',.055,gain);
        tone(98,35,.82,.17,'sine',.305,gain);
        tone(4000,180,.36,.083,'noise',.29,gain);
      }playing=null;failed=false;
    }catch(_){if(sequence===ticket){failed=!track;requested='';retryAt=ctx.currentTime+5}}
  }
  let bank,loading,fxOn,voiceRequest=0,duckUntil=0,activeTones=0;
  const previous={},active=new Set();
  // One-second regions, including a safety gap after every tail. Randomize
  // pitch, but alternate takes deterministically on consecutive strikes.
  const attacks=[
    [0,1,.12,1.19],[15,16,.21,.76],[8,9,.085,1.38],[11,11,.085,1.85],
    [10,10,.21,1.52],[6,7,.14,1.23],[2,3,.18,.81],[8,9,.07,.87],
    [10,10,.18,.78],[11,11,.095,1.52],[18,20,.19,.72],[8,9,.15,.57],
    [11,11,.12,.89],[6,7,.14,.8],[4,5,.14,1.65],[8,9,.13,1.12],[15,16,.16,.67],[10,10,.12,1.9]
  ];
  const cues={
    tap:[22,23,.18,1],build:[15,16,.37,1],upgrade:[17,19,.25,1.06],chest:[21,21,.29,.88],
    kill:[17,19,.063,1.56],gold:[21,21,.19,1.25],deny:[18,20,.21,.85],
    evolve:[12,12,.21,1],fusion:[11,11,.14,1.3],arc:attacks[3],wave:[13,14,.32,1],
    trap:[2,3,.19,1.05],collapse:[4,5,.25,.8],skill:[10,10,.25,.74],blizzard:[11,11,.36,.83],
    meteor:[4,5,.32,.71],warn:[13,14,.44,1.38],boss:[13,14,.44,.68],rage:[10,10,.42,.62],
    won:[12,12,.34,.86],lost:[13,14,.42,.64],leak:[18,20,.37,.67],heroHit:[17,19,.08,1.3]
  };
  const collisions={1:[4,5,.2,.79],2:[4,5,.13,1.32],10:[13,14,.19,1.55],11:[13,14,.2,.92]};
  const intervals={kill:.16,shot:.145,impact:.16,heroHit:.18,arc:.16,heal:.36,fusion:.34,leak:.18,jam:.2};
  function prepare(){
    if(bank||loading||!prefs.fx)return;
    loading=fetch('foley.ogg').then(r=>r.arrayBuffer()).then(buf=>ctx.decodeAudioData(buf))
      .then(data=>{bank=data}).catch(()=>{loading=null});
  }
  function options(){
    if(!master||fxOn===prefs.fx)return;
    fxOn=prefs.fx;
    master.gain.setTargetAtTime(fxOn?.72:0,ctx.currentTime,.009);
    if(fxOn)prepare();
    else{
      voiceRequest++;duckUntil=0;
      if(spoken)spoken.stop(ctx.currentTime+.035);
      for(const src of active)src.stop(ctx.currentTime+.035);
    }
  }
  function sample(key,spec,combat,pan){
    if(!bank||!spec||active.size>=(combat?8:13))return false;
    const [a,b,gain,rate]=spec,take=previous[key]===a?b:a;
    previous[key]=take;
    const src=ctx.createBufferSource(),amp=ctx.createGain();
    src.buffer=bank;src.playbackRate.value=rate*(.94+.12*Math.random());
    amp.gain.value=gain*(.91+.09*Math.random());
    src.connect(amp);
    if(pan&&ctx.createStereoPanner){
      const p=ctx.createStereoPanner();p.pan.value=Math.max(-.55,Math.min(.55,pan));
      amp.connect(p);p.connect(master);
    }else amp.connect(master);
    active.add(src);src.onended=()=>active.delete(src);src.start(0,take,.975);return true;
  }
  function duck(seconds){duckUntil=Math.max(duckUntil,ctx.currentTime+seconds)}
  function open(){
    try{
      if(!ctx){
        ctx=new (window.AudioContext||window.webkitAudioContext)();
        const output=ctx.createDynamicsCompressor();
        output.threshold.value=-12;output.knee.value=9;output.ratio.value=5;
        output.attack.value=.004;output.release.value=.17;output.connect(ctx.destination);
        master=ctx.createGain();master.gain.value=0;master.connect(output);
        music=ctx.createGain();music.gain.value=0;music.connect(output);
        options();
        if(prefs.music)cue('anthem');
        noise=ctx.createBuffer(1,ctx.sampleRate*.5,ctx.sampleRate);
        const p=noise.getChannelData(0);for(let i=0;i<p.length;i++)p[i]=Math.random()*2-1;
      }
      if(ctx.state==='suspended')ctx.resume();
    }catch(_){}
  }
  function tone(f,end,dur,vol,type='sine',delay=0,bus=master){
    if(!ctx||!master||ctx.state!=='running'||activeTones>=26)return;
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
    g.connect(bus);activeTones++;a.onended=()=>{activeTones--};a.start(now);a.stop(now+dur+.01);
  }
  function play(k,id,pan=0){
    if(!ctx||!prefs.fx||ctx.state!=='running')return;
    const combat=k==='shot'||k==='impact'||k==='arc'||k==='kill'||k==='heroHit';
    const key=(k==='shot'||k==='impact')?k+id:k;
    const now=ctx.currentTime;
    if(now-(last[key]??-1)<(intervals[k]||.055))return;
    if(combat&&now-(last[k]??-1)<.064)return;
    last[key]=last[k]=now;
    if(k==='warn'||k==='boss'||k==='lost'||k==='won')duck(k==='warn'?.76:1.55);
    const spec=k==='shot'?attacks[id]:k==='impact'?collisions[id]:cues[k];
    if(bank&&combat&&active.size>=8)return;
    const recorded=sample(key,spec,combat,combat?pan:0);
    if(recorded&&(combat||k==='tap'||k==='deny'||k==='gold'))return;
    const chime=(ns,vol=.13)=>ns.forEach((n,i)=>tone(hz(n),hz(n),.55,vol,'triangle',.095*i));
    const detune=.93+Math.random()*.14;
    switch(k){
      case 'evolve':chime([57,64,69,72,76,81],.16);tone(460,3400,.46,.17,'noise');break;
      case 'fusion':tone(140,920,.22,.07,'triangle');tone(3500,150,.29,.12,'noise');break;
      case 'skill':tone(390,35,.44,.28,'triangle');chime([54,49,42],.12);break;
      case 'heal':chime([76,83],.04);break;
      case 'build':chime([67,74],.086);break;
      case 'upgrade':chime([67,76,79],.098);break;
      case 'chest':chime([64,71,76,83],.12);break;
      case 'deploy':chime([69,74,81]);break;
      case 'jam':tone(850,120,.27,.12,'noise');break;
      case 'warn':chime([69,63],.21);break;
      case 'wave':chime([50,57,62]);break;
      case 'won': chime([60,64,67,72,76,79,84],.25);break;
      case 'gift':case 'prep':chime([69,76,81]);break;
      case 'lost':chime([57,53,50,45,38],.24);break;
      case 'gold':case 'kill':tone(1150*detune,1760*detune,.12,.046);break;
      case 'shot':{
        const pitch=[820,110,1290,2150,380,670,230,1520,260,1840,149,548,799,560,1320,920,175,1160][id]*detune;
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
  const finalPitch={crown:165,jade:147,dunes:148,coral:175,night:156,sky:156,gears:165,abyss:131,aether:175,void:123,siege:131};
  function cadence(q,now){
    const root=finalPitch[q.key],elapsed=now-q.at;
    if(!root||elapsed<0)return;
    const loop=Math.floor(elapsed/q.period),left=(loop+1)*q.period-elapsed;
    if(q.ending===loop||left>2.18)return;
    q.ending=loop;
    // Schedule with the audio clock. Route tails through the old scene bus.
    const notes=loop%2?[[0,3],[.25,2],[.75,1.5],[1,2],[1.5,1]]:[[0,1],[.5,1.5],[1,2],[1.25,3],[1.75,2]];
    for(const [offset,m] of notes){
      const at=left-2+offset;
      if(at<0)continue;
      tone(root*m,root*m,.63,.094,'triangle',at,q.gain);
      tone(root*m*2,root*m*2,.32,.037,'sine',at,q.gain);
      if(m===1)tone(112,45,.43,.18,'sine',at,q.gain);
    }
  }
  const tails={wood:[],metal:[],magic:[]};
  const material=k=>[0,6,14].includes(k)?'wood':[1,10,11,16].includes(k)?'metal':'magic';
  function contact(k){
    if(!ctx||!prefs.fx||ctx.state!=='running')return;
    const family=material(k),now=ctx.currentTime,group=tails[family];
    while(group.length&&group[0]<=now)group.shift();
    if(group.length>=2||active.size>=8)return;
    group.push(now+.21);
    const f=family==='wood'?340:family==='metal'?780:1240;
    tone(f,f*(family==='magic'?1.6:.46),.17,.056,family==='metal'?'sine':'triangle');
    tone(f*2,170,.105,.069,'noise');
  }
  function tick(action){
    if(!ctx||ctx.state!=='running')return;
    options();
    const inBattle=page==='battle'&&state;
    const boss=inBattle&&state.monsters.some(m=>m.type===5&&m.hp>0);
    const key=page==='book'?'ballad':boss?'siege':inBattle?themes[battle.realm.chapter]:
      ['home','local','workshop','shop','hall','vault','court','guide'].includes(page)?'anthem':'score';
    if(prefs.music&&requested!==key&&ctx.currentTime>=retryAt)cue(key);
    if(track&&prefs.music&&track.key===key)cadence(track,ctx.currentTime);
    const ducked=ctx.currentTime<duckUntil;
    const target=prefs.music?(ducked?.21:action?.61:inBattle?.37:.43):0;
    if(target!==playing||drumsOn!==action){
      music.gain.setTargetAtTime(target,ctx.currentTime,(ducked||!target)?.025:.16);
      if(layer)layer.gain.setTargetAtTime(action?.66:0,ctx.currentTime,.22);
      playing=target;drumsOn=action;
    }
    if(!failed||!prefs.music||ctx.currentTime<next)return;
    const i=beat++%32,n=melody[i],base=melody[i-i%8]-24;
    next=ctx.currentTime+(action?.217:.329);
    if(i%4===0) {
      tone(hz(base),hz(base),1.42,.099,'triangle',0,music);
      tone(hz(base+7),hz(base+7),1.3,.048,'sine',0,music);
    }
    if(i%2===0||i%8===7)tone(hz(n),hz(n),.88,.052,'triangle',0,music);
    if(action&&i%2===0)tone(125,40,.2,i%4===0?.158:.08,'sine',0,music);
  }
  let voiceBank,spoken;
  async function voice(i){
    if(!ctx||!prefs.fx)return;
    const ticket=++voiceRequest;
    try{
      if(!voiceBank)voiceBank=fetch('voices.ogg').then(r=>r.arrayBuffer()).then(buf=>ctx.decodeAudioData(buf));
      const bank=await voiceBank;
      if(ticket!==voiceRequest||!prefs.fx||ctx.state!=='running')return;
      duck(1.9);
      if(spoken)spoken.stop();
      spoken=ctx.createBufferSource();spoken.buffer=bank;
      const amp=ctx.createGain();amp.gain.value=1.35;spoken.connect(amp);amp.connect(master);
      spoken.start(0,2.5*i,2.47);
    }catch(_){voiceBank=null}
  }
  return {open,play,tick,voice,contact,material,options,hasFoley(){return !!bank},hasScore(){return !!track},current(){return track&&track.key},sleep(){voiceRequest++;if(ctx&&ctx.state==='running')ctx.suspend()}};
})();
