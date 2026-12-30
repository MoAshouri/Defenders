'use strict';
// Large maps and playtest snapshots never compete for slots in the campaign journal.
// Mutate memory only after the corresponding write succeeds.
const MapBook=(()=>{
  const K=MapKit,key='defenders.maps.v1',runKey=id=>key+'.run.'+id;
  let rows=[],locked=false;
  const get=id=>rows.find(a=>a.id===id);
  try{
    const data=JSON.parse(localStorage.getItem(key)||'[]');
    if(!Array.isArray(data))throw Error();
    for(const item of data){
      if(!item||!/^[a-z0-9]+$/.test(item.id)||get(item.id))throw Error();
      rows.push({...item,map:K.read(item.map)});
    }
  }catch(_){locked=true} // Preserve a damaged archive for recovery; never replace it with [].
  function commit(next){
    if(locked)return false;
    try{
      const raw=JSON.stringify(next);
      if(raw.length>1500000)return false;
      localStorage.setItem(key,raw);rows=next;return true;
    }catch(_){return false}
  }
  function create(map,guest=false){
    const id=Date.now().toString(36)+Math.random().toString(36).slice(2,9);
    const row={id,guest,star:false,map:K.read(map),best:null};
    return commit([row,...rows])?id:null;
  }
  function patch(id,props){
    if(!get(id))return false;
    return commit(rows.map(a=>a.id===id?{...a,...props}:a));
  }
  const equal=(a,b)=>JSON.stringify(a)===JSON.stringify(b);
  const locate=m=>rows.find(a=>equal(a.map,m));
  function clear(id){try{localStorage.removeItem(runKey(id))}catch(_){}}
  function remove(id){
    if(!commit(rows.filter(a=>a.id!==id)))return false;
    clear(id);return true;
  }
  function edit(id,map){
    const row=get(id);if(!row||row.guest)return false;
    const next={...row,map:K.read(map),best:null};
    if(!commit([next,...rows.filter(a=>a!==row)]))return false;
    clear(id);return true;
  }
  function save(id,s){
    if(!get(id)||!equal(get(id).map,s.custom))return false;
    if(s.phase==='won'||s.phase==='lost'){clear(id);return true}
    try{localStorage.setItem(runKey(id),JSON.stringify(s));return true}catch(_){return false}
  }
  function resume(id){
    try{
      const s=JSON.parse(localStorage.getItem(runKey(id)));
      if(s&&['fight','prep','gift'].includes(s.phase)&&equal(s.custom,get(id).map))return s;
    }catch(_){}
    return null;
  }
  function record(id,s){
    const a=get(id);if(!a||!equal(a.map,s.custom))return false;
    clear(id);
    const win=s.phase==='won',hp=Math.min(...s.castles);
    const score={win,stars:win?1+Number(hp>=s.custom.life*.6)+Number(hp===s.custom.life):0,wave:s.wave,kills:s.kills,hp};
    const rank=v=>v.stars*1e7+v.wave*1e5+v.hp*1000+Math.min(999,v.kills);
    return a.best&&rank(a.best)>=rank(score)||patch(id,{best:score});
  }
  function list(guest){return rows.filter(a=>a.guest===guest).sort((a,b)=>Number(b.star)-Number(a.star))}
  return {create,get,edit,remove,list,locate,resume,save,record,star:id=>patch(id,{star:!get(id).star})};
})();
