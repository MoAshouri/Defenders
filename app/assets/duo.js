'use strict';
// LAN simulation. Both phones run these same fixed steps. Only the host orders
// accepted player inputs. No peer can supply gold, damage, a win or a save.
const Duo=(()=>{
  const K=typeof module==='undefined'?MapKit:require('./mapkit.js');
  const W=typeof module==='undefined'?null:require('./world.js');
  const H=typeof module==='undefined'?Heroes:require('./heroes.js');
  const F=typeof module==='undefined'?Tactics:require('./tactics.js');
  const Factory=W?W.Battle:Battle,make=W?W.makePath:makePath,levels=W?W.Realms:Realms;
  const int=(n,a,b)=>Number.isSafeInteger(n)&&n>=a&&n<=b;
  const modes=[['یک دژ','Shared keep'],['دو جبهه','Twin defence'],['رویارویی','Versus']];
  const raids=[[1,3,48],[2,2,72],[4,1,98]];
  function board(key){
    if(int(key,0,levels.length-1))return {level:key,realm:levels[key],map:null};
    const map=K.unpack(key,make);
    return {level:K.levels[map.zone],realm:{name:[map.title,map.title],waves:map.waves.length,chapter:map.zone,...K.describe(map)},map};
  }
  function config(v){
    if(!v||!int(v.mode,0,2)||!Array.isArray(v.heroes)||v.heroes.length!==2||!v.heroes.every(k=>int(k,0,15))||
       !int(v.round,1,3)||![1,3].includes(v.total)||v.round>v.total||!Array.isArray(v.score)||v.score.length!==2||
       !v.score.every(k=>int(k,0,2))||v.score[0]+v.score[1]>=v.round||!int(v.rev,1,10000000)||
       !Array.isArray(v.names)||v.names.length!==2||!v.names.every(n=>typeof n==='string'&&n===K.tidy(n,15)&&n.length>0))throw Error('config');
    const level=board(v.key);
    if(v.mode<2&&level.realm.keeps.length!==1)throw Error('keeps');
    const {mode,heroes,round,total,score,rev,names,key}=v;
    return K.copy({mode,heroes,round,total,score,rev,names,key});
  }
  const hero=id=>{const s={hero:{id,xp:900}};H.init(s);return s.hero};
  class Match{
    constructor(input,side,emit=()=>{}){
      this.spec=config(input);this.side=side;this.mode=input.mode;
      const {level,map}=board(input.key);
      this.t=0;this.ready=[false,false];this.cd=[0,0];this.used=[0,0];
      this.out=null;this.clear=[0,0];this.ops=0;
      this.fields=Array.from({length:this.mode?2:1},(_,p)=>{
        const b=new Factory(level,null,(!this.mode||p===side)?emit:()=>{},map);
        const s=b.data;s.net=true;s.hero=hero(input.heroes[p]);
        if(!this.mode){s.ally=hero(input.heroes[1]);s.gold+=Math.floor(s.gold*.25)}
        return b;
      });
    }
    field(p){return this.fields[this.mode?p:0]}
    player(p){const s=this.field(p).data;return !this.mode&&p?s.ally:s.hero}
    get moving(){return this.out===null&&this.fields.some(b=>b.data.phase==='fight')}
    apply(p,action){
      if(this.out!==null||!int(p,0,1)||!Array.isArray(action)||!int(action.length,1,4))return false;
      const [k,a,z,u]=action;
      if(typeof k!=='string'||!action.slice(1).every(n=>int(n,0,2000)))return false;
      const b=this.field(p),s=b.data,r=this.field(1-p).data,open=['prep','fight'].includes(s.phase);
      const tower=s.towers[a],xy=int(a,0,1024)&&int(z,0,1536);
      if(k==='gift'){
        if(s.phase!=='gift'||!int(a,0,2))return false;
        b.choose(a);return true;
      }
      if(k==='go'){
        if(s.phase!=='prep'||s.wave>=b.realm.waves)return false;
        this.ready[p]=!this.ready[p];
        if(this.ready.every(Boolean)){
          this.ready=[false,false];this.used=[0,0];
          for(const x of this.fields)x.launch();
        }
        return true;
      }
      if(k==='give'&&this.mode===1&&s.gold>=50&&!['lost','won'].includes(r.phase)){
        s.gold-=50;r.gold+=50;return true;
      }
      if(k==='repair'&&this.mode===1&&s.gold>=90&&r.hp>0&&r.hp<this.field(1-p).keepLimit()){
        s.gold-=90;r.hp=Math.min(this.field(1-p).keepLimit(),r.hp+3);r.castles[0]=r.hp;return true;
      }
      if(!open)return false;
      switch(k){
        case 'build':
          if(!int(a,0,s.towers.length-1)||!int(z,0,17)||!b.build(a,z))return false;
          s.towers[a].owner=p;return true;
        case 'upgrade':return !!tower&&b.upgrade(a);
        case 'evolve':return !!tower&&b.evolve(a,z);
        case 'sell':
          if(!tower||tower.owner!==p)return false;
          b.sell(a);return true;
        case 'priority':
          if(!tower)return false;
          tower.target=(tower.target+1)%3;return true;
        case 'bridge':return F.collapse(b);
        case 'trap':return xy&&int(u,0,1)&&F.place(b,a,z,u);
        case 'hero':return xy&&H.command(b,a,z,this.player(p));
        case 'ult':return H.ultimate(b,this.player(p));
        case 'link':return !this.mode&&H.join(b);
        case 'ice':return b.spell(0);
        case 'fire':return xy&&b.spell(1,a,z);
        case 'raid':{
          if(this.mode!==2||!int(a,0,raids.length-1)||this.t<this.cd[p]||this.used[p]>=3||
             s.phase!=='fight'||r.phase!=='fight'||r.wave!==s.wave||r.sent>=r.queue.length)return false;
          const [type,count,price]=raids[a];if(s.gold<price)return false;
          // Insert before the remaining queue, keeping a boss at the tail.
          s.gold-=price;r.queue.splice(r.sent,0,...Array(count).fill(type));
          r.waveTotal+=count;this.cd[p]=this.t+6*60;this.used[p]++;return true;
        }
        default:return false;
      }
    }
    step(){
      if(!this.moving)return false;
      ++this.t;
      for(const [i,b] of this.fields.entries()){
        b.step(1/60);
        if(b.data.phase==='won'&&!this.clear[i])this.clear[i]=this.t;
      }
      const a=this.field(0).data,z=this.field(1).data;
      if(a.hp<=0||z.hp<=0){
        this.out=this.mode===2?(a.hp===z.hp?2:a.hp>z.hp?0:1):1;
      }else if(a.phase==='won'&&z.phase==='won'){
        this.out=this.mode!==2?0:a.hp!==z.hp?(a.hp>z.hp?0:1):
          this.clear[0]===this.clear[1]?2:this.clear[0]<this.clear[1]?0:1;
      }
      return true;
    }
    // Compare outcome-critical counters instead of machine-dependent floats.
    stamp(){
      return K.id(JSON.stringify([this.t,this.ready,this.out,this.fields.map(({data:s})=>
        [s.phase,s.wave,s.sent,s.kills,s.gold,s.castles,s.queue.length,s.towers.map(t=>t&&[t.type,t.level,t.branch,t.target])])]));
    }
    record(){
      if(this.out===null)return null;
      const c=this.spec,score=c.score.slice();
      if(this.out!==2)score[this.out]++;
      const finished=c.round===c.total||Math.max(...score)>c.total/2;
      const teams=[0,1].map(i=>{
        const s=this.field(i).data;
        return {name:c.names[i],hero:c.heroes[i],hp:s.hp,wave:s.wave,kills:s.kills};
      });
      return {mode:c.mode,teams,out:this.out,round:c.round,total:c.total,score,finished,seconds:Math.floor(this.t/60),map:this.field(0).realm.name};
    }
  }
  // Ordered, bounded frame journal. The guest acknowledges sequence numbers.
  // A reconnect replays only unacknowledged frames and ignores duplicates.
  class Sync{
    constructor(match){
      this.game=match;this.seq=0;this.ack=0;this.history=[];this.buffer=[];this.begin=0;
    }
    input(side,action){
      if(this.buffer.length>=32||!this.game.apply(side,action))return false;
      this.buffer.push([this.game.t-this.begin,side,...action]);return true;
    }
    flush(){
      const delta=this.game.t-this.begin;
      if(!delta&&!this.buffer.length)return;
      if(delta>60||this.history.length>60)throw Error('window');
      const packet=[++this.seq,delta,this.buffer,this.game.stamp()];
      this.history.push(packet);this.buffer=[];this.begin=this.game.t;return packet;
    }
    confirm(n){
      if(!int(n,0,this.seq))throw Error('ack');
      this.ack=Math.max(this.ack,n);
      while(this.history.length&&this.history[0][0]<=this.ack)this.history.shift();
    }
    read(packet,notify=()=>{}){
      if(!Array.isArray(packet)||packet.length!==4)throw Error('packet');
      const [n,delta,actions,stamp]=packet;
      if(int(n,1,this.seq))return;
      if(n!==this.seq+1||!int(delta,0,60)||!Array.isArray(actions)||actions.length>32)throw Error('sequence');
      const from=this.game.t;
      const advance=to=>{while(this.game.t<from+to)if(!this.game.step())throw Error('unexpected step')};
      for(const op of actions){
        if(!Array.isArray(op)||!int(op[0],this.game.t-from,delta))throw Error('time');
        advance(op[0]);
        if(!this.game.apply(op[1],op.slice(2)))throw Error('command');
        notify(op[1],op.slice(2));
      }
      advance(delta);
      if(stamp!==this.game.stamp())throw Error('diverged');
      this.seq=n;
    }
  }
  return {Match,Sync,modes,raids,board,config,int};
})();
if(typeof module!=='undefined')module.exports=Duo;
