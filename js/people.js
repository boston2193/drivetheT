import{PHONE}from'./phone.js';import{FACE}from'./facepaint.js';import{RUSH,SPUD}from'./fade.js';import{SPARE,gather,LOAD,loads,setLoad,easeLoad}from'./crowds.js';import * as T from 'three';
import{M,rng}from'./geo.js';
// The people. Their shapes are sculpted once by tools/sculpt.js and stored in data/people.bin: a body, and hair, hats, coats, arms and bags that each person wears or not.
// Everything else is decided per person here: clothes, colours, build, the shape of the face, where they look. Nobody looks the same twice, and a new ride brings new people.
// aR = region, swing, kind (0 stays, 1 arm, 2 leg; +4 sitting), part. aT = shading and share of hair colour. Regions: 0 skin 1 coat 2 trousers 3 hair 4 black 5 accent 6 pale 7 screen 8 own colour 9 iris 10 shirt 11 sole 12 shoe.
export const PART={pack:1,beanie:2,long:3,coat:4,scarf:5,armR:6,phone:7,hood:8,crop:9,cap:10,tote:11,shoot:12,armL:13,camera:14,selfie:15,pole:16,jacket:17,puffer:18,open:19,shirt:20,swept:21,tail:22,curls:23,beard:24,glasses:25,shades:26,phones:27};
// parts 1 to 15 are bits of the first number, 16 and up of the second: one number cannot hold them all exactly
export const parts=L=>{const m=[0,0];for(const q of L){const p=PART[q]??q;if(p<16)m[0]|=1<<p;else m[1]|=1<<p-16}return m};
const has=(m,p)=>p<16?m[0]>>p&1:m[1]>>p-16&1;
const SET=[{},{}];
async function read(f){const b=await(await fetch('data/'+f)).arrayBuffer(),n=new DataView(b).getUint32(0,true),H=JSON.parse(new TextDecoder().decode(new Uint8Array(b,4,n))),h=n+7&~3;
  for(const e of H){const o=e.off.map(v=>v+h),pos=new Int16Array(b,o[0],e.n*3),tin=new Uint8Array(b,o[2],e.n*4),inf=new Uint8Array(b,o[3],e.n*2),sw=new Int8Array(b,o[4],e.n*2),P=new Float32Array(e.n*3),R=new Int8Array(e.n*4);for(let i=0;i<e.n*3;i++)P[i]=pos[i]/16000;for(let i=0;i<e.n;i++){R[i*4]=inf[i*2];R[i*4+1]=sw[i*2];R[i*4+2]=sw[i*2+1]+4*e.s;R[i*4+3]=inf[i*2+1]}
    SET[e.s][e.l]={n:e.n,runs:e.runs,P:new T.BufferAttribute(P,3),N:new T.BufferAttribute(new Int8Array(b,o[1],e.n*3),3,true),T:new T.BufferAttribute(tin,4,true),R:new T.BufferAttribute(R,4),I:new T.BufferAttribute(e.big?new Uint32Array(b,o[5],e.m):new Uint16Array(b,o[5],e.m),1)}}}
await read('people.bin');
let fine=false;const shape=(g,seated,l)=>{const q=SET[+seated][l==1&&fine?0:l];g.setAttribute('position',q.P);g.setAttribute('normal',q.N);g.setAttribute('aT',q.T);g.setAttribute('aR',q.R);g.setIndex(q.I)};
// q: 1 = close enough to see their eyes, .5 = across a platform, less = across a street
const level=q=>q>=.9?PHONE?4:1:q>=.25?2:3;
export function personGeometry(seated=false,q=1){const g=new T.BufferGeometry();shape(g,seated,level(q));return g}
// how big somebody is. The sculpt is 1.84 m with its hair on: this makes people of 1.53 to 1.82 m, small next to a train door of two metres.
// Sitting: the legs barely differ, so whoever sits is lifted by lift(k) and stays on the bench
export const tall=r=>.83+r()*.155,sitting=r=>.87+r()*.08,lift=k=>(.98-k)*.45;
const hex=(...l)=>l.map(c=>new T.Color().setHex(c).toArray());
// what Boston wears in December: mostly black, then grey, navy and olive, and now and then somebody who dared
const COAT=hex(0x121316,0x17181b,0x101114,0x1b1d22,0x23262b,0x1a2233,0x222c42,0x33373d,0x4a4e54,0x7b7d7c,0x3d4433,0x2c3a30,0x5a4a38,0x8a7455,0xb6a583,0x5c2428,0x7a2f26,0x2f5570,0x3f6f86,0x6b5a7a,0xa9702c,0xb7b4ac,0x9a4b5c,0x20504a),PANT=hex(0x15171b,0x101114,0x1d2636,0x26344f,0x334666,0x4a5f80,0x2c2a29,0x3b3d42,0x5d5344,0x857659,0x6f7073,0x23281f),SKIN=hex(0xe2b498,0xd6a183,0xc98f6d,0xba7d58,0xa36a48,0x8a5637,0x6d4229,0x543220,0x40261a,0xd9a98a),HAIR=hex(0x100d0c,0x15100d,0x1d1511,0x2c1d14,0x3d291b,0x573c26,0x7a5a36,0xa58456,0x6b6a68,0xa3a19c,0x6a2f18,0x0c0b0c);
const ACC=hex(0x23324f,0x7a1f26,0x26272a,0x3f5a45,0xb08a3a,0x54575c,0x8c4a2a,0x2f6a72,0xc9c4b6,0x5b3a5e),SHIRT=hex(0xcfcac0,0x8f9aa6,0x2a2c30,0x5b6b84,0x9a9488,0x7a3b38,0x46584a,0xe0ddd4),SHOE=hex(0x141416,0x1c1a18,0x4a3626,0xb9b7b2,0x2a2d33,0x6e4c30),IRIS=hex(0x4a2c18,0x3a2214,0x5b4424,0x4f6a7a,0x5b6b4a,0x2e1c12);
const glsl=(n,l)=>`const vec3 ${n}[${l.length}]=vec3[${l.length}](${l.map(c=>`vec3(${c.map(v=>v.toFixed(4))})`)});`;
export const CLOCK={value:0};
// moves one point of a person (and the way it faces): what is not worn vanishes, then build, face, glances, elbows, knees
const POSE=`attribute vec4 aR;attribute vec4 aT;attribute vec4 aB;attribute vec3 aA;uniform float uPT;
float hv(float p){return p<15.5?mod(floor(aA.z/exp2(p)+.001),2.):mod(floor(aB.w/exp2(p-16.)+.001),2.);}
float hr(float x){return fract(sin(x*12.9898)*43758.5453);}
void rx(inout vec3 p,inout vec3 n,float a,float y,float z){float c=cos(a),s=sin(a);p.yz-=vec2(y,z);p.yz=vec2(c*p.y-s*p.z+y,s*p.y+c*p.z+z);n.yz=vec2(c*n.y-s*n.z,s*n.y+c*n.z);}
void pose(inout vec3 p,inout vec3 n){float part=aR.w,sit=step(3.5,aR.z),ty=aR.z-4.*sit,y0=sit*.42,h=p.y+y0,R=aR.x;if(part>.5&&hv(part)<.5){p=vec3(0.,1.2-y0,0.);return;}
 // straps, scarves and hoods lie on top of whatever coat is worn, however thick
 if(part>.5&&part<1.5&&p.z<.05||part>4.5&&part<5.5||part>7.5&&part<8.5){float k=(part<1.5?1.:.45)*max(max(.034*hv(18.),.016*hv(17.)),max(.020*hv(4.),.014*hv(19.)));p+=k*normalize(vec3(p.x*.8,max(0.,h-1.33)*3.,p.z-.01)+1e-4);}
 float a=hr(aB.y),b=hr(aB.y+1.7),c=hr(aB.y+3.1),d=hr(aB.y+5.3),wk=step(5.,aA.y),C=wk*(aA.y-10.),am=mix(abs(aA.x),length(vec2(aA.x,C)),wk),go=smoothstep(0.,.25,am);// somebody walking: the swing of the legs in x, and ten plus how fast they swing in y (stride())

 bool hd=R<.5||R>12.5||R>7.5&&R<9.5||R>2.5&&R<3.5||part>1.5&&part<2.5||part>9.5&&part<10.5||part>24.5;
 if(hd&&ty<.5&&h>1.30&&!(part>5.5&&part<7.5)&&!(part>10.5&&part<16.5)){float e=smoothstep(1.53,1.60,h),w=smoothstep(1.46,1.57,h);vec3 q=p-vec3(0.,1.60-y0,.012);
  q.x*=1.+e*((a-.5)*.13+(b-.5)*.17*smoothstep(.05,-.05,q.y));q.y*=1.+e*(c-.5)*.10;q.z*=1.+e*(d-.5)*.09;
  float k=uPT*.10*(.7+a)+b*20.,i=floor(k),yw=mix(hr(i+c*9.),hr(i+1.+c*9.),smoothstep(0.,.10,fract(k)))-.5,pt=(d-.4)*.16;yw*=mix(1.15,.45,go);
  float ph=hv(7.);yw=mix(yw,.10,ph);pt=mix(pt,.40,ph);if(hv(12.)>.5){yw=0.;pt=0.;}yw*=w;pt*=w;
  float cy=cos(yw),sy=sin(yw),cp=cos(pt),sp=sin(pt);q.yz=vec2(cp*q.y+sp*q.z,cp*q.z-sp*q.y);n.yz=vec2(cp*n.y+sp*n.z,cp*n.z-sp*n.y);q.xz=vec2(cy*q.x+sy*q.z,cy*q.z-sy*q.x);n.xz=vec2(cy*n.x+sy*n.z,cy*n.z-sy*n.x);p=q+vec3(0.,1.60-y0,.012);}
 else{float W=smoothstep(.74,1.02,h)*(1.-smoothstep(1.32,1.46,h));p.x*=1.+aB.x*W;p.z*=1.+aB.x*(p.z<0.?1.5:.7)*W;p.x*=1.-.13*d*smoothstep(1.05,1.34,h)*(1.-smoothstep(1.41,1.49,h));}
 float r=aR.y*aA.x/127.;if(ty>1.5){if(hv(4.)>.5)r*=.6;float sg=aR.y/127.,kn=mix(max(0.,-r)*1.35,max(0.,sg*(C-.15*aA.x))*2.2,wk);/* the knee bends while the foot is off the ground, and only then */rx(p,n,-(kn+.10*am)*smoothstep(.56,.43,h),.49,-.012);rx(p,n,r,.88,0.);}
 else if(ty>.5){r*=.82;rx(p,n,(.10+.16*b+max(0.,r)*.7+.35*am)*smoothstep(1.21,1.09,h),1.15,.014);rx(p,n,r,1.39,0.);}
 if(part>15.5&&part<16.5)rx(p,n,aB.z,1.39,0.);// the arm held out in front, let down by the third number of aB\n p.x+=(1.-go)*(1.-sit)*.010*sin(uPT*.45+aB.y*50.)*smoothstep(.1,1.4,h);p.y+=mix(aA.y,-.88*(1.-cos(aA.x))*mix(.85,.40,smoothstep(.45,.70,am)),wk);/* as low as the spread legs allow */}`;
// one step of somebody walking. ph: where they are in it, A: how far the legs swing (0 = standing)
export const stride=(at,i,ph,A)=>A>.004?at.aA.setXY(i,Math.sin(ph)*A,10+Math.cos(ph)*A):at.aA.setXY(i,0,0);
// how much of a step one metre is, and turning round the way people do: over a few moments, hardly moving until they face the right way
export const STEP=run=>run?2.7:4.7,turn=(p,want,dt)=>{const d=Math.atan2(Math.sin(want-p.yaw),Math.cos(want-p.yaw));p.yaw+=d*(1-Math.exp(-dt*6));return Math.max(.10,Math.cos(Math.min(1.5,Math.abs(d))))};
const BODY=`{float R=aR.x,FR=step(12.5,R);R*=1.-FR;vec3 c=R<.5?un(aC.x):R<1.5?un(aC.y):R<2.5?un(aC.z):R<3.5?un(aC.w):R<4.5?vec3(.020,.020,.021):R<5.5?(aB.y>19.5?(fract(aB.y*7.)<.62?vec3(.012,.026,.075):vec3(.44,.016,.030)):PAC[int(hr(aB.y+7.7)*9.99)])/* a fan's cap, js/crowds.js */:R<6.5?vec3(.50,.46,.38):R<7.5?vec3(.5,.7,.95):R<8.5?vec3(1.):R<9.5?PIR[un(aC.x).g<.22?int(hr(aB.y+2.3)*1.99):int(hr(aB.y+2.3)*5.99)]:R<10.5?PSH[int(hr(aB.y+4.9)*7.99)]:R<11.5?vec3(.42,.41,.39):PSO[int(hr(aB.y+6.1)*5.99)];
 vec3 t=aT.rgb*1.59375;if(R>11.5&&R<12.5||R<4.5&&R>3.5)t=mix(vec3(1.),t,.8);vP=R>6.5&&R<7.5?c:c*t;if(R>7.5&&R<9.5)vP*=mix(.42,.8,smoothstep(.02,.35,un(aC.x).g));if(R<.5)vP=mix(vP,un(aC.w)*t,aT.w);/* they blink */if(R>7.5&&R<9.5&&aR.w<.5&&fract(uPT*.23+hr(aB.y+9.))>.972)vP=un(aC.x)*.80;vPQ=position+vec3(0.,step(R,.5)*(step(3.5,aR.z)*.42-1.675),0.);vPR=vec3(FR>.5?aR.x:R,aR.w,aB.y);}`;
// weave, ribs, stripes and seams, worked out per pixel
const CLOTH=`{vec3 k=vPQ;float R=vPR.x,g=0.;if(R>12.5){g=vP.g;R=0.;diffuseColor.rgb=facePaint(diffuseColor.rgb,k,length(fwidth(k))*.7,PIR[g<.22?int(fract(sin((vPR.z+2.3)*12.9898)*43758.5453)*1.99):int(fract(sin((vPR.z+2.3)*12.9898)*43758.5453)*5.99)]);}else if(R<.5)diffuseColor.rgb=makeUp(diffuseColor.rgb,k);float p=vPR.y,f=1.,n=fract(sin(dot(floor(k*900.),vec3(12.99,78.23,37.72)))*43758.5),nr=smoothstep(3.5,.8,vPD);
 if(R>.5&&R<2.5||R>9.5&&R<10.5)f=1.+(n-.5)*.16*nr;
 if(R>.5&&R<1.5&&p<17.5&&p>16.5&&fract(vPR.z*5.3)<.3)f*=.94+.10*sin(k.y*420.)*nr;
 if(R>1.5&&R<2.5)f*=.90+.20*smoothstep(.10,.0,abs(abs(k.x)-.10))*smoothstep(.0,-.08,k.z);
 if(R>9.5&&R<10.5){float q=fract(vPR.z*9.1);if(q<.28)f*=.72+.45*step(.5,fract(k.y*22.));else if(q<.5)f*=(.8+.25*step(.5,fract(k.y*17.)))*(.8+.25*step(.5,fract(k.x*17.)));}
 if(R>4.5&&R<5.5){if(p<2.5&&p>1.5||p<5.5&&p>4.5)f=1.+.16*sin((p<3.?atan(k.x,k.z)*62.:k.y*330.+k.x*90.))*nr;else f=1.+(n-.5)*.12*nr;}
 if(R<.5){f=1.+(n-.5)*.035*nr;diffuseColor.rgb=diffuseColor.rgb*1.12+vec3(.016,.008,.005);}else diffuseColor.rgb=diffuseColor.rgb*1.04+(R>2.5&&R<3.5?vec3(.030,.024,.020):vec3(.011));/* no cloth is as black as paint */diffuseColor.rgb*=f;}`;
export const personShader=s=>{s.uniforms.uPT=CLOCK;s.vertexShader=s.vertexShader.replace('#include <common>','#include <common>\n'+glsl('PAC',ACC)+glsl('PIR',IRIS)+glsl('PSH',SHIRT)+glsl('PSO',SHOE)+POSE+'attribute vec4 aC;vec3 un(float v){vec3 c=vec3(floor(v/65536.),mod(floor(v/256.),256.),mod(v,256.))/255.;return c*c;}varying vec3 vP;varying vec3 vPQ;varying vec3 vPR;varying float vPD;').replace('#include <beginnormal_vertex>','#include <beginnormal_vertex>\nvec3 pP=position;pose(pP,objectNormal);').replace('#include <begin_vertex>','#include <begin_vertex>\ntransformed=pP;').replace('#include <project_vertex>',BODY+'\n#include <project_vertex>\nvPD=-mvPosition.z;');
  s.fragmentShader=s.fragmentShader.replace('#include <common>','#include <common>\nvarying vec3 vP;varying vec3 vPQ;varying vec3 vPR;varying float vPD;\n'+glsl('PIR',IRIS)+FACE).replace('#include <color_fragment>','diffuseColor.rgb*=vP;'+CLOTH).replace('#include <lights_fragment_end>','#include <lights_fragment_end>\nreflectedLight.indirectDiffuse*=vPR.x<.5||vPR.x>12.5?vec3(1.78,1.52,1.38):vec3(1.4);/* the floor and the walls throw light back at them, at a face most of all */').replace('#include <roughnessmap_fragment>','#include <roughnessmap_fragment>\n{float R=vPR.x>12.5?0.:vPR.x;roughnessFactor=R<.5?.56:R>7.5&&R<9.5?.16:R>2.5&&R<3.5?.80:R>11.5?.5:vPR.y>17.5&&vPR.y<18.5?.68:R>6.5&&R<7.5?.2:.88;}')};
// one person's wardrobe. hold: standing in a moving train with a hand on something
function outfit(r,seated,hold){const L=[],u=r(),hat=r();let hair=u<.30?'long':u<.62?'crop':u<.77?'swept':u<.87?'tail':u<.97?'curls':null;const face=hair!='long'&&hair!='tail'&&r()<.34;
  if(hat<.22){L.push('beanie');if(hair&&hair!='long')hair='crop'}else if(hat<.30){L.push('cap');if(hair=='curls'||hair=='swept')hair='crop'}else if(r()<.09)L.push('phones');if(hair)L.push(hair);if(face)L.push('beard');const g=r();if(g<.24)L.push('glasses');else if(g<.27)L.push('shades');
  const c=r(),sc=r()<.22;if(c<.28)L.push('jacket');else if(c<.60)L.push('puffer');else if(c<.80)L.push('open','shirt');else L.push('coat','shirt');if(sc)L.push('scarf');else if(c<.28&&r()<.55||c>=.60&&c<.80&&r()<.5)L.push('hood');
  L.push('armL');if(seated){L.push(r()<.46?'phone':'armR');return L}
  const bag=r();if(bag<.34)L.push('pack');if(hold)L.push('pole');else if(bag>.88)L.push('tote','armR');else L.push(r()<.36?'phone':'armR');return L}
// a colour folded into one number (the graphics chip only takes 16 kinds of data per point)
export const fold=c=>c.reduce((a,v)=>a*256+Math.round(Math.sqrt(Math.min(1,Math.max(0,v)))*255),0);
const pick=(l,r)=>l[Math.floor(r()*l.length)],tone=(c,r,k=.22)=>{const v=1+(r()-.5)*k;return c.map(q=>q*v)};
const look=(r,seated,hold)=>{const sk=tone(pick(SKIN,r),r,.16);return{sk,co:tone(pick(COAT,r),r,.3),pa:tone(pick(PANT,r),r,.3),ha:tone(pick(sk[0]<.2&&r()<.9?HAIR.slice(0,3):HAIR,r),r),m:parts(outfit(r,seated,hold)),fat:-.05+.27*r()*r(),seed:r()}};
// someone taking a picture: arms up, camera or phone at the eye
export const shooter=(m,phone)=>(m&~(1<<6|1<<7|1<<13|1<<11))|1<<12|1<<(phone?15:14);
const SALT=Math.floor(Math.random()*1e9),ALL=new Set();
// dress number i of a crowd by hand: {wear:['crop','jacket',…], co, pa, ha, sk}. Whoever is dressed by hand keeps those clothes
export function wear(m,i,o){const A=m.geometry.attributes;(m.userData.kept??=new Set()).add(i);if(o.wear){const q=parts(o.wear);m.at.aA.setZ(i,q[0]);A.aB.setW(i,q[1])}['sk','co','pa','ha'].forEach((k,j)=>{if(o[k])A.aC.array[i*4+j]=fold(o[k])});if(o.fat!=null)A.aB.setX(i,o.fat);for(const k of['aC','aB','aA'])A[k].needsUpdate=true}
// potato graphics: everybody one step plainer
const plain=(m,on)=>{if(!m.userData.copy)shape(m.geometry,m.seated,on&&m.lv<3?m.lv+1:m.lv)};
export const plainer=on=>{for(const m of ALL)plain(m,on)};
// somebody who was only there for a moment (js/traincheck.js)
export const retire=m=>{ALL.delete(m);m.geometry.dispose();m.dispose()};
export function crowdMesh(n,mat,seed=5,seated=false,q=1,hold=0){
  const g=personGeometry(seated,q),at={},C={};
  for(const k of['aC','aB'])g.setAttribute(k,C[k]=new T.InstancedBufferAttribute(new Float32Array(n*4),4));
  for(const[k,q]of[['aA',3],['aL',3],['aD',4]]){at[k]=new T.InstancedBufferAttribute(new Float32Array(n*q),q);at[k].setUsage(T.DynamicDrawUsage);g.setAttribute(k,at[k])}
  const m=new T.InstancedMesh(g,mat,n);m.castShadow=m.receiveShadow=true;m.frustumCulled=false;m.at=at;m.lv=level(q);m.seated=seated;if(SPUD.on)plain(m,1);
  // new clothes, new faces. m.pose(i,mask) may change what somebody is doing with their arms
  m.dress=(r=Math.random)=>{for(let i=0;i<n;i++){const o=look(r,seated,hold&&hold(i));if(m.userData.kept?.has(i))continue;C.aC.setXYZW(i,fold(o.sk),fold(o.co),fold(o.pa),fold(o.ha));C.aB.setXYZW(i,o.fat,o.seed,0,o.m[1]);at.aA.setZ(i,m.pose?m.pose(i,o.m[0]):o.m[0])}for(const k in C)C[k].needsUpdate=true;at.aA.needsUpdate=true};
  m.dress(rng(seed+SALT%99991));ALL.add(m);
  // shadows bend and drop the hidden parts too
  m.customDepthMaterial=new T.MeshDepthMaterial({depthPacking:T.RGBADepthPacking});m.customDepthMaterial.onBeforeCompile=s=>{s.uniforms.uPT=CLOCK;s.vertexShader=s.vertexShader.replace('#include <common>','#include <common>\n'+POSE).replace('#include <begin_vertex>','#include <begin_vertex>\n{vec3 pN=vec3(0.,1.,0.);pose(transformed,pN);}')};m.customDepthMaterial.customProgramCacheKey=()=>'people';return m;
}
// a new ride: everybody goes home and changes
export function newFaces(){for(const m of ALL)if(!m.userData.copy)m.dress()}
// Max graphics: the people near you from the finest sculpt there is
export async function finest(on){if(on&&!SET[0][0])await read('people0.bin');fine=on;for(const m of ALL)if(m.lv==1)shape(m.geometry,m.seated,1)}
// Draws only the people worth drawing from where the camera is: eyes and fingers close by, plainer ones further off, nobody beyond `far`.
export class Nearby{
  constructor(src,seated=false,near=PHONE?26:46,far=460){this.src=src;src.visible=false;const a=PHONE?6:15;this.n1=a*a;this.n2=near*near;this.f2=far*far;this.two=[1,.5,.1].map(q=>{const m=crowdMesh(src.count,src.material,3,seated,q);m.userData.copy=1;shape(m.geometry,seated,m.lv);m.count=0;m.receiveShadow=src.receiveShadow;m.instanceMatrix.setUsage(T.DynamicDrawUsage);return m});this.keys=['aC','aB','aA','aL','aD']}
  update(c){CLOCK.value=performance.now()/1000%3600;const S=this.src,sp=SPUD.on,F2=sp?50*50:this.f2,N1=sp?0:this.n1,N2=sp?100:this.n2,a=S.instanceMatrix.array,n=[0,0,0],w=1-.6*RUSH.value;for(let i=0;i<S.count;i++){const o=i*16,y=a[o+13];if(y<-40)continue;const dx=a[o+12]-c.x,dz=a[o+14]-c.z,d=dx*dx+dz*dz;if(d>F2)continue;const h=d<N1*w?0:d<N2*w?1:2,m=this.two[h],k=n[h]++;m.instanceMatrix.array.set(a.subarray(o,o+16),k*16);for(const q of this.keys){const f=S.geometry.attributes[q],t=m.geometry.attributes[q],z=f.itemSize;for(let j=0;j<z;j++)t.array[k*z+j]=f.array[i*z+j]}}
    this.two.forEach((m,h)=>{m.count=n[h];m.visible=n[h]>0;if(n[h]){m.instanceMatrix.needsUpdate=true;for(const q of this.keys)m.geometry.attributes[q].needsUpdate=true}})}
}
// Everyone on the platforms: waiting, boarding, leaving.
export class Crowd{
  constructor(track,lamps,mat,stations){this.t=track;this.lamps=lamps;const r=rng(23),P=this.p=[];
    stations.forEach((st,k)=>{for(let i=0;i<34;i++)P.push({k,wait:true,s:st.s-60+r()*120,l:st.lat+(st.lat<0?-1:1)*(.75+r()*(st.depth-1.5)),yaw:r()<.75?(st.lat<0?-1.57:1.57)+(r()-.5)*1.1:r()*6.3,h:tall(r),ph:r()*6,on:true});
      for(let i=0;i<16;i++)P.push({k,wait:false,s:st.s,l:st.lat,yaw:0,h:tall(r),ph:r()*6,on:false});
      for(let i=0;i<18;i++)P.push({k,far:true,s:st.s-60+r()*120,l:(st.far??0)-r()*2.6,yaw:-1.57+(r()-.5)*1.6,h:tall(r),ph:r()*6,on:st.far!=null})});
    /* and the ones who only come out when it is busy (js/crowds.js), after all the others so that nobody's number changes */stations.forEach((st,k)=>{for(let i=0;i<SPARE;i++)P.push({k,wait:true,x:1,s:st.s-58+r()*116,l:st.lat+(st.lat<0?-1:1)*(.75+r()*(st.depth-1.5)),yaw:r()<.75?(st.lat<0?-1.57:1.57)+(r()-.5)*1.1:r()*6.3,h:tall(r),ph:r()*6,on:true})});
    this.st=stations;this.m=crowdMesh(P.length,mat);P.forEach((p,i)=>this.put(p,i));this.flush()}
  // everybody has a place: from now on the crowd level decides how many of them show up
  gather(ok/* a line that has placed everybody itself says which places are free; then they are only moved apart */){ok?this.apart(ok):this.spread();return gather(this,wear)}
  apart(ok){const T_=[],R=rng(77);this.p.forEach((p,i)=>{if(!(p.wait||p.far)||!p.on)return;const q=this.st[p.k],e=p.far?q.far:q.lat,g=p.far?-1:e<0?-1:1,s0=p.s,l0=p.l,fits=(s,l)=>ok(p.k,s,l)&&!T_.some(o=>o[0]==p.k&&Math.abs(o[1]-s)<.72&&Math.hypot(o[1]-s,o[2]-l)<.72),back=(l0-e)*g;let l=back>=0&&back<.95?e+g*(.95+R()*Math.min(.7,Math.max(.05,(q.depth||3)-1.3))):l0,s=s0;for(let t=1;t<40&&!fits(s,l);t++){s=s0+(t%2?-1:1)*t*.3;if(t>20&&back<3)l=e+g*(.95+R()*Math.max(.1,(p.far?2.6:q.depth||3)-1.3))}if(fits(s,l)){p.s=s;p.l=l;T_.push([p.k,s,l])}else p.on=false;this.put(p,i)})}
  // Where people wait: all along the platform, behind the yellow strip (0.61 m wide) and never inside each other. With a plan of the floor every place is one a person can stand on
  spread(){const EDGE=.95,GAP=.72;this.st.forEach((q,k)=>{const F=this.fl?.[k],R=rng(311+k*17),z=q.lat<0?-1:1,mine=this.p.filter(p=>p.k==k&&(p.wait||p.far)),taken=[];
      const clash=(s,l,g)=>taken.some(o=>Math.abs(o[0]-s)<g&&Math.hypot(o[0]-s,o[1]-l)<g),clean=(s,l)=>{const c=q.clear,h=q.posts;if(!F&&c&&s-q.s>c[0]&&s-q.s<c[1]&&(c[2]<0?l<c[2]:l>c[2]))return false;if(!F&&h){const u=(((s-h[0])%h[1])+h[1])%h[1];if(Math.min(u,h[1]-u)<1&&Math.abs(l-h[2])<.8)return false}return true};
      for(const set of[mine.filter(p=>p.wait&&!p.x),mine.filter(p=>p.x),mine.filter(p=>p.far)]){if(!set.length)continue;const far=!!set[0].far;if(far&&q.far==null)continue;const e=far?q.far:q.lat,g=far?-1:z,deep=far?2.6:Math.max(EDGE+.5,q.depth-.3),fl=far?null:F;
        let a=1e9,b=-1e9,ok=null;if(fl){ok=[];for(let i=0;i<fl.ok.length;i++){if(!fl.ok[i]||fl.shut.has(i)||fl.tight[i])continue;const[s,l]=fl.at(i),o=(l-e)*g;if(o<EDGE||o>deep||Math.abs(s)>62)continue;ok.push([s+q.s,l]);a=Math.min(a,s+q.s);b=Math.max(b,s+q.s)}}else for(const p of set){const s=p.o?p.o.s:p.s;a=Math.min(a,s);b=Math.max(b,s)}
        /* nobody at the two ends */if(b-a>30){const c=Math.min(9,(b-a)*.1);a+=c;b-=c;ok=ok&&ok.filter(c=>c[0]>=a&&c[0]<=b)}if(ok&&ok.length<12)continue;
        // one stretch of platform each, dealt out in no order, so that nobody's number says where they stand
        const n=set.length,deal=set.map((_,i)=>i);for(let i=n-1;i>0;i--){const j=Math.floor(R()*(i+1));[deal[i],deal[j]]=[deal[j],deal[i]]}
        set.forEach((p,i)=>{const u=a+(deal[i]+R())/n*(b-a);let at=null;for(let t=0;t<60&&!at;t++){const w=1+t*.35;let s,l;if(ok){const near=ok[Math.floor(R()*ok.length)];if(Math.abs(near[0]-u)>w*2&&t<59)continue;s=near[0]+(R()-.5)*.3;l=near[1]+(R()-.5)*.2;if(!fl.free(s-q.s,l)||(l-e)*g<EDGE)continue}else{s=Math.max(a,Math.min(b,u+(R()-.5)*w));l=e+g*(EDGE+R()*(deep-EDGE))}if(clean(s,l)&&!clash(s,l,t<45?GAP:.5))at=[s,l]}
          if(!at&&ok){let d=1e9;for(const c of ok){const m=Math.abs(c[0]-u);if(m<d&&!clash(c[0],c[1],.5)){d=m;at=c}}}
          if(at){taken.push(at);if(p.o){p.o.s=at[0];p.o.l=at[1]}if(!p.go){p.s=at[0];p.l=at[1]}}})}})}
  // the plans of the floors have arrived: everybody who stood in a wall or past the end of the platform finds a better place
  plan(get){this.fl=this.st.map((q,k)=>get(k+':'+q.name));this.spread();this.p.forEach((p,i)=>{if(this.fl[p.k]&&p.on&&!p.go)this.put(p,i)});this.flush();for(const p of this.p)if(p.o&&this.fl[p.k]&&!p.far){const s0=this.st[p.k].s,f=this.fl[p.k];if(!f.free(p.o.s-s0,p.o.l)){const n=f.near(p.o.s-s0,p.o.l,40);if(n>=0){const q=f.at(n);p.o.s=q[0]+s0;p.o.l=q[1]}}}}
  put(p,i){const m=this.m;if(!p.on){m.setMatrixAt(i,M(0,-500,0));return}const fl=p.far?null:this.fl?.[p.k];if(fl&&!p.go){const s0=this.st[p.k].s;if(!fl.free(p.s-s0,p.l)){const n=fl.near(p.s-s0,p.l,40);if(n>=0){const q=fl.at(n);p.s=q[0]+s0+Math.sin(i*7.7)*.2;p.l=q[1]+Math.sin(i*3.1)*.15}}}const c=fl?null:this.st[p.k].clear;if(c&&p.s-this.st[p.k].s>c[0]&&p.s-this.st[p.k].s<c[1])p.l=c[2]<0?Math.max(p.l,c[2]):Math.min(p.l,c[2]);const h=fl?null:this.st[p.k].posts;let l=p.l;if(h){const u=(((p.s-h[0])%h[1])+h[1])%h[1],e=Math.min(u,h[1]-u);if(e<1.3){const w=.80*Math.min(1,(1.3-e)/.7),q=l-h[2];if(Math.abs(q)<w)l=h[2]+(q<0?-w:w)}}const f=this.t.frame(p.s),y=f.y+(p.y??1.165),x=f.x+f.rx*l,z=f.z+f.rz*l;m.setMatrixAt(i,M(x,y,z,Math.atan2(-f.tx,-f.tz)+p.yaw,0,0,p.h));
    const o=this.lamps.at(x,y+1.3,z,this.o||(this.o=[]));m.at.aL.setXYZ(i,o[0],o[1],o[2]);m.at.aD.setXYZW(i,o[3],o[4],o[5],this.lamps.sky(x,z));stride(m.at,i,p.ph,p.go?p.A||0:0)}
  flush(){this.m.instanceMatrix.needsUpdate=true;for(const k in this.m.at)this.m.at[k].needsUpdate=true}
  // the far side of a station with platforms on both sides
  openLeft(k,doors){const L=this.st[k].far;this.p.forEach(p=>{if(p.k!=k||!p.far||p.go||!p.on||Math.random()<.45)return;const d=doors.reduce((a,b)=>Math.abs(b-p.s)<Math.abs(a-p.s)?b:a);p.go={d,t:2.2+Math.random()*2.4,to:L+.9,left:true}})}
  open(k,doors,last=false/* the last stop: people only get off */){
    {/* how many leave here, and how many are left (js/crowds.js) */const N=this.lo??=(()=>{const o=[];for(const s of this.st){if(o.includes(s.name))break;o.push(s.name)}return loads(o)})(),q=N[k];LOAD.off=16;if(q){setLoad(q.was,last?0:q.now);LOAD.off=Math.max(last?10:1,Math.min(last?46:16,Math.round(q.off*(last?150:110))))}
      for(const p of this.p)if(p.lent!=null&&!last){p.k=p.lent;p.lent=null;p.on=false;p.go=null}if(last){/* everybody out: the ones who never leave a train at the other stations help */let n=LOAD.off-this.p.filter(p=>p.k==k&&!p.wait&&!p.far&&!p.on).length;for(const p of this.p)if(n>0&&p.k!=k&&!p.wait&&!p.far&&!p.on&&!p.go){p.lent??=p.k;p.k=k;n--}}}let outs=LOAD.off;const side=this.st[k].lat,z=side<0?-1:1,F=this.fl?.[k];let n=0;this.p.forEach(p=>{if(p.k!=k||p.far)return;const d=doors.reduce((a,b)=>Math.abs(b-p.s)<Math.abs(a-p.s)?b:a);if(p.wait&&p.on){if(last)return;const late=Math.random()<.10,e=d+(Math.random()-.5)*.6;let way=null;if(F){/* the way round a wall can be long: then another door, and if that is no nearer either, the next train (Bowdoin waited a minute for somebody 80 m away) */let L=1e9;for(const c of[e,...doors.filter(q=>q!=d&&Math.abs(q-p.s)<24)]){const w=this.round(k,F,p.s,p.l,c,side+.75*z,[c,side-.9*z]);if(!w)continue;let x=p.s,y=p.l,l=0;for(const q of w){l+=Math.hypot(q[0]-x,q[1]-y);[x,y]=q}if(l<L){L=l;way=w}if(L<14)break}if(L>18)return}else if(Math.abs(d-p.s)>20)return;p.go={d:e,t:late?6+Math.random()*2:2.4+Math.random()*2.4,to:side-.9*z,run:late,way};n++}else if(!p.wait&&!p.on&&outs-->0){const q=doors[Math.floor(Math.random()*doors.length)];p.on=true;p.s=q+(Math.random()-.5)*.5;p.l=side-.9*z;const e=Math.random()<.5?-1:1;p.go={out:true,t:.3+Math.random()*(last?1.5+LOAD.off*.14:2.4),e:p.s+e*(6+Math.random()*16),to:side+z*(1.6+Math.random()*(this.st[k].depth-2.4))};
      if(F){const s0=this.st[k].s,q0=[q,side+.75*z],t=F.some(q-s0,side,4,20,side)||F.some(q-s0,side,0,40,side),w=t&&this.round(k,F,...q0,t[0]+s0,t[1]);p.go.way=[q0,...(w||[])]}else{/* no plan of this station: never past its ends */const h=(this.st[k].h||110)/2-3,s0=this.st[k].s;p.go.e=Math.max(s0-h,Math.min(s0+h,p.go.e))}}});return n}
  round(k,F,s,l,s1,l1,last){const s0=this.st[k].s,w=F.way(s-s0,l,s1-s0,l1);if(!w)return last?[last]:null;const o=w.slice(1).map(q=>[q[0]+s0,q[1]]);if(last)o.push([s1,l1],last);return o}
  update(dt){easeLoad(dt);let ch=false,busy=0;this.p.forEach((p,i)=>{const g=p.go;if(!g)return;ch=true;if((g.t-=dt)>0){this.put(p,i);if(!g.out)busy++;return}// nobody is at full speed at once, nobody stops dead, and no two people walk alike
      p.pace??=.90+(Math.abs(Math.sin(i*12.9898)*43758.5453)%1)*.28;let goal=(g.run?2.9:1.45)*p.pace;const a=g.way?.length?[g.way[0][0]-p.s,g.way[0][1]-p.l]:null;if(g.out){const L=g.way?g.way.length==1?Math.hypot(...a):9:Math.abs(g.e-p.s)+Math.abs(g.to-p.l);goal*=Math.max(.22,Math.min(1,L/.7))}
      p.v=(p.v||0)+Math.max(-4*dt,Math.min(2.8*dt,goal-(p.v||0)));const go=(want)=>{const q=p.v*turn(p,want,dt);p.ph+=q*dt*STEP(g.run)/p.h;p.A=(g.run?.72:.42)*Math.min(1,.12+q/(g.run?2.4:1.2));return q*dt};
      if(g.way){let m=a&&Math.hypot(...a)>.02?go(Math.atan2(-a[1],a[0])):p.v*dt;while(m>0&&g.way.length){const[a,b]=g.way[0],x=a-p.s,y=b-p.l,L=Math.hypot(x,y);if(L<=m){p.s=a;p.l=b;m-=L;g.way.shift()}else{p.s+=x/L*m;p.l+=y/L*m;m=0}}if(!g.out)busy++;if(!g.way.length){if(!g.out)p.on=false;p.go=null;p.v=0}this.put(p,i);return}
      let ts,tl;
      const z=this.st[p.k].lat<0?-1:1;if(g.out){ts=(p.l-g.to)*z<-.15?p.s:g.e;tl=g.to}else{const far=Math.abs(p.s-g.d)>.35;ts=g.d;tl=far?g.left?Math.min(this.st[p.k].far-.6,Math.max(p.l,this.st[p.k].far-1.3)):z<0?Math.min(this.st[p.k].lat-.9,Math.max(p.l,this.st[p.k].lat-1.3)):Math.max(this.st[p.k].lat+.9,Math.min(p.l,this.st[p.k].lat+1.3)):g.to;busy++}
      const ds=ts-p.s,dl=tl-p.l,L=Math.hypot(ds,dl),v=L>.01?go(Math.atan2(-dl,ds)):.01;if(L<v*1.2+.002){if(g.out){if((p.l-g.to)*z>=-.2&&Math.abs(p.s-g.e)<.2){p.go=null;p.v=0}}else if(Math.abs(p.l-g.to)<.12){p.on=false;p.go=null;p.v=0}else{p.l=tl;p.s=ts}}else{p.s+=ds/L*v;p.l+=dl/L*v}
      this.put(p,i)});if(ch)this.flush();return busy}
}

// Somebody who never moves, melted into another mesh: the same shapes as everyone else, coloured point by point. b = a collector with add(geometry, matrix, colour)
const bits={};let made=0;
const split=(s,l)=>bits[s+','+l]??=SET[+s][l].runs.map(([p,a,n])=>{const q=SET[+s][l],I=q.I.array.subarray(a,a+n);let lo=1e9,hi=0;for(const v of I){if(v<lo)lo=v;if(v>hi)hi=v}const g=new T.BufferGeometry(),c=hi-lo+1;g.setAttribute('position',new T.BufferAttribute(q.P.array.subarray(lo*3,lo*3+c*3),3));g.setAttribute('normal',new T.BufferAttribute(q.N.array.subarray(lo*3,lo*3+c*3),3,true));g.setIndex(Array.from(I,v=>v-lo));return{p,g,c,R:q.R.array.subarray(lo*4),T:q.T.array.subarray(lo*4)}});
// The face of a statue: eyes, brows and lips as small pieces laid on the skin. They used to have none, and a trolley full of blank faces is a horror movie
const faces={};function features(s,l){return faces[s+','+l]??=(()=>{const q=SET[+s][l],P=q.P.array,I=q.I.array,up=s?1.255:1.675,F=[];for(const[p,a,n]of q.runs)if(!p)for(let i=a;i<a+n;i+=3){const t=[I[i],I[i+1],I[i+2]];if(t.every(v=>{const R=q.R.array[v*4];return(R<1||R>12)&&Math.abs(P[v*3])<.06&&Math.abs(P[v*3+1]-up+.03)<.08&&P[v*3+2]<-.02}))F.push(t.map(v=>[P[v*3],P[v*3+1]-up,-P[v*3+2]]))}
  const skin=(x,y)=>{let z=.06;for(const[a,b,c]of F){const d=(b[1]-c[1])*(a[0]-c[0])+(c[0]-b[0])*(a[1]-c[1]);if(Math.abs(d)<1e-10)continue;const u=((b[1]-c[1])*(x-c[0])+(c[0]-b[0])*(y-c[1]))/d,v=((c[1]-a[1])*(x-c[0])+(a[0]-c[0])*(y-c[1]))/d,w=1-u-v;if(u>-.02&&v>-.02&&w>-.02)z=Math.max(z,u*a[2]+v*b[2]+w*c[2])}return z};
  // a flat outline, laid over the skin as a fan that stands off by o
  const lay=(L,o)=>{const p=[],n=[],ix=[];for(const c of L){const k=p.length/3,mx=c.reduce((a,v)=>a+v[0],0)/c.length,my=c.reduce((a,v)=>a+v[1],0)/c.length;for(const[x,y]of[[mx,my],...c]){p.push(x,y+up,-skin(x,y)-o);const h=[x*6,.15,-1],m=Math.hypot(...h);n.push(h[0]/m,h[1]/m,h[2]/m)}let A=0;for(let i=0;i<c.length;i++){const a=c[i],b=c[(i+1)%c.length];A+=a[0]*b[1]-b[0]*a[1]}for(let i=0;i<c.length;i++){const a=k+1+i,b=k+1+(i+1)%c.length;A>0?ix.push(k,b,a):ix.push(k,a,b)}}const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.setAttribute('normal',new T.Float32BufferAttribute(n,3));g.setIndex(ix);return g};
  const two=f=>[f(1),f(-1)],oval=(x,y,a,b,n=8)=>Array.from({length:n},(_,i)=>[x+Math.cos(i/n*6.283)*a,y+Math.sin(i/n*6.283)*b]),band=(x0,x1,n,hi,lo)=>{const A=[],B=[];for(let i=0;i<=n;i++){const t=i/n,x=x0+(x1-x0)*t;A.push([x,hi(t)]);B.unshift([x,lo(t)])}return A.concat(B)},mir=(c,g)=>c.map(([x,y])=>[x*g,y]),arc=t=>4*t*(1-t);
  return{lash:lay(two(g=>mir(band(.0165,.0465,5,t=>.0015+.0082*arc(t),t=>.0005+.0045*arc(t)),g)),.0022),white:lay(two(g=>mir(band(.0175,.0450,5,t=>.0005+.0058*arc(t),t=>-.0005-.0046*arc(t)),g)),.0014),iris:lay(two(g=>oval(.0310*g,.0008,.0058,.0056)),.0020),pupil:lay(two(g=>oval(.0310*g,.0008,.0026,.0026,6)),.0025),brow:lay(two(g=>mir(band(.0125,.0480,5,t=>.0205+.0050*arc(t)-.0030*t,t=>.0155+.0060*arc(t)-.0015*t),g)),.0018),lip:lay([band(-.0230,.0230,6,t=>-.0722+.0062*arc(t),t=>-.0722-.0005),band(-.0210,.0210,6,t=>-.0726,t=>-.0726-.0080*arc(t))],.0016),line:lay([band(-.0235,.0235,6,t=>-.0715,t=>-.0729)],.0024)}})()}
export function statue(b,r,mt,seated,q=.55,coat){r=rng(Math.floor(r()*1e6)+SALT%99991+7*made++);const o=look(r,seated,0),W=[o.sk,coat||o.co,o.pa,o.ha,[.02,.02,.021],pick(ACC,r),[.5,.46,.38],[.5,.7,.95],[1,1,1],pick(IRIS,r),pick(SHIRT,r),[.42,.41,.39],pick(SHOE,r)];
  {const f=features(seated,q>=.4?4:2),k=o.sk,d=Math.max(...k)<.25?1.5:1;b.add(f.white,mt,[.50,.47,.44]);b.add(f.iris,mt,W[9].map(v=>v*.8));b.add(f.pupil,mt,[.01,.01,.01]);b.add(f.lash,mt,k.map(v=>v*.16));b.add(f.brow,mt,k.map((v,i)=>v*.25+o.ha[i]*.45));b.add(f.lip,mt,[k[0]*.92*d,k[1]*.62*d,k[2]*.62*d]);b.add(f.line,mt,k.map(v=>v*.34))}
  for(const e of split(seated,q>=.4?4:2)){if(e.p&&!has(o.m,e.p))continue;const at=b.f?b.n:b.p.length/3;b.add(e.g,mt,[1,1,1]);for(let i=0;i<e.c;i++){const R=e.R[i*4]>12?0:e.R[i*4],c=W[R],h=R?0:e.T[i*4+3]/255;for(let k=0;k<3;k++){const v=(c[k]*(1-h)+o.ha[k]*h)*(R==7?1:e.T[i*4+k]/160);if(b.f)b.f[(at+i)*11+8+k]=v;else b.c[(at+i)*3+k]=v}}}}
