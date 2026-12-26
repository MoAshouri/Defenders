'use strict';
const Council=(()=>{
  const C=Capital,realm=()=>prefs.kingdom;
  const inks=['#ffda75','#8bd6ff','#ddb3ff','#aff89e'];
  let section=-1,selected=0;
  const labels=[['تحقیقات','Research']];
  const keys=['tree'],styles=['purple'];
  function open(id){
    section=id;selected=0;cancelTouch();
  }
  function back(){
    if(section<0)return false;
    open(-1);return true;
  }
  function menu(top,h){
    const k=realm();
    labels.forEach((title,i)=>{
      const x=i%2?288:12,y=top+Math.min(29,h*.035)+(i>>1)*50;
      button(keys[i],x,y,120,41,name(title),()=>open(i),styles[i],15);
    });
  }
  function frame(title){
    const y=(H-622)/2;
    buttons.length=0;rect(0,0,W,H,0,'#021021ce');
    panel(10,y,400,622);
    button('closeCouncil',342,y+15,49,39,'‹',back,'dark');
    label(title,197,y+36,21,gold,270);
    rect(28,y+68,364,37,12,'#081a31','#4e7794');
    City.amounts(realm().stock,210,y+87,350);
    return y;
  }
  function tree(){
    const k=realm(),y=frame(tr('درخت تحقیقات','RESEARCH TREE'));
    for(let c=0;c<4;c++){
      const x=69+94*c;
      label(name(C.branches[c]),x,y+133,15,inks[c],89);
      for(let j=0;j<3;j++){
        const i=c*3+j,b=y+190+j*90,done=k.tech[i],hot=i===selected;
        if(j)path([[x,b-55],[x,b-31]],k.tech[i-1]?gold:'#537190',4);
        rect(x-42,b-35,84,73,13,done?'#164b40':hot?'#224e73':'#081e39',hot?gold:done?'#76d797':'#4d7291',hot?2.6:1.2);
        if(hot)glow(x,b-9,38,inks[c]+'4d');
        ctx.save();if(C.gate(k,i)&&!done&&!hot)ctx.globalAlpha=.53;
        relicArt(C.nodes[i][3],x,b-12,44);ctx.restore();
        label(name(C.nodes[i][0]),x,b+21,13,done?'#aaffbc':white,75);
        if(done)star(x+28,b-21,8);
        else if(!C.gate(k,i))ellipse(x+29,b-23,4,4,'#85f99e',gold);
        hit('node'+i,x-43,b-36,86,76,()=>selected=i);
      }
    }
    const i=selected,def=C.nodes[i],status=C.gate(k,i);
    rule(210,y+428,157);
    label(name(def[0])+'   •   '+num(k.tech.filter(Boolean).length)+tr(' از ۱۲',' of 12'),210,y+454,18,gold,340);
    label(name(def[1]),210,y+487,15,white,354);
    const reason={done:tr('پژوهش تکمیل شده','Already researched'),keep:tr('نیاز به قلعهٔ سطح ','Requires Citadel level ')+num(1+i%3),
      build:tr('نیاز به ساخت ','Build the ')+name(Kingdom.names[def[2]]),funds:tr('منابع کافی نیست','Need more supplies')};
    if(status==='parent')reason.parent=tr('ابتدا پژوهش ','Research first • ')+name(C.nodes[i-1][0]);
    if(!k.tech[i])City.amounts(C.cost(i),210,y+523,286,true);
    else label(tr('اثر دائمی   •   برای نبردهای تازه','Permanent   •   Applies to new battles'),210,y+523,13,aqua,330);
    button('learn',44,y+551,332,46,status?reason[status]:tr('انجام پژوهش','Research'),()=>{
      if(!status)keep(C.learn(k,i));
    },status?'dark':'green',16);
  }
  function draw(){
    if(section===0)tree();
  }
  return {menu,draw,back,open,active:()=>section>=0};
})();
