import * as T from 'three';
import{Builder,M}from './geo.js';
import{cv,ctex}from './train.js';
// The countdown signs. One picture shared by every sign on the line; it changes its mind every few seconds.
const W=960,H=192,P=6;
export function buildClock(track,places,list,{y=3.2,w=2.5}={}){
  const[c,g]=cv(W,H),[d,D]=cv(W/P,H/P),tex=ctex(c);tex.userData.live=true;const draw=(a,b)=>{D.fillStyle='#000';D.fillRect(0,0,d.width,d.height);D.fillStyle='#fff';D.font='700 13.5px Helvetica,Arial';D.textBaseline='middle';[a,b].forEach((t,i)=>{const q=t.split(/ {2,}/),y=8.6+i*15.6;D.textAlign='left';D.fillText(q[0],3,y,q[1]?100:154);if(q[1]){D.textAlign='right';D.fillText(q[1],157,y,64)}});const p=D.getImageData(0,0,d.width,d.height).data;g.fillStyle='#040403';g.fillRect(0,0,W,H);for(let j=0;j<d.height;j++)for(let i=0;i<d.width;i++){const v=p[(j*d.width+i)*4]/255;g.fillStyle=v>.42?'#ffa826':'#17100a';g.beginPath();g.arc((i+.5)*P,(j+.5)*P,P*.42,0,7);g.fill()}tex.needsUpdate=true};
  const G=new T.Group(),h=w*H/W,face=new Builder(),box=new Builder();for(const q of places){const p=track.point(q.s,q.l,q.y??y),yw=track.yaw(q.s),at=(dx,dy,dz,r=0)=>M(p[0],p[1],p[2],yw).multiply(M(dx,dy,dz,r));box.box(w+.14,h+.14,.16,at(0,0,0),[.05,.05,.052]);for(const e of[-w*.36,w*.36])box.box(.035,q.rod??.9,.035,at(e,h/2+(q.rod??.9)/2,0),[.05,.05,.05]);for(const s of[1,-1])face.add(new T.PlaneGeometry(w,h),at(0,0,s*.084,s>0?0:Math.PI))}
  G.add(new T.Mesh(face.geometry(),new T.MeshBasicMaterial({map:tex,color:new T.Color(1.5,1.5,1.5)})),new T.Mesh(box.geometry(),new T.MeshBasicMaterial({vertexColors:true})));
  let i=Math.floor(Math.random()*list.length),t=0;const set=()=>{const[a,b,s]=list[i];t=s;draw(a,b)};set();
  return{group:G,swap(l){list=l;i=0;set()},update(dt){if((t-=dt)<0){i=(i+1)%list.length;set()}}}}
