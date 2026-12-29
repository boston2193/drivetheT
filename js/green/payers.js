import*as T from'three';import{crowdMesh,personShader,PART}from'../people.js';import{cards,DOWN}from'./charliecard.js';import{patch}from'../light.js';import{CAR}from'../beacon/trolley3d.js';import{PLAN,seatX,EYE}from'./saloon.js';import{CHAIN,reachTen,TEN,GAP}from'./tenspec.js';
// Everything that moves about inside your own trolley: the people who get on at any open door and (sometimes) tap, and you, when you leave your seat.
const lerp=(a,b,t)=>a+(b-a)*t,lim=(v,a,b)=>Math.max(a,Math.min(b,v)),pick=L=>L[Math.floor(Math.random()*L.length)];
// what runs together: 7 and 8 always as a pair, now and then a lonely 8, and the 9s on their own or two at a time. Never a 7 by itself
export const consist=(k=0,r=Math.random)=>{if(k==10)return[10];k||=r()<.58?r()<.5?7:8:9;return k==7?[7,8]:k==8?r()<.12?[8]:[8,7]:r()<.5?[9,9]:[9]};
export const carLen=k=>{const S=CAR[k];return k==10?S.total: 2*S.L+(S.mid?S.mid+.4:.2)};
// the floor under a point d metres behind the nose of the first trolley
export const floorAt=(k,d)=>{if(k==10)return .385;const S=CAR[k],N=PLAN[k],e=Math.min(d,carLen(k)-d);return k==7?N.hi:lerp(N.hi,.38,lim((e-Math.min(N.cut,S.L))/.6,0,1))};
// a place in the trolley (l metres right of the middle, y above the rails, d behind the nose) out in the world, on whichever section it belongs to
const V=new T.Vector3();
export function inCar(t,k,l,y,d,out,q){const n=k==10?CHAIN.length:CAR[k].mid?3:2;let b=null,m=1e9;for(let i=0;i<n;i++){const p=t.parts[i],e=Math.abs(d-p.at)-p.len/2;if(e<m){m=e;b=p}}b.o.updateMatrixWorld();out.set(b.flip?-l:l,y,b.flip?b.at-d:d-b.at).applyMatrix4(b.o.matrixWorld);if(q){b.o.getWorldQuaternion(q);if(b.flip)q.multiply(TURN)}return b}
const GLOW=[2.6,2.5,2.28];
const TURN=new T.Quaternion().setFromAxisAngle(new T.Vector3(0,1,0),Math.PI);
// how far you can step to side g at d: into the doorways, otherwise the aisle
const reach=(k,g,d)=>{if(k==10)return reachTen(g,d);if(g<0&&d<PLAN[k].dp+.45||g>0&&d>carLen(k)-PLAN[k].dp-.45)return 0;const S=CAR[k],L=carLen(k),far=d>L/2,e=far?L-d:d,R=S.Rd||S.Ld,D=(g>0)!=far?R:S.Ld,i=(D||[]).findIndex(q=>e>q.a+.12&&e<q.b-.12);return i<0?.30:k==7||D==R&&i==0?.58:.88};
export const walk={start:(k,s)=>({k,l:s[0],d:s[1]+.25,h:0,up:0,go:0}),
  step(w,dt,key,yaw){const f=(key.ArrowUp?1:0)-(key.ArrowDown?1:0),t=(key.ArrowLeft?1:0)-(key.ArrowRight?1:0),L=carLen(w.k),S=CAR[w.k],q=(S.Rd||S.Ld)[0],a0=(q.a+q.b)/2-.1;w.up=Math.min(1,w.up+dt*1.6);w.h+=t*dt*1.9;
    // first out of the seat and into the aisle
    if(w.up<1){w.l=lerp(w.l,0,1-Math.exp(-dt*5));return}if(!f)return;const v=f*1.55*dt,l=w.l-Math.sin(yaw+w.h)*v,d=lim(w.d-Math.cos(yaw+w.h)*v,a0,L-(w.k==10?2.35:1.7)),ok=(x,z)=>Math.abs(x)<=Math.max(reach(w.k,Math.sign(x),z),Math.abs(x)<Math.abs(w.l)?9:0),x0=w.l,z0=w.d;
    if(ok(l,d)){w.l=l;w.d=d}else if(ok(w.l,d)){w.d=d}else if(ok(l,w.d))w.l=l;else w.l*=Math.exp(-dt*4);w.go+=Math.hypot(w.l-x0,w.d-z0)}};

const PAID=['Paid. In full. You may frame this moment.','I actually paid. Tell someone.','Tapped on the first try. I have been training for this.','Tap. Beep. Look at me, funding the system.','That is $2.40 toward the Type 10s. You are welcome.'];
const NOT=['The machine is broken, right? Great. Great.','I will get you next time.','I have a pass. It is at home. In spirit it is here.','My card says no. My heart says yes.','I paid in 2019. Does that still count?','Is it free today? It feels free today.'];
const SLOW=['Hang on, that was my gym card.','Does it take a library card?','Is this the B?'];
export function payers({scene,rig,run,snd,talk,lamps,world,G,cab}){
  const N=7,m=crowdMesh(N,patch(new T.MeshStandardMaterial({roughness:.82}),null,personShader),41),P=[],e=new T.Vector3(),q=new T.Quaternion(),q2=new T.Quaternion(),Y=new T.Vector3(0,1,0),mt=new T.Matrix4(),one=new T.Vector3(),o=[];m.visible=false;m.castShadow=false;scene.add(m);
  // everybody taps a CharlieCard: the right arm comes up in front with the card in it, whatever that hand was doing before
  const card=cards(N),worn=new Float32Array(N*2).fill(-1),aB=m.geometry.attributes.aB,busyArm=['armR','phone','tote','shoot','camera','selfie'].reduce((s,k)=>s|1<<PART[k],0),up=1<<PART.pole-16;card.name='card';card.visible=false;scene.add(card);
  const arm=(i,on)=>{if(on){if(worn[i*2]<0){worn[i*2]=m.at.aA.getZ(i);worn[i*2+1]=aB.getW(i);const two=worn[i*2]>>PART.shoot&1;m.at.aA.setZ(i,worn[i*2]&~busyArm|(two?1<<PART.armL:0));aB.setW(i,worn[i*2+1]|up);aB.setZ(i,DOWN);aB.needsUpdate=true}}else if(worn[i*2]>=0){m.at.aA.setZ(i,worn[i*2]);aB.setW(i,worn[i*2+1]);aB.setZ(i,0);aB.needsUpdate=true;worn[i*2]=-1}};let live=0,said=0;
  const R=Math.random;
  // every way in on the platform's side of your trolley: beside the operator, and the wide doors in both halves. g = which side, a..b along the trolley, w = which button opens it
  const gates=()=>[1,-1].flatMap(g=>g==run.side||run.on(g).w.c||run.on(g).w.f||run.on(g).k.c>0||run.on(g).k.f>0?ways(g):[]),ways=g=>{const k=G.kind,S=CAR[k],L=carLen(k),A=[];const q=S.Rd[0];if(k==10){let d=0;for(const n of CHAIN){const p=TEN[n=='z'?'a':n];if(n=='a')A.push({g,a:q.a,b:q.b,w:'f'});if(n=='s')A.push({g,a:d+p.D[0].a,b:d+p.D[0].b,w:'c'});d+=p.L+GAP}return A}A.push(g>0?{g,a:q.a,b:q.b,w:'f'}:{g,a:L-q.b,b:L-q.a,w:'f',far:1});const c=S.Rd[1];A.push({g,a:c.a,b:c.b,w:'c'},{g,a:L-c.b,b:L-c.a,w:'c',far:1});return A},shutG=q=>!run.on(q.g).w[q.w]&&run.on(q.g).k[q.w]<.6;
  // where to stand, and which way to face, for the card in the right hand to land on what it is tapped on: the farebox beside the operator, or the reader on the post behind the door
  const spot=q=>{const k=G.kind,L=carLen(k),f=q.far?-1:1,g=q.g*f,b=q.far?L-q.a:q.b,to=(l,d,y)=>{const s=Math.sin(y),c=Math.cos(y);return[f*(l+.35*s-.2*c),q.far?L-(d+.35*c+.2*s):d+.35*c+.2*s,y+(q.far?Math.PI:0)]};
    return k==10?to(g*.97,b+.11,-g*Math.PI/2):q.w=='f'?to(.49,1.17,.64):to(g*(k==7?.60:.79),b+(k==7?.03:.08),Math.PI+(g>0?.9:-.6))};
  // the walk: along the platform, in, a tap on the reader by the door, then along the aisle and out of your life
  const way=(q,i,y0)=>{const k=G.kind,g=q.g,d=(q.a+q.b)/2,H=floorAt(k,d),z=q.far?-1:1,tap=spot(q),W=q.w=='f'?z:R()<.5?1:-1,L=carLen(k),e=lim(d+W*(2.4+R()*2),3.3,L-3.3);return[[g*2.35,d+(i%2?-1:1)*(2.2+i*.8),y0],[g*2.2,d+(i%2?-.25:.25),y0],[g*1.62,d,y0],[g*1.12,d,lerp(y0,H,.5)],[tap[0],tap[1],H,tap[2]],[g*.16,q.w=='f'?q.far?q.a-.35:q.b+.35:d+W*.7],[0,lerp(d,e,.7)],[0,e]]};
  /* the last stop: nobody gets on, everybody still aboard gets off */
  const inDoor=p=>p.off?p.at>=1&&p.at<4:p.at<5&&p.at>=1,off=(all,which)=>{const y0=world.under(G.s)<.5?.30:.18,k=G.kind,L=carLen(k);if(!which){P.length=0;said=0;worn.fill(-1);m.dress()}const n=Math.min(N-P.length,which?3:4+Math.floor(R()*4));
    for(let i=0;i<n;i++){const q=all[i%all.length],g=q.g,d=(q.a+q.b)/2,H=floorAt(k,d),e=lim(d+(i%2?-1:1)*(1.8+R()*2.4),3.3,L-3.3),t=(R()<.5?-1:1)*(7+R()*9);let s=0;while(P.some(z=>z.n==s))s++;P.push({n:s,w:[[0,e,floorAt(k,e)],[g*.16,lerp(d,e,.25),H],[g*1.02,d,H],[g*1.62,d,y0],[g*2.3,d+Math.sign(t)*.7,y0],[g*(2.4+R()*.5),d+t,y0]],q,off:1,s0:G.s,done:true,free:true,at:0,f:0,ph:R()*6,h:.94+R()*.12,yaw:0,wait:0,t:Math.floor(i/all.length)*1.1+R()*.7})}return n};
  return{P,gates,get busy(){return P.some(inDoor)},waits(w,g){return P.some(p=>inDoor(p)&&(w=='b'||p.q.w==w)&&(!g||p.q.g==g))},
    // one stop's worth: sometimes nobody, usually one or two, now and then a queue
    open(which,g){const all=gates().filter(q=>!shutG(q)&&(!which||q.w==which)&&(!g||q.g==g));if(!all.length)return 0;if(run.last)return off(all,which);if(R()>.82)return 0;const gated=world.under(G.s)<.5,y0=gated?.30:.18;/* under() is 1 outdoors. Under ground they paid at the faregates (user): they just walk on */if(!which){P.length=0;said=0;worn.fill(-1);m.dress()}const n=Math.min(N-P.length,which?2:1+Math.floor(R()*5));
      for(let i=0;i<n;i++){const k=R(),q=all[i%all.length];let s=0;while(P.some(z=>z.n==s))s++;/* the same body from the first step to the last */P.push({n:s,w:way(q,i,y0),q,done:gated,free:gated,at:0,f:0,ph:R()*6,h:.94+R()*.12,yaw:0,wait:0,pays:k<.72,slow:k>.67&&k<.72||k>.96,t:Math.floor(i/all.length)*.8+R()*.6})}return n},
    clear(){P.length=0},
    step(dt){live=P.length;if(!live){m.visible=card.visible=false;return}
      for(let i=P.length-1;i>=0;i--){const p=P[i];if((p.t-=dt)>0)continue;p.move=0;if(p.off&&Math.abs(G.s-p.s0)>30){P.splice(i,1);continue}
        if((p.off?p.at<2:p.at<3)&&shutG(p.q)){P.splice(i,1);continue}// too late
        // one at a time at each reader
        const ahead=P.some((z,j)=>j!=i&&z.q.a==p.q.a&&z.w[1]&&(z.at>p.at||z.at==p.at&&j<i)&&!p.off&&z.at<5&&p.at>=1&&p.at<3&&p.at>=z.at-3);
        if(p.at==4&&p.f==0&&!p.done){p.wait+=dt;const T0=p.slow?1.1:.35;if(p.slow&&!p.asked&&p.wait>.2){p.asked=1;if(!said){said=1;talk.say(pick(SLOW))}}if(p.wait>T0){p.done=1;if(p.pays){run.fares++;cab()?.fares?.(run.fares);p.q.w=='f'&&G.kind!=10?snd.fare(true):snd.tap(p.w[4][1])}else snd.fare(false);if(R()<.42&&said<2){said=2;talk.say(pick(p.pays?PAID:NOT))}}continue}
        if(ahead&&p.at>=1)continue;const a=p.w[p.at],b=p.w[p.at+1];if(!b){P.splice(i,1);continue}const L=Math.hypot(b[0]-a[0],b[1]-a[1]);p.f+=2.1*dt/Math.max(.05,L);p.move=1;p.ph+=dt*10.5;p.yaw=Math.atan2(-(b[0]-a[0]),-(b[1]-a[1]));if(p.f>=1){p.f=0;p.at++;if(p.at>=p.w.length-1)P.splice(i,1)}}
      const k=G.kind,k0=k,ride=G.mode=='ride'&&!G.off;m.visible=card.visible=ride&&P.length>0;if(!m.visible)return;
      for(let i=0;i<N;i++){const p=P.find(z=>z.n==i);if(!p||p.t>0){card.put(i);m.setMatrixAt(i,mt.makeTranslation(0,-500,0));continue}const a=p.w[p.at],b=p.w[p.at+1]||a,l=lerp(a[0],b[0],p.f),d=lerp(a[1],b[1],p.f)+(p.off&&p.at>=2?G.s-p.s0:0)/* on the platform they stay where they are when it pulls out */,y=p.off||p.at<4?lerp(a[2],b[2],p.f):floorAt(k,d),pay=p.at==4&&!p.done;if(rig.inside){/* the cab you see from the seat hangs on your eyes, not on the trolley outside */const c=Math.cos(rig.yaw),n=Math.sin(rig.yaw),x=l+seatX(k),z=d-1.15;e.set(rig.eye.x+c*x+n*z,rig.eye.y+y-EYE,rig.eye.z-n*x+c*z);q.setFromAxisAngle(Y,rig.yaw)}else inCar(rig.mine,k,l,y,d,e,q);q.multiply(q2.setFromAxisAngle(Y,pay?p.w[4][3]:p.yaw));m.setMatrixAt(i,mt.compose(e,q,one.setScalar(p.h)));
        lamps.at(e.x,e.y+1.3,e.z,o);let u=world.under(G.s);/* past the doors the trolley's own lamps take over: without them everyone paying was a black shape at night and under ground (user) */{const w=lim((1.75-Math.abs(l))/.65,0,1);if(w){const n=1-w*.45,k=w*(d<2||d>carLen(k0)-2?.85:1);o[0]=o[0]*n+GLOW[0]*k;o[1]=o[1]*n+GLOW[1]*k;o[2]=o[2]*n+GLOW[2]*k;o[3]*=1-w*.7;o[4]=lerp(o[4],.52,w);o[5]*=1-w*.7;u*=1-.4*w}}m.at.aL.setXYZ(i,o[0],o[1],o[2]);m.at.aD.setXYZW(i,o[3],o[4],o[5],u);{const tap=!p.free&&(p.at==3&&p.f>.25||p.at==4&&(!p.done||p.f<.35));arm(i,tap);tap?card.put(i,mt,o,u):card.put(i)}m.at.aA.setXY(i,p.move?Math.sin(p.ph)*.42:0,p.move?Math.abs(Math.cos(p.ph))*.02:0)}
      card.done();m.instanceMatrix.needsUpdate=true;for(const k in m.at)m.at[k].needsUpdate=true}}}
