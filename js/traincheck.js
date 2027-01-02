import*as T from'three';import{turnback,wakeUp,THINGS}from'./turnback.js';import{thing,zzz}from'./lostfound.js';import{Builder}from'./geo.js';import{crowdMesh,retire}from'./people.js';import{real}from'./realism.js';
// The last stop on the Red, Orange and Blue Lines (js/turnback.js): one press, and you walk your own train from end to end, car by car, to the cab at the other end.
// o: G, D, cars() -> the cars, L = how long one is, yaw = which way the passenger view looks by itself, say, name = the last stop, to = which way back, finish = the end of the ride as it always was
const R=Math.random,SPEED=3.1;
export function trainCheck(o){const{G}=o,z0=-o.L*.16,z1=o.L*.34,LEN=z1-z0,stop=()=>car==o.cars().length-1?o.L*.20:z1;let car=0,z=z0,go=0,cut=0,away=[],was=null;const fade=f=>{const e=document.getElementById('fade');e?.classList.add('on');setTimeout(()=>{f();e?.classList.remove('on')},270)};
  const folk=()=>{const c=o.cars()[car];c?.traverse(m=>{if(m.isInstancedMesh&&m.userData.riders){m.visible=false;away.includes(m)||away.push(m)}})},place=()=>{G.view='seat';G.car=car;G.walk={l:0,z,h:Math.PI-o.yaw,up:1,go}};
  // somebody on one of the seats of a car, and the letters over them
  const seats=c=>{let best=null;c.traverse(m=>{if(m.isInstancedMesh&&m.userData.riders=='sit')best=m});if(!best)return[];/* the cars are the same body stretched to fit each line, so a seat is measured in its own frame and looked for in the car's */c.updateWorldMatrix(true,true);const a=new T.Matrix4(),p=new T.Vector3(),L=[],to=c.matrixWorld.clone().invert().multiply(best.parent.matrixWorld);for(let i=0;i<best.count;i++){best.getMatrixAt(i,a);p.setFromMatrixPosition(a);if(p.y<-50)continue;const at=p.clone().applyMatrix4(to);if(at.z>z0+1.6&&at.z<o.L*.2-.4)L.push({m:best,own:p.clone(),x:at.x,z:at.z,a:a.clone()})}return L};
  const T_=turnback({noun:'train',how:()=>'ends',name:()=>o.name,to:()=>o.to,push(v){go=v},say:([a,b])=>o.say('“'+a+'”  “'+b+'”'),
    enter(){fade(()=>{was=[G.view,G.car];car=0;z=z0;G.look=[0,0];place();folk()})},
    leave(){fade(()=>{for(const m of away)m.visible=true;away=[];G.walk=null;[G.view,G.car]=was||['cab'];G.view='cab'})},
    at:()=>(car*LEN+z-z0),end:()=>o.cars().length*LEN-(z1-o.L*.20),dist:f=>f.car==car?Math.abs(f.z-z):99,
    finds(){const N=o.cars().length,out=[],some=()=>{for(let n=0;n<8;n++){const c=1+Math.floor(R()*(N-1)),L=seats(o.cars()[c]);if(L.length)return{c,...L[Math.floor(R()*L.length)]}}};
      const q=T_.sure||R()<(real.on?.10:.16)?some():null;if(q){/* a rider of their own, on a seat somebody had */const m=crowdMesh(1,q.m.material,Math.floor(R()*9e6),true,1),s=zzz();m.setMatrixAt(0,q.a);m.castShadow=false;s.position.set(q.own.x*.86,q.own.y+1.5,q.own.z);q.m.parent.add(m,s);
        out.push({car:q.c,z:q.z,l:q.x,kind:'sleeper',words:wakeUp(),gone(){if(!m.parent)return;s.removeFromParent();m.removeFromParent();retire(m)}})}
      const t=T_.sure||R()<.25?some():null;if(t&&t.c!=q?.c){const what=THINGS[Math.floor(R()*THINGS.length)],b=new Builder();thing(what,b);const g=b.mesh(new T.MeshBasicMaterial({vertexColors:true,color:0xbdbdb8}));const low=what=='cone';g.position.set(t.own.x*(low?.55:.98),low?1.16:1.63,t.own.z);g.rotation.y=t.own.x>0?-Math.PI/2:Math.PI/2;g.frustumCulled=false;t.m.parent.add(g);out.push({car:t.c,z:t.z,l:t.x,kind:'thing',what,gone(){if(g.parent){g.removeFromParent();g.geometry.dispose()}}})}
      return out},
    go(){o.turn()}});
  const step=T_.step,stay=T_.stay;let look=0;
  T_.stay=()=>{stay();T_.reset();o.finish()};T_.over=false;
  T_.step=dt=>{if(!T_.mode||G.mode!='run')return;if(T_.mode=='walk'&&was&&G.walk){if(cut>0){cut-=dt}else if(go>0){z+=SPEED*dt;if(z>=z1&&car<o.cars().length-1){cut=.35;fade(()=>{car++;z=z0;place();folk()});z=z1}else z=Math.min(z,stop())}
      const f=T_.cur||T_.glance,w=f?Math.sign(f.l)*.85:0;look+=(w-look)*(1-Math.exp(-dt*5));G.look=[look,f?f.kind=='thing'?-.42:-.16:0];G.view='seat';const g=G.walk.go+(cut<=0&&go>0?SPEED*dt*.55:0);place();G.walk.go=g;folk()}
    step(dt)};
  // the doors have opened at the last stop
  T_.arrive=()=>{if(T_.mode)return;was=null;look=0;T_.ask()};return T_}
