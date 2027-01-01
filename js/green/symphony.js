import*as T from'three';import{loft}from'../geo.js';
// Symphony, closed for its rebuilding since May 2026: every E runs through without stopping. Each track has a room of its own, sprayed black, with old white tile and a wall of plywood where the platform was.
// g: the side the platform is on, seen outbound
export const GHOST=[3403,3462];
export const ghostSec=g=>()=>{const p=[[5.1,-.5],[5.1,4.0],[2.2,4.35],[-2.2,4.35],[-2.2,-.5]];return g>0?p:p.map(([x,y])=>[-x,y]).reverse()};
let mat;const board=()=>{if(mat)return mat;const c=document.createElement('canvas');c.width=1024;c.height=512;const q=c.getContext('2d'),H='"Arial Narrow",Arial,sans-serif',t=(s,x,y,z,col,w=470)=>{q.font=`700 ${z}px ${H}`;q.fillStyle=col;q.textAlign='center';q.textBaseline='middle';const k=Math.min(1,w/q.measureText(s).width);q.save();q.translate(x,y);q.scale(k,1);q.fillText(s,0,0);q.restore()};
  q.fillStyle='#00753a';q.fillRect(0,0,1024,120);t('SYMPHONY',512,64,92,'#f4f4f0',900);q.fillStyle='#f1efe6';q.fillRect(0,120,512,392);t('STATION CLOSED',256,180,62,'#111');t('FOR ACCESSIBILITY',256,250,48,'#111');t('WORK',256,300,48,'#111');t('REOPENS: EVENTUALLY',256,400,46,'#a3201d');t('Thank you for your patience since 1941',256,462,26,'#333');
  q.fillStyle='#e9c21a';q.fillRect(512,120,512,392);t('THE ORCHESTRA',768,190,60,'#111');t('IS UPSTAIRS.',768,258,60,'#111');t('THE PERCUSSION',768,350,54,'#111');t('IS DOWN HERE.',768,412,54,'#111');const x=new T.CanvasTexture(c);x.colorSpace=T.SRGBColorSpace;x.anisotropy=8;return mat=new T.MeshStandardMaterial({map:x,roughness:.6,emissive:0xffffff,emissiveMap:x,emissiveIntensity:.07})};
export function*buildGhost(c,{b,em,track,at,r,g}){const{a,b:z}=c,F=.20,X=v=>g*v,lo=(k,f,o={})=>loft(b(k),track,s=>g>0?f(s):f(s).map(([x,y])=>[-x,y]).reverse(),a,z,1.7,o);
  lo('ceil',()=>[[5.1,4.0],[2.2,4.35],[0,4.35],[-2.2,4.35]],{uv:.25,col:[.07,.07,.075]});lo('wall',()=>[[-2.2,4.35],[-2.2,2.2],[-2.2,-.5]],{uv:.2,col:[.16,.16,.165]});
  lo('white',()=>[[5.1,F],[5.1,1.4],[5.1,2.8]],{uv:.5,col:[.62,.61,.57]});lo('wall',()=>[[5.1,2.8],[5.1,4.0]],{uv:.2,col:[.10,.10,.105]});yield;
  lo('ceil',()=>[[1.5,-.5,.35],[1.5,0,.8],[1.5,F]],{uv:.25});lo('yellow',()=>[[2.11,F+.001],[1.5,F+.001]],{uv:1.64,col:[.42,.42,.40]});lo('conc',()=>[[5.1,F],[3.6,F],[2.11,F]],{uv:.3,col:[.30,.29,.27]});yield;
  // the hoarding: sheets of plywood on studs, with doors nobody has the key to
  for(let s=a+1.3,i=0;s<z-1;s+=1.24,i++){const q=.75+.45*r();b('wood').box(.03,2.4,1.22,at(s,X(3.3),F+1.2),[q*3.3,q*2.5,q*1.55],.35);if(i%3==0)b('wood').box(.10,2.5,.05,at(s+.6,X(3.36),F+1.25),[2.0,1.6,1.1],.5);if(i%7==4){b('steel').box(.05,.06,.12,at(s+.4,X(3.27),F+1.05),[.9,.9,.9]);b('dark').box(.012,2.1,.02,at(s-.45,X(3.281),F+1.05))}}yield;
  for(const e of[-1,1])b('dark').box(.06,.10,z-a-2,at((a+z)/2,X(3.28),F+(e>0?2.35:.10)),[1.5,1.3,1.1]);
  // work lights on a string, steel posts, cones, a pallet of tile and a ladder waiting for its crew
  for(const q of c.l)em.add(new T.SphereGeometry(.075,10,8),at(q.s,q.l,q.y),[7*q.q*q.w[0],7*q.q*q.w[1],7*q.q*q.w[2]]);b('dark').sweep(track,[[X(2.6)-.01,3.62],[X(2.6),3.63],[X(2.6)+.01,3.62],[X(2.6),3.60],[X(2.6)-.01,3.62]],a,z,2.4,{col:[3,1.5,.2]});
  for(let s=a+4;s<z-2;s+=4.9)b('beam').box(.22,4.2,.22,at(s,X(3.0),2.1),[.5,.5,.5],.5);yield;
  for(const[s,l]of[[a+9,2.5],[a+10.4,2.6],[a+31,2.45],[a+47,2.6]]){b('prop').add(new T.ConeGeometry(.15,.5,12),at(s,X(l),F+.27),[2.6,.7,.1]);b('dark').box(.36,.03,.36,at(s,X(l),F+.015))}
  for(let k=0;k<3;k++)b('white').box(.9,.16,1.1,at(a+22,X(2.72),F+.18+k*.17),[.9,.9,.88],.5);b('wood').box(1.0,.1,1.2,at(a+22,X(2.72),F+.05),[2.2,1.7,1.1]);for(const e of[-.22,.22])b('steel').box(.04,2.6,.04,at(a+38+e,X(3.15),F+1.3),[1.3,1.3,1.1]);for(let y=.3;y<2.5;y+=.32)b('steel').box(.03,.03,.44,at(a+38,X(3.15),F+y),[1.3,1.3,1.1]);yield;
  const B=[];for(const s of[a+14,a+43]){const P=(u,v)=>track.point(s-g*u,X(3.27),v),q=(u0,u1,v0,v1,U)=>B.push([P(u0,v0),P(u1,v0),P(u1,v1),P(u0,v1),U]);q(-2,2,2.72,3.19,[0,.766,1,1]);q(-1.5,-.1,.95,2.02,[0,0,.5,.766]);q(.1,1.5,.95,2.02,[.5,0,1,.766])}
  const p=[],u=[],n=[],ix=[];for(const[A,C,D,E2,[x0,y0,x1,y1]]of B){const k=p.length/3;p.push(...A,...C,...D,...E2);u.push(x0,y0,x1,y0,x1,y1,x0,y1);const m=new T.Vector3(...C).sub(new T.Vector3(...A)).cross(new T.Vector3(...E2).sub(new T.Vector3(...A))).normalize();for(let i=0;i<4;i++)n.push(m.x,m.y,m.z);ix.push(k,k+1,k+2,k,k+2,k+3)}
  const G=new T.BufferGeometry();G.setAttribute('position',new T.Float32BufferAttribute(p,3));G.setAttribute('normal',new T.Float32BufferAttribute(n,3));G.setAttribute('uv',new T.Float32BufferAttribute(u,2));G.setIndex(ix);c.g.add(new T.Mesh(G,board()));yield}
// a few bulbs on a string, one of them out
export const ghostLamps=(c,track,lamps,r,g)=>{const o=[];for(let s=c.a+3;s<c.b;s+=6.4){const q=r()<.2?.05:.7+.3*r(),e={s,l:g*2.6,y:3.52,q,w:[1,.86,.62]};o.push(e);lamps.add(track.point(s,e.l,e.y-.1),[6.5*q,5.5*q,3.9*q])}return o};
