import*as T from'three';import{crowdMesh,personShader}from'../people.js';import{patch}from'../light.js';import{CAR}from'../beacon/trolley3d.js';import{PLAN,seatX,EYE}from'./saloon.js';import{CHAIN,reachTen}from'./tenspec.js';
// Everything that moves about inside your own trolley: the people who get on at the front and (sometimes) pay, and you, when you leave your seat.
const lerp=(a,b,t)=>a+(b-a)*t,lim=(v,a,b)=>Math.max(a,Math.min(b,v)),pick=L=>L[Math.floor(Math.random()*L.length)];
// what runs together: 7 and 8 always as a pair, now and then a lonely 8, and the 9s on their own or two at a time. Never a 7 by itself
export const consist=(k=0,r=Math.random)=>{if(k==10)return[10];k||=r()<.58?r()<.5?7:8:9;return k==7?[7,8]:k==8?r()<.12?[8]:[8,7]:r()<.5?[9,9]:[9]};
export const carLen=k=>{const S=CAR[k];return k==10?S.total: 2*S.L+(S.mid?S.mid+.4:.2)};
// the floor under a point d metres behind the nose of the first trolley
export const floorAt=(k,d)=>{if(k==10)return .385;const S=CAR[k],N=PLAN[k],e=Math.min(d,carLen(k)-d);return k==7?N.hi:lerp(N.hi,.38,lim((e-Math.min(N.cut,S.L))/.6,0,1))};
// a place in the trolley (l metres right of the middle, y above the rails, d behind the nose) out in the world, on whichever section it belongs to
const V=new T.Vector3();
export function inCar(t,k,l,y,d,out,q){const n=k==10?CHAIN.length:CAR[k].mid?3:2;let b=null,m=1e9;for(let i=0;i<n;i++){const p=t.parts[i],e=Math.abs(d-p.at)-p.len/2;if(e<m){m=e;b=p}}b.o.updateMatrixWorld();out.set(b.flip?-l:l,y,b.flip?b.at-d:d-b.at).applyMatrix4(b.o.matrixWorld);if(q){b.o.getWorldQuaternion(q);if(b.flip)q.multiply(TURN)}return b}
const TURN=new T.Quaternion().setFromAxisAngle(new T.Vector3(0,1,0),Math.PI);
// how far you can step to side g at d: into the doorways, otherwise the aisle
const reach=(k,g,d)=>{if(k==10)return reachTen(g,d);const S=CAR[k],L=carLen(k),far=d>L/2,e=far?L-d:d,R=S.Rd||S.Ld,D=(g>0)!=far?R:S.Ld,i=(D||[]).findIndex(q=>e>q.a+.12&&e<q.b-.12);return i<0?.30:k==7||D==R&&i==0?.58:.88};
export const walk={start:(k,s)=>({k,l:s[0],d:s[1]+.25,h:0,up:0,go:0}),
  step(w,dt,key,yaw){const f=(key.ArrowUp?1:0)-(key.ArrowDown?1:0),t=(key.ArrowLeft?1:0)-(key.ArrowRight?1:0),L=carLen(w.k),S=CAR[w.k],q=(S.Rd||S.Ld)[0],a0=(q.a+q.b)/2-.1;w.up=Math.min(1,w.up+dt*1.6);w.h+=t*dt*1.9;
    // first out of the seat and into the aisle
    if(w.up<1){w.l=lerp(w.l,0,1-Math.exp(-dt*5));return}if(!f)return;const v=f*1.55*dt,l=w.l-Math.sin(yaw+w.h)*v,d=lim(w.d-Math.cos(yaw+w.h)*v,a0,L-(w.k==10?2.35:1.7)),ok=(x,z)=>Math.abs(x)<=Math.max(reach(w.k,Math.sign(x),z),Math.abs(x)<Math.abs(w.l)?9:0),x0=w.l,z0=w.d;
    if(ok(l,d)){w.l=l;w.d=d}else if(ok(w.l,d)){w.d=d}else if(ok(l,w.d))w.l=l;else w.l*=Math.exp(-dt*4);w.go+=Math.hypot(w.l-x0,w.d-z0)}};

const PAID=['Paid. In full. You may frame this moment.','I actually paid. Tell someone.','Exact change! I have been training for this.','Tap. Beep. Look at me, funding the system.','That is $2.40 toward the Type 10s. You are welcome.'];
const NOT=['The machine is broken, right? Great. Great.','I will get you next time.','I have a pass. It is at home. In spirit it is here.','My card says no. My heart says yes.','I paid in 2019. Does that still count?','Is it free today? It feels free today.'];
const SLOW=['Hang on, I have it in pennies somewhere.','Does it take a twenty?','Is this the B?'];
export function payers({scene,rig,run,snd,talk,lamps,world,G,cab}){
  const N=4,m=crowdMesh(N,patch(new T.MeshStandardMaterial({roughness:.82}),null,personShader),41),P=[],e=new T.Vector3(),q=new T.Quaternion(),q2=new T.Quaternion(),Y=new T.Vector3(0,1,0),mt=new T.Matrix4(),one=new T.Vector3(),o=[];m.visible=false;m.castShadow=false;scene.add(m);let live=0,said=0;
  const R=Math.random,mid=()=>{const D=(CAR[G.kind].Rd||CAR[G.kind].Ld)[0];return(D.a+D.b)/2};
  // the walk: along the platform, up the steps, stop at the farebox, then down the aisle and out of your life
  const way=(i,y0)=>{const d=mid(),H=PLAN[G.kind].hi;return[[2.35,d+4.2+i*1.1,y0],[2.2,d+.25,y0],[1.62,d,y0],[1.12,d,lerp(.38,H,.35)],[.70,d-.02,H],[.12,d+.55,H],[.0,d+3.2],[.0,d+7.5]]};
  return{P,get busy(){return P.some(p=>p.at<5&&p.at>=1)},
    // one stop's worth: sometimes nobody, usually one or two, now and then a queue
    open(force){if(!force&&R()>.72)return 0;const y0=world.under(G.s)>.5?.18:.30,n=force||(R()<.62?1:R()<.85?2:3);P.length=0;said=0;m.dress();for(let i=0;i<n;i++){const k=R();P.push({w:way(i,y0),at:0,f:0,ph:R()*6,h:.94+R()*.12,yaw:0,wait:0,pays:k<.62,slow:k>.57&&k<.62||k>.96,t:i*.7+R()*.3})}return n},
    clear(){P.length=0},
    step(dt){live=P.length;if(!live){m.visible=false;return}const shutF=!run.w.f&&run.k.f<.6;
      for(let i=P.length-1;i>=0;i--){const p=P[i];if((p.t-=dt)>0)continue;p.move=0;
        if(shutF&&p.at<3){P.splice(i,1);continue}// too late
        // one at a time at the farebox
        const ahead=P.some((z,j)=>j!=i&&z.w[1]&&(z.at>p.at||z.at==p.at&&j<i)&&z.at<5&&p.at>=1&&p.at<3&&p.at>=z.at-3);
        if(p.at==4&&p.f==0&&!p.done){p.wait+=dt;const T0=p.slow?1.1:.35;if(p.slow&&!p.asked&&p.wait>.2){p.asked=1;if(!said){said=1;talk.say(pick(SLOW))}}if(p.wait>T0){p.done=1;if(p.pays){run.fares++;cab()?.fares?.(run.fares);snd.fare(true)}else snd.fare(false);if(R()<.42&&said<2){said=2;talk.say(pick(p.pays?PAID:NOT))}}continue}
        if(ahead&&p.at>=1)continue;const a=p.w[p.at],b=p.w[p.at+1];if(!b){P.splice(i,1);continue}const L=Math.hypot(b[0]-a[0],b[1]-a[1]);p.f+=2.1*dt/Math.max(.05,L);p.move=1;p.ph+=dt*10.5;p.yaw=Math.atan2(-(b[0]-a[0]),-(b[1]-a[1]));if(p.f>=1){p.f=0;p.at++;if(p.at>=p.w.length-1)P.splice(i,1)}}
      const k=G.kind,ride=G.mode=='ride'&&!G.off;m.visible=ride&&P.length>0;if(!m.visible)return;
      for(let i=0;i<N;i++){const p=P[i];if(!p||p.t>0){m.setMatrixAt(i,mt.makeTranslation(0,-500,0));continue}const a=p.w[p.at],b=p.w[p.at+1]||a,l=lerp(a[0],b[0],p.f),d=lerp(a[1],b[1],p.f),y=p.at>=5?floorAt(k,d):lerp(a[2],b[2],p.f),pay=p.at==4&&!p.done;if(rig.inside){/* the cab you see from the seat hangs on your eyes, not on the trolley outside */const c=Math.cos(rig.yaw),n=Math.sin(rig.yaw),x=l+seatX(k),z=d-1.15;e.set(rig.eye.x+c*x+n*z,rig.eye.y+y-EYE,rig.eye.z-n*x+c*z);q.setFromAxisAngle(Y,rig.yaw)}else inCar(rig.mine,k,l,y,d,e,q);q.multiply(q2.setFromAxisAngle(Y,pay?.35:p.yaw));m.setMatrixAt(i,mt.compose(e,q,one.setScalar(p.h)));
        lamps.at(e.x,e.y+1.3,e.z,o);m.at.aL.setXYZ(i,o[0],o[1],o[2]);const u=world.under(G.s);m.at.aD.setXYZW(i,o[3],o[4],o[5],u);m.at.aA.setXY(i,p.move?Math.sin(p.ph)*.42:0,p.move?Math.abs(Math.cos(p.ph))*.02:0)}
      m.instanceMatrix.needsUpdate=true;for(const k in m.at)m.at[k].needsUpdate=true}}}
