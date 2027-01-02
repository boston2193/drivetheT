import{E as EL,B as BC}from'./way.js';import * as T from 'three';import{clamp,Buf}from './core.js';import{M}from '../geo.js';import{cv,ctex}from '../train.js';import{strict}from '../realism.js';import{luck}from '../stuck.js';
// The crossings of Beacon Street without a traffic light (user, and OpenStreetMap agrees): STOP signs for the cars and nothing at all for the trolleys.
// At two of them a car now and then rolls out, stops on the tracks to wait for a hole in the traffic, and has to be honked at.
const PLACES=BC?['Linden Street','Strathmore Road']:['Westbourne Terrace','Winthrop Road'];// right before Washington Square, and the one up toward Tappan Street
const mouthOf=(R,q)=>R.d.mouths.filter(m=>m[2]>=8&&Math.abs(m[0]-q[0])<14);
export function stopSigns({R,St}){
  const[c,x]=cv(256,256),oct=r=>{x.beginPath();for(let i=0;i<8;i++){const a=Math.PI/8+i*Math.PI/4;x.lineTo(128+Math.cos(a)*r,128+Math.sin(a)*r)}x.closePath();x.fill()};
  x.fillStyle='#8d1a1c';x.fillRect(0,0,256,256);x.fillStyle='#f1efe8';oct(128);x.fillStyle='#b3191d';oct(119);x.fillStyle='#f4f2ec';x.textAlign='center';x.textBaseline='middle';x.font='700 84px "Arial Narrow",Arial,Helvetica,sans-serif';x.fillText('STOP',128,133,196);
  const face=new Buf(),post=new Buf(),G=[.30,.31,.32],group=new T.Group();
  const put=(s,w,g,h=2.15)=>{const f=R.frame(s),y=St.surf(s,w),p=R.at(s,w,y-.1),yaw=Math.atan2(g*f.rx,g*f.rz),nx=Math.sin(yaw),nz=Math.cos(yaw),Y=y+h+.38;post.bar(p,[p[0],Y+.40,p[2]],.03,G,6);
    face.add(new T.CircleGeometry(.38,8,Math.PI/8),M(p[0]+nx*.045,Y,p[2]+nz*.045,yaw),[1,1,1]);post.add(new T.CircleGeometry(.38,8,Math.PI/8),M(p[0]+nx*.036,Y,p[2]+nz*.036,yaw+Math.PI),G)};
  for(const q of R.gaps){if(!q[3])continue;
    // where the side street comes out, on the driver's right
    for(const m of mouthOf(R,q)){const g=m[1],s=m[0]+g*(m[2]/2+1.0);put(s,g*(St.O(g,s)+1.1),g)}
    // and once more in the middle, right before the tracks
    if(!EL)for(const g of[1,-1]){const s=q[0]+g*(q[1]/2+.7),i=St.I(g,s),w=g>0?Math.max(2.5,i-.6):Math.max(5.5,i-.6);put(s,g*w,g)}}
  const mat=new T.MeshStandardMaterial({map:ctex(c),roughness:.45,emissive:0xffffff,emissiveIntensity:.04}),metal=new T.MeshStandardMaterial({vertexColors:true,roughness:.5,metalness:.4,side:T.DoubleSide});
  if(face.m)group.add(face.mesh(mat,false,true),post.mesh(metal,true,true));return group}

const E=new T.Euler(),Q=new T.Matrix4(),/* what each kind of driver is doing there, what they do when you honk, and how they leave. Nobody is the same twice in a row */KIND=[
  {told:'A car on the tracks. It has not noticed that it is on the tracks',wait:['The driver waved. They think you were saying hello','The driver is looking for whoever you are honking at'],go:['The driver has found the gas pedal','The driver has looked left. And there you were']},
  {told:'A car on the tracks, with its hazard lights on. In Boston that makes it a parking spot',wait:['The hazards are still blinking. That is the answer','They held up one finger. They mean a minute, we think'],go:['Delivered. Whatever it was, it is cold','The parking spot is a track again'],need:2},
  {told:'A car on the tracks, halfway through a three-point turn. They are on point two',wait:['Point two has been extended','Forward a bit. Back a bit. The same bit'],go:['Point three. Applause is optional'],need:2},
  {told:'A rental car on the tracks. It is following its navigation to the letter',wait:['The navigation says to make a U-turn when possible. It was not possible','The driver is asking the phone. The phone is thinking'],go:['Recalculating. In your favor, for once']},
  {told:'A car ran out of road before it ran out of yellow. It is now yours',wait:['The car in front of it will not move either. It is a team effort','They are looking straight ahead, as if that made them invisible'],go:['A gap has opened. So has a window, and an opinion'],back:1},
  {told:'A moving van on the tracks. Well, a van',wait:['Somebody is getting out to measure something','The mattress on the roof has seen you. The driver has not'],go:['The van lives up to its name'],need:3},
  {told:'A car on the tracks. The driver is on the phone with somebody more important than you',wait:['They are wrapping up. They have been wrapping up for a while','They honked back. It is a conversation now'],go:['"Anyway, I have to go, there is a train." There was'],back:1}],WAIT=['The driver waved. They think you were saying hello','The driver is looking for the traffic light. There is no traffic light','The driver is mouthing something. It does not look like "sorry"'],GO=['The driver has found the gas pedal','And they are off. No apology','The tracks are clear. The driver will tell this story wrong at dinner'];
// at a crossing with lights it is somebody who wanted to turn left or go back the way they came, and did not fit
const WAIT2=['The light changed. So did their mind','The driver is waiting for a gap in the traffic. They brought no food','The driver waved. They think you were saying hello','Their navigation said "make a U-turn when possible"','The driver is mouthing something. It does not look like "sorry"'];
const NEAR=42/* metres */,USED=new WeakMap,pick=a=>{/* nothing is said twice until everything has been said once */let u=USED.get(a);if(!u?.length){const last=u?.last;u=a.slice().sort(()=>Math.random()-.5);if(u.length>1&&u[u.length-1]===last)u.reverse();USED.set(a,u)}const x=u.pop();u.last=x;return x};
export class Stray{
  // cars: the Traffic of the street; force: always, for testing
  constructor(R,St,cars,force,last=1e9,often=.1){this.often=often;this.R=R;this.St=St;this.cars=cars;this.force=force;this.last=null;this.seen=0;this.dr=1;/* -1: driving toward downtown */
    this.at=R.gaps.map((q,i)=>({q,i})).filter(o=>PLACES.includes(o.q[2])).map((o,n)=>{const m=mouthOf(R,o.q)[0];if(!m)return null;const g=m[1],c=o.q[0],sg=m[0]+g*1.9,O=St.O(g,sg),far=-g,lane=St.I(far,c)+1.95,mid=g>0?-.2:-1.0,P=[[sg,g*(O+24)],[sg,g*(O+3.6)],[c+g*.9,g*(St.I(g,c)+1)],[c+g*.7,mid]];
      // out of the side street, over the near road and onto the tracks, then left into the far road
      const a=P[3],b=[c+g*.2,far*lane],e=[c+far*12,far*lane];for(let k=1;k<=12;k++){const t=k/12,u=1-t;P.push([u*u*a[0]+2*u*t*b[0]+t*t*e[0],u*u*a[1]+2*u*t*b[1]+t*t*e[1]])}
      const pt=[],len=[0];for(let k=0;k<P.length-1;k++){const n=Math.max(1,Math.ceil(Math.hypot(P[k+1][0]-P[k][0],P[k+1][1]-P[k][1])/.5));for(let j=0;j<n;j++)pt.push([P[k][0]+(P[k+1][0]-P[k][0])*j/n,P[k][1]+(P[k+1][1]-P[k][1])*j/n])}pt.push(P[P.length-1]);
      const line=q=>{let k=0;for(let i=1;i<pt.length;i++)if(Math.hypot(pt[i][0]-q[0],pt[i][1]-q[1])<Math.hypot(pt[k][0]-q[0],pt[k][1]-q[1]))k=i;return k};const stopK=line(P[1]),railK=line(P[3]);
      for(let i=1;i<pt.length;i++)len.push(len[i-1]+Math.hypot(pt[i][0]-pt[i-1][0],pt[i][1]-pt[i-1][1]));
      const car=Object.assign(cars.spare[n],{c:n?[.80,.80,.79]:[.26,.02,.02]});
      return{...o,g,far,pt,len,L:len[len.length-1],stop:len[stopK],rail:len[railK],car,state:'idle',q0:0,out:e[0]}}).filter(Boolean);
    for(const[i,q]of R.gaps.entries())if(!q[3]&&q[1]>=11&&q[1]<=40&&q[0]>430&&q[0]<last&&!R.street(q[0]))this.at.push({q,i,turn:true,state:'idle',q0:0,car:null})}
  // car m, waiting to turn left: round over the tracks, where it stops, and then back the way it came
  lay(o,m){const{R,St}=this,g=m.g,c=o.q[0],far=-g,near=s=>St.I(g,s)+1.95,lane=St.I(far,c)+1.95,mid=g>0?-.2:-1.0,s0=c-g*Math.min(o.q[1]/2,6.5),P=[[m.s,m.w0],[s0,g*near(s0)]],curve=(a,b,e,n)=>{for(let k=1;k<=n;k++){const t=k/n,u=1-t;P.push([u*u*a[0]+2*u*t*b[0]+t*t*e[0],u*u*a[1]+2*u*t*b[1]+t*t*e[1]])}};curve(P[1],[c+g*.4,g*near(c)],[c+g*.9,mid],10);const railAt=P.length-1,e=[c-g*13,far*lane];curve([c+g*.9,mid],[c+g*1.1,far*lane],e,12);
    const pt=[];let railK=0;for(let k=0;k<P.length-1;k++){if(k==railAt)railK=pt.length;const n=Math.max(1,Math.ceil(Math.hypot(P[k+1][0]-P[k][0],P[k+1][1]-P[k][1])/.5));for(let j=0;j<n;j++)pt.push([P[k][0]+(P[k+1][0]-P[k][0])*j/n,P[k][1]+(P[k+1][1]-P[k][1])*j/n])}pt.push(P[P.length-1]);const len=[0];for(let i=1;i<pt.length;i++)len.push(len[i-1]+Math.hypot(pt[i][0]-pt[i-1][0],pt[i][1]-pt[i-1][1]));
    Object.assign(o,{g,far,pt,len,L:len[len.length-1],rail:len[railK],q0:0,out:e[0],car:m});const k=this.cars.moving.indexOf(m);if(k>=0)this.cars.moving.splice(k,1);m.jx=m.jz=0;m.ghost=0;m.off=false}
  // whoever has to wait for it says so
  angry(o,dt){if((o.hk=(o.hk??2.5)-dt)>0||!this.horns)return;o.hk=3+Math.random()*5.5;const c=this.R.at(o.q[0],0,0),b=this.cars.moving.filter(m=>!m.off&&Math.hypot(m.x-c[0],m.z-c[2])<48);if(b.length)this.horns.blow(b[Math.floor(Math.random()*b.length)],o.t>14&&Math.random()<.5?2:1)}
  put(o){const{car,pt,len}=o,at=q=>{q=clamp(q,0,o.L-.01);let i=1;while(len[i]<q)i++;const t=(q-len[i-1])/(len[i]-len[i-1]||1),s=pt[i-1][0]+(pt[i][0]-pt[i-1][0])*t,w=pt[i-1][1]+(pt[i][1]-pt[i-1][1])*t;return this.R.at(s,w,this.St.surf(s,w)+.01)},m=at(o.q0),a=at(Math.max(0,Math.min(o.q0,o.L-1.4)-1.3)),b=at(Math.max(0,Math.min(o.q0,o.L-1.4)-1.3)+2.6),dx=b[0]-a[0],dz=b[2]-a[2],l=Math.hypot(dx,dz)||1;
    Q.makeRotationFromEuler(E.set(0,Math.atan2(dz,-dx),-Math.atan((b[1]-a[1])/l),'YXZ'));Q.setPosition(...m);car.x=m[0];car.y=m[1];car.z=m[2];car.m.set(Q.elements)}
  drive(o,to,dt,top=6,acc=2.4){const g=Math.max(0,to-o.q0),want=Math.min(top,Math.sqrt(2*2.2*Math.max(0,g-.05))),c=o.car;c.v=Math.max(0,c.v+clamp(want-c.v,-5*dt,acc*dt));o.q0=Math.min(to,o.q0+c.v*dt);this.put(o);return g<.25&&c.v<.6}
  get on(){return this.at.some(o=>o.track)}
  // is the car in the way of the trolleys at crossing i?
  tracks(i){return this.at.some(o=>o.i==i&&o.track)}
  // must the traffic on side g of crossing i let it through?
  road(i,g){return this.at.some(o=>o.i==i&&(o.near&&g==o.g||o.away&&g==o.far))}
  // where a trolley coming up to it has to stop, and where the car itself is
  ahead(s){const k=this.dr;for(const o of this.at)if(o.track&&!o.flee&&(o.q[0]-s)*k>1&&(o.q[0]-s)*k<200)return{stop:o.q[0]-k*(o.q[1]/2+2.4),hit:o.q[0]-k*1.6};return null}
  // s: our front end, null when nobody is driving; honks: a counter that goes up with every gong and horn
  step(dt,{s,v,auto,honks,others,say,ring}){const honk=honks!==this.seen;this.seen=honks;this.gapT=(this.gapT||0)-dt;if(s!=null&&this.last!=null&&Math.abs(s-this.last)>40)this.reset();const was=this.last;this.last=s;
    for(const o of this.at){const c=o.q[0],d=s==null?1e9:(c-s)*this.dr;if(o.state=='cross'||o.state=='sit')this.angry(o,dt);
      if(o.turn&&o.state=='idle'){if(s!=null&&was!=null&&d<=360&&d>150&&(c-was)*this.dr>=d){if(o.luck==null)o.luck=this.force||luck(this.often,this.at.length,this.had);if(!o.luck)o.state='done';else if(!this.at.some(a=>a!=o&&!/idle|done/.test(a.state))){/* somebody in the lane beside the tracks who is about to reach this crossing */let b=null;for(const m of this.cars.moving){const e=(c-m.s)*m.g;if(m.lane==0&&!m.off&&!(m.dbl>0)&&e>o.q[1]/2+4&&e<130&&(!b||e<b[0]))b=[e,m]}if(b){o.state='tag';o.car=b[1];o.t=0}}}continue}
      if(o.state=='tag'){const m=o.car,e=(c-m.s)*m.g;o.t+=dt;if(d<v*v/1.6+34||d>420||o.t>60||m.lane!=0){o.state='done';o.miss=(o.miss||0)+1;o.car=null;continue}if(e<o.q[1]/2+1.5){if(others.some(t=>Math.abs(t.s-t.dir*t.L/2-c)<t.L/2+42)){o.state='done';o.car=null;continue}this.lay(o,m);o.state='cross';o.track=o.near=true;o.t=0;this.had=(this.had||0)+1}continue}
      /* the last moment: off the tracks, whatever is coming the other way */if(o.track&&!o.flee&&o.state!='leave'&&v>1&&d>-2&&d<v*1.75+4){o.flee=true;o.state='leave';o.away=true;o.near=false;o.t=1;o.car.v=Math.max(o.car.v,3);say(strict()?'The car got off the tracks at the last moment':'They found reverse, first and second gear in one second',3400)}
      if(o.state=='idle'){if(s!=null&&was!=null&&d<=270&&d>200&&(c-was)*this.dr>270){if(this.force||luck(.65,this.at.length,this.had)){this.had=(this.had||0)+1;o.state='come';o.car.off=false;o.car.v=5;o.q0=0;o.t=0;/* taken back from the traffic it joined last time */const m=this.cars.moving.indexOf(o.car);if(m>=0)this.cars.moving.splice(m,1);this.put(o)}else o.state='done'}}
      else if(o.state=='done'){if(d>400||d<-500){o.state='idle';o.luck=null}}
      else if(o.state=='come'){o.near=d<190;if(d<0||d>420){this.end(o);continue}
        if(this.drive(o,o.stop,dt)&&(o.t+=dt)>1&&d<150){if(d<v*v/1.6+26||others.some(t=>Math.abs(t.s-t.dir*t.L/2-c)<t.L/2+42)){this.end(o);continue}o.state='cross';o.track=true}}
      else if(o.state=='cross'){if(this.drive(o,o.rail,dt)){o.state='sit';o.near=false;o.t=o.w=0;o.need=Math.random()<.35?1:Math.random()<.7?2:3}}
      else if(o.state=='sit'){o.t+=dt;if(d<115&&d>0){if(!o.told&&(o.told=true)){o.kd=pick(KIND);if(o.kd.need&&!strict())o.need=Math.max(o.need,o.kd.need);say(strict()?'A car is stopped on the tracks'+(auto?'':'. You have the right of way. Honk at it'):o.kd.told+(auto?'':'. Honk at it'),5600)}
          if(auto&&v<4&&(o.r=(o.r??.6)-dt)<0){o.r=3.6+Math.random()*1.5;ring()}
          // only somebody right in front of them gets their attention: honking from down the street used to send them off before you arrived (the user, 1 Jan 2027)
          if(honk&&!auto&&!o.go&&d>=NEAR){if(!o.far_){o.far_=1;say(strict()?'Too far away. Pull up to the car, then honk':'They heard a horn. In this city that is birdsong. Get closer',3600)}}
          else if(honk&&this.gapT<=0&&!o.go){this.gapT=.8;if(--o.need<=0)o.go=.45+Math.random()*.9;else{if(o.kd?.back&&Math.random()<.7)setTimeout(()=>o.car&&this.horns?.blow(o.car,1),700);say(strict()?'The car has not moved. Honk again':pick(o.kd&&Math.random()<.75?o.kd.wait:o.turn?WAIT2:WAIT),3400)}}}
        // it stays until somebody honks
        if(o.go?(o.go-=dt)<=0:d<-60||d>420){o.state='leave';o.away=true;o.t=0;if(d>0&&d<115)say(strict()?'The car is moving off the tracks':pick(o.kd&&Math.random()<.75?o.kd.go:GO),3600)}}
      else if(o.state=='leave'){if((o.t+=dt)<.9)continue;const n=this.drive(o,o.L,dt,o.flee?12:7.5,o.flee?9:2.4);if(o.q0>o.rail+5.6)o.track=false;if(n||o.q0>o.L-1.2){/* from here on it is ordinary traffic */const m=o.car;Object.assign(m,{s:o.out,w:0,g:o.far,lane:0,l:0,v:Math.max(3,m.v),vt:10,sway:0});this.cars.moving.push(m);m.l=m.lane=0;o.away=false;this.end(o,true)}}}}
  end(o,keep){o.state='done';o.near=o.away=o.track=o.told=o.flee=false;o.go=o.r=null;o.far_=0;if(o.turn&&o.car){/* an ordinary car: it goes on with its day */const m=o.car;if(!keep&&!this.cars.moving.includes(m)){const far=o.q0>o.rail;Object.assign(m,{s:far?o.out:o.pt[0][0],g:far?o.far:o.g,lane:0,l:0,v:3});this.cars.moving.push(m)}o.car=null}else if(!keep){o.car.off=true;o.car.v=0}}
  // the ride jumped somewhere else
  reset(){this.last=null;this.had=0;for(const o of this.at)if(o.state!='idle'){this.end(o,!o.car||this.cars.moving.includes(o.car));o.state='idle'}}
}
