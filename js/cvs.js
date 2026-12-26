import * as T from 'three';
import{Builder,M}from './geo.js';
import{GROUND,hill}from './city.js';
// The CVS in the pointed brick building on Charles Circle, down to the right as you leave the Charles/MGH platform.
// Its walls follow the mapped outline of the building; shop window and red sign band at street level, and one sign up high where the train can see it.
const EDGE=[[419.3,73.1],[435.3,61.5],[439.8,61.7],[442.8,65.1],[443.1,72.6]];
const sheet=(w,h,f)=>{const c=document.createElement('canvas');c.width=w;c.height=h;f(c.getContext('2d'),w,h);const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;t.anisotropy=16;return t};
const sign=(w,h)=>sheet(w,h,(g)=>{g.fillStyle='#c4121a';g.fillRect(0,0,w,h);g.fillStyle='#fff';g.textBaseline='middle';const k=h*.62,F=a=>`${a} ${k}px "Helvetica Neue",Helvetica,Arial`;g.font=F(800);const a=g.measureText('CVS').width;g.font=F(400);const b=g.measureText('pharmacy').width,s=k*.78,x=(w-s-a-b-k*.55)/2,y=h*.53;
  g.save();g.translate(x+s/2,y-s*.02);g.scale(s/2,s/2);g.beginPath();g.moveTo(0,.85);g.bezierCurveTo(-1.5,-.15,-.75,-1.15,0,-.45);g.bezierCurveTo(.75,-1.15,1.5,-.15,0,.85);g.fill();g.restore();g.font=F(800);g.fillText('CVS',x+s+k*.25,y);g.font=F(400);g.fillText('pharmacy',x+s+a+k*.45,y)});
const shop=sheet(1024,200,(g,w,h)=>{let q=5;const r=()=>(q=q*16807%2147483647)/2147483647,l=g.createLinearGradient(0,0,0,h);l.addColorStop(0,'#fffaf0');l.addColorStop(.25,'#e8e2d4');l.addColorStop(1,'#a09a8e');g.fillStyle=l;g.fillRect(0,0,w,h);
  for(let x=10;x<w;x+=88)for(let y=70;y<h-20;y+=27){g.fillStyle='#8b8579';g.fillRect(x,y+21,74,4);for(let i=0;i<12;i++){g.fillStyle=`hsl(${r()*360},${30+r()*40}%,${35+r()*35}%)`;g.fillRect(x+2+i*6,y+4+r()*7,5,18)}}
  g.fillStyle='#fff';for(let x=30;x<w;x+=128)g.fillRect(x,14,84,7);g.fillStyle='#c4121a';for(let x=60;x<w;x+=300)g.fillRect(x,96,64,82);g.fillStyle='#fff';g.font='700 24px Helvetica,Arial';g.textAlign='center';for(let x=92;x<w;x+=300){g.fillText('SALE',x,132);g.font='600 13px Helvetica,Arial';g.fillText('all candy',x,156);g.font='700 24px Helvetica,Arial'}});
export function buildCVS(){const mid=k=>EDGE.reduce((n,e)=>n+e[k]/EDGE.length,0),y0=GROUND,up=13.4+hill(mid(0),mid(1));const G=new T.Group(),alu=new Builder(),lit=(map,k)=>new T.MeshStandardMaterial({map,emissive:0xffffff,emissiveMap:map,emissiveIntensity:k,roughness:.35});
  const glass=lit(shop,.55);glass.roughness=.12;
  EDGE.slice(0,-1).forEach((a,i)=>{const b=EDGE[i+1],dx=b[0]-a[0],dz=b[1]-a[1],L=Math.hypot(dx,dz),nx=dz/L,nz=-dx/L,ry=Math.atan2(nx,nz),at=(u,y,o)=>M(a[0]+dx/L*u+nx*o,y0+y,a[1]+dz/L*u+nz*o,ry),put=(w,h,m,u,y,o)=>{const e=new T.Mesh(new T.PlaneGeometry(w,h),m);e.applyMatrix4(at(u,y,o));G.add(e);return e};
    const win=put(L-.5,2.6,glass,L/2,1.85,.10),uv=win.geometry.attributes.uv;for(let k=0;k<uv.count;k++)uv.setX(k,uv.getX(k)*Math.min(1,L/14)+i*.21);
    for(let u=.25;u<=L-.2;u+=(L-.5)/Math.max(1,Math.round(L/1.7)))alu.box(.09,2.7,.12,at(u,1.85,.12),[.10,.10,.11]);for(const y of[.5,2.45,3.18])alu.box(L-.4,.09,.14,at(L/2,y,.12),[.10,.10,.11]);alu.box(L,.45,.16,at(L/2,.22,.08),[.16,.15,.15]);
    alu.box(L+.3,1.15,.30,at(L/2,3.85,.16),[.56,.008,.016]);const w=Math.min(L-.6,8.4);if(L>5)put(w,1.02,lit(sign(1024,Math.round(1024*1.02/w)),.75),L/2,3.85,.325);
    if(i==0){const h=1.9,W=9.6;alu.box(W+.3,h+.3,.22,at(L*.60,up,.14),[.50,.006,.014]);put(W,h,lit(sign(1024,Math.round(1024*h/W)),.75),L*.60,up,.262)}});
  G.add(alu.mesh(new T.MeshStandardMaterial({vertexColors:true,roughness:.5,metalness:.1})));return G}
