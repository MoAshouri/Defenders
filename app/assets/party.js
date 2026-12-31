'use strict';
// Session messages are independent of drawing and the native transport.
// The host alone selects the map, sequences commands and advances time.
class Party {
  constructor(side,name,hero,send,notice,fx){
    this.me=side;this.send=send;this.notice=notice;this.fx=fx;this.name=name;this.hero=hero;
    this.spec={mode:0,key:0,heroes:[hero,0],names:[name,'…'],total:1,round:1,score:[0,0],rev:1};
    this.online=false;this.ready=[false,false];this.paused=[false,false];
    this.clock=0;this.rtt=null;this.poll=0;this.loaded=false;
  }
  offer(){this.send(['room',this.spec,this.ready])}
  up(){
    this.online=true;this.connected=false;this.loaded=false;this.signals=false;
    this.send(['caps',1]);
    if(this.me)this.send(['hello',this.name,this.hero,this.sync?.seq||0,this.sync?this.spec.rev:0]);
  }
  down(){this.connected=this.online=this.loaded=false;this.paused=[false,false];this.rtt=null;this.ready=[false,false]}
  revise(){
    this.spec.rev++;this.ready=[false,false];this.offer();
  }
  set(k,v){
    if(this.sync||this.me||!['mode','key','total'].includes(k)||this.spec.round>1)return;
    const next={...this.spec,[k]:v};
    if(k==='mode'&&v!==2)next.total=1;
    if(k==='mode'&&v!==2&&Duo.board(next.key).realm.keeps.length!==1)next.key=0;
    this.spec=Duo.config(next);this.revise();
  }
  pick(i){
    if(this.sync||!Duo.int(i,0,15))return;
    this.hero=i;
    if(this.me)this.send(['hero',i]);
    else{this.spec.heroes[0]=i;this.revise()}
  }
  mark(){
    if(!this.connected||this.sync)return;
    if(this.me){this.send(['ready',this.spec.rev,!this.ready[1]]);return}
    this.ready[0]=!this.ready[0];this.offer();
  }
  launch(){
    if(this.me||!this.connected||!this.ready.every(Boolean)||this.sync)return;
    this.init();
    this.send(['begin',this.spec.rev]);
  }
  init(){
    this.sync=new Duo.Sync(new Duo.Match(this.spec,this.me,this.fx));
    this.lastSignal=this.lastHeard=-Infinity;this.loaded=false;this.paused=[false,false];this.rematch=[false,false];
    this.finished=null;this.clock=0;this.interval=0;this.notice('begin');
  }
  hold(v){
    if(!this.sync||!this.connected||this.finished)return;
    this.paused[this.me]=v;
    this.send(['pause',this.spec.rev,v]);
  }
  get blocked(){
    return !this.connected||!this.loaded||this.paused.some(Boolean)||(!this.me&&this.sync?.history.length>=24);
  }
  again(){
    if(!this.finished||!this.connected||this.rematch[this.me])return;
    this.rematch[this.me]=true;
    if(this.me)this.send(['again',this.spec.rev]);else this.next();
  }
  next(){
    if(!this.rematch.every(Boolean)){this.send(['waiting',this.spec.rev]);return}
    const r=this.finished;
    this.spec.score=r.finished?[0,0]:r.score;
    this.spec.round=r.finished?1:r.round+1;
    this.sync=null;this.finished=null;this.notice('lobby');this.revise();
  }
  signal(id,x=0,y=0){
    const now=performance.now();
    if(!this.signals||!this.sync||this.finished||this.blocked||now-this.lastSignal<1400||
        !Duo.int(id,0,5)||!Duo.int(x,0,1024)||!Duo.int(y,0,1536))return false;
    this.lastSignal=now;
    this.send(['signal',this.spec.rev,id,x,y]);
    this.notice('signal',this.me,[id,x,y]);return true;
  }
  command(action){
    if(!this.sync||this.finished||this.blocked)return false;
    if(this.me){this.send(['act',this.spec.rev,action]);return true}
    if(!this.sync.input(0,action))return false;
    this.notice('action',0,action);return true;
  }
  settle(){
    if(this.finished||this.sync.game.out===null)return;
    this.finished=this.sync.game.record();this.notice('result',this.finished);
  }
  tick(dt){
    if(!this.connected)return;
    if((this.poll-=dt)<=0){
      this.poll=2;this.sent=Date.now();this.send(['ping',this.sent]);
    }
    if(!this.sync||this.me||!this.loaded||this.finished)return;
    const m=this.sync.game;
    if(!this.blocked&&m.moving){
      this.clock+=dt;
      while(this.clock>=1/60&&m.moving){m.step();this.clock-=1/60}
    }
    this.interval+=dt;
    if(this.interval>=.066||this.sync.buffer.length||m.out!==null){
      this.interval=0;
      const packet=this.sync.flush();
      if(packet)this.send(['frame',this.spec.rev,packet]);
    }
    this.settle();
  }
  receive(a){
    if(!this.online||!Array.isArray(a)||a.length>6)return;
    const [k,x,y,n,v]=a,s=this.sync;
    if(k==='caps'&&x===1){this.signals=true;return}
    if(k==='ping'&&Number.isSafeInteger(x)){this.send(['pong',x]);return}
    if(k==='pong'&&this.sent===x){this.rtt=Math.max(0,Date.now()-x);return}
    if(k==='bye'){this.notice('bye');return}
    if(!this.me&&k==='hello'&&!this.connected){
      if(typeof x!=='string'||x!==MapKit.tidy(x,15)||!x||!Duo.int(y,0,15))throw Error('hello');
      this.connected=true;
      if(!s){
        this.spec.names[1]=x;this.spec.heroes[1]=y;this.revise();this.notice('lobby');
      }else{
        if(v!==this.spec.rev&&v!==0)throw Error('stale');
        if(n<s.ack)throw Error('history');
        s.confirm(n);
        if(v===0){this.ready=[true,true];this.offer();this.send(['begin',this.spec.rev])}
        else this.send(['restore',this.spec.rev,this.paused,this.rematch]);
        for(const packet of s.history)this.send(['frame',this.spec.rev,packet]);
      }
      return;
    }
    if(this.me&&k==='room'){
      if(s&&!this.finished)throw Error('session');
      const cfg=Duo.config(x);
      if(!Array.isArray(y)||y.length!==2||y.some(z=>typeof z!=='boolean'))throw Error('ready');
      const changed=!this.connected||!!s;
      this.spec=cfg;this.ready=y.slice();this.connected=true;this.sync=null;this.finished=null;
      if(changed)this.notice('lobby');
      return;
    }
    if(!s){
      if(!this.connected)return;
      if(this.me&&k==='begin'&&x===this.spec.rev&&this.ready.every(Boolean)){
        this.init();this.send(['loaded',x]);this.loaded=true;
      }
      if(!this.me&&k==='hero'&&Duo.int(x,0,15)){this.spec.heroes[1]=x;this.revise()}
      if(!this.me&&k==='ready'&&x===this.spec.rev&&typeof y==='boolean'){this.ready[1]=y;this.offer()}
      return;
    }
    if(x!==this.spec.rev)return;
    if(this.me&&k==='restore'){
      if(![y,n].every(q=>Array.isArray(q)&&q.length===2&&q.every(z=>typeof z==='boolean')))throw Error('restore');
      this.connected=this.loaded=true;this.paused=y.slice();this.rematch=n.slice();
      this.send(['loaded',x]);return;
    }
    if(!this.connected)return;
    if(k==='signal'){
      const now=performance.now();
      if(this.signals&&!this.finished&&now-this.lastHeard>=900&&Duo.int(y,0,5)&&Duo.int(n,0,1024)&&Duo.int(v,0,1536)){
        this.lastHeard=now;this.notice('signal',1-this.me,[y,n,v]);
      }
      return;
    }
    if(k==='pause'&&typeof y==='boolean'){this.paused[1-this.me]=y;return}
    if(!this.me){
      if(k==='loaded'){this.loaded=true;return}
      if(k==='ack'){s.confirm(y);return}
      if(k==='act'&&this.loaded){
        if(this.blocked||!s.input(1,y))this.send(['denied',x]);
        else this.notice('action',1,y);
      }
      if(k==='again'&&this.finished){this.rematch[1]=true;this.next()}
    }else{
      if(k==='waiting'&&this.finished)this.rematch[0]=true;
      if(k==='denied')this.notice('denied');
      if(k==='frame'){
        s.read(y,(p,op)=>this.notice('action',p,op));this.send(['ack',x,s.seq]);this.settle();
      }
    }
  }
}
if(typeof module!=='undefined')module.exports=Party;
