import * as T from 'three';import{clamp,Buf}from './core.js';import{M}from '../geo.js';import{cv,ctex}from '../train.js';import{strict}from '../realism.js';
// The crossings of Beacon Street without a traffic light (user, and OpenStreetMap agrees): STOP signs for the cars and nothing at all for the trolleys.
// At two of them a car now and then rolls out, stops on the tracks to wait for a hole in the traffic, and has to be honked at.
const PLACES=['Westbourne Terrace','Winthrop Road'];// right before Washington Square, and the one up toward Tappan Street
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
    for(const g of[1,-1]){const s=q[0]+g*(q[1]/2+.7),i=St.I(g,s),w=g>0?Math.max(2.5,i-.6):Math.max(5.5,i-.6);put(s,g*w,g)}}
  const mat=new T.MeshStandardMaterial({map:ctex(c),roughness:.45,emissive:0xffffff,emissiveIntensity:.04}),metal=new T.MeshStandardMaterial({vertexColors:true,roughness:.5,metalness:.4,side:T.DoubleSide});
  if(face.m)group.add(face.mesh(mat,false,true),post.mesh(metal,true,true));return group}

const E=new T.Euler(),Q=new T.Matrix4(),WAIT=['The driver waved. They think you were saying hello','The driver is looking for the traffic light. There is no traffic light','The driver is mouthing something. It does not look like "sorry"'],GO=['The driver has found the gas pedal','And they are off. No apology','The tracks are clear. The driver will tell this story wrong at dinner'];
const pick=a=>a[Math.floor(Math.random()*a.length)];
export class Stray{
  // cars: the Traffic of the street; force: always, for testing
  constructor(R,St,cars,force){this.R=R;this.St=St;this.cars=cars;this.force=force;this.last=null;this.seen=0;this.dr=1;/* -1: driving toward downtown */
    this.at=R.gaps.map((q,i)=>({q,i})).filter(o=>PLACES.includes(o.q[2])).map((o,n)=>{const m=mouthOf(R,o.q)[0];if(!m)return null;const g=m[1],c=o.q[0],sg=m[0]+g*1.9,O=St.O(g,sg),far=-g,lane=St.I(far,c)+1.95,mid=g>0?-.2:-1.0,P=[[sg,g*(O+24)],[sg,g*(O+3.6)],[c+g*.9,g*(St.I(g,c)+1)],[c+g*.7,mid]];
      // out of the side street, over the near road and onto the tracks, then left into the far road
      const a=P[3],b=[c+g*.2,far*lane],e=[c+far*12,far*lane];for(let k=1;k<=12;k++){const t=k/12,u=1-t;P.push([u*u*a[0]+2*u*t*b[0]+t*t*e[0],u*u*a[1]+2*u*t*b[1]+t*t*e[1]])}
      const pt=[],len=[0];for(let k=0;k<P.length-1;k++){const n=Math.max(1,Math.ceil(Math.hypot(P[k+1][0]-P[k][0],P[k+1][1]-P[k][1])/.5));for(let j=0;j<n;j++)pt.push([P[k][0]+(P[k+1][0]-P[k][0])*j/n,P[k][1]+(P[k+1][1]-P[k][1])*j/n])}pt.push(P[P.length-1]);
      const line=q=>{let k=0;for(let i=1;i<pt.length;i++)if(Math.hypot(pt[i][0]-q[0],pt[i][1]-q[1])<Math.hypot(pt[k][0]-q[0],pt[k][1]-q[1]))k=i;return k};const stopK=line(P[1]),railK=line(P[3]);
      for(let i=1;i<pt.length;i++)len.push(len[i-1]+Math.hypot(pt[i][0]-pt[i-1][0],pt[i][1]-pt[i-1][1]));
      const car=Object.assign(cars.spare[n],{c:n?[.80,.80,.79]:[.26,.02,.02]});
      return{...o,g,far,pt,len,L:len[len.length-1],stop:len[stopK],rail:len[railK],car,state:'idle',q0:0,out:e[0]}}).filter(Boolean)}
  put(o){const{car,pt,len}=o,at=q=>{q=clamp(q,0,o.L-.01);let i=1;while(len[i]<q)i++;const t=(q-len[i-1])/(len[i]-len[i-1]||1),s=pt[i-1][0]+(pt[i][0]-pt[i-1][0])*t,w=pt[i-1][1]+(pt[i][1]-pt[i-1][1])*t;return this.R.at(s,w,this.St.surf(s,w)+.01)},m=at(o.q0),a=at(Math.max(0,Math.min(o.q0,o.L-1.4)-1.3)),b=at(Math.max(0,Math.min(o.q0,o.L-1.4)-1.3)+2.6),dx=b[0]-a[0],dz=b[2]-a[2],l=Math.hypot(dx,dz)||1;
    Q.makeRotationFromEuler(E.set(0,Math.atan2(dz,-dx),-Math.atan((b[1]-a[1])/l),'YXZ'));Q.setPosition(...m);car.x=m[0];car.y=m[1];car.z=m[2];car.m.set(Q.elements)}
  drive(o,to,dt,top=6){const g=Math.max(0,to-o.q0),want=Math.min(top,Math.sqrt(2*2.2*Math.max(0,g-.05))),c=o.car;c.v=Math.max(0,c.v+clamp(want-c.v,-5*dt,2.4*dt));o.q0=Math.min(to,o.q0+c.v*dt);this.put(o);return g<.25&&c.v<.6}
  get on(){return this.at.some(o=>o.track)}
  // is the car in the way of the trolleys at crossing i?
  tracks(i){return this.at.some(o=>o.i==i&&o.track)}
  // must the traffic on side g of crossing i let it through?
  road(i,g){return this.at.some(o=>o.i==i&&(o.near&&g==o.g||o.away&&g==o.far))}
  // where a trolley coming up to it has to stop, and where the car itself is
  ahead(s){const k=this.dr;for(const o of this.at)if(o.track&&(o.q[0]-s)*k>1&&(o.q[0]-s)*k<200)return{stop:o.q[0]-k*(o.q[1]/2+2.4),hit:o.q[0]-k*1.6};return null}
  // s: our front end, null when nobody is driving; honks: a counter that goes up with every gong and horn
  step(dt,{s,v,auto,honks,others,say,ring}){const honk=honks!==this.seen;this.seen=honks;this.gapT=(this.gapT||0)-dt;if(s!=null&&this.last!=null&&Math.abs(s-this.last)>40)this.reset();const was=this.last;this.last=s;
    for(const o of this.at){const c=o.q[0],d=s==null?1e9:(c-s)*this.dr;
      if(o.state=='idle'){if(s!=null&&was!=null&&d<=270&&d>200&&(c-was)*this.dr>270){if(this.force||Math.random()<.35){o.state='come';o.car.off=false;o.car.v=5;o.q0=0;o.t=0;/* taken back from the traffic it joined last time */const m=this.cars.moving.indexOf(o.car);if(m>=0)this.cars.moving.splice(m,1);this.put(o)}else o.state='done'}}
      else if(o.state=='done'){if(d>400||d<-500)o.state='idle'}
      else if(o.state=='come'){o.near=d<190;if(d<0||d>420){this.end(o);continue}
        if(this.drive(o,o.stop,dt)&&(o.t+=dt)>1&&d<150){if(d<v*v/1.6+26||others.some(t=>Math.abs(t.s-t.dir*t.L/2-c)<t.L/2+42)){this.end(o);continue}o.state='cross';o.track=true}}
      else if(o.state=='cross'){if(this.drive(o,o.rail,dt)){o.state='sit';o.near=false;o.t=o.w=0;o.need=1+(Math.random()<.45?1:0)+(Math.random()<.15?1:0)}}
      else if(o.state=='sit'){o.t+=dt;if(d<115&&d>0){if(!o.told&&(o.told=true))say(auto?(strict()?'A car is stopped on the tracks':'A car on the tracks. It has not noticed that it is on the tracks'):'A car is stopped on the tracks. You have the right of way. Honk at it',5200);
          if(auto&&v<4&&(o.r=(o.r??.6)-dt)<0){o.r=3.6+Math.random()*1.5;ring()}
          if(honk&&this.gapT<=0&&!o.go){this.gapT=.8;if(--o.need<=0)o.go=1.1+Math.random()*1.9;else say(strict()?'The car has not moved. Honk again':pick(WAIT),3400)}}
        // nobody honks: after a long while a hole in the traffic turns up by itself
        if(o.go?(o.go-=dt)<=0:o.t>75||d<-60||d>420){o.state='leave';o.away=true;o.t=0;if(d>0&&d<115)say(strict()?'The car is moving off the tracks':pick(GO),3600)}}
      else if(o.state=='leave'){if((o.t+=dt)<.9)continue;const n=this.drive(o,o.L,dt,7.5);if(o.q0>o.rail+5.6)o.track=false;if(n||o.q0>o.L-1.2){/* from here on it is ordinary traffic */const m=o.car;Object.assign(m,{s:o.out,w:0,g:o.far,lane:0,l:0,v:Math.max(3,m.v),vt:10,sway:0});this.cars.moving.push(m);o.away=false;this.end(o,true)}}}}
  end(o,keep){o.state='done';o.near=o.away=o.track=o.told=false;o.go=o.r=null;if(!keep){o.car.off=true;o.car.v=0}}
  // the ride jumped somewhere else
  reset(){this.last=null;for(const o of this.at)if(o.state!='idle'){this.end(o,this.cars.moving.includes(o.car));o.state='idle'}}
}
