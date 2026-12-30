const {execFileSync}=require('node:child_process'),assert=require('node:assert/strict');
const b=execFileSync('ffmpeg',['-v','error','-i',process.argv[2]||'app/assets/voices.ogg','-ar','24000','-ac','1','-f','s16le','-'],{maxBuffer:5e6});
assert.equal(b.length,32*60000*2);
const levels=[];
for(let i=0;i<32;i++){
  let s=0,p=0,n=0;
  for(let j=0;j<60000;j++){
    const v=b.readInt16LE(2*(i*60000+j))/32768;
    p=Math.max(p,Math.abs(v));s+=v*v;
    if(Math.abs(v)>.003)n=j;
  }
  levels.push([i,Math.round(20*Math.log10(Math.sqrt(s/60000))),Math.round(p*100),Math.round(n/240)]);
}
for(const [i,level,peak,tail] of levels){
  assert(level>=-28&&level<=-18,'Unexpected level in slot '+i);
  assert(peak<80&&tail>=65&&tail<245,'Check peak level and slot boundary '+i);
}
console.log('32 English calls within mix and timing limits');
