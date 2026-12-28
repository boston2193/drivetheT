import * as T from 'three';
import{fadeable,RUSH}from'../fade.js';
// Draws a crowd of similar things (trees, cars) at the right level of detail, and only the ones in view. Between two levels both are drawn for a while, one dissolving into the other.
// kinds: [{r, lods:[{d, parts:[{geo,mat,cast,tint}]}]}]; items: {k, x,y,z, m:Float32Array(16), c:[r,g,b]}
const fr=new T.Frustum(),pm=new T.Matrix4(),sp=new T.Sphere(),BAND=.16;
export class Herd{
  constructor(kinds,items,{shadow=75}={}){this.items=items;this.kinds=kinds;this.shadow=shadow*shadow;this.group=new T.Group();const cnt=kinds.map(()=>0);for(const i of items)cnt[i.k]++;kinds.forEach((K,k)=>cnt[k]=Math.max(cnt[k],K.max||0));
    kinds.forEach((K,ki)=>K.lods.forEach((L,li)=>{L.n=0;const cap=Math.max(1,li==K.lods.length-1?cnt[ki]:Math.min(cnt[ki],L.cap||cnt[ki]));L.cap=cap;L.M=new Float32Array(cap*16);L.C=new Float32Array(cap*3);L.F=new Float32Array(cap);L.im=new T.InstancedBufferAttribute(L.M,16);L.ic=new T.InstancedBufferAttribute(L.C,3);L.if=new T.InstancedBufferAttribute(L.F,1);for(const a of[L.im,L.ic,L.if])a.setUsage(T.DynamicDrawUsage);
      L.ms=L.parts.map(p=>{const g=new T.BufferGeometry();g.index=p.geo.index;for(const k in p.geo.attributes)g.setAttribute(k,p.geo.attributes[k]);g.setAttribute('aF',L.if);g.boundingSphere=p.geo.boundingSphere;const m=new T.InstancedMesh(g,fadeable(p.mat),1);m.instanceMatrix=L.im;if(p.tint)m.instanceColor=L.ic;m.castShadow=p.cast!==false;m.receiveShadow=true;m.frustumCulled=false;if(p.depth)m.customDepthMaterial=p.depth;this.group.add(m);return m})}))}
  put(L,i,f){if(L.n>=L.cap)return false;const n=L.n++;L.M.set(i.m,n*16);L.C[n*3]=i.c[0];L.C[n*3+1]=i.c[1];L.C[n*3+2]=i.c[2];L.F[n]=f;return true}
  update(cam){pm.multiplyMatrices(cam.projectionMatrix,cam.matrixWorldInverse);fr.setFromProjectionMatrix(pm);const c=cam.position;for(const K of this.kinds)for(const L of K.lods)L.n=0;let shown=0;const e0=cam.matrixWorld.elements,ru=RUSH.value*.5;
    for(const i of this.items){if(i.off)continue;const K=this.kinds[i.k],dx=i.x-c.x,dy=i.y-c.y,dz=i.z-c.z,d=dx*dx+dy*dy+dz*dz;let li=0,q=1;const Ls=K.lods,N=Ls.length-1;if(ru>.01){const a=Math.abs(dx*e0[0]+dz*e0[2])/Math.max(1,Math.abs(dx*e0[8]+dz*e0[10]));q=1-ru*Math.min(1,Math.max(0,a-.3))}while(li<=N&&d>(Ls[li].d*(li<N?q:1))**2)li++;if(li==Ls.length)continue;sp.center.set(i.x,i.y+K.r*.8,i.z);sp.radius=K.r*(i.s||1);if(!fr.intersectsSphere(sp)){if(d>this.shadow)continue;if(li==0&&Ls.length>1)li=1;for(;li<Ls.length&&!this.put(Ls[li],i,0);li++);continue}
      const D=Ls[li].d*(li<N?q:1),a=D*(1-BAND),e=Math.sqrt(d);let k=e>a?Math.max(.004,1-(e-a)/(D-a)):0;
      if(!this.put(Ls[li],i,k)){while(++li<Ls.length&&!this.put(Ls[li],i,0));}else if(k&&li+1<Ls.length)this.put(Ls[li+1],i,-k);shown++}
    for(const K of this.kinds)for(const L of K.lods){for(const[b,z]of[[L.im,16],[L.ic,3],[L.if,1]]){b.clearUpdateRanges();b.addUpdateRange(0,L.n*z);b.needsUpdate=true}for(const m of L.ms){m.count=L.n;m.visible=L.n>0}}return shown}
}
