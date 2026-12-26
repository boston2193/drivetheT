import * as T from 'three';
// Draws a crowd of similar things (trees, cars) at the right level of detail, and only the ones in view.
// kinds: [{r, lods:[{d, parts:[{geo,mat,cast,tint}]}]}]; items: {k, x,y,z, m:Float32Array(16), c:[r,g,b]}
const fr=new T.Frustum(),pm=new T.Matrix4(),sp=new T.Sphere();
export class Herd{
  constructor(kinds,items,{shadow=75}={}){this.items=items;this.kinds=kinds;this.shadow=shadow*shadow;this.group=new T.Group();const cnt=kinds.map(()=>0);for(const i of items)cnt[i.k]++;kinds.forEach((K,k)=>cnt[k]=Math.max(cnt[k],K.max||0));
    kinds.forEach((K,ki)=>K.lods.forEach((L,li)=>{L.n=0;const cap=Math.max(1,li==K.lods.length-1?cnt[ki]:Math.min(cnt[ki],L.cap||cnt[ki]));L.cap=cap;L.M=new Float32Array(cap*16);L.C=new Float32Array(cap*3);L.im=new T.InstancedBufferAttribute(L.M,16);L.ic=new T.InstancedBufferAttribute(L.C,3);L.im.setUsage(T.DynamicDrawUsage);L.ic.setUsage(T.DynamicDrawUsage);
      L.ms=L.parts.map(p=>{const m=new T.InstancedMesh(p.geo,p.mat,1);m.instanceMatrix=L.im;if(p.tint)m.instanceColor=L.ic;m.castShadow=p.cast!==false;m.receiveShadow=true;m.frustumCulled=false;if(p.depth)m.customDepthMaterial=p.depth;this.group.add(m);return m})}))}
  update(cam){pm.multiplyMatrices(cam.projectionMatrix,cam.matrixWorldInverse);fr.setFromProjectionMatrix(pm);const c=cam.position;for(const K of this.kinds)for(const L of K.lods)L.n=0;let shown=0;
    for(const i of this.items){if(i.off)continue;const K=this.kinds[i.k],dx=i.x-c.x,dy=i.y-c.y,dz=i.z-c.z,d=dx*dx+dy*dy+dz*dz;let li=0;const Ls=K.lods;while(li<Ls.length&&d>Ls[li].d*Ls[li].d)li++;if(li==Ls.length)continue;sp.center.set(i.x,i.y+K.r*.8,i.z);sp.radius=K.r*(i.s||1);if(!fr.intersectsSphere(sp)){if(d>this.shadow)continue;if(li==0&&Ls.length>1)li=1}
      let L=Ls[li];if(L.n>=L.cap){L=Ls[++li];if(!L||L.n>=L.cap)continue}const n=L.n++;L.M.set(i.m,n*16);L.C[n*3]=i.c[0];L.C[n*3+1]=i.c[1];L.C[n*3+2]=i.c[2];shown++}
    for(const K of this.kinds)for(const L of K.lods){L.im.clearUpdateRanges();L.im.addUpdateRange(0,L.n*16);L.ic.clearUpdateRanges();L.ic.addUpdateRange(0,L.n*3);L.im.needsUpdate=L.ic.needsUpdate=true;for(const m of L.ms){m.count=L.n;m.visible=L.n>0}}return shown}
}
