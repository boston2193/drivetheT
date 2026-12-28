import{words,ackBtn}from'../phone.js';import{manual}from'../manual.js';
import{Drive,MPH}from'../drive.js';import{BACK,CTRL,MANUAL,pickAck}from'../satire.js';
const OFFS=['The Type 8 has left the rails. Everyone act surprised.','You are off the rails. In a Type 8 this counts as normal operation.','Derailed. The low-floor center truck sends its regards.','That switch had a posted limit. The Type 8 had other plans.'];
// Driving a trolley the way the Red Line drives: power and brake steps, limits, stops, and doors you work from the desk.
// Every kind has its own legs. The Type 8 is the heavy one: slow away, slow to stop.
const LEGS={7:{pw:1.26,bw:.98,eb:1.7,cv:12.5,glide:.3}/* the Type 7s: they leap away and then just float */,8:{pw:.62,bw:.66,eb:1.25},9:{pw:.92,bw:.90,eb:1.7},10:{pw:1.0,bw:.95,eb:1.7,glide:.7}};
const pick=a=>a[Math.floor(Math.random()*a.length)],TOUCH=()=>matchMedia('(pointer:coarse)').matches;
// limits from how tight the track is: [position, mph] between a and b, never a scrap shorter than 150 m
export function curveCodes(track,a,b,max=40){const L=[],lim=s=>{const f=track.frame(s-9),g=track.frame(s+9);let d=Math.atan2(g.tx,g.tz)-Math.atan2(f.tx,f.tz);if(d>3.2)d-=6.2832;if(d<-3.2)d+=6.2832;const r=18/Math.max(1e-4,Math.abs(d)),v=Math.sqrt(.95*r)*2.237;return v>=max?max:v>30?30:v>22?25:v>15?15:10};
  for(let s=a;s<b;s+=10){const v=Math.min(lim(s),lim(s+10),lim(s-10)),q=L[L.length-1];if(!q||q[1]!=v)L.push([s,v])}
  // a kink in the map is not a curve
  for(let i=1;i<L.length-1;)if(L[i+1][0]-L[i][0]<60&&L[i][1]>=30)L.splice(i,1);else i++;
  for(let i=1;i<L.length;)if((L[i+1]?.[0]??b)-L[i][0]<150&&L[i][1]>L[i-1][1]){L.splice(i,1)}else if(L[i][1]==L[i-1][1])L.splice(i,1);else i++;return L}
// one limit laid over whatever was there between a and b
export function span(L,a,b,v){const at=s=>{let q=L[0][1];for(const[p,c]of L)if(p<=s)q=c;return q},e=at(b);return[...L.filter(q=>q[0]<a),[a,v],...(b<19400?[[b,e]]:[]),...L.filter(q=>q[0]>b)]}
export function makeRun({G,kit,stops,codes,height,max,min=0,block,surface=()=>true}){
  const $=i=>document.getElementById(i),D=new Drive({frame:s=>({grade:(height(s+3,s)-height(s-3,s))/6})},stops,{codes,sa:9,past:18});
  D.free=true;const box=['trip','speed','lever','ahead','btns'].map($);
  let mt=0;const say=(t,ms=4200)=>{const e=$('msg');if(!t){e.classList.remove('on');return}e.textContent=words(t);e.classList.add('on');clearTimeout(mt);mt=setTimeout(()=>e.classList.remove('on'),ms)};
  const store=(k,v)=>{try{if(v==null)return localStorage.getItem(k);localStorage.setItem(k,v)}catch{return null}};
  const R={D,say,open:0,side:1,w:{c:0,f:0},k:{c:0,f:0},fares:0,autoDoor:store('greenline.autodoors')=='1',wait:0,shut:0};let look=0,shout=0;
  const autoBtn=$('autoBtn'),doorBtn=document.querySelector('[data-doors]'),marks=()=>{autoBtn.setAttribute('aria-pressed',D.auto);doorBtn.setAttribute('aria-pressed',R.autoDoor)};marks();
  const legs=()=>{const l=LEGS[G.kind]||LEGS[9];D.pw=l.pw;D.cv=l.cv??6.6;D.glide=l.glide??1;D.bw=l.bw;D.slamG=l.eb};
  const near=()=>D.at==null&&D.atMark()&&D.v<.05,name=k=>stops[Math.min(k,stops.length-1)].name;
  // side: 1 right, -1 left. which: 'c' the center doors, 'f' the front door beside you, 'b' both. Each has its own button, and shutting one leaves the other as it was
  const doors=(side,which='b')=>{if(side<0&&which=='f')return say('There is no front door on the left side',2200);const mine=side<0?['c']:which=='b'?['c','f']:[which],W=R.w;
    if(D.want||D.door>0){if(!D.want)return;if(side!=R.side)return say('Those doors are already shut. The platform is on the other side',2400);
      if(which!='b'&&!W[which]){W[which]=1;kit.snd.open();if(which=='f')kit.pay?.open();return}
      if((R.busy>0||kit.pay?.busy)&&W.f&&mine.includes('f'))return say('Somebody is still looking for exact change',1900);
      if(['c','f'].some(k=>W[k]&&!mine.includes(k))){for(const k of mine)W[k]=0;kit.snd.shut();return say(W.f?'Center doors shut. The front door is still open':'Front door shut. The center doors are still open',2600)}
      D.doors();if(!D.want){W.c=W.f=0;kit.snd.shut();R.shut=1}return}
    if(D.v>.05)return D.emit('msg','Stop first, then open the doors');if(near()&&side!=stops[D.k+1].side)return say(side>0?'That is the wrong side. The platform is on your left':'That is the wrong side. The platform is on your right',2600);
    const f=D.at;D.doors();if(D.want){R.side=side;for(const k of['c','f'])W[k]=mine.includes(k)?1:0}if(D.at!=null&&D.at!==f)D.hold=.25};
  const act={up(rep){if(D.auto)act.auto();D.up(rep)},down(){if(D.auto)act.auto();D.setNotch(D.notch-1)},eb(){D.emergency();kit.jerk?.()},
    auto(){D.auto=!D.auto;if(D.auto){if(D.eb&&D.v<.05)D.eb=false;say(D.want?'It drives itself once you close the doors':'It drives itself. The doors are still yours',2600)}else{D.notch=D.want||D.v<.05?-3:0;say('Self-driving is off. The controls are yours',2600)}marks()},both(){doors(D.at!=null?R.side:stops[Math.min(D.k+1,stops.length-1)].side)},R(){doors(1,'c')},L(){doors(-1,'c')},R1(){doors(1,'f')},L1(){doors(-1,'f')},autodoor(){R.autoDoor=!R.autoDoor;store('greenline.autodoors',R.autoDoor?1:0);marks();say(R.autoDoor?'Automatic doors are on':'Automatic doors are off. The green buttons are yours',2600)}};
  act.ack=()=>{kit.snd.tick();say(D.raw&&!D.auto&&D.ack()?pickAck():'Nothing to acknowledge',1800)};manual.tell=on=>{if(!on)kit.snd.over(false);say(MANUAL[on?1:0],4600)};
  R.act=act;doorBtn.onclick=()=>act.autodoor();
  const K={KeyW:'up',ArrowUp:'up',KeyS:'down',ArrowDown:'down',Space:'eb',KeyA:'auto',KeyK:'ack'};let rep=0;addEventListener('keydown',e=>{const k=K[e.code];if(!k||G.view=='seat'&&/^Arrow/.test(e.code)/* those walk you about in there */||G.mode!='ride'||G.paused||e.metaKey||e.ctrlKey||e.altKey)return;if(e.repeat){if(k!='up'&&k!='down'||performance.now()-rep<170)return}rep=performance.now();act[k](e.repeat)});
  const onEv=(e,d)=>{const s=kit.snd;if(e=='slip'){s.slip();kit.shudder();if(D.clock-(R.slipSaid??-99)>22){R.slipSaid=D.clock;say(d?'The wheels are sliding. Hold the sander: X, or the SAND button':'The wheels are spinning. Hold the sander: X, or the SAND button',3400)}return}
    if(e=='msg'&&/^Close the doors/.test(d))return say(D.lock?'Not yet. You are still beside the rails, not on them':!D.want?'Doors are still closing':R.w.c&&R.w.f?'Close the doors first: the center and the front each have a button':R.w.f?'The front door is still open. Close it first':'The center doors are still open. Close them first',3000);if(e=='msg')say(/platform/.test(d)&&/past/.test(d)?'You ran past the platform. The people on it saw':d.replace('the train','the trolley').replace(/Too fast.*/,'Too fast. The Green Line has nothing that stops you, so this is the honour system'),3600);
    if(e=='air')s.air(d);if(e=='click')s.tick();if(e=='alarm'&&(D.raw&&!D.auto||!d)){s.over(d);if(d)say(TOUCH()?'Over the limit. Slow down, or press ACK and carry on':'Over the limit. Slow down, or press ACK (K) and carry on',3200)}
    if(e=='arrive'){R.busy=0;const n=name(d.k);say(Math.abs(d.err)<3?'Right on the mark at '+n:d.err<-8?'A little past the sign at '+n+'. Close enough for the T':n,2400)}
    if(e=='opening')s.open();if(e=='opened'){R.wait=0;const only=R.w.f&&!R.w.c;shout=only&&surface(D.s)?2.4:0;R.busy=shout?1.5+Math.random()*3:0;if(R.w.f&&R.side>0)kit.pay?.open()}
    if(e=='ready')say(R.autoDoor?'':'Whenever you like: the center and front doors each have a green button',3600);
    if(e=='closed'){R.shut=0;const n=stops[D.k+1];say(D.auto||!n?'':'Doors shut. Hold W to go',2600);if(n)setTimeout(()=>say('Next stop: '+n.name,3800),3000)}
    if(e=='missed')say('You passed '+name(d)+' without stopping. Classic express',5200);if(e=='done'){D.v=0;say('End of the line. '+pick(CTRL)+' Press P and pick a stop to keep riding',9000);D.done=false;D.over=0;R.end=1}};
  // put the trolley down somewhere: rolling up to a stop, or standing at one with its doors open
  R.put=(s,v=0)=>{kit.snd.over(false);kit.pay?.clear();D.start=0;const a=D.auto;D.reset();D.auto=a;D.s=G.s=Math.max(min,Math.min(max,s));D.v=G.v=v;D.want=D.door=0;R.w={c:0,f:0};R.k={c:0,f:0};R.busy=0;R.off=0;D.lock=false;D.notch=0;D.brk=false;D.at=null;D.k=-1;for(let i=0;i<stops.length;i++)if(stops[i].s+D.sa<D.s-6)D.k=i;R.end=D.k>=stops.length-1?1:0;if(R.end)D.k=stops.length-2;legs();say('')};
  R.dock=i=>{kit.snd.over(false);D.start=i;const a=D.auto;D.reset();D.auto=a;D.hold=0;D.door=1;D.dwell=3;G.s=D.s;G.v=0;R.side=stops[i].side;{const f=R.side>0?1:0;R.w={c:1,f};R.k={c:1,f}}R.busy=0;R.off=0;R.end=0;legs();kit.pay?.clear();if(R.w.f)setTimeout(()=>D.want&&R.w.f&&kit.pay?.open(),1600);setTimeout(()=>say(R.autoDoor?'':TOUCH()?'Press Doors to close up, then Power':'You are at '+name(i)+'. The green buttons close the center and front doors, then hold W. C changes the view, P pauses and jumps to other stops',9000),600)};
  // off the rails: a Type 8 speciality. A long shudder, a lean, and a crew that has done this before
  R.off=0;R.derail=()=>{if(R.off||D.v<1)return;R.off=.001;R.offS=D.s;R.up=0;D.wild=false;D.emergency();D.lock=true;R.offT=0;kit.snd.crash();say(pick(OFFS),7000)};
  R.step=dt=>{if(R.off){if((R.offT||0)>8.6)R.off=Math.max(.001,R.off-dt*(1.6+.8));R.off=Math.min(1,R.off+dt*1.6);if(D.v>.3){kit.shudder(1);if((R.offK=(R.offK||0)-dt)<0){R.offK=.16+Math.random()*.12;kit.snd.clack(9,1,true)}}else if((R.offT+=dt)>10.5){R.off=0;D.lock=false;D.eb=false;D.notch=-3;kit.snd.clunk();say('Back on the rails. Officially, that was a delay due to a signal issue. Hold W to go',6500)}else if(R.offT>3.2&&R.offT-dt<=3.2)say('The crew has arrived with a jack. They brought their own chairs',4200)}
    legs();if(D.eb)D.slam=0;D.raw=manual.on;D.block=block?.(D.s,D.v)??null;D.solid=Math.min(G.solid??1e9,max);R.red=D.block;if(R.busy>0)R.busy-=dt;
    if(R.autoDoor){if(near()&&!R.end&&!D.eb&&(R.wait+=dt)>.8){R.wait=0;doors(stops[D.k+1].side)}else if(D.at!=null&&D.want&&D.ready&&!kit.pay?.busy&&(R.wait+=dt)>2.2){R.wait=0;D.doors();if(!D.want){R.w.c=R.w.f=0;kit.snd.shut()}}}
    if(shout>0&&(shout-=dt)<=0&&D.want&&R.w.f&&!R.w.c)kit.talk.say(pick(BACK));
    D.step(dt);if(D.s>max){D.s=max;D.v=0;D.a=0}for(const[e,d]of D.ev.splice(0))onEv(e,d);G.s=D.s;G.v=D.v;R.open=D.door;if(!D.want)R.w.c=R.w.f=0;if(!(D.want&&D.hold>0))for(const k of['c','f']){const d=R.w[k]-R.k[k];if(d)R.k[k]+=Math.sign(d)*Math.min(Math.abs(d),dt/1.9)}
    // your head turns to the front door while it is open, and back to the road when it shuts
    const w=R.k.f>.05&&R.w.f&&R.side>0&&!G.free?-1.12:0;if(w||look){look+=(w-look)*(1-Math.exp(-dt*3));if(!w&&Math.abs(look)<.004)look=0}R.look=look};
  let ht=0;R.hud=dt=>{const ride=G.mode=='ride';for(const e of box)e.style.visibility=ride?'':'hidden';if((ht-=dt)>0)return;ht=.1;if(!ride)return;const mph=Math.round(D.v*MPH),lim=D.limit(),dock=D.at!=null&&D.want,n=D.notch,ft=Math.max(0,D.dist())*3.281;$('nextLab').textContent=dock?'Now at':R.red!=null&&R.red-D.s<70?(G.why||'Red light, then'):'Next stop';$('next').textContent=dock?name(D.k):name(D.k+1);$('dist').textContent=dock?(D.ready?'Ready when you are':'Boarding'):ft>1500?(ft/5280).toFixed(1)+' mi':Math.round(ft/10)*10+' ft';$('mph').textContent=mph;$('lim').textContent=lim;$('speed').classList.toggle('over',mph>lim+1);ackBtn(D.raw&&!D.auto&&D.alarm&&!D.acked);const nl=D.nextLimit();$('ahead').textContent=nl&&nl[1]<lim&&nl[0]<200?`${nl[1]||'Stop'} in ${Math.round(nl[0]*3.281/10)*10} ft`:'';const shut=!(D.want||D.door>0);$('doorBtn').textContent=shut?'Open doors':'Close doors';$('doorBtn').classList.toggle('hot',shut?near()&&!R.end:!!D.ready);$('notch').textContent=D.eb?'Emergency':D.auto?'Self-driving':n>0?'Power '+n:n<0?'Brake '+-n:'Coast';for(const i of $('ticks').children){const q=+i.dataset.n;i.className=q==0?n==0?'z':'':n>0&&q>0&&q<=n?'p':n<0&&q<0&&q>=n?'b':''}};
  return R}
