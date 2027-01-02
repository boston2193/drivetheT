import*as T from'three';import{IN}from'../flip.js';import{Buf}from'../beacon/core.js';import{riderNear,CAR as S}from'../beacon/trolley3d.js';import{turnback,wakeUp,THINGS}from'../turnback.js';import{thing,zzz}from'../lostfound.js';import{carLen,floorAt,inCar,walk}from'./payers.js';import{SEAT}from'./cams.js';import{real}from'../realism.js';
// The walk through your own trolley at the last stop (js/turnback.js): who is still on it, and what.
// Seats of each type: [meters behind the nose, meters right of the middle, which way they face, how high the seat's feet are above the floor there]. The back half of the trolley is the front half turned round
const P2=Math.PI/2,SPOT={7:[[4.80,-.985,0],[6.25,.55,0],[9.40,.985,Math.PI],[8.70,-.985,Math.PI]],8:[[4.25,.945,-P2],[4.25,-.945,P2]],9:[[4.15,.945,-P2],[4.15,-.945,P2]],10:[[4.3,.93,-P2,-.045],[5.3,-.93,P2,-.045]]},MID={8:[[1.1,.945,-P2,.18],[1.6,-.945,P2,.18]],9:[[1.1,.945,-P2,.18],[1.6,-.945,P2,.18]]},R=Math.random;
// where each terminal turns you: a loop you drive, or a dead end where you change cabs
const ENDS=/Union Square|Medford/;
const PARTNER={7:1,8:1,9:0,10:0};
export function lastCheck({G,kit,rig,talk,stops,turn}){
  const mine=()=>rig.mine,folk=on=>{for(const m of mine().folk||[])m.visible=on},end=stops[stops.length-1].name,fade=f=>{const e=document.getElementById('fade');e?.classList.add('on');setTimeout(()=>{f();e?.classList.remove('on')},270)};
  const put=(k,d,l,yaw,y,fill)=>{const b=new Buf(),p=inCar(mine(),k,l,y,d,new T.Vector3()),g=new T.Group();fill(b);g.add(new T.Mesh(b.geometry(),kit.tmats.inn));g.position.set(p.flip?-l:l,y,p.flip?p.at-d:d-p.at);g.rotation.y=yaw+(p.flip?Math.PI:0);g.traverse(o=>o.frustumCulled=false);p.o.add(g);return g};
  const seats=k=>{const L=carLen(k),A=SPOT[k].map(q=>q.slice()),far=SPOT[k].map(([d,l,w,y])=>[L-d,-l,w+Math.PI,y]),M=(MID[k]||[]).map(([d,l,w,y])=>[S[k].L+.1+d,l,w,y]);return[A,M,far]};
  const T_=turnback({noun:'trolley',how:()=>ENDS.test(end)?'ends':'loop',name:()=>end,to:()=>IN?'outbound':'inbound',partner:()=>PARTNER[G.kind]?' Your partner in the second car gives a thumbs up.':'',
    push(v){G.key.brisk=v?1.7:0;/* or your own feet would march backward ever after (player, 2 Jan) */G.key.ArrowUp=v>0;G.key.ArrowDown=v<0},say:L=>talk.say(L,true),
    enter(){fade(()=>{folk(false);rig.show('seat');G.walk=walk.start(G.kind,SEAT[G.kind]);G.walk.h=Math.PI-SEAT[G.kind][2];G.look=[0,0]})},
    leave(now){const f=()=>{G.walk=null;G.key.ArrowUp=G.key.ArrowDown=false;G.key.brisk=0;rig.show('cab');if(now)folk(true)};now?f():fade(f)},
    at:()=>G.walk?.d??0,end:()=>carLen(G.kind)-(ENDS.test(end)?G.kind==10?2.35:1.7:3.4),dist:f=>G.walk?Math.abs(G.walk.d-f.d):99,
    finds(){const k=G.kind,Z=seats(k).filter(a=>a.length),out=[],taken=[],spot=a=>{const L=a.filter(q=>!taken.includes(q)),q=L[Math.floor(R()*L.length)];taken.push(q);return q},order=Z.slice().sort(()=>R()-.5);
      const who=q=>{const[d,l,w,y=0]=q,g=put(k,d,l,w,floorAt(k,d)+y,b=>riderNear(b,R,0,0,0,true,0)),z=zzz();z.position.set(.12,1.46,0);g.add(z);g.rotation.z=(R()<.5?-1:1)*.10;const f={d,l,kind:'sleeper',words:wakeUp(),z,gone(){if(!g.parent)return;g.removeFromParent();g.children[0].geometry.dispose();if(f.done&&!f.left){f.left=1;kit.pay?.leave(d,l)}}};out.push(f)};
      const what=q=>{const[d,l,w,y=0]=q,n=THINGS[Math.floor(R()*THINGS.length)],low=n=='cone',g=put(k,d,low?l*.62:l,w,floorAt(k,d)+(low?0:y+.455),b=>thing(n,b));out.push({d,l,kind:'thing',what:n,gone(){if(!g.parent)return;g.removeFromParent();g.children[0].geometry.dispose()}})};
      /* most nights: nobody and nothing */if(R()<(real.on?.10:.16))who(spot(order[0]));if(R()<.25)what(spot(order[2]||order[1]||order[0]));return out.sort((a,b)=>a.d-b.d)},
    go:turn});
  let seen=null,turnT=0;const step=T_.step;T_.step=dt=>{step(dt);/* your eyes go to whatever you have come up to, and back down the aisle afterwards */const f=T_.cur||T_.glance;if(f!=seen){seen=f;turnT=1.1}if(T_.mode=='walk'&&turnT>0&&G.walk){turnT-=dt;const k=1-Math.exp(-dt*5),w=f?Math.sign(f.l)*Math.cos(G.walk.h+SEAT[G.kind][2])*-.8:0;G.look[0]+=(w-G.look[0])*k;G.look[1]+=((f?f.kind=='thing'?-.55:-.28:0)-G.look[1])*k}};return T_}
