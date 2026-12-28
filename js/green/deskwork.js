import{BTN,NOPE}from'../satire.js';
// Every other button in the Green Line cabs: the heater, the fans, the turn signal, the big screen, the keypads. If it is on the desk, it does something.
// Lamps next to the desk buttons show what is on (cab.led); each kind keeps its own settings while you ride.
export function deskwork({G,scene,cam,kit,line}){
  const on={},$=i=>document.getElementById(i),say=k=>{const L=BTN[k];if(!L)return;const n=on['n_'+k]=((on['n_'+k]??Math.floor(Math.random()*L.length))+1)%L.length;kit.talk.say(L[n])},note=(t,ms=2400)=>kit.run.say(t,ms);
  let turn=0,tt=0,lamps=0,coupled=2,peek=null;
  const flip=(k,a,b)=>()=>{on[k]=!on[k];kit.snd.tick();note(on[k]?a:b)};
  const act={
    heat:()=>{on.heat=!on.heat;kit.snd.tick();fans();note(on.heat?'Heat on. Two settings: off, and August':'Heat off');if(on.heat)say('heat')},
    defrost:()=>{on.defrost=!on.defrost;kit.snd.tick();fans();note(on.defrost?'Defroster on. The windshield is clearing':'Defroster off')},
    fans:()=>{on.fans=!on.fans;kit.snd.tick();fans();note(on.fans?'Fans on. The air is moving. It is the same air':'Fans off')},
    step:flip('step','Step light on','Step light off'),
    couple:()=>{if(G.v>.3)return note('Stop first. Coupling at speed has another name');kit.snd.clunk();if(coupled==2)return note('Already coupled. That was just for the noise');coupled=2;on.uncouple=false;note('Coupled. The two halves are talking again')},
    uncouple:()=>{if(G.v>.3)return note('Not while it is moving. Somebody is back there');kit.snd.clunk();if(coupled==1)return note('Nothing left to let go of');coupled=1;on.uncouple=true;note('Uncoupled. The second car will be along in 25 minutes')},
    lamps:()=>{lamps=1.6;kit.snd.tick();note('Lamp test: every light works. Write down the date')},
    derail:()=>{kit.jolt?.(1);kit.snd.clunk();say('derail')},
    reset:()=>{const D=kit.run.D;kit.snd.air(.9);if(D.eb&&D.v<.05){D.eb=false;D.notch=-3}D.pen=false;note('Faults cleared. They will be back')},
    turn:()=>{turn=(turn+1)%3;kit.snd.tick();note(['Turn signal off','Turn signal: left','Turn signal: right'][turn])},
    ramp:()=>{if(G.v>.05||!(kit.run.open>.9))return note('The ramp comes out once you have stopped with the doors open');on.ramp=!on.ramp;kit.snd.ramp(on.ramp);note(on.ramp?'Ramp out. It worked first time, tell someone':'Ramp stowed')},
    mirror:()=>{peek={t:0,to:peek?.to>0?-1:1};kit.snd.tick();note(peek.to>0?'Checking the right mirror':'Checking the left mirror')},
    t10:()=>{note(NOPE[Math.floor(Math.random()*NOPE.length)],4200)},evac:()=>say('evac'),fare:()=>{kit.run.fares++;kit.cab?.fares?.(kit.run.fares);kit.snd.fare(true);say('fare')},
    maint:()=>say('maint'),status:()=>note(`Status: ${Math.round(G.v*2.237)} mph, ${kit.run.fares} fares, 1 opinion`),blame:()=>say('blame'),station:()=>{const D=kit.run.D,n=D.stops[Math.min(D.k+1,D.stops.length-1)];note('Next station: '+n.name)},drive:()=>kit.press.auto(),pei:()=>kit.press.pa(),pad:()=>kit.snd.beep(.6+Math.random()*.8),volume:()=>{kit.snd.loud=(kit.snd.loud??1)>.8?.4:1;kit.snd.level();note(kit.snd.loud<1?'Volume down':'Volume up')},ret:()=>{kit.snd.beep(.8);say('ret')}};
  const fans=()=>kit.snd.fan((on.heat?.5:0)+(on.defrost?.7:0)+(on.fans?1:0));
  const lit=k=>({ack:kit.run.D.raw&&!kit.run.D.auto&&kit.run.D.alarm&&!kit.run.D.acked&&tt%.4<.2,auto:kit.run.D.auto,autodoor:kit.run.autoDoor,head:!G.dim,cab:G.cabl,wiper:on.wiper,eb:kit.run.D.eb,L:kit.run.side<0&&kit.run.k.c>.05,R:kit.run.side>0&&kit.run.k.c>.05,L1:kit.run.side<0&&kit.run.k.f>.05,R1:kit.run.side>0&&kit.run.k.f>.05,turn:turn&&tt%.8<.42})[k]??on[k];
  // where each switch stands: the ones that switch something stay over while it is on, the others only while a finger is on them
  // a door switch goes up if those doors are shut and down if they are open, wherever on it you press
  const door=k=>/^[LR]1?$/.test(k),way=k=>kit.run.D.want&&kit.run.side==(k[0]=='R'?1:-1)&&kit.run.w[k[1]?'f':'c']?-1:1,flick=(k,d=way(k))=>{on['d_'+k]=d;on['f_'+k]=.22},had={c:0,f:0};
  const STAY=new Set(['auto','autodoor','head','cab','wiper','heat','defrost','fans','step','ramp','eb','uncouple']),stands=k=>k=='turn'?turn>0:STAY.has(k)?lit(k):door(k)?on['f_'+k]>0?on['d_'+k]:on.held==k?way(k):0:on['f_'+k]>0||on.held==k||k=='sand'&&kit.run.D.sand;
  return{act,on,flash:k=>door(k)?flick(k):on['f_'+k]=.22,step(dt){{/* worked from the keyboard, a screen button or by themselves: the switch still moves */const w=kit.run.w,s=kit.run.side>0?'R':'L';for(const q of['c','f']){const v=w[q]?1:0,k=s+(q=='f'?'1':'');if(v!=had[q]){had[q]=v;if(!(on['f_'+k]>0)&&G.mode=='ride')flick(k,v?1:-1)}}}if(lamps>0)lamps-=dt;const w=tt;tt+=dt;if(turn&&Math.floor(w/.4)!=Math.floor(tt/.4))kit.snd.blink();
      if(peek){const q=peek,f=x=>Math.sin(Math.min(1,x/1.9)*Math.PI),a=f(q.t);q.t+=dt;G.look[0]-=q.to*.72*(f(q.t)-a);if(q.t>1.9){const z=q.to;peek=null;act.last=z}}
      if(G.v>.5&&on.ramp){on.ramp=false}
      kit.cab?.leds(k=>{if(on['f_'+k]>0){on['f_'+k]-=dt/2;return 1}return lamps>0?(lamps*6%1<.7?1:0):lit(k)?1:0});kit.cab?.flip?.(stands)}}}
