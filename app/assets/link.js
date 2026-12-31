'use strict';
// Transport boundary. The match is unaware of QR, addresses, Java or DOM.
// Each RoomLink instance belongs to a single room and one transport generation.
class RoomLink {
  constructor(provider,handler){
    this.provider=provider;this.handler=handler;this.live=false;this.closed=false;
  }
  static encode(body){
    if(!Array.isArray(body)||!body.length||body.length>6||typeof body[0]!=='string'||body[0].length>20)throw Error('packet type');
    const raw=JSON.stringify(body);
    if(raw.length>32768||(raw.length>8192&&new TextEncoder().encode(raw).length>32768))throw Error('packet size');
    return raw;
  }
  send(packet){
    if(this.closed||!this.live)return false;
    const raw=RoomLink.encode(packet);
    this.provider.send(raw);return true;
  }
  event(kind,value){
    if(this.closed)return;
    if(kind==='up'){
      if(this.live)return;
      this.live=true;this.handler.up();return;
    }
    if(kind==='down'||kind==='left'){
      if(this.live){this.live=false;this.handler.down()}return;
    }
    if(kind==='data'&&this.live){
      if(typeof value!=='string'||value.length>32768)throw Error('frame limit');
      const body=JSON.parse(value);
      if(!Array.isArray(body)||body.length<1||body.length>6||typeof body[0]!=='string'||body[0].length>20)throw Error('packet type');
      this.handler.receive(body);
    }
  }
  close(){
    if(this.closed)return;
    this.closed=true;this.live=false;this.provider.leave();
  }
}
// Only this provider ships. No remote endpoint or background network session.
const NearbyProvider={
  available:()=>!!window.Nearby,
  send:data=>window.Nearby.send(data),
  host:()=>window.Nearby.host(),
  join:(ip,port,key)=>window.Nearby.join(ip,port,key),
  discover:()=>window.Nearby?.discover(),
  scan:fa=>window.Nearby?.scan(fa),
  qr:code=>window.Nearby.qr(code),
  leave:()=>window.Nearby?.leave()
};
if(typeof module!=='undefined')module.exports=RoomLink;
