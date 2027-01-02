import*as T from'three';import{SPECS}from'./roadcars.js';
// Cars for the long stretches, seen from a train at a distance: the same shapes as the close ones of roadcars.js in about 300 triangles, all in one piece. Front = -z
const lin=(K,x)=>{if(x<=K[0][0])return K[0][1];for(let i=1;i<K.length;i++)if(x<=K[i][0]){const[a,p]=K[i-1],[b,q]=K[i];return p+(q-p)*(x-a)/(b-a)}return K[K.length-1][1]};
const DK=[.03,.03,.032],GL=[.022,.027,.034];
export function lowCar(kind='sedan'){
  const S=SPECS[kind],L=S.L,suv=kind=='suv',P=[],N=[],U=[],C=[],W=[],I=[];
  const plan=[[-L,.56],[-L+.14,.78],[-1.5,.90],[0,.915],[1.5,.905],[L-.14,.84],[L,.66]];
  const X=suv?[-L,-L+.14,-1.12,-.88,-.42,.04,.11,.94,1.04,1.66,1.86,2.26,L]:[-L,-L+.14,-1.12,-.86,-.28,.06,.13,.72,.98,1.60,2.22,L],glass=(i,k)=>{const x=(X[i]+X[i+1])/2;return k==2?suv?x>-.9&&x<1.67&&!(x>.04&&x<.11)&&!(x>.94&&x<1.04):x>-.9&&x<1.0&&!(x>.06&&x<.13):k==3&&(x>-1.12&&x<-.30||(suv?x>1.9&&x<2.2:x>.98&&x<1.6))};
  const row=x=>{const w=lin(plan,x),b=S.sill+.02,h=lin(S.belt,x),t=Math.max(h+.02,lin(S.top,x)),f=Math.min(1,(t-h)/.42);return[[w*.95,b],[w,b+(h-b)*.5],[w*.945,h],[w*(.80-.10*f),h+(t-h)*.93],[0,t+.01]]},R=X.map(row);
  // smooth normals for the sheet metal
  const nr=(i,k)=>{const a=R[Math.max(0,i-1)][k],b=R[Math.min(X.length-1,i+1)][k],dx=X[Math.min(X.length-1,i+1)]-X[Math.max(0,i-1)],p=R[i][Math.max(0,k-1)],q=R[i][Math.min(4,k+1)],u=[dx,b[1]-a[1],b[0]-a[0]],v=[0,q[1]-p[1],q[0]-p[0]],n=[u[1]*v[2]-u[2]*v[1],u[2]*v[0]-u[0]*v[2],u[0]*v[1]-u[1]*v[0]],l=Math.hypot(...n)||1;let s=n[2]<0||n[2]==0&&n[1]<0?-1:1;if(k==4)return[0,1,0];return n.map(c=>c*s/l)};
  const vert=(p,n,c,t)=>{P.push(...p);N.push(...n);U.push(0,0);C.push(...c);W.push(t);return P.length/3-1};
  const quad=(V,NN,c,t,flip)=>{const o=V.map((p,i)=>vert(p,NN[i]||NN[0],c,t));flip?I.push(o[0],o[2],o[1],o[0],o[3],o[2]):I.push(o[0],o[1],o[2],o[0],o[2],o[3])};
  for(const m of[1,-1]){
    for(let i=0;i<X.length-1;i++)for(let k=0;k<4;k++){const g=glass(i,k),f=(j,q)=>[X[j],R[j][q][1],R[j][q][0]*m],n=(j,q)=>{const v=nr(j,q);return[v[0],v[1],v[2]*m]};
      let V=[f(i,k),f(i+1,k),f(i+1,k+1),f(i,k+1)],NN=[n(i,k),n(i+1,k),n(i+1,k+1),n(i,k+1)];if(g){const a=V[0],b=V[1],c=V[3],u=b.map((v,j)=>v-a[j]),w=c.map((v,j)=>v-a[j]),q=[u[1]*w[2]-u[2]*w[1],u[2]*w[0]-u[0]*w[2],u[0]*w[1]-u[1]*w[0]].map(v=>v*m),l=Math.hypot(...q)||1;NN=[q.map(v=>v/l)]}
      quad(V,NN,g?GL:S.clad&&k==0?[.55,.55,.55]:[1,1,1],g?0:1,m<0)}
    for(const[i,d]of[[0,-1],[X.length-1,1]])for(let k=0;k<4;k++){const a=R[i][k],b=R[i][k+1];quad([[X[i],a[1],0],[X[i],a[1],a[0]*m],[X[i],b[1],b[0]*m],[X[i],b[1],0]],[[d,0,0]],[1,1,1],1,(d<0)==(m<0))}
    // lamps, wrapping round the corner; the seam of the doors; handles
    for(const[e,d,c]of[[0,-1,[.66,.68,.70]],[X.length-1,1,[.40,.012,.01]]]){const j=e?e-1:1,o=.012,y1=lin(S.belt,X[e])-.05,y0=y1-.13,a=[X[e]+d*o,.30*m],b=[X[e]+d*o,R[e][1][0]*m],q=[X[j]+d*.03,(R[j][1][0]+o)*m],V=(p,y)=>[p[0],y,p[1]];quad([V(a,y0),V(b,y0),V(b,y1),V(a,y1)],[[d,0,0]],c,0,(d<0)==(m<0));quad([V(b,y0),V(q,y0),V(q,y1),V(b,y1)],[[d*.6,0,.8*m]],c,0,(d<0)==(m<0))}
    for(const x of S.doors){const z=(lin(plan,x)+.004)*m,y0=S.sill+.12,y1=lin(S.belt,x);quad([[x,y0,z],[x+.018,y0,z],[x+.018,y1,z*.95],[x,y1,z*.95]],[[0,0,m]],DK,0,m<0)}
    {const x=S.glass[0]+.27,y=lin(S.belt,x)+.02,z=.93*m;quad([[x-.06,y,z*.95],[x+.06,y+.12,z*.95],[x+.06,y+.12,z*1.13],[x-.06,y,z*1.13]],[[-1,0,0]],[1,1,1],1,m>0);quad([[x+.061,y,z*.95],[x+.061,y+.12,z*.95],[x+.061,y+.12,z*1.13],[x+.061,y,z*1.13]],[[1,0,0]],DK,0,m<0);quad([[x+.061,y,z*.95],[x+.061,y+.12,z*.95],[x+.061,y+.12,z*1.13],[x+.061,y,z*1.13]],[[1,0,0]],DK,0,m>0)}
    for(const a of S.ax){const fan=(r,z,c,y,n,from=0,to=2)=>{const o=vert([a,y,z],[0,0,m],c,0);let l=-1;for(let i=0;i<=n;i++){const t=Math.PI*(from+(to-from)*i/n),q=vert([a+Math.cos(t)*r,Math.max(S.sill,y+Math.sin(t)*r)*(r>.34?1:0)+(r>.34?0:y+Math.sin(t)*r),z],[0,0,m],c,0);if(l>=0)m>0?I.push(o,l,q):I.push(o,q,l);l=q}};const w=lin(plan,a);
      fan(.385,(w+.006)*m,[.006,.006,.006],.325,6,0,1);fan(.325,(w+.012)*m,[.020,.020,.021],.325,10);fan(.205,(w+.018)*m,[.34,.35,.36],.325,8);
      for(let i=0;i<5;i++){const t=Math.PI*(1+i/5),u=Math.PI*(1+(i+1)/5),p=(q,z)=>[a+Math.cos(q)*.325,.325+Math.sin(q)*.325,z*m];quad([p(t,w-.2),p(t,w+.012),p(u,w+.012),p(u,w-.2)],[[Math.cos(t),Math.sin(t),0]],[.02,.02,.021],0,m>0)}}
  }
  const end=(d,y0,y1,w,c,o=.016)=>{const x=d*(L+o);quad([[x,y0,-w],[x,y0,w],[x,y1,w],[x,y1,-w]],[[d,0,0]],c,0,d>0)};end(-1,S.sill+.04,S.sill+.17,.50,DK);end(-1,lin(S.belt,-L)-.17,lin(S.belt,-L)-.06,.27,DK);end(1,S.sill+.03,S.sill+.16,.56,DK);end(1,lin(S.belt,L)-.19,lin(S.belt,L)-.05,.16,[.60,.61,.60]);
  quad([[-L+.1,S.sill+.03,-.78],[L-.1,S.sill+.03,-.78],[L-.1,S.sill+.03,.78],[-L+.1,S.sill+.03,.78]],[[0,-1,0]],[.01,.01,.01],0,false);
  const g=new T.BufferGeometry();for(const[k,a,n]of[['position',P,3],['normal',N,3],['uv',U,2],['color',C,3],['tint',W,1]])g.setAttribute(k,new T.Float32BufferAttribute(a,n));g.setIndex(I);g.rotateY(-Math.PI/2);return g}
// sheet metal takes the color of the car and shines; glass, lamps and tires keep their own
export function lowMat(){const m=new T.MeshStandardMaterial({vertexColors:true,roughness:.34,metalness:.28});m.onBeforeCompile=s=>{s.vertexShader=s.vertexShader.replace('#include <common>','#include <common>\nattribute float tint;varying float vTint;').replace('#include <color_vertex>','#include <color_vertex>\nvTint=tint;\n#ifdef USE_INSTANCING_COLOR\nif(tint<.5)vColor.rgb/=max(instanceColor.rgb,vec3(.0005));\n#endif');s.fragmentShader=s.fragmentShader.replace('#include <common>','#include <common>\nvarying float vTint;').replace('#include <roughnessmap_fragment>','#include <roughnessmap_fragment>\nif(vTint<.5)roughnessFactor=max(vColor.r,max(vColor.g,vColor.b))<.045&&vColor.b>vColor.r*1.3?.06:.6;').replace('#include <metalnessmap_fragment>','#include <metalnessmap_fragment>\nif(vTint<.5)metalnessFactor=0.;')};return m}
export const PAINT=[0x111214,0x9da2a6,0xd9dadb,0x34383d,0x5b1a1c,0x1f2f4a,0x6e7376,0xe6e6e2,0x777c80,0x24343c,0xb9bcbd,0x6a1013,0x2c3d33,0x8b8577];
// all the parked cars of a place: a few meshes for a list of matrices
export function carMeshes(L,r,cast=true){const mt=lowMat(),c=new T.Color(),by=new Map(),geo=[lowCar(),lowCar('suv')];for(const g of geo)g.userData.packed=true;/* in squares of 260 m, so that those behind you cost nothing */L.forEach((q,i)=>{const e=q.elements,k=Math.floor(e[12]/260)+','+Math.floor(e[14]/260)+','+((i*7+(i>>3))%9<4?1:0);(by.get(k)||by.set(k,[]).get(k)).push(q)});return[...by].map(([k,a])=>{const m=new T.InstancedMesh(geo[k.slice(-1)|0],mt,a.length);a.forEach((q,i)=>{m.setMatrixAt(i,q);m.setColorAt(i,c.setHex(PAINT[r()*PAINT.length|0]))});m.castShadow=cast;m.receiveShadow=true;m.computeBoundingSphere();return m})}
