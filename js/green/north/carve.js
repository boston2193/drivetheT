import*as T from'three';import{NP}from'./ntrack.js';
// The streets and the railways around North Station lie barely higher than the roof of the Green Line's tunnels, and here and there a tie or a kerb came
// through it. Whatever reaches into the bore of a tunnel is taken out of the outdoor pieces before they are shown.
const LOW=-.55,TOP=4.75,WIDE=2.45,END=14;
export function carver(tracks,[ox,oz]){
  const maps=tracks.map(t=>{const m=new Map();for(let s=NP+7;s<END;s+=.45){const f=t.frame(s);for(let l=-WIDE;l<=WIDE+.01;l+=.49)m.set(Math.round(f.x+f.rx*l-ox)*8192+Math.round(f.z+f.rz*l-oz),f.y)}return m});
  const b=[1e9,1e9,-1e9,-1e9];for(const t of tracks)for(let s=NP;s<END;s+=20){const f=t.frame(s);b[0]=Math.min(b[0],f.x-ox-9);b[1]=Math.min(b[1],f.z-oz-9);b[2]=Math.max(b[2],f.x-ox+9);b[3]=Math.max(b[3],f.z-oz+9)}
  const inside=(x,y,z)=>{if(x<b[0]||x>b[2]||z<b[1]||z>b[3])return false;const k=Math.round(x)*8192+Math.round(z);for(const m of maps){const h=m.get(k);if(h!==undefined&&y>h+LOW&&y<h+TOP)return true}return false};
  // returns how many triangles and copies went
  return root=>{let cut=0;const v=new T.Vector3(),q=new T.Matrix4();root.updateMatrixWorld(true);const back=root.matrixWorld.clone().invert(),M=new T.Matrix4();
    root.traverse(e=>{if(!e.isMesh)return;const g=e.geometry,p=g.attributes.position;if(!p)return;M.multiplyMatrices(back,e.matrixWorld).premultiply(root.matrix);
      if(e.isInstancedMesh){for(let i=0;i<e.count;i++){e.getMatrixAt(i,q);v.setFromMatrixPosition(q).applyMatrix4(M);if(inside(v.x,v.y,v.z)){q.makeScale(0,0,0);e.setMatrixAt(i,q);cut++}}return}
      if(!g.boundingBox)g.computeBoundingBox();const B=g.boundingBox.clone().applyMatrix4(M);if(B.max.x<b[0]||B.min.x>b[2]||B.max.z<b[1]||B.min.z>b[3]||!g.index)return;
      const I=g.index.array,n=p.count,X=new Float32Array(n*3),hit=new Uint8Array(n);for(let i=0;i<n;i++){v.fromBufferAttribute(p,i).applyMatrix4(M);X[i*3]=v.x;X[i*3+1]=v.y;X[i*3+2]=v.z;if(inside(v.x,v.y,v.z))hit[i]=1}
      // a large triangle is looked at every metre or so, not only at its corners; a street's worth of ground is not lost over one of them
      const crosses=(a,c,d)=>{const A=X.subarray(a*3,a*3+3),C=X.subarray(c*3,c*3+3),D=X.subarray(d*3,d*3+3),x=C[0]-A[0],z=C[2]-A[2],u=D[0]-A[0],w=D[2]-A[2];if(Math.abs(x*w-z*u)>300)return false;if(hit[a]||hit[c]||hit[d])return true;
        const m=Math.min(60,Math.ceil(Math.max(Math.hypot(x,z),Math.hypot(u,w),Math.hypot(x-u,z-w))/1.1));if(m<2||Math.max(A[0],C[0],D[0])<b[0]||Math.min(A[0],C[0],D[0])>b[2]||Math.max(A[2],C[2],D[2])<b[1]||Math.min(A[2],C[2],D[2])>b[3])return false;
        for(let i=0;i<=m;i++)for(let j=0;j<=m-i;j++){const p=i/m,q=j/m;if(inside(A[0]+x*p+u*q,A[1]+(C[1]-A[1])*p+(D[1]-A[1])*q,A[2]+z*p+w*q))return true}return false};let any=0;
      for(let i=0;i<I.length;i+=3)if(crosses(I[i],I[i+1],I[i+2])){I[i+1]=I[i+2]=I[i];any++}
      if(any){g.index.needsUpdate=true;cut+=any}});return cut}}
