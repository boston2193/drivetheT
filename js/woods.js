import*as T from'three';import{leafy,SEASON}from'./season.js';import{rng}from'./geo.js';import{PHONE}from'./phone.js';import{SNOW}from'./snow.js';
// Woods, for where the map only says "land": light trees that stand by the hundred, and belts of treetops for everything further off, so that a horizon is never a bare line.
// how wooded a place is, 0…1: patches of about 130 m, the same every time
const h=(x,y)=>{const v=Math.sin(x*127.1+y*311.7)*43758.5453;return v-Math.floor(v)},vn=(x,y)=>{const i=Math.floor(x),j=Math.floor(y);let a=x-i,b=y-j;a=a*a*(3-2*a);b=b*b*(3-2*b);return(h(i,j)*(1-a)+h(i+1,j)*a)*(1-b)+(h(i,j+1)*(1-a)+h(i+1,j+1)*a)*b};
export const wooded=(x,z)=>vn(x/130,z/130)*.65+vn(x/47+9,z/47)*.35;
// ---- a belt: 1024 x 160 points of crowns, 128 m wide, thinning out at both ends
let tex=null;const belt=()=>{if(tex)return tex;const c=document.createElement('canvas');c.width=1024;c.height=160;const g=c.getContext('2d'),r=rng(77);
  const crown=(x,y,R,l)=>{for(let k=0;k<R*2.6;k++){const a=r()*6.283,d=Math.sqrt(r())*R,px=x+Math.cos(a)*d,py=y+Math.sin(a)*d*.86,u=(Math.cos(a)*-.35-Math.sin(a)*.85)*d/R,q=l*(.74+.42*u+.22*r());g.fillStyle=`rgb(${54*q+10|0},${76*q+13|0},${30*q+8|0})`;g.beginPath();g.ellipse(px,py,2.2+r()*3.6,1.6+r()*2.6,r()*3,0,6.3);g.fill()}};
  for(let n=0;n<3;n++)for(let k=0;k<30;k++){const t=(k+r())/30,e=Math.min(1,Math.min(t,1-t)*7),R=(13+r()*17)*(.45+.55*e),x=20+t*984,top=(58-n*2+r()*34)*e;crown(x,Math.max(R*.8,160-top-R*.3-(2-n)*16*e),R,.62+n*.2+.2*r());g.fillStyle='#1d2614';g.fillRect(x-R*.9,160-Math.max(8,top*.8),R*1.8,160)}
  // under the crowns it is dark, and nothing shines through
  g.globalCompositeOperation='source-atop';const d=g.createLinearGradient(0,90,0,160);d.addColorStop(0,'rgba(16,22,12,0)');d.addColorStop(1,'rgba(16,22,12,.72)');g.fillStyle=d;g.fillRect(0,0,1024,160);
  tex=new T.CanvasTexture(c);tex.colorSpace=T.SRGBColorSpace;tex.anisotropy=4;return tex};
// list: [x, z, height of the ground, width, height of the trees]
export function belts(list,seed=5){
  const r=rng(seed),P=[],N=[],V=[],C=[],I=[];
  for(const[x,z,y,w,t]of list){const a0=r()*3.14,k=.78+.44*r(),c=[k*(.92+.2*r()),k,k*(.8+.3*r())];for(let i=0;i<2;i++){const a=a0+i*1.57+(r()-.5)*.5,ox=(r()-.5)*w*.3,oz=(r()-.5)*w*.3,dx=Math.cos(a)*w/2,dz=Math.sin(a)*w/2,b=P.length/3,f=r()<.5?1:0;
      for(const[u,v]of[[0,0],[1,0],[1,1],[0,1]]){P.push(x+ox+dx*(u*2-1),y-1.6+v*(t+1.6),z+oz+dz*(u*2-1));N.push(0,1,0);V.push(f?u:1-u,v);C.push(...c)}I.push(b,b+1,b+2,b,b+2,b+3)}}
  const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(P,3));g.setAttribute('normal',new T.Float32BufferAttribute(N,3));g.setAttribute('uv',new T.Float32BufferAttribute(V,2));g.setAttribute('color',new T.Float32BufferAttribute(C,3));g.setIndex(I);
  const m=leafy(new T.MeshStandardMaterial({map:belt(),alphaTest:.5,side:T.DoubleSide,roughness:1,vertexColors:true,envMapIntensity:.5}));m.onBeforeCompile=s=>{s.fragmentShader=s.fragmentShader.replace('#include <normal_fragment_begin>','vec3 normal=normalize(vNormal);vec3 nonPerturbedNormal=normal;')};m.customProgramCacheKey=()=>'belt';
  const o=new T.Mesh(g,m);o.name='belts';o.winter=(on=SNOW.on)=>m.color.setRGB(...(on||SEASON.bare?[.95,.80,.72]:[1,1,1]));o.winter();SEASON.tell.push(()=>o.winter());return o}
// ---- the woods of one stretch. on(x,z): is it our land; open(x,z,r): nothing built within r; far(x,z): metres from the line; y: height of the ground
export function*woods({x0,z0,x1,z1,on,open,far,y,seed}){
  const r=rng(seed),L=[],B=[],M=new Map();let n=0;const G=PHONE?22:12.5,/* how far off the line is, once for every 40 m: looking it up is the slow part */dist=(x,z)=>{const i=Math.floor(x/40),j=Math.floor(z/40),k=i*8192+j;let v=M.get(k);if(v==null)M.set(k,v=far(i*40+20,j*40+20));return v};
  for(let x=x0;x<x1;x+=G)for(let z=z0;z<z1;z+=G){if(++n%500==0)yield;const a=x+(r()-.5)*G,b=z+(r()-.5)*G,t=r(),u=r();if(t>.8)continue;const w=wooded(a,b);if(t>(w>.50?.80:w>.42?.28:.07)||!on(a,b))continue;const D0=dist(a,b);if(D0>345)continue;const D=D0<75?far(a,b):D0;if(D<30)continue;if(!open(a,b,2)||!open(a+4,b,1)||!open(a-4,b,1)||!open(a,b+4,1)||!open(a,b-4,1))continue;L.push([a,b,.62+.62*u*(w>.5?1:.8),y(a,b)-.1])}
  for(let x=x0+30;x<x1;x+=62)for(let z=z0+30;z<z1;z+=62){if(++n%60==0)yield;const a=x+(r()-.5)*50,b=z+(r()-.5)*50,u=r();if(u<.12||!on(a,b))continue;const D=dist(a,b);if(D<300)continue;const w=D>430?95:46;if(![-.4,-.2,0,.2,.4].every(k=>open(a+k*w,b,2)&&open(a,b+k*w,2)))continue;B.push([a,b,y(a,b),w,9+u*6])}
  return{L,B}}
// what the map calls a house but is as big as a supermarket gets a flat roof and shop walls instead of one giant gable
export const bigOnes=d=>{d.houses=d.houses.filter(h=>{if(h[0]>1||h.length&1)return true;let a=0;const n=h.length;for(let i=2;i<n;i+=2){const j=i+2<n?i+2:2;a+=h[i]*h[j+1]-h[j]*h[i+1]}if(Math.abs(a)/2<235)return true;const q=[];for(let i=2;i<n;i+=2){if(a<0)q.unshift(h[i],h[i+1]);else q.push(h[i],h[i+1])}d.own.push([h[1]<6.6?1:0,Math.max(h[1],4.2),0,...q]);/* walls run the other way round there */return false})};
