import{PHONE}from'./phone.js';import{RUSH}from'./fade.js';import * as T from 'three';
import{Builder,M,rng}from './geo.js';
// A person built from smooth lofted tubes. Clothes, bags and hair are separate parts that each instance switches on or off.
// aR = (region, swing, pivotY, part). Regions: 0 skin, 1 coat, 2 trousers, 3 hair, 4 shoes/black, 5 accent, 6 pale, 7 phone screen.
// Parts: 0 everyone, 1 backpack, 2 beanie, 3 long hair, 4 long coat, 5 scarf, 6 right arm down, 7 right arm with phone, 8 hood, 9 short hair, 10 cap, 11 tote bag, 12 both arms up to the eye, 13 left arm down, 14 camera, 15 phone held sideways.
export function personGeometry(seated=false,q=1){
  const b=new Builder(),RR=[],put=(g,m,r,sw=0,pv=0,part=0)=>{const a=b.p.length/3;b.add(g,m);for(let i=a;i<b.p.length/3;i++)RR.push(r,sw,pv,part)},I=new T.Matrix4();
  const cr=(a,b,c,d,t)=>.5*(2*b+(c-a)*t+(2*a-5*b+4*c-d)*t*t+(3*b-a-3*c+d)*t*t*t);
  // tube through [x,y,z,rx,rz] points; e < 1 squares the section off
  const tube=(pts,r,{sw=0,pv=0,part=0,n=12,sub=2,e=1,cap=true}={})=>{n=Math.max(6,Math.round(n*q));sub=q<1?1:sub;const L=[];if(cap)pts=[[...pts[0].slice(0,3),.004,.004],...pts,[...pts[pts.length-1].slice(0,3),.004,.004]];
    for(let i=0;i<pts.length-1;i++)for(let k=0;k<sub;k++){const t=k/sub,P=[pts[Math.max(0,i-1)],pts[i],pts[i+1],pts[Math.min(pts.length-1,i+2)]];L.push(P[0].map((_,c)=>c<3?cr(P[0][c],P[1][c],P[2][c],P[3][c],t):P[1][c]+(P[2][c]-P[1][c])*t))}L.push(pts[pts.length-1]);
    const V=[],ix=[],X=new T.Vector3(),Y=new T.Vector3(),t=new T.Vector3();L.forEach((p,i)=>{let a=L[Math.max(0,i-1)],c=L[Math.min(L.length-1,i+1)];if(cap&&i<=sub){a=L[sub];c=L[sub+1]}if(cap&&i>=L.length-1-sub){a=L[L.length-2-sub];c=L[L.length-1-sub]}t.set(c[0]-a[0],c[1]-a[1],c[2]-a[2]).normalize();X.set(1,0,0).addScaledVector(t,-t.x).normalize();Y.crossVectors(t,X);
      for(let k=0;k<n;k++){const w=k/n*Math.PI*2,co=Math.cos(w),si=Math.sin(w),u=Math.sign(co)*Math.pow(Math.abs(co),e)*p[3],v=Math.sign(si)*Math.pow(Math.abs(si),e)*p[4];V.push(p[0]+X.x*u+Y.x*v,p[1]+X.y*u+Y.y*v,p[2]+X.z*u+Y.z*v)}});
    for(let i=0;i<L.length-1;i++)for(let k=0;k<n;k++){const a=i*n+k,c=i*n+(k+1)%n;ix.push(a,c,a+n,c,c+n,a+n)}
    const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(V,3));g.setIndex(ix);g.computeVertexNormals();put(g,I,r,sw,pv,part)};
  const ball=(x,y,z,a,c,d,r,part=0,w=10,h=8,f)=>{const g=new T.SphereGeometry(1,Math.max(6,Math.round(w*q)),Math.max(4,Math.round(h*q)));if(f){const P=g.attributes.position;for(let i=0;i<P.count;i++){const v=f(P.getX(i),P.getY(i),P.getZ(i));P.setXYZ(i,...v)}g.computeVertexNormals()}put(g,new T.Matrix4().compose(new T.Vector3(x,y,z),new T.Quaternion(),new T.Vector3(a,c,d)),r,0,0,part)};
  const y=seated?-.42:0,U=a=>a.map(p=>[p[0],p[1]+y,p[2],p[3],p[4]]);
  // jacket and hips
  tube(U([[0,.80,0,.182,.132],[0,.84,0,.190,.137],[0,.97,0,.180,.130],[0,1.10,-.003,.166,.116],[0,1.24,-.008,.184,.122],[0,1.34,-.004,.200,.116],[0,1.415,.002,.185,.098],[0,1.462,.006,.118,.078],[0,1.488,.006,.072,.066]]),1,{n:18,cap:true});
  tube(U([[0,.90,0,.160,.114],[0,.80,0,.165,.116],[0,.755,0,.13,.10]]),2,{n:14});
  tube(U([[0,1.455,.008,.084,.078],[0,1.500,.002,.080,.076],[0,1.525,.002,.070,.068]]),1,{n:14,cap:false}); // collar
  tube(U([[0,1.44,.004,.052,.052],[0,1.52,-.002,.050,.052],[0,1.60,-.006,.050,.056]]),0,{n:10,cap:false});
  // head: chin to crown, then features
  tube(U([[0,1.541,-.052,.028,.026],[0,1.558,-.040,.047,.052],[0,1.592,-.022,.064,.078],[0,1.635,-.009,.0725,.093],[0,1.690,.000,.0775,.101],[0,1.735,.004,.074,.097],[0,1.768,.006,.056,.074],[0,1.783,.006,.028,.036]]),0,{n:18});
  if(q>=.6){ball(0,1.638+y,-.105,.0125,.022,.017,0,0,8,6,(X,Y,Z)=>[X*(1-.45*Y),Y,Z*(1-.55*Y)]);ball(0,1.592+y,-.0985,.022,.0055,.006,8,0,8,5);for(const s of[-1,1]){ball(s*.029,1.668+y,-.0945,.0125,.0068,.006,6,0,8,6);ball(s*.029,1.668+y,-.0995,.0058,.0062,.003,4,0,6,5);ball(s*.029,1.688+y,-.0985,.0165,.0036,.006,3,0,8,4);ball(s*.077,1.645+y,.004,.011,.027,.017,0,0,8,6)}}
  // hair: a cap that sits closer to the head below the hairline
  const line=(f,b)=>(X,Y,Z)=>{const l=Z<0?f*Math.min(1,-Z*1.6)+(1-Math.min(1,-Z*1.6))*(b*.35):b*Math.min(1,Z*1.4)+(1-Math.min(1,Z*1.4))*(b*.35),k=Y<l?.80:1;return[X*k,Math.max(Y,l-.25)*k,Z*k]};
  ball(0,1.692+y,.007,.0865,.104,.113,3,9,20,16,line(.42,-.75));ball(0,1.692+y,.009,.090,.108,.116,3,3,20,16,line(.42,-.8));
  tube(U([[0,1.745,.055,.070,.040],[0,1.66,.070,.091,.052],[0,1.56,.070,.094,.050],[0,1.45,.092,.088,.040],[0,1.385,.105,.070,.026]]),3,{part:3,n:14});
  ball(0,1.700+y,.006,.0925,.118,.119,5,2,20,14,line(.16,-.30));tube(U([[0,1.700,.004,.091,.114],[0,1.722,.004,.0945,.1175],[0,1.742,.005,.090,.112]]),5,{part:2,n:20,cap:false});
  ball(0,1.700+y,.006,.0900,.105,.115,5,10,20,14,line(.22,-.10));tube(U([[0,1.722,-.09,.070,.008],[0,1.716,-.14,.066,.007],[0,1.708,-.178,.045,.006]]),5,{part:10,n:12});
  tube(U([[0,1.448,.012,.100,.092],[0,1.480,.004,.098,.094],[0,1.515,.000,.086,.086]]),5,{part:5,n:16,e:.9});tube(U([[.045,1.475,-.085,.030,.012],[.05,1.36,-.128,.034,.012],[.052,1.20,-.136,.036,.011]]),5,{part:5,n:8});
  tube(U([[0,1.50,.055,.095,.045],[0,1.455,.085,.115,.055],[0,1.39,.100,.080,.040]]),1,{part:8,n:14});
  const boot=(x,z,sw,h=0)=>{tube([[x,.052+h,z+.075,.034,.040],[x,.056+h,z+.01,.041,.048],[x,.046+h,z-.075,.045,.036],[x*1.04,.038+h,z-.150,.036,.024]],4,{sw,pv:.88,n:10});tube([[x,.012+h,z+.082,.036,.011],[x,.012+h,z-.05,.046,.011],[x*1.04,.012+h,z-.165,.036,.010]],4,{sw,pv:.88,n:8})};
  const hand=(x,yy,z,o={},d=-1)=>{tube([[x,yy,z,.021,.027],[x,yy+d*.045,z-.006,.022,.036],[x,yy+d*.095,z-.014,.015,.030],[x,yy+d*.125,z-.024,.010,.020]],0,{n:8,...o});tube([[x,yy+d*.02,z-.022,.010,.012],[x-.004*Math.sign(x),yy+d*.065,z-.045,.009,.010]],0,{n:6,...o})};
  for(const s of[-1,1]){
    if(seated){tube([[s*.088,.44,.02,.088,.085],[s*.095,.47,-.16,.084,.080],[s*.10,.475,-.36,.066,.066],[s*.10,.44,-.43,.062,.062],[s*.10,.25,-.45,.056,.060],[s*.10,.10,-.45,.050,.055]],2,{n:12});boot(s*.10,-.46,0);
      tube(U([[s*.185,1.395,.004,.058,.062],[s*.222,1.27,.01,.054,.058],[s*.232,1.13,-.03,.047,.050],[s*.190,1.04,-.15,.043,.043],[s*.120,.995,-.25,.036,.036]]),1,{n:10});tube(U([[s*.115,.990,-.255,.024,.022],[s*.08,.975,-.30,.034,.020],[s*.05,.965,-.34,.022,.014]]),0,{n:8})}
    else{tube([[s*.085,.90,.004,.092,.108],[s*.088,.78,.002,.090,.104],[s*.092,.62,-.004,.074,.084],[s*.094,.49,-.010,.062,.068],[s*.094,.36,.008,.060,.066],[s*.092,.20,.014,.054,.060],[s*.092,.085,.012,.057,.066]],2,{sw:s,pv:.88,n:12});boot(s*.092,.012,s);
      const o={part:s>0?6:13};tube([[s*.158,1.405,.004,.052,.058],[s*.194,1.325,.006,.053,.059],[s*.212,1.21,.012,.048,.053],[s*.222,1.11,.012,.044,.048],[s*.220,1.00,-.008,.041,.044],[s*.213,.905,-.034,.037,.041]],1,{sw:-s,pv:1.39,n:12,...o});hand(s*.212,.905,-.036,{sw:-s,pv:1.39,...o})}
  }
  if(!seated&&q>=1){const o={part:12};for(const s of[-1,1]){tube([[s*.158,1.405,.004,.052,.058],[s*.205,1.33,-.04,.052,.056],[s*.215,1.29,-.12,.047,.050],[s*.175,1.40,-.20,.042,.042],[s*.120,1.535,-.215,.037,.037]],1,{n:12,...o});hand(s*.105,1.55,-.215,{...o},1)}
    const bx=(w,h,d,x,Y,z,g,part)=>put(new T.BoxGeometry(w,h,d),new T.Matrix4().makeTranslation(x,Y,z),g,0,0,part);bx(.135,.092,.055,0,1.655,-.165,4,14);bx(.055,.03,.045,0,1.713,-.165,4,14);const cyl=(r,l,z,g,part)=>put(new T.CylinderGeometry(r,r,l,18),new T.Matrix4().compose(new T.Vector3(0,1.652,z),new T.Quaternion().setFromEuler(new T.Euler(Math.PI/2,0,0)),new T.Vector3(1,1,1)),g,0,0,part);cyl(.038,.10,-.24,4,14);cyl(.042,.018,-.292,4,14);cyl(.030,.004,-.302,5,14);
    bx(.160,.078,.010,0,1.655,-.225,4,15);put(new T.PlaneGeometry(.150,.068),new T.Matrix4().makeTranslation(0,1.655,-.2195),7,0,0,15)}
  if(!seated){const o={part:7};tube([[.158,1.405,.004,.052,.058],[.196,1.31,.010,.053,.058],[.214,1.19,.010,.048,.052],[.210,1.115,-.035,.047,.047],[.175,1.135,-.140,.041,.041],[.125,1.185,-.225,.036,.036]],1,{n:12,...o});hand(.118,1.195,-.235,o,1);put(new T.BoxGeometry(.070,.145,.010),new T.Matrix4().compose(new T.Vector3(.092,1.285,-.272),new T.Quaternion().setFromEuler(new T.Euler(-.55,.15,0)),new T.Vector3(1,1,1)),4,0,0,7);put(new T.PlaneGeometry(.062,.132),new T.Matrix4().compose(new T.Vector3(.092,1.2885,-.2660),new T.Quaternion().setFromEuler(new T.Euler(-.55,.15,0)),new T.Vector3(1,1,1)),7,0,0,7);
    tube([[0,.99,0,.181,.131],[0,.82,0,.202,.151],[0,.62,.004,.212,.160],[0,.56,.004,.214,.162],[0,.555,.004,.150,.11]],1,{part:4,n:18,cap:false});
    tube([[0,1.055,.175,.110,.062],[0,1.08,.190,.142,.082],[0,1.20,.200,.150,.092],[0,1.34,.190,.142,.078],[0,1.415,.165,.105,.050]],5,{part:1,n:16,e:.62});tube([[0,1.10,.275,.100,.030],[0,1.18,.285,.108,.034],[0,1.245,.275,.100,.026]],5,{part:1,n:12,e:.55});
    for(const s of[-1,1])tube([[s*.090,1.12,.19,.016,.010],[s*.150,1.12,.09,.016,.010],[s*.178,1.13,.0,.012,.016],[s*.140,1.15,-.098,.020,.010],[s*.122,1.28,-.132,.021,.009],[s*.112,1.40,-.100,.021,.009],[s*.110,1.462,-.01,.021,.010],[s*.100,1.41,.105,.020,.010],[s*.085,1.36,.19,.018,.010]],4,{part:1,n:6});
    tube([[-.285,.52,-.03,.045,.150],[-.285,.54,-.03,.055,.165],[-.280,.70,-.03,.045,.170],[-.270,.80,-.03,.022,.165]],6,{part:11,n:14,e:.6});for(const z of[-.12,.06])tube([[-.268,.79,z,.007,.012],[-.240,.95,-.03+(z+.03)*.4,.007,.012]],4,{part:11,n:6})}
  const g=b.geometry();g.deleteAttribute('uv');g.deleteAttribute('color');g.setAttribute('aR',new T.Float32BufferAttribute(RR,4));return g;
}
const COAT=[0x1d2733,0x3a3f45,0x5e2326,0x26402f,0x8a7a5e,0x121417,0x2c4268,0x8d8c86,0x46304a,0x9a5230,0xb9b09c,0x202226,0x4a4f38,0x15181c],PANT=[0x15181d,0x23304a,0x2e2a26,0x3b4048,0x0d0e10,0x5a5142,0x31435f],SKIN=[0xc08a6c,0xa86f50,0x84523a,0x543524,0xc99a7c,0x9c6746],HAIR=[0x14100e,0x2c1c12,0x4e3420,0x8a6a42,0x77756f,0x0a0a0c];
const swingV=`{float r=aR.y*aA.x;if(mod(floor(aA.z/16.+.001),2.)>.5&&aR.x>1.5)r*=.55;float c=cos(r),s=sin(r);vec3 q=transformed-vec3(0.,aR.z,0.);if(aR.y!=0.)transformed=vec3(q.x,c*q.y-s*q.z+aR.z,s*q.y+c*q.z);transformed.y+=aA.y;
 if(aR.w>.5&&mod(floor(aA.z/exp2(aR.w)+.001),2.)<.5)transformed=vec3(0.,1.2,0.);vPQ=position;vPR=aR.x;
 vP=aR.x<.5?aSk:aR.x<1.5?aCo:aR.x<2.5?aPa:aR.x<3.5?aHa:aR.x<4.5?vec3(.022,.021,.021):aR.x<5.5?mix(aCo.gbr,aPa.brg,.35)*.9+.012:aR.x<6.5?vec3(.55,.52,.46):aR.x<7.5?vec3(.5,.7,.95):aSk*vec3(.62,.40,.38);}`;
// cloth folds, zips, pockets and a little shading where layers meet, worked out per pixel
const cloth=`{vec3 k=vPQ;float f=1.;if(vPR>.5&&vPR<2.5){float a=sin(k.y*38.+sin(k.x*21.+k.z*17.)*2.1)*sin(k.x*27.-k.y*13.+k.z*31.);f=1.+.13*a;f*=vPR<1.5?mix(.72,1.,smoothstep(.55,.95,k.y)):1.;
  if(vPR<1.5&&k.z<-.03&&abs(k.x)<.16){f*=1.-.55*smoothstep(.0055,.003,abs(k.x));f*=1.-.4*smoothstep(.006,.003,abs(abs(k.x)-.085-(k.y-.95)*.25))*step(.90,k.y)*step(k.y,1.02);}
  if(vPR<1.5)f*=1.-.3*smoothstep(.02,.0,abs(abs(k.x)-.178))*step(k.y,1.33)*step(1.0,k.y);if(vPR>1.5)f*=1.-.25*smoothstep(.004,.001,abs(k.x*k.x*sign(k.x)-sign(k.x)*.0225));}
  if(vPR>2.5&&vPR<3.5)f=.8+.35*sin(k.x*190.+sin(k.y*40.)*2.)*sin(k.x*77.+k.z*60.);if(vPR<.5){f=1.;f*=mix(.70,1.,smoothstep(1.50,1.60,k.y+step(k.y,1.3)));}diffuseColor.rgb*=f;}`;
export const personShader=s=>{s.vertexShader=s.vertexShader.replace('#include <common>','#include <common>\nattribute vec4 aR;attribute vec3 aA;attribute vec3 aSk;attribute vec3 aCo;attribute vec3 aPa;attribute vec3 aHa;varying vec3 vP;varying vec3 vPQ;varying float vPR;').replace('#include <project_vertex>',swingV+'\n#include <project_vertex>');
  s.fragmentShader=s.fragmentShader.replace('#include <common>','#include <common>\nvarying vec3 vP;varying vec3 vPQ;varying float vPR;').replace('#include <color_fragment>','diffuseColor.rgb*=vP;'+cloth)};
// which parts each person wears
const outfit=(r,seated)=>{let m=0;const on=k=>m+=1<<k,hat=r();if(hat<.24)on(2);else if(hat<.33)on(10);const long=r()<.42;if(long)on(3);else if(r()<.93)on(9);if(r()<.28)on(5);else if(r()<.35)on(8);if(!seated){if(r()<.30)on(1);else if(r()<.2)on(11);if(r()<.34)on(4);on(r()<.32?7:6);on(13)}return m};
// someone taking a picture: arms up, camera or phone at the eye
export const shooter=(m,phone)=>(m&~(1<<6|1<<7|1<<13|1<<11))|1<<12|1<<(phone?15:14);
export function crowdMesh(n,mat,seed=5,seated=false,q=1){
  const g=personGeometry(seated,q),r=rng(seed),c=new T.Color(),at={};
  for(const[k,l]of[['aSk',SKIN],['aCo',COAT],['aPa',PANT],['aHa',HAIR]]){const a=new Float32Array(n*3);for(let i=0;i<n;i++)c.setHex(l[Math.floor(r()*l.length)]).toArray(a,i*3);g.setAttribute(k,new T.InstancedBufferAttribute(a,3))}
  for(const[k,q]of[['aA',3],['aL',3],['aD',4]]){at[k]=new T.InstancedBufferAttribute(new Float32Array(n*q),q);at[k].setUsage(T.DynamicDrawUsage);g.setAttribute(k,at[k])}
  for(let i=0;i<n;i++)at.aA.setZ(i,outfit(r,seated));
  const m=new T.InstancedMesh(g,mat,n);m.castShadow=m.receiveShadow=true;m.frustumCulled=false;m.at=at;
  // shadows must drop the hidden parts too
  m.customDepthMaterial=new T.MeshDepthMaterial({depthPacking:T.RGBADepthPacking});m.customDepthMaterial.onBeforeCompile=s=>{s.vertexShader=s.vertexShader.replace('#include <common>','#include <common>\nattribute vec4 aR;attribute vec3 aA;').replace('#include <project_vertex>','if(aR.w>.5&&mod(floor(aA.z/exp2(aR.w)+.001),2.)<.5)transformed=vec3(0.,1.2,0.);\n#include <project_vertex>')};return m;
}
// Draws only the people worth drawing from where the camera is: fine models close by, plain ones further off, nobody beyond `far`.
export class Nearby{
  constructor(src,seated=false,near=PHONE?26:60,far=460){this.src=src;src.visible=false;this.n2=near*near;this.f2=far*far;this.two=[1,.3].map((q,i)=>{const m=crowdMesh(src.count,src.material,3,seated,q);m.count=0;m.receiveShadow=src.receiveShadow;m.instanceMatrix.setUsage(T.DynamicDrawUsage);return m});this.keys=['aSk','aCo','aPa','aHa','aA','aL','aD']}
  update(c){const S=this.src,a=S.instanceMatrix.array,n=[0,0];for(let i=0;i<S.count;i++){const o=i*16,y=a[o+13];if(y<-40)continue;const dx=a[o+12]-c.x,dz=a[o+14]-c.z,d=dx*dx+dz*dz;if(d>this.f2)continue;const h=d<this.n2*(1-.6*RUSH.value)?0:1,m=this.two[h],k=n[h]++;m.instanceMatrix.array.set(a.subarray(o,o+16),k*16);for(const q of this.keys){const f=S.geometry.attributes[q],t=m.geometry.attributes[q],z=f.itemSize;for(let j=0;j<z;j++)t.array[k*z+j]=f.array[i*z+j]}}
    this.two.forEach((m,h)=>{m.count=n[h];m.visible=n[h]>0;if(n[h]){m.instanceMatrix.needsUpdate=true;for(const q of this.keys)m.geometry.attributes[q].needsUpdate=true}})}
}
// Everyone on the platforms: waiting, boarding, leaving.
export class Crowd{
  constructor(track,lamps,mat,stations){this.t=track;this.lamps=lamps;const r=rng(23),P=this.p=[];
    stations.forEach((st,k)=>{for(let i=0;i<34;i++)P.push({k,wait:true,s:st.s-60+r()*120,l:st.lat+(st.lat<0?-1:1)*(.75+r()*(st.depth-1.5)),yaw:r()<.75?(st.lat<0?1.57:-1.57)+(r()-.5)*1.1:r()*6.3,h:.92+r()*.16,ph:r()*6,on:true});
      for(let i=0;i<16;i++)P.push({k,wait:false,s:st.s,l:st.lat,yaw:0,h:.92+r()*.16,ph:r()*6,on:false});
      for(let i=0;i<18;i++)P.push({k,far:true,s:st.s-60+r()*120,l:(st.far??0)-r()*2.6,yaw:1.57+(r()-.5)*1.6,h:.92+r()*.16,ph:r()*6,on:st.far!=null})});
    this.st=stations;this.m=crowdMesh(P.length,mat);P.forEach((p,i)=>this.put(p,i));this.flush()}
  put(p,i){const m=this.m;if(!p.on){m.setMatrixAt(i,M(0,-500,0));return}const c=this.st[p.k].clear;if(c&&p.s-this.st[p.k].s>c[0]&&p.s-this.st[p.k].s<c[1])p.l=Math.min(p.l,c[2]);const h=this.st[p.k].posts;let l=p.l;if(h){const u=(((p.s-h[0])%h[1])+h[1])%h[1],e=Math.min(u,h[1]-u);if(e<1.3){const w=.80*Math.min(1,(1.3-e)/.7),q=l-h[2];if(Math.abs(q)<w)l=h[2]+(q<0?-w:w)}}const f=this.t.frame(p.s),y=f.y+(p.y??1.165),x=f.x+f.rx*l,z=f.z+f.rz*l;m.setMatrixAt(i,M(x,y,z,Math.atan2(-f.tx,-f.tz)+p.yaw,0,0,p.h));
    const o=this.lamps.at(x,y+1.3,z,this.o||(this.o=[]));m.at.aL.setXYZ(i,o[0],o[1],o[2]);m.at.aD.setXYZW(i,o[3],o[4],o[5],this.lamps.sky(x,z));m.at.aA.setXY(i,p.go?Math.sin(p.ph)*(p.go.run?.80:.42):0,p.go?Math.abs(Math.cos(p.ph))*.025:0)}
  flush(){this.m.instanceMatrix.needsUpdate=true;for(const k in this.m.at)this.m.at[k].needsUpdate=true}
  // the far side of a station with platforms on both sides
  openLeft(k,doors){const L=this.st[k].far;this.p.forEach(p=>{if(p.k!=k||!p.far||p.go||!p.on||Math.random()<.45)return;const d=doors.reduce((a,b)=>Math.abs(b-p.s)<Math.abs(a-p.s)?b:a);p.go={d,t:2.2+Math.random()*2.4,to:L+.9,left:true}})}
  open(k,doors){const side=this.st[k].lat,z=side<0?-1:1;let n=0;this.p.forEach(p=>{if(p.k!=k||p.far)return;const d=doors.reduce((a,b)=>Math.abs(b-p.s)<Math.abs(a-p.s)?b:a);if(p.wait&&p.on){const late=Math.random()<.10;p.go={d,t:late?7+Math.random()*3:3.2+Math.random()*2.5,to:side-.9*z,run:late};n++}else if(!p.wait&&!p.on){const q=doors[Math.floor(Math.random()*doors.length)];p.on=true;p.s=q+(Math.random()-.5)*.5;p.l=side-.9*z;const e=Math.random()<.5?-1:1;p.go={out:true,t:.3+Math.random()*2.4,e:p.s+e*(6+Math.random()*16),to:side+z*(1.6+Math.random()*(this.st[k].depth-2.4))}}});return n}
  update(dt){let ch=false,busy=0;this.p.forEach((p,i)=>{const g=p.go;if(!g)return;ch=true;if((g.t-=dt)>0){this.put(p,i);if(!g.out)busy++;return}const v=(g.run?3.1:1.45)*dt;p.ph+=dt*(g.run?12.5:8.2);let ts,tl;
      const z=this.st[p.k].lat<0?-1:1;if(g.out){ts=(p.l-g.to)*z<-.15?p.s:g.e;tl=g.to}else{const far=Math.abs(p.s-g.d)>.35;ts=g.d;tl=far?g.left?Math.min(this.st[p.k].far-.6,Math.max(p.l,this.st[p.k].far-1.3)):z<0?Math.min(this.st[p.k].lat-.6,Math.max(p.l,this.st[p.k].lat-1.3)):Math.max(this.st[p.k].lat+.6,Math.min(p.l,this.st[p.k].lat+1.3)):g.to;busy++}
      const ds=ts-p.s,dl=tl-p.l,L=Math.hypot(ds,dl);if(L<v*1.2){if(g.out){if((p.l-g.to)*z>=-.2&&Math.abs(p.s-g.e)<.2)p.go=null}else if(Math.abs(p.l-g.to)<.12){p.on=false;p.go=null}else{p.l=tl;p.s=ts}}else{p.s+=ds/L*v;p.l+=dl/L*v;p.yaw=Math.atan2(-dl,ds)}
      this.put(p,i)});if(ch)this.flush();return busy}
}

// Somebody who never moves, melted into another mesh: no cloth folds, but the same shapes as everyone else. b = a collector with add(geometry, matrix, colour)
const bits={},HATS=[0x23324f,0x6d1f24,0x2a2b2d,0x3f5a45];
const split=(seated,q)=>bits[seated+','+q]??=(()=>{const g=personGeometry(seated,q),P=g.attributes.position,N=g.attributes.normal,A=g.attributes.aR,I=g.index,out=new Map(),n=I?I.count:P.count;for(let i=0;i<n;i+=3){const v=[0,1,2].map(k=>I?I.getX(i+k):i+k),k=A.getW(v[0])*16+A.getX(v[0]);let o=out.get(k);if(!o)out.set(k,o={p:[],n:[],x:[],m:new Map()});for(const a of v){let j=o.m.get(a);if(j==null){j=o.p.length/3;o.m.set(a,j);o.p.push(P.getX(a),P.getY(a),P.getZ(a));o.n.push(N.getX(a),N.getY(a),N.getZ(a))}o.x.push(j)}}
  return[...out].map(([k,o])=>{const e=new T.BufferGeometry();e.setAttribute('position',new T.Float32BufferAttribute(o.p,3));e.setAttribute('normal',new T.Float32BufferAttribute(o.n,3));e.setIndex(o.x);return[Math.floor(Math.round(k)/16),Math.round(k)%16,e]})})();
export function statue(b,r,mt,seated,q=.55,coat){const pick=l=>new T.Color().setHex(l[Math.floor(r()*l.length)]).toArray(),m=outfit(r,seated),C=[pick(SKIN),coat||pick(COAT),pick(PANT),pick(HAIR),[.022,.022,.024],pick(HATS),[.55,.53,.48],[.5,.7,1]];C[8]=C[0].map((v,i)=>v*[.62,.40,.38][i]);for(const[part,reg,g]of split(seated,q))if(!part||Math.floor(m/2**part)%2)b.add(g,mt,C[reg])}
