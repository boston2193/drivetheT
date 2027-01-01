// Passenger mode, shared by the Red and the Green Line: you stand on a platform, the train you would otherwise drive comes in by itself, you walk in through an open door,
// ride as far as you like and get off again. Then you wait for the next one, like everybody else.
// Each page says how its own world works through `o`: where the platform is, where the doors are, and how to send a train.
import{SPUD}from'./fade.js';import{Vector3,Euler}from'three';
const lim=(v,a,b)=>Math.max(a,Math.min(b,v)),turn=(a,b)=>Math.atan2(Math.sin(b-a),Math.cos(b-a)),TOUCH=()=>matchMedia('(pointer:coarse)').matches,SPEED=1.55;
const FEET={ArrowUp:'ArrowUp',KeyW:'ArrowUp',ArrowDown:'ArrowDown',KeyS:'ArrowDown',ArrowLeft:'ArrowLeft',KeyA:'ArrowLeft',ArrowRight:'ArrowRight',KeyD:'ArrowRight'};
// what the operator is told is no use to a rider: only news about the ride and the weather gets through
const NEWS=/goose|RED SIGNAL|Stopped \d+ feet|Green again|Track is clear|a car|car on|left the rails|off the rails|Derailed|Back on the rails|crew has|snow|rain|Sound o|switch had/i;
export const when=t=>t<12?'any moment now':t<75?`in about ${Math.max(20,Math.round(t/10)*10)} seconds`:`in about ${Math.round(t/60)<2?'a minute':Math.round(t/60)+' minutes'}`;
export function passenger(o){
  const{G,D,cam,stops}=o,$=i=>document.getElementById(i),V=new Vector3(),E=new Euler(),last=stops.length-1;
  const P={on:false,aboard:false,k:0,home:0,s:0,l:0,yaw:0,eye:new Vector3(),go:null,gait:0,far:1,over:false,hold:false};let wait=0,said='',seen=false,got=0,ui=0;
  const box=document.createElement('div');box.id='pax';box.className='panel';box.hidden=true;box.innerHTML='<div id="paxT" role="status"></div><div id="paxS"></div><div class="row"><button id="paxGo" class="hot" hidden></button><button id="paxSkip" hidden>Skip the wait</button><button id="paxSit" hidden></button><button id="paxCam" hidden></button><button id="paxStop">Pause</button></div><div id="paxFeet"><button data-foot="ArrowLeft" aria-label="Turn left">Turn</button><button data-foot="ArrowUp">Walk</button><button data-foot="ArrowDown">Back</button><button data-foot="ArrowRight" aria-label="Turn right">Turn</button></div>';$('hud').append(box);
  const text=(e,t)=>{if(e.textContent!==t)e.textContent=t},show=(e,on,t)=>{if(e.hidden==!!on)e.hidden=!on;if(t)text(e,t)},key=k=>TOUCH()?'':` (${k})`;
  // how far you may wander on this platform
  const strip=()=>o.strip(P.k),stand=()=>{const p=o.point(P.k,P.s,P.l);P.eye.set(p[0],p[1]+o.eye,p[2]);G.at=P.s};
  const near=()=>{let b=null,m=1e9;for(const d of o.doors()){const e=Math.hypot(d.out.x-P.eye.x,d.out.z-P.eye.z);if(e<m){m=e;b=d}}return b&&{d:b,m}};
  const docked=()=>D.at!=null&&D.want&&D.door>.97&&(P.aboard||D.at==P.k);
  // send a train: the one you will ride, some way back up the line. quick = close enough to hear it already
  const send=quick=>{wait=0;seen=false;got=0;o.send(P.k,quick)};
  // from here to there on foot, through points in the world
  const walk=(pts,to,door)=>{P.yaw+=G.look[0];G.look[0]=0;P.go={pts,i:0,to,door};G.view='plat'};
  P.begin=k=>{P.on=true;P.over=P.aboard=P.riding=false;P.go=null;P.home=P.k=lim(k,0,last-1);document.body.classList.add('paxing');box.hidden=false;const z=strip();P.s=o.spawn?.(P.k)??z.s;P.l=z.side*(z.at??z.l0+(z.l1-z.l0)*.45);P.gait=0;
    // not with your nose in somebody's coat
    {const L=o.people?.(P.k)||[],s0=P.s;for(let i=0;i<14;i++){P.s=s0+(i%2?1:-1)*Math.ceil(i/2)*.9;if(o.free(P.k,P.s,P.l)&&!L.some(q=>Math.abs(q[0]-P.s)<1.7&&Math.abs(q[1]-P.l)<1.7))break}}
    // facing the track, turned towards where the train will come from
    P.yaw=o.yaw(P.s)+(z.side>0?1:-1)*2.35;G.look=[0,0];G.walk=null;G.view='plat';G.pax=P;stand();send(false);o.settle?.();text($('paxS'),TOUCH()?'Drag to look around.':'Arrow keys or W A S D to walk, drag to look around.');said=performance.now()+7000;tell()};
  P.end=()=>{P.riding=false;if(!P.on)return;P.on=P.aboard=P.hold=false;P.go=null;P.far=1;G.at=null;G.pax=null;G.walk=null;o.off?.();box.hidden=true;document.body.classList.remove('paxing')};
  P.board=()=>{const n=near();if(P.aboard||P.go||!docked()||!n)return;walk([P.eye.clone(),n.d.out.clone(),n.d.in.clone()],'in',n.d)};
  P.leave=()=>{if(!P.aboard||P.go||!docked()||D.at==null)return;P.eye.copy(cam.position);if(G.view=='seat'){E.setFromQuaternion(cam.quaternion,'YXZ');P.yaw=E.y;G.look=[0,0]}else{o.seatEye(P.eye);P.yaw=o.yaw(D.s);G.look=[0,0]}P.k=D.at;const n=near();if(!n)return;P.aboard=false;const f=n.d.out.clone().sub(n.d.in).setY(0).normalize();walk([P.eye.clone(),n.d.in.clone(),n.d.out.clone(),n.d.out.clone().addScaledVector(f,.55)],'out',n.d);G.walk=null};
  P.act=()=>P.over?o.menu():P.aboard?P.leave():P.board();
  P.sit=()=>{if(!P.aboard||P.go)return;G.view='seat';if(!G.walk){G.walk=o.rise();return}if(!o.canSit())return;const f=$('fade');f.classList.add('on');setTimeout(()=>{if(P.aboard&&!P.go){G.walk=null;G.look=[0,0]}f.classList.remove('on')},260)};
  P.look=()=>{if(!P.aboard||P.go||SPUD.on&&G.view=='seat')return;G.view=G.view=='seat'?'chase':'seat';G.look=[0,0]};
  P.skip=()=>{if(P.aboard||P.go||P.over)return;const f=$('fade');f.classList.add('on');setTimeout(()=>{if(P.on&&!P.aboard){send(true);o.settle?.()}f.classList.remove('on')},280)};
  P.words=t=>!P.on||!t?t:P.aboard&&NEWS.test(t)?t.replace(/ ?(Press H|Hold W|Honk at it)[^.]*\.?$/,'').replace(/Drive slow\w*\.?/,''):/^(Sound|Here comes the (rain|snow)|The (rain|snow) is|Snow\.)/.test(t)?t:'';
  // seconds until it is here, roughly the way the countdown signs would put it
  const eta=()=>{const d=o.stopS(P.k)-D.s;let t=Math.max(0,d)/8+6;if(D.at!=null)t+=Math.max(0,11-(D.dwell||0));for(let i=D.k+2;i<=P.k;i++)t+=16;return t};
  const tell=()=>{const T=$('paxT'),S=$('paxS'),at=D.at!=null&&D.want,busy=!!P.go,here=docked();let t,s='';
    if(P.over){t=`${stops[last].name}. End of the line`;s=o.joke('You rode all the way. The train goes back the other way without you.','This is the last stop.')}
    else if(P.aboard){const n=stops[Math.min(D.k+1,last)].name;t=at?stops[D.k].name:D.at!=null?`Next stop: ${n}`:`Next stop: ${n}`;s=at?D.at==last?'Last stop. Everybody off, please.':here?'The doors are open.':'':D.v<.3&&D.at==null?o.joke('We are standing by. Nobody will say why.','Stopped for a moment.'):`${o.train()} to ${stops[last].name}`}
    else{t=stops[P.k].name;const gone=D.k>=P.k&&D.at==null;s=busy?'':gone?`That one is on its way. The next train to ${stops[last].name} follows`:here?'The doors are open. Walk in, or press Get on.':D.at==P.k?'It is here.':o.stopS(P.k)-D.s<70?'It is pulling in. Stand behind the yellow line.':`${o.train()} to ${stops[last].name} ${when(eta())}`}
    text(T,t);if(performance.now()>said||here||P.aboard)text(S,s);
    show($('paxGo'),P.over||!busy&&here&&(P.aboard?D.at>P.boarded||D.at==last:true),P.over?'Main menu':P.aboard?'Get off'+key('E'):'Get on'+key('E'));
    show($('paxSkip'),P.over||!P.aboard&&!busy&&!here&&(o.stopS(P.k)-D.s>200||D.k>=P.k&&D.at==null&&wait>3),P.over?`Start again at ${stops[P.home].name}`:'Skip the wait');
    show($('paxSit'),P.aboard&&!busy&&G.view=='seat'&&(G.walk||o.canSit())&&(!G.walk||o.canSit()),G.walk?'Sit down'+key('Q'):'Stand up'+key('Q'));show($('paxCam'),P.aboard&&!busy&&!SPUD.on,(G.view=='seat'?'Look from outside':'Back inside')+key('C'))};
  P.step=dt=>{if(!P.on||!dt)return;const K=o.feet();wait+=dt;
    if(P.go){const g=P.go,a=g.pts[g.i],b=g.pts[g.i+1];V.subVectors(b,P.eye);const L=V.length(),m=SPEED*dt;
      if(L<=m){P.eye.copy(b);g.i++;if(g.i>=g.pts.length-1){P.go=null;if(g.to=='in'){P.aboard=true;P.boarded=D.at??P.k;G.at=null;o.enter(g.door,P.yaw+G.look[0]);G.look[0]=0;G.view='seat'}else{[P.s,P.l]=o.where(P.eye,P.k);if(P.k==last)P.over=true;stand();wait=0;if(!P.over){said=0}}}}
      else{P.eye.addScaledVector(V,m/L);P.gait+=m;if(Math.hypot(V.x,V.z)>.15)P.yaw+=turn(P.yaw,Math.atan2(-V.x,-V.z))*(1-Math.exp(-dt*3.2))}
      if(!P.aboard&&P.go)G.at=o.where(P.eye,P.k)[0]}
    else if(!P.aboard){const f=(K.ArrowUp?1:0)-(K.ArrowDown?1:0),q=(K.ArrowLeft?1:0)-(K.ArrowRight?1:0);P.yaw+=q*dt*1.9;
      if(f){const z=strip(),a=P.yaw+G.look[0]-o.yaw(P.s),v=f*SPEED*dt,ds=Math.cos(a)*v,dl=-Math.sin(a)*v,s=lim(P.s+ds,z.s-z.half,z.s+z.half),l=z.side*lim((P.l+dl)*z.side,z.l0,z.l1),out=(P.l+dl)*z.side<z.l0;
        if(o.free(P.k,s,l)){P.gait+=Math.hypot(s-P.s,l-P.l);P.s=s;P.l=l}else if(o.free(P.k,s,P.l)){P.gait+=Math.abs(s-P.s);P.s=s}else if(o.free(P.k,P.s,l))P.l=l;
        // walking at an open door takes you in
        if(out&&docked()){const n=near();if(n&&Math.abs(o.where(n.d.out,P.k)[0]-P.s)<.75)P.board()}}
      if(!P.go)stand();
      const front=o.stopS(P.k);if(D.at==P.k)seen=true;
      // it has gone, and so has the sound of it: the next one is on its way
      if(!P.over&&(D.k>=P.k&&D.at==null)&&D.s-o.len()-P.s>o.gone(P.k))send(false)}
    else if(D.at==last&&(got+=dt)>16&&docked())P.leave();
    P.hold=!!P.go||D.want&&(P.aboard?(D.dwell||0)<10:D.at==P.k&&(D.dwell||0)<14);
    const u=G.at==null?0:Math.max(0,G.at-D.s,D.s-o.len()-G.at);P.gap=u;P.far=G.at==null?1:Math.exp(-u/40);if((ui-=dt)<0){ui=.12;tell()}};
  // the camera on foot
  P.cam=()=>{const b=G.still?0:Math.sin(P.gait*7.5)*.018;cam.position.set(P.eye.x,P.eye.y+b+Math.sin((G.T||0)*1.3)*.003,P.eye.z);cam.rotation.set(-.03+G.look[1],P.yaw+G.look[0],0,'YXZ');cam.fov=cam.aspect<1.2?76:66;cam.near=.06};
  $('paxGo').onclick=()=>P.act();$('paxSkip').onclick=()=>P.over?P.begin(P.home):P.skip();$('paxSit').onclick=()=>P.sit();$('paxCam').onclick=()=>P.look();$('paxStop').onclick=()=>o.pause();for(const b of box.querySelectorAll('button'))b.addEventListener('click',()=>b.blur());
  for(const b of box.querySelectorAll('[data-foot]')){const k=b.dataset.foot;b.addEventListener('pointerdown',e=>{try{b.setPointerCapture(e.pointerId)}catch{}if(P.on)foot(k,1)});for(const n of['pointerup','pointercancel','lostpointercapture'])b.addEventListener(n,()=>foot(k,0))}
  const foot=(k,on)=>{const F=o.feet();if(on){F[k]=1;if(P.aboard&&!P.go&&G.view=='seat'&&!G.walk)G.walk=o.rise()}else delete F[k]};
  // while you ride, the driving keys do nothing: they are your feet
  addEventListener('keydown',e=>{if(!P.on||!o.live()||e.metaKey||e.ctrlKey||e.altKey)return;const f=FEET[e.code];if(f){e.preventDefault();e.stopImmediatePropagation();if(!e.repeat)foot(f,1);return}
    const a={KeyE:'act',Enter:'act',KeyQ:'sit',KeyC:'look'}[e.code];if(a){if(e.code=='Enter'&&e.target.closest?.('button'))return;e.preventDefault();e.stopImmediatePropagation();if(!e.repeat)P[a]();return}
    if(!/^(KeyP|Escape|KeyM|KeyR|KeyN|Tab|F\d+)$/.test(e.code))e.stopImmediatePropagation()},true);
  addEventListener('keyup',e=>{const f=FEET[e.code];if(P.on&&f){foot(f,0);if(f!=e.code)e.stopImmediatePropagation()}},true);
  return P}
