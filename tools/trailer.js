// The scenes of the trailer (Dec 2026), filmed with record.js on Max graphics. Every shot: a camera path of [seconds, eye, target, field of view]; the points are [metres along, across, up] on the line, or functions.
import{record}from'./record.js?3';import*as T from'three';
export const sm=t=>{t=Math.min(1,Math.max(0,t));return t*t*(3-2*t)},mix=(a,b,t)=>a.map((v,i)=>v+(b[i]-v)*t);
export const path=(K0,soft=true)=>t=>{let i=0;while(i<K0.length-2&&K0[i+1][0]<t)i++;const A=K0[i],C=K0[i+1],u=Math.min(1,Math.max(0,(t-A[0])/(C[0]-A[0]))),w=soft?sm(u):u;return[mix(A[1],C[1],w),mix(A[2],C[2],w),A[3]+(C[3]-A[3])*w]};
const V=p=>p.isVector3?p:new T.Vector3(...p);
// A shot is filmed twice: sound() in real time with record.js (its picture is thrown away), look() picture by picture at a steady 30 a second, in more dots than the film has. tools/frames.swift and tools/film.swift put them together.
export const bed=(name,o)=>(window.K?window.K.size(640,360,1):small(),record({...o,name,W:320,H:180,rate:3e5}));
// what somebody says, along the bottom of the picture: o.say = [[from, to, 'the words'], ...]
const words=(x,L,t,W,H)=>{for(const[a,b,w]of L||[]){if(t<a||t>b)continue;x.save();x.filter='none';x.globalAlpha=Math.min(1,(t-a)/.18,(b-t)/.18);x.font='600 '+H*.044+'px "Helvetica Neue",Helvetica,Arial,sans-serif';x.textAlign='center';x.textBaseline='middle';const n=x.measureText(w).width,h=H*.088,y=H*.875;x.fillStyle='rgba(12,13,15,.72)';x.beginPath();x.roundRect(W/2-n/2-h*.5,y-h/2,n+h,h,h*.24);x.fill();x.fillStyle='#fff';x.fillText(w,W/2,y+2);x.restore()}};
export async function look(name,o,{pr=1.5,only=null}={}){const W=1920,H=1080,FPS=30,red=!!window.K,X=red?window.K:window.B||window.O,g=red?window.G:X.G;if(red)g.hold=true;else g.hold3=g.hold=true;
  if(red)X.size(W,H,pr);else{const R=X.R3||X.R;R.setPixelRatio(pr);R.setSize(W,H,false);X.post.size(W,H,pr);X.cam.aspect=W/H;X.cam.updateProjectionMatrix()}
  const cv=(X.R3||X.R).domElement,c=document.createElement('canvas');c.width=W;c.height=H;const x=c.getContext('2d');x.imageSmoothingQuality='high';if(o.bright)x.filter=`brightness(${o.bright})`;
  await o.setup();let q=[],k=0;const N=Math.round(o.secs*FPS),pre=Math.round((o.pre||0)*FPS),T0=performance.now();
  for(let i=-pre;i<N;i++){const t=i/FPS;o.drive(t);if(red)X.tick(1/FPS);else(X.step||X.ride)(1/FPS);const want=only?only.some(u=>Math.round(u*FPS)==i):i>=0;if(red||window.O||want||i%6==0||i>-8)X.draw(1/FPS);if(!want)continue;
    if(o.paint)o.paint(x,t,W,H);else x.drawImage(cv,0,0,W,H);words(x,o.say,t,W,H);const u=c.toDataURL('image/jpeg',.95);q.push(fetch('/shot/'+(only?name+'-'+k:'film-'+name+'-'+String(i).padStart(4,'0')),{method:'POST',body:u}));k++;if(q.length>7){await Promise.all(q);q=[]}window.__n=i}await Promise.all(q);return[name,k,((performance.now()-T0)/1000).toFixed(1)+' s']}
// Red Line. o.s0, o.v = where the train starts and how fast (m/s); o.cam(t, s of the train) -> [eye, target, fov], points in [s, l, y above the rail]
export function red(o){const at=q=>K.land.point(q[0],q[1],q[2]);
  return{pre:1.2,...o,setup:async()=>{const G=window.G,D=window.D;G.mode='run';G.auto=false;D.at=null;D.want=0;D.door=0;D.k=o.k;D.s=o.s0-(o.pre??1.2)*o.v;D.v=o.v;await K.line.settle(K.wo(D.s));for(let i=0;i<4;i++)K.draw(.02);await o.setup?.()},drive:t=>{const G=window.G,D=window.D;if(!o.free){D.v=o.v;D.a=0}if(o.cam){const[e,q,f]=o.cam(t,D.s);G.view='free';G.p=at(e);G.q=at(q);G.fov=f}else G.view=o.view||'cab';o.drive?.(t)}}}
// what the red shots are
export const RED={
  busk:{secs:8,k:0,free:1,s0:4381.5-31,v:9.3,bright:1.08,async setup(){const o=window.fetch;window.fetch=(u,...a)=>/busker\.m4a/.test(u)?Promise.reject(0):o(u,...a);const M=await import('/js/busker.js');M.RED_SPOTS.out.Harvard[0]=[58.5];G.bright=0;const b=G.busk;b.put(1);const f=K.crowd;f.p.forEach((p,i)=>{if(p.k==1&&p.on&&p.s>4320+51&&p.s<4320+72){p.on=false;f.put(p,i)}});f.flush();RED.c=path([[0,[4381.6,2.7,2.7],[4351,-.7,1.75],25],[1.5,[4381.6,2.72,2.7],[4357,-.6,1.8],28],[2.45,[4381.4,2.9,2.74],[4378,4.1,2.15],50],[8,[4381.0,3.0,2.72],[4377.1,3.7,2.14],53]])},drive(t){const T1=6.6,v=9.3*Math.max(0,1-t/T1);D.v=v;D.a=v>0?-1.4:0;G.busk.at||G.busk.put(1)},cam:t=>RED.c(t)},
  day:{secs:6,k:3,s0:8330,v:12.5,setup(){K.setTime('day')},cam:(t,s)=>[[8300+t*5,11-t*.3,11-t*.55],[s-14,-1,3],44]},
  night:{secs:6,k:3,s0:8395,v:12.5,bright:1.25,setup(){K.setTime('night')},cam:(t,s)=>[[8478-t*.6,13+t*.3,16.6],[s-6,-1,15.4],50]},
  dusk:{secs:6,k:3,s0:8345,v:12.5,bright:1.2,setup(){K.setTime('sunset')},cam:(t,s)=>[[8309+t*4.6,10.7-t*.25,10.4-t*.4],[s-14,-1,3],44]},
  out:{secs:6,k:3,s0:7850,v:11,view:'cab',setup(){K.setTime('sunset')}},
  goose:{secs:6.5,k:3,free:1,s0:8436-9.2-20.5,v:8.2,bright:1.28,say:[[3.3,6.4,'"Go AROUND it!"']],setup(){G.bright=1;K.setTime('day');K.gags.goose.put(8436)},drive(t){const v=8.2*Math.max(0,1-Math.max(0,t)/5);D.v=v;D.a=v>0?-1.6:0},cam:t=>[[8439.2-t*.06,1.15-t*.02,.62],[8432,-.25,1.35],56]},
  seat:{secs:6,k:3,s0:8300,v:13,view:'seat',bright:1.15}};

// the Orange Line train of the menu, from just before the bang
export const BURN=()=>({secs:6,pre:.6,bright:1.05,say:[[2.6,5.9,'"We are experiencing minor delays."']],setup(){G.mode='menu';K.mon.warm('orange');K.mon.t=window.BT??6;K.mon.burst=false;K.draw(0)},drive(){}});
// remarks of the loading screen with their drawings: CARDS([['elev-1','Fixing the elevator'],...], seconds each)
export const CARDS=async(L,d=1.5)=>{const I=await Promise.all(L.map(async([f])=>{const i=new Image();i.src='/loadart/'+f+'.webp';await i.decode();return i}));return{secs:L.length*d,setup(){},drive(){},paint(x,t,W,H){const k=Math.min(L.length-1,Math.floor(t/d)),u=t-k*d,i=I[k],h=H*.66,w=h*i.width/i.height,n=t/(L.length*d);x.save();x.filter='none';x.fillStyle='#0b0d10';x.fillRect(0,0,W,H);x.globalAlpha=Math.min(1,u/.16);x.drawImage(i,W/2-w/2,H*.07,w,h);x.fillStyle='#f2f2ee';x.font='500 '+H*.040+'px "Helvetica Neue",Helvetica,Arial,sans-serif';x.textAlign='center';x.fillText(L[k][1]+'.'.repeat(1+Math.floor(u/.3)%3),W/2,H*.815);x.globalAlpha=1;x.fillStyle='#2a2d31';x.fillRect(W*.34,H*.875,W*.32,H*.008);x.fillStyle='#da291c';x.fillRect(W*.34,H*.875,W*.32*(.62+.3*n),H*.008);x.restore()}}};

// everything about one shot, one after the other: await is not needed, look at window.job
export const film=(list)=>{window.job={now:'',done:[]};(async()=>{for(const[n,o,what='both']of list){job.now=n;try{if(what!='sound')job.done.push(await look(n,o()));if(what!='look'){const r=await bed('s-'+n,o());job.done.push([r.name,r.fps,r.worst,r.log.slice(-60)])}}catch(e){job.done.push([n,String(e)])}}job.now='ready'})();return'started'};

const small=()=>{const X=window.O||window.B,R=X.R3||X.R;R.setPixelRatio(1);R.setSize(640,360,false);X.post.size(640,360,1);X.cam.aspect=16/9;X.cam.updateProjectionMatrix()};
// Green Line. The camera rides along: points are [across, height above the rail, metres behind the nose], or with o.track [metres along the track from the nose, across, up]
const P=new T.Vector3(),Q=new T.Vector3(),U=new T.Quaternion();
export async function hook(){const{inCar}=await import('/js/green/payers.js'),r=B.kit.rig;if(!r.old){r.old=r.place;r.place=()=>{r.old();const f=window.CAM;if(!f)return;const[e,q,fov]=f();if(f.track){const at=(s,l,y)=>{const u=B.G.s+s;return B.R.at(u,l,B.R.yT(u)+y)};P.set(...at(...e));Q.set(...at(...q))}else{inCar(r.mine,B.G.kind,e[0],e[1],e[2],P,U);inCar(r.mine,B.G.kind,q[0],q[1],q[2],Q,U)}B.cam.position.copy(P);B.cam.up.set(0,1,0);B.cam.lookAt(Q);B.cam.fov=fov;B.cam.near=.04}}}
export function green(o){const run=()=>B.kit.run;return{pre:.5,...o,setup:async()=>{await hook();const G=B.G;G.hold3=true;window.CAM=null;if(G.kind!=(o.type||7))B.kit.pick(o.type||7);G.mode='ride';if(o.time)B.setTime(o.time);B.kit.rig.show(o.view||'seat');await o.setup?.();for(let i=0;i<3;i++)B.draw(.02)},drive:t=>{o.drive?.(t);if(o.cam){const v=o.cam(t);window.CAM=()=>v;CAM.track=o.track}else window.CAM=null}}}

const quiet=()=>{const r=B.kit.run;r.D.auto=false;r.autoDoor=false;B.G.stow=true;B.G.wide=false};
const dockAt=(k,o={})=>async()=>{quiet();B.kit.run.dock(k);if(o.wide)B.G.wide=true;const n=(o.wait??1)/.04;for(let i=0;i<n;i++)B.step(.04)};
// things that happen once, at a moment: when([[1.2,()=>…]])
const when=L=>{let i=0;return t=>{while(i<L.length&&t>=L[i][0])L[i++][1]()}},A=()=>B.kit.run.act,D=()=>B.kit.run.D;
// a smooth pull-away: v = speed after t seconds
const roll=(t0,a,top)=>t=>{if(t>t0&&!D().want&&D().door<=0){const v=Math.min(top,a*Math.max(0,t-t0)**1.3);D().v=Math.max(D().v,v);D().a=v<top?a:0}};
export const C={
  door:()=>green({secs:7,pre:.3,tap:.55,view:'cab',time:'day',setup:dockAt(10,{wide:1}),drive:when([[1.0,()=>A().R1()]])}),
  pay:()=>green({secs:9,pre:.1,view:'cab',time:'day',setup:dockAt(10,{wide:1,wait:.8}),drive:()=>{}}),
  // one rider, one card, no money on it: aboard, and only then the doors
  decline:()=>{let p=null;const shut=when([[3.7,()=>A().R1()]]);return green({secs:6.6,pre:.3,tap:.55,view:'cab',time:'day',say:[[2.2,5,'"My card says no. My heart says yes."']],setup:async()=>{await dockAt(10,{wide:1,wait:2.4})();const y=B.kit.pay;for(let i=0;i<40;i++){y.clear();y.open('f',1);p=y.P[0];if(p&&!p.off)break}y.P.length=1;Object.assign(p,{t:0,pays:false,slow:true,done:false,free:false,asked:1});B.kit.run.busy=0},drive:t=>shut(t)})},
  inside:()=>{const w=when([[-.2,()=>A().both()]]),r=roll(2.9,1.0,6),c=path([[0,[-.25,2.5,3.7],[.98,1.42,1.5],60],[7,[-.05,2.48,3.1],[1.0,1.4,1.45],60]],false);return green({secs:7,pre:.3,tap:.55,time:'day',setup:dockAt(10,{wait:14}),drive:t=>{w(t);r(t)},cam:c})},
  out:()=>{const w=when([[-1.2,()=>A().both()],[1.4,()=>B.kit.snd.gong?.()]]),r=roll(1.3,1.1,7);let s0;return green({secs:6,pre:1.5,view:'chase',setup:async()=>{await dockAt(10,{wait:14})();s0=B.G.s},track:true,drive:t=>{w(t);r(t)},cam:t=>{const d=s0-B.G.s;return[[d+3.4-t*.12,3.15,2.25],[-3.2,.75-Math.max(0,t-2)*.1,1.75],54]}})},
  night:()=>{const c=t=>[[13-t*1.5,4.6-t*.1,1.9],[-3,0,1.8],50];return green({secs:6,pre:.6,view:'chase',time:'night',bright:1.15,track:true,setup:async()=>{quiet();B.kit.run.put(1710,9);await 0},drive:()=>{D().v=9;D().a=0},cam:c})}};

// Orange Line: as red(), o.cam(t, s of the train's nose) -> [eye, target, fov] in [s, l, y above the rail]
export function orange(o){const at=q=>O.track.point(q[0],q[1],q[2]);return{pre:1,...o,setup:async()=>{const{G,D}=O;G.hold=1;if(G.mode!='run')O.start();if(o.time)O.setTime(o.time);G.mode='run';G.auto=false;D.at=null;D.want=0;D.door=0;D.k=o.k;D.s=o.s0-(o.pre??1)*o.v;D.v=o.v;await O.pieces.settle?.(D.s);await o.setup?.();for(let i=0;i<4;i++)O.draw(.02)},drive:t=>{const{G,D}=O;if(!o.free){D.v=o.v;D.a=0}if(o.cam){const[e,q,f]=o.cam(t,D.s);G.view='free';G.s=e[0];G.p=at(e);G.q=at(q);G.fov=f}else G.view=o.view||'cab';o.drive?.(t)}}}
export const OL={front:()=>orange({secs:5.5,k:9,s0:7872,v:13,bright:1.12,cam:(t,s)=>[[s+21-t*2.4,6.2,7.6-t*.35],[s-10,-1,2],48]}),sky:()=>orange({secs:6,k:9,s0:7846,v:13,bright:1.05,cam:(t,s)=>[[7838+t*6,6.6,8.4-t*.2],[s+14-t*1.2,-.6,3.6],50]})};
// D line, outdoors: a fixed or moving camera in the map's metres, [s, across, up above the rail]
export function dline(o){const at=q=>B.tk.point(q[0],q[1],q[2]);return{pre:.6,...o,setup:async()=>{const r=B.kit.rig;if(!r.old){r.old=r.place;r.place=()=>{r.old();const f=window.CAM;if(!f)return;const[e,q,fov]=f();P.set(...at(e));Q.set(...at(q));B.cam.position.copy(P);B.cam.up.set(0,1,0);B.cam.lookAt(Q);B.cam.fov=fov;B.cam.near=.1}}const G=B.G;G.hold3=true;window.CAM=null;if(G.kind!=(o.type||9))B.kit.pick(o.type||9);G.mode='ride';if(o.time)B.setTime(o.time);B.kit.rig.show('chase');quiet();B.kit.run.put(B.U(o.s0-o.dir*o.v*(o.pre??.6)),o.v);G.jump=1;await B.deep?.settle?.(-840);await B.nor?.settle?.();await o.setup?.();for(let i=0;i<4;i++)B.draw(.02)},drive:t=>{D().v=o.v;D().a=0;o.drive?.(t);const s=o.s0+o.dir*o.v*t,v=o.cam(t,s);window.CAM=()=>v}}}
export const RIVER=()=>dline({secs:6,dir:1,v:9.5,s0:-1424,cam:(t,s)=>[[s-19-t*.9,-12.5+t*.3,6.6+t*.12],[s+18,0,1.4],54]});
// The funny ones: the bad track of js/rough.js, a few of its strongest spots in a row. L = [[metres from s0, kind, strength, side]]
const bumps=(s0,L)=>O.rough.set(L.map(([d,k,g=1,m=1])=>({s:s0+d,k,g,m})));
const rowdy=[[-20,'sway',1.7,1],[2,'hop',1.9,1],[24,'kick',1.7,-1],[30,'sway',1.6,-1],[32,'dip',1.8,1],[46,'hop',1.9,1],[62,'sway',1.7,-1],[70,'hop',1.6,1],[88,'hop',1.9,-1]];
export const OLD={
  out:(s0=1300,l=4.6,y=2.2,ahead=50)=>orange({secs:5.5,tap:.3,k:0,s0,v:14,time:'day',setup(){bumps(s0-14,rowdy)},cam:(t,s)=>[[s0+ahead+14,l,y],[s-3,0,1.9],Math.max(9,Math.min(50,560/Math.max(18,s0+ahead+14-s)))]}),
  seat:(s0=1300)=>orange({secs:6,tap:.3,k:0,s0,v:14,time:'day',view:'seat',setup(){bumps(s0-52,rowdy)}}),
  cab:(s0=1300)=>orange({secs:5.5,tap:.3,k:0,s0,v:14,time:'day',view:'cab',setup(){bumps(s0-2,rowdy)}})};

// a Type 8 having a normal day on Beacon Street
export const EIGHT=()=>green({type:8,secs:5.5,pre:.6,tap:.4,view:'chase',time:'day',track:true,setup:async()=>{quiet();const s0=2230;B.kit.run.put(s0,11);window.S8=s0;B.kit.rough.set([[-6,'sway',1.8,1],[8,'hop',1.9,1],[26,'kick',1.8,-1],[30,'sway',1.8,-1],[42,'hop',1.9,1],[58,'sway',1.8,1],[64,'hop',1.8,1]].map(([d,k,g,m])=>({s:s0+d,k,g,m})))},drive:()=>{D().v=11;D().a=0},cam:t=>{const d=window.S8+66-B.G.s;return[[d,-3.3,1.9],[-3,0,1.75],Math.max(10,Math.min(50,520/Math.max(12,d)))]}});
