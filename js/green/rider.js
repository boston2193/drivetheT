// Passenger mode on the Green Line (js/passenger.js does the walking and the waiting): where the platforms and the trolley doors are, and how the next trolley is sent.
import{Vector3,Quaternion,Euler}from'three';import{passenger}from'../passenger.js';import{strict,real}from'../realism.js';import{CAR}from'../beacon/trolley3d.js';import{SEAT}from'./cams.js';import{inCar,floorAt,walk}from'./payers.js';
const Q=new Quaternion(),E=new Euler(0,0,0,'YXZ'),lim=(v,a,b)=>Math.max(a,Math.min(b,v));
// plat(k) = {l0,l1,y(s,l)}: how close to the edge and how far back you can stand, and how high it is there; settle(s) = you are now looking at the world from s; clear(a,b) = nobody else stands between a and b
export function greenRider({G,cam,kit,stops,min,name,plat,settle,clear,street,free=()=>true}){const D=kit.run.D,R=kit.run,frame=kit.world.frame,stopS=k=>stops[k].s+D.sa,EYE=1.55;
  const at=(s,l,y)=>{const f=frame(s);return[f.x+f.rx*l,y,f.z+f.rz*l]};
  const P=passenger({G,D,cam,stops,eye:EYE,len:()=>kit.rig.mine.L,joke:(a,b)=>strict()?b:a,train:()=>name,live:()=>G.mode=='ride'&&!G.paused,feet:()=>G.key,pause:()=>kit.act.pause(true),menu:()=>{location.replace('./#green')},
    point:(k,s,l)=>at(s,l,plat(k).y(s,l)),yaw:s=>{const f=frame(s);return Math.atan2(-f.tx,-f.tz)},stopS,gone:k=>street(stops[k].s)?420:210,
    strip:k=>{const p=plat(k);return{s:stopS(k)-14+(p.shift||0),half:p.half??20,side:stops[k].side,l0:p.l0,l1:p.l1,at:p.at}},spawn:k=>stopS(k)-4.6,people:k=>plat(k).men?.(),free,
    where:(v,k)=>{let s=G.at??stopS(k);for(let i=0;i<4;i++){const f=frame(s);s+=(v.x-f.x)*f.tx+(v.z-f.z)*f.tz}const f=frame(s);return[s,(v.x-f.x)*f.rx+(v.z-f.z)*f.rz]},
    doors:()=>kit.pay.gates().filter(q=>q.g==R.side).map(q=>{const d=(q.a+q.b)/2,o=new Vector3(),n=new Vector3(),k=lim(D.at??P.k,0,stops.length-1);inCar(kit.rig.mine,G.kind,q.g*2.35,0,d,o);inCar(kit.rig.mine,G.kind,q.g*.2,floorAt(G.kind,d)+1.5,d,n);o.y=plat(k).y(D.s-d,q.g*2.35)+EYE;return{q,d,in:n,out:o}}),
    enter:(n,yaw)=>{inCar(kit.rig.mine,G.kind,0,1,n.d,new Vector3(),Q);E.setFromQuaternion(Q,'YXZ');G.walk={k:G.kind,l:n.q.g*.2,d:n.d,h:yaw-E.y-SEAT[G.kind][2],up:1,go:0};G.jump=1},
    rise:()=>walk.start(G.kind,SEAT[G.kind]),canSit:()=>true,seatEye:v=>{const S=CAR[G.kind],[x,d]=SEAT[G.kind],o=kit.rig.mine.parts[0].o;o.updateMatrixWorld();v.set(x,S.high+1.2,d-.02-S.L/2).applyMatrix4(o.matrixWorld)},
    settle:()=>{settle(G.at??G.s);G.jump=1},off:()=>{G.view='cab';G.look=[0,0];G.jump=1;D.auto=false;R.autoDoor=!real.on&&localStorage.getItem('greenline.autodoors')=='1';R.marks()},
    send:(k,quick)=>{const e=stopS(k),far=quick?150:street(stops[k].s)?430:330,s=Math.max(min,k?stopS(k-1)+16:min,e-far);kit.charlie?.end();R.put(s,Math.min(7,D.limit(s)/2.6));D.k=k-1;R.end=0;D.auto=true;R.autoDoor=true;R.marks();clear(s-kit.rig.mine.L-8,e+45);kit.lay();G.view='plat';G.jump=1}});
  const begin=P.begin;P.begin=k=>{G.lean=G.wide=false;G.ln=G.vw=G.win=0;G.spot=null;G.mode='ride';if(typeof k!='number')k=G.s-20<stops[0].s?0:stops.reduce((b,q,i)=>Math.abs(q.s-G.s)<Math.abs(stops[b].s-G.s)?i:b,0);begin(k);label()};const end=P.end;P.end=()=>{end();label()};
  // the pause card: into passenger mode and out of it again
  const b=document.createElement('button');b.id='paxMode';document.querySelector('#pause .row').insertBefore(b,document.getElementById('restart').nextSibling);const label=()=>{b.textContent=P.on?'Drive it yourself':'Ride as a passenger';document.getElementById('resume').textContent=P.on?'Keep riding':'Keep driving'};label();
  const fade=f=>{const e=document.getElementById('fade');e.classList.add('on');setTimeout(()=>{f();e.classList.remove('on')},260)};
  b.onclick=()=>{kit.act.pause(false);fade(()=>{if(P.on){const k=P.aboard?null:P.k;P.end();if(k!=null){R.put(Math.max(min,stops[k].s-60),6);D.auto=false}settle(G.s);G.jump=1}else P.begin()})};
  // ?ride=Coolidge Corner: straight onto that platform
  const want=new URLSearchParams(location.search).get('ride'),low=t=>t.toLowerCase().replace(/[^a-z]/g,'').replace(/^st(?!ation)/,'saint');if(want!=null){const i=stops.findIndex(q=>low(q.name)==low(want));P.begin(i<0?0:i)}
  return P}
