import * as T from 'three';
import{Builder,M}from './geo.js';
import{deckOf}from './satire.js';
// Passengers without a Charlie Card: the goose that owns the Longfellow, and whoever is taking up room in your car.
const I=new T.Matrix4(),V=(x,y,z)=>new T.Vector3(x,y,z);
export const ball=(b,x,y,z,a,c,d,col,w=18,h=12,f)=>{const g=new T.SphereGeometry(1,w,h);if(f){const P=g.attributes.position;for(let i=0;i<P.count;i++)P.setXYZ(i,...f(P.getX(i),P.getY(i),P.getZ(i)));g.computeVertexNormals()}b.add(g,new T.Matrix4().compose(V(x,y,z),new T.Quaternion(),V(a,c,d)),col)};
export const pipe=(b,pts,r,col,n=10)=>b.add(new T.TubeGeometry(new T.CatmullRomCurve3(pts.map(p=>V(...p))),16,r,n),I,col);
// Canada goose, about as tall as a kitchen counter. -Z is forward
export function goose(){const G=new T.Group(),mat=new T.MeshStandardMaterial({vertexColors:true,roughness:.8}),bo=new Builder(),br=[.20,.145,.10],lt=[.42,.34,.27],bk=[.018,.017,.018],wh=[.80,.79,.76],leg=[.03,.028,.027];
  ball(bo,0,.46,.02,.150,.155,.33,br,26,18,(x,y,z)=>[x*(1-.35*Math.max(0,z)**2),y*(1-.25*Math.max(0,z))+.18*Math.max(0,z)**2,z]);ball(bo,0,.415,-.13,.128,.135,.20,lt);ball(bo,0,.41,.16,.105,.10,.18,wh);
  for(const s of[-1,1]){ball(bo,s*.118,.50,.06,.055,.105,.27,[.155,.11,.078],16,10,(x,y,z)=>[x,y+.35*z,z]);for(let i=0;i<4;i++)ball(bo,s*.150,.50+.022*i,.02+.05*i,.014,.012,.13,[.30,.23,.17],8,6);pipe(bo,[[s*.06,.34,.02],[s*.062,.17,.035],[s*.062,.03,.015]],.0125,leg,8);bo.box(.075,.012,.10,M(s*.062,.008,-.025),leg)}
  bo.box(.12,.03,.17,M(0,.555,.36,0,.35),bk);const body=new T.Mesh(bo.geometry(),mat);G.add(body);
  const nb=new Builder();pipe(nb,[[0,0,0],[0,.12,-.055],[0,.27,-.045],[0,.40,-.035]],.040,bk,12);ball(nb,0,.03,.01,.065,.075,.065,bk);ball(nb,0,.425,-.055,.044,.044,.066,bk);for(const s of[-1,1]){ball(nb,s*.032,.408,-.035,.016,.036,.030,wh,10,8);ball(nb,s*.036,.440,-.078,.008,.008,.008,[.01,.01,.01],8,6)}ball(nb,0,.378,-.03,.030,.012,.032,wh,10,6);nb.add(new T.ConeGeometry(.021,.075,10),M(0,.418,-.142,0,-Math.PI/2),bk);
  const neck=new T.Mesh(nb.geometry(),mat);neck.position.set(0,.50,-.22);G.add(neck);G.traverse(o=>{o.castShadow=true});G.neck=neck;return G}
// things people really bring aboard. `mat` is the car's own interior material so they sit in the same light
const builds={
  tree(b){const g=[.035,.12,.045];for(let i=0;i<11;i++){const y=.30+i*.135,r=.50*(1-i/12.5);b.add(new T.ConeGeometry(r,.30,22,1,true),M(0,y+.1,0,i*.7),[g[0]*(.8+.05*i),g[1]*(.75+.06*i),g[2]])}for(let i=0;i<420;i++){const u=Math.random(),y=.28+1.42*u,r=.50*(1-u*.93),a=Math.random()*6.283,q=.7+.8*Math.random();b.add(new T.ConeGeometry(.012,.17,4),M(Math.cos(a)*r,y,-Math.sin(a)*r,a,0,-2.0),[g[0]*q*1.3,g[1]*q*1.4,g[2]*q*1.2])}
    b.add(new T.CylinderGeometry(.045,.05,.34,12),M(0,.17,0),[.16,.09,.045]);b.add(new T.CylinderGeometry(.20,.23,.09,20),M(0,.05,0),[.30,.03,.03]);for(let k=0;k<3;k++)pipe(b,Array.from({length:14},(_,i)=>{const a=i*.75+k*2.1,u=(i+k*.3)/14,r=.53*(1-u*.93);return[Math.cos(a)*r,.3+1.42*u,Math.sin(a)*r]}),.0035,[.85,.85,.80],5);b.box(.10,.14,.004,M(.16,1.12,.27,.5),[.9,.88,.8])},
  couch(b){const c=[.20,.26,.17],d=[.15,.20,.13],R=(w,h,z,x,y,q,r=.05,col=c)=>{const s=new T.Shape(),a=w/2-r,e=h/2-r;s.moveTo(-a,-h/2);s.lineTo(a,-h/2);s.quadraticCurveTo(w/2,-h/2,w/2,-e);s.lineTo(w/2,e);s.quadraticCurveTo(w/2,h/2,a,h/2);s.lineTo(-a,h/2);s.quadraticCurveTo(-w/2,h/2,-w/2,e);s.lineTo(-w/2,-e);s.quadraticCurveTo(-w/2,-h/2,-a,-h/2);b.add(new T.ExtrudeGeometry(s,{depth:z-.06,bevelSize:.03,bevelThickness:.03,bevelSegments:3}),M(x,y,q-z/2+.03),col)};
    R(.78,.26,1.75,0,.25,0,.05,d);R(.60,.16,.76,-.05,.46,-.39);R(.60,.16,.76,-.05,.46,.39);R(.20,.52,1.75,.32,.60,0,.08);for(const e of[-1,1])R(.80,.50,.18,0,.40,e*.88,.08,d);for(const x of[-.3,.3])for(const z of[-.8,.8])b.box(.05,.12,.05,M(x,.06,z),[.10,.06,.03]);b.box(.34,.34,.10,M(.10,.70,-.58,.3,.3),[.55,.30,.08]);b.box(.30,.004,.22,M(-.08,.545,.42,.2),[.85,.84,.78])},
  squirrel(b){const c=[.23,.20,.17],w=[.62,.58,.52];ball(b,0,.085,.02,.055,.085,.070,c);ball(b,0,.080,-.030,.036,.062,.035,w);ball(b,0,.195,-.045,.036,.034,.046,c);ball(b,0,.188,-.085,.016,.014,.018,w,8,6);for(const s of[-1,1]){ball(b,s*.022,.232,-.030,.010,.018,.006,c,8,6);ball(b,s*.027,.203,-.070,.006,.006,.006,[.01,.01,.01],8,6);ball(b,s*.040,.030,-.015,.022,.024,.045,c,10,8);pipe(b,[[s*.040,.13,-.02],[s*.038,.115,-.07],[s*.012,.125,-.092]],.009,c,6)}
    pipe(b,[[0,.03,.075],[0,.06,.13],[0,.16,.135],[0,.25,.10],[0,.29,.135]],.034,[.30,.27,.24],10);ball(b,0,.125,-.105,.012,.015,.012,[.25,.12,.04],8,6)}};
export function guest(kind,mat){const b=new Builder();builds[kind](b);const m=new T.Mesh(b.geometry(),mat);m.receiveShadow=true;return m}
const HONK=['HONK.','HONK. HONK.','hisssssss','HONK (no).','*maintains eye contact*'];
// The goose on the bridge. It is somewhere on your track; the train sees it in good time and stops. Your horn is only an opening offer.
export class Goose{
  constructor(track,scene,D){Object.assign(this,{track,D});this.m=goose();this.m.visible=false;scene.add(this.m);this.head=new T.Vector3();this.off()}
  off(){this.at=0;this.st=0;this.honks=0;this.D.block=null;this.m.visible=false}
  put(at){this.at=at;this.st=1;this.honks=0;this.t=0;this.l=0;this.talk=deckOf(HONK);this.need=2+Math.floor(Math.random()*2);this.m.visible=true;this.yaw=1.2;this.pose(0)}
  pose(dt){const p=this.track.point(this.at,this.l,-.16),m=this.m,t=this.t;m.position.set(...p);m.rotation.set(0,this.track.yaw(this.at)+this.yaw,this.walk?Math.sin(t*9)*.09:0);const w=this.angry>0?1:0;m.neck.rotation.set(-.12+.10*Math.sin(t*1.1)-.55*w,Math.sin(t*.7)*.7*(1-w)+(w?Math.PI*.0:0),0);this.head.set(0,1.05,-.25).applyMatrix4(m.updateMatrixWorld()||m.matrixWorld)}
  honk(){if(this.st!=2)return false;this.honks++;this.angry=1.6;return true}
  // returns something to say, now and then
  update(dt){if(!this.st)return null;this.t+=dt;this.angry=Math.max(0,(this.angry||0)-dt);let out=null;const D=this.D,d=this.at-D.s;
    if(this.st==1&&d<300){D.block=this.at-5.5;if(!this.told&&d<190){this.told=true;out='seen'}if(d<9&&D.v<.05){this.st=2;this.wait=0;out='met'}}
    if(this.st==2){this.wait+=dt;const face=Math.PI;this.yaw+=(face-this.yaw)*Math.min(1,dt*2);if(this.honks>=this.need&&this.angry<=0||this.wait>26){this.st=3;this.walk=true;out='goes'}}
    if(this.st==3){this.yaw+=(-Math.PI/2-this.yaw)*Math.min(1,dt*3);this.l+=dt*.55;if(this.l>1.0&&D.block!=null){}if(this.l>2.45){this.st=4;this.walk=false;D.block=null;out='clear'}}
    if(this.st==4){this.yaw+=(-1.2-this.yaw)*Math.min(1,dt*2);if(D.s>this.at+170){this.off();return out}}
    this.pose(dt);return out}
}
