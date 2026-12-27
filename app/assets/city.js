'use strict';
const City=(()=>{
  const K=Kingdom,city=()=>prefs.kingdom,colors=['#ffdf76','#d9edff','#f0afff'];
  const plots=[[210,.142],[80,.373],[210,.395],[340,.373],[80,.617],[210,.638],[340,.617],[80,.855],[210,.875],[340,.855]];
  let site=-1,choice=0,sub=0,message='',expiry=0,raised=-1,stamp=0,elapsed=0;
  const lv=i=>city().levels[i];
  const ready=i=>!K.gate(city(),i);
  function show(s){message=s;expiry=time+2.4}
  function act(ok,msg){
    if(ok){show(msg||tr('انجام شد','Done'));keep(true)}
    else{show(tr('منابع یا شرایط کافی نیست','Requirements not met'));Sound.play('deny')}
  }
  function open(i){
    site=i;choice=i===4?city().squad:i===5?prefs.active:i===8?city().blessing:0;sub=0;expiry=0;
    if(i===9)choice=Heroes.roster.findIndex((_,j)=>Capital.available(prefs,j,saved?.hero?.id));
  }
  function back(){if(Council.back())return;if(site>=0){if(raised===site)stamp=time;open(-1)}else{write('options',prefs);page='home'}}
  let nextSky=0;
  function tick(dt){
    if(Council.live()){Council.update(dt);return}
    if(site<0&&!prefs.calm&&detail()&&time>=nextSky){
      nextSky=time+.08;
      if((!Council.active()||Council.styling())&&(sky().weather>1||city().levels.some((n,i)=>n>=3||n&&(i===2||i===9))))pacing.dirty=true;
    }
    elapsed+=dt;
    if(elapsed>=1){
      elapsed--;pacing.dirty=true;
      if(K.tick(city(),1))write('options',prefs);
    }
    if(expiry&&time>=expiry){expiry=0;pacing.dirty=true}
    if(raised>=0&&time-stamp>=1){raised=-1;pacing.dirty=true}
  }
  function gem(i,x,y,r){
    if(i===0){coin(x,y,r);return}
    ctx.save();ctx.translate(x,y);ctx.scale(r/10,r/10);
    if(i===1){
      path([[-11,5],[-8,-5],[-2,-10],[6,-8],[11,3],[6,9],[-6,9]],'#405979');
      path([[-9,3],[-6,-5],[-1,-8],[5,-6],[0,0]],'#ecfcff');
      path([[-9,3],[0,0],[4,6],[-5,7]],'#9ab5d5');
      path([[0,0],[5,-6],[9,2],[4,6]],'#7696b1');
    }else{
      path([[0,-12],[9,-3],[8,3],[0,12],[-8,3],[-9,-3]],'#6932b2');
      path([[-7,-3],[0,-10],[7,-3],[0,1]],'#ffbcff');
      path([[0,1],[7,-3],[0,10]],'#ad57ed');
      path([[0,1],[-7,-3],[0,10]],'#e087ff');spark(-2,-4,5,'#ffffff');
    }
    ctx.restore()
  }
  function amounts(a,x,y,w,cost=false){
    const step=w/3;
    a.forEach((n,i)=>{
      const z=x+(i-1)*step,small=w<225;
      gem(i,z-step*.28,y,small?6:9);
      label(num(n),z+step*.115,y,small?12:16,cost&&n>city().stock[i]?'#ff9589':colors[i],step*.57);
    })
  }
  function entry(y){
    const k=city();

    button('kingdom',101,y,218,46,'',()=>{open(-1);page='kingdom'},'blue');
    label(tr('قلمرو من','MY KINGDOM'),221,y+23,18,white,128);
    ellipse(124,y+22,26,26,grad(y-5,y+47,['#285995','#081b3b']),gold,2);
    path([[106,y+12],[116,y+19],[124,y+7],[132,y+19],[142,y+12],[137,y+31],[111,y+31]],grad(y+7,y+31,['#fff3ad','#ffb018','#c5711d']));
    path([[112,y+34],[136,y+34]],gold,3);gem(2,124,y+22,5);
    ellipse(298,y+22,15,15,'#153047','#f9cd69',1.5);label(num(lv(0)),298,y+22,16,gold);
    if(k.reserve.count||k.crates>=K.capacity(k)||k.trip?.left===0||k.expeditions.some(t=>!t.left)){
      readyBadge(308,y+2,Number(!!k.reserve.count)+Number(k.crates>=K.capacity(k))+Number(k.trip?.left===0)+k.expeditions.filter(t=>!t.left).length)
    }
  }
  // Project roads and buildings together to keep targets stable across aspect ratios.
  function terrain(top,h){
    ctx.drawImage(landscape(),0,top,W,h+52);
    const skyline=h*.22;
    const land=images.worldmap;
    if(!city().style[0])for(let j=0;j<26;j++){
      ctx.globalAlpha=Math.min(1,(26-j)/10);
      ctx.drawImage(land,0,1020+12*j,1024,13,0,top+j*skyline/26,W,skyline/26+1);
    }
    ctx.globalAlpha=1;
    ctx.save();ctx.translate(0,top);ctx.scale(1,h/600);
    for(const [x,y] of [[64,197],[347,180],[165,439],[299,335],[91,468]])glow(x,y,90,'#ffe8896b');
    for(const [color,width] of [['#537125aa',22],['#d1ab60',17],['#f2ce86',12],['#cc9e635e',11]]){
      if(width===11)ctx.setLineDash([1,8,2,7]);
      ctx.strokeStyle=color;ctx.lineWidth=width;ctx.lineCap='round';
      for(const route of [
        [208,90,141,138,76,165,80,218,111,285,108,313,80,379,45,440,106,470,78,537],
        [211,100,304,143,350,170,338,228,300,285,312,317,340,368,371,440,304,469,340,541],
        [210,99,178,149,236,180,210,238,174,293,228,309,209,381,189,431,229,459,210,530],
        ...[230,378,518].map(y=>[78,y,112,y-15,161,y+27,210,y,250,y-20,289,y+17,340,y])
      ]){
        ctx.beginPath();ctx.moveTo(route[0],route[1]);
        for(let i=2;i<route.length;i+=6)ctx.bezierCurveTo(...route.slice(i,i+6));
        ctx.stroke()
      }
    }
    ctx.setLineDash([]);
    for(let j=0;j<56;j++){
      const x=27+(j*73)%375,y=139+(j*129)%418;
      ellipse(x,y,2+(j%3),2,'#4f772c99');
      ellipse(x-1,y-1,2,1.6,j%3?'#c4e651':'#fff4a7');
    }
    // A sheltered inlet with pier and tide lines.
    for(let i=0;i<3;i++){
      ctx.fillStyle=['#faf1ab','#88ede0','#168eb4'][i];ctx.beginPath();
      ctx.moveTo(-5,610);ctx.lineTo(-5,572+i*7);
      ctx.bezierCurveTo(120,536+i*7,188,619+i*7,278,548+i*7);
      ctx.bezierCurveTo(330,490+i*7,310,508+i*7,435,462+i*7);
      ctx.lineTo(435,640);ctx.lineTo(-5,640);ctx.fill();
    }
    for(let j=0;j<13;j++)ellipse(326+(j*19)%95,538+(j*9)%62,4+j%6,1,'#caffe6a0');
    for(let j=0;j<9;j++)rect(311+j*5,515+j*6,39,7,2,j%2?'#96633c':'#bd8252','#71412a');
    ctx.restore();
  }
  const landscape=()=>images[['jade','rose','night'][city().style[0]]];
  function sky(){
    const s=city().style,d=new Date(),h=d.getHours();
    // Visual weather is local and repeats for the same in-game time slot.
    const light=s[4]||(h<6||h>=21?3:h<8||h>=18?2:1);
    const weather=s[5]||[1,2,1,3,1,1,2,1][(d.getDate()+Math.floor(h/3))%8];
    return {light,weather};
  }
  function daylight(x,y,w,h){
    const {light,weather}=sky();
    if(light===2||light===3)rect(x,y,w,h,0,grad(y,y+h,
      light===3?['#021046aa','#18215772','#1c15559e']:['#ff852e91','#ec54254a','#5c225c85']));
    if(weather>1)rect(x,y,w,h,0,weather===3?'#bcedff37':'#15375a29');
  }
  function clouds(x,y,w,h){
    const {weather,light}=sky();
    if(weather===1&&light!==3)return;
    const t=prefs.calm||!detail()?0:time;
    ctx.save();ctx.beginPath();ctx.rect(x,y,w,h);ctx.clip();
    for(let i=1;i<=(h>300?74:28);i++){
      const p=x+(i*127.2+9*Math.sin(i))%w,q=(i*97.1+19*Math.cos(i))%h;
      if(weather===1){if(i%2) spark(p,y+q,1.6+i%3,'#fff9bece')}
      else if(weather===2){
        const v=(q+t*(290+i%3*25))%h;
        path([[p-v*.09,y+v],[p-v*.09-1,y+v+10]],'#d4faffbe',1.1);
      }else ellipse(p+7*Math.sin(t+i),y+(q+t*(22+i%4*6))%h,1+i%3*.47,1+i%3*.47,'#ffffffd9');
    }
    ctx.restore();
  }
  function decor(x,y,scale){
    const id=city().style[3];
    if(!id)return;
    ctx.save();ctx.translate(x,y);ctx.scale(scale,scale);
    ellipse(0,9,20,6,'#13261858');
    if(id===1){
      ellipse(0,5,19,9,'#795338','#edbc82',2);
      for(const j of [-10,0,10]){
        ellipse(j,j?0:-5,9,9,'#296743','#184c2b',1.5);
        ellipse(j-1,j?-3:-8,7,5,'#7dbd41');
        for(let i=0;i<3;i++){
          const u=j+i*4-5,v=(j?1:-4)-i*3;
          ellipse(u,v,2.9,3,['#ff4982','#fff9db','#ffba3c'][i]);ellipse(u,v,1,1,'#ffcf52');
        }
      }
    }else if(id===2){
      ellipse(0,5,18,8,'#9383a1','#fff4c6',2);
      ellipse(0,3,16,6,'#25bed2','#c4feff',1.6);
      rect(-4,-10,8,15,3,'#fff2ba','#bb883e');
      ellipse(0,-9,10,4,'#37cde4','#fff8d5',2);
      for(const d of [-1,1]){
        path([[0,-10],[d*3,-18],[d*8,-21],[d*12,-17],[d*14,1]],'#acf8ff',1.8);
        spark(d*8,-20,4,white);
      }
    }else{
      rect(-8,5,16,6,2,'#b88035','#ffe59b');
      rect(-2,-13,4,20,1,'#50223e');
      glow(0,-15,32,'#ffab1dfc');
      rect(-8,-23,16,19,6,'#ff6436','#ffc448',2);
      ellipse(0,-14,4,9,'#ffe876');
      path([[-12,-22],[0,-30],[12,-22]],'#502141');
      ellipse(0,-29,2.8,2.8,gold);spark(0,-13,6,white);
    }
    ctx.restore();
  }
  function sample(x,y,w,h){
    ctx.save();rounded(x,y,w,h,13);ctx.clip();
    ctx.drawImage(landscape(),x,y,w,h*1.65);daylight(x,y,w,h);
    for(const d of [-1,1])decor(x+w/2+99*d,y+h*.73,1.5);
    building(0,x+w/2,y+h*.585,h*.90,lv(0));
    clouds(x,y,w,h);ctx.restore();
    rect(x,y,w,h,13,'#00000000','#ffd885',1.5);
  }
  function flag(x,y,c,live=false){
    const dx=live?Math.sin(time*1.9+x)*2:0;
    path([[x,y],[x,y+27]],'#754820',2);ellipse(x,y,2.6,2.6,gold);
    path([[x,y+2],[x+18,y+7+dx],[x+13,y+10+dx],[x+18,y+16+dx],[x,y+13]],c);
    path([[x+1,y+3],[x+16,y+7+dx]],'#ffea9c',1.2);
  }
  // Cache only the selected livery. Leave gold trim, masonry and windows intact.
  let roof=null;
  function citadel(n,skin,w){
    const sx=256*(Math.max(1,n)-1);
    if(!skin){ctx.drawImage(images.gates,sx,256,256,256,-w/2,37-w,w,w);return}
    if(!roof||roof.skin!==skin||roof.n!==n){
      const image=document.createElement('canvas');
      image.width=image.height=256;
      const brush=image.getContext('2d');
      brush.drawImage(images.gates,sx,256,256,256,0,0,256,256);
      const pixels=brush.getImageData(0,0,256,256),data=pixels.data;
      for(let i=0;i<data.length;i+=4){
        const r=data[i],g=data[i+1],b=data[i+2];
        if(b<=r+12||b<=g+5)continue;
        if(skin===1){data[i]=r*.65;data[i+1]=b;data[i+2]=g*1.15}
        else{data[i]=b*1.16;data[i+1]=r*.78;data[i+2]=g*.80}
      }
      brush.putImageData(pixels,0,0);roof={skin,n,image};
    }
    ctx.drawImage(roof.image,-w/2,37-w,w,w);
  }
  // The city has its own silhouettes. Coordinates share a common ground line,
  // so the same model works both on a plot and on its construction card.
  function building(i,x,y,size,n){
    ctx.save();ctx.translate(x,y);ctx.scale(size/100,size/100);
    const night=sky().light===3,live=n&&!prefs.calm&&detail(),t=live?time:0;
    const banner=['#1976e2','#ed3049','#fcb622','#a547e8'][city().style[2]];
    const ink='#432735',rim='#ffc760',wood='#995127',stone='#e1c59e';
    const roofColor=['','#d18b24','#b63821','#613ebe','#b52534','#1b60aa','#118376','#dc3223','#188d93','#13789d'][i];
    const peak=n>=3?-32:-19,lamp=night&&n?'#ffdf72':'#313349';
    function box(x,y,w,h,c,b=ink){
      rect(x,y,w,h,1.4,c,b,1.45);
      if(w>=4&&h>=4&&c!==lamp){
        rect(x+.6,y+.6,w-1.2,h-1.2,1,grad(y,y+h,['#fff8ce69','#ffffff00','#350c244d']));
        path([[x+.7,y+h-1],[x+.7,y+.6],[x+w-1,y+.6]],'#ffeca587',.85);
      }
    }
    function facet(p,c){path(p,c);path([...p,p[0]],ink,1.5)}
    function roof(x,y,w,c){
      const h=w*.38;
      facet([[x-w,y],[x-.23*w,y-h],[x+.51*w,y-h],[x+w,y]],grad(y-h,y,[c,'#3e2331']));
      facet([[x-w,y],[x-.23*w,y-h],[x+.26*w,y]],grad(y-h,y,['#efc57b',c,c,'#772b25']));
      for(const t of [.29,.56,.8]){
        path([[x-w*(.23+.77*t),y-h+h*t],[x+w*(.51+.49*t),y-h+h*t]],'#ffe29965',.96);
      }
      for(let j=1;j<4;j++)path([[x+w*(.26-j*.314),y-1],[x-.23*w,y-h+2]],'#ffe39e70',1.3);
      path([[x-w,y],[x+w,y]],rim,2.6);
      path([[x-w,y],[x-.23*w,y-h],[x+.51*w,y-h]],'#ffe8a6',1.8);
    }
    function house(x,y,w,h,c){
      box(x-w,y-h,w*2,h,grad(y-h,y,['#ac7861','#ffe6ae','#b8794b']));
      box(x+w*.38,y-h,w*.62,h,'#965b49');
      for(let j=1;j<h/5;j++){
        const offset=(j%2)*4;
        for(let z=0;z<2;z++){
          const a=x-w+1+offset+z*8;
          rect(a,y-j*5,7,4,.7,(j+z)%3?'#fff3bc44':'#77402638');
        }
      }
      for(let j=0;j<3;j++)path([[x-w+2,y-3-j*5],[x-w+6+j%2*5,y-3-j*5]],'#885144',1.3);
      for(let j=0;j<2;j++){
        const a=x-w*.73+j*w*.65,b=y-h+4;
        box(a,b,w*.37,8,lamp);
        path([[a,b+9],[a+w*.37,b+9]],rim,1.5);
        path([[a+w*.18,b+.5],[a+w*.18,b+7.5]],'#c89350',1.2);
        if(night&&n)glow(a+3,b+4,10,'#ffcf4780');
      }
      roof(x,y-h,w+5,c);
    }
    function wheel(a,b,r){
      ellipse(a,b,r,r,ink,rim,1.3);ellipse(a,b,r*.55,r*.55,'#7b929c');ellipse(a,b,r*.24,r*.24,rim);
    }
    function crate(x,y){
      box(x,y,13,12,wood);path([[x+2,y+2],[x+11,y+10]],rim,2);path([[x+2,y+10],[x+11,y+2]],'#d89148',1.6);
    }
    ellipse(4,28,50,13,'#11142863');
    if(i!==9){
      ellipse(0,24,46,12,'#754435',ink,2);
      ellipse(0,20,46,12,'#c7995f','#ffda86',2);
      for(let j=0;j<8;j++)ellipse(-37+10*j,25+3*Math.sin(j*.47),3,1.5,stone);
    }
    if(!n)ctx.globalAlpha=.58;
    if(!i)citadel(n,city().style[1],85+n*3);
    if(n>=2&&i!==9&&i!==0)house(-31,18,14,24,roofColor||banner);
    if(n>=3&&i!==9)flag(-37,-45,banner,live);
    if(i===1){
      const high=peak-13;
      facet([[-31,18],[-34,-8],[-20,high+7],[-8,high+10],[5,high-5],[19,high+6],[29,-18],[39,-7],[42,17]],'#685055');
      facet([[-34,-8],[-20,high+7],[-8,high+10],[-17,-6]],'#b89b85');
      facet([[-8,high+10],[5,high-5],[19,high+6],[4,high+15]],'#d0ad84');
      facet([[11,high+8],[17,high+5],[22,high+15],[14,high+18]],rim);
      box(-17,-14,38,32,grad(-14,18,['#170f20','#492627']));
      for(const d of [-1,1]){
        box(d*21-3,-16,7,36,wood);
        path([[1+d*4,5],[1+d*17,33]],ink,4);path([[1+d*4,5],[1+d*17,33]],'#babec2',1.5);
      }
      for(let j=0;j<4;j++)path([[-3-3*j,7+7*j],[6+3*j,7+7*j]],wood,2.5);
      box(-28,-21,58,9,wood);path([[-26,-19],[28,-19]],'#ffc766',2);
      if(n>=3){box(-7,high+3,17,13,lamp);roof(1,high+3,13,'#be4a22')}
      for(let j=0;j<6;j++)coin(-7+3*j,10-(j%2)*4,6);
      facet([[-13,9],[13,9],[10,21],[-9,21]],'#526371');
      box(-13,8,27,4,'#9caeb4');for(const d of [-1,1])wheel(d*7,23,4);
      if(n>=4){box(30,-35,5,51,wood);wheel(32,-34,8);path([[39,-34],[39,4]],ink,1.8);coin(39,6,8)}
    }
    if(i===2){
      house(6,16,26,16-peak,roofColor);
      box(16,peak-21,13,33,'#923a28');box(13,peak-23,19,7,'#5f3a39');
      for(let j=0;j<4;j++)path([[17,peak-15+j*6],[24,peak-15+j*6]],stone,1.4);
      if(live)for(let j=0;j<3;j++){
        const a=(t*.48+j/3)%1;
        ellipse(22+a*10+2*Math.cos(a*7),peak-24-a*17,3+a*6,3+a*5,'rgba(230,221,219,'+(.54*(1-a))+')');
      }
      ellipse(1,6,16,16,ink,'#b96732',4);
      ellipse(1,9,12,11,'#ee4419');glow(1,8,25,'#ff7521a6');
      facet([[-7,14],[-5,5],[-1,10],[3,-2],[8,15]],'#ffda43');
      facet([[-33,17],[-20,1],[-9,8],[-24,24]],'#ab3131');
      path([[-36,17],[-21,0],[-9,8],[-24,25]],rim,3);
      box(15,15,14,11,wood);
      facet([[4,5],[37,5],[30,12],[24,12],[30,18],[13,18],[17,12],[9,11]],'#5c7580');
      path([[5,5],[36,5]],'#eefaff',2.6);
      if(n>=4){path([[25,1],[35,-18]],wood,4);box(25,-20,18,9,'#939bb5')}
    }
    if(i===3||i===5||i===8){
      house(4,17,26,17-peak,roofColor);
      if(i===3){
        box(-22,-14,53,32,'#462638');
        for(let j=0;j<2;j++)for(let k=0;k<10;k++)box(-19+k*5,1-j*13+k%3,4,12-k%3,[rim,'#4592ca','#ea5263','#70b97a'][k%4]);
        for(let d of [-1,1]){
          facet([[3,14],[3,27],[3+d*18,22],[3+d*18,8]],'#fff2af');
          path([[3+d*4,17],[3+d*15,14]],'#926136',1.4);path([[3+d*4,21],[3+d*15,18]],'#926136',1.4);
        }
        if(n>=4){ellipse(25,-33,11,11,'#2668ab',rim,2);ellipse(25,-33,5,10,'',aqua,1.3)}
      }else{
        box(-18,-15,44,32,'#41253a');
        for(let k of [-21,-12,20,29]){
          box(k,-16,6,35,stone);box(k-2,13,10,6,rim);box(k-2,-18,10,6,rim);
        }
        for(let j=0;j<3;j++)box(-21-4*j,16+j*4,55+j*7,5,stone);
        if(i===5){
          for(const d of [-1,1])path([[5-16*d,14],[5+16*d,-26]],'#f2f5fe',3);
          facet([[-8,-11],[5,-15],[18,-11],[16,4],[5,14],[-6,4]],'#205399');
          star(5,-2,10);if(n>=4)for(const d of [-1,1])flag(d*34,-34,'#bc1e28',live);
        }else{
          ellipse(5,peak-9,20,15,'#32ada5',ink,2);
          ellipse(0,peak-13,10,9,'#85e8c6');
          path([[-16,peak-5],[26,peak-5]],rim,4);spark(5,peak-24,8,gold);
          glow(5,1,23,'#45f0ffab');gem(2,5,1,10);
          if(n>=4)for(const d of [-1,1]){box(5+d*34,-6,4,24,wood);spark(7+d*34,-9,10,rim)}
        }
      }
    }
    if(i===4){
      house(8,-1,23,-1-peak,'#b23032');
      facet([[-30,-4],[28,-4],[46,19],[-34,22]],'#dda261');
      for(let j=0;j<6;j++)box(-35+6*j,12,6,14,wood);
      box(-23,5,3,15,ink);for(let j=0;j<3;j++)ellipse(-21,1,12-4*j,12-4*j,j%2?'#fff4ce':'#c72328',ink,1);
      path([[13,21],[13,-6],[13,0],[0,3],[25,2]],wood,4);ellipse(13,-7,6,6,rim,ink);
      box(8,1,11,13,'#b32c22');
      if(n>=4)for(let j=0;j<3;j++){const a=27+5*j;path([[a,21],[a+4,-14]],ink,2);facet([[a,-11],[a+5,-20],[a+7,-10]],white)}
    }
    if(i===6){
      house(2,20,18,20-peak,'#18817c');
      for(const [a,b,c] of [[-19,3,'#28d592'],[26,4,'#d457ee'],[3,-6,'#21c9f4']]){
        box(a-5,b-22,10,20,'#b9eadf');box(a-8,b-23,16,5,wood);
        ellipse(a,b+8,14,13,grad(b-6,b+22,['#eaffff',c,'#393a68']),ink,2);
        ellipse(a-6,b+4,3,4,white);ellipse(a+3,b+8,3,3,'#efffff8e');
      }
      if(n>=4)path([[-20,-21],[-21,-32],[27,-32],[27,-22]],rim,3);
    }
    if(i===7){
      if(n>=3)house(1,-6,23,-6-peak,'#b73728');
      for(const d of [-1,1])box(d*29-2,-17,6,43,wood);
      box(-33,6,68,18,wood);box(-37,6,75,5,rim);
      for(let j=0;j<7;j++){
        const u=11*j-38,c=j%2?'#fff1b4':'#d5322b';
        facet([[u,-4],[u*.8,-23],[(u+11)*.8,-23],[u+11,-4]],c);
        ellipse(u+5,-4,5.6,5,c,ink,1);
        if(j<6)ellipse(u+9,5,5,4,['#9ccb40',rim,'#c94239'][j%3],ink);
      }
      crate(24,14);if(n>=4){crate(-43,10);crate(-41,-3);coin(3,18,8)}
    }
    if(i===9){
      ellipse(6,18,47,15,'#1a94b5','#89e6dd',2);
      for(let j=0;j<7;j++)box(-39+j*6,j*5-13,33,5,wood);
      house(-21,4,16,n>=3?38:21,'#187e9c');
      if(n>=2)house(3,5,11,17,'#a74721');
      if(n>=4){path([[36,11],[36,-35],[11,-35],[36,-16]],wood,4);path([[12,-34],[12,-15]],ink,1.6);crate(5,-14)}
      if(!city().trip?.left){
        ctx.save();ctx.translate(21,live?Math.sin(t*1.8)*1.8:0);
        path([[0,15],[0,-26]],ink,2.6);
        facet([[-2,11],[-20,11],[-2,-24]],'#fff8c4');facet([[2,8],[21,8],[2,-19]],banner);
        facet([[-26,13],[25,13],[15,25],[-14,25]],'#823d19');path([[-23,15],[23,15]],rim,3);
        ellipse(1,26,21,1.5,aqua);ctx.restore();
      }
    }
    if(n===5){
      const a=i===9?-22:0,b=i===9?-43:-49;
      facet([[a-12,b-7],[a-6,b-3],[a,b-12],[a+6,b-3],[a+12,b-7],[a+9,b+4],[a-9,b+4]],rim);
      gem(i%3,a,b-2,4);spark(a+8,b-5,5,white);
    }
    if(night&&n)glow(-12,3,18,'#ffb33868');
    if(n&&skinActive('royal_court')){
      skinSeal(0,-2,110,'#f8b02c');
      ellipse(0,29,13,11,'#6a1442',gold,2);star(0,29,9);
      spark(-40,18,7,white);spark(40,18,7,white);
    }
    ctx.restore()
  }
  function draw(){
    if(Council.live()){Council.battlefield();return}
    const k=city(),top=94,h=H-top-92;
    terrain(top,h);
    daylight(0,top,W,h);
    for(const x of [146,274])for(const ratio of [.285,.526,.766])decor(x,top+h*ratio,Math.min(1,h/630));
    if(sky().light===3)for(const [x,f] of plots)glow(x,top+f*h,63,'#ffb53c9e');
    rect(0,0,W,top,0,grad(0,top,['#203f63','#07172d']),'#d2aa56',2);
    button('cityBack',13,8,47,39,'‹',back,'dark');
    button('cityHelp',360,8,47,39,tr('؟','?'),()=>open(10),'dark');
    label(tr('قلمرو من','MY KINGDOM')+'   •   '+tr('سطح ','Lv. ')+num(lv(0)),210,28,21,gold,280);
    for(let i=0;i<3;i++)rect(12+i*134,57,128,29,12,'#071529','#3c6282');
    amounts(k.stock,210,72,402);
    for(let i=0;i<plots.length;i++){
      const [x,ratio]=plots[i],y=top+ratio*h,n=lv(i);
      const span=Math.min(h*.194,i===0?136:112)*(i===0?1.08:.93);
      const locked=i>=K.available;
      building(i,x,y,span,n);
      const base=y+span*.365;
      if(!prefs.calm&&raised===i&&time-stamp<1){
        const d=time-stamp;
        for(let a=0;a<9;a++)spark(x+Math.sin(5*a)*48,y-d*68+Math.cos(2*a)*24,11*(1-d),gold)
      }
      rect(x-60,base-8,120,27,11,n?'#112743f5':'#362b21e6',n?'#fcd475':'#f3cea5',1.5);
      label(name(K.names[i]),x+9,base+5,14,white,93);
      ellipse(x-48,base+5,13,13,n?'#20446c':locked?'#453e36':'#337b38',gold,1.4);
      label(n?num(n):locked?'…':'+',x-48,base+5,16,n?gold:white,21);
      if(ready(i)||i===9&&k.trip?.left===0){
        const arrow=y-(i?22:7);
        ellipse(x+45,arrow,10,10,'#287b35','#ffed96',1.3);
        label(i===9&&k.trip?.left===0?'!':'↑',x+45,arrow,15,white,18);
      }
      hit('plot'+i,x-62,y-span*.59,124,span*.96+20,()=>open(i));
    }
    clouds(0,top,W,h);
    Council.menu(top,h);
    const y=H-89,full=k.crates>=K.capacity(k);
    rect(0,y,W,90,0,grad(y,H,['#193f63','#06162d']),'#e1bc66',2);
    amounts(K.pending(k),136,y+26,249);
    rect(22,y+47,229,7,3,'#011529');
    rect(22,y+47,229*(full?1:k.seconds/30),7,3,'#79ddbd');
    const notice=k.reserve.count?tr('آفلاین  ','Away  ')+num(k.reserve.count)+' / '+num(32):full?tr('انبار پر است','Storage full'):num(30-k.seconds)+tr(' ثانیه تا تولید','s to next batch');
    label(num(k.crates)+tr(' از ',' of ')+num(K.capacity(k))+'   •   '+notice,136,y+69,13,aqua,245);
    button('collect',272,y+17,134,49,tr('برداشت','Collect'),()=>{
      const loot=K.collect(k);
      if(loot)act(true,tr('محصول به انبار منتقل شد','Supplies collected'));
      else show(tr('یک نوبت تولید صبر کن','Wait for a fresh batch'));
    },k.crates||k.reserve.count?'green':'dark');
    if(k.trip){
      const px=331,py=top+.855*h-Math.min(59,h*.104);
      rect(px-49,py-12,100,24,9,'#0b2148',gold);
      label(k.trip.left?num(k.trip.left)+tr(' موج مانده',' waves left'):tr('دریافت جایزه','Claim cargo'),px,py,13,gold,94);
    }
    if(Council.active()){Council.draw();return}
    if(site>=0)details();
    if(time<expiry){
      const z=site<0?H-116:H/2-303;
      rect(32,z-18,356,36,14,'#061629fc','#f3cc74');
      label(message,210,z,15,gold,334);
    }
  }
  const line=(y,txt,color=aqua,size=15)=>label(txt,210,y,size,color,334);
  function details(){
    const i=site,k=city(),n=lv(i),y=(H-546)/2;
    buttons.length=0;rect(0,0,W,H,0,'#030d20c7');
    panel(18,y,384,546);
    button('closeCity',338,y+17,46,39,'‹',back,'dark');
    if(i===10){
      line(y+39,tr('راهنمای قلمرو','KINGDOM GUIDE'),gold,20);
      K.goods.forEach((g,j)=>{gem(j,97+j*113,y+91,13);label(name(g),97+j*113,y+122,15,colors[j])});
      const guide=[
        ['قلعه سقف ارتقای ساختمان‌ها را تعیین می‌کند.','Your citadel sets the level cap for buildings.'],
        ['هر موج دفاع، منابع را مستقیم به انبار می‌فرستد.','Clear waves to earn supplies immediately.'],
        ['پیروزی جایزهٔ بیشتری دارد.','Win battles for a larger reward.'],
        ['در شهر هر ۳۰ ثانیه یک محموله تولید می‌شود.','A batch arrives every 30 seconds in town.'],
        ['آفلاین هر ۱۵ دقیقه یک محموله تا سقف ۸ ساعت.','Away supply comes every 15 min for up to 8 h.'],
        ['برداشت هر دو ذخیره را به انبار می‌فرستد.','Collect moves both supplies to storage.'],
        ['علامت مثبت یعنی زمین آمادهٔ ساخت است.','A plus marks an empty building site.'],
        ['فلش سبز یعنی منابع و سطح لازم را داری.','Green arrows show affordable upgrades.'],
        ['اثر ارتقاها از نبرد تازه آغاز می‌شود.','Upgrades take effect in new battles.'],
        ['طلای شهر از سکه‌های نبرد جداست.','City gold is separate from battle coins.']
      ];
      guide.forEach((g,j)=>line(y+159+j*30,name(g),j%2?aqua:white));
      button('understood',91,y+475,238,46,tr('متوجه شدم','Got it'),back,'green');return;
    }
    building(i,77,y+69,84,n);
    label(name(K.names[i]),225,y+38,22,gold,205);
    label(n?tr('سطح ','Level ')+num(n)+tr(' از ۵',' of 5'):tr('زمین آمادهٔ ساخت','Open plot'),225,y+75,16,white,204);
    rect(35,y+118,350,40,13,'#04162ec9','#46739b');amounts(k.stock,210,y+138,331);
    line(y+185,description(i,n),white,16);
    const reason=K.gate(k,i),cost=K.price(k,i);
    const notice={soon:tr('در نسخهٔ بعد','Coming soon'),full:tr('حداکثر سطح','Max level'),castle:tr('اول قلعه را ارتقا بده','Upgrade your citadel first'),cost:tr('کمبود منابع','Need supplies')};
    if(cost){label(tr('هزینه','Cost'),72,y+221,14,aqua,57);amounts(cost,237,y+221,271,true)}
    else line(y+221,notice[reason],gold);
    button('raise',55,y+246,310,44,reason?notice[reason]:n?tr('ارتقا به سطح ','Upgrade to level ')+num(n+1):tr('ساخت ساختمان','Construct'),()=>{
      if(!K.raise(k,i)){show(notice[reason]);return}
      raised=i;stamp=time;act(true,n?tr('ارتقا انجام شد','Upgraded'):tr('ساختمان آماده شد','Building complete'));
    },reason?'dark':'green',17);
    rule(210,y+314,145);
    if(n)actions(i,n,y+325);
    else{
      line(y+367,tr('پس از ساخت','After construction'),gold,17);
      line(y+410,description(i,1));
      button('leavePlot',72,y+463,276,47,tr('بازگشت به شهر','Return to town'),back,'blue');
    }
  }
  function pickHero(y){
    cycle(y+32,'',Heroes.roster.length);
    heroArt(choice,135,y+32,63,Heroes.rank(prefs.xp[choice]));
    label(name(Heroes.roster[choice][0]),244,y+21,17,white,142);
    label(tr('سطح ','Level ')+num(Heroes.rank(prefs.xp[choice])),244,y+50,15,gold,136);
  }
  function cycle(y,title,count,second=false){
    const move=d=>{if(second)sub=(sub+d+count)%count;else choice=(choice+d+count)%count;expiry=0};
    const prefix=second?'family':'choice';
    button(prefix+'Left',46,y-20,46,38,'‹',()=>move(-1),'dark');
    button(prefix+'Right',328,y-20,46,38,'›',()=>move(1),'dark');
    line(y,title,white,17);
  }
  function study(y,r,start){
    const can=r<lv(site);
    if(can)amounts(K.studyCost(r),210,y+127,258,true);
    button('study',75,y+151,270,42,can?tr('پژوهش','Research'):r===5?tr('بالاترین سطح','Max level'):tr('ابتدا ساختمان را ارتقا بده','Upgrade building first'),()=>{
      if(can)act(start(),tr('پژوهش کامل شد','Research complete'));
    },can?'purple':'dark',16);
  }
  function description(i,n){
    if(i===0)return tr('ظرفیت تولید  ','Batch capacity  ')+num(K.capacity(city()))+tr(' محموله',' batches');
    if(i===1)return n?tr('طلای هر موج  ','Gold per wave  ')+num(14+3*n):tr('تولید بیشتر طلا در شهر و میدان نبرد','Boost gold in town and on the battlefield');
    if(i===2)return tr('ساخت و تقویت تجهیزات در شش مجموعه','Craft and temper gear across six families');
    if(i===3)return tr('پژوهش در جادوی یخبندان و شهاب','Study Blizzard and Meteor');
    if(i===4)return tr('انتخاب و تقویت مدافعان دروازه','Choose and strengthen a gate squad');
    if(i===5)return tr('آموزش هشت قهرمان با منابع شهر','Train eight heroes with city resources');
    if(i===6)return tr('تقویت ضربهٔ ۲۷ ترکیب عنصری','Boost 27 elemental reactions');
    if(i===7)return tr('مبادله با نرخ بهتر در هر سطح','Exchange resources at better rates each level');
    if(i===8)return tr('یک موهبت برای شروع نبرد انتخاب کن','Choose one blessing for new battles');
    if(i===9)return tr('اعزام قهرمان ذخیره برای جمع‌آوری منابع','Send a reserve hero to gather supplies');
    return name(K.names[i]);
  }
  function actions(i,n,y){
    const k=city();
    if(i===8){
      const buffs=[[['خزانهٔ خورشید','Sun Treasury'],['سکهٔ آغاز نبرد','Starting coins'],15*n],
        [['شوق نبرد','Battle Spirit'],['انرژی آغازین قهرمان','Starting hero energy'],10*n],
        [['یخ ابدی','Permafrost'],['درصد کندی دشمن در آغاز هر موج','% slow at the start of each wave'],25]];
      const [title,what,amount]=buffs[choice];
      cycle(y+20,name(title),3);
      line(y+74,name(what)+'   '+num(amount),gold,17);
      line(y+110,choice===2?num(1+n)+tr(' ثانیه در هر موج',' seconds per wave'):tr('این موهبت برای نبرد تازه فعال می‌شود','Applies at the start of a fresh battle'));
      button('bless',67,y+145,286,46,k.blessing===choice?tr('موهبت فعال','Active blessing'):tr('انتخاب موهبت','Select blessing'),()=>{
        k.blessing=choice;act(true,tr('موهبت انتخاب شد','Blessing selected'))
      },k.blessing===choice?'dark':'purple',16);
    }
    if(i===9){
      const t=k.trip,route=t?t.route:sub;
      const {loot,xp}=K.cargo(t?t.rank:n,route,t?t.boost:k.tech[11]);
      if(t){
        heroArt(t.hero,92,y+34,65,Heroes.rank(prefs.xp[t.hero]));
        label(name(Heroes.roster[t.hero][0])+'   •   '+name(K.routes[route][0]),247,y+17,16,white,223);
        rect(142,y+42,210,10,5,'#051a32');
        rect(142,y+42,Math.max(1,210*(1-t.left/K.routes[route][1])),10,5,'#6ce1c3');
        line(y+86,t.left?num(t.left)+tr(' موج دیگر در نبرد تمام کن',' more waves to clear in battle'):tr('کشتی به بندر برگشت','Ship returned to port'),gold);
        amounts(loot,174,y+119,238);label(num(xp)+tr(' تجربه',' XP'),338,y+119,13,aqua,74);
        button('claimTrip',63,y+147,294,45,t.left?tr('بازگشت به شهر','Back to town'):tr('دریافت پاداش','Claim cargo'),()=>{
          if(t.left){back();return}
          if(K.claim(k,prefs)){open(9);act(true,tr('محموله و تجربه دریافت شد','Cargo and experience claimed'))}
        },t.left?'blue':'green',16);
      }else{
        pickHero(y);
        cycle(y+86,name(K.routes[route][0])+'   •   '+num(K.routes[route][1])+tr(' موج',' waves'),3,true);
        amounts(loot,174,y+128,238);label(num(xp)+tr(' تجربه',' XP'),338,y+128,13,aqua,74);
        const held=!Capital.available(prefs,choice,saved?.hero?.id);
        button('sail',59,y+154,302,41,held?tr('قهرمان دیگری انتخاب کن','Choose a reserve hero'):tr('اعزام تا پایان مأموریت','Send until mission ends'),()=>{
          if(!held)act(K.sail(k,prefs,choice,sub,saved?.hero?.id),tr('کشتی حرکت کرد','Ship departed'));
        },held?'dark':'green',16);
      }
    }

    if(i===6){
      const [a,b,title]=Fusions[choice],r=k.research[choice];
      cycle(y+21,name(title),Fusions.length);
      line(y+66,name(Towers[a].name)+'    +    '+name(Towers[b].name),white,16);
      line(y+97,tr('افزایش قدرت ترکیب  ','Fusion hit bonus  ')+num(r*6)+'%    •    '+tr('سطح ','Lv. ')+num(r),gold);
      study(y,r,()=>K.research(k,choice));
    }
    if(i===7){
      const {from,to,give,get}=K.rate(k,choice);
      cycle(y+21,tr('پیشنهاد ','Offer ')+num(choice+1)+tr(' از ۶',' of 6'),6);
      label(tr('پرداخت','Give'),124,y+66,14,aqua);label(tr('دریافت','Receive'),296,y+66,14,aqua);
      for(const [x,j,v] of [[124,from,give],[296,to,get]]){
        gem(j,x-53,y+104,13);
        label(num(v)+' '+name(K.goods[j]),x+13,y+104,17,colors[j],94);
      }
      path([[188,y+103],[230,y+103],[221,y+96],[230,y+103],[221,y+110]],gold,2.5);
      button('trade',74,y+146,272,46,tr('انجام معامله','Trade'),()=>act(K.trade(k,choice),tr('معامله انجام شد','Trade complete')),k.stock[from]>=give?'green':'dark');
    }

    if(i===4){
      cycle(y+22,choice?tr('تیراندازان','Archers'):tr('سپر‌داران','Shield Guard'),2);
      line(y+68,choice?tr('ضربهٔ پایانی به هر دشمن در نزدیکی دژ','One shot per enemy approaching the keep'):tr('جذب آسیب دژها در هر نبرد','Absorb damage across all keeps per battle'));
      line(y+106,(choice?tr('قدرت تیر  ','Arrow power  '):tr('ظرفیت سپر  ','Shield capacity  '))+num(choice?15*n:2*n),gold,18);
      button('squad',70,y+146,280,46,k.squad===choice?tr('گروه فعال','Active squad'):tr('اعزام به دروازه','Assign to gate'),()=>{
        k.squad=choice;act(true,tr('گروه آمادهٔ دفاع است','Squad ready'));
      },k.squad===choice?'dark':'green',16);
    }
    if(i===5){
      pickHero(y);
      const points=K.lesson(k,prefs,choice);
      line(y+89,tr('تجربهٔ فعلی  ','Current XP  ')+num(prefs.xp[choice])+tr(' از ۲۹۰۰',' of 2900'),aqua);
      if(points)amounts(K.tuition,210,y+124,238,true);
      button('lesson',64,y+149,292,44,points?tr('آموزش برای ','Train for ')+num(points)+tr(' تجربه',' XP'):Capital.away(k,choice)?tr('قهرمان در مأموریت است','Hero on mission'):tr('حداکثر سطح قهرمان','Max hero level'),()=>{
        if(points)act(K.train(k,prefs,choice),tr('آموزش کامل شد','Training complete'));
      },points?'purple':'dark',16);
    }

    if(i===2){
      const p=prefs.profile,gear=Treasury.stock(p,sub)[choice];
      const r=K.temperRank(p,sub,choice),cost=K.temperCost(k,r);
      cycle(y+19,name(Treasury.sets[sub]),6,true);
      cycle(y+70,'',6);
      label(name(itemNames[choice]),230,y+70,16,white,146);
      relicArt(choice,123,y+69,44);
      line(y+112,tr('تکه‌ها ','Shards ')+num(p.dust)+'   •   '+(r<0?tr('وسیلهٔ قابل تقویت نداری','No gear to temper'):name(qualityNames[r])+' × '+num(gear[r])+'   •   '+tr('بعدی ','Next ')+name(qualityNames[r+1])),r<0?aqua:qualityColors[r]);
      button('forge',39,y+146,153,46,tr('ساخت با ۸ تکه','Craft · 8 shards'),()=>act(Treasury.craft(p,choice,sub),tr('به خزانه اضافه شد','Added to treasury')),p.dust>=8?'blue':'dark',15);
      button('temper',201,y+146,180,46,cost?tr('تقویت','Temper')+'   '+num(cost[0])+tr(' طلا',' gold')+'   '+num(cost[2])+tr(' بلور',' gems'):r>=0?tr('آهنگری را ارتقا بده','Upgrade forge'):tr('تجهیزات بساز','Craft gear first'),()=>act(K.temper(k,p,sub,choice),tr('کیفیت تجهیزات بهتر شد','Equipment upgraded')),cost?'orange':'dark',14);
    }
    if(i===3){
      cycle(y+22,choice?tr('شهاب','Meteor'):tr('یخبندان','Blizzard'),2);
      const r=k.magic[choice];
      line(y+68,tr('سطح جادو  ','Spell level  ')+num(r)+tr(' از ۵',' of 5'),gold,17);
      line(y+99,choice?tr('هر سطح، ۵٪ آسیب بیشتر و ۱ ثانیه بازیابی سریع‌تر','Each level adds 5% damage and cuts cooldown by 1s'):tr('هر سطح، ۰٫۳ ثانیه انجماد بیشتر و ۱ ثانیه بازیابی سریع‌تر','Each level adds 0.3s of frost and cuts cooldown by 1s'));
      study(y,r,()=>K.study(k,choice));
    }

    if(i<2){
      line(y+17,tr('تولید هر ۳۰ ثانیه در شهر','Output every 30 seconds in town'),gold,17);
      amounts(K.yieldOf(city()),210,y+57,300);
      line(y+103,i?tr('هر سطح معدن، ۸ طلا در شهر و ۳ طلا در موج می‌دهد','Each level adds 8 per batch and 3 per wave'):tr('سطح ساختمان‌ها نمی‌تواند از قلعه بیشتر شود','Buildings cannot exceed your citadel level'));
      line(y+140,i?tr('طلای شهر را برای ساخت و آموزش خرج کن','Spend gold on construction and training'):tr('ارتقا، ظرفیت انبار و تولید سنگ را بیشتر می‌کند','Upgrade to store more batches and produce more stone'));
      line(y+175,num(city().levels.filter(Boolean).length)+tr(' ساختمان از ۱۰ ساختمان ساخته شده',' of 10 buildings complete'),white);
    }
  }
  return {sample,landscape,entry,back,draw,tick,amounts,building,idle:()=>!Council.live()&&(raised<0||site>=0||prefs.calm)};
})();
