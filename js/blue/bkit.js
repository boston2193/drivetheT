// small helpers for building stations beside the Blue Line. g = 1: our side, -1: the other side; x = metres from the platform edge outward
import*as T from'three';import{Builder,M,loft}from'../geo.js';import{helpers}from'../outdoor.js';import{EDGE}from'./btrack.js';
export const F=1.165;
export const kit=m=>{const B={};return{b:k=>B[k]??=new Builder(),done(G,wrap=x=>x,cast=false){for(const k in B)if(B[k].i.length&&m[k])G.add(B[k].mesh(wrap(m[k],k),cast&&!m[k].transparent,true))}}};
export function side(track,K,a,z){
  const{at,abs}=helpers(track),X=(s,g,x)=>g>0?EDGE+x:-track.sep(s)-EDGE-x;
  // a shape drawn along the platform: points [x, height], going outward = facing up, going up = facing the track
  const L=(g,k,pts,o={})=>loft(K.b(k),track,s=>{const q=(typeof pts=='function'?pts(s):pts).map(p=>[X(s,g,p[0]),...p.slice(1)]);return g>0?q:q.reverse()},o.a??a,o.z??z,o.ds||4,o);
  const p=(s,g,x,y,ry=0)=>at(s,X(s,g,x),y,ry),box=(k,s,g,x,y,w,h,d,c,rz=0)=>K.b(k).box(w,h,d,rz?p(s,g,x,y).multiply(M(0,0,0,0,0,rz*g)):p(s,g,x,y),c),cyl=(k,s,g,x,y0,y1,r,c,r1=r,n=18)=>K.b(k).add(new T.CylinderGeometry(r1,r,y1-y0,n,1,true),p(s,g,x,(y0+y1)/2),c);
  // a round bar from one point to another, [s, x, y] each
  const bar=(k,g,A,B,r,c,n=8)=>{const P=q=>new T.Vector3(...track.point(q[0],X(q[0],g,q[1]),q[2])),u=P(A),v=P(B),d=v.clone().sub(u),l=d.length(),q=new T.Quaternion().setFromUnitVectors(new T.Vector3(0,1,0),d.divideScalar(l));K.b(k).add(new T.CylinderGeometry(r,r,l,n,1),new T.Matrix4().compose(u.add(v).multiplyScalar(.5),q,new T.Vector3(1,1,1)),c)};
  return{at,abs,X,L,p,box,cyl,bar}}
// a platform: concrete edge, yellow bumps, floor
export const platform=(S,g,depth,floor,{uv=.32,col=[1,1,1],edge=[.80,.78,.74],yellow=[1,1,1],face='con',taper=null}={})=>{const D=typeof depth=='function'?depth:()=>depth;S.L(g,face,[[0,-.62,.35],[0,.35,.7],[0,1.0],[0,F]],{uv:.25,col:edge});S.L(g,'yellow',[[0,F+.002],[.61,F+.002]],{uv:1.64,col:yellow});S.L(g,floor,s=>[[.61,F],[(.61+D(s))/2,F],[D(s),F]],{uv,col})};
